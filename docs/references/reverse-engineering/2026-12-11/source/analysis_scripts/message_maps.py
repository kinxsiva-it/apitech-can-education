import sys,pathlib,json,struct,csv,collections
sys.path.insert(0,'work/pydeps');import pefile
root=pathlib.Path('outputs/APIBMSTool');p=pefile.PE(r'C:\Users\User\Desktop\APIBMSTool\APIBMSTool\APIBMSTool.exe');base=p.OPTIONAL_HEADER.ImageBase
ds=json.load((root/'dialogs.json').open(encoding='utf8'));labels=collections.defaultdict(list)
for d in ds:
 if d['lang']!=1033:continue
 for c in d.get('controls',[]):
  if c['text'] and c['id']!=4294967295:labels[c['id']].append(f"dialog {d['resource_id']}: {c['text']}")
rows=[]
for sec in p.sections:
 if sec.Characteristics&0x20000000:continue
 b=sec.get_data()
 for o in range(0,len(b)-24,4):
  msg,code,cid,last,sig,fn=struct.unpack_from('<6I',b,o)
  if msg not in [0x111,0x113,0x4e,0xf,0x5,0x10,0x100,0x201,0x202,0x203] or not 0x401000<=fn<0x448000 or not 0<sig<200:continue
  if msg==0x111 and not 1<=cid<=65000:continue
  if cid!=last:continue
  rows.append({'entry_va':hex(base+sec.VirtualAddress+o),'message':hex(msg),'notification':code,'control_id':cid,'signature_enum':sig,'handler':f'{fn:08x}','UI_text':' | '.join(labels.get(cid,[])),'confidence':'candidate static MFC message map; labels may repeat across dialogs'})
with (root/'message_map_candidates.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
print('MFC candidate entries',len(rows),'handlers',len(set(r['handler'] for r in rows)))
