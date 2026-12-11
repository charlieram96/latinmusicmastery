"""Apply the shared 75/60 BPM reading rule, including written rests; keep agogic demonstrations."""
from pathlib import Path
import json
R=Path(__file__).resolve().parents[2]
def walk(x):
 if isinstance(x,list):
  for v in x:yield from walk(v)
 elif isinstance(x,dict):
  if x.get('vector'):yield x
  for k,v in x.items():
   if k!='vectors':yield from walk(v)
count=0
for folder in ['solfeo-course/book-audit','solfeo-infantil-course/books']:
 for path in (R/'local-artifacts'/folder).glob('*.json'):
  book=json.loads(path.read_text());dirty=False
  for d in walk(book):
   v=book.get('vectors',{}).get(d['vector'],{});a=v.get('audio')
   if not a:continue
   values=[e['dur'] for row in d.get('rows',[]) for bar in (row.get('bars') or [row.get('events',[])]) for e in bar if 'dur' in e]
   if values:a['readingDurations']=values
   if path.stem.endswith('m08-c03'):a['preserveTempo']=True
   if not a.get('preserveTempo'):
    bpm=60 if any(d>=8 for d in a.get('readingDurations',[n['dur'] for n in v.get('notes',[])])) else 75
    ratio=a['bpm']/bpm;a['bpm']=bpm;a['authoredTempo']=True;a['duration']*=ratio
    if 'stops' in a:a['stops']=[t*ratio for t in a['stops']]
    for e in a['events']:
     e['start']*=ratio;e['duration']*=ratio
     for n in e.get('continuations',[]):n['offset']*=ratio
    for p in a.get('pulses',[]):p['start']*=ratio;p['beatSeconds']*=ratio
   dirty=True;count+=1
  if dirty:path.write_text(json.dumps(book,ensure_ascii=False,separators=(',',':'))+'\n')
print('Updated',count,'shared audio models')
