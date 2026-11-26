"""Six ungraded practice sets and a balanced assessment for displayed class 5.1."""
import runpy,copy,json,math,wave,struct
from pathlib import Path
R=Path(__file__).resolve().parents[2]
g=runpy.run_path(str(R/'scripts/solfeo/organize-puntillo-models.py'))
b=g['b'];tr=g['tr'];txt=g['txt'];e=g['event'];example=g['tie_example']
practice=[]
def tonic_close(block,variant):
 r=copy.deepcopy(block['rows'][0])
 assert len(r['bars'])==2
 meter=int(r['meter'].split('/')[0])
 endings={4:[[e(1,'C4')],[e(2,'C4'),e(2,'C4')],[e(4,'C4') for _ in range(4)]],
          3:[[e(2,'C4',1)],[e(2,'C4'),e(4,'C4')],[e(4,'C4') for _ in range(3)]],
          2:[[e(2,'C4')],[e(4,'C4'),e(4,'C4')],[e(2,'C4')]]}
 r['bars'].append(endings[meter][variant%3])
 r['barStyles']={'2':'final'}
 return g['compile_block'](r)
def add(es,en,models,tip,tipen):
 models=[tonic_close(model,len(practice)) for model in models]
 tip+=' Termina el tercer compás en Do4, sin ligaduras ni articulaciones; conserva el pulso hasta el final.'
 tipen+=' Finish the third bar on C4, without ties or articulations; keep the beat to the end.'
 practice.append({'title':tr(es,en),'blocks':[txt('Escucha cada rutina, marca el pulso y cántala. Repite con el modelo y después sin él. Respeta los silencios y sostén las ligaduras sin repetir el ataque. No hay preguntas ni calificación. '+tip,'Listen to each routine, keep the beat and sing it. Repeat with the model, then on your own. Respect rests and sustain ties without attacking again. No questions or grading. '+tipen)]+models})
def rename(block,i):
 block=copy.deepcopy(block);r=block['rows'][0];r['title']=tr('Rutina '+str(i)+' · '+r['title'],'Routine '+str(i)+' · '+g['translations'].get(r['title'],r['title']));return g['compile_block'](r)
add('Puntillo: sostén y completa el pulso','Dotted notes: sustain and complete the beat',[rename(g['reading'](d,1),i+1) for i,d in enumerate((2,4,8))],'Practica blanca, negra y corchea con puntillo en 4/4, 3/4 y 2/4.','Practise dotted half, quarter and eighth notes in 4/4, 3/4 and 2/4.')
add('Puntillos y silencios: escucha el espacio','Dots and rests: hear the space',[rename(g['reading'](d,1,True,True),i+1) for i,d in enumerate((2,4,8))],'Durante cada silencio sigue marcando el pulso, sin cantar.','Keep the beat during every rest, without singing.')
add('Doble puntillo: precisión en la subdivisión','Double dots: precise subdivision',[rename(g['reading'](d,2,rest=(d==4)),i+1) for i,d in enumerate((2,4,8))],'El segundo puntillo añade la mitad del primero. Escucha despacio la figura corta que completa cada grupo.','The second dot adds half the first dot. Listen carefully to the short note completing each group.')
add('Ligaduras dentro del compás','Ties within a bar',[rename(x,i+1) for i,x in enumerate(z for z in g['within']['blocks'] if z['type']=='diagram')],'No vuelvas a atacar la segunda figura de cada ligadura.','Do not attack the second note of each tie again.')
add('Ligaduras que cruzan la barra','Ties crossing the barline',[rename(x,i+1) for i,x in enumerate([z for z in g['across']['blocks'] if z['type']=='diagram'][:3])],'Al llegar a la barra continúa el sonido y empieza la nueva cuenta del compás.','At the barline sustain the sound and start counting the new bar.')
mixed=[
 example('Rutina 1 · 4/4: puntillo y ligadura entre compases','Routine 1 · 4/4: dot and tie across bars','4/4',[[e(2,'E4',1),e(4)],[e(4),e(4,'A4',2),e(16,'G4'),e(4,'C4')]],[[1,2]]),
 example('Rutina 2 · 3/4: doble puntillo y ligadura interior','Routine 2 · 3/4: double dot and internal tie','3/4',[[e(4,'E4',2),e(16,'F4'),e(4)],[e(8),e(8,'E4'),e(4,'E4',1),e(8,'C4')]],[[4,5]]),
 example('Rutina 3 · 2/4: silencios, puntillos y continuidad','Routine 3 · 2/4: rests, dots and continuity','2/4',[[e(8,'C4',1,True),e(16,'E4'),e(4)],[e(8),e(8,'E4',2),e(32,'D4'),e(8,'C4')]],[[2,3]])]
