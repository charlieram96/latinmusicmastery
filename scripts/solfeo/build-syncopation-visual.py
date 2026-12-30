"""First syncopation diagram: beat grid stays fixed while a weak attack sustains."""
from pathlib import Path
import json,copy,subprocess
from xml.sax.saxutils import escape
R=Path(__file__).resolve().parents[2];S=R/'scripts/solfeo/build-module-one-book.py';api={'__file__':str(S)}
exec(compile(S.read_text().split("pages=ns['DATA']['pages'];lessons=[]")[0],str(S),'exec'),api)
row={'meter':'4/4','bars':[[{'pitch':'G4','dur':8} for _ in range(8)]],'ties':[[1,2],[3,4],[5,6]],'barStyles':{'0':'final'},'space':8,'topOffset':64,'notePadding':20}
block={'type':'diagram','kind':'score','height':140,'rowHeights':[140],'rows':[row]}
k=api['vector'](block);v=copy.deepcopy(api['assets'][k]);pad=115;h=v['height']+pad+75
xs=[n['x'] for n in v['notes']];svg=f'<g transform="translate(0 {pad})">{v["svg"]}</g>';orange='#e77b13';green='#65bca5'
t=R/'lib/solfeo/book-en.json';translations=json.loads(t.read_text())
def tr(es,en):translations[es]=en;return es
def label(x,y,es,en,size=9,color=orange):
 return f'<text x="{x}" y="{y}" text-anchor="middle" font-family="Arial" font-size="{size}" fill="{color}">{escape(tr(es,en))}</text>'
