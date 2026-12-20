"""โมเดลศึกษาแบบออฟไลน์ สร้างใหม่จากพฤติกรรมที่ตรวจพบ ไม่ใช่ซอร์สต้นฉบับ.
ไม่มีการเปิด COM หรือส่งคำสั่งไปยังอุปกรณ์.
"""
from dataclasses import dataclass
import math

def u16be(data, offset):
    return int.from_bytes(data[offset:offset+2], 'big', signed=False)

def u32be(data, offset):
    return int.from_bytes(data[offset:offset+4], 'big', signed=False)

def decode_ev_frame(frame):
    """สูตรเดียวกับ Timer1_Tick แต่เพิ่มการตรวจขนาดก่อนอ่าน."""
    if len(frame) != 23 or frame[0] != 0x5A:
        raise ValueError('Expected 23 bytes beginning with 0x5A')
    return dict(motor_state=frame[1], error=frame[3],
                dc_voltage=u16be(frame,4)/10,
                rpm=u16be(frame,6), dc_current=u16be(frame,8)/10,
                phase_current=u16be(frame,10)/10,
                throttle_voltage=u16be(frame,12)/100,
                mcu_temperature=u16be(frame,14)/10,
                mosfet_temperature=u16be(frame,16)/10)

def throttle_percent(voltage, minimum=0.8, maximum=4.8):
    """เวอร์ชันปรับปรุง: เปรียบเทียบตัวเลขและตรวจช่วง; ต่างจาก CompareString เดิม."""
    if not all(math.isfinite(x) for x in (voltage,minimum,maximum)) or maximum <= minimum:
        raise ValueError('Invalid throttle limits')
    return max(0,min(100,round((voltage-minimum)*100/(maximum-minimum))))

def ev_write_example(start_torque=45,dc_max=70,start_voltage=1.0,min_torque=20,max_torque=80):
    """สร้าง bytes เพื่อศึกษาเท่านั้น; ไม่ตรวจ ACK หรือยืนยันว่าส่งแล้วปลายทางรับได้."""
    return bytes((0x6A,start_torque,dc_max,round(start_voltage*10),min_torque,max_torque,0,0,0x66,0xAA))

def crc16_modbus(data):
    """พหุนาม reflected 0xA001, initial 0xFFFF, xorout 0."""
    crc=0xFFFF
    for byte in data:
        crc ^= byte
        for _ in range(8):
            crc = (crc>>1)^0xA001 if crc&1 else crc>>1
    return crc

def append_bms_crc(payload):
    """CRC byte ต่ำก่อน byte สูง ตามลูปที่พบใน FUN_004281f0."""
    return payload+crc16_modbus(payload).to_bytes(2,'little')

def firmware_crc16(data, seed=0):
    """FUN_00404520: normal polynomial 0x1021; caller 0041AF50 ส่ง seed=0."""
    crc=seed & 0xFFFF
    for byte in data:
        crc ^= byte<<8
        for _ in range(8):
            crc=((crc<<1)^0x1021 if crc&0x8000 else crc<<1)&0xFFFF
    return crc

def bms_calibration_current(raw_u32):
    """สูตร offset ของค่ากระแสในเส้นทาง factory calibration; หน่วยต้องยืนยันกับอุปกรณ์."""
    return raw_u32-1_000_000

def bms_charge_coefficient(reference,zero_correction,measured):
    """FUN_0040cc30: integer division ตัดทศนิยมเข้าหา 0, แล้วทำค่าสัมบูรณ์.
    โมเดลใช้ Python int จึงไม่จำลอง signed 32-bit overflow ของ native binary.
    """
    if measured == 0: raise ValueError('Zero measured current')
    numerator=(reference-zero_correction)*1000
    result=abs(numerator)//abs(measured)
    return result

def bms_discharge_coefficient(reference,zero_correction,measured):
    """FUN_0040cc30 อีกเส้นทาง: abs(trunc(-1000*(reference+zero_correction)/measured))."""
    if measured == 0: raise ValueError('Zero measured current')
    return abs((reference+zero_correction)*1000)//abs(measured)

def self_check():
    f=bytearray(23);f[0]=0x5A;f[3]=9
    for offset,value in [(4,720),(6,1200),(8,205),(10,805),(12,280),(14,320),(16,350)]:
        f[offset:offset+2]=value.to_bytes(2,'big')
    d=decode_ev_frame(f)
    assert d['dc_voltage']==72 and d['rpm']==1200 and d['dc_current']==20.5
    assert d['phase_current']==80.5 and d['throttle_voltage']==2.8
    assert d['mcu_temperature']==32 and d['mosfet_temperature']==35
    assert d['error']&8 and d['error']&1
    assert [throttle_percent(v) for v in [-1,0.8,2.8,4.8,7]]==[0,0,50,100,100]
    assert ev_write_example().hex(' ')=='6a 2d 46 0a 14 50 00 00 66 aa'
    assert crc16_modbus(b'123456789')==0x4B37
    assert firmware_crc16(b'123456789')==0x31C3
    assert append_bms_crc(bytes.fromhex('01 03 00 00 00 0A')).hex(' ')=='01 03 00 00 00 0a c5 cd'
    assert bms_calibration_current(1_001_234)==1234
    assert bms_charge_coefficient(5000,10,4990)==1000
    assert bms_discharge_coefficient(5000,10,-5010)==1000
    print('PASS: offline EV decode/scaling, improved throttle, write bytes, BMS CRC and calibration examples')

if __name__=='__main__':self_check()