add('Integramos puntillos y ligaduras','Combining dots and ties',mixed,'Mantén el pulso aunque cambie la duración escrita. La última rutina liga una negra a la corchea del compás siguiente con un solo ataque.','Keep the beat as written durations change. The last routine ties a quarter note to the eighth note in the next bar with one attack.')
questions=[]
def q(es,en,choices,exp,expen,image=None,audio=None):
 correct=len(questions)%len(choices);choices=choices[-correct:]+choices[:-correct] if correct else choices
 item={'question_es':es,'question_en':en,'choices':[{'es':a,'en':z} for a,z in choices],'correct':correct,'explanation_es':exp,'explanation_en':expen}
 if image:item['image_url']=image
 if audio:item.update(audio_url=audio,metronome={'bpm':80})
 questions.append(item)
assets=R/'public/local-course-assets/solfeo/puntillo-practice';assets.mkdir(parents=True,exist_ok=True)
def media(block,name,audio=False):
 v=b['vectors'][block['vector']];prefix='/local-course-assets/solfeo/puntillo-practice/'+name
 if not audio:
  svg=v['svg'];title=block['rows'][0].get('title','')
  from xml.sax.saxutils import escape
  svg=svg.replace(escape(title),'')
  (assets/(name+'.svg')).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {v.get("width",595)} {v["height"]}"><rect width="100%" height="100%" fill="#fffaf0"/>'+svg+'</svg>')
  return prefix+'.svg'
 a=v['audio'];rate=24000;out=[0.]*(round(a['duration']*rate))
 for ev in a['events']:
  start=round(ev['start']*rate);count=round(ev['duration']*rate)
  for j in range(count):
   if start+j>=len(out):break
   t=j/rate;env=min(1,t/.008)*min(1,(count-j)/rate/.015)
   out[start+j]+=.22*env*(math.sin(2*math.pi*ev['frequency']*t)+.2*math.sin(4*math.pi*ev['frequency']*t))
 with wave.open(str(assets/(name+'.wav')),'wb') as f:
  f.setparams((1,2,rate,0,'NONE','not compressed'));f.writeframes(b''.join(struct.pack('<h',round(max(-1,min(1,x))*32767)) for x in out))
 return prefix+'.wav'
