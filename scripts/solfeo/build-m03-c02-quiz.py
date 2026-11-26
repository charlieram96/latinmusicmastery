from pathlib import Path
import json
R=Path.cwd();helpers=R/'scripts/solfeo/build-key-signature-diagrams.py'
exec(compile(helpers.read_text().split('blocks={}')[0],str(helpers),'exec'))
folder=R/'public/local-course-assets/solfeo/armaduras-32';folder.mkdir(parents=True,exist_ok=True)
for name,n,p in [('g',1,'G4'),('bb',-2,'Bb4'),('cs',7,'C#5'),('cb',-7,'Cb5')]:
 start(name,'','',150);staff();keys(n,75,12);meter(75+abs(n)*12+10);note(p,330,1,False);final();end()
 svg=new[name]['svg'].replace('#252723','#f4f1eb').replace('#686d67','#a5a5ad')
 (folder/(name+'.svg')).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 595.28 150"><rect width="595.28" height="150" rx="10" fill="#171719"/>{svg}</svg>')
for name,selected in [('piano-g',4),('piano-a',5)]:
 svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 210"><rect width="660" height="210" fill="#171719" rx="12"/>'
 for i in range(8):svg+=f'<rect x="{10+i*80}" y="15" width="80" height="175" rx="4" fill="'+('#f6a83d' if i==selected else '#fffaf1')+'" stroke="#50535d" stroke-width="2"/>'
 for i in [0,1,3,4,5]:svg+=f'<rect x="{65+i*80}" y="15" width="48" height="105" rx="4" fill="#191c22" stroke="#50535d" stroke-width="2"/>'
 svg+='<text x="50" y="177" text-anchor="middle" fill="#252730" font-family="Arial" font-size="17">Do4 / C4</text></svg>'
 (folder/(name+'.svg')).write_text(svg)
questions=[]
def add(es,en,typ,opts_es,opts,answer,ex_es,ex,image=None,audio=None):
 i=len(questions)+1;id='local-solfeo-m03-c02-quiz'
 questions.append(dict(id=f'{id}-q{i}',class_item_id=id,order_index=i-1,question_type=typ,question=en,question_es=es,options=opts,options_es=opts_es,correct_answer=answer,explanation=ex,explanation_es=ex_es,image_url=('/local-course-assets/solfeo/armaduras-32/'+image+'.svg') if image else None,audio_url=('/local-course-assets/solfeo/armaduras-32/'+audio+'.wav') if audio else None,created_at=None,updated_at=None))
def choice(es,en,choices_es,choices,correct,ex_es,ex,image=None,audio=None):
 def opts(c):return {'choices':[{'id':str(i),'text':v} for i,v in enumerate(c)],'metronome':{'bpm':80}}
 add(es,en,'audio_choice' if audio else 'multiple_choice',opts(choices_es),opts(choices),str(correct),ex_es,ex,image,audio)
def matching(es,en,pairs_es,pairs):
 def opts(p):return {'pairs':[{'id':str(i),'left':a,'right':b} for i,(a,b) in enumerate(p)]}
 add(es,en,'matching_pairs',opts(pairs_es),opts(pairs),None,'Relaciona cada armadura o escritura con su correspondencia.','Match each signature or spelling with its counterpart.')
def ordering(es,en,items):
 opts={'items':[{'id':str(i),'text':t,'correctPosition':i} for i,t in enumerate(items)]};add(es,en,'ordering_sequence',opts,opts,None,'Este es el orden convencional de las alteraciones en la armadura.','This is the conventional order of accidentals in a key signature.')
