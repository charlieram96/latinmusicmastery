import json,re,xml.etree.ElementTree as E
from pathlib import Path
# Imported engraving places the eighth-rest glyph too close to an un-beamed flag.
# Move the note and rest apart, retaining bar boundaries and playback hit targets.
for folder in ['local-artifacts/solfeo-course/book-audit','local-artifacts/solfeo-infantil-course/books']:
 p=Path(folder)/('local-solfeo-kids-m02-c05.json' if folder.endswith('books') else 'local-solfeo-m02-c05.json')
 d=json.loads(p.read_text());count=0
 for v in d['vectors'].values():
  if v.get('kind')!='score':continue
  root=E.fromstring('<svg>'+v['svg']+'</svg>'); els=list(root); changed=False
  for i,el in enumerate(els):
   if el.tag!='path' or not el.get('d','').startswith('M134 107') or i==0:continue
   prev=els[i-1]
   match=re.search(r'--note-order:(\d+)',prev.get('style',''))
   if not match:continue
   idx=int(match[1]);n=v['notes'][idx]
   if n.get('dur')!=8:continue
   matrix=el.get('transform','');parts=[float(x) for x in re.search(r'matrix\(([^)]+)\)',matrix)[1].split()]
   gap=parts[4]-n['x']
   if not 0<gap<17:continue
   n['x']-=3
   prev.set('transform','translate(-3 0)')
   parts[4]=n['x']+17
   el.set('transform','matrix('+ ' '.join(map(str,parts))+')')
   changed=True;count+=1
  if changed:v['svg']=''.join(E.tostring(e,encoding='unicode') for e in root)
 p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n');print(p,count)
