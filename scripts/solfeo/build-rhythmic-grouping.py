"""Introductory beaming lesson: shared notation, audio clock and bilingual copy."""
from pathlib import Path
import json,copy,re,subprocess
from xml.sax.saxutils import escape
R=Path(__file__).resolve().parents[2]
S=R/'scripts/solfeo/build-module-one-book.py';api={'__file__':str(S)}
exec(compile(S.read_text().split("pages=ns['DATA']['pages'];lessons=[]")[0],str(S),'exec'),api)
T=R/'lib/solfeo/book-en.json';tr=json.loads(T.read_text());vectors={}
def t(es,en):tr[es]=en;return es
def p(es,en):return {'type':'p','text':t(es,en)}
def page(es,en,blocks):return {'title':t(es,en),'blocks':blocks}
def notes(ds,pitches=None):
 return [{'pitch':(pitches or ['E4','F4','G4','F4'])[i%len(pitches or ['E4','F4','G4','F4'])],'dur':d} for i,d in enumerate(ds)]
freq=json.loads(subprocess.check_output(['node','-e',"const n=require('@tonaljs/note');process.stdout.write(JSON.stringify(Object.fromEntries(['C4','D4','E4','F4','G4'].map(p=>[p,n.get(p).freq]))))"],cwd=R))
def diagram(es,en,meter,bars,beam=True,mark=True,custom=None):
 beats=int(meter[0]);groups=[];index=0
 for bar in bars:
  assert abs(sum(4/e['dur'] for e in bar)-beats)<1e-9
  group=[];at=0
  for e in bar:
   if e['dur']>=8 and not e.get('rest'):group.append(index)
   else:
    if len(group)>1:groups.append(group)
    group=[]
   at+=4/e['dur'];index+=1
   if at%1==0:
    if len(group)>1:groups.append(group)
    group=[]
  if len(group)>1:groups.append(group)
 if custom is not None:groups=custom
 row={'meter':meter,'bars':bars,'beams':groups if beam else [],'space':8,'topOffset':64,'notePadding':14,'proportionalBars':True,'barStyles':{str(len(bars)-1):'final'}}
 block={'type':'diagram','kind':'score','height':150,'rowHeights':[150],'rows':[row]}
 k=api['vector'](block);v=copy.deepcopy(api['assets'][k]);pad=72;v['svg']=f'<g transform="translate(0 {pad})">{v["svg"]}</g>';v['height']+=pad;v['minDisplayWidth']=1000
 v['svg']+=f'<text x="40" y="19" font-family="Arial" font-size="11" fill="#65bca5">{escape(t(es,en))}</text>'
 # Stem/beam endpoints are derived from the same engraved note positions.
 if mark:
  flat=[e for bar in bars for e in bar];mapping={};ni=0
  for i,e in enumerate(flat):
   if not e.get('rest'):mapping[i]=ni;ni+=1
  targets=(groups[:2] if beam else [[i] for i,e in enumerate(flat) if e['dur']>=8 and not e.get('rest')][:1])
  for g in targets:
   ns=[v['notes'][mapping[i]] for i in g];x=(ns[0]['x']+ns[-1]['x'])/2+5.28;y=min(n['y'] for n in ns)+pad-28
   label=t('Barra de unión','Beam') if beam else t('Corchete individual','Individual flag')
   v['svg']+=f'<text x="{x}" y="43" text-anchor="middle" font-family="Arial" font-size="8" fill="#e77b13">{escape(label)}</text><path d="M{x} 49 V{y-5} m-3 -5 l3 5 l3 -5" fill="none" stroke="#e77b13" stroke-width="1.1"/>'
 events=[];pulses=[];time=0;idx=0
 for bi,bar in enumerate(bars):
  for beat in range(beats):pulses.append({'start':time+beat*.75,'beat':beat+1,'beatsPerBar':beats,'beatSeconds':.75,'bar':bi})
  for e in bar:
   duration=4/e['dur']*.75
   if not e.get('rest'):
    v['notes'][idx].update(y=v['notes'][idx]['y']+pad,beats=4/e['dur']);events.append({'pitch':e['pitch'],'frequency':freq[e['pitch']],'start':time,'duration':duration,'gain':.16,'visualIndex':idx});idx+=1
   time+=duration
 v['audio']={'bpm':80,'duration':time,'stops':[time],'events':events,'pulses':pulses};vectors[k]=v;block.update(vector=k,height=v['height']-24);return block
