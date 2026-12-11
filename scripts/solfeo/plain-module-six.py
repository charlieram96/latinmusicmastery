"""Keep module six reading notation free of untaught expression markings.
Re-run after importing historical supplements. Preserve rhythm, ties and audio.
"""
from pathlib import Path
import json
ROOT=Path(__file__).resolve().parents[2]
script=ROOT/'scripts/solfeo/build-module-one-book.py'
api={'__file__':str(script)}
exec(compile(script.read_text().split("pages=ns['DATA']['pages'];lessons=[]")[0],str(script),'exec'),api)
remove={'breath','dynamic','hairpin','slurs','articulation','fermata','mark'}
def clean(x):
 if isinstance(x,dict):
  for k in list(x):
   if k in remove or (k=='tempo' and isinstance(x[k],str)):del x[k]
   elif k!='vectors':clean(x[k])
 elif isinstance(x,list):
  for v in x:clean(v)
def diagrams(x):
 if isinstance(x,dict):
  if x.get('type')=='diagram' and x.get('kind')=='score':yield x
  for k,v in x.items():
   if k!='vectors':yield from diagrams(v)
 elif isinstance(x,list):
  for v in x:yield from diagrams(v)
for folder,prefix,books in [('solfeo-course','local-solfeo-','book-audit'),('solfeo-infantil-course','local-solfeo-kids-','books')]:
 base=ROOT/'local-artifacts'/folder
 path=base/'structure.json';data=json.loads(path.read_text())
 section=next(s for s in data['sections'] if s['title_es'].startswith('Módulo 6:'))
 section['title_es']='Módulo 6: Lectura musical progresiva';section['title']='Module 6: Progressive music reading'
 path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
 for cls in section['classes']:
  path=base/books/(cls['id']+'.json');book=json.loads(path.read_text());count=0
  for block in list(diagrams(book)):
   original=json.dumps(block,sort_keys=True);clean(block)
   if json.dumps(block,sort_keys=True)!=original:
    key=block['vector'];newkey=api['vector'](block)
    book['vectors'][key]['svg']=api['assets'][newkey]['svg'];count+=1
  clean(book)
  path.write_text(json.dumps(book,ensure_ascii=False,separators=(',',':'))+'\n')
  print(cls['id'],count,'scores cleaned')
p=ROOT/'lib/solfeo/book-en.json';d=json.loads(p.read_text());d['Módulo 6: Lectura musical progresiva']='Module 6: Progressive music reading';p.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':'))+'\n')
