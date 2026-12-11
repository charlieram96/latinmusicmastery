from pathlib import Path
import json,copy,subprocess,math,wave,struct
R=Path(__file__).resolve().parents[2];S=R/'scripts/solfeo/build-module-one-book.py';api={'__file__':str(S)}
exec(compile(S.read_text().split("pages=ns['DATA']['pages'];lessons=[]")[0],str(S),'exec'),api)
tp=R/'lib/solfeo/book-en.json';tr=json.loads(tp.read_text())
def t(es,en):tr[es]=en;return es
freq=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(Object.fromEntries(['C4','D4','E4','F4','G4','A4'].map(n=>[n,require('@tonaljs/note').get(n).freq]))))"],cwd=R))
# Denominators: whole, half, quarter, eighth and sixteenth. Each bar sums exactly.
patterns={5:[[[2,4,8,8,4],[4,8,8,16,16,16,16,2]],[[4,16,16,16,16,4,2],[2,8,8,4,4]]],6:[[[1,8,8,4],[2,4,16,16,16,16,2]],[[4,8,8,2,16,16,16,16,4],[2,4,4,8,8,4]]],7:[[[1,4,8,8,4],[2,4,16,16,16,16,2,4]],[[2,8,8,4,2,4],[4,16,16,16,16,2,8,8,2]]]}
practice=[];assets={};models=[]
for beats in [5,6,7]:
 for variant,patterns2 in enumerate(patterns[beats]):
  sequence=(['C4','D4','E4','G4','F4','E4','D4','F4','G4','E4','D4'] if variant==0 else ['E4','F4','G4','A4','G4','E4','F4','D4','E4','D4']);pos=0;bars=[]
  for ds in patterns2:
   bar=[]
   for d in ds:bar.append({'pitch':sequence[pos%len(sequence)],'dur':d});pos+=1
   bar[-1]['pitch']='D4';bars.append(bar)
  ending={5:[{'pitch':'C4','dur':2,'dot':True},{'pitch':'C4','dur':2}],6:[{'pitch':'C4','dur':1,'dot':True}],7:[{'pitch':'C4','dur':1},{'pitch':'C4','dur':2,'dot':True}]}[beats];bars.append(ending)
  n=sum(len(b) for b in bars[:2]);beams=[];index=0
  for bar in bars:
   elapsed=0;group=[];pulse=None
   for note in bar:
    current=int(elapsed+1e-8)
    if note['dur']<8 or current!=pulse:
     if len(group)>1:beams.append(group)
     group=[]
    if note['dur']>=8:group.append(index)
    pulse=current;elapsed+=4/note['dur']*(1.5 if note.get('dot') else 1);index+=1
   if len(group)>1:beams.append(group)
  title=t(f'{beats}/4 · Lectura melódica {variant+1}',f'{beats}/4 · Melodic reading {variant+1}')
  d={'type':'diagram','kind':'score','height':165,'rowHeights':[150],'rows':[{'title':title,'meter':f'{beats}/4','bars':bars,'beams':beams,'ties':[[n,n+1]] if len(ending)>1 else [],'space':8,'topOffset':62,'barStyles':{'2':'final'}}]}
  key=api['vector'](d);v=copy.deepcopy(api['assets'][key]);v['minDisplayWidth']=1250;events=[];elapsed=0;i=0
  for bar in bars[:2]:
   for note in bar:
    duration=4/note['dur']*.75;events.append({'pitch':note['pitch'],'frequency':freq[note['pitch']],'start':elapsed,'duration':duration,'gain':.17,'visualIndex':i});elapsed+=duration;i+=1
  end={'pitch':'C4','frequency':freq['C4'],'start':elapsed,'duration':beats*.75,'gain':.17,'visualIndex':n}
  if len(ending)>1:end['continuations']=[{'offset':(3 if beats==5 else 4)*.75,'visualIndex':n+1}]
  events.append(end);v['audio']={'bpm':80,'duration':beats*3*.75,'stops':[beats*3*.75],'events':events,'pulses':[{'start':j*.75,'beat':j%beats+1,'beatsPerBar':beats,'beatSeconds':.75,'bar':j//beats} for j in range(beats*3)]};assets[key]=v;d['vector']=key;models.append(d)
  grouping={5:'tres más dos',6:'cuatro más dos',7:'cuatro más tres'}[beats];english={5:'three plus two',6:'four plus two',7:'four plus three'}[beats]
  text=t(f'Escucha la cuenta previa de {beats} negras. Canta la melodía respetando las figuras y marca {grouping} dentro de cada compás de {beats}/4. Siente las corcheas y semicorcheas sin acelerar el pulso. Repite con el modelo y después sin él. Sostén el Do del último compás hasta completar su duración; conserva un solo ataque cuando las figuras están ligadas.',f'Listen to the {beats}-quarter count-in. Sing the melody with the written note values and conduct {english} within each {beats}/4 measure. Feel eighths and sixteenths without speeding up. Repeat with the model, then independently. Sustain the last measure’s C for its full duration; use one attack for tied notes.')
  practice.append({'title':title,'layout':'source-sections','blocks':[{'type':'p','text':text,'authoredPractice':True},d]})
folder=R/'public/local-course-assets/solfeo/irregular-practice';folder.mkdir(parents=True,exist_ok=True)
def media(d,name,audio=False):
 v=assets[d['vector']];url='/local-course-assets/solfeo/irregular-practice/'+name
 if not audio:
  clean=copy.deepcopy(d);clean.pop('vector');clean['rows'][0].pop('title');k=api['vector'](clean);im=api['assets'][k];(folder/(name+'.svg')).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {im["width"]} {im["height"]}">'+im['svg']+'</svg>');return url+'.svg'
 a=v['audio'];rate=24000;out=[0.]*round(a['duration']*rate)
 for e in a['events']:
  start=round(e['start']*rate);count=round(e['duration']*rate)
  for j in range(min(count,len(out)-start)):
   sec=j/rate;env=min(1,sec/.008)*min(1,(count-j)/rate/.015);out[start+j]+=.2*env*(math.sin(2*math.pi*e['frequency']*sec)+.2*math.sin(4*math.pi*e['frequency']*sec))
 with wave.open(str(folder/(name+'.wav')),'wb') as f:f.setparams((1,2,rate,0,'NONE','not compressed'));f.writeframes(b''.join(struct.pack('<h',round(max(-1,min(1,x))*32767)) for x in out))
 return url+'.wav'
qs=[]
def q(es,en,choices,why,why_en,model=None,audio=False):
 i=len(qs);correct=i%3;choices=choices[-correct:]+choices[:-correct] if correct else choices
 row={'question_es':es,'question_en':en,'choices':[{'es':a,'en':b} for a,b in choices],'correct':correct,'explanation_es':why,'explanation_en':why_en}
 if model is not None:row['audio_url' if audio else 'image_url']=media(models[model],f'q{i+1}',audio)
 if audio:row['metronome']={'bpm':80}
 qs.append(row)
q('En 5/4 agrupado tres más dos, ¿cuándo empieza un nuevo compás?','In 5/4 grouped three plus two, when does a new measure start?',[('Después de completar ambos grupos','After completing both groups'),('Al empezar el grupo de dos','At the start of the group of two'),('Después de cada negra','After each quarter note')],'Los dos grupos forman un solo compás de cinco negras.','Both groups form one measure of five quarters.')
q('Observa el último compás de 5/4. ¿Qué duración suman las figuras ligadas?','Look at the last 5/4 measure. What duration do the tied notes total?',[('Cinco tiempos de negra','Five quarter-note beats'),('Cuatro tiempos de negra','Four quarter-note beats'),('Tres tiempos de negra','Three quarter-note beats')],'La blanca con puntillo suma tres tiempos y la blanca dos.','The dotted half lasts three beats and the half lasts two.',0)
q('Escucha el primer compás de 6/4, contando seis negras por compás. ¿Qué figura ocupa los primeros cuatro tiempos?','Listen to the first 6/4 measure, counting six quarters per measure. Which note value fills the first four beats?',[('Una redonda','A whole note'),('Una blanca','A half note'),('Una negra','A quarter note')],'El primer sonido se mantiene cuatro clics: una redonda.','The first sound lasts four clicks: a whole note.',2,True)
q('En nuestra marcación de 6/4 como cuatro más dos, ¿cuál es la unidad de tiempo?','In our 6/4 counting as four plus two, what is the beat unit?',[('La negra','The quarter note'),('La corchea','The eighth note'),('La redonda','The whole note')],'En este modelo contamos seis negras. En la lectura compuesta binaria, el pulso sería la blanca con puntillo.','This model counts six quarters. In compound duple, the beat would be the dotted half.')
q('Observa el primer compás de 7/4. ¿Qué figura aparece después de la redonda inicial?','Look at the first 7/4 measure. Which note value follows the opening whole note?',[('Una negra','A quarter note'),('Una blanca','A half note'),('Una semicorchea','A sixteenth note')],'La redonda ocupa cuatro tiempos; después aparece una negra.','The whole note fills four beats; a quarter follows.',4)
q('Escucha el último compás de 7/4: siete tiempos de negra por compás. ¿Cómo se interpreta su cierre en Do?','Listen to the final 7/4 measure: seven quarter-note beats per measure. How is its closing C performed?',[('Un sonido continuo durante siete tiempos','One continuous sound for seven beats'),('Dos ataques separados','Two separate attacks'),('Un sonido de cuatro tiempos y silencio después','A four-beat sound followed by silence')],'La redonda y la blanca con puntillo están ligadas: cuatro más tres, sin repetir el ataque.','The whole and dotted half are tied: four plus three with no new attack.',5,True)
for folder2,ident in [('solfeo-course/book-audit','local-solfeo-m04-c05'),('solfeo-infantil-course/books','local-solfeo-kids-m04-c05')]:
 path=R/'local-artifacts'/folder2/(ident+'.json');b=json.loads(path.read_text());b.update(practice=copy.deepcopy(practice),practicePerTab=True,replaceLegacyQuiz=True,questions=copy.deepcopy(qs),sharedPlaybackControls=True);b['vectors'].update(assets);path.write_text(json.dumps(b,ensure_ascii=False,separators=(',',':'))+'\n')
tp.write_text(json.dumps(tr,ensure_ascii=False,separators=(',',':'))+'\n')
print('Six melodic routines and six varied questions generated.')
