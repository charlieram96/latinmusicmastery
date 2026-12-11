"""Four performance routines (16 models) and eight varied quiz questions."""
from pathlib import Path
import json,copy,subprocess,math,wave,struct
from metric_beaming import group_row
R=Path(__file__).resolve().parents[2];S=R/'scripts/solfeo/build-module-one-book.py';api={'__file__':str(S)}
exec(compile(S.read_text().split("pages=ns['DATA']['pages'];lessons=[]")[0],str(S),'exec'),api)
tp=R/'lib/solfeo/book-en.json';tr=json.loads(tp.read_text())
def t(es,en):tr[es]=en;return es
def p(es,en):return {'type':'p','text':t(es,en),'authoredPractice':True}
def n(pitch,d,dots=0):return {'pitch':pitch,'dur':d,**({'dots':dots} if dots else {})}
def rest(d):return {'rest':True,'dur':d}
def beats(e):return 4/e['dur']*(2-2**(-e.get('dots',0)))
def close(m):return n('C4',1) if m==4 else n('C4',2,1) if m==3 else n('C4',2)
freq=json.loads(subprocess.check_output(['node','-e',"const n=require('@tonaljs/note');process.stdout.write(JSON.stringify(Object.fromEntries(['C4','D4','E4','F4','G4','A4'].map(p=>[p,n.get(p).freq]))))"],cwd=R))
assets={}
def model(es,en,m,bars,ties=None,pickup=False):
 ties=ties or [];row={'title':t(es,en),'meter':f'{m}/4','bars':bars,'ties':ties,'pickup':pickup,'barStyles':{str(len(bars)-1):'final'},'space':8,'topOffset':64,'notePadding':18,'proportionalBars':True,'centerWholeMeasures':True}
 group_row(row)
 d={'type':'diagram','kind':'score','height':160,'rowHeights':[160],'rows':[row]};key=api['vector'](d);v=copy.deepcopy(api['assets'][key]);v['minDisplayWidth']=1000
 time=m-sum(map(beats,bars[0])) if pickup else 0;assert time>=0
 pulses=[{'start':j*.75,'beat':j+1,'beatsPerBar':m,'beatSeconds':.75,'bar':0} for j in range(int(time))]
 events=[];parents={end:start for start,end in ties};owners={};vi=0;wi=0
 for bi,bar in enumerate(bars):
  total=sum(map(beats,bar));assert total==m or (pickup and bi in (0,len(bars)-1) and 0<total<m)
  startbeat=m-total if pickup and bi==0 else 0
  for j in range(math.ceil(total)):pulses.append({'start':(time+j)*.75,'beat':int(startbeat+j)+1,'beatsPerBar':m,'beatSeconds':.75,'bar':bi})
  for e in bar:
   dur=beats(e)
   if not e.get('rest'):
    v['notes'][vi]['beats']=dur
    if wi in parents:
     event=owners[parents[wi]];assert event['pitch']==e['pitch'];event['duration']+=dur*.75;event['continuations'].append({'offset':time*.75-event['start'],'visualIndex':vi})
    else:
     event={'pitch':e['pitch'],'frequency':freq[e['pitch']],'start':time*.75,'duration':dur*.75,'visualIndex':vi,'gain':.16,'continuations':[]};events.append(event)
    owners[wi]=event;vi+=1
   time+=dur;wi+=1
 v['audio']={'bpm':80,'duration':time*.75,'stops':[time*.75],'events':events,'pulses':pulses};assets[key]=v;d['vector']=key;return d
SYN=[
 model('Modelo 1 · 4/4 · Síncopa después de un silencio','Model 1 · 4/4 · Syncopation after a rest',4,[[rest(8),n('E4',8),n('E4',4),n('G4',4),n('E4',4)],[close(4)]],[[1,2]]),
 model('Modelo 2 · 3/4 · Sostén sobre el segundo tiempo','Model 2 · 3/4 · Sustain over beat two',3,[[n('C4',8),n('F4',8),n('F4',4),n('E4',4)],[rest(8),n('G4',8),n('G4',4),n('D4',4)],[close(3)]],[[1,2],[5,6]]),
 model('Modelo 3 · 2/4 · Síncopa sin ligadura escrita','Model 3 · 2/4 · Syncopation without a written tie',2,[[n('E4',16),n('G4',8),n('F4',16),n('D4',4)],[rest(16),n('F4',8),n('E4',16),n('D4',4)],[close(2)]]),
 model('Modelo 4 · 4/4 · Síncopa entre compases','Model 4 · 4/4 · Syncopation across the barline',4,[[n('C4',2),n('D4',4),rest(8),n('G4',8)],[n('G4',4),n('F4',4),n('E4',4),n('D4',4)],[close(4)]],[[3,4]])]
