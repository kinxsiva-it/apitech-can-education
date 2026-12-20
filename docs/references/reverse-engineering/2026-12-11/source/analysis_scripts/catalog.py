import sys,pathlib,json,csv,re,struct,shutil
sys.path.insert(0,'work/pydeps')
import dnfile,pefile
OUT=pathlib.Path('outputs'); EV=OUT/'API_EV_v2'; BMS=OUT/'APIBMSTool';BMS.mkdir(exist_ok=True)
def csvwrite(p,rows):
 with p.open('w',newline='',encoding='utf-8-sig') as f:
  w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
p=dnfile.dnPE(r'C:\Users\User\Desktop\API_EV_v2\API_EV_v2.exe'); rows=[]
for t in p.net.mdtables.TypeDef:
 for mi in t.MethodList:
  m=mi.row; i=p.net.mdtables.MethodDef.rows.index(m)+1;n=str(m.Name);typ=str(t.TypeNamespace)+'.'+str(t.TypeName)
  cat='เสริม: .NET/VB generated'
  if str(t.TypeName)=='API_EVt':
   cat='เสริม: property accessor ของหน้าจอ' if n.startswith(('get_','set_')) else 'เสริม: สร้าง/ดูแลหน้าจอ'
   if n in ['Timer1_Tick','SerialPort1_DataReceived','Connect_Click','Timer2_Tick','Button7_Click']:cat='สำคัญ: ทำงานจริง'
   if n in ['Button19_Click','Button20_Click']:cat='เสริม: ควบคุมแผงยืนยัน'
   if n=='Button18_Click':cat='เสริม: เมธอดว่าง'
  rows.append({'token':f'0x06000000' if False else hex(0x06000000+i),'type':typ,'method':n,'rva':hex(m.Rva),'category':cat})
csvwrite(EV/'all_methods.csv',rows);print('EV methods',len(rows))
f=pathlib.Path(r'C:\Users\User\Desktop\APIBMSTool\APIBMSTool\APIBMSTool.exe');pe=pefile.PE(str(f));dialogs=[];resources=[]
def parse_dialog(data):
 pos=0
 def rd(fmt):
  nonlocal pos
  x=struct.unpack_from('<'+fmt,data,pos);pos+=struct.calcsize('<'+fmt);return x[0] if len(x)==1 else x
 def sz():
  nonlocal pos
  x=rd('H')
  if x==0:return ''
  if x==65535:return '#'+str(rd('H'))
  vals=[x]
  while True:
   x=rd('H')
   if x==0:break
   vals.append(x)
  return struct.pack('<'+'H'*len(vals),*vals).decode('utf-16le',errors='replace')
 ex=data[:4]==b'\x01\x00\xff\xff'
 if ex:rd('HH');helpid,ext,style=rd('III');n=rd('H');xy=rd('hhhh')
 else:style,ext=rd('II');n=rd('H');xy=rd('hhhh')
 menu,cls,title=sz(),sz(),sz()
 if style&0x40:
  rd('H')
  if ex:rd('HBB')
  sz()
 controls=[]
 for _ in range(n):
  pos=(pos+3)&~3
  if ex:rd('III');coords=rd('hhhh');cid=rd('I')
  else:rd('II');coords=rd('hhhh');cid=rd('H')
  cl,txt=sz(),sz();extra=rd('H');pos+=extra
  controls.append({'id':cid,'class':cl,'text':txt,'xywh':coords})
 return {'title':title,'controls':controls}
for rt in pe.DIRECTORY_ENTRY_RESOURCE.entries:
 for rn in rt.directory.entries:
  for rl in rn.directory.entries:
   d=rl.data.struct;b=pe.get_data(d.OffsetToData,d.Size);resources.append({'type':rt.id or str(rt.name),'name':rn.id or str(rn.name),'lang':rl.id,'size':d.Size})
   if rt.id==5:
    try:dialogs.append({'resource_id':rn.id,'lang':rl.id,**parse_dialog(b)})
    except Exception as e:dialogs.append({'resource_id':rn.id,'lang':rl.id,'error':str(e)})
(BMS/'dialogs.json').write_text(json.dumps(dialogs,ensure_ascii=False,indent=2),encoding='utf8')
csvwrite(BMS/'resources.csv',resources)
for d in dialogs:
 print('DIALOG',d['resource_id'],d['lang'],d.get('title'),len(d.get('controls',[])))
for evidence in pathlib.Path('work/extracted').iterdir():
 dest=(EV if evidence.name.startswith('API_EV_v2') else BMS)/'binary_evidence';dest.mkdir(exist_ok=True)
 shutil.copy2(evidence,dest/evidence.name)
