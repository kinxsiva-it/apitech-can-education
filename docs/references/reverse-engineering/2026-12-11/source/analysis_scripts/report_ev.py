import pathlib,re,csv,json,html,collections
OUT=pathlib.Path('outputs/API_EV_v2');src=(OUT/'decompiled/API_EVt/API_EVt.cs').read_text(encoding='utf8')
e=html.escape
CSS='''body{font:17px/1.7 "Segoe UI",Tahoma,sans-serif;color:#182638;background:#f4f7fb;margin:0}main{max-width:1160px;margin:auto;padding:35px}h1,h2,h3{line-height:1.35}h1{color:#103e63}h2{border-bottom:2px solid #bdd7e8;padding-top:25px}table{border-collapse:collapse;width:100%;background:white;margin:16px 0;font-size:15px}th,td{border:1px solid #d6e0ea;padding:9px;text-align:left;vertical-align:top}th{background:#e3eff7}code,pre{font-family:Consolas,monospace}pre{background:#122536;color:#eef6fd;padding:20px;overflow:auto;font-size:14px;line-height:1.5}.note{background:#fff4d9;border-left:5px solid #db9f21;padding:15px}.ok{background:#dfefe7;padding:15px}a{color:#075fa1}details{background:white;border:1px solid #d6e0ea;margin:12px 0;padding:14px}input{font:inherit;padding:8px;width:95%;margin-bottom:10px}small{color:#5b697b}.flow{background:#dcebf5;padding:18px;font-weight:600}@media print{body{background:white}main{padding:0}details{break-inside:avoid}}'''
def table(headers,rows):return '<table><thead><tr>'+''.join('<th>'+e(str(x))+'</th>' for x in headers)+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+e(str(x))+'</td>' for x in r)+'</tr>' for r in rows)+'</tbody></table>'
def code_method(n):
 m=re.search(r'^\t(?:private|public|protected).*?\b'+re.escape(n)+r'\([^\n]*\)\s*\n\t\{',src,re.M)
 if not m:return ''
 st=m.start();pos=src.index('{',m.start());depth=1;i=pos+1
 while depth:
  if src[i]=='{':depth+=1
  if src[i]=='}':depth-=1
  i+=1
 return '<details><summary>โค้ดที่ถอดได้: '+e(n)+' (บรรทัด '+str(src[:st].count('\n')+1)+')</summary><pre>'+e(src[st:i])+'</pre></details>'