q('¿Qué añade un puntillo al valor original?','What does one dot add to the original value?',[('La mitad','Half'),('El doble','Double'),('Siempre un tiempo','Always one beat')],'Añade la mitad del valor de la nota o del silencio.','It adds half the value of the note or rest.')
q('En 4/4, ¿cuánto dura una blanca con doble puntillo?','In 4/4, how long is a double-dotted half note?',[('3½ tiempos','3½ beats'),('3 tiempos','3 beats'),('4 tiempos','4 beats')],'2 + 1 + ½ = 3½ tiempos.','2 + 1 + ½ = 3½ beats.')
q('¿Cuánto añade el segundo puntillo?','How much does the second dot add?',[('La mitad del primer puntillo','Half the first dot'),('Lo mismo que el primero','The same as the first'),('La mitad de la figura original','Half the original note')],'El segundo puntillo equivale a la cuarta parte del valor original.','The second dot equals one quarter of the original value.')
q('¿Dónde puede aparecer una ligadura de prolongación?','Where can a tie occur?',[('Dentro del compás y entre compases','Within and across bars'),('Solo entre compases','Only across bars'),('Solo en 4/4','Only in 4/4')],'Puede sostener una nota dentro de un compás o atravesar una barra.','It can sustain a note within a bar or across a barline.')
q('¿Qué notas puede unir una ligadura de prolongación?','Which notes can a tie join?',[('Notas consecutivas de la misma altura y octava','Consecutive notes of the same pitch and octave'),('Cualquier par de notas','Any two notes'),('Una nota y un silencio','A note and a rest')],'Se mantiene un solo sonido; no cambia su altura.','One sound is sustained without changing pitch.')
q('¿Cómo interpretas un silencio con puntillo?','How do you perform a dotted rest?',[('Guardas silencio durante todo su valor','Remain silent for its full value'),('Tocas más suave','Play more softly'),('Detienes el pulso','Stop the beat')],'El puntillo prolonga el silencio y el pulso continúa.','The dot extends the rest while the beat continues.')
for d,desc,en,amount in [(2,'blanca','half note','3'),(4,'negra','quarter note','1½'),(8,'corchea','eighth note','¾')]:
 block=g['reading'](d,1)
 q(f'Observa la primera {desc} con puntillo. ¿Cuántos tiempos de negra dura?',f'Look at the first dotted {en}. How many quarter-note beats does it last?',[(amount+' tiempos',amount+' beats'),('2½ tiempos','2½ beats'),('½ tiempo','½ beat')],'Suma la figura original y la mitad de su valor.','Add the original value and half its value.',image=media(block,'dot-'+str(d)))
block=[x for x in g['across']['blocks'] if x['type']=='diagram'][0]
q('Observa las dos blancas ligadas entre compases. ¿Cuántos ataques tienen juntas?','Look at the two half notes tied across bars. How many attacks do they have together?',[('Uno','One'),('Dos','Two'),('Cuatro','Four')],'La segunda blanca continúa el sonido de la primera.','The second half note continues the first.',image=media(block,'tie'))
q('Escucha en 4/4. ¿Cuánto dura el primer sonido antes de cambiar de nota?','Listen in 4/4. How long is the first sound before the pitch changes?',[('3½ tiempos','3½ beats'),('3 tiempos','3 beats'),('2 tiempos','2 beats')],'La blanca con doble puntillo dura 3½ tiempos; la corchea completa el compás.','The double-dotted half lasts 3½ beats; an eighth completes the bar.',audio=media(g['reading'](2,2),'double-dot',True))
block=[x for x in g['across']['blocks'] if x['type']=='diagram'][-1]
q('Escucha dos compases de 2/4. ¿Qué ocurre al comenzar el segundo?','Listen to two bars of 2/4. What happens at the start of the second?',[('Continúa el mismo sonido, sin otro ataque','The same sound continues without another attack'),('Se vuelve a tocar la nota','The note is attacked again'),('Empieza un silencio','A rest begins')],'Dos blancas ligadas mantienen un solo sonido durante cuatro tiempos.','Two tied half notes sustain one sound for four beats.',audio=media(block,'sustained',True))
for folder,sub,prefix in [('solfeo-course','book-audit','local-solfeo-'),('solfeo-infantil-course','books','local-solfeo-kids-')]:
 path=R/'local-artifacts'/folder/sub/(prefix+'m04-c02.json');book=json.loads(path.read_text());book.update(practice=practice,practicePerTab=True,replaceLegacyQuiz=True,questions=questions,vectors=b['vectors']);path.write_text(json.dumps(book,ensure_ascii=False,separators=(',',':'))+'\n')
g['tpath'].write_text(json.dumps(g['translations'],ensure_ascii=False,separators=(',',':'))+'\n')
print('Created 6 exercises / 18 routines / 12 quiz questions.')