choice('En este ejemplo de 4/4, ¿qué tonalidad mayor indica la armadura?','In this 4/4 example, which major key does the signature indicate?',['Sol mayor','Re mayor','Fa mayor'],['G major','D major','F major'],0,'Fa♯ + un semitono = Sol.','F♯ plus one semitone is G.','g')
matching('Relaciona estas armaduras con su tonalidad mayor.','Match these key signatures with their major keys.', [('Fa♯, Do♯','Re mayor'),('Fa♯, Do♯, Sol♯','La mayor'),('Fa♯, Do♯, Sol♯, Re♯','Mi mayor'),('Fa♯, Do♯, Sol♯, Re♯, La♯','Si mayor')],[('F♯, C♯','D major'),('F♯, C♯, G♯','A major'),('F♯, C♯, G♯, D♯','E major'),('F♯, C♯, G♯, D♯, A♯','B major')])
ordering('Ordena los sostenidos de la armadura.','Order the sharps of a key signature.',['Fa♯ / F♯','Do♯ / C♯','Sol♯ / G♯','Re♯ / D♯','La♯ / A♯','Mi♯ / E♯','Si♯ / B♯'])
choice('En este ejemplo de 4/4, ¿qué tonalidad mayor corresponde a dos bemoles?','In this 4/4 example, which major key has these two flats?',['Mi bemol mayor','Si bemol mayor','Fa mayor'],['E flat major','B flat major','F major'],1,'El penúltimo bemol es Si♭.','The second-to-last flat is B♭.','bb')
matching('Relaciona estas armaduras de bemoles con sus tonalidades mayores.','Match these flat key signatures with their major keys.', [('Si♭','Fa mayor'),('Si♭, Mi♭, La♭','Mi bemol mayor'),('Si♭, Mi♭, La♭, Re♭','La bemol mayor'),('Si♭, Mi♭, La♭, Re♭, Sol♭','Re bemol mayor')],[('B♭','F major'),('B♭, E♭, A♭','E flat major'),('B♭, E♭, A♭, D♭','A flat major'),('B♭, E♭, A♭, D♭, G♭','D flat major')])
ordering('Ordena los bemoles de la armadura.','Order the flats of a key signature.',['Si♭ / B♭','Mi♭ / E♭','La♭ / A♭','Re♭ / D♭','Sol♭ / G♭','Do♭ / C♭','Fa♭ / F♭'])
choice('En 4/4, esta armadura tiene siete sostenidos. ¿Qué escala mayor corresponde?','In 4/4, this signature has seven sharps. Which major scale corresponds?',['Fa sostenido mayor','Do mayor','Do sostenido mayor'],['F sharp major','C major','C sharp major'],2,'El último sostenido es Si♯; un semitono arriba está Do♯.','The last sharp is B♯; one semitone above is C♯.','cs')
choice('En 4/4, esta armadura tiene siete bemoles. ¿Cuál es su tonalidad mayor?','In 4/4, this signature has seven flats. What is its major key?',['Do bemol mayor','Sol bemol mayor','Si bemol mayor'],['C flat major','G flat major','B flat major'],0,'El penúltimo bemol es Do♭.','The second-to-last flat is C♭.','cb')
choice('La escala de Fa sostenido mayor contiene seis sostenidos. ¿Cómo se escribe su séptimo grado?','F sharp major has six sharps. How is its seventh degree spelled?',['Fa natural','Mi sostenido','Mi natural'],['F natural','E sharp','E natural'],1,'Se conserva un nombre distinto para cada grado: el séptimo es Mi♯.','Each degree has a distinct letter: the seventh is E♯.')
choice('La escala de Sol bemol mayor tiene seis bemoles. ¿Cuál es su cuarto grado?','G flat major has six flats. What is its fourth degree?',['Si natural','Do natural','Do bemol'],['B natural','C natural','C flat'],2,'Sol♭–La♭–Si♭–Do♭: el cuarto grado es Do♭.','G♭–A♭–B♭–C♭: C♭ is the fourth degree.')
for es,en,note_es,note,ans,ex_es,ex in [('Coloca la alteración que convierte Do natural en un semitono cromático ascendente.','Place the accidental that raises natural C by a chromatic semitone.','Do','C','#','Do♯ está un semitono por encima de Do.','C♯ is a semitone above C.'),('En Fa mayor y en 4/4, queremos Si natural dentro del compás. Coloca el signo que cancela Si bemol.','In F major and 4/4, we want B natural within the measure. Place the sign that cancels B flat.','Si','B','n','El becuadro cancela el Si♭ de la armadura en ese compás.','The natural cancels the signature’s B♭ in that measure.')]:
 add(es,en,'text_answer',{'presentation':'accidental-placement','noteName':note_es},{'presentation':'accidental-placement','noteName':note},ans,ex_es,ex)
