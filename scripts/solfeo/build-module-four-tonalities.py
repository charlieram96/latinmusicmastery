"""Local-only module 4: fifteen major/relative-minor lessons, routines and assessments.
Run: /private/tmp/lmm-notation-venv/bin/python scripts/solfeo/build-module-four-tonalities.py
Pitch spelling/frequencies come from Tonal, the same dependency as lib/solfeo/notes.ts.
"""
import json,copy,subprocess,hashlib,shutil,math,wave,array,re
from pathlib import Path
from xml.sax.saxutils import escape
R=Path(__file__).resolve().parents[2]
DATA=json.loads(subprocess.check_output(['node',str(R/'scripts/solfeo/module-four-pitches.cjs')]))
S=R/'scripts/solfeo/build-module-one-book.py';ns={'__file__':str(S)}
exec(compile(S.read_text().split("pages=ns['DATA']['pages'];lessons=[]")[0],str(S),'exec'),ns)
classic=R/'local-artifacts/solfeo-course';kids=R/'local-artifacts/solfeo-infantil-course'
backup=classic/'backups/20261125-module-four-tonalities';backup.mkdir(exist_ok=True,parents=True)
translations=json.loads((R/'lib/solfeo/book-en.json').read_text())
def save(p,b):p.parent.mkdir(exist_ok=True,parents=True);p.write_text(json.dumps(b,ensure_ascii=False,separators=(',',':'))+'\n')
def back(p):
 dest=backup/str(p.relative_to(R)).replace('/','__')
 if p.exists() and not dest.exists():shutil.copy2(p,dest)
def tr(es,en):translations[es]=en;return es
def para(es,en):return {'type':'p','text':tr(es,en)}
def pc(p):return re.sub(r'-?\d+$','',p)
def name(p,en=False):
 p=pc(p);return (p[0] if en else dict(zip('CDEFGAB',['Do','Re','Mi','Fa','Sol','La','Si']))[p[0]])+p[1:].replace('##','𝄪').replace('bb','𝄫').replace('#','♯').replace('b','♭')
def seq(notes,en=False):return '–'.join(name(p,en) for p in notes)
def keyname(d,minor=False,en=False):return name(d['minor' if minor else 'root'],en)+(' minor' if en and minor else ' major' if en else ' menor' if minor else ' mayor')
def interval_steps(d,notes):return [{1:'S',2:'T',3:'T+S'}[abs(d['pitches'][b]['midi']-d['pitches'][a]['midi'])] for a,b in zip(notes,notes[1:])]
def row(d,title,pitches,meter=True,final=True,steps=False,courtesy=False):
 bars=[[{'pitch':p,'dur':1,**({'showAcc':True} if courtesy and i in [1,2] else {})}] for i,p in enumerate(pitches)]
 return {'title':title,'key':d['fifths'],'space':6.8,'topOffset':60,'centerWholeMeasures':True,'bars':bars,'barStyles':{str(len(bars)-1):'final'} if final else {},**({'meter':'4/4'} if meter else {}),**({'scaleSteps':True,'intervals':interval_steps(d,pitches)} if steps else {})}
def audio(d,rows,continuous=False):
 events=[];pulses=[];stops=[];i=0;barIndex=0;time=0
 for r in rows:
  for bar in r['bars']:
   start=time
   for note in bar:
    p=note['pitch'];beats=4/note.get('dur',1)
    events.append({'pitch':p,'frequency':d['pitches'][p]['frequency'],'start':round(time,6),'duration':round(beats*.6*23/24,6),'gain':.17,'visualIndex':i})
    time+=beats*.6;i+=1
   assert abs(time-start-2.4)<1e-7, ('Incomplete 4/4 measure',bar)
   for beat in range(4):pulses.append({'start':round(start+beat*.6,6),'beat':beat+1,'beatsPerBar':4,'beatSeconds':.6,'bar':barIndex})
   barIndex+=1
  stops.append(round(time,6))
 return {'events':events,'pulses':pulses,'stops':[stops[-1]] if continuous else stops,'duration':round(time,6),'bpm':100}

def diagram(book,d,rows,heights,piano=False,continuous=False,intros=None):
 block={'type':'diagram','kind':'score','rows':rows,'height':sum(heights),'rowHeights':heights}
 key=ns['vector'](block);v=copy.deepcopy(ns['assets'][key]);v['audio']=audio(d,rows,continuous);v['minDisplayWidth']=900
 # Engraving may add a courtesy natural, but pitch/audio metadata preserve authored names.
 for n,e in zip(v['notes'],v['audio']['events']):n['pitch']=e['pitch']
 if piano:v['scalePiano']=True
 if continuous:v['continuousScale']=True
 if len(rows)>1 and not continuous:
  off=0;v['examples']=[]
  for i,h in enumerate(heights):v['examples'].append({'title':tr(f'Ejemplo {i+1}',f'Example {i+1}'),'top':off+12,'bottom':off+h+10});off+=h
 if intros:
  v['exampleIntroductions']={str(i):x for i,x in enumerate(intros)};v['chordPiano']=True
 block['vector']=key;book['vectors'][key]=v;return block