OFF=[]
for i,(m,pattern) in enumerate([(4,[v for pitch in ['E4','F4','G4','E4'] for v in [rest(8),n(pitch,8)]]),(3,[v for pitch in ['G4','F4','E4'] for v in [rest(8),n(pitch,8)]]),(2,[rest(8),n('E4',8),rest(8),n('G4',8)]),(2,[rest(16),n('E4',16),rest(16),n('G4',16),rest(16),n('F4',16),rest(16),n('D4',16)])]):
 OFF.append(model(f'Modelo {i+1} · {m}/4 · Contratiempo'+(' en semicorcheas' if i==3 else ''),f'Model {i+1} · {m}/4 · Offbeat attacks'+(' in sixteenths' if i==3 else ''),m,[pattern,copy.deepcopy(pattern),[close(m)]]))
ANA=[
 model('Modelo 1 · 4/4 · Entra en el tiempo 4','Model 1 · 4/4 · Enter on beat 4',4,[[n('D4',8),n('E4',8)],[n('F4',4),n('G4',4),n('E4',4),n('D4',4)],[n('C4',2,1)]],pickup=True),
 model('Modelo 2 · 3/4 · Entra en el tiempo 3','Model 2 · 3/4 · Enter on beat 3',3,[[n('D4',8),n('E4',16),n('F4',16)],[n('G4',4),n('E4',4),n('D4',4)],[n('C4',2)]],pickup=True),
 model('Modelo 3 · 2/4 · Entra en el tiempo 2','Model 3 · 2/4 · Enter on beat 2',2,[[n('E4',16),n('F4',16),n('G4',8)],[n('E4',4),n('D4',4)],[n('C4',4)]],pickup=True),
 model('Modelo 4 · 4/4 · Anacrusa de dos tiempos','Model 4 · 4/4 · Two-beat pickup',4,[[n('D4',4),n('E4',8),n('F4',8)],[n('G4',2),n('E4',4),n('D4',4)],[n('C4',2)]],pickup=True)]
MIX=[
 model('Modelo 1 · 4/4 · Anacrusa y síncopa','Model 1 · 4/4 · Pickup and syncopation',4,[[n('D4',8),n('E4',8)],[n('G4',8),n('F4',8),n('F4',4),n('E4',4),n('D4',4)],[n('C4',2,1)]],[[3,4]],True),
 model('Modelo 2 · 3/4 · Contratiempo y síncopa','Model 2 · 3/4 · Offbeat attacks and syncopation',3,[[rest(8),n('E4',8),rest(8),n('G4',8),n('G4',4)],[close(3)]],[[3,4]]),
 model('Modelo 3 · 2/4 · Anacrusa y contratiempo','Model 3 · 2/4 · Pickup and offbeat attacks',2,[[n('D4',8),n('E4',8)],[rest(8),n('G4',8),rest(8),n('E4',8)],[n('C4',4)]],pickup=True),
 model('Modelo 4 · 4/4 · Integra los tres recursos','Model 4 · 4/4 · Combine all three devices',4,[[n('D4',8),n('E4',8)],[rest(8),n('G4',8),rest(8),n('F4',8),n('F4',4),n('E4',4)],[n('C4',2,1)]],[[5,6]],True)]