b1=notes([8,8,4,8,8,4]);b2=notes([8,8,4,2],['E4','D4','D4','C4'])
pages=[page('Corchete y barra de unión','Flags and beams',[
 p('El <b>corchete</b> es el trazo curvo de una figura individual. La <b>barra de unión</b> conecta las plicas de varias figuras cortas. Cambia su presentación, no su duración ni sus alturas.','A <b>flag</b> is the curved stroke on an individual note. A <b>beam</b> joins the stems of short notes. It changes their appearance, not their duration or pitch.'),
 p('Corchea: un corchete o una barra. Semicorchea: dos. Fusa: tres. La barra no es una ligadura: cada nota conserva su ataque. Puede quedar arriba o abajo según las plicas.','An eighth note has one flag or beam; a sixteenth has two; a thirty-second has three. A beam is not a tie: each note has its own attack. Beams may be above or below the notes, depending on stem direction.'),
 p('En compases de cuatro tiempos, puede tratarse cada pareja de tiempos como una unidad de agrupación. Por eso <b>agrupar cuatro corcheas no es un error ni cambia sus duraciones</b>. <small>Referencia: University of Vermont: Beaming Practice.</small>','In four-beat meters, each pair of beats may be treated as a grouping unit. Therefore, <b>grouping four eighth notes is not an error and does not change their durations</b>. <small>Reference: University of Vermont: Beaming Practice.</small>'),
 p('<b>¿Cómo decides entre las dos?</b><br/>Para enseñar o facilitar la identificación de cada pulso, <b>de dos en dos</b> resulta especialmente claro. Para una sucesión regular de corcheas, <b>de cuatro en cuatro</b> también es una convención admitida. La regla general es que la agrupación facilite reconocer la estructura métrica. <small>Referencia: The Open University: Grouping and beaming notes.</small>','<b>How do you choose between the two?</b><br/>To teach or make each beat easier to identify, <b>grouping in pairs</b> is especially clear. For a regular sequence of eighth notes, <b>grouping in fours</b> is also an accepted convention. The general principle is that grouping should make the metric structure easier to recognize. <small>Reference: The Open University: Grouping and beaming notes.</small>'),
 p('<b>¿Y por qué no unir las ocho con una sola barra?</b><br/>Porque, en la escritura convencional de este caso en <b>4/4</b>, se conserva la separación central entre los tiempos <b>2 y 3</b>. Una barra continua sobre las ocho corcheas ocultaría esa división. Kent State especifica que pueden unirse las cuatro corcheas de los tiempos <b>1–2</b> o <b>3–4</b>, pero no las cuatro que abarcan <b>2–3</b>. <small>Referencia: Kent State: Beaming Rules.</small>','<b>And why not join all eight with a single beam?</b><br/>Because conventional notation for this case in <b>4/4</b> preserves the central division between beats <b>2 and 3</b>. A continuous beam across all eight eighth notes would hide that division. Kent State specifies that four eighth notes on beats <b>1–2</b> or <b>3–4</b> may be beamed together, but not four spanning beats <b>2–3</b>. <small>Reference: Kent State: Beaming Rules.</small>'),
 p('<b>El mismo principio de claridad se aplica a otros compases, incluidos los ternarios y los irregulares.</b> Al agrupar las notas, se procura que se reconozcan los tiempos principales y la organización de los acentos del compás. La agrupación se adapta a su estructura métrica: no se trasladan automáticamente los grupos de 4/4 a todos los demás compases.','<b>The same principle of clarity applies to other meters, including triple and irregular meters.</b> Notes are grouped to make the main beats and the organization of metric accents recognizable. Grouping follows the structure of each meter: 4/4 groupings are not automatically transferred to every other meter.'),
 diagram('4/4 · Primero: corchetes separados','4/4 · First: separate flags','4/4',[b1,b2],False),
 diagram('4/4 · El mismo ritmo, agrupado','4/4 · The same rhythm, beamed','4/4',[b1,b2]),
 p('Escucha los dos modelos: suenan igual. Las flechas señalan el cambio de escritura.','Listen to both models: they sound the same. The arrows identify the notation change.')]),
 page('Agrupar por tiempos: 4/4, 3/4 y 2/4','Beaming by beat: 4/4, 3/4 and 2/4',[
 p('En estos compases, la negra vale un tiempo. Como pauta inicial, agrupamos dentro de cada tiempo: dos corcheas, cuatro semicorcheas u ocho fusas. Conserva el pulso mientras lees las subdivisiones.','In these meters, the quarter note is one beat. Our starting guideline is to beam within each beat: two eighths, four sixteenths or eight thirty-seconds. Keep the beat while reading its subdivisions.'),
 diagram('4/4 · Cuatro tiempos por compás','4/4 · Four beats per measure','4/4',[notes([8]*8),notes([8,8,4,2],['E4','D4','D4','C4'])]),
 diagram('3/4 · Tres tiempos por compás','3/4 · Three beats per measure','3/4',[notes([8]*6),notes([8,8,2],['E4','D4','C4'])]),
 diagram('2/4 · Dos tiempos por compás','2/4 · Two beats per measure','2/4',[notes([8]*4),notes([2],['C4'])])]),
 page('Dos y tres barras; grupos mixtos','Two and three beams; mixed groups',[
 p('Una barra principal reúne el grupo; las barras adicionales distinguen las figuras más breves. Un tramo corto de segunda barra pertenece a una semicorchea aislada dentro del grupo. Lee la duración de cada figura, no solo el número de notas.','A primary beam connects the group; additional beams distinguish shorter values. A short secondary beam belongs to an isolated sixteenth within the group. Read each note value, not just the number of notes.'),
 diagram('4/4 · Cuatro semicorcheas ocupan un tiempo','4/4 · Four sixteenths fill one beat','4/4',[notes([16]*4+[4,4,4]),notes([16]*4+[4,2],['E4','F4','E4','D4','D4','C4'])]),
 diagram('3/4 · Corcheas y semicorcheas combinadas','3/4 · Mixed eighths and sixteenths','3/4',[notes([8,16,16,16,16,8,4]),notes([16,8,16,2],['E4','F4','D4','C4'])]),
 diagram('2/4 · Fusas y semicorcheas en dos grupos de medio tiempo','2/4 · Thirty-seconds and sixteenths in two half-beat groups','2/4',[notes([32,32,16,16,32,32,4]),notes([2],['C4'])],custom=[[0,1,2],[3,4,5]]),
 p('En los grupos mixtos, ½ + ¼ + ¼ = 1 tiempo; también ¼ + ½ + ¼ = 1. Las fusas subdividen aún más el mismo pulso: no cambies la velocidad del metrónomo.','In mixed groups, ½ + ¼ + ¼ = one beat, as does ¼ + ½ + ¼. Thirty-seconds subdivide the same pulse further: do not change the metronome speed.')]),
 page('Cuándo dejar el corchete separado','When to keep a separate flag',[
 p('Si una nota corta queda sola en su grupo, conserva el corchete. No unimos negras ni blancas con barras. En estos primeros modelos separamos los grupos al cambiar de tiempo y ante silencios, para que su posición resulte evidente.','A short note that stands alone in its group keeps its flag. Quarter and half notes are not beamed. In these introductory models we separate groups at beat boundaries and rests to make their position clear.'),
 diagram('2/4 · Corchea aislada después de un silencio','2/4 · An isolated eighth after a rest','2/4',[[{'rest':True,'dur':8},{'pitch':'E4','dur':8},{'pitch':'D4','dur':4}],notes([2],['C4'])],False),
 p('Agrupar por tiempos es una pauta de lectura, no una regla sin excepciones. Se admiten grupos más amplios de corcheas; en 4/4 debe seguir clara la separación entre las dos mitades del compás. En algunas partituras vocales, los corchetes separados reflejan sílabas distintas.','Beaming by beat is a reading guideline, not an exceptionless rule. Broader eighth-note groups are accepted; in 4/4 the division between the two halves of the measure must remain clear. In some vocal scores, separate flags reflect separate syllables.'),
 diagram('4/4 · Otra escritura válida: dos grupos de cuatro corcheas','4/4 · Another valid notation: two groups of four eighths','4/4',[notes([8]*8),notes([1],['C4'])],custom=[[0,1,2,3],[4,5,6,7]]),
 p('Más adelante estudiaremos la agrupación de los compases compuestos. Por ahora, identifica el compás, localiza los tiempos y observa cómo las barras ayudan a reconocerlos.','Later we will study compound-meter beaming. For now, identify the meter, locate the beats and notice how beams help you recognize them.'),
 p('Fuentes: <a href="https://www.open.edu/openlearn/history-the-arts/music/an-introduction-music-theory/content-section-3.6">The Open University: Grouping and beaming notes</a>; <a href="https://odp.library.tamu.edu/stepstomusictheory/chapter/simple-meters/">Texas A&amp;M University Libraries: Steps to Music Theory</a>.','Sources: <a href="https://www.open.edu/openlearn/history-the-arts/music/an-introduction-music-theory/content-section-3.6">The Open University: Grouping and beaming notes</a>; <a href="https://odp.library.tamu.edu/stepstomusictheory/chapter/simple-meters/">Texas A&amp;M University Libraries: Steps to Music Theory</a>.')])]