def scale_diagram(book,d,form,title):
 up=d['notes'][form];down=list(reversed(d['notes']['natural' if form=='melodic' else form]))
 rows=[row(d,tr(title+' · ascendente',translations.get(title,title)+' · ascending'),up,final=False,steps=True),row(d,tr(title+' · descendente',translations.get(title,title)+' · descending'),down,meter=False,steps=True,courtesy=form=='melodic')]
 return diagram(book,d,rows,[140,140],True,True)

def questions(d):
 M=keyname(d);m=keyname(d,True);ME=keyname(d,en=True);me=keyname(d,True,True);N=d['notes'];allq=[]
 def q(es,en,choices,ex,exen,media=None):
  # Stable varied answer positions, with translated distractors.
  shift=(d['index']+len(allq))%len(choices);opts=choices[shift:]+choices[:shift]
  v={'question_es':es,'question_en':en,'choices':[{'es':a,'en':b} for a,b in opts],'correct':(-shift)%len(choices),'explanation_es':ex,'explanation_en':exen}
  if media:v.update(media)
  allq.append(v)
 q(f'¿Cuál es la relativa menor de {M}?',f'What is the relative minor of {ME}?',[(m,me),(name(N['major'][1])+' menor',name(N['major'][1],True)+' minor'),(name(d['root'])+' menor',name(d['root'],True)+' minor'),(name(N['major'][4])+' menor',name(N['major'][4],True)+' minor')],f'La relativa es {m}: su tónica es el VI grado de {M} y comparte su armadura.',f'The relative is {me}: its tonic is degree VI of {ME} and shares its key signature.')
 if d['index']==0:
  q('¿Qué notas forman el acorde V7 de Do mayor?','Which notes form the V7 chord of C major?', [('Sol–Si–Re–Fa','G–B–D–F'),('Do–Mi–Sol','C–E–G'),('La–Do–Mi','A–C–E'),('Mi–Sol–Si–Re','E–G–B–D')],'Sol es la dominante de Do mayor: su V7 contiene Sol, Si, Re y Fa.','G is the dominant of C major: its V7 contains G, B, D and F.',{'image_url':quiz_image(d,'dominant',d['chords'][1])})
 else:
  q('Observa la armadura. ¿Qué tonalidad mayor indica?','Look at the key signature. Which major key does it indicate?',[(M,ME),(keyname(DATA[(d['index']+1)%15]),keyname(DATA[(d['index']+1)%15],en=True)),(keyname(DATA[(d['index']+4)%15]),keyname(DATA[(d['index']+4)%15],en=True)),(keyname(DATA[(d['index']+8)%15]),keyname(DATA[(d['index']+8)%15],en=True))],f'La armadura corresponde a {M}.',f'The key signature belongs to {ME}.',{'image_url':quiz_image(d,'signature',N['major'][:1])})
 q(f'En {m} armónica, ¿qué nota sustituye al VII grado natural, {name(N["natural"][6])}?',f'In {me} harmonic, which note replaces natural degree VII, {name(N["natural"][6],True)}?',[(name(N['harmonic'][6]),name(N['harmonic'][6],True)),(name(N['natural'][6]),name(N['natural'][6],True)),(name(N['natural'][5]),name(N['natural'][5],True)),(name(N['natural'][0]),name(N['natural'][0],True))],f'Se eleva el VII grado un semitono: {name(N["natural"][6])} pasa a {name(N["harmonic"][6])}, tanto al subir como al bajar.',f'Raise degree VII by one semitone: {name(N["natural"][6],True)} becomes {name(N["harmonic"][6],True)}, ascending and descending.')
 q(f'¿Cómo se interpreta {m} melódica según el modelo clásico tradicional?',
   f'How is the {me.removesuffix(" minor")} melodic minor scale played in the classical tradition?',
   [
    ('Al ascender, los grados VI y VII se elevan un semitono. Al descender, ambos recuperan la altura que tienen en la escala menor natural.',
     'On the way up, scale degrees VI and VII are raised by a semitone. On the way down, both return to their pitches in the natural minor scale.'),
    ('Al ascender, solo el grado VII se eleva un semitono. Al descender, el VII se mantiene elevado y el VI conserva su altura original.',
     'On the way up, only scale degree VII is raised by a semitone. On the way down, VII stays raised and VI keeps its original pitch.'),
    ('Al ascender, solo el grado III se eleva un semitono. Al descender, este grado recupera la altura que tiene en la escala menor natural.',
     'On the way up, only scale degree III is raised by a semitone. On the way down, it returns to its pitch in the natural minor scale.'),
    ('Al ascender, los grados VI y VII se elevan un semitono. Al descender, ambos se mantienen un semitono por encima de su altura original.',
     'On the way up, scale degrees VI and VII are raised by a semitone. On the way down, both stay a semitone above their original pitches.'),
   ],
   'En el modelo clásico, los grados VI y VII se elevan un semitono solo al ascender. El descenso sigue la estructura de la escala menor natural.',
   'In the classical form, scale degrees VI and VII are raised by a semitone only on the way up. The descent follows the natural minor scale.')
 chord=d['index']%4
 types=[('Tríada perfecta mayor','Major triad'),('Acorde de séptima de dominante','Dominant seventh chord'),('Tríada perfecta menor','Minor triad')]
 target=0 if chord==0 else 2 if chord==2 else 1
 opts=[types[target]]+[t for i,t in enumerate(types) if i!=target]+[('Escala menor natural','Natural minor scale')]
 q('Escucha el arpegio. ¿Qué tipo de acorde presenta?','Listen to the arpeggio. Which chord type does it present?',opts,f'{seq(d["chords"][chord])}: {types[target][0].lower()}.',f'{seq(d["chords"][chord],True)}: {types[target][1].lower()}.',{'audio_url':quiz_audio(d,f'chord-{chord}',d['chords'][chord])})
 q(f'¿Qué notas forman la tríada perfecta menor de {m}?',f'Which notes form the minor triad of {me}?',[(seq(d['chords'][2][:3]),seq(d['chords'][2][:3],True)),(seq(d['chords'][0][:3]),seq(d['chords'][0][:3],True)),(seq(N['natural'][:3]),seq(N['natural'][:3],True)),(seq(d['chords'][3][:3]),seq(d['chords'][3][:3],True))],f'{seq(d["chords"][2][:3])}: I, III y V; tercera menor y quinta justa desde la fundamental.',f'{seq(d["chords"][2][:3],True)}: I, III and V; a minor third and perfect fifth above the root.')
 q(f'¿Qué notas forman V7 de {m}?',f'Which notes form V7 of {me}?',[(seq(d['chords'][3]),seq(d['chords'][3],True)),(seq(d['chords'][1]),seq(d['chords'][1],True)),(seq(d['chords'][2][:3]),seq(d['chords'][2][:3],True)),(seq(N['natural'][:4]),seq(N['natural'][:4],True))],f'{seq(d["chords"][3])}: fundamental, tercera mayor, quinta justa y séptima menor.',f'{seq(d["chords"][3],True)}: root, major third, perfect fifth and minor seventh.')
 q(f'En {M}, ¿entre qué grados están los semitonos?',f'In {ME}, between which degrees are the semitones?', [('III–IV y VII–VIII','III–IV and VII–VIII'),('I–II y IV–V','I–II and IV–V'),('II–III y V–VI','II–III and V–VI'),('Todos los grados consecutivos','Every consecutive degree')],f'{name(N["major"][2])}–{name(N["major"][3])} y {name(N["major"][6])}–{name(N["major"][7])}; patrón T–T–ST–T–T–T–ST.',f'{name(N["major"][2],True)}–{name(N["major"][3],True)} and {name(N["major"][6],True)}–{name(N["major"][7],True)}; pattern T–T–ST–T–T–T–ST.')
 allq[2]['image_url']=quiz_piano(d,'raised-seventh',[N['harmonic'][6]])
 allq[3]['image_url']=quiz_image(d,'melodic-descent',list(reversed(N['natural'])))
 allq[5]['image_url']=quiz_piano(d,'minor-triad',d['chords'][2][:3])
 allq[6]['audio_url']=quiz_audio(d,'minor-v7',d['chords'][3])
 q('Observa los dos compases. ¿Cómo continúa el grupo en el compás siguiente?','Look at the two bars. How does the group continue in the next bar?',[(seq(N['major'][2:6]),seq(N['major'][2:6],True)),(seq(N['major'][:4]),seq(N['major'][:4],True)),(seq(list(reversed(N['major'][2:6]))),seq(list(reversed(N['major'][2:6])),True)),(seq(d['chords'][0]),seq(d['chords'][0],True))],'El grupo avanza un grado: después de I–II–III–IV y II–III–IV–V sigue III–IV–V–VI.','The group advances one degree: I–II–III–IV and II–III–IV–V are followed by III–IV–V–VI.',{'image_url':quiz_progression(d)})
 allq[7]=allq.pop()
 return allq