practice=[]
for es,en,models,tip,eng in [
 ('Síncopa: conserva el sonido','Syncopation: sustain the sound',SYN,'Sostén cada ligadura sin repetir el ataque. En el modelo 3, siente la síncopa dentro del tiempo aunque no haya ligadura escrita.','Sustain every tie without another attack. In model 3, feel the within-beat syncopation even without a written tie.'),
 ('Contratiempo: cuenta también el silencio','Offbeat attacks: count the rests too',OFF,'Calla en los apoyos escritos como silencios y canta las notas de las partes débiles. En el modelo 4 subdivide cada tiempo en cuatro semicorcheas.','Rest on the notated silent positions and sing the weak subdivisions. In model 4 divide each beat into four sixteenths.'),
 ('Anacrusa: prepara la entrada','Pickup: prepare the entry',ANA,'Después de la cuenta previa, sigue el clic hasta el tiempo de entrada indicado. No inventes silencios escritos: el inicio es anacrúsico. El final complementa su duración.','After the count-in, follow the click to the indicated entry beat. Do not add written rests: the opening is a pickup. The ending complements its duration.'),
 ('Rutina mixta: síncopa, contratiempo y anacrusa','Mixed routine: syncopation, offbeat attacks and pickups',MIX,'Distingue al cantar cuándo debes callar, cuándo entrar antes del apoyo y cuándo sostener sobre él. Repite cada modelo sin perder el pulso.','While singing, distinguish when to rest, enter before the beat and sustain over it. Repeat each model without losing the pulse.')]:
 practice.append({'title':t(es,en),'blocks':[p('Escucha, marca el pulso y canta los cuatro modelos. Repite primero con la guía y después sin ella. Son rutinas de práctica, sin preguntas ni calificación. '+tip,'Listen, keep the beat and sing all four models. Repeat with guidance, then independently. These are practice routines without questions or grading. '+eng)]+models})
folder=R/'public/local-course-assets/solfeo/syncopation-practice';folder.mkdir(parents=True,exist_ok=True)
def media(d,name,audio=False):
 v=assets[d['vector']];url='/local-course-assets/solfeo/syncopation-practice/'+name
 if not audio:
  # Re-engrave without instructional title, so recognition questions give no answer away.
  clean=copy.deepcopy(d);clean.pop('vector',None);clean['rows'][0].pop('title',None);key=api['vector'](clean);image=api['assets'][key]
  (folder/(name+'.svg')).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {image["width"]} {image["height"]}">'+image['svg']+'</svg>');return url+'.svg'
 a=v['audio'];rate=24000;out=[0.] * round(a['duration']*rate)
 for e in a['events']:
  start=round(e['start']*rate);count=round(e['duration']*rate)
  for j in range(count):
   if start+j>=len(out):break
   sec=j/rate;env=min(1,sec/.008)*min(1,(count-j)/rate/.015);out[start+j]+=.2*env*(math.sin(2*math.pi*e['frequency']*sec)+.2*math.sin(4*math.pi*e['frequency']*sec))
 with wave.open(str(folder/(name+'.wav')),'wb') as f:
  f.setparams((1,2,rate,0,'NONE','not compressed'));f.writeframes(b''.join(struct.pack('<h',round(max(-1,min(1,x))*32767)) for x in out))
 return url+'.wav'
questions=[]
def q(es,en,choices,ex,enex,d=None,audio=False):
 i=len(questions);correct=i%len(choices);choices=choices[-correct:]+choices[:-correct] if correct else choices
 row={'question_es':es,'question_en':en,'choices':[{'es':x,'en':y} for x,y in choices],'correct':correct,'explanation_es':ex,'explanation_en':enex}
 if d:row['audio_url' if audio else 'image_url']=media(d,'q'+str(i+1),audio)
 if audio:row['metronome']={'bpm':80}
 questions.append(row)