parts=['<h1>API_EV_v2 — คู่มือศึกษาโครงสร้างและการคำนวณ</h1><p>วิเคราะห์จากไฟล์ API_EV_v2.exe ที่ได้รับ • 11 ธันวาคม 2026 • Static analysis โดยไม่รันโปรแกรมและไม่เชื่อมต่ออุปกรณ์</p>',
'''<p>โปรแกรมชื่อภายใน <code>API_EVt</code> เป็น Windows Forms ที่สร้างด้วย Visual Basic/.NET Framework 4.0 แบบ x86 โค้ดที่แนบเป็น C# ที่ ILSpy สร้างกลับจาก IL ไม่ใช่ซอร์สต้นฉบับของผู้พัฒนา</p>
<div class="note">ขอบเขตความครบถ้วน: ทำบัญชีครบทุก MethodDef ใน assembly 510 รายการ รวม accessor ของหน้าจอและโค้ด VB ที่สร้างอัตโนมัติ ส่วนงานที่มีตรรกะของผู้ใช้จริงมีขนาดเล็กกว่าหน้าจอมาก การมีช่องหรือปุ่มใน UI ไม่ได้ยืนยันว่าความสามารถนั้นทำงาน</div>
<h2>1. ภาพรวมการทำงาน</h2><div class="flow">Main → MyApplication → สร้าง Form → เปิด COM → DataReceived เก็บเฟรม → Timer1 แปลงค่าและแสดงผล → Timer2 อัปเดตไฟสถานะ<br>WRITE PARAM → แสดงแผงยืนยัน → OK → สร้างเฟรม 10 ไบต์ → SerialPort.Write</div>
<p>ค้นพบ SerialPort.Write เพียงจุดเดียวในเมธอด Button7_Click ไม่พบวงจรส่งคำขออ่านข้อมูลแบบ polling ในโค้ดของฟอร์มนี้ ข้อมูลแสดงผลจึงอาศัยข้อมูลที่เข้ามาทาง SerialPort โดยเงื่อนไขที่ปลายทางส่งข้อมูลยังพิสูจน์ไม่ได้จาก EXE เพียงไฟล์เดียว</p>''']
methods=[
('Timer1_Tick','สำคัญ','ตรวจ byte 0 = 0x5A อ่านข้อมูลและคำนวณ throttle percentage; ล้าง byte 0 เมื่อประมวลผลเสร็จ'),
('SerialPort1_DataReceived','สำคัญ','รับเฉพาะเมื่อ BytesToRead เท่ากับ 23; มากกว่านั้นทิ้ง buffer; น้อยกว่านั้นยังไม่อ่าน'),
('Connect_Click','สำคัญ','เปิด/ปิด COM ตาม CB_SerialPort.Text; เคลียร์ input และเปลี่ยนข้อความ/สีปุ่ม'),
('Timer2_Tick','สำคัญ','อ่าน MotorError bit 3 เพื่อ UnderVoltage และ bit 0 เพื่อ OverCurrent; ทำงานทุก 500 ms'),
('Button7_Click','สำคัญ','OK: แปลง 5 พารามิเตอร์ สร้างเฟรม 10 ไบต์และส่งเมื่อพอร์ตเปิดและ scanTime=0'),
('Button19_Click','เสริม','WRITE PARAM: แสดง Pn_WriteParam เท่านั้น'),
('Button20_Click','เสริม','CANCEL: ซ่อน Pn_WriteParam'),
('Button18_Click','ยังไม่ทำงาน','SAVE PARAM มี event handler แต่เมธอดว่าง'),
('.ctor / API_EVt()','เสริม','สร้าง Rx/Tx byte array ขนาด 65; ตั้ง scanTime, TimeLink, MotorOnOff, MotorError เป็น 0; InitializeComponent'),
('InitializeComponent','เสริม','สร้าง controls วางหน้า UI และกำหนดค่าเริ่มต้น; ไม่ใช่อัลกอริทึมควบคุมมอเตอร์'),
('Dispose','เสริม','คืนทรัพยากร components และ Form'),
('__ENCAddToList','เสริม','ติดตาม WeakReference ตามโครงสร้างที่ VB สร้างอัตโนมัติ ไม่ใช่สูตรมอเตอร์')]
parts+=['<h2>2. ฟังก์ชันหลักและฟังก์ชันเสริม</h2>',table(['เมธอด','ประเภท','พฤติกรรม'],methods)]
parts+=['''<h2>3. เฟรมรับและสูตรคำนวณทั้งหมดที่พบในตรรกะแสดงผล</h2><p>ออฟเซ็ตเริ่มนับจาก 0 นิยาม <code>U16BE(i) = 256 × B[i] + B[i+1]</code> โปรแกรมนำ byte ที่ไม่มีเครื่องหมายมาคำนวณเป็นจำนวนบวก ไม่ได้แปลง signed 16-bit</p>''',table(['byte','ข้อมูล','สูตรในโปรแกรม','หน่วย/ข้อสังเกต'],[
('0','ตัวบ่งชี้เฟรม','B[0] == 90 (0x5A)','ตรวจตอน Timer1'),('1','MotorOnOff','B[1]','เก็บไว้ แต่ไม่พบใช้อัปเดตสถานะต่อ'),('2','ไม่พบการใช้','—','ยังระบุความหมายไม่ได้'),('3','MotorError','B[3]','ใช้เพียง bit 0 และ 3'),('4–5','DC bus voltage','U16BE(4) / 10','V ตามข้อความ UI'),('6–7','Motor speed','U16BE(6)','RPM'),('8–9','DC bus current','U16BE(8) / 10','A ตาม UI'),('10–11','Phase current','U16BE(10) / 10','A'),('12–13','Throttle voltage','U16BE(12) / 100','V'),('14–15','MCU temperature','U16BE(14) / 10','°C ตาม UI; ไม่มี sign extension'),('16–17','MOSFET temperature','U16BE(16) / 10','°C'),('18–22','ไม่พบการใช้','—','ไม่พบตรวจ checksum หรือ trailer')]),
'''<pre>throttle_percent = Round((Vthrottle − Vmin) × 100 / (Vmax − Vmin))
ค่าเริ่มต้น Vmin = 0.8 V, Vmax = 4.8 V
ตัวอย่าง Vthrottle = 2.8 V → 50%
Round ของ Math.Round ใช้การปัดครึ่งเข้าจำนวนคู่โดยค่าเริ่มต้น</pre>
<p>สูตรนี้เป็นการปรับสเกลของแถบแสดงผล ไม่ใช่สูตรสร้าง PWM หรือคำนวณแรงบิด ตัวโค้ดเดิมใช้ <code>Operators.CompareString</code> เปรียบเทียบข้อความของแรงดันก่อนเข้าสูตร จึงไม่ได้ตรวจช่วงเป็นตัวเลขอย่างถูกต้องทุกกรณี เช่นข้อความ "10" อาจเปรียบเทียบน้อยกว่า "4.8"</p>
<h2>4. เฟรมเขียนพารามิเตอร์</h2>''',table(['byte','ค่า/แหล่งข้อมูล','ความหมายจากโค้ด'],[
('0','0x6A','ค่าคงที่หัวเฟรม'),('1','ToByte(TB_StartTorqe.Text)','Start torque ตามชื่อ UI; ไม่พบสูตรแปลงเป็น Nm'),('2','ToByte(TB_DCBusCurrentMax.Text)','DC bus current max; ไม่มีการคูณ 10'),('3','byte(Round(throttle_start_voltage × 10))','0.1 V ต่อหนึ่งหน่วย; 1.0 V → 10'),('4','ToByte(TB_PCMinTorque.Text)','เปอร์เซ็นต์ torque ต่ำสุดตาม UI'),('5','ToByte(TB_PCMaxTorque.Text)','เปอร์เซ็นต์ torque สูงสุดตาม UI'),('6–7','0x00, 0x00','array เริ่มเป็นศูนย์และไม่พบเขียนสองช่องนี้'),('8','0x66','ค่าคงที่ ไม่ยืนยันว่าเป็น checksum'),('9','0xAA','ค่าคงที่ท้ายเฟรม')]),
'''<pre>ค่าเริ่มต้นจาก UI → 6A 2D 46 0A 14 50 00 00 66 AA</pre>
<p>ค่าที่ส่งต้องแปลงเป็น byte ได้ (0–255) ถ้าใส่ข้อความผิดรูปแบบหรือค่าเกินช่วงอาจเกิด exception เพราะไม่มี try/catch รองรับใน handler เงื่อนไข <code>scanTime == 0</code> เป็นจริงตลอดตามเส้นทางที่พบ: ตัวแปรถูกตั้งเป็น 0 และไม่มีการเปลี่ยนค่าอื่น ไม่พบโค้ดตรวจ ACK ยืนยันว่าพารามิเตอร์ถูกบันทึกในอุปกรณ์แล้ว</p>
<h2>5. สิ่งที่เห็นบนหน้าจอกับสิ่งที่ทำงานจริง</h2>''',table(['ส่วน','สิ่งที่ยืนยัน'],[
('IMPORT PARAM / Button17','ไม่พบการผูก Click handler และไม่พบโค้ดอ่านไฟล์'),('SAVE PARAM / Button18','ผูก handler แต่ body ว่าง'),('WRITE PARAM / Button19','มี flow ส่งจริงตามเฟรมข้างต้น'),('Auto Scan / CheckBox1','ค่าเริ่มต้น checked; ไม่พบตรรกะใช้สถานะนี้'),('NumericUpDown1','แสดง 9600; ขอบเขต 1200–9600; ไม่พบตั้ง SerialPort.BaudRate จากค่านี้'),('COM selector','มี COM1–COM10 แบบคงที่; เลือก COM9 เริ่มต้น; ไม่พบ GetPortNames'),('รุ่นมอเตอร์ / nominal voltage / โหมดขับ / brake','มี controls แต่ไม่พบ handler ส่งค่าของ controls เหล่านี้'),('หน้าตั้งค่ามอเตอร์และการควบคุมอื่น','พารามิเตอร์ส่วนใหญ่มีเพียง UI; เฟรมส่งใช้เพียง 5 ช่องที่ระบุ'),('error status','พบโค้ดอัปเดตเพียง UnderVoltage และ OverCurrent'),('TimeLink','ตั้งเป็น 10 เมื่อรับ 23 ไบต์; ไม่พบ countdown หรือ timeout'),('หน้าค่าสถานะก่อนรับข้อมูล','มีค่าเริ่มต้นจำลอง เช่น 72 V, 20 A, 1200 RPM; ห้ามถือว่าเป็นค่าที่อ่านจากอุปกรณ์')]),
'''<p>ไม่พบการกำหนด BaudRate, Parity, DataBits, StopBits ในโค้ด initialize ที่ถอดได้ ค่าจึงอิง default ของ System.IO.Ports.SerialPort ใน runtime ที่ใช้ ไม่ควรถือว่า NumericUpDown ควบคุมพอร์ตได้แล้ว</p>
<h2>6. ข้อจำกัดและจุดปรับปรุงก่อนนำไปพัฒนาต่อ</h2>
<ol><li>เปลี่ยนการรับเป็นสะสม byte stream และแยกเฟรม เพราะเหตุการณ์รับหนึ่งครั้งอาจมีเศษเฟรมหรือหลายเฟรม โค้ดเดิมทิ้งข้อมูลเมื่อ BytesToRead &gt; 23</li>
<li>แยก Rx buffer ของ thread รับจาก thread UI ด้วย queue/lock เพื่อป้องกัน Timer1 อ่านระหว่างที่อีก thread กำลังเขียน</li>
<li>แปลงข้อความเป็นตัวเลขก่อนเปรียบเทียบ ตรวจ Vmax &gt; Vmin แล้ว clamp เปอร์เซ็นต์ในช่วง 0–100</li>
<li>ตรวจ input, connection error, invalid frame และเพิ่ม timeout/ACK ตามโปรโตคอลจริงที่ยืนยันได้ ไม่สมมติ checksum ของ byte 18–22</li>
<li>แยก Transport → Frame decoder → Data model → UI; ทดสอบด้วยเฟรมจำลองก่อนใช้กับอุปกรณ์</li>
<li>การควบคุมกระแส ความเร็ว แรงบิด FOC/PID หรือการชดเชยอุณหภูมิภายใน controller ไม่ปรากฏใน EXE นี้ ต้องมี firmware หรือสเปก controller เพิ่มเติมจึงจะอธิบายได้</li></ol>
<h2>7. โค้ดฟังก์ชันที่มีพฤติกรรมจริง</h2>''']
for n,_,_ in methods[:8]:parts.append(code_method(n))
parts.append('<h2>8. บัญชีครบทุกเมธอดใน assembly</h2><p>รวม property getter/setter, constructors, delegate และ VB helpers การนับนี้หมายถึง MethodDef ที่ประกาศอยู่ในไฟล์ ไม่รวม implementation ของ framework ภายนอก</p><p><a href="all_methods.csv">ดาวน์โหลด CSV ทั้งหมด</a> • <a href="decompiled/API_EVt/API_EVt.cs">โค้ดฟอร์มที่ถอดได้</a></p>')
rows=list(csv.DictReader((OUT/'all_methods.csv').open(encoding='utf-8-sig')))
counts=collections.Counter(r['category'] for r in rows);parts.append(table(['ประเภท','จำนวน'],counts.items()))
parts.append('<details><summary>เปิดบัญชี 510 เมธอด</summary><input placeholder="ค้นหาชื่อเมธอดหรือคลาส" oninput="filterRows(this)">'+table(['token','type','method','RVA','ประเภท'],[(r['token'],r['type'],r['method'],r['rva'],r['category']) for r in rows])+'</details>')
texts=re.findall(r'this\.(\w+)\.Text = "((?:[^"\\]|\\.)*)";',src)
parts.append('<h2>9. บัญชีข้อความและ controls ของ UI</h2><p>ใช้ตรวจความสามารถที่มีบนหน้าจอควบคู่กับรายการ handler ด้านบน การมี control ไม่เท่ากับมี implementation</p><details><summary>แสดง controls และข้อความเริ่มต้น</summary>'+table(['control','text'],texts)+'</details>')
parts.append('<h2>10. หลักฐานและวิธีทำซ้ำ</h2><p>อ่าน PE/.NET metadata ด้วย dnfile; ถอด IL ด้วย ILSpyCmd 9.1.0.7988; ตรวจ handler bindings, Read/Write call sites และการใช้ตัวแปรทุกจุดในซอร์สที่ถอดได้ ไม่ได้ build โค้ดที่กู้กลับหรือทดสอบกับ hardware</p><p><a href="binary_evidence/API_EV_v2.exe.json">SHA-256 และ PE metadata</a> • <a href="decompiled/API_EV_v2.csproj">โครงสร้าง project ที่ ILSpy สร้าง</a></p>')
(OUT/'report.html').write_text('<!doctype html><html lang="th"><meta charset="utf-8"><title>API_EV_v2 reverse engineering</title><style>'+CSS+'</style><main>'+''.join(parts)+'</main><script>function filterRows(i){let q=i.value.toLowerCase();i.parentElement.querySelectorAll("tbody tr").forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(q))}</script></html>',encoding='utf8')
pathlib.Path('work/report_style.css').write_text(CSS,encoding='utf8')
print('EV report written',len(rows),'methods',len(texts),'UI texts')