svg+=label(298,18,'El pulso permanece; el sonido empieza antes del apoyo','The beat stays in place; the sound starts before the accent',12)
for j,x in enumerate(xs):
 svg+=label(x,43,str(j//2+1) if j%2==0 else 'y',str(j//2+1) if j%2==0 else 'and',12)
 svg+=label(x,60,'Apoyo' if j%2==0 else 'Parte','Beat' if j%2==0 else 'Weak',8,orange if j%2==0 else green)
 svg+=label(x,72,'del pulso' if j%2==0 else 'débil','onset' if j%2==0 else 'part',8,orange if j%2==0 else green)
 svg+=f'<path d="M{x} 98 V{pad+38}" stroke="{orange if j%2==0 else green}" stroke-width=".6" stroke-dasharray="2 3" fill="none"/>'
for beat in range(4):
 x1=xs[beat*2]-12;x2=xs[beat*2+1]+12
 svg+=f'<path d="M{x1} 94 v-7 H{x2} v7" stroke="{orange}" fill="none" stroke-width=".8"/>'
yn=max(n['y'] for n in v['notes'])+pad
for target in (2,4,6):
 xstrong=xs[target]
 svg+=f'<path d="M{xstrong} {h-76} V{yn+12} m-3 6 l3 -6 l3 6" stroke="{orange}" stroke-width="1.2" fill="none"/>'
 svg+=label(xstrong,h-62,'Aquí cae el apoyo','The beat falls here',8)
 svg+=label(xstrong,h-50,f'del tiempo {target//2+1}',f'beat {target//2+1}',8)
svg+=label(298,h-28,'El énfasis se anticipa a la parte débil; el sonido continúa sobre el apoyo.','The emphasis shifts earlier to the weak part; the sound continues over the beat.',9)
svg+=label(298,h-10,'Entra en «y» → sostén sobre el número siguiente, sin otro ataque.','Start on “and” → sustain over the next number without another attack.',9)
v.update(svg=svg,height=h,minDisplayWidth=1100)
for n in v['notes']:n['y']+=pad;n['beats']=.5
freq=float(subprocess.check_output(['node','-e',"process.stdout.write(String(require('@tonaljs/note').get('G4').freq))"],cwd=R))
events=[]
for i in range(8):
 if i in (2,4,6):continue
 events.append({'pitch':'G4','frequency':freq,'start':i*.375,'duration':.75 if i in (1,3,5) else .375,'gain':.16,'visualIndex':i,'continuations':[{'offset':.375,'visualIndex':i+1}] if i in (1,3,5) else []})
v['audio']={'bpm':80,'duration':3,'stops':[3],'events':events,'pulses':[{'start':i*.75,'beat':i+1,'beatsPerBar':4,'beatSeconds':.75,'bar':0} for i in range(4)]}
k+='-metric-grid';block.update(vector=k,height=h-24)
# Two concise reading examples below the annotated introduction.
def reading_example(meter,bars,ties):
 bars=[[{'pitch':n[0],'dur':n[1],**({'dots':n[2]} if len(n)>2 else {})} for n in bar] for bar in bars]
 def beats(n):return 4/n['dur']*(2-2**(-n.get('dots',0)))
 staff={'meter':meter,'bars':bars,'ties':ties,'barStyles':{str(len(bars)-1):'final'},'space':8,'topOffset':64,'notePadding':20,'title':tr(f'Síncopa en {meter}',f'Syncopation in {meter}')}
 if len(bars)>2:staff.update(proportionalBars=True,notePadding=12,centerWholeMeasures=True)
 model={'type':'diagram','kind':'score','height':140,'rowHeights':[140],'rows':[staff]}
 key=api['vector'](model);asset=copy.deepcopy(api['assets'][key]);asset['minDisplayWidth']=1000
 pitches=sorted({n['pitch'] for bar in bars for n in bar})
 frequencies=json.loads(subprocess.check_output(['node','-e',"const n=require('@tonaljs/note');process.stdout.write(JSON.stringify(Object.fromEntries("+json.dumps(pitches)+".map(p=>[p,n.get(p).freq]))))"],cwd=R))
 events=[];pulses=[];time=0;index=0;parents={end:start for start,end in ties};owners={}
 for bi,bar in enumerate(bars):
  assert sum(beats(n) for n in bar)==int(meter[0])
  for beat in range(int(meter[0])):pulses.append({'start':time+beat*.75,'beat':beat+1,'beatsPerBar':int(meter[0]),'beatSeconds':.75,'bar':bi})
  for n in bar:
   pitch=n['pitch'];duration=beats(n)*.75;asset['notes'][index]['beats']=beats(n)
   if index in parents:
    event=owners[parents[index]];event['continuations'].append({'offset':time-event['start'],'visualIndex':index});event['duration']+=duration
   else:
    event={'pitch':pitch,'frequency':frequencies[pitch],'start':time,'duration':duration,'gain':.16,'visualIndex':index,'continuations':[]};events.append(event)
   owners[index]=event;index+=1;time+=duration
 asset['audio']={'bpm':80,'duration':time,'stops':[time],'events':events,'pulses':pulses};model['vector']=key
 return model,key,asset
extra_examples=[
 reading_example('4/4',[
  [('C4',2,2),('E4',8)],
  [('E4',4),('G4',4,1),('F4',8),('F4',4)],
  [('E4',4),('F4',8),('G4',4),('E4',8),('D4',4)],
  [('C4',1)],
 ],[[1,2],[4,5]]),
 reading_example('3/4',[
  [('C4',4,1),('E4',8),('E4',4)],
  [('F4',4,1),('G4',8),('G4',8),('E4',8)],
  [('E4',4),('D4',4),('G4',4)],
  [('C4',2,1)],
 ],[[1,2],[4,5],[6,7]]),
 reading_example('3/4',[[('G4',8),('G4',8),('G4',4),('E4',4)],[('E4',8),('F4',8),('F4',4),('C4',4)],[('C4',2,1)]],[[1,2],[5,6]]),
 reading_example('2/4',[
  [('C4',8,1),('E4',16),('E4',8),('G4',8)],
  [('F4',8),('E4',8),('D4',8),('G4',8)],
  [('G4',4),('D4',4)],
  [('C4',2)],
 ],[[1,2],[7,8]]),
 reading_example('2/4',[[('G4',16),('G4',8),('G4',16),('E4',4)],[('G4',8),('G4',8),('G4',8),('C4',8)],[('C4',2)]],[[5,6]]),
]
# This example is separate from the three syncopations in the following grid.
def syncopation_example(page):
 blocks = page['blocks']
 for old in blocks:
  if old.get('tag') == 'syncopation-grid-copy':
   translations.pop(old.get('text'), None)
  if old.get('text','').startswith('Es decir, el sonido se anticipa al apoyo métrico esperado'):
   translations.pop(old['text'], None)
   old['text'] = tr(
    'Es decir, el sonido se anticipa al apoyo métrico esperado y se sostiene al llegar a él. La fuerza métrica es <b>relativa</b>. En 4/4, incluso un tiempo débil tiene más peso que la segunda mitad del tiempo anterior.',
    'In other words, the sound begins before the expected beat and continues through it. Metrical strength is <b>relative</b>. In 4/4, even a weak beat carries more weight than the second half of the previous beat.')
 example = {'type':'syncopation-example','text':tr('Ejemplo de síncopa','Example of syncopation'),'blocks':[
  {'type':'h','text':tr('1. Acentuación natural del compás de 4/4','1. Natural accents in 4/4')},
  {'type':'accent-table'},
  {'type':'h','text':tr('2. Las dos fracciones de cada tiempo','2. The two halves of each beat')},
  {'type':'p','text':tr('Cada tiempo, independientemente de su fuerza dentro del compás, tiene una primera fracción relativamente fuerte y una segunda fracción débil.',
   'Regardless of its strength within the measure, each beat has a relatively strong first half and a weak second half.')},
  {'type':'h','text':tr('3. ¿Dónde está exactamente la síncopa?','3. Where exactly is the syncopation?')},
  {'type':'p','text':tr('La síncopa está en las dos corcheas ligadas. El ataque que correspondería al comienzo del cuarto tiempo se anticipa a la segunda mitad del tercero, la «y» del 3. Cuando llega el cuarto tiempo, el sonido continúa sin volver a ejecutarse.',
   'The syncopation occurs in the two tied eighth notes. The attack expected on beat 4 comes half a beat early, on the “and” of 3. When beat 4 arrives, the sound continues without a new attack.')},
  {'type':'emphasis','text':tr('Aunque el cuarto tiempo sea débil dentro del compás, su primera fracción es más fuerte que la segunda fracción del tercer tiempo.',
   'Although beat 4 is weak within the measure, its first half is stronger than the second half of beat 3.')},
  {'type':'h','text':tr('4. Escucha la diferencia','4. Listen for the difference')},
  {'type':'p','text':tr('Marca los cuatro tiempos con el pie. Fíjate en el 4. ¿Escuchas un nuevo Sol o sigue sonando el anterior?',
   'Tap all four beats with your foot. Listen closely on beat 4. Do you hear a new G or does the previous one continue?')},
  {'type':'comparison'}
 ]}
 page['blocks'] = [z for z in blocks if z.get('tag') != 'syncopation-grid-copy' and z['type'] not in ('diagram','syncopation-example')]
 page['blocks'].append(example)
for path in [R/'local-artifacts/solfeo-course/book-audit/local-solfeo-m04-c03.json',R/'local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m04-c03.json']:
 b=json.loads(path.read_text());page=b['pages'][0];syncopation_example(page);page['blocks'].append(block);b['vectors'][k]=v
 for model,key,asset in extra_examples:
  page['blocks'].append(model);b['vectors'][key]=asset
 # Attach written continuation positions to sustained audio events throughout this class.
 for section in ('pages','practice'):
  for page in b.get(section,[]):
   for model in page.get('blocks',[]):
    asset=b['vectors'].get(model.get('vector'),{});audio=asset.get('audio',{})
    index=0
    for staff in model.get('rows',[]):
     positions=[];beat=0
     for bar in staff.get('bars',[]):
      for note in bar:
       length=4/note['dur']*(2-2**(-note.get('dots',int(note.get('dot',False)))))
       positions.append((None if note.get('rest') else index,beat))
       if not note.get('rest'):index+=1
       beat+=length
     roots={}
     for start,end in staff.get('ties',[]):
      root=roots.get(start,start);roots[end]=root
      source,origin=positions[root];target,at=positions[end]
      event=next((e for e in audio.get('events',[]) if e['visualIndex']==source),None)
      if event is not None and target is not None:
       continuation={'offset':(at-origin)*60/audio['bpm'],'visualIndex':target}
       existing=event.setdefault('continuations',[])
       if not any(n['visualIndex']==target for n in existing):existing.append(continuation)
 path.write_text(json.dumps(b,ensure_ascii=False,separators=(',',':'))+'\n')
t.write_text(json.dumps(translations,ensure_ascii=False,separators=(',',':'))+'\n')
print('Modelo de un compás: 8 subdivisiones, tres síncopas, 5 ataques y cuatro pulsos.')