MEDIA=R/'public/local-course-assets/solfeo/tonalidades-modulo-4';MEDIA.mkdir(parents=True,exist_ok=True)
def quiz_image(d,tag,notes):
 r=row(d,'',notes)
 if tag=='signature':r['bars']=[[]]  # Identify the key from its signature, without a tonic clue.
 b={'type':'diagram','kind':'score','height':115,'rows':[r],'rowHeights':[115]};k=ns['vector'](b);v=ns['assets'][k]
 svg=v['svg'];path=MEDIA/f'{d["index"]}-{tag}.svg';path.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {v["width"]} {v["height"]}">{svg}</svg>');return '/local-course-assets/solfeo/tonalidades-modulo-4/'+path.name

def quiz_piano(d,tag,notes):
 selected={d['pitches'][p]['midi'] for p in notes}
 lo=min(selected)//12*12;hi=max(lo+12,((max(selected)+11)//12)*12)
 whites=[m for m in range(lo,hi+1) if m%12 in [0,2,4,5,7,9,11]]
 parts=[]
 for i,m in enumerate(whites):
  parts.append(f'<rect x="{i*44+12}" y="18" width="44" height="142" rx="3" fill="{"#f28c18" if m in selected else "#fff8e8"}" stroke="#555"/>')
  # C markers locate the register without spelling the answer on selected keys.
  if m%12==0:parts.append(f'<text x="{i*44+34}" y="145" text-anchor="middle" font-size="12" fill="#272320">C{m//12-1}</text>')
 for m in range(lo,hi+1):
  if m%12 in [1,3,6,8,10]:
   x=sum(w<m for w in whites)*44+12
   parts.append(f'<rect x="{x-13}" y="18" width="26" height="88" rx="3" fill="{"#f28c18" if m in selected else "#191c22"}" stroke="#555"/>')
 path=MEDIA/f'{d["index"]}-{tag}-piano.svg'
 path.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {len(whites)*44+24} 178">{"".join(parts)}</svg>')
 return '/local-course-assets/solfeo/tonalidades-modulo-4/'+path.name

