import sys,pathlib,json,re,hashlib
sys.path.insert(0,str(pathlib.Path(__file__).parent/'pydeps'))
import pefile
out=pathlib.Path('work/extracted');out.mkdir(exist_ok=True)
files=list(pathlib.Path(r'C:\Users\User\Desktop\APIBMSTool').rglob('*.exe'))+list(pathlib.Path(r'C:\Users\User\Desktop\APIBMSTool').rglob('*.dll'))+list(pathlib.Path(r'C:\Users\User\Desktop\API_EV_v2').glob('*.exe'))
for f in files:
 p=pefile.PE(str(f)); b=f.read_bytes();base=p.OPTIONAL_HEADER.ImageBase
 info={'file':str(f),'size':len(b),'sha256':hashlib.sha256(b).hexdigest(),'machine':hex(p.FILE_HEADER.Machine),'base':hex(base),'entry':hex(base+p.OPTIONAL_HEADER.AddressOfEntryPoint),'clr':p.OPTIONAL_HEADER.DATA_DIRECTORY[14].VirtualAddress,'sections':[(s.Name.decode(errors='replace').strip('\0'),hex(s.VirtualAddress),s.Misc_VirtualSize) for s in p.sections],'imports':{},'exports':[]}
 for d in getattr(p,'DIRECTORY_ENTRY_IMPORT',[]):info['imports'][d.dll.decode()]=[(hex(x.address),x.name.decode(errors='replace') if x.name else str(x.ordinal)) for x in d.imports]
 for s in getattr(getattr(p,'DIRECTORY_ENTRY_EXPORT',None),'symbols',[]):info['exports'].append((hex(base+s.address),s.name.decode(errors='replace') if s.name else str(s.ordinal)))
 (out/(f.name+'.json')).write_text(json.dumps(info,ensure_ascii=False,indent=2),encoding='utf8')
 strings=[]
 for pat,enc in [(rb'[\x20-\x7e]{4,}','ascii'),(rb'(?:[\x20-\x7e]\x00){4,}','utf-16le')]:
  for m in re.finditer(pat,b):
   try: va=base+p.get_rva_from_offset(m.start())
   except: va=0
   strings.append((m.start(),hex(va),m.group().decode(enc)))
 (out/(f.name+'.strings.json')).write_text(json.dumps(strings,ensure_ascii=False,indent=2),encoding='utf8')
 print(f.name,'CLR',info['clr'],'machine',info['machine'],'exports',len(info['exports']),'strings',len(strings),'imports',list(info['imports']))
