"""Insert the chromatic lesson first in module three; retain existing stable lesson IDs."""
from pathlib import Path
import json,copy,re,subprocess,hashlib
R=Path(__file__).resolve().parents[2]
S=R/'scripts/solfeo/build-module-one-book.py';api={'__file__':str(S)}
exec(compile(S.read_text().split("pages=ns['DATA']['pages'];lessons=[]")[0],str(S),'exec'),api)
def save(p,d):p.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':'))+'\n')
tp=R/'lib/solfeo/book-en.json';trdata=json.loads(tp.read_text())
def tr(es,en):trdata[es]=en;return es
def para(es,en):return {'type':'p','text':tr(es,en)}
up=['C4','C#4','D4','D#4','E4','F4','F#4','G4','G#4','A4','A#4','B4','C5']
down=['C5','B4','Bb4','A4','Ab4','G4','Gb4','F4','E4','Eb4','D4','Db4','C4']
pitches=json.loads(subprocess.check_output(['node','-e',"const n=require('@tonaljs/note');process.stdout.write(JSON.stringify(Object.fromEntries("+json.dumps(sorted(set(up+down)))+".map(p=>[p,{frequency:n.get(p).freq,midi:n.get(p).midi}]))))"],cwd=R))
rows=[]
for i,notes in enumerate([up,down]):
 rows.append({'title':tr('Escala cromática · '+('ascendente con sostenidos' if i==0 else 'descendente con bemoles'),'Chromatic scale · '+('ascending with sharps' if i==0 else 'descending with flats')),'meter':'4/4','space':6.8,'topOffset':60,'centerWholeMeasures':True,'bars':[[{'pitch':p,'dur':1}] for p in notes],'scaleSteps':True,'intervals':['S']*12,'barStyles':{'12':'final'} if i else {}})
block={'type':'diagram','kind':'score','rows':rows,'height':280,'rowHeights':[140,140]}
k=api['vector'](block);v=copy.deepcopy(api['assets'][k]);block['vector']=k
v.update(scalePiano=True,scaleDirectionLength=13,continuousScale=True,minDisplayWidth=1100)
events=[];pulses=[]
for i,p in enumerate(up+down):
 v['notes'][i]['pitch']=p;v['notes'][i]['beats']=4
 events.append({'pitch':p,'frequency':pitches[p]['frequency'],'start':i*2.4,'duration':2.4,'gain':.17,'visualIndex':i})
 pulses.extend({'start':i*2.4+j*.6,'beat':j+1,'beatsPerBar':4,'beatSeconds':.6,'bar':i} for j in range(4))
v['audio']={'bpm':100,'duration':62.4,'stops':[62.4],'events':events,'pulses':pulses}
title=tr('3.1 · Escala cromática','3.1 · Chromatic scale')
# Use the original engraving and note positions from Key signatures (4.1).
accidental_id='m03-c02-accidental-effects'
accidental_vector=json.loads((R/'local-artifacts/solfeo-course/book-audit/local-solfeo-m03-c02.json').read_text())['vectors'][accidental_id]
def heading(es,en):return {'type':'h','text':tr(es,en)}
def accidental_table(headers,rows):
 head=''.join(f'<th scope="col">{label}</th>' for label in headers)
 body=''.join(f'<tr><td><span data-accidental-symbol="true">{symbol}</span></td><th scope="row">{name}</th><td>{effect}</td><td>{example}</td></tr>' for symbol,name,effect,example in rows)
 return f'<table><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table>'
