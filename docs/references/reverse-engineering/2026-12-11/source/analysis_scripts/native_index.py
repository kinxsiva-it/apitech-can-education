import pathlib,json,csv,re,collections,sys
sys.path.insert(0,'work/pydeps');import pefile
root=pathlib.Path('outputs/APIBMSTool')
def chunks(binary):
 p=root/'native'/binary/'decompiled.c'
 if not p.exists():return {}
 s=p.read_text(encoding='utf8',errors='replace');r={}
 for m in re.finditer(r'/\* FUNCTION ([0-9a-f]+) (.*?) \*/\n(.*?)(?=/\* FUNCTION |\Z)',s,re.S):r[m[1]]=m[3]
 return r
def load(binary):
 folder=root/'native'/binary; ss=json.load((pathlib.Path('work/extracted')/(binary+('.exe' if binary=='APIBMSTool' else '.dll')+'.strings.json')).open(encoding='utf8')); st={int(v,16):t for _,v,t in ss}
 refs=collections.defaultdict(list)
 for r in csv.DictReader((folder/'references.tsv').open(encoding='utf8'),delimiter='\t'):
  try:t=st.get(int(r['to'],16))
  except:t=None
  if t and t not in refs[r['from_function']]:refs[r['from_function']].append(t)
 return list(csv.DictReader((folder/'functions.tsv').open(encoding='utf8'),delimiter='\t')),refs
if __name__=='__main__':
 binary=sys.argv[1] if len(sys.argv)>1 else 'APIBMSTool';fs,refs=load(binary);cs=chunks(binary)
 for f in fs:
  addr=f['address'];ts=refs[addr]
  if any(any(k.lower() in t.lower() for k in ['calibration','current','voltage','SOC','capacity','RealTime','Factory']) for t in ts):
   print(addr,f['name'],' | '.join(ts)[:1200])
 print('TOTAL',len(fs),'DECOMPILED',len(cs))
