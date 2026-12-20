# สูตรคำนวณและโปรโตคอลจากชุดศึกษา Reverse Engineering

อัปเดต: 11 ธันวาคม 2026

## จุดประสงค์และขอบเขต

เอกสารนี้บันทึกสิ่งที่อ่านได้จากชุดวิเคราะห์ที่เจ้าของโครงการให้มา เพื่อใช้ออกแบบบทเรียน การแปลงค่า telemetry และงาน decoder ในอนาคต ยังไม่ได้เพิ่มสูตรเหล่านี้เข้า runtime ของเว็บ

ชุดข้อมูลเป็นผล static analysis ของ **API_EV_v2 (VB/.NET desktop)** และ **APIBMSTool (C++/MFC desktop)** ไม่ใช่ซอร์สเว็บไซต์โดยตรง โค้ด C#/C ที่แนบเป็นผล decompiler ไม่ใช่ซอร์สต้นฉบับที่รับรองว่า build ได้

เก็บต้นทางครบ 58 ไฟล์ใน [snapshot 2026-12-11](references/reverse-engineering/2026-12-11/README.md) พร้อม [manifest SHA-256](references/reverse-engineering/2026-12-11/SOURCE_MANIFEST.json) ประมาณ 44 MiB และเชื่อมไว้กับ [คลังเอกสาร EV](../apps/education-web/public/assets/references/ev/README.md)

## ระดับหลักฐานที่ใช้ในเอกสาร

| ระดับ | ความหมาย |
| --- | --- |
| E1: ตรวจอ่านเส้นทางที่ถอดกลับ | มีเมธอด/ฟังก์ชันและตำแหน่งอ่านตรวจใน snapshot ยืนยันพฤติกรรมของโค้ด PC ที่กู้ได้เท่านั้น |
| E2: ตัวอย่างคำนวณออฟไลน์ผ่าน | โมเดล Python และข้อมูล synthetic ให้ผลตามตัวอย่าง ไม่ได้ทดสอบ hardware |
| E3: ต้องยืนยันเพิ่ม | หน่วย/ตำแหน่ง register/ความหมายสถานะ/พฤติกรรม firmware หรือข้อมูลที่ยังไม่มีหลักฐานพอ |

E1 และ E2 ไม่ได้ยกระดับเป็นผลยืนยันอุปกรณ์จริง และไม่ถือว่าข้อความทุกช่องบน UI มี logic ทำงาน

## 1. แปลง byte เป็นค่าจำนวนเต็ม

กำหนด `B[i]` เป็น byte แบบ unsigned และ offset เริ่มที่ 0:

```text
U16BE(i) = B[i] × 256 + B[i+1]
U32BE(i) = B[i] × 2^24 + B[i+1] × 2^16 + B[i+2] × 256 + B[i+3]
```

BE หมายถึง byte สูงมาก่อน ไม่ใช่การยืนยัน byte order ของทุก field หรือทุก protocol ในระบบ ค่าจากเส้นทางนี้ไม่มี sign extension จึงห้ามตีความเป็น signed 16-bit โดยไม่มีหลักฐานเพิ่ม

แหล่ง: [Timer1_Tick ใน API_EVt.cs](references/reverse-engineering/2026-12-11/source/API_EV_v2/decompiled/API_EVt/API_EVt.cs) บรรทัด 7218 เป็นต้นไป และ [รายงาน BMS §4](references/reverse-engineering/2026-12-11/source/APIBMSTool/report.html) ระดับ E1; ตัวอย่าง Python ระดับ E2

## 2. Telemetry ของ API_EV_v2

เส้นทาง `SerialPort1_DataReceived` รับเมื่อ `BytesToRead == 23` ส่วน `Timer1_Tick` ประมวลผลเมื่อ `B[0] == 0x5A`:

| Offset | ค่า | สูตร | หน่วยที่ UI ใช้ |
| --- | --- | --- | --- |
| 0 | ตัวบ่งชี้เฟรม | `B[0] == 0x5A` | — |
| 1 | MotorOnOff | `B[1]` | ความหมายสถานะยังต้องยืนยัน |
| 2 | ยังไม่ทราบ | ไม่พบใช้ในเส้นทางแสดงผลนี้ | — |
| 3 | MotorError | `B[3]` | bit field |
| 4–5 | DC bus voltage | `U16BE(4) / 10` | V |
| 6–7 | Motor speed | `U16BE(6)` | RPM |
| 8–9 | DC bus current | `U16BE(8) / 10` | A |
| 10–11 | Phase current | `U16BE(10) / 10` | A |
| 12–13 | Throttle voltage | `U16BE(12) / 100` | V |
| 14–15 | MCU temperature | `U16BE(14) / 10` | °C ตาม UI |
| 16–17 | MOSFET temperature | `U16BE(16) / 10` | °C ตาม UI |
| 18–22 | ยังไม่ทราบ | ไม่พบใช้/ตรวจ trailer หรือ checksum ในเส้นทางนี้ | — |

ตัวอย่าง synthetic ที่ตรวจแล้ว: raw `720 → 72 V`, `1200 → 1200 RPM`, `205 → 20.5 A`, `805 → 80.5 A`, `280 → 2.8 V`, `320 → 32 °C`, `350 → 35 °C`

สถานะใน `Timer2_Tick`:

```text
UnderVoltage = (MotorError & 0x08) != 0   // bit 3
OverCurrent  = (MotorError & 0x01) != 0   // bit 0
```

ไม่สรุปความหมายของบิตอื่นจากการเดา แหล่ง [รายงาน EV §3, §5](references/reverse-engineering/2026-12-11/source/API_EV_v2/report.html) และเมธอด C# ข้างต้น ระดับ E1/E2

**ข้อจำกัดการรับเดิม:** buffer มากกว่า 23 byte ถูกทิ้ง และไม่มี stream parser ที่รองรับเศษเฟรมหรือหลายเฟรมในเหตุการณ์เดียว หากสร้าง decoder ภายหลังต้องออกแบบการสะสม/แยกเฟรมเอง ไม่คัดลอกข้อจำกัดนี้มาเป็นพฤติกรรมที่ต้องรักษา

## 3. สเกลคันเร่ง

```text
percent = Round((Vthrottle − Vmin) × 100 / (Vmax − Vmin))
ค่าเริ่มต้นในตัวอย่าง: Vmin = 0.8 V, Vmax = 4.8 V
ตัวอย่าง: Vthrottle = 2.8 V → 50%
```

- สูตรนี้ใช้กับ **แถบแสดงผล** ไม่ได้ยืนยัน mapping ของ torque, PWM หรือความเร็วเครื่องยนต์
- `.NET Math.Round` ในเส้นทางเดิมใช้ ties-to-even โดยปริยาย เช่น `50.5 → 50`, `51.5 → 52` ขณะที่ JavaScript `Math.round` ให้ผลต่างกันในค่าครึ่งบางกรณี ต้องเลือกกติกาให้ชัดก่อน port
- ต้นทางใช้ `Operators.CompareString` ตรวจขอบเขตเป็นข้อความ จึงมีความผิดพลาดในการเรียงค่า เช่น `"10"` กับ `"4.8"`
- โมเดล `study_models.py` เปลี่ยนเป็นตรวจตัวเลข finite, `Vmax > Vmin` และ clamp `0..100` แล้ว เป็น **เวอร์ชันปรับปรุง** ไม่ใช่จำลอง bug เดิมทุกจุด
- ก่อนใช้จริงให้ตรวจชนิดข้อมูล ค่า NaN/Infinity ช่วงแรงดัน และวิธีปัดเศษ

แหล่ง: `Timer1_Tick` และ [throttle_percent ในโมเดล Python](references/reverse-engineering/2026-12-11/source/study_models.py) ระดับ E1/E2

## 4. รูปแบบ write parameter ของ EV

`Button7_Click` สร้างเฟรม 10 byte โดยใช้ 5 ค่าจาก UI:

```text
[0] 0x6A
[1] start torque                 → byte
[2] DC bus current max           → byte
[3] Round(start voltage × 10)    → byte
[4] minimum torque               → byte
[5] maximum torque               → byte
[6..7] 0 ในตัวอย่างเริ่มต้น
[8] 0x66
[9] 0xAA
```

ตัวอย่างออฟไลน์ `(45,70,1.0,20,80)` ได้ `6A 2D 46 0A 14 50 00 00 66 AA` เป็นตัวอย่าง serialization เท่านั้น ไม่ใช่ค่าตั้งแนะนำ ไม่มีหลักฐานใน handler นี้ว่าตรวจ ACK หรืออุปกรณ์บันทึกถาวรแล้ว

`SAVE PARAM` มี handler ว่าง และหลาย control ไม่มี handler ส่งค่า จึงไม่ถือว่าปุ่มหรือฟิลด์ทั้งหมดในหน้าจอต้นทางเป็นความสามารถที่ทำงานแล้ว แหล่ง [รายงาน EV §4–5](references/reverse-engineering/2026-12-11/source/API_EV_v2/report.html) ระดับ E1/E2

## 5. สูตรสอบเทียบ BMS ที่รายงานพบ

ตัวแปรอ้างอิงอยู่ในสเกลเดียวกับเส้นทาง factory ที่ศึกษา ยังต้องยืนยันหน่วยและตำแหน่ง field กับข้อมูลจริง:

| ค่า | สูตร | หลักฐานในรายงาน / หมายเหตุ |
| --- | --- | --- |
| กระแสที่ถอดจาก factory raw | `I = U32BE(raw) − 1,000,000` | `00408890`, `0040cc30`, `0040e930`; หน่วย factory UI เป็น mA แต่ไม่ขยายสรุปไปทุก field |
| Zero correction | `Z = −Izero` | `00408890`; เป็น correction ที่ส่งต่อให้สูตร ไม่ใช่ค่ากระแสวัดโดยตรง |
| Charge coefficient | `Kchg = abs(trunc(((Rchg − Z) × 1000) / Icharge))` | `0040cc30`; ห้ามหารศูนย์ |
| Discharge coefficient | `Kdsg = abs(trunc((−1000 × (Rdsg + Z)) / Idischarge))` | `0040cc30`; ต้องรักษาเครื่องหมายตามสมการ |
| Cell voltage correction | `deltaV = referenceV − U16BE(measuredV)` | `00408890`; เส้นทางเตรียม calibration เขียนหนึ่ง byte ต้องตรวจ encoding/range ก่อนใช้ |
| Factory temperature | `T = U16BE(rawT) − 40` | `00408890`, `0040e930`, `00410043`; ไม่ใช่สูตรอุณหภูมิของ EV telemetry ด้านบน |
| Temperature correction | `deltaT = referenceT − T` | ใช้ในเส้นทาง factory ที่รายงานระบุ |
| Voltage acceptance | `(uint32)(errorV + 5) > 10 → FAIL` | `0040e930/00410043`; ตีความเป็นช่วงผ่าน `−5..+5` เมื่อใช้ signed error/unsigned conversion ตามต้นทาง หน่วย UI mV |
| Self-check bit | `(result & (1 << index)) != 0` | `00410043`; ตัวแปร 16 bit ไม่กำหนดความหมาย pass/fail ของทุก bit เอง |

`trunc` หมายถึงตัดทศนิยมเข้าหา 0 ไม่ใช่ floor สำหรับจำนวนติดลบ โมเดล Python ใช้จำนวนเต็มไม่จำกัดขนาด จึงยังไม่จำลอง native signed 32-bit overflow

ตัวอย่าง synthetic ที่ตรวจแล้ว:

```text
raw = 1,001,234 → I = 1234 ในสเกลของเส้นทางนี้
Rchg = 5000, Z = 10, Icharge = 4990  → Kchg = 1000
Rdsg = 5000, Z = 10, Idischarge = −5010 → Kdsg = 1000
referenceV = 3300, measuredV = 3298 → deltaV = +2 ในหน่วยเดียวกัน
```