# Keep provenance in metadata, not in student-facing paragraphs.
for pg in pages:
 pg['blocks']=[b for b in pg['blocks'] if not b.get('text','').startswith('Fuentes:')]
pages[0]['blocks'].insert(0,{'type':'rhythmic-grouping-chart'})
pages.append(page('Cuadro visual de agrupación rítmica','Visual rhythmic grouping chart',[{'type':'rhythmic-grouping-chart'}]))
book={'id':'local-solfeo-m04-c12','module':4,'number':12,'displayModule':5,'displayNumber':1,'title':t('5.1 · Agrupación rítmica','5.1 · Rhythmic grouping'),'sources':['https://www.open.edu/openlearn/history-the-arts/music/an-introduction-music-theory/content-section-3.6','https://odp.library.tamu.edu/stepstomusictheory/chapter/simple-meters/'],'pages':pages,'practice':[],'vectors':vectors,'lessonOnly':True,'sharedPlaybackControls':True,'nextHref':'/solfeo-preview?class=local-solfeo-m04-c02'}
def save(path,obj):
 raw=path.read_text() if path.exists() else '\n\n\n';path.write_text(json.dumps(obj,ensure_ascii=False,indent=2 if raw.count('\n')>2 else None)+'\n')
for prefix,folder,sub in [('local-solfeo','solfeo-course','book-audit'),('local-solfeo-kids','solfeo-infantil-course','books')]:
 root=R/'local-artifacts'/folder;path=root/'structure.json';outline=json.loads(path.read_text());section=next(s for s in outline['sections'] if s['id']==prefix+'-m04');cid=prefix+'-m04-c12';section['classes']=[c for c in section['classes'] if c['id']!=cid];c=copy.deepcopy(section['classes'][0]);c.update(id=cid,title=tr[book['title']],title_es=book['title']);c['items']=c['items'][:1];c['items'][0].update(id=cid+'-video',class_id=cid,title=tr[book['title']],title_es=book['title']);section['classes'].insert(0,c)
 for i,cl in enumerate(section['classes']):
  cl['order_index']=i
  for row in [cl]+cl.get('items',[]):
   for key in ['title','title_es']:
    row[key]=re.sub(r'^5\.\d+\s*·',f'5.{i+1} ·',row.get(key,'') or '')
  tr[cl['title_es']]=cl['title']
  bp=root/sub/(cl['id']+'.json');b=copy.deepcopy(book) if cl['id']==cid else json.loads(bp.read_text());b.update(id=cl['id'],title=cl['title_es'],displayNumber=i+1,displayModule=5)
  for pg in b['pages']:
   pg['title']=re.sub(r'^5\.\d+\s*·',f'5.{i+1} ·',pg.get('title',''))
  b['nextHref']=('/solfeo-preview?class=' if prefix=='local-solfeo' else '/dashboard/course/solfeo-aplicado?class=')+(section['classes'][i+1]['id'] if i+1<len(section['classes']) else prefix+'-m02-c07');save(bp,b)
 save(path,outline)
 # The preceding module now points at the new introduction.
 prev=root/sub/(prefix+'-m05-c07.json');b=json.loads(prev.read_text());b['nextHref']=('/solfeo-preview?class=' if prefix=='local-solfeo' else '/dashboard/course/solfeo-aplicado?class=')+cid;save(prev,b)
save(T,tr)
print('Created five content pages with two collapsible charts,',len(vectors),'synchronized demonstrations; renumbered module 5.')
