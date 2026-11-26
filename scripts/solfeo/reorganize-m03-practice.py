"""Preserve source content while moving accidental practice into lesson 3.2."""
from pathlib import Path
import json,copy
R=Path.cwd()
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
backup='local-artifacts/solfeo-course/backups/m03-routines-20261122/'
old1=read(backup+'c01.json');old2=read(backup+'c02.json')
moved=copy.deepcopy(old1['practice'][3]);moved['blocks'].append({'type':'diagram','kind':'score','vector':'m03-c01-pair-2','text':'Semitono diatónico: Mi–Fa.'})
titles=[('sharps-a','Arma escalas: Do, Sol, Re y La mayores','Build scales: C, G, D and A major'),('sharps-b','Arma escalas: Mi, Si, Fa♯ y Do♯ mayores','Build scales: E, B, F♯ and C♯ major'),('flats-a','Arma escalas: Do, Fa, Si♭ y Mi♭ mayores','Build scales: C, F, B♭ and E♭ major'),('flats-b','Arma escalas: La♭, Re♭, Sol♭ y Do♭ mayores','Build scales: A♭, D♭, G♭ and C♭ major'),('accidentals','Sostenido, bemol y becuadro en acción','Sharps, flats and naturals in action'),('doubles','Dobles alteraciones: escucha y reconstruye','Double accidentals: listen and reconstruct'),('enharmonic','Enarmonías: distinta escritura, mismo sonido','Enharmonics: different spelling, same sound')]
practices=[{'title':es,'blocks':[{'type':'key-routines','kind':kind}]} for kind,es,en in titles]
practices.insert(4,moved)
for kind in ['classic','kids']:
 root='local-artifacts/solfeo-course/book-audit/' if kind=='classic' else 'local-artifacts/solfeo-infantil-course/books/'
 prefix='local-solfeo-' if kind=='classic' else 'local-solfeo-kids-'
 a=root+prefix+'m03-c01.json';b=root+prefix+'m03-c02.json';one=read(a);two=read(b)
 one['practice']=[p for p in one['practice'] if p['title']!=moved['title']]
 two['pages']=[p for p in two['pages'] if p.get('sourceLesson')!=36]
 two['practice']=practices;two['practicePerTab']=True
 for block in moved['blocks']:
  if 'vector' in block:two['vectors'][block['vector']]=old1['vectors'][block['vector']]
 write(a,one);write(b,two)
tr=read('lib/solfeo/book-en.json')
for _,es,en in titles:tr[es]=en
tr['Semitono diatónico: Mi–Fa.']='Diatonic semitone: E–F.'
for i in [1,2]:tr[f'Lectura integrada de alteraciones · {i}']=f'Integrated accidental reading · {i}'
write('lib/solfeo/book-en.json',tr)
print('3.1: 3 exercises; 3.2: 8 exercises. Readings 9–10 remain archived.')