intro=[
 para('Hasta ahora hemos conocido los siete nombres de las notas musicales y su ubicación en el pentagrama. Sin embargo, entre algunos de estos sonidos naturales existen otros sonidos intermedios que también forman parte de nuestro sistema musical.',
      'We have learned the seven note names and where to find them on the staff. Between some of these natural notes we can play other pitches that also belong to our musical system.'),
 para('Para representar estos sonidos utilizamos unos símbolos llamados <b>alteraciones musicales</b>, que permiten modificar la altura de una nota sin cambiar su nombre básico.',
      'We use symbols called <b>accidentals</b> to write these pitches. They change the pitch of a note while keeping its letter name.'),
 heading('Las alteraciones musicales','Accidentals'),
 para(accidental_table(['Símbolo','Nombre','Función','Ejemplo'],[
       ('♯','Sostenido','Eleva un semitono la altura de una nota natural.','Fa → Fa♯'),
       ('♭','Bemol','Baja un semitono la altura de una nota natural.','Si → Si♭'),
       ('♮','Becuadro','Restablece la altura natural de una nota alterada.','Sol♯ → Sol♮')]),
      accidental_table(['Symbol','Name','Function','Example'],[
       ('♯','Sharp','Raises a natural note by one half step.','F → F♯'),
       ('♭','Flat','Lowers a natural note by one half step.','B → B♭'),
       ('♮','Natural','Restores a note to its natural pitch.','G♯ → G♮')])),
 para('El <b>semitono</b> es la distancia más pequeña entre dos sonidos consecutivos del sistema musical temperado que utilizaremos en este curso. En el piano corresponde a la distancia entre dos teclas inmediatamente contiguas, independientemente de su color.',
      'A <b>half step</b>, or semitone, is the smallest distance between two pitches in the equal temperament system we use in this course. On a piano, it is the distance between two adjacent keys, regardless of their color.'),
 para('En el pentagrama, la alteración se escribe <b>antes de la nota</b>, a la misma altura que su cabeza. Escucha cada par y observa cómo cambia el sonido aunque las dos notas ocupen la misma línea o el mismo espacio.',
      'On the staff, an accidental appears <b>before the note</b>, level with the notehead. Listen to each pair and notice how the pitch changes while both notes stay on the same line or in the same space.'),
 {'type':'diagram','kind':'score','vector':accidental_id},
 heading('La escala cromática','The chromatic scale'),
 para('Una vez conocidos estos símbolos, podemos recorrer de manera consecutiva todos los sonidos de nuestro sistema musical.',
      'Now that we know these symbols, we can play all the pitches in our musical system in order.'),
 para('La <b>escala cromática</b> es una sucesión de sonidos que avanza exclusivamente por <b>semitonos</b>, tanto en sentido ascendente como descendente. Comprende doce sonidos diferentes dentro de una octava. Si repetimos la nota inicial una octava más arriba, escribimos trece notas.',
      'The <b>chromatic scale</b> moves entirely in <b>half steps</b>, both ascending and descending. It includes twelve different pitches within an octave. If we repeat the starting note an octave higher, we write thirteen notes.'),
 para('En el <b>sistema de temperamento igual</b>, la octava se divide en doce semitonos de igual tamaño. En un piano afinado según este sistema, Do♯ y Re♭ corresponden a una misma tecla y producen el mismo sonido, aunque se escriban de manera diferente.',
      'In <b>equal temperament</b>, the octave is divided into twelve equal half steps. On a piano tuned this way, C♯ and D♭ share a key and sound the same, even though they are written differently.'),
 para('En el piano, para ejecutar la escala cromática, recorremos <b>todas las teclas consecutivas, blancas y negras, sin saltar ninguna</b>. Entre Mi y Fa, así como entre Si y Do, ya existe una distancia de un semitono, aunque no haya una tecla negra entre ellas.',
      'To play the chromatic scale on the piano, play <b>every consecutive key, white and black, without skipping any</b>. E and F are a half step apart, as are B and C, even though there is no black key between them.'),
 heading('Escritura de la escala cromática','Writing the chromatic scale'),
 para('En los siguientes ejemplos utilizaremos <b>sostenidos al ascender y bemoles al descender</b>. Esta forma de escritura facilita el aprendizaje y la identificación de los sonidos. En una obra musical, la elección de las alteraciones dependerá del contexto.',
      'In the following examples we use <b>sharps going up and flats going down</b>. This makes the pitches easier to learn and identify. In a piece of music, the choice of accidentals depends on the context.'),
 para('Todos los arcos indican <b>ST = semitono</b>. Cada redonda ocupa un compás de <b>4/4</b> y se sostiene durante cuatro tiempos.',
      'Each arc indicates <b>ST = semitone</b>. Each whole note fills one measure of <b>4/4</b> and lasts four beats.'),
 para('<b>Nota aclaratoria.</b> Una octava es la distancia entre una nota y la siguiente del mismo nombre y alteración en sentido ascendente o descendente. Por ejemplo, de Do4 a Do5 hay una octava. En la escala cromática, si contamos ambos Do, escribimos trece notas.',
      '<b>Note.</b> An octave is the distance from a note to the next note with the same name and accidental, going up or down. For example, C4 to C5 is one octave. Counting both Cs, we write thirteen notes in the chromatic scale.'),
]
# Compact reference: six whole notes in one staff, one measure per pitch.
octave_id='m03-c14-octave-pairs'
octave_pitches=('C4','C5','E4','E5','F4','F5')
octave_block={'type':'diagram','kind':'score','height':66,'rows':[{
 'meter':'4/4','space':6.8,'topOffset':45,'centerWholeMeasures':True,
 'bars':[[{'pitch':pitch,'dur':1}] for pitch in octave_pitches],'barStyles':{'5':'final'}}]}