`K = 1000` แทนอัตราส่วน `1.000` ในการเตรียม coefficient ของ PC ไม่ยืนยันว่าสูตรใน firmware คือ `(ADC + offset) × K/1000` หรือเรียงขั้นตอนเช่นนั้น เพราะไม่มี firmware มาตรวจ

แหล่งหลัก: [รายงาน BMS §4](references/reverse-engineering/2026-12-11/source/APIBMSTool/report.html), [domain_refined.c](references/reverse-engineering/2026-12-11/source/APIBMSTool/native/APIBMSTool/domain_refined.c), [critical_functions.asm](references/reverse-engineering/2026-12-11/source/APIBMSTool/critical_functions.asm) สูตรที่ทวนกับรายงานจัดเป็น E1 ตามผล decompiler; ตัวอย่าง current/coefficient ใน Python เป็น E2; ความหมายหน่วย/การใช้ใน firmware เป็น E3

มีสูตร current-error และ field realtime ที่หาร `1000` ในรายงาน แต่ mapping/ตัวหารบางตัวแปรยังไม่ชัด จึงยังไม่สร้างชื่อหน่วยหรือใช้เป็นเปอร์เซ็นต์ใน UI ของโปรเจกต์

## 6. CRC ของเฟรม BMS และข้อมูล firmware

| รายการ | BMS COM frame | Firmware data ใน caller ที่พบ |
| --- | --- | --- |
| Polynomial | reflected `0xA001` | normal `0x1021` |
| Initial / seed | `0xFFFF` | `0` ที่ caller `0041AF50`; ฟังก์ชันรับ seed ได้ |
| การเลื่อน | ขวา ตรวจ bit 0 | ซ้าย ตรวจ bit 15 จำกัดผล 16 bit |
| XOR ก่อนประมวล byte | `crc ^= byte` | `crc ^= byte << 8` |
| ผลตัวอย่าง ASCII `123456789` | `0x4B37` | `0x31C3` |
| การต่อท้าย | low byte ก่อน high byte ในเส้นทาง EXE | ต้องตรวจ format/serialization ที่ผู้เรียกใช้ ไม่อนุมานจากตัวเลข CRC อย่างเดียว |

ตัวอย่าง CRC ของ payload `01 03 00 00 00 0A` ได้ `0xCDC5` เมื่อต่อท้าย low-byte-first จะเป็น `01 03 00 00 00 0A C5 CD`

ผล self-check ออฟไลน์ตรงตัวอย่างทั้งสองสูตร แต่ยังไม่ได้ทวนทุกตารางไบนารีด้วยตนเองในครั้งนี้ ผลตรวจครบ 256 entries ที่บันทึกใน `verification.txt` เป็นผลจากผู้จัดทำชุดวิเคราะห์เดิม

CRC ตรงกับ Modbus **ไม่ได้หมายความว่ารูปแบบ protocol ทั้งชุดเป็น Modbus มาตรฐาน** เส้นทาง response `0x04` ที่รายงานพบใช้ length 2 byte แบบ BE และ DLL มี wrapper/การจัด byte order ของตนเอง ต้องแยก codec ตามหลักฐานแต่ละเส้นทาง

แหล่ง: [รายงาน BMS §5](references/reverse-engineering/2026-12-11/source/APIBMSTool/report.html), `FUN_004281f0`, `FUN_004288b0`, `FUN_00448bd0`, `FUN_00404520` และ [โมเดล Python](references/reverse-engineering/2026-12-11/source/study_models.py) ระดับ E1/E2 ตามขอบเขตข้างต้น

## 7. สิ่งที่ชุดนี้ยังตอบไม่ได้