q('Escucha el primer compás de 4/4: cuatro tiempos por compás. Tras el silencio inicial, ¿qué ocurre con el primer sonido al llegar el tiempo 2?','Listen to the first 4/4 measure: four beats per measure. After the opening rest, what happens to the first sound on beat 2?',[('Continúa sin repetir el ataque','It continues without another attack'),('Se repite el ataque','It is attacked again'),('El pulso se detiene','The pulse stops')],'Mi4 entra en la parte débil y continúa sobre el tiempo 2: es síncopa.','E4 enters off the beat and sustains over beat 2: syncopation.',SYN[0],True)
q('Observa el primer compás de 2/4: dos tiempos por compás. ¿Qué recurso muestran los silencios en los apoyos y las corcheas entre ellos?','Look at the first 2/4 measure: two beats per measure. Which device is shown by rests on beats and eighth notes between them?',[('Contratiempo','Offbeat attacks'),('Anacrusa','Pickup'),('Sonido continuo ligado','A continuous tied sound')],'Las corcheas suenan en partes débiles y no se prolongan sobre el siguiente apoyo.','The eighths sound on weak subdivisions and do not sustain over the next beat.',OFF[2])
q('Observa el inicio en 3/4: tres tiempos por compás. ¿En qué tiempo entran la corchea y las dos semicorcheas de anacrusa?','Look at the opening in 3/4: three beats per measure. On which beat do the pickup eighth and two sixteenths enter?',[('En el tercer tiempo','On beat three'),('En el primero','On beat one'),('En el segundo','On beat two')],'Las tres figuras suman un tiempo y preceden al primer compás completo.','The three notes total one beat and precede the first full measure.',ANA[1])
q('Escucha los dos primeros compases de 3/4: tres tiempos por compás. ¿Dónde aparecen los sonidos respecto al clic?','Listen to the first two measures of 3/4: three beats per measure. Where do the sounds occur relative to the click?',[('Entre los clics, después de cada silencio','Between clicks, after each rest'),('Siempre junto con los clics','Always together with the clicks'),('Un solo sonido ocupa cada compás','One sustained sound fills each measure')],'Cada apoyo tiene un silencio de corchea; se canta en la segunda mitad del tiempo.','Each beat has an eighth rest; singing occurs in its second half.',OFF[1],True)
q('En 2/4, una anacrusa ocupa un tiempo. Si el compás final la complementa, ¿cuánto dura ese compás final?','In 2/4, a pickup occupies one beat. If the final measure complements it, how long is that final measure?',[('Un tiempo','One beat'),('Dos tiempos','Two beats'),('Tres tiempos','Three beats')],'Un tiempo inicial más un tiempo final suman los dos tiempos de 2/4. No todas las obras requieren este cierre.','One opening beat plus one closing beat totals two beats in 2/4. Not every work requires this ending.')
q('Observa los dos primeros compases de 4/4: cuatro tiempos por compás. ¿Cómo interpretas la ligadura que cruza la barra?','Look at the first two 4/4 measures: four beats per measure. How do you perform the tie across the barline?',[('Mantengo Sol4 al llegar al nuevo tiempo 1','I sustain G4 into the new beat 1'),('Repito Sol4 en el nuevo tiempo 1','I attack G4 again on the new beat 1'),('Hago un silencio al cruzar la barra','I rest at the barline')],'La corchea final y la negra siguiente tienen un solo ataque. El clic sigue marcando el compás.','The final eighth and following quarter have one attack. The click continues marking the meter.',SYN[3])
q('Escucha en 4/4: cuatro tiempos por compás. Después de la cuenta previa comienza el pulso del ejemplo. ¿En qué tiempo entra la anacrusa, antes del primer compás completo?','Listen in 4/4: four beats per measure. After the count-in, the example pulse begins. On which beat does the pickup enter before the first full measure?',[('En el cuarto tiempo','On beat four'),('En el primero','On beat one'),('En el segundo','On beat two')],'Las dos corcheas entran en el tiempo 4 y conducen al tiempo 1 del compás completo.','The two eighths enter on beat 4 and lead to beat 1 of the full measure.',ANA[0],True)
q('¿Qué indicación mantiene correctos la síncopa, el contratiempo y la anacrusa?','Which instruction keeps syncopation, offbeat attacks and pickups correct?',[('Mantener el pulso durante silencios y prolongaciones','Maintain the pulse through rests and sustained sounds'),('Mover el tiempo fuerte a cada nueva nota','Move the strong beat to every new note'),('Detener la cuenta durante los silencios','Stop counting during rests')],'Cambia la posición de las entradas sonoras, no la continuidad del pulso.','The placement of sound entries changes, not the continuity of the pulse.')
for folder,sub,prefix in [('solfeo-course','book-audit','local-solfeo'),('solfeo-infantil-course','books','local-solfeo-kids')]:
 path=R/'local-artifacts'/folder/sub/(prefix+'-m04-c03.json');raw=path.read_text();b=json.loads(raw);b.update(practice=practice,practicePerTab=True,replaceLegacyQuiz=True,questions=questions,sharedPlaybackControls=True);b['vectors'].update(assets);path.write_text(json.dumps(b,ensure_ascii=False,indent=2 if raw.count('\n')>2 else None)+'\n')
raw=tp.read_text();tp.write_text(json.dumps(tr,ensure_ascii=False,indent=2 if raw.count('\n')>2 else None)+'\n')
print('Created 4 routines, 16 models and 8 quiz questions (3 audio, 3 visual, 2 concepts).')