def quiz_progression(d):
 r=row(d,'',d['notes']['major'][:1])
 r['bars']=[[{'pitch':p,'dur':4} for p in d['notes']['major'][i:i+4]] for i in range(2)]
 r['barStyles']={'1':'final'}
 block={'type':'diagram','kind':'score','height':120,'rows':[r],'rowHeights':[120]}
 v=ns['assets'][ns['vector'](block)];path=MEDIA/f'{d["index"]}-progression.svg'
 path.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {v["width"]} {v["height"]}">{v["svg"]}</svg>')
 return '/local-course-assets/solfeo/tonalidades-modulo-4/'+path.name

def quiz_audio(d,tag,notes):
 register=hashlib.sha256('|'.join(notes).encode()).hexdigest()[:8]
 path=MEDIA/f'{d["index"]}-{tag}-{register}-sync.wav'
 if path.exists():return '/local-course-assets/solfeo/tonalidades-modulo-4/'+path.name
 sr=16000;beat=.75;lead=0;total=len(notes)*4*beat;buf=array.array('h',[0])*int(total*sr)
 def add(start,length,freq,amp):
  start=int(start*sr);length=int(length*sr)
  for j in range(min(length,len(buf)-start)):
   t=j/sr;env=min(1,t/.015)*min(1,(length-j)/(sr*.1));value=amp*env*(math.sin(2*math.pi*freq*t)+.2*math.sin(4*math.pi*freq*t))*math.exp(-t*.5)
   buf[start+j]=max(-32767,min(32767,buf[start+j]+int(value*32767)))
 for i,p in enumerate(notes):add(lead+i*4*beat,4*beat-.06,d['pitches'][p]['frequency'],.2)
 with wave.open(str(path),'wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(sr);f.writeframes(buf.tobytes())
 return '/local-course-assets/solfeo/tonalidades-modulo-4/'+path.name

def build(d):
 index=d['index'];num=index+1;stable=1 if index==0 else 19+index;cid=f'local-solfeo-m05-c{stable:02d}';M=keyname(d);m=keyname(d,True);ME=keyname(d,en=True);me=keyname(d,True,True);N=d['notes']
 title=tr('4.1 · Do mayor, La menor, tríadas y arpegios','4.1 · C major, A minor, triads and arpeggios') if index==0 else tr(f'4.{num} · {M}, {m}, tríadas y arpegios',f'4.{num} · {ME}, {me}, triads and arpeggios')
 b={'id':cid,'module':5,'displayModule':4,'number':stable,'displayNumber':num,'title':title,'pages':[],'practice':[],'practicePerTab':True,'sharedPlaybackControls':True,'vectors':{},'questions':[],'nextHref':''}
 sigNotes=[p for p in N['major'][:7] if len(pc(p))>1];sig=seq(sorted(sigNotes,key=lambda n:('FCGDAEB' if d['fifths']>0 else 'BEADGCF').index(n[0]))) if sigNotes else 'sin alteraciones';sigEn=seq(sorted(sigNotes,key=lambda n:('FCGDAEB' if d['fifths']>0 else 'BEADGCF').index(n[0])),True) if sigNotes else 'no sharps or flats'
 sigText=tr(f'<b>Tonalidad: {M}.</b> Armadura: {sig}. Las alteraciones de la armadura afectan a esas notas en todas las octavas.',f'<b>Key: {ME}.</b> Key signature: {sigEn}. Key-signature accidentals apply to these notes in every octave.')
 if index==0:sigText=tr('<b>Do mayor</b> nos sirve de modelo porque no tiene sostenidos ni bemoles. En el piano podemos observar la distribución de tonos y semitonos usando solo las teclas blancas.','<b>C major</b> serves as our model because it has no sharps or flats. On the piano we can see the pattern of whole and half steps using only the white keys.')
 intro=[para('Una <b>escala</b> ordena sonidos de forma ascendente o descendente. La escala mayor tiene la estructura <b>T–T–ST–T–T–T–ST</b>. Cada redonda ocupa un compás completo de 4/4; cuenta cuatro pulsos antes de pasar a la nota siguiente.','A <b>scale</b> orders pitches ascending or descending. The major scale follows <b>T–T–ST–T–T–T–ST</b>. Each whole note fills one 4/4 measure; count four beats before the next note.'),{'type':'p','text':sigText},para('<b>I, tónica:</b> centro de referencia. <b>II, supertónica; III, mediante; IV, subdominante; V, dominante; VI, submediante; VII, sensible.</b> VIII repite la tónica a la octava.','<b>I, tonic:</b> reference center. <b>II, supertonic; III, mediant; IV, subdominant; V, dominant; VI, submediant; VII, leading tone.</b> VIII repeats the tonic at the octave.')]
 degTitle=tr(f'Grados de {M}: del I al VIII',f'Degrees of {ME}: I to VIII');r=row(d,degTitle,N['major']);r['degreeLabels']=['I','II','III','IV','V','VI','VII','VIII'];r['degreeNames']=[tr(es,en) for es,en in zip(['Tónica','Supertónica','Mediante','Subdominante','Dominante','Submediante','Sensible','Tónica (octava)'],['Tonic','Supertonic','Mediant','Subdominant','Dominant','Submediant','Leading tone','Tonic (octave)'])]
 b['pages'].append({'title':tr(f'4.{num} · {M}: escala mayor y grados tonales',f'4.{num} · {ME}: major scale and scale degrees'),'blocks':intro+[{'type':'h','text':degTitle},diagram(b,d,[r],[145])],'layout':'full-width'})
 majorTitle=tr(M,ME);major=scale_diagram(b,d,'major',majorTitle)
 b['pages'].append({'title':tr(M+' ascendente y descendente',ME+' ascending and descending'),'blocks':[para(f'Escucha {M}. Los semitonos están entre {name(N["major"][2])}–{name(N["major"][3])} (III–IV) y {name(N["major"][6])}–{name(N["major"][7])} (VII–VIII). Los demás pasos son tonos. Sigue el ascenso y después el descenso sin cambiar el pulso.',f'Listen to {ME}. Semitones lie between {name(N["major"][2],True)}–{name(N["major"][3],True)} (III–IV) and {name(N["major"][6],True)}–{name(N["major"][7],True)} (VII–VIII). The other steps are tones. Follow the ascent and descent at a steady pulse.'),major]})
 minorTitle=tr(f'Grados de {m}: del I al VIII',f'Degrees of {me}: I to VIII')
 minorDegrees=row(d,minorTitle,N['natural'])
 minorDegrees['degreeLabels']=r['degreeLabels'][:]
 minorDegrees['degreeNames']=r['degreeNames'][:]
 minorDegrees['degreeNames'][6]=tr('Subtónica','Subtonic')
 b['pages'].append({'title':tr('Relativa menor: tres formas','Relative minor: three forms'),'blocks':[para(f'Toda escala mayor tiene una <b>relativa menor</b> que conserva su armadura. {M} y {m} natural comparten las notas: <b>{seq(N["natural"])}</b>, pero cambia la tónica y la distribución de tonos y semitonos.',f'Every major scale has a <b>relative minor</b> sharing its key signature. {ME} and {me} natural share the notes: <b>{seq(N["natural"],True)}</b>, but their tonic and step pattern differ.'),para(f'La tónica de {m} es el <b>VI grado</b> de {M}. Desde {name(d["root"])} baja una <b>tercera menor</b> o sube una <b>sexta mayor</b> para encontrar {name(d["minor"])}.',f'The tonic of {me} is <b>degree VI</b> of {ME}. From {name(d["root"],True)}, descend a <b>minor third</b> or ascend a <b>major sixth</b> to reach {name(d["minor"],True)}.'),para('Estudiaremos la menor <b>natural, armónica y melódica</b>. Las tres conservan la armadura. Las elevaciones de la armónica y la melódica se escriben con alteraciones accidentales.','We will study <b>natural, harmonic and melodic</b> minor. All three retain the key signature. Raised notes in harmonic and melodic minor use accidentals.'),{'type':'h','text':minorTitle},diagram(b,d,[minorDegrees],[145])],'layout':'full-width'})
 minorModels=[]
 for form,esform,enform in [('natural','natural','natural'),('harmonic','armónica','harmonic'),('melodic','melódica','melodic')]:
  stitle=tr(m+' '+esform,me+' '+enform)
  if form=='natural':ps=[para(f'La <b>menor natural</b> conserva la armadura de {M}: {sig}. Sus notas son <b>{seq(N[form])}</b>. Estructura ascendente: <b>T–ST–T–T–ST–T–T</b>; al bajar se recorren las mismas notas en sentido inverso.',f'<b>Natural minor</b> retains the key signature of {ME}: {sigEn}. Its notes are <b>{seq(N[form],True)}</b>. Ascending pattern: <b>T–ST–T–T–ST–T–T</b>; descending uses the same notes in reverse.'),para(f'El VII grado, {name(N[form][6])}, es <b>subtónica</b>: queda a un tono de {name(N[form][7])}.',f'Degree VII, {name(N[form][6],True)}, is the <b>subtonic</b>: one tone below {name(N[form][7],True)}.')]
  elif form=='harmonic':ps=[para(f'La <b>menor armónica</b> eleva el <b>VII grado un semitono</b> al subir y al bajar: {name(N["natural"][6])} pasa a <b>{name(N[form][6])}</b>. Sus notas son <b>{seq(N[form])}</b>. La armadura sigue siendo {sig}.',f'<b>Harmonic minor</b> raises <b>degree VII by one semitone</b> both ascending and descending: {name(N["natural"][6],True)} becomes <b>{name(N[form][6],True)}</b>. Its notes are <b>{seq(N[form],True)}</b>. The key signature remains {sigEn}.'),para(f'Estructura: <b>T–ST–T–T–ST–(T + ST)–ST</b>. De {name(N[form][5])} a {name(N[form][6])} hay una <b>segunda aumentada</b>: un tono y un semitono. {name(N[form][6])} es la sensible de {name(d["minor"])}.',f'Pattern: <b>T–ST–T–T–ST–(T + ST)–ST</b>. {name(N[form][5],True)} to {name(N[form][6],True)} is an <b>augmented second</b>: a tone and a semitone. {name(N[form][6],True)} is the leading tone to {name(d["minor"],True)}.')]
  else:ps=[para(f'La <b>menor melódica clásica</b> eleva <b>VI y VII al subir</b>: {name(N["natural"][5])} → {name(N[form][5])}; {name(N["natural"][6])} → {name(N[form][6])}. Ascenso: <b>{seq(N[form])}</b>. Estructura: <b>T–ST–T–T–T–T–ST</b>.',f'<b>Classical melodic minor</b> raises <b>VI and VII ascending</b>: {name(N["natural"][5],True)} → {name(N[form][5],True)}; {name(N["natural"][6],True)} → {name(N[form][6],True)}. Ascent: <b>{seq(N[form],True)}</b>. Pattern: <b>T–ST–T–T–T–T–ST</b>.'),para(f'Al bajar vuelve a la <b>menor natural</b>: {seq(list(reversed(N["natural"])))}. Estructura descendente: <b>T–T–ST–T–T–ST–T</b>. Las alteraciones de precaución en {name(N["natural"][6])} y {name(N["natural"][5])} recuerdan el regreso a las notas de la armadura; no cambian la tonalidad.',f'Descending returns to <b>natural minor</b>: {seq(list(reversed(N["natural"])),True)}. Descending pattern: <b>T–T–ST–T–T–ST–T</b>. Courtesy accidentals on {name(N["natural"][6],True)} and {name(N["natural"][5],True)} remind you of the return to the key-signature pitches; they do not change the key.')]
  model=scale_diagram(b,d,form,stitle);minorModels.append(model);b['pages'].append({'title':stitle,'blocks':ps+[model]})
 chordRows=[];intros=[]
 for i,pitches in enumerate(d['chords']):
  dominant=i%2==1;minor=i==2;ton=m if i>=2 else M;tonE=me if i>=2 else ME
  ct=tr(f'Acorde de dominante V7 de {ton} · ascenso y descenso',f'Dominant seventh chord of {tonE} · ascending and descending') if dominant else tr(f'Tríada perfecta {"menor" if minor else "mayor"} de {name(pitches[0])} · ascenso y descenso',f'{"Minor" if minor else "Major"} triad of {name(pitches[0],True)} · ascending and descending')
  r=row(d,ct,pitches+list(reversed(pitches[:-1])));r['degreeLabels']=['I','III','V','VII' if dominant else 'I','V','III','I'];r['chordIntervals']=[{'to':1,'text':tr('3.ª menor · T + ST','Minor 3rd · T + ST') if minor else tr('3.ª mayor · 2 T','Major 3rd · 2 T')},{'to':2,'text':tr('5.ª justa · 3 T + ST','Perfect 5th · 3 T + ST')},{'to':3,'text':tr('7.ª menor · 5 T','Minor 7th · 5 T') if dominant else tr('8.ª justa · 6 T','Perfect octave · 6 T')}];chordRows.append(r)
  intros.append(tr(f'<b>{"V7 de " if dominant else "Tríada de "}{ton}:</b> {name(pitches[0])} es la fundamental (I), {name(pitches[1])} la tercera {"menor" if minor else "mayor"} (III), {name(pitches[2])} la quinta justa (V) y {name(pitches[3])} {"la séptima menor (VII)" if dominant else "la fundamental a la octava (I)"}. Sube {seq(pitches)} y baja {seq(list(reversed(pitches)))}.',f'<b>{"V7 of " if dominant else "Triad of "}{tonE}:</b> {name(pitches[0],True)} is the root (I), {name(pitches[1],True)} the {"minor" if minor else "major"} third (III), {name(pitches[2],True)} the perfect fifth (V), and {name(pitches[3],True)} {"the minor seventh (VII)" if dominant else "the root at the octave (I)"}. Ascend {seq(pitches,True)} and descend {seq(list(reversed(pitches)),True)}.'))
 chordIntro=para('Un <b>acorde</b> reúne sonidos en una unidad armónica. El <b>arpegio</b> presenta sus notas sucesivamente. Los números romanos bajo las notas indican los componentes del acorde contados desde su fundamental. V7 indica la función de dominante de la tonalidad. Los corchetes comparan cada componente con la fundamental; al descender muestran las mismas distancias.','A <b>chord</b> combines pitches into a harmonic unit. An <b>arpeggio</b> plays them successively. Roman numerals below the notes identify chord members counted from the root. V7 indicates dominant function in the key. Brackets compare each member with the root; descending shows the same distances.')
 for start,ton,tonEn in [(0,M,ME),(2,m,me)]:
  pair=diagram(b,d,chordRows[start:start+2],[180,180],intros=intros[start:start+2])
  page={'title':tr(f'{ton} · Arpegios de la tríada y de la dominante V7',f'{tonEn} · Triad and dominant seventh arpeggios'),'blocks':[pair]}
  if start==0:
   page['blocks'].insert(0,chordIntro)
   b['pages'].insert(2,page)
  else:b['pages'].append(page)
 from module_four_practice import build_practices
 b['practice']=build_practices(d,b,globals())
 qs=questions(d);b['questions']=qs;b['tonalityModel']={'major':pc(d['root']),'minor':pc(d['minor']),'fifths':d['fifths'],'version':1}
 return b,qs

books=[];banks=[]
for d in DATA:
 b,qs=build(d);books.append(b);banks.append(qs)
examId='local-solfeo-m05-c07';exam= {'id':examId,'module':5,'displayModule':4,'number':7,'displayNumber':16,'title':'Examen final · Módulo 4','exam':True,'pages':[],'practice':[],'vectors':{},'questions':[],'nextHref':'/solfeo-preview?class=local-solfeo-m04-c02'}
# Cover every key, then revisit C major, natural/harmonic/melodic minor and both triad qualities.
exam['questions']=[copy.deepcopy(banks[i][i%5]) for i in range(15)]+[copy.deepcopy(banks[0][j]) for j in [5,6,7]]
# Keep the final-exam E-flat minor descent above the low ledger-line range.
exam_descent=list(reversed(DATA[13]['notes']['natural']))
exam['questions'][13]['image_url']=quiz_image(DATA[13],'exam-melodic-descent-upper',exam_descent)
for i,form in [(0,'natural'),(6,'melodic')]:
 d=DATA[i];typ='natural' if form=='natural' else 'melódica';en='natural' if form=='natural' else 'melodic'
 exam['questions'].append({'question_es':f'Escucha el ascenso. ¿Qué forma de {keyname(d,True)} suena?','question_en':f'Listen to the ascent. Which form of {keyname(d,True,True)} is played?','choices':[{'es':'Menor natural','en':'Natural minor'},{'es':'Menor armónica','en':'Harmonic minor'},{'es':'Menor melódica','en':'Melodic minor'},{'es':'Mayor','en':'Major'}],'correct':0 if form=='natural' else 2,'explanation_es':f'Suena la menor {typ}: {seq(d["notes"][form])}.','explanation_en':f'This is {en} minor: {seq(d["notes"][form],True)}.','audio_url':quiz_audio(d,form,d['notes'][form])})
assert len(exam['questions'])==20
exam['independentQuestions']=True
exam['assessmentIntroduction']={'es':'20 preguntas independientes sobre tonalidades, escalas mayores y menores, tríadas y dominantes. Observa o escucha el modelo de cada pregunta cuando lo incluya. Los audios tienen cuatro pulsos de preparación y cada redonda dura cuatro tiempos, a 80 BPM. Puedes repetirlos antes de responder.','en':'20 independent questions on keys, major and minor scales, triads and dominants. Look at or listen to each question’s model when provided. Audio has a four-beat count-in and each whole note lasts four beats at 80 BPM. You can replay before answering.'}
for i,b in enumerate(books):b['nextHref']='/solfeo-preview?class='+(books[i+1]['id'] if i+1<len(books) else examId)
for b in books+[exam]:
 for q in b['questions']:
  if q.get('audio_url'):q['metronome']={'bpm':80}
 p=classic/'book-audit'/f'{b["id"]}.json';back(p);save(p,b)
 kb=copy.deepcopy(b);kb['id']=b['id'].replace('local-solfeo-','local-solfeo-kids-');kb['nextHref']=b['nextHref'].replace('/solfeo-preview','/dashboard/course/solfeo-aplicado').replace('local-solfeo-','local-solfeo-kids-');p=kids/'books'/f'{kb["id"]}.json';back(p);save(p,kb)
for root,isKids in [(classic,False),(kids,True)]:
 p=root/'structure.json';back(p);outline=json.loads(p.read_text());module=next(s for s in outline['sections'] if s['id'].endswith('-m05'));template=copy.deepcopy(module['classes'][0]);new=[]
 for i,b in enumerate(books+[exam]):
  cid=b['id'].replace('local-solfeo-','local-solfeo-kids-') if isKids else b['id'];c=copy.deepcopy(template);c.update(id=cid,section_id=module['id'],title_es=b['title'],title=translations.get(b['title'],'Final exam · Module 4'),order_index=i)
  items=[]
  specs=[('QUIZ','quiz',b['title'])] if b.get('exam') else [('VIDEO','video',b['title'])]+[('EXERCISE',f'exercise-{j+1}',p['title']) for j,p in enumerate(b['practice'])]+[('QUIZ','quiz','Quiz')]
  for j,(kind,suffix,title) in enumerate(specs):
   item=copy.deepcopy(template['items'][0]);item.update(id=cid+'-'+suffix,class_id=cid,item_type=kind,title_es=title,title=translations.get(title,title),order_index=j);items.append(item)
  c['items']=items;new.append(c)
 module['classes']=new;save(p,outline)
 # Remove stale question-based exercise payloads so no previous exercise questions leak into quizzes.
 p=root/'questions.json'
 if p.exists():
  back(p);stored=json.loads(p.read_text())
  for b in books+[exam]:
   cid=b['id'].replace('local-solfeo-','local-solfeo-kids-') if isKids else b['id']
   for k in list(stored):
    if k.startswith(cid+'-'):del stored[k]
  for b in books+[exam]:
   cid=b['id'].replace('local-solfeo-','local-solfeo-kids-') if isKids else b['id']
   stored[cid+'-quiz']=[{'id':cid+f'-quiz-q{i+1}','class_item_id':cid+'-quiz','order_index':i,'question':q['question_en'],'question_es':q['question_es'],'question_type':'audio_choice' if q.get('audio_url') else 'multiple_choice','options':{'metronome':q.get('metronome',{}),'choices':[{'id':str(j),'text':c['en']} for j,c in enumerate(q['choices'])]},'options_es':{'metronome':q.get('metronome',{}),'choices':[{'id':str(j),'text':c['es']} for j,c in enumerate(q['choices'])]},'correct_answer':str(q['correct']),'explanation':q['explanation_en'],'explanation_es':q['explanation_es'],'audio_url':q.get('audio_url'),'image_url':q.get('image_url'),'created_at':None,'updated_at':None} for i,q in enumerate(b['questions'])]
  save(p,stored)
p=classic/'book-audit/manifest.json';back(p);manifest=json.loads(p.read_text());manifest=[x for x in manifest if not x['id'].startswith('local-solfeo-m05-')]+[{k:b[k] for k in ['id','module','number','displayModule','displayNumber','title','nextHref']} for b in books+[exam]];save(p,manifest)
p=kids/'manifest.json';back(p);manifest=json.loads(p.read_text());outline=json.loads((kids/'structure.json').read_text());manifest['classes']=sum(len(s['classes']) for s in outline['sections'])
for b in books+[exam]:
 p2=classic/'book-audit'/f'{b["id"]}.json';manifest.setdefault('sources',{})[str(p2.relative_to(R))]=hashlib.sha256(p2.read_bytes()).hexdigest()
save(p,manifest)
back(R/'lib/solfeo/book-en.json');(R/'lib/solfeo/book-en.json').write_text(json.dumps(translations,ensure_ascii=False,indent=2)+'\n')
save(classic/'module-four-tonalities-audit.json',{'lessons':[{'id':b['id'],'displayNumber':b['displayNumber'],'key':b['tonalityModel'],'pages':len(b['pages']),'exercises':len(b['practice']),'questions':len(b['questions'])} for b in books],'examQuestions':20})
print('Generated 15 tonalities, 90 measured exercises, 120 quiz questions, 20 final exam questions.')