- CAN arbitration ID, DBC, multiplexing และ CAN payload mapping ที่จะใช้กับ simulator ของเรา: เฟรม 23 byte ที่พบเป็นเส้นทาง SerialPort ไม่ใช่ CAN frame ที่เอาไปใช้ตรง ๆ
- การมี `ControlCAN.dll` ในข้อมูลวิเคราะห์ไม่ใช่หลักฐานว่าทุกโปรแกรมเรียก CAN อยู่จริง
- อัลกอริทึม BMS ภายใน firmware เช่น SOC/SOH estimation, การคุมชาร์จ และการจัดลำดับ Active/Passive balancing จริง
- สมการแรงบิด/ประสิทธิภาพมอเตอร์ แม่เหล็กไฟฟ้า FOC และ thermal model ของอุปกรณ์จริง: telemetry ที่ PC แสดงไม่ได้พิสูจน์ว่า PC เป็นผู้คำนวณค่าฟิสิกส์เหล่านี้
- การยืนยัน read/write สำเร็จบนอุปกรณ์ รุ่น register layout อุณหภูมิติดลบ และ firmware header ทุกชนิด
- GUI control ที่ไม่มี handler ไม่ถือว่าเป็น feature ทำงาน และชื่อฟังก์ชันที่ tool ระบุไม่ได้ไม่ใช้เดาความหมายต่อ

## 8. นำไปใช้ส่วนไหนของโปรเจกต์ได้บ้าง

| ส่วนงาน | ใช้อ้างอิงได้ | สิ่งที่ยังต้องแยก |
| --- | --- | --- |
| Decoder / CAN Monitor | endian, scaling, bit flags, CRC และ synthetic test vectors | Serial telemetry/BMS COM แยกจาก CAN DBC; ต้องมี schema ตามชนิด protocol |
| EV Simulation / Dashboard | หน่วย ค่าแสดงผล และการสเกลคันเร่งที่ตรวจ input ถูกต้อง | ไม่ถือค่าตัวอย่างบน UI ต้นทางเป็น telemetry จริง |
| Motor Library | เชื่อมคำอธิบาย Hall, phase current, DC current, RPM | ชุดนี้ไม่ยืนยันโมเดลฟิสิกส์หรือ torque map ของคลังมอเตอร์ |
| Battery / BMS lessons | สอน correction, coefficients, CRC และหน้าที่ของ PC กับ firmware | ไม่ใช้แทนกราฟ OCV หรืออัลกอริทึมบาลานซ์จริง |
| CMS / เนื้อหา | เพิ่มบทเรียนที่อ้างอิงสูตรและตัวอย่างพร้อมระดับหลักฐาน | ไม่เปิดใช้ feature/ปรับ schema โดยอัตโนมัติจากรายงาน |

รอบนี้เป็นการเก็บและสรุปความรู้ ไม่มีการเปลี่ยนค่าหรือสูตร runtime ของ simulator ปัจจุบัน เมื่อเริ่มงานนำสูตรไปใช้ ให้กำหนด schema, หน่วย, rounding, bounds และ test vector ของงานนั้นก่อน

## 9. ผลตรวจครั้งนี้

- สำเนา **58/58 ไฟล์** มี SHA-256 ตรงกับชุดที่ได้รับ ดู manifest
- อ่านรายงาน EV/BMS และตัวอย่าง Python ตรวจเส้นทาง `Timer1_Tick`, `Timer2_Tick`, `SerialPort1_DataReceived`, `Button7_Click` จาก C# ที่กู้ได้
- รันเฉพาะ `study_models.py` ที่ตรวจอ่านแล้ว ได้ผล **PASS** สำหรับตัวอย่าง offline decode/scaling, throttle แบบปรับปรุง, write bytes, CRC สองสูตร และ current calibration ตัวอย่าง
- ไม่รัน EXE/DLL ต้นฉบับ ไม่เรียก COM/CAN ไม่ส่งค่าตั้งอุปกรณ์ และไม่รัน analysis scripts เพื่อทำ reverse engineering ซ้ำ
- ผลนี้ไม่ใช่ผลทดสอบอุปกรณ์หรือการรับรองสูตรทั้งหมดของผลิตภัณฑ์

คำสั่งตรวจตัวอย่างเดิมซ้ำ โดยไม่สร้าง `__pycache__`:

```powershell
python -B docs/references/reverse-engineering/2026-12-11/source/study_models.py
```
