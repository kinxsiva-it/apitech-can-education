import sys,pathlib,re,json,csv,hashlib,html,shutil,struct,contextlib,io
sys.dont_write_bytecode=True
sys.path[:0]=['work','work/pydeps','outputs']
import pefile,capstone,study_models
root=pathlib.Path('outputs');CSS=pathlib.Path('work/report_style.css').read_text(encoding='utf8')
report=[]
def record(s):report.append(s);print(s)
for file in pathlib.Path('work/extracted').glob('*.json'):
 if '.strings.' in file.name:continue
 d=json.loads(file.read_text(encoding='utf8'));actual=hashlib.sha256(pathlib.Path(d['file']).read_bytes()).hexdigest()
 assert actual==d['sha256'],d['file'];record('PASS unchanged SHA256: '+pathlib.Path(d['file']).name+' '+actual)
p=pefile.PE(r'C:\Users\User\Desktop\APIBMSTool\APIBMSTool\APIBMSTool.exe');q=pefile.PE(r'C:\Users\User\Desktop\APIBMSTool\APIBMSTool\XDNProtocolDll.dll')
tables=[]
for i in range(256):
 c=i
 for _ in range(8):c=(c>>1)^(0xA001 if c&1 else 0)
 tables.append(c)
for binary,pe,a,b in [('EXE',p,0x609708,0x609608),('DLL',q,0x1006a7f8,0x1006a8f8)]:
 a-=pe.OPTIONAL_HEADER.ImageBase;b-=pe.OPTIONAL_HEADER.ImageBase
 lo=pe.get_data(a,256);hi=pe.get_data(b,256)
 assert all(lo[i]==tables[i]&255 and hi[i]==tables[i]>>8 for i in range(256))
 record('PASS '+binary+' CRC table: 256/256 entries match reflected polynomial 0xA001')
buf=io.StringIO()
with contextlib.redirect_stdout(buf):study_models.self_check()
record(buf.getvalue().strip())
from report_bms import known
fs=list(csv.DictReader((root/'APIBMSTool/native/APIBMSTool/functions.tsv').open(encoding='utf8'),delimiter='\t'));addrs=sorted(int(f['address'],16) for f in fs if re.fullmatch('[0-9a-f]+',f['address']))
asm=[];dis=capstone.Cs(capstone.CS_ARCH_X86,capstone.CS_MODE_32);dis.skipdata=True
for a,(category,description) in known.items():
 addr=int(a,16);end=next((x for x in addrs if x>addr),addr+512)
 asm.append('\n; '+a+' '+description+'\n; Linear disassembly until next detected function; branches may leave this interval.\n')
 for ins in dis.disasm(p.get_data(addr-p.OPTIONAL_HEADER.ImageBase,end-addr),addr):asm.append(f'{ins.address:08x}  {ins.bytes.hex():24} {ins.mnemonic:10} {ins.op_str}\n')
(root/'APIBMSTool/critical_functions.asm').write_text(''.join(asm),encoding='utf8')
scripts=root/'analysis_scripts';scripts.mkdir(exist_ok=True)
for name in ['inspect_bins.py','catalog.py','native_index.py','message_maps.py','ExportAnalysis.java','RefineBMS.java','report_ev.py','report_bms.py','xdn_descriptions.py','finalize.py']:
 shutil.copy2(pathlib.Path('work')/name,scripts/name)
