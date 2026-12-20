import pathlib,re,csv,json,html,collections,sys,struct
sys.path.insert(0,'work');sys.path.insert(0,'work/pydeps')
from native_index import load,chunks
from xdn_descriptions import DESC
import pefile
root=pathlib.Path('outputs/APIBMSTool');e=html.escape;CSS=pathlib.Path('work/report_style.css').read_text(encoding='utf8')
def table(headers,rows):return '<table><thead><tr>'+''.join('<th>'+e(str(x))+'</th>' for x in headers)+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+e(str(x))+'</td>' for x in row)+'</tr>' for row in rows)+'</tbody></table>'
def write_csv(p,rs):
 with p.open('w',newline='',encoding='utf-8-sig') as f:
  w=csv.DictWriter(f,fieldnames=list(rs[0]));w.writeheader();w.writerows(rs)
def parsecode(s):return {m[1]:m[3] for m in re.finditer(r'/\* FUNCTION ([0-9a-f]+) (.*?) \*/\n(.*?)(?=/\* FUNCTION |\Z)',s,re.S)}
cs=chunks('APIBMSTool'); refined=root/'native/APIBMSTool/domain_refined.c'
if refined.exists():cs.update(parsecode(refined.read_text(encoding='utf8')))
xdn=chunks('XDNProtocolDll')
known={
'00403420':('เสริม','แปลง bytes เป็น hexadecimal ตัวพิมพ์ใหญ่เพื่อแสดง log'),
'004034b0':('เสริม','แปลงข้อความ hexadecimal เป็น bytes; ตรวจในโค้ดเรียกใช้ประกอบ'),
'00404520':('สำคัญ','CRC 16 บิตของข้อมูล firmware: polynomial 0x1021 แบบ shift ซ้าย; seed ส่งผ่าน argument'),
'00408890':('สำคัญ','ควบคุมขั้น factory test: เชื่อมต่อ ตรวจ SN อ่านค่า เตรียม/ส่ง calibration และออกจากโหมด'),
'0040b8b0':('สำคัญ','เตรียม Lab Mode: ตั้งค่าเริ่มต้น โหมดชาร์จ/คายประจุและกระแส 0'),
'0040cc30':('สำคัญ','สอบเทียบกระแสชาร์จ/คายประจุและหาค่าสัมประสิทธิ์สเกล 1000'),
'0040e930':('สำคัญ','ตรวจผลหลัง calibration รวมแรงดัน อุณหภูมิ และความคลาดเคลื่อนกระแส'),
'00410043':('สำคัญ','บล็อกตรวจผลต่อเนื่องของ factory test; decompiler แยกส่วนของ control flow ต้องอ่านร่วมกับ 0040e930'),
'00411760':('เสริม','สร้างรายงานผลโรงงาน CSV: ชื่อทดสอบ ช่วงยอมรับ calibration และ observed value'),
'004192c0':('สำคัญ','อ่าน factory calibration parameters'),
'00419910':('สำคัญ','เขียน factory calibration parameters'),
'0041aa20':('สำคัญ','ตรวจว่าระบุ firmware version และเลือกไฟล์ก่อนเริ่ม upgrade'),
'0041ab60':('สำคัญ','ควบคุมงาน firmware upgrade และแจ้งผลสำเร็จ/ล้มเหลว'),
'0041af50':('สำคัญ','โหลด firmware คำนวณ CRC ส่งข้อมูลเป็นช่วง และสอบถามสถานะ upgrade'),
'0041bf20':('เสริม','ตรวจ sampling interval จากหน้าจอ'),
'0041cc30':('สำคัญ','ถอดและแสดง hardware-event records รวมเวลา ค่าไฟฟ้าและ alarm'),
'0041eb60':('เสริม','ส่งออก event data เป็น CSV พร้อมหัวคอลัมน์'),
'00423570':('สำคัญ','ตรวจค่าช่วงและเขียน hardware-protection parameters ทีละรายการ'),
'00427590':('สำคัญ','เชื่อม/ตัดการเชื่อม BMS และเริ่ม background thread'),
'00427b00':('สำคัญ','background communication/polling ของโปรแกรมหลัก'),
'004281f0':('สำคัญ','สร้างคำสั่งจาก hex ใส่ device address คำนวณ CRC แล้วรับส่ง'),
'004288b0':('สำคัญ','สร้างคำสั่งจาก byte buffer: เพิ่ม address และ CRC ภายใต้ critical section'),
'00429300':('สำคัญ','ตรวจสถานะ connected ก่อนส่งคำขอผ่าน 004288b0'),
'0042afa0':('เสริม','เลือกไฟล์ CSV ปลายทางและตรวจเงื่อนไขส่งออก'),
'0042b340':('เสริม','ควบคุมการส่งออก real-time records และแจ้งผล'),
'0042b780':('เสริม','เขียนข้อมูล real-time เป็นไฟล์และสร้างหัวคอลัมน์'),
'0042ed10':('สำคัญ','จัดข้อมูล real-time สำหรับแสดงผลและบันทึก; ถอด current offset และหารสเกล 1000'),
'00430e90':('สำคัญ','แปลรหัส/สถานะ real-time รวม DISC และ Unknown'),
'00433e60':('เสริม','บันทึก run log เป็น .log พร้อมตรวจรูปแบบไฟล์'),
'00434330':('เสริม','ตรวจ SN: ห้ามว่าง ความยาว 20 และรูปแบบตัวอักษร'),
'004347b0':('เสริม','ตรวจช่วง serial number สำหรับ export: เริ่ม/จบต้องอยู่ในช่วงและเริ่มไม่เกินจบ'),
'0043f110':('สำคัญ','เลือกกลุ่ม software total overvoltage protection'),
'0043f200':('สำคัญ','เลือกกลุ่ม software total undervoltage protection'),
'004405e0':('สำคัญ','อ่าน software-protection parameters'),
'00441620':('สำคัญ','ตรวจชนิดข้อมูล/ช่วงและแปลงค่า software protection ก่อนสร้างคำสั่ง'),
'00441eb0':('สำคัญ','ควบคุมการเขียน software-protection parameters'),
'004422f0':('สำคัญ','ส่ง software-protection parameters ที่เลือกและตรวจผลส่ง'),
'00445c70':('สำคัญ','อ่านพารามิเตอร์ระบบและแสดงผลการอ่าน'),
'00446580':('สำคัญ','ควบคุมการเขียนพารามิเตอร์ระบบ'),
'004469c0':('สำคัญ','ตรวจช่วง/รูปแบบ system settings แล้วสร้างคำสั่ง write ทีละรายการ'),
'00447db0':('สำคัญ','สั่งคืนค่าจากโรงงานหลังตรวจสถานะการเชื่อมต่อ'),
'00448bd0':('สำคัญ','PurgeComm → WriteFile → อ่านเฟรมตาม function code → ตรวจ echo และ CRC'),
'00449080':('สำคัญ','อ่านข้อมูลจาก COM ให้ได้ขนาดที่ร้องขอ'),
}
maps=list(csv.DictReader((root/'message_map_candidates.csv').open(encoding='utf-8-sig')));mh=collections.defaultdict(list)
for r in maps:mh[r['handler']].append(r)
summary={};catalogs={}
for binary in ['APIBMSTool','XDNProtocolDll']:
 fs,refs=load(binary);code=cs if binary=='APIBMSTool' else xdn;rs=[]
 raw=(root/'native'/binary/'decompiled.c').read_text(encoding='utf8');lines={}
 for number,line in enumerate(raw.splitlines(),1):
  match=re.search(r'/\* FUNCTION ([0-9a-f]+)',line)
  if match:lines[match[1]]=number
 for f in fs:
  a=f['address'];name=f['name'];txt=refs[a];category='ยังไม่ยืนยัน';desc='ยังระบุหน้าที่เชิงธุรกิจไม่ได้ ต้องอ่าน pseudocode/assembly และ callers เพิ่มเติม';conf='ไม่ยืนยัน semantic'
  if binary=='APIBMSTool' and a in known:category,desc=known[a];conf='วิเคราะห์โค้ดและ cross-reference'
  elif binary=='APIBMSTool' and a in mh:
   category='UI callback: รอระบุหลัก/เสริม';desc='candidate handler: '+' | '.join(dict.fromkeys(r['UI_text'] or ('message '+r['message']+' ID '+r['control_id']) for r in mh[a]));conf='static message-map candidate'
  elif binary=='XDNProtocolDll' and name in DESC:category='API ของ DLL';desc=DESC[name];conf='export name + pseudocode; รายละเอียด units ต้องตรวจโครงสร้างพารามิเตอร์'
  elif name.startswith(('Catch_','catch_','Unwind_','unwind_')):category='เสริม: compiler exception';desc='บล็อกจัดการ exception/cleanup ที่ compiler สร้าง';conf='symbol/analysis'
  elif name not in ['entry'] and not name.startswith(('FUN_','LAB_','thunk_FUN_')):
   category='เสริม/ไลบรารีตามชื่อสัญลักษณ์';desc='ชื่อที่ Ghidra ระบุ: '+name;conf='symbol/FID identification อาจต้องทวน'
  elif binary=='XDNProtocolDll':
   hints=[t for t in txt if any(k in t for k in ['CM::','MySerialPort::','UniversalProtocol::','VirtualDevice::'])]
   if hints:category='สื่อสาร/แปลงข้อมูลใน DLL';desc=hints[0];conf='log string reference เป็นเบาะแส ไม่ใช่ชื่อ original function'
  c=code.get(a,'');status='decompiled' if c else 'thunk/external/no C output'
  if 'UNRESOLVED' in c:status='decompile failed'
  rs.append(dict(address=a,name=name,category=category,description=desc,confidence=conf,body_bytes=f['body_bytes'],decompile_status=status,decompiled_c_line=lines.get(a,''),string_evidence=' | '.join(txt),called_functions=f['called_functions']))
 write_csv(root/(binary+'_all_functions.csv'),rs);catalogs[binary]=rs
 summary[binary]={'functions':len(fs),'c_output':len(code),'unresolved':sum('UNRESOLVED' in v for v in code.values())}
 # Large inventories are separate documents to keep study report readable.
 inv='<h1>'+binary+' — บัญชีฟังก์ชันที่ตรวจพบ</h1><p><a href="report.html">กลับคู่มือ</a> • <a href="'+binary+'_all_functions.csv">CSV พร้อม callees และหลักฐาน</a></p><div class="note">รายการนี้ครอบคลุมฟังก์ชันที่ Ghidra ตรวจพบในไบนารีตามการวิเคราะห์ครั้งนี้ ไม่รับรองว่าขอบเขตทุกฟังก์ชันถูกต้อง 100% หรือกู้ semantic ได้ทุกตัว Unknown ถูกเก็บไว้ให้ศึกษาต่อ ไม่เดาหน้าที่จากชื่อ FUN_</div><input placeholder="ค้นหาชื่อ ที่อยู่ หรือคำอธิบาย" oninput="document.querySelectorAll(\'tbody tr\').forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(this.value.toLowerCase()))">'
 inv+=table(['address','name','ประเภท','คำอธิบาย','ความเชื่อมั่น','สถานะ C / บรรทัดใน decompiled.c'],[(r['address'],r['name'],r['category'],r['description'][:900],r['confidence'],r['decompile_status']+' / '+str(r['decompiled_c_line'])) for r in rs])
 (root/(binary+'_functions.html')).write_text('<!doctype html><html lang="th"><meta charset="utf-8"><title>'+binary+' functions</title><style>'+CSS+'</style><main>'+inv+'</main></html>',encoding='utf8')
