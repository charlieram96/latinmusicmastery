"""Author the double-accidental introduction using the shared lesson engraving template."""
from pathlib import Path
import json,re
R=Path.cwd()
helpers=R/'scripts/solfeo/build-key-signature-diagrams.py'
exec(compile(helpers.read_text().split('blocks={}')[0],str(helpers),'exec'))
new={};translations={}
def prose(es,en,kind='p'):
 def enlarge(text):
  text=re.sub(r'<span data-accidental-symbol="true">([♯♭♮𝄪𝄫])</span>',r'\1',text)
  return ''.join(part if part.startswith('<') else re.sub(r'([♯♭♮𝄪𝄫])',r'<span data-accidental-symbol="true">\1</span>',part) for part in re.split(r'(<[^>]*>)',text))
 es,en=enlarge(es),enlarge(en)
 translations[es]=en
 return {'type':kind,'text':es}
def diagram(id):return {'type':'diagram','kind':'score','vector':id}
def step_example(flat):
 id='m03-c02-double-'+('flat' if flat else 'sharp')+'-steps'
 start(id,'Si → Si♭ → Si𝄫' if flat else 'Fa → Fa♯ → Fa𝄪','B → B♭ → B𝄫' if flat else 'F → F♯ → F𝄪',195);staff();meter(75)
 pitches=['B4','Bb4','Bbb4'] if flat else ['F4','F#4','F##4'];labs=['Si natural','Si♭','Si𝄫'] if flat else ['Fa natural','Fa♯','Fa𝄪']
 for p,x,d,l in zip(pitches,[145,305,465],[4,4,2],labs):note(p,x,d,True,l)
 for a,b in [(149,309),(309,469)]:
  arrow(a+4,58,b-4,58,curved=True);txt('Baja un semitono' if flat else 'Sube un semitono',(a+b)/2,36,8,'#df670b',True)
  txt('cromático',(a+b)/2,46,8,'#df670b',True)
 txt('Un tono por debajo de Si natural' if flat else 'Un tono por encima de Fa natural',300,169,9,'#df670b',True);final();end();return diagram(id)
def signature_example(flat):
 id='m03-c02-double-'+('flat' if flat else 'sharp')+'-signature'
 start(id,'Fa mayor: de Si♭ a Si𝄫' if flat else 'Sol mayor: de Fa♯ a Fa𝄪','F major: B♭ to B𝄫' if flat else 'G major: F♯ to F𝄪',205);staff();keys(-1 if flat else 1);meter(105)
 normal,double=('Bb4','Bbb4') if flat else ('F#4','F##4')
 note(normal,185,2,False,'Si♭' if flat else 'Fa♯');note(double,310,2,True,'Si𝄫' if flat else 'Fa𝄪');bar(385);note(normal,465,1,False,'Si♭' if flat else 'Fa♯');final()
 txt('Doble bemol: baja otro semitono' if flat else 'Doble sostenido: sube otro semitono',305,40,8,'#df670b',True)
 txt('al Si bemol de la armadura de clave.' if flat else 'al Fa sostenido de la armadura de clave.',305,50,8,'#df670b',True)
 arrow(305,56,299,72 if flat else 83)
 txt('Vuelve a regir la armadura',440,178,8,'#df670b',True);arrow(440,166,469,108)
 end();return diagram(id)
sharp1=step_example(False);sharp2=signature_example(False);flat1=step_example(True);flat2=signature_example(True)
for flat in [False,True]:
 id='m03-c02-enharmonic-'+('flat' if flat else 'sharp')
 start(id,'Si doble bemol y La natural' if flat else 'Fa doble sostenido y Sol natural','B double flat and A natural' if flat else 'F double sharp and G natural',195);staff();meter(75)
 for pitch,x,label in ([('Bbb4',210,'Si𝄫'),('A4',420,'La natural')] if flat else [('F##4',210,'Fa𝄪'),('G4',420,'Sol natural')]):note(pitch,x,2,True,label)
 arrow(214,57,424,57,curved=True);txt('Mismo sonido',319,36,9,'#df670b',True)
 txt('Cambia el nombre y la posición; se conserva la altura.',300,169,8);final();end()
 new[id]['pianoReference']='flat-enharmonic' if flat else 'sharp-enharmonic'