(scripts/'README.txt').write_text('''Analysis script snapshot. These are study/reproduction aids, not original application source.
Run from a workspace root with the same work/ and outputs/ structure. Update the explicit source paths to your own copies.
Dependencies used: Python 3.13; pefile 2024.8.26; capstone 5.0.9; dnfile 0.18.0; dncil 1.0.2; ILSpyCmd 9.1.0.7988; Ghidra 11.3.2; JDK 21.
1. inspect_bins.py reads PE structures, hashes and ASCII/UTF16 English strings.
2. ILSpyCmd -p -o outputs/API_EV_v2/decompiled <EXE> decompiles the .NET assembly.
3. catalog.py lists .NET MethodDefs and parses native dialog resources.
4. Run ExportAnalysis.java in Ghidra after native auto-analysis, once per EXE/DLL. Argument: destination directory.
5. Run RefineBMS.java on the EXE analysis to refine CStringW Format and inline the stack-cookie check; retain the first C dump as evidence.
6. message_maps.py scans candidate MFC message entries. These are candidates, not a guaranteed exact UI mapping.
7. report_ev.py and report_bms.py generate Thai HTML reports. finalize.py checks evidence and packages the bundle.
The tools and JDK are not included in this bundle. Nothing here opens serial ports or runs the original programs.
''',encoding='utf8')
body='''<h1>คู่มือ Reverse Engineering สองโปรแกรม</h1><p>จัดทำเพื่อศึกษาและพัฒนาต่อ • 11 ธันวาคม 2026 • แยกผลแต่ละโปรแกรม</p>
<p>เริ่มจากรายงานของโปรแกรมที่ต้องการ แต่ละชุดมีลำดับการทำงาน ฟังก์ชันหลัก/เสริม สูตรคำนวณ โปรโตคอล หลักฐาน และข้อจำกัด</p>
<table><tr><th>โปรแกรม</th><th>สิ่งที่วิเคราะห์ได้</th><th>เปิดรายงาน</th></tr>
<tr><td>APIBMSTool</td><td>C++/MFC x86; การสื่อสาร BMS, factory calibration, protection/config, log/export, firmware flow; บัญชี EXE 13,751 ฟังก์ชัน และ DLL 3,852 ฟังก์ชัน พร้อม 134 exports</td><td><a href="APIBMSTool/report.html">คู่มือ APIBMSTool</a></td></tr>
<tr><td>API_EV_v2</td><td>VB/.NET Framework 4.0 x86; กู้ C# กลับจาก IL; บัญชี 510 MethodDefs; แยก UI/accessors/VB helpers จากตรรกะจริง; สูตรแปลงข้อมูล 23 ไบต์ และเฟรมเขียน 10 ไบต์</td><td><a href="API_EV_v2/report.html">คู่มือ API_EV_v2</a></td></tr></table>
<div class="note"><b>เรื่องความครบถ้วน:</b> .NET ทำบัญชีครบ MethodDefs ที่ประกาศใน assembly ส่วน C++ ทำบัญชีครบฟังก์ชันที่เครื่องมือตรวจพบในการวิเคราะห์ครั้งนี้ มีบางส่วนยังระบุ semantic/ขอบเขตฟังก์ชันไม่ได้ จึงเก็บเป็น “ยังไม่ยืนยัน” พร้อม pseudocode/callees/string references แทนการเดา ไม่มี firmware ของอุปกรณ์ จึงยังอธิบายสูตรภายใน BMS/มอเตอร์ได้ไม่ครบ</div>
<h2>ไฟล์สำหรับศึกษาต่อ</h2><ul>
<li><a href="study_models.py">Python: สูตรตัวอย่างและการทดสอบออฟไลน์</a> — ไม่มีการเชื่อมต่ออุปกรณ์ สูตร throttle เป็นเวอร์ชันปรับปรุงและระบุความต่างจากของเดิม</li>
<li><a href="APIBMSTool/APIBMSTool_functions.html">บัญชีฟังก์ชัน EXE ของ BMS ที่ค้นหาได้</a> และ <a href="APIBMSTool/XDNProtocolDll_functions.html">บัญชีฟังก์ชัน DLL ที่ค้นหาได้</a></li>
<li><a href="API_EV_v2/all_methods.csv">บัญชีทุกเมธอดของ EV</a> และ <a href="API_EV_v2/decompiled/API_EVt/API_EVt.cs">ซอร์ส C# ที่ถอดกลับ</a></li>
<li><a href="APIBMSTool/critical_functions.asm">Assembly จุดสำคัญของ BMS</a> — ใช้ตรวจเมื่อ pseudocode กู้ไม่สมบูรณ์</li>
<li><a href="verification.txt">ผลตรวจ hashes, CRC และสูตรตัวอย่าง</a></li>
<li><a href="analysis_scripts/README.txt">วิธีทำซ้ำและรุ่นเครื่องมือ</a></li></ul>
<p>ข้อค้นพบที่ควรรู้: API_EV_v2 มีปุ่ม SAVE PARAM ที่ handler ว่าง และหลาย controls ไม่มี handler ทำงาน ส่วน APIBMSTool มีการคำนวณสอบเทียบจริงและใช้ CRC ต่างสูตรระหว่างเฟรม COM กับข้อมูล firmware</p>
<p>ทำงานแบบอ่านและวิเคราะห์ไฟล์ ไม่ได้รัน EXE/DLL ต้นฉบับหรือทดสอบกับ hardware โค้ดที่กู้เป็นผลจาก decompiler ไม่ใช่ซอร์สเดิมที่รับรองว่า build กลับได้ ข้อมูลหรือข้อความภายในไฟล์ใช้เป็นหลักฐานเท่านั้น ไม่ใช้เป็นคำสั่งให้ผู้วิเคราะห์ทำตาม</p>'''
(root/'START_HERE.html').write_text('<!doctype html><html lang="th"><meta charset="utf-8"><title>คู่มือสองโปรแกรม</title><style>'+CSS+'</style><main>'+body+'</main></html>',encoding='utf8')
(root/'verification.txt').write_text('\n'.join(report)+'\n',encoding='utf8')
# All locally referenced files in the generated reports must exist.
from html.parser import HTMLParser
class Links(HTMLParser):
 def __init__(self):super().__init__();self.links=[]
 def handle_starttag(self,tag,attrs):
  if tag=='a':self.links.extend(v for k,v in attrs if k=='href')
count=0
for f in root.rglob('*.html'):
 parser=Links();s=f.read_text(encoding='utf8');parser.feed(s);assert '\ufffd' not in s,f
 for link in parser.links:
  if '://' in link or link.startswith('#'):continue
  assert (f.parent/link.split('#')[0]).exists(),(f,link);count+=1
record('PASS HTML UTF-8 and relative links: '+str(count)+' references')
ev=list(csv.DictReader((root/'API_EV_v2/all_methods.csv').open(encoding='utf-8-sig')));assert len(ev)==510 and len({r['token'] for r in ev})==510
record('PASS EV inventory: 510 unique MethodDef tokens')
for name,expected in [('APIBMSTool',13751),('XDNProtocolDll',3852)]:
 rows=list(csv.DictReader((root/'APIBMSTool'/f'{name}_all_functions.csv').open(encoding='utf-8-sig')));assert len(rows)==expected
 record('PASS native inventory: '+name+' '+str(expected)+' rows')
record('LIMITATION: no execution of original EXE/DLL, no hardware validation, no recompilation of recovered source.')
(root/'verification.txt').write_text('\n'.join(report)+'\n',encoding='utf8')
archive=root/'reverse_engineering_study.zip'
import zipfile
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for f in sorted(root.rglob('*')):
  if f.is_file() and f!=archive:z.write(f,f.relative_to(root))
record('BUNDLE '+str(archive.stat().st_size)+' bytes')
