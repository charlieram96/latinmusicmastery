"""Re-engrave dense 3.2 reading routines with clear accidentals and a final tonic measure."""
import copy
import json
import subprocess
from pathlib import Path
R=Path(__file__).resolve().parents[2]
source=json.loads((R/'local-artifacts/solfeo-course/backups/m03-routines-20261122/c02.json').read_text())
script=R/'scripts/solfeo/build-module-one-book.py'
scope={'__file__':str(script)}
exec(compile(script.read_text().split("pages=ns['DATA']['pages'];lessons=[]")[0],str(script),'exec'),scope)
# Leave room inside each measure for its leading accidental.
render=scope['code'].replace('pad=7;usable=bw-(18 if bars else 36)', 'pad=18;usable=bw-(29 if bars else 36)')
exec(compile(render,'reading-engraving','exec'),scope['ns'])
c4=float(subprocess.check_output(['node','-e',"console.log(require('@tonaljs/note').get('C4').freq)"],cwd=R))
for relative in ['local-artifacts/solfeo-course/book-audit/local-solfeo-m03-c02.json','local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m03-c02.json']:
 path=R/relative;book=json.loads(path.read_text())
 if len(book['practice'])<10:continue # Archived by author; never restore implicitly.
 for index,original in enumerate(source['pages'][5:7]):
  old=original['blocks'][0];block=copy.deepcopy(old);rows=[];examples=[]
  musical_rows=copy.deepcopy(old['rows'])
  for row in musical_rows:
   for bar in row['bars']:
    active={}
    for note in bar:
     pitch=note.get('pitch')
     if not pitch:continue
     identity=pitch[0]+pitch[-1];acc=pitch[1:-1].replace('n','')
     if identity in active and active[identity]==acc:note.pop('showAcc',None)
     active[identity]=acc
   row['bars'].append([{'pitch':'C4','dur':1}])
  for row in musical_rows:
   first=len(rows);bars=row['bars'];offsets=[0]
   for bar in bars:offsets.append(offsets[-1]+len(bar))
   start=0
   while start<len(bars):
    end=min(start+2,len(bars))
    # A tie must remain in the same system, including its destination.
    while end<len(bars) and any(a<offsets[end]<=z for a,z in row.get('ties',[])):end+=1
    lo,hi=offsets[start],offsets[end]
    new=copy.deepcopy(row);new['bars']=copy.deepcopy(bars[start:end]);new['hideMeter']=start>0
    new['ties']=[[a-lo,z-lo] for a,z in row.get('ties',[]) if lo<=a<=z<hi]
    new['beams']=[[n-lo for n in group] for group in row.get('beams',[]) if all(lo<=n<hi for n in group)]
    new.pop('barStyles',None)
    if end==len(bars):new['barStyles']={str(end-start-1):'final'}
    if start:new.pop('tempo',None)
    rows.append(new);start=end
   examples.append({'title':f'Ejemplo {len(examples)+1}','top':12+first*112,'bottom':12+len(rows)*112})
  block.update(rows=rows,height=len(rows)*112,rowHeights=[112]*len(rows))
  block.pop('vector',None)
  visual=copy.deepcopy(block)
  for row in visual['rows']:
   if row.get('hideMeter'):row.pop('meter',None)
  key=scope['vector'](visual);asset=copy.deepcopy(scope['assets'][key])
  # Insert the tonic in each original example, shifting later audio and note indices.
  original_audio=source['vectors'][old['vector']]['audio']
  audio=copy.deepcopy(original_audio);audio.update(events=[],pulses=[],stops=[])
  beat=60/audio['bpm'];extra=4*beat;begin=0;count=0
  for i,(row,end) in enumerate(zip(old['rows'],original_audio['stops'])):
   shift=i*extra
   audio['events'].extend(dict(e,start=e['start']+shift,visualIndex=e['visualIndex']+i) for e in original_audio['events'] if begin-1e-8<=e['start']<end-1e-8)
   audio['pulses'].extend(dict(p,start=p['start']+shift) for p in original_audio['pulses'] if begin-1e-8<=p['start']<end-1e-8)
   count+=sum(not n.get('rest',False) for bar in row['bars'] for n in bar)
   audio['events'].append(dict(frequency=c4,start=end+shift,duration=extra*.92,gain=.17,visualIndex=count+i,pitch='C4'))
   audio['pulses'].extend(dict(start=end+shift+j*beat,beat=j+1,beatsPerBar=4,beatSeconds=beat,bar=len(row['bars'])) for j in range(4))
   audio['stops'].append(end+shift+extra);begin=end
  audio['duration']=audio['stops'][-1]
  asset['audio']=audio;asset['examples']=examples
  block['vector']=key;book['vectors'][key]=asset
  book['practice'][8+index]['blocks']=[{'type':'reading-routines'},block]
 path.write_text(json.dumps(book,ensure_ascii=False,indent=2)+'\n')
print('Reflowed all five reading examples; redundant accidentals removed and final tonic synchronized.')