choice('Escucha dos blancas en un compás de 4/4. ¿Cómo cambia la segunda altura?','Listen to two half notes in one 4/4 measure. How does the second pitch change?',['Sube un semitono','Baja un semitono','No cambia'],['Rises a semitone','Falls a semitone','Does not change'],0,'Fa → Fa♯ sube un semitono cromático.','F → F♯ rises a chromatic semitone.',audio='rise')
choice('Escucha dos blancas en un compás de 4/4. ¿Qué movimiento percibes?','Listen to two half notes in one 4/4 measure. What movement do you hear?',['Sube un tono','Baja un semitono','No cambia'],['Rises a tone','Falls a semitone','Does not change'],1,'Si → Si♭ baja un semitono cromático.','B → B♭ falls a chromatic semitone.',audio='fall')
matching('Une cada escritura con su equivalente en el piano.','Match each spelling with its piano equivalent.', [('Fa𝄪','Sol natural'),('Si𝄫','La natural'),('Do♯','Re♭'),('Mi♯','Fa natural')],[('F𝄪','G natural'),('B𝄫','A natural'),('C♯','D♭'),('E♯','F natural')])
choice('La tecla anaranjada corresponde a Sol4. ¿Qué otra escritura produce el mismo sonido?','The orange key is G4. Which other spelling produces the same sound?',['Fa doble sostenido','Fa sostenido','Sol bemol'],['F double sharp','F sharp','G flat'],0,'Fa𝄪4 y Sol4 tienen la misma altura.','F𝄪4 and G4 have the same pitch.','piano-g')
choice('La tecla anaranjada corresponde a La4. ¿Cuál es su equivalente?','The orange key is A4. Which is its equivalent?',['Si bemol','Si doble bemol','La sostenido'],['B flat','B double flat','A sharp'],1,'Si𝄫4 equivale a La4.','B𝄫4 is equivalent to A4.','piano-a')
choice('Escucha Fa doble sostenido y Sol natural, dos blancas en 4/4. ¿Qué ocurre con su altura?','Listen to F double sharp and G natural, two half notes in 4/4. What happens to their pitch?',['Sube','Baja','Se conserva'],['Rises','Falls','Stays the same'],2,'Son escrituras enarmónicas en el piano de temperamento igual.','They are enharmonic spellings on an equal-tempered piano.',audio='same')
add('Completa con un número: el doble bemol baja la nota natural…','Complete with a number: a double flat lowers a natural note by…','fill_in_blank',{'text':'{{steps}} semitonos.','blanks':[{'id':'steps','answer':'2'}]},{'text':'{{steps}} semitones.','blanks':[{'id':'steps','answer':'2'}]},None,'Dos semitonos equivalen a un tono.','Two semitones equal one tone.')
choice('En Sol mayor, en un compás de 4/4 aparece Fa𝄪. En el siguiente compás, Fa no tiene signo nuevo ni ligadura. ¿Cómo suena?','In G major, F𝄪 appears in a 4/4 measure. In the next measure, F has no new accidental or tie. How does it sound?',['Fa natural','Fa sostenido','Fa doble sostenido'],['F natural','F sharp','F double sharp'],1,'Vuelve a regir el Fa♯ de la armadura.','The signature’s F♯ applies again.')
p=R/'local-artifacts/solfeo-course/questions.json';d=json.loads(p.read_text());d['local-solfeo-m03-c02-quiz']=questions;p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
print(f'Authored {len(questions)} bilingual questions and six visual prompts.')
