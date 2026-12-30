"""Introductory beaming lesson: shared notation, audio clock and bilingual copy."""
from pathlib import Path
import json,copy,re,subprocess,sys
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
 space=6.8  # Shared lesson 2.6 engraving size.
 row={'meter':meter,'bars':bars,'beams':groups if beam else [],'space':space,'topOffset':64,'notePadding':14,'proportionalBars':True,'barStyles':{str(len(bars)-1):'final'}}
 block={'type':'diagram','kind':'score','height':150,'rowHeights':[150],'rows':[row]}
 k=api['vector'](block);v=copy.deepcopy(api['assets'][k]);pad=30 if mark else 0
 v['svg']=f'<g transform="translate(0 {pad})">{v["svg"]}</g>'
 v['svg']+=f'<text x="40" y="19" font-family="Arial" font-size="9" fill="#65bca5">{escape(t(es,en))}</text>'
 # Stem/beam endpoints are derived from the same engraved note positions.
 if mark:
  flat=[e for bar in bars for e in bar];mapping={};ni=0
  for i,e in enumerate(flat):
   if not e.get('rest'):mapping[i]=ni;ni+=1
  targets=(groups[:2] if beam else [[i] for i,e in enumerate(flat) if e['dur']>=8 and not e.get('rest')][:1])
  for g in targets:
   ns=[v['notes'][mapping[i]] for i in g];x=(ns[0]['x']+ns[-1]['x'])/2+space*1.16-4;y=min(n['y'] for n in ns)+pad-space*3.5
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
 # Keep the playback card just below the lowest figure, as in the other rhythm diagrams.
 v['height']=max(note['y'] for note in v['notes'])+24
 v['audio']={'bpm':80,'duration':time,'stops':[time],'events':events,'pulses':pulses};vectors[k]=v;block.update(vector=k,height=v['height']-24);return block