original_width=api['ns']['CW']
try:
 api['ns']['CW']=354
 octave_vector=copy.deepcopy(api['assets'][api['vector'](octave_block)])
finally:
 api['ns']['CW']=original_width
octave_block['vector']=octave_id
octave_vector.update(illustrationOnly=True,showPlaybackNames=False)
octave_label=tr('1 octava','1 octave')
for note,syllable in zip(octave_vector['notes'],('Do4','Do5','Mi4','Mi5','Fa4','Fa5')):
 # Bravura whole-note midpoint in place of the renderer's quarter-note hit anchor.
 note['x']=round(note['x']-4+211*6.8*4/1000,4)
 label=tr(syllable,note['pitch'])
 octave_vector['svg']+=f'<text x="{note["x"]}" y="81" text-anchor="middle" font-size="9" fill="#252723">{label}</text>'
for i in (0,2,4):
 left,right=[note['x'] for note in octave_vector['notes'][i:i+2]]
 octave_vector['svg']+=f'<path d="M{left} 21V16H{right}V21" fill="none" stroke="#df670b" stroke-width=".85"/><text x="{(left+right)/2}" y="11" text-anchor="middle" font-size="8" fill="#df670b">{octave_label}</text>'
def chromatic_question(prompt,choices,correct,feedback):
 return dict(question_es=prompt[0],question_en=prompt[1],choices=[dict(es=a,en=b) for a,b in choices],
             correct=correct,explanation_es=feedback[0],explanation_en=feedback[1],sourcePage=2)
questions=[
 chromatic_question(
  ('¿Qué distancia separa dos sonidos consecutivos de la escala cromática?','How far apart are consecutive pitches in the chromatic scale?'),
  [('Un tono','A whole step'),('Un semitono','A half step'),('Una octava','An octave')],1,
  ('En el piano avanzas a la tecla inmediata, sea blanca o negra. Esa distancia es un semitono.','Move to the adjacent piano key, white or black. That distance is a half step.')),
 chromatic_question(
  ('En el modelo ascendente de esta clase, ¿qué nota va entre Fa4 y Sol4?','In this lesson’s ascending model, which note goes between F4 and G4?'),
  [('Fa♯4','F♯4'),('Fa♭4','F♭4'),('Sol♯4','G♯4')],0,
  ('Subimos un semitono desde Fa4 hasta Fa♯4 y otro hasta Sol4.','We go up a half step from F4 to F♯4 and another to G4.')),
 chromatic_question(
  ('Al bajar desde Si4 hasta La4 con el modelo de la clase, ¿qué nota falta entre ambas?','Going down from B4 to A4 as shown in the lesson, which note goes between them?'),
  [('La♭4','A♭4'),('Si♯4','B♯4'),('Si♭4','B♭4')],2,
  ('El bemol baja Si4 un semitono. El recorrido es Si4, Si♭4 y La4.','A flat lowers B4 by a half step. The notes are B4, B♭4 and A4.')),
 chromatic_question(
  ('Al subir por la escala cromática de Do4 a Do5, ¿cuántas notas escribes si incluyes ambos Do?','How many notes do you write going up the chromatic scale from C4 to C5, including both Cs?'),
  [('Doce','Twelve'),('Trece','Thirteen'),('Ocho','Eight')],1,
  ('Partes de Do4 y avanzas doce semitonos hasta Do5. Con la nota inicial escribes trece notas.','Start on C4 and move up twelve half steps to C5. Including the starting note gives thirteen notes.')),
]
def chromatic_items(item):
 return [dict(item,id=item['class_id']+'-'+kind.lower(),item_type=kind,order_index=i) for i,kind in enumerate(['VIDEO','EXERCISE','QUIZ'])]
