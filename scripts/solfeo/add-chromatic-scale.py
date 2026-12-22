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
book={'id':'local-solfeo-m03-c14','module':3,'number':14,'displayNumber':1,'title':title,'lessonOnly':True,'sharedPlaybackControls':True,'pages':[{'title':title,'blocks':[
 para('La <b>escala cromática</b> es una sucesión de sonidos que avanza exclusivamente por <b>semitonos</b>, tanto al subir como al bajar. Recorre las <b>doce alturas distintas de una octava</b>. Si repetimos la nota inicial una octava más arriba, escribimos <b>trece notas</b>, pero la última repite el nombre y la clase de altura de la primera.','The <b>chromatic scale</b> is a succession of pitches moving exclusively by <b>half steps</b>, ascending or descending. It covers the <b>twelve distinct pitch classes within an octave</b>. Including the starting note again one octave higher gives <b>thirteen written notes</b>; the last repeats the name and pitch class of the first.'),
 para('Aquí nos referimos al <b>sistema temperado de doce sonidos, o temperamento igual</b>: la octava se divide en doce semitonos de igual tamaño. Cada paso tiene la misma proporción entre frecuencias. En un piano afinado así, Do♯ y Re♭ corresponden a la misma tecla y altura, aunque se escriben y pueden cumplir funciones musicales diferentes.','Here we mean <b>twelve-tone equal temperament</b>: the octave is divided into twelve equally sized half steps. Each step has the same frequency ratio. On a piano tuned this way, C♯ and D♭ share a key and pitch, although their spellings and musical functions can differ.'),
 para('En el piano, seguimos <b>todas las teclas consecutivas</b>: blancas y negras, sin saltar ninguna. En una octava aparecen siete teclas blancas y cinco negras. Mi–Fa y Si–Do también están separados por un semitono, aunque no haya tecla negra entre ellos.','On the piano we follow <b>every consecutive key</b>, white and black, without skipping any. An octave contains seven white keys and five black keys. E–F and B–C are also half steps apart, even without a black key between them.'),
 para('Este modelo utiliza <b>sostenidos al ascender y bemoles al descender</b>. Es una escritura didáctica: en una obra, las alteraciones pueden variar según el contexto. Todos los arcos indican <b>ST = semitono</b>; el recorrido incluye semitonos cromáticos y diatónicos según los nombres escritos. Cada redonda ocupa un compás de <b>4/4</b> y se sostiene durante cuatro tiempos.','This model uses <b>sharps ascending and flats descending</b>. This is a teaching spelling; in actual music, accidentals can vary with the context. Every arc means <b>ST = half step</b>; the written sequence includes chromatic and diatonic half steps according to the note names. Each whole note fills one <b>4/4</b> measure and lasts four beats.'),
 para('<b>Nota aclaratoria.</b> Una octava es la distancia entre una nota y la siguiente del mismo nombre al subir o bajar. Por ejemplo, de Do4 a Do5 hay una octava. En la escala cromática, si contamos ambos Do, escribimos trece notas.','<b>Note.</b> An octave is the distance from one note to the next note of the same name as you move up or down. For example, C4 to C5 is one octave. In the chromatic scale, if we count both Cs, we write thirteen notes.'),
 block]}],'practice':[],'questions':[],'vectors':{k:v},'nextHref':'/solfeo-preview?class=local-solfeo-m03-c01','sources':['https://odp.library.tamu.edu/stepstomusictheory/chapter/more-basics/']}
classic=R/'local-artifacts/solfeo-course';kids=R/'local-artifacts/solfeo-infantil-course'
for root,iskids in [(classic,False),(kids,True)]:
 outline=json.loads((root/'structure.json').read_text());module=next(m for m in outline['sections'] if m['id'].endswith('-m03'));prefix='local-solfeo-kids-' if iskids else 'local-solfeo-';cid=prefix+'m03-c14'
 module['classes']=[c for c in module['classes'] if c['id']!=cid]
 c=copy.deepcopy(module['classes'][1]);c.update(id=cid,title_es=title,title=trdata[title]);item=copy.deepcopy(c['items'][0]);item.update(id=cid+'-video',class_id=cid,title_es=title,title=trdata[title],order_index=0);c['items']=[item];module['classes'].insert(0,c)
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