b1=notes([8,8,4,8,8,4]);b2=notes([8,8,4,2],['E4','D4','D4','C4'])
pages=[page('Corchete y barra de unión','Flags and beams',[
 p('El <b>corchete</b> es el trazo curvo de una figura individual. La <b>barra de unión</b> conecta las plicas de varias figuras cortas. Cambia su presentación, no su duración ni sus alturas.','A <b>flag</b> is the curved stroke on an individual note. A <b>beam</b> joins the stems of short notes. It changes their appearance, not their duration or pitch.'),
 p('Corchea: un corchete o una barra. Semicorchea: dos. Fusa: tres. La barra no es una ligadura: cada nota conserva su ataque. Puede quedar arriba o abajo según las plicas.','An eighth note has one flag or beam; a sixteenth has two; a thirty-second has three. A beam is not a tie: each note has its own attack. Beams may be above or below the notes, depending on stem direction.'),
 *(p(item['es'],item['en']) for item in json.loads((R/'lib/solfeo/beaming-explanation.json').read_text())),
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
book={'id':'local-solfeo-m04-c12','module':4,'number':12,'displayModule':5,'displayNumber':1,'title':t('5.1 · Agrupación rítmica','5.1 · Rhythmic grouping'),'sources':['https://www.open.edu/openlearn/history-the-arts/music/an-introduction-music-theory/content-section-3.6','https://odp.library.tamu.edu/stepstomusictheory/chapter/simple-meters/'],'pages':pages,'practice':[],'vectors':vectors,'lessonOnly':True,'sharedPlaybackControls':True,'nextHref':'/solfeo-preview?class=local-solfeo-m04-c02'}
def save(path,obj):
 raw=path.read_text() if path.exists() else '\n\n\n';path.write_text(json.dumps(obj,ensure_ascii=False,indent=2 if raw.count('\n')>2 else None)+'\n')
# The numbered quiz readings have no hints or labels in the score. Keep the
# manual's clef, note spacing, compact meter and final bar in both languages.
def reading(number,meter,bars,beams):
 for bar in bars:
  assert sum(4/n['dur'] for n in bar)==int(meter[0])
 row={'meter':meter,'bars':bars,'beams':beams,'space':6.8,'topOffset':64,
      'notePadding':14,'proportionalBars':True,'barStyles':{str(len(bars)-1):'final'}}
 key=api['vector']({'type':'diagram','kind':'score','height':150,'rowHeights':[150],'rows':[row]})
 score=api['assets'][key]
 url=f'/local-course-assets/solfeo/agrupacion-ritmica/lectura-{number}.svg'
 output=R/'public'/url.lstrip('/')
 output.parent.mkdir(parents=True,exist_ok=True)
 output.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="25 17 {score["width"]-50} 94">{score["svg"]}</svg>\n')
 return url

def question(prompt,choices,correct,feedback,image=None):
 q={'question_es':prompt[0],'question_en':prompt[1],
    'choices':[{'es':es,'en':en} for es,en in choices],'correct':correct,
    'explanation_es':feedback[0],'explanation_en':feedback[1]}
 if image:q['image_url']=image
 return q

pair=notes([8,8,8,8],['E4','F4','G4','E4'])
questions=[
 question(
  ('Al agrupar las notas por tiempos en 4/4, ¿cuándo conviene dejar una corchea con su corchete individual?',
   'When grouping notes by beat in 4/4, when is it helpful to give an eighth note its own flag?'),
  [('Cuando dos corcheas seguidas completan un tiempo.','When two consecutive eighth notes fill one beat.'),
   ('Cuando comparte el tiempo con un silencio de corchea.','When it shares the beat with an eighth rest.'),
   ('Cuando forma un grupo de un tiempo con dos semicorcheas.','When it forms a one-beat group with two sixteenth notes.')],
  1,('La corchea y el silencio duran medio tiempo cada uno. En este modelo, la corchea conserva su corchete porque es la única nota de ese tiempo.',
     'The eighth note and the rest each last half a beat. In this model, the eighth note keeps its flag because it is the only note in that beat.')),
 question(
  ('Compara los dos compases de 2/4. ¿Qué cambia al sustituir los corchetes por barras de unión en el segundo compás?',
   'Compare the two measures of 2/4. What changes when beams replace the flags in the second measure?'),
  [('Cambia la agrupación visual. Se tocan las mismas cuatro notas con la misma duración.','The visual grouping changes. All four notes are played with the same durations.'),
   ('Cada pareja se toca con un solo ataque, como si fuera una negra.','Each pair is played with a single attack, like a quarter note.'),
   ('Cada corchea dura la mitad que en el primer compás.','Each eighth note lasts half as long as in the first measure.')],
  0,('En ambos compases hay cuatro corcheas y dos tiempos. Cada barra reúne dos corcheas y permite ver un tiempo completo. Cada nota conserva su ataque.',
     'Both measures have four eighth notes and two beats. Each beam groups two eighth notes into one visible beat. Each note keeps its own attack.'),
  reading(1,'2/4',[pair,pair],[[4,5],[6,7]])),
 question(
  ('En este compás de 4/4, ¿en qué tiempo se tocan las cuatro semicorcheas unidas por dos barras?',
   'In this measure of 4/4, on which beat do you play the four sixteenth notes joined by two beams?'),
  [('En el primer tiempo.','On the first beat.'),('En el segundo tiempo.','On the second beat.'),
   ('En el tercer tiempo.','On the third beat.'),('En el cuarto tiempo.','On the fourth beat.')],
  2,('La primera negra ocupa el primer tiempo y las dos corcheas, el segundo. Las cuatro semicorcheas completan el tercero y la última negra ocupa el cuarto.',
     'The first quarter note fills beat one and the two eighth notes fill beat two. The four sixteenth notes fill beat three and the final quarter note fills beat four.'),
  reading(2,'4/4',[notes([4,8,8,16,16,16,16,4],['E4','F4','G4','G4','F4','E4','D4','C4'])],[[1,2],[3,4,5,6]])),
 question(
  ('En este compás de 3/4, ¿cuánto dura en total el primer grupo de notas unidas por barras?',
   'In this measure of 3/4, how long does the first group of beamed notes last in total?'),
  [('Ocupa medio tiempo.','It lasts half a beat.'),('Ocupa un tiempo.','It lasts one beat.'),
   ('Ocupa un tiempo y medio.','It lasts one and a half beats.'),('Ocupa dos tiempos.','It lasts two beats.')],
  1,('El primer grupo tiene una corchea y dos semicorcheas. La corchea dura medio tiempo y cada semicorchea, un cuarto de tiempo. Juntas suman un tiempo (½ + ¼ + ¼ = 1).',
     'The first group contains one eighth note and two sixteenth notes. The eighth note lasts half a beat and each sixteenth note lasts a quarter of a beat. Together they fill one beat (½ + ¼ + ¼ = 1).'),
  reading(3,'3/4',[notes([8,16,16,8,8,4],['E4','F4','G4','F4','D4','C4'])],[[0,1,2],[3,4]]))
]

def enable_quiz(b,lesson):
 b.pop('noQuiz',None)
 b.update(lessonOnly=False,replaceLegacyQuiz=True,dictationPracticeOnly=True,questions=questions)
 if not any(i['item_type']=='QUIZ' for i in lesson['items']):
  item=copy.deepcopy(lesson['items'][0])
  item.update(id=lesson['id']+'-quiz',item_type='QUIZ',order_index=len(lesson['items']))
  lesson['items'].append(item)

# Refresh this quiz independently without regenerating other chapters or the lesson.
if '--quiz-only' in sys.argv:
 for prefix,folder,sub in [('local-solfeo','solfeo-course','book-audit'),('local-solfeo-kids','solfeo-infantil-course','books')]:
  root=R/'local-artifacts'/folder
  cid=prefix+'-m04-c12'
  path=root/'structure.json'
  outline=json.loads(path.read_text())
  lesson=next(c for section in outline['sections'] for c in section['classes'] if c['id']==cid)
  bp=root/sub/(cid+'.json')
  b=json.loads(bp.read_text())
  enable_quiz(b,lesson)
  for file,data in [(path,outline),(bp,b)]:
   raw=file.read_text()
   opts={'indent':2} if raw.count('\n')>2 else {'separators':(',',':')}
   file.write_text(json.dumps(data,ensure_ascii=False,**opts)+('\n' if raw.endswith('\n') else ''))
 sys.exit(0)

for prefix,folder,sub in [('local-solfeo','solfeo-course','book-audit'),('local-solfeo-kids','solfeo-infantil-course','books')]:
 root=R/'local-artifacts'/folder;path=root/'structure.json';outline=json.loads(path.read_text());section=next(s for s in outline['sections'] if s['id']==prefix+'-m04');cid=prefix+'-m04-c12';section['classes']=[c for c in section['classes'] if c['id']!=cid];c=copy.deepcopy(section['classes'][0]);c.update(id=cid,title=tr[book['title']],title_es=book['title']);c['items']=c['items'][:1];c['items'][0].update(id=cid+'-video',class_id=cid,title=tr[book['title']],title_es=book['title']);section['classes'].insert(0,c)
 activity=copy.deepcopy(c['items'][0])
 activity.update(id=cid+'-exercise',item_type='EXERCISE',order_index=1,title='Flags and beams',title_es='Corchetes y barras de unión')
 c['items'].append(activity)
 book.update(practice=[{'title':t(activity['title_es'],activity['title']),'blocks':[{'type':'symbol-trace','kind':'flags'}]}],practicePerTab=True)
 enable_quiz(book,c)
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
print('Created',len(pages),'content pages with one collapsible chart,',len(vectors),'synchronized demonstrations; renumbered module 5.')