book={'id':'local-solfeo-m03-c14','module':3,'number':14,'displayNumber':1,'title':title,'lessonOnly': False, 'chromaticPractice': True, 'replaceLegacyQuiz': True, 'dictationPracticeOnly': True,'sharedPlaybackControls':True,'pages':[{'title':title,'layout':'source-sections','blocks':intro+[octave_block,block]}],'practice':[],'questions':questions,'vectors':{accidental_id:accidental_vector,octave_id:octave_vector,k:v},'nextHref':'/solfeo-preview?class=local-solfeo-m03-c01','sources':['https://odp.library.tamu.edu/stepstomusictheory/chapter/more-basics/']}
classic=R/'local-artifacts/solfeo-course';kids=R/'local-artifacts/solfeo-infantil-course'
for root,iskids in [(classic,False),(kids,True)]:
 outline=json.loads((root/'structure.json').read_text());module=next(m for m in outline['sections'] if m['id'].endswith('-m03'));prefix='local-solfeo-kids-' if iskids else 'local-solfeo-';cid=prefix+'m03-c14'
 module['classes']=[c for c in module['classes'] if c['id']!=cid]
 c=copy.deepcopy(module['classes'][1]);c.update(id=cid,title_es=title,title=trdata[title]);item=copy.deepcopy(c['items'][0]);item.update(id=cid+'-video',class_id=cid,title_es=title,title=trdata[title],order_index=0);c['items']=chromatic_items(item);module['classes'].insert(0,c)
 for i,c in enumerate(module['classes']):
  c['order_index']=i
  for field in ['title','title_es']:
   if c.get(field):c[field]=re.sub(r'^3\.\d+\s*·',f'3.{i+1} ·',c[field])
  for item in c['items']:
   for field in ['title','title_es']:
    if item.get(field):item[field]=re.sub(r'^3\.\d+\s*·',f'3.{i+1} ·',item[field])
  path=root/('books' if iskids else 'book-audit')/(c['id']+'.json')
  data=copy.deepcopy(book) if c['id']==cid else json.loads(path.read_text())
  old=data['title'];data.update(title=c['title_es'],displayNumber=i+1)
  if c['id']==cid:data['id']=cid
  for page in data.get('pages',[]):
   if re.match(r'^3\.\d+\s*·',page['title']):page['title']=re.sub(r'^3\.\d+\s*·',f'3.{i+1} ·',page['title'])
  if i+1<len(module['classes']):data['nextHref']=('/dashboard/course/solfeo-aplicado' if iskids else '/solfeo-preview')+'?class='+module['classes'][i+1]['id']
  trdata[c['title_es']]=c['title'];save(path,data)
 save(root/'structure.json',outline)
manifestpath=classic/'book-audit/manifest.json';manifest=json.loads(manifestpath.read_text());manifest=[x for x in manifest if not x['id'].startswith('local-solfeo-m03-')]
for c in json.loads((classic/'structure.json').read_text())['sections']:
 if c['id'].endswith('-m03'):
  for lesson in c['classes']:
   b=json.loads((classic/'book-audit'/(lesson['id']+'.json')).read_text());manifest.append({f:b[f] for f in ['id','module','number','displayNumber','title','nextHref']})
save(manifestpath,manifest)
mp=kids/'manifest.json';manifest=json.loads(mp.read_text());manifest['classes']=sum(len(s['classes']) for s in json.loads((kids/'structure.json').read_text())['sections']);manifest.setdefault('sources',{})['local-artifacts/solfeo-course/book-audit/local-solfeo-m03-c14.json']=hashlib.sha256((classic/'book-audit/local-solfeo-m03-c14.json').read_bytes()).hexdigest();save(mp,manifest);save(tp,trdata)
print('Escala cromática insertada como 3.1: 26 redondas, 24 semitonos, piano ascendente/descendente.')