used={n for _,n in json.load(pathlib.Path('work/extracted/APIBMSTool.exe.json').open())['imports']['XDNProtocolDll.dll']}
exports=json.load(pathlib.Path('work/extracted/XDNProtocolDll.dll.json').open())['exports'];ers=[]
for addr,name in exports:
 a=f'{int(addr,16):08x}';signature=next((l.strip() for l in xdn.get(a,'').splitlines() if name+'(' in l),'ดู pseudocode (signature อาจคลาดเคลื่อน)')
 ers.append({'address':addr,'name':name,'category':'สำคัญต่อ EXE: มี static import' if name in used else ('เสริม: logging' if name.startswith('?') else 'API เพิ่มเติมของ DLL: ไม่พบ static import ใน EXE'),'description':DESC.get(name,'constructor/destructor หรือ utility ของ QsLogging logger'),'signature_decompiled':signature,'used_by_EXE_static_import':name in used})
write_csv(root/'XDN_exports.csv',ers)
dialogs=json.load((root/'dialogs.json').open(encoding='utf8')); english=[d for d in dialogs if d['lang']==1033]
parts=['''<h1>APIBMSTool — คู่มือศึกษาโครงสร้าง ฟังก์ชัน และสูตรคำนวณ</h1><p>Static reverse engineering • 11 ธันวาคม 2026 • จาก EXE และ DLL ที่ได้รับ</p>
<p>เป็น native C++/MFC แบบ x86 หน้าต่างหลักใช้ชื่อ <code>API-BMS-AMC_Ver1.0_20240927</code> ไม่ใช่โปรแกรมมอเตอร์ตัวเดียวกับ API_EV_v2 มีเส้นทางสื่อสาร BMS โดยตรงผ่าน Win32 COM และเส้นทางสั่งเครื่องมือทดสอบผ่าน XDNProtocolDll/Qt</p>
<div class="note">เอกสารแยก 3 ระดับ: <b>ยืนยันจากคำสั่ง/โค้ด</b>, <b>อนุมานจาก UI/log/export</b>, และ <b>ยังไม่ทราบ</b> ไม่มี PDB หรือซอร์สเดิมจึงกู้ชื่อ local variables และ semantic ทุก native function กลับมาไม่ได้ครบ การทำบัญชีทุกฟังก์ชันที่ตรวจพบไม่เท่ากับยืนยันความหมายทุกฟังก์ชันแล้ว</div>
<h2>1. โครงสร้างและเส้นทางข้อมูล</h2><div class="flow">หน้าจอ MFC → ตรวจ input/สร้างคำสั่ง → COM ผ่าน Win32 → BMS → ถอดค่าตอบกลับ → แสดงผล/CSV<br>Factory Test → XDNProtocolDll → CommunicationManager → Qt signals/slots → MySerialPort → เครื่องมือทดสอบ<br>ข้อมูลที่อ่านจาก BMS → คำนวณค่าชดเชย/สัมประสิทธิ์ → ส่ง calibration กลับ BMS → อ่านตรวจผล</div>''',
table(['ไฟล์','หน้าที่และหลักฐาน'],[
('APIBMSTool.exe','UI, ตรวจช่วงพารามิเตอร์, รับส่ง BMS, แปลข้อมูล, สอบเทียบ, export/log และ flow upgrade'),
('XDNProtocolDll.dll','DLL สื่อสาร/ควบคุมเครื่องมือทดสอบ; 134 exports; EXE import โดยตรงเพียง 9 ตัว'),
('Qt5Core.dll / Qt5SerialPort.dll','runtime และ serial transport ของ DLL; ส่งสัญญาณ/slot, threads, event loop และ timeout'),
('ControlCAN.dll','มีไฟล์และ VCI exports แต่ไม่พบ static import จาก EXE/DLL ที่วิเคราะห์ จึงยังไม่ยืนยันว่าโปรแกรมนี้ใช้ CAN จริง'),
('Log','log ที่ให้มามีข้อความเริ่ม DLL, AppThread และ CommunicationManager; ไม่มี packet capture หรือผลวัดจริง')]),
'''<h2>2. ฟังก์ชันสำคัญเทียบกับฟังก์ชันเสริม</h2>
<p>ฟังก์ชันสำคัญหมายถึงการสื่อสาร แปลข้อมูล สอบเทียบ หรือตั้งพารามิเตอร์ ฟังก์ชันเสริมคือ UI การเลือกไฟล์ การแสดงข้อความ และการจัดการทรัพยากร ฟังก์ชันที่ยังไม่รู้หน้าที่จะไม่ฝืนจัดเป็นประเภทใด</p>''',table(['VA ใน EXE','ประเภท','หน้าที่ที่ตรวจพบ'],[(a,*v) for a,v in known.items()]),
'''<h2>3. รายการความสามารถตามโมดูล</h2>''',table(['โมดูล / resource','งานหลัก','งานเสริม / ขอบเขต'],[
('Realtime / 129','แรงดัน กระแส SOC SOH SOP capacity MOS states อุณหภูมิและ alarm; UI มีช่อง cell 1–36','ไม่พบหลักฐานว่า PC คำนวณ SOC/SOH จากกระแสเอง ต้องแยกค่าที่อ่านจาก firmware'),
('Hardware protection / 130','อ่าน/เขียน threshold, delay, recovery ของ OV/UV/OCC/OCD/SC และอุณหภูมิ','เลือกทั้งหมด ยกเลิกเลือก import/export; threshold กระแสบางช่องมีหน่วย mV ไม่ใช่ A'),
('Software protection / 131','กลุ่ม OVC/UVD/BAL/OCC/OCD/SC/OTC/UTC/OTD/UTD/OTM/DIFF และ total pack voltage','ระดับ threshold/delay/recovery หลายระดับตามกลุ่ม; ตัวเลือกบน UI ต้องตรวจ payload ต่อรายการ'),
('System config / 135','sleep/min current/wait time, nominal capacity, cycles, precharge voltage, AFE/inverter/battery type, series/parallel, SN','system off/reset/restart/balancing/charge/discharge switch และลบ event records เป็นคำสั่งให้อุปกรณ์ทำงาน'),
('Factory calibration / 136','อุณหภูมิ TP1–TP6, current zero/charge/discharge และ cell voltage 1–36','มี read/write/import/export และเลือกเฉพาะรายการ'),
('Factory automated test / 161','zero current → ค่าชดเชย → charge 0.5C → discharge 1C ตามข้อความ UI → ตรวจผลและ self test','SN scan, ช่วงยอมรับ, wait time, ตั้งทีละช่อง/ทั้งหมด และ CSV report; ข้อความแหล่งอื่นมี 0.1C จึงอิง flow โค้ดที่อ้างอิง'),
('Event records / 132','อ่าน event และแปลเวลา/สถานะ/alarm','เลือกคอลัมน์ ลบ/เคลียร์ ส่งออก CSV'),
('Realtime records / 151','อ่าน/จัดข้อมูลการบันทึกแบบ real-time','ตั้ง sampling interval เลือกคอลัมน์ ลบข้อมูล ส่งออกเฉพาะช่วง'),
('Firmware update / 133','นำเข้า firmware และ flow ส่งไฟล์อัปเกรด','แสดงชนิด/รุ่น/ชื่อไฟล์/clear log; ยังไม่ยืนยัน format firmware ทุกกรณี'),
('Run log / 138','รวบรวม log สื่อสารและผลการทำงาน','clear/save .log'),
('Dialogs 150/152/154/155/160/162/163/164/165/166/168','เลือกข้อมูล ตั้ง sampling สแกน SN เลือกช่วง export และตั้งค่าอ้างอิง','auth-code dialog, ภาษา, ผลทดสอบ และข้อความ; ไม่ใช่อัลกอริทึมทางไฟฟ้า')]),
'''<h2>4. สูตรสอบเทียบที่ยืนยันจากโค้ด</h2>
<p><code>U16BE = 256×B0+B1</code> และ <code>U32BE = 2²⁴×B0+2¹⁶×B1+256×B2+B3</code> เกิดจากคำสั่ง CONCAT11/CONCAT31 ใน pseudocode ตัวเลขดังกล่าวหมายถึง byte order ของค่าที่ฟังก์ชันถอด ไม่ใช่การยืนยัน endian ของทุก field ในทุกโปรโตคอล</p>''',
table(['การคำนวณ','สูตร/พฤติกรรมจริง','หลักฐานและข้อจำกัด'],[
('ค่ากระแส factory','Iraw_decoded = U32BE(raw) − 1,000,000','00408890 / 0040cc30 / 0040e930; หน่วยใน UI ของ factory เป็น mA แต่ต้องทวนตำแหน่งข้อมูล/เครื่องมือ'),
('ค่าชดเชยกระแสศูนย์','Z = −Izero; เก็บที่ object + 0xD08','00408890; เป็นค่าชดเชยที่ใช้ในสูตรต่อไป ไม่ควรเรียก Z ว่าค่ากระแสวัดโดยตรง'),
('สัมประสิทธิ์ชาร์จ','Kchg = abs(trunc(((Rchg − Z) × 1000) / Icharge))','0040cc30; Icharge เก็บ +0xD00; ผลเก็บ +0xD0C; integer division ตัดเศษเข้าหา 0'),
('สัมประสิทธิ์คายประจุ','Kdsg = abs(trunc((−1000 × (Rdsg + Z)) / Idischarge))','0040cc30; Idischarge เก็บ +0xD04; ผลเก็บ +0xD10; ต้องรักษา sign ตามโค้ด'),
('แก้แรงดันแต่ละช่อง','deltaV = referenceV − U16BE(measuredV)','00408890; เขียนผลลงหนึ่ง byte ในเส้นทางเตรียม calibration; อย่าสมมติว่าเขียน signed 16-bit'),
('แปลอุณหภูมิ factory','T = U16BE(rawT) − 40; deltaT = referenceT − T','00408890 / 0040e930 / 00410043; offset −40 เป็นของเส้นทางนี้'),
('ตรวจแรงดันหลังสอบเทียบ','if ((uint)(errorV + 5) > 10) → FAIL','0040e930/00410043; เทียบเท่าช่วง −5 ถึง +5 เมื่อ error เป็น signed ที่ถูกต้อง; UI หน่วย mV'),
('ผล self-check','อ่านค่า 16 บิต แล้วตรวจ result & (1 << index)','00410043; รายงานผลแยกสูงสุด 16 project bits'),
('current error check','มีสูตร float: abs((−1000 × (U32BE − 1,000,000 + R)) / R / factor)','0040e930; ชื่อตัวแปร factor/หน่วยยังต้องยืนยัน จึงไม่ตีความเป็นเปอร์เซ็นต์โดยไม่มีเงื่อนไข'),
('format scale realtime','ค่าบางช่องหาร 1000 และพิมพ์ %.3f','0042ed10; ค่าคงที่ double 1000 อยู่ VA 0x6169B0; ใช้กับ current/voltage/capacity หลายช่อง ต้องอ่าน mapping ประกอบ')]),
'''<pre>ตัวอย่างเชิงคณิตศาสตร์ (ข้อมูลสมมติ ไม่ใช่ค่าตั้งแนะนำ)
Rchg = 5000, Z = 10, Icharge = 4990 → Kchg = 1000
Rdsg = 5000, Z = 10, Idischarge = -5010 → Kdsg = 1000
reference cell = 3300 mV, measured = 3298 mV → deltaV = +2 mV</pre>
<p>สเกล K=1000 หมายถึงจำนวนเต็มที่แทนอัตราส่วน 1.000 ในเส้นทางนี้ ไม่พบโค้ด firmware ที่นำ K ไปคูณ ADC จึงยังยืนยันไม่ได้ว่า firmware ใช้ <code>I=(ADC+offset)×K/1000</code> หรือจัดลำดับคำนวณแบบใด ห้ามถือสูตรตัวอย่างทางวิศวกรรมเป็นสูตรที่กู้ได้จากไฟล์นี้</p>
<h2>5. โปรโตคอล BMS และ CRC</h2>
<p>EXE ใช้ Win32 COM โดยตรง ได้แก่ CreateFile/SetCommState/WriteFile/ReadFile/PurgeComm มี critical section ครอบการรับส่ง ตัว wrapper เลือก device address จากหน้าจอ 1–32 แล้วเพิ่ม CRC ที่ท้าย packet</p>
<pre>CRC initial = 0xFFFF
for each byte:
    crc ^= byte
    repeat 8 times:
        crc = (crc >> 1) ^ (0xA001 if old_lsb == 1 else 0)
append crc low byte, then crc high byte</pre>
<p>ตรวจเทียบตารางใน EXE ที่ VA <code>0x609708</code> และ <code>0x609608</code> กับตารางที่สร้างจาก 0xA001 ครบ 256 entries แล้ว จึงระบุว่าเป็น CRC-16/Modbus ได้จากหลักฐานในไบนารี ตัว DLL ใช้ตารางอีกชุดที่ 0x1006A7F8/0x1006A8F8 และมีตัวเลือกจัด byte order จึงไม่ควรนำรูปเฟรม DLL กับ BMS COM มาปะปนกัน</p>
<p>FUN_00448BD0 ตรวจ bytes ต้น response ให้ตรง request แล้วตรวจ CRC ท้ายเฟรม การได้ผลตอบกลับขึ้นกับ function code:</p>''',
table(['function byte','ขนาด response ที่โค้ดร้องขอ','การตรวจ echo ต้นเฟรม'],[
('0x04','อ่าน header 4 bytes แล้วอ่านเพิ่ม length+2 โดย length จาก byte 2–3 แบบ BE','เทียบ 2 bytes แรก'),('0x19','6 bytes','เทียบ 3 bytes'),('0x20','0x76 = 118 bytes','เทียบ 3 bytes'),('0x21 / 0x22','13 bytes','เทียบ 11 bytes'),('0x23','6 bytes','เทียบ 3 bytes'),('ค่าอื่น','8 bytes','เทียบ 4 bytes')]),
'''<div class="note">ใช้ CRC แบบ Modbus ไม่ได้แปลว่าโปรโตคอลทั้งชุดเป็น Modbus มาตรฐานทุกจุด โดยเฉพาะ response ของ 0x04 ในโค้ดนี้อ่าน length สองไบต์ ควรสร้าง codec ตามหลักฐานของเวอร์ชันนี้และเทียบ packet capture ก่อนใช้จริง</div>
<h3>CRC ของข้อมูล firmware เป็นคนละสูตร</h3><p>FUN_00404520 ใช้ polynomial <code>0x1021</code> เลื่อนซ้าย 16 บิตทีละ bit: ก่อนแต่ละ byte ทำ <code>crc ^= byte &lt;&lt; 8</code> แล้วเลื่อน 8 ครั้งและ XOR 0x1021 เมื่อ bit 15 เดิมเป็น 1 ใน caller 0041AF50 พบส่ง seed=0 (assembly ที่ 0041B2BC) ต่างจาก CRC ของเฟรม COM ที่ใช้ 0xA001 และ seed 0xFFFF โค้ด upgrade มีการจำกัดช่วงส่งข้อมูลเต็มช่วงเป็น <code>0x800 = 2048 bytes</code> และเหลือช่วงสั้นท้ายไฟล์ แต่ยังไม่ยืนยัน format header/ประเภท firmware ทุกชนิด</p>
<h2>6. XDNProtocolDll: หน้าที่หลักและ API เพิ่มเติม</h2>
<p>EXE import โดยตรง: <code>'''+e(', '.join(sorted(used)))+'''</code> ทั้งหมดเกี่ยวข้องกับการเชื่อมต่อและ Lab Mode ใน factory testing ส่วน API อื่นแม้มี implementation ใน DLL ก็ยังไม่ถือเป็นฟีเจอร์ที่ EXE เรียกใช้จริง</p>
<p>ชั้นใน DLL ที่ติดตามได้: CommunicationManager ตรวจข้อมูลและเลือกอุปกรณ์, MySerialPort สร้าง async result/รอ event loop/ส่งผ่าน slot, slotReadRes ถอดผล, UniversalProtocol ประกอบ header/length/payload/CRC/tail และ VirtualDevice จำลองข้อมูลบางเส้นทาง</p>''',
table(['VA DLL','หน้าที่ที่ติดตามได้'],[
('1000B780','checkLabModeData: ตรวจ battery count, voltage, current, resistance และ mode กับขีดจำกัดอุปกรณ์'),('1000BE60','checkProgramControlTestProjectData: ตรวจโครงการและช่วงพารามิเตอร์'),('100114B0','getLabModeTestData: รวม/เลือกข้อมูล battery/current จากผลทดสอบ'),('10015E40','initSerialPort: สร้าง/ใช้งาน handle ของ serial port'),('100283C0','preflightData: ค้นหัวเฟรม/จัด buffer ก่อนประมวลผล'),('1002AE10','setAsyncResult: ใช้ QEventLoop และการล้าง async results'),('10031D40','slotOpenSerialPort: เปิดพอร์ตและตรวจกรณีพอร์ตถูกใช้งานร่วม'),('10033210','slotReadRes: dispatch/ถอดคำตอบหลายโหมด'),('1003DDE0','slotSetParameter: serialize ค่าตั้ง mode/voltage/current/count/sign/resistance'),('1003F750','slotStartProgramControlTestMode: สร้างข้อมูล test project'),('10047650','UniversalProtocol: ประกอบ header/length/payload/CRC/tail'),('10047930','ตรวจว่ามีข้อมูลพออ่าน length field และแปลง length'),('10047B90 / 10047BF0','หาขนาดเฟรมครบ และดึง payload ออกจาก buffer'),('100057B0','CRC แบบตาราง; ผล return มีการจัดสองไบต์ ต้องอ่านร่วมกับตัวเลือกใน UniversalProtocol')]),
'<details><summary>บัญชีครบ 134 exports พร้อมแยก API ที่ EXE import จริง</summary>'+table(['VA','export','ประเภท','หน้าที่จากชื่อ/โค้ด'],[(r['address'],r['name'],r['category'],r['description']) for r in ers])+'</details>',
'''<h2>7. บัญชีหน้าจอและ controls ทั้งหมด</h2><p>resource dialog มีทั้งภาษาอังกฤษ (1033) และจีน (2052) บาง ID ปุ่มใช้ซ้ำหลาย dialog จึงเก็บ resource ID ควบคู่เสมอ ไฟล์ dialogs.json มีทุกภาษาและพิกัด controls ส่วนตารางต่อไปนี้แสดงภาษาอังกฤษ</p>''']
for d in english:parts.append('<details><summary>Dialog '+str(d['resource_id'])+' — '+e(d.get('title') or '(หน้าภายใน)')+' • '+str(len(d.get('controls',[])))+' controls</summary>'+table(['control ID','class','ข้อความ','x,y,w,h'],[(c['id'],c['class'],c['text'],c['xywh']) for c in d.get('controls',[])])+'</details>')
parts+=['''<h2>8. บัญชีทุกฟังก์ชันที่ตรวจพบและตำแหน่งอ่านต่อ</h2>''',table(['ไบนารี','จำนวนที่ Ghidra พบ','จำนวน block C รวมที่ยังไม่สมบูรณ์','decompile failed'],[(b,s['functions'],s['c_output'],s['unresolved']) for b,s in summary.items()]),
'''<p><a href="APIBMSTool_functions.html">บัญชี EXE แบบค้นหาได้</a> • <a href="XDNProtocolDll_functions.html">บัญชี DLL แบบค้นหาได้</a><br>
<a href="APIBMSTool_all_functions.csv">EXE CSV</a> • <a href="XDNProtocolDll_all_functions.csv">DLL CSV</a> • <a href="XDN_exports.csv">134 exports CSV</a> • <a href="message_map_candidates.csv">MFC message map candidates</a></p>
<p>CSV เก็บ address/name/category/description/confidence/ขนาดฟังก์ชัน/สถานะถอด C/บรรทัด/string references/callees สำหรับทุกแถว ตำแหน่งบรรทัดอ้างอิง decompiled.c ฉบับแรก; ฉบับ domain_refined.c มี signature ของ CString Format และฟังก์ชันส่งรับที่แก้ด้วยหลักฐาน assembly ให้อ่านฉบับ refined ก่อนสำหรับโค้ดธุรกิจ</p>
<p><a href="native/APIBMSTool/domain_refined.c">EXE: pseudocode ธุรกิจที่ปรับ signature</a> • <a href="native/APIBMSTool/decompiled.c">EXE: pseudocode ทั้งไฟล์</a> • <a href="native/XDNProtocolDll/decompiled.c">DLL: pseudocode ทั้งไฟล์</a></p>
<h2>9. บล็อกโค้ดสำคัญสำหรับตรวจสูตร</h2><p>ชื่อ FUN_ และ local_xxx เป็นชื่อที่เครื่องมือสร้าง ตัวแปรไม่ใช่ชื่อจริงของผู้พัฒนา โค้ด C นี้ใช้ศึกษา control flow และสูตร ไม่สามารถนำไป build เป็นโปรแกรมเดิมได้โดยตรง</p>''']
for a in ['00403420','00408890','0040cc30','0040e930','004281f0','004288b0','0042ed10','00441620','00448bd0']:
 if a in cs:parts.append('<details><summary>'+a+' — '+e(known.get(a,('',''))[1])+'</summary><pre>'+e(cs[a])+'</pre></details>')