pages=[{'title':'El doble sostenido','layout':'source-sections','blocks':[
prose('Otras alteraciones usadas en la música son el <b>doble sostenido (<span data-accidental-symbol="true">𝄪</span>)</b> y el <b>doble bemol (<span data-accidental-symbol="true">𝄫</span>)</b>. Permiten modificar una nota conservando su nombre básico y su posición en el pentagrama, de acuerdo con la escritura de una escala, un intervalo o un acorde.','Other accidentals used in music are the <b>double sharp (<span data-accidental-symbol="true">𝄪</span>)</b> and the <b>double flat (<span data-accidental-symbol="true">𝄫</span>)</b>. They change a note while preserving its letter name and staff position, according to the spelling of a scale, interval or chord.'),
prose('¿Qué es un doble sostenido?','What is a double sharp?','h'),
prose('El <b>doble sostenido</b> eleva la altura de una nota <b>dos semitonos —un tono— respecto a su altura natural</b>. Se escribe antes de la nota. Así, <b>Fa doble sostenido (Fa𝄪)</b> está <b>dos semitonos —un tono— por encima de Fa natural</b>. De Fa natural a Fa sostenido hay un semitono cromático; de Fa sostenido a Fa doble sostenido hay otro semitono cromático, porque se conserva el nombre Fa. Entonces, <b>Fa doble sostenido equivale a la nota Sol natural</b>. Son <b>notas enarmónicas</b>: aunque tienen nombres diferentes y se escriben de manera distinta, suenan igual en el piano.','A <b>double sharp</b> raises a note <b>two half steps—a whole step—from its natural pitch</b>. It is written before the note. Thus, <b>F double sharp (F𝄪)</b> is <b>two half steps—a whole step—above F natural</b>. F natural to F sharp is a chromatic half step; F sharp to F double sharp is another chromatic half step, because the letter name F is retained. Therefore, <b>F double sharp is equivalent to G natural</b>. They are <b>enharmonic notes</b>: although they have different names and are written differently, they sound the same on the piano.'),sharp1,
prose('¿Cuándo se utiliza?','When is it used?','h'),
prose('Se utiliza cuando la escritura musical exige elevar un semitono una nota que ya está sostenida, <b>sin cambiar su nombre</b>. Por ejemplo, si la armadura contiene Fa♯ y necesitamos elevar ese Fa otro semitono, escribimos Fa𝄪. También puede aparecer sin un sostenido previo en la armadura: lo que importa es la altura y la función que debe conservar esa nota.','It is used when musical spelling requires raising an already sharpened note by another half step <b>without changing its letter name</b>. If the key signature contains F♯ and that F must rise another half step, write F𝄪. It can also appear without a prior sharp in the key signature: the intended pitch and the note’s musical function determine the spelling.'),
prose('<b>No se acumulan los signos:</b> el doble sostenido sustituye la alteración anterior. Fa𝄪 significa dos semitonos sobre Fa natural, no dos semitonos adicionales sobre Fa♯. En el siguiente compás vuelve a regir la armadura, salvo una nueva alteración.','<b>Accidentals are not added together:</b> the double sharp replaces the previous alteration. F𝄪 means two half steps above F natural, not two additional half steps above F♯. In the next measure the key signature applies again unless a new accidental changes it.'),sharp2]},
{'title':'El doble bemol','layout':'source-sections','blocks':[
prose('¿Qué es un doble bemol?','What is a double flat?','h'),
prose('El <b>doble bemol (<span data-accidental-symbol="true">𝄫</span>)</b> baja la altura de una nota <b>dos semitonos —un tono— respecto a su altura natural</b>. Se escribe antes de la nota. Así, Si𝄫 está un tono por debajo de Si natural y un semitono por debajo de Si♭.','A <b>double flat (<span data-accidental-symbol="true">𝄫</span>)</b> lowers a note <b>two half steps—a whole step—from its natural pitch</b>. It is written before the note. B𝄫 is a whole step below B natural and a half step below B♭.'),flat1,
prose('¿Cuándo se utiliza?','When is it used?','h'),
prose('Se utiliza cuando la escritura musical exige bajar un semitono una nota que ya está bemolizada, <b>conservando su nombre</b>. Por ejemplo, si la armadura contiene Si♭ y necesitamos bajar ese Si otro semitono, escribimos Si𝄫. No es obligatorio que haya un bemol previo en la armadura: la escritura depende de la escala, del intervalo o del acorde.','It is used when musical spelling requires lowering an already flattened note by another half step <b>while preserving its letter name</b>. If the key signature contains B♭ and that B must fall another half step, write B𝄫. A prior flat in the key signature is not required: the scale, interval or chord determines the spelling.'),
prose('<b>El doble bemol sustituye la alteración anterior:</b> Si𝄫 está dos semitonos por debajo de Si natural; no se suman otros dos semitonos al Si♭ de la armadura. En el siguiente compás vuelve a regir Si♭, salvo una nueva alteración.','<b>The double flat replaces the previous alteration:</b> B𝄫 is two half steps below B natural; it does not add another two half steps below the key signature’s B♭. In the next measure B♭ applies again unless a new accidental changes it.'),flat2]},
{'title':'Equivalencia enarmónica','layout':'source-sections','blocks':[
prose('¿Qué es la equivalencia enarmónica?','What is enharmonic equivalence?','h'),
prose('En el piano de temperamento igual, dos notas son <b>enarmónicas</b> cuando tienen nombres y escrituras diferentes, pero producen la misma altura. Por ejemplo, Fa𝄪 y Sol suenan igual; Si𝄫 y La también. Su nombre y su posición en el pentagrama son distintos.','On an equal-tempered piano, notes are <b>enharmonic</b> when they have different names and spellings but the same pitch. F𝄪 and G sound alike; B𝄫 and A do too. Their letter names and staff positions differ.'),
prose('La elección del nombre responde a la función de la nota dentro de la escala, el intervalo o el acorde; no se cambia arbitrariamente solo porque coincida una tecla. Toca cada pareja y compara el sonido. Despliega el piano debajo de cada ejemplo para comprobar que las dos notas corresponden a la misma tecla.','The name reflects the note’s function in the scale, interval or chord; it is not changed arbitrarily just because the piano key is the same. Play each pair and compare the sound. Expand the piano below each example to check that both notes correspond to the same key.'),diagram('m03-c02-enharmonic-sharp'),diagram('m03-c02-enharmonic-flat')]}]
for es,en in [('El doble sostenido','The double sharp'),('El doble bemol','The double flat'),('Equivalencia enarmónica','Enharmonic equivalence'),('Fa natural','F natural'),('Si natural','B natural'),('Sube un semitono','Raises by a half step'),('Baja un semitono','Lowers by a half step'),('Un tono por encima de Fa natural','A whole step above F natural'),('Un tono por debajo de Si natural','A whole step below B natural'),('Doble sostenido: sube otro semitono','Double sharp: up another half step'),('Doble bemol: baja otro semitono','Double flat: down another half step'),('Vuelve a regir la armadura','The key signature applies again'),('Mismo sonido','Same pitch'),('Cambia el nombre y la posición; se conserva la altura.','Different name and staff position; same pitch.')]:translations[es]=en
for kind in ['sharp-steps','sharp-signature','flat-steps','flat-signature']:new['m03-c02-double-'+kind]['pianoReference']=kind
for path in [R/'local-artifacts/solfeo-course/book-audit/local-solfeo-m03-c02.json',R/'local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m03-c02.json']:
 d=json.loads(path.read_text());d['pages']=[p for p in d['pages'] if p['title'] not in [p['title'] for p in pages]];idx=next(i for i,p in enumerate(d['pages']) if p['title']=='Un teclado, varias escrituras');d['pages'][idx:idx]=pages;d['vectors'].update(new);path.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
p=R/'lib/solfeo/book-en.json';d=json.loads(p.read_text());d.update(translations);p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
p=R/'local-artifacts/solfeo-course/editor-staging/m03-c02-double-accidental-sources.json';p.write_text(json.dumps({'sources':['https://musictheory.pugetsound.edu/mt21c/Accidentals.html','https://www.open.edu/openlearn/history-the-arts/introduction-music-theory-2-pitch-and-notation/content-section-3.2','https://smufl.formats.music/latest/tables/standard-accidentals-12-edo.html'],'notes':'Double accidentals are measured from the natural pitch; preserve spelling and replace rather than add to a key-signature accidental. Enharmonic demonstrations specify equal temperament.'},ensure_ascii=False,indent=2)+'\n')
print('Added three ordered pages and five interactive diagrams in both books.')