parts+=['''<h2>10. จุดที่ยังต้องยืนยันก่อนพัฒนาต่อ</h2>
<ol><li>ข้อมูล SOC/SOH/SOP, remaining capacity/time และ balancing/protection จริงอาจมาจาก firmware ไม่พบหลักฐานเพียงพอให้กู้สูตรภายใน MCU จากโปรแกรม PC นี้</li>
<li>ต้องมี packet capture และข้อมูลรุ่น hardware เพื่อยืนยัน register/field mapping, response length, timeout, units, signedness และพฤติกรรมเมื่อผิดพลาด</li>
<li>การ calibration ใช้ integer arithmetic และมีการย่อค่าบางช่องเหลือ byte ต้องตรวจ overflow, เครื่องหมาย, การหารด้วยศูนย์ และช่วงที่ firmware ยอมรับ</li>
<li>บางฟังก์ชัน native มีขอบเขตที่ Ghidra แยกไม่สมบูรณ์ โดยเฉพาะบล็อก factory test ที่ต่อเนื่องกัน การตรวจ assembly เป็นตัวชี้ขาดเมื่อ pseudocode ขัดแย้ง</li>
<li>ฟังก์ชัน Qt/MFC/C runtime จำนวนมากเป็นส่วนสนับสนุนทั่วไป ไม่ควรเขียนกลับทีละฟังก์ชัน ใช้ framework ปัจจุบันและออกแบบ domain model ใหม่จะศึกษาง่ายกว่า</li>
<li>ขั้นพัฒนาต่อที่แนะนำ: สร้าง codec แบบออฟไลน์ → ตรวจ golden frames → สร้าง read-only telemetry → เพิ่ม parameter validation/transaction → สร้าง calibration flow บนข้อมูลจำลอง → ตรวจหน่วยและผลกับอุปกรณ์ที่ทราบสเปก</li></ol>
<h2>11. วิธีวิเคราะห์และข้อจำกัดของหลักฐาน</h2>
<p>อ่าน PE/import/export/resource ด้วย pefile; ถอด native ด้วย Ghidra 11.3.2; ใช้ Capstone ตรวจ assembly จุดสำคัญและใช้ Python ตรวจ CRC/ตัวอย่างสูตร มีคำเตือนของ Ghidra เรื่อง WindowsResourceReference ในรอบแรก จึงอ่าน dialog resources ด้วย parser แยกและแนบผลไว้ ไม่พบ PDB สำหรับตั้งชื่อฟังก์ชันเดิม</p>
<p>ไม่ได้รัน EXE/DLL ของผู้ใช้ ไม่เชื่อมต่อแบตเตอรี่/มอเตอร์ ไม่ส่งคำสั่ง ไม่ทดสอบ firmware upgrade และไม่ยืนยันพฤติกรรม hardware จากการวิเคราะห์แบบ static เพียงอย่างเดียว ไฟล์ต้นฉบับถูกอ่านเท่านั้น</p>
<p><a href="binary_evidence/APIBMSTool.exe.json">PE metadata และ SHA-256 ของ EXE</a> • <a href="binary_evidence/XDNProtocolDll.dll.json">PE metadata และ SHA-256 ของ DLL</a> • <a href="dialogs.json">dialog ทุกภาษา</a> • <a href="resources.csv">บัญชี resources</a> • <a href="../study_models.py">Python ตัวอย่างศึกษาออฟไลน์</a></p>''']
(root/'report.html').write_text('<!doctype html><html lang="th"><meta charset="utf-8"><title>APIBMSTool reverse engineering</title><style>'+CSS+'</style><main>'+''.join(parts)+'</main></html>',encoding='utf8')
(root/'analysis_counts.json').write_text(json.dumps(summary,indent=2),encoding='utf8')
print(json.dumps(summary));print('BMS report and full catalogs written')
