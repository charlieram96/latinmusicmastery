"""Progressive dotted-note and dotted-rest models, preserving the approved tie page."""
from pathlib import Path
import json,copy,subprocess,math
from fractions import Fraction
from xml.sax.saxutils import escape
R=Path(__file__).resolve().parents[2]
p=R/'local-artifacts/solfeo-course/book-audit/local-solfeo-m04-c02.json'
a=R/'local-artifacts/solfeo-course/archived-lessons/puntillo-progressive-models';a.mkdir(parents=True,exist_ok=True)
backup=a/'previous-book.json'
if not backup.exists():backup.write_text(p.read_text())
b=json.loads(backup.read_text());old=b['pages'];ligature=copy.deepcopy(old[-1])
S=R/'scripts/solfeo/build-module-one-book.py';api={'__file__':str(S)}
exec(compile(S.read_text().split("pages=ns['DATA']['pages'];lessons=[]")[0],str(S),'exec'),api)
tpath=R/'lib/solfeo/book-en.json';translations=json.loads(tpath.read_text())
freq=json.loads(subprocess.check_output(['node','-e',"const n=require('@tonaljs/note');process.stdout.write(JSON.stringify(Object.fromEntries(['C4','D4','E4','F4','G4','A4','C5'].map(p=>[p,n.get(p).freq]))))"],cwd=R))
def tr(es,en):translations[es]=en;return es
def txt(es,en,kind='p'):return {'type':kind,'text':tr(es,en)}
def beats(e):return Fraction(4,e['dur'])*(2-Fraction(1,2**e.get('dots',int(e.get('dot',False)))))
def event(dur,pitch='G4',dots=0,rest=False):return {'dur':dur,**({'rest':True} if rest else {'pitch':pitch}),**({'dots':dots} if dots else {})}
def compile_block(row):
 for bar in row['bars']:assert sum(map(beats,bar))==int(row['meter'].split('/')[0])
 block={'type':'diagram','kind':'score','height':140,'rowHeights':[140],'rows':[row]}
 k=api['vector'](block);v=copy.deepcopy(api['assets'][k]);v['minDisplayWidth']=1000
 ev=[];pulses=[];time=0;idx=0;flat=0;previous=None;ties={z:a for a,z in row.get('ties',[])}
 for bi,bar in enumerate(row['bars']):
  start=time
  for e in bar:
   duration=float(beats(e))*.75
   if not e.get('rest'):
    v['notes'][idx]['beats']=float(beats(e))
    if flat in ties and previous is not None:previous['duration']+=duration
    else:
     previous={'pitch':e['pitch'],'frequency':freq[e['pitch']],'start':time,'duration':duration,'gain':.16,'visualIndex':idx};ev.append(previous)
    idx+=1
   else:previous=None
   time+=duration;flat+=1
  for beat in range(int(row['meter'].split('/')[0])):pulses.append({'start':start+beat*.75,'beat':beat+1,'beatsPerBar':int(row['meter'].split('/')[0]),'beatSeconds':.75,'bar':bi})
 v['audio']={'events':ev,'pulses':pulses,'duration':time,'stops':[time],'bpm':80}
 block['vector']=k;b['vectors'][k]=v;return block
names={2:('Blanca','Half note'),4:('Negra','Quarter note'),8:('Corchea','Eighth note')}
restnames={2:('Silencio de blanca','Half rest'),4:('Silencio de negra','Quarter rest'),8:('Silencio de corchea','Eighth rest')}
values={Fraction(2):'2',Fraction(1):'1',Fraction(1,2):'½',Fraction(1,4):'¼',Fraction(1,8):'⅛',Fraction(3):'3',Fraction(3,2):'1½',Fraction(3,4):'¾',Fraction(7,2):'3½',Fraction(7,4):'1¾',Fraction(7,8):'⅞'}
def value(n):return values[n]
def row(title,dur,bars,ties=[]):return {'title':title,'meter':{2:'4/4',4:'3/4',8:'2/4'}[dur],'bars':bars,'barStyles':{'1':'final'},'space':8,'topOffset':64,'notePadding':20,'ties':ties}
def tail(dur,dots):return [event(dur*2**dots,'C4')]+([event(4,'C4')] if dur in (4,8) else [])
def info(dur,dots,rest):
 es,en=(restnames if rest else names)[dur];kind='con puntillo' if dots==1 else 'con doble puntillo'
 title=tr(f'{es} {kind}',f'{en}, '+('dotted' if dots==1 else 'double-dotted'))
 count=3 if dots==1 else 4;unit=dur*2**dots
 first=[event(dur,dots=dots,rest=rest)]+tail(dur,dots)
 equivalents=[unit]*3 if dots==1 else [dur*2]*3+[dur*4]
 second=[event(d,rest=rest) for d in equivalents]+tail(dur,dots)
 # The right-hand tied notes are an exact equivalent, never separate attacks.
 ties=[] if rest else [[len(first)+i,len(first)+i+1] for i in range(count-1)]
 r=row(title,dur,[first,second],ties);r.pop('title')
 block=compile_block(r);v=copy.deepcopy(b['vectors'][block['vector']]);block['vector']+='-explanation';b['vectors'][block['vector']]=v
 pad=105 if dots==1 else 145;h=v['height']+pad+55
 x=132;y=60 if rest else 68
 labels=[(105,tr(f'{es}: {value(Fraction(4,dur))}',f'{en}: {value(Fraction(4,dur))}'),x+4,y)]
 labels.append((300,tr(f'Primer punto: +{value(Fraction(2,dur))}',f'First dot: +{value(Fraction(2,dur))}'),x+14.4,y-4))
 if dots==2:labels.append((490,tr(f'Segundo punto: +{value(Fraction(1,dur))}',f'Second dot: +{value(Fraction(1,dur))}'),x+20.4,y-4))
 if dots==2:labels=[(lx,label,tx,ty) for lx,(_,label,tx,ty) in zip((85,185,280),labels)]
 svg=f'<g transform="translate(0 {pad})">{v["svg"]}</g>'
 for lx,label,tx,ty in labels:
  ty+=pad
  tipy=ty-5;length=math.hypot(tx-lx,tipy-52);ux=(tx-lx)/length;uy=(tipy-52)/length
  ax=tx-7*ux;ay=tipy-7*uy
  arrow=f'M{lx} 52 L{tx} {tipy} M{ax-3*uy} {ay+3*ux} L{tx} {tipy} L{ax+3*uy} {ay-3*ux}'
  svg+=f'<text x="{lx}" y="42" text-anchor="middle" fill="#252723" font-family="Arial" font-size="10">{escape(label)}</text><path d="{arrow}" fill="none" stroke="#e77b13" stroke-width="1.2"/>'
 if dots==1:
  # Obtain the engraver's positions for rests too, without changing the score/audio.
  guide=copy.deepcopy(r)
  for bar in guide['bars']:
   for e in bar:
    if e.pop('rest',False):e['pitch']='G4'
  geometry={'type':'diagram','kind':'score','height':140,'rowHeights':[140],'rows':[guide]}
  points=api['assets'][api['vector'](geometry)]['notes'][len(first):len(first)+3]
  x1,x2,x3=[n['x'] for n in points];mid=(x1+x2)/2
  # Use the same engraved Bravura symbols as the staff, rather than font-dependent text notes.
  symbols=api['SVGCanvas'](h);saved=api['ns']['c'];api['ns']['c']=symbols
  try:
   if rest:api['ns']['glyph']({2:0xe4e4,4:0xe4e5,8:0xe4e6}[dur],mid-3,h-80,24)
   else:api['ns']['note']('E4',mid-3,h-88,'G',dur,6,acc=False)
  finally:api['ns']['c']=saved
  symbol_svg=''.join(symbols.elements).replace(symbols.color(api['ns']['INK']),'#e77b13')
  total_label=tr(f'Total: {value(Fraction(6,dur))} tiempos',f'Total: {value(Fraction(6,dur))} beats')
  svg+=f'<g data-dotted-equivalence="true" fill="#e77b13" font-family="Arial" font-size="12" text-anchor="middle"><text x="{mid-10}" y="86">=</text>{symbol_svg}<path d="M{x1} 133 L{mid} 96 L{x2} 133" fill="none" stroke="#e77b13" stroke-width="1.2"/><text x="{x3-10}" y="86">=</text><circle cx="{x3}" cy="82" r="2"/><path d="M{x3} 133 L{x3} 96 M{x3-3} 102 L{x3} 96 L{x3+3} 102" fill="none" stroke="#e77b13" stroke-width="1.2"/><text x="{(x1+x3)/2}" y="55" font-size="9" font-weight="700">{escape(total_label)}</text></g>'
 if dots==2:
  guide=copy.deepcopy(r)
  for bar in guide['bars']:
   for e in bar:
    if e.pop('rest',False):e['pitch']='G4'
  geometry={'type':'diagram','kind':'score','height':140,'rowHeights':[140],'rows':[guide]}
  points=api['assets'][api['vector'](geometry)]['notes'][len(first):len(first)+4]
  x1,x2,x3,x4=[n['x'] for n in points];mid=(x1+x2)/2
  svg+='<g data-double-dotted-equivalence="true" fill="#e77b13" font-family="Arial" text-anchor="middle">'
  # Keep each annotation centered on its engraved figure; wrap labels instead of shifting arrows.
  c1=mid;c2=x3;c3=x4
  for index,(cx,d,caption) in enumerate([(c1,dur,tr('Original','Original')),(c2,dur*2,tr('Primer puntillo','First dot')),(c3,dur*4,tr('Segundo puntillo','Second dot'))]):
   svg+=f'<text x="{cx-10}" y="97" font-size="12">=</text>'
   if index:
    svg+=f'<circle cx="{cx}" cy="93" r="2.2"/>'
   else:
    symbols=api['SVGCanvas'](h);saved=api['ns']['c'];api['ns']['c']=symbols
    try:
     if rest:api['ns']['glyph']({2:0xe4e4,4:0xe4e5,8:0xe4e6}[d],cx-3,h-91,24)
     else:api['ns']['note']('E4',cx-3,h-99,'G',d,6,acc=False)
    finally:api['ns']['c']=saved
    svg+=''.join(symbols.elements).replace(symbols.color(api['ns']['INK']),'#e77b13')
   amount=Fraction(4,d)
   duration=tr(f'= {value(amount)} '+('de tiempo' if amount<1 else 'tiempo' if amount==1 else 'tiempos'),f'= {value(amount)} '+('beat' if amount==1 else 'beats'))
   words=caption.split(' ')
   svg+=f'<text x="{cx}" y="111" font-size="7">{escape(words[0])}</text>'
   if len(words)>1:svg+=f'<text x="{cx}" y="120" font-size="7">{escape(" ".join(words[1:]))}</text>'
   svg+=f'<text x="{cx}" y="131" font-size="7">= {value(amount)}</text>' 
  svg+=f'<path d="M{x1} 173 L{c1} 141 L{x2} 173 M{x3} 173 L{c2} 141 M{c2-3} 147 L{c2} 141 L{c2+3} 147 M{x4} 173 L{c3} 141 M{c3-3} 147 L{c3} 141 L{c3+3} 147" fill="none" stroke="#e77b13" stroke-width="1.2"/></g>'

 total=sum([Fraction(4,dur),Fraction(2,dur)]+([Fraction(1,dur)] if dots==2 else []))
 eq=' + '.join(value(vv) for vv in [Fraction(4,dur),Fraction(2,dur)]+([Fraction(1,dur)] if dots==2 else []))+' = '+value(total)
 unites={4:'negras',8:'corcheas',16:'semicorcheas',32:'fusas'}[unit];uniten={4:'quarter notes',8:'eighth notes',16:'sixteenth notes',32:'thirty-second notes'}[unit]
 label=tr(f'{eq} tiempos = {count} '+('silencios de '+unites.removesuffix('s') if rest else unites+' ligadas'),f'{eq} beats = {count} '+(uniten.replace('notes','rests') if rest else 'tied '+uniten))
 if dots==2:
  large={4:'negras',8:'corcheas',16:'semicorcheas'}[dur*2];small={8:'corchea',16:'semicorchea',32:'fusa'}[unit]
  large_en={4:'quarter',8:'eighth',16:'sixteenth'}[dur*2];small_en={8:'eighth',16:'sixteenth',32:'thirty-second'}[unit]
  label=tr(f'{eq} tiempos = '+(f'3 silencios de {large[:-1]} + 1 de {small}' if rest else f'3 {large} + 1 {small}, ligadas'),f'{eq} beats = 3 {large_en} '+('rests' if rest else 'notes')+f' + 1 {small_en} '+('rest' if rest else 'note, tied'))
 svg+=f'<text x="298" y="{h-32}" text-anchor="middle" font-family="Arial" font-size="12" font-weight="700" fill="#e77b13">{escape(label)}</text>'
 notice=tr('Compara el primer valor de la izquierda con el grupo equivalente de la derecha.','Compare the first value on the left with the equivalent group on the right.')
 svg+=f'<text x="298" y="{h-12}" text-anchor="middle" font-family="Arial" font-size="9" fill="#252723">{escape(notice)}</text>'
 v['svg']=svg;v['height']=h
 for n in v['notes']:n['y']+=pad
 block['height']=h-24
 v['svg']+=f'<text x="298" y="16" text-anchor="middle" font-family="Arial" font-size="13" font-weight="700" fill="#e77b13">{escape(title)}</text>'
 return [block]
def reading(dur,dots,rest=False,mixed=False):
 es,en=names[dur];meter={2:'4/4',4:'3/4',8:'2/4'}[dur]
 title=tr(f'{meter} · {es.lower()} '+('con doble puntillo' if dots==2 else 'con puntillo')+(' y silencios' if rest else ''),f'{meter} · '+('Double-dotted ' if dots==2 else 'Dotted ')+en.lower()+(' and rests' if rest else ''))
 bars=[]
 for i in range(2):
  # A dotted rest is followed by a sounded complement, never an adjacent
  # rest that could be consolidated into a simpler value in these readings.
  bar=[event(dur,'G4' if i==0 else 'E4',dots,rest and (i==0 or not mixed)),event(dur*2**dots,'A4' if i==0 else 'C4')]
  if dur in (4,8):bar.append(event(4,'C4',rest=rest and i==0))
  bars.append(bar)
 return compile_block(row(title,dur,bars))
def readings(dots,rest=False,mixed=False):
 es=('Lectura mixta: notas y silencios' if mixed else 'Lectura con silencios' if rest else 'Lectura con notas')+(' · doble puntillo' if dots==2 else ' · puntillo simple')
 en=('Mixed reading: notes and rests' if mixed else 'Reading with rests' if rest else 'Reading with notes')+(' · double dot' if dots==2 else ' · single dot')
 return {'title':tr(es,en),'blocks':[txt('Cuenta cada compás completo: 4, 3 o 2 tiempos de negra. Mantén el sonido durante toda la figura con puntillo y guarda silencio durante todo el valor del silencio.','Count each complete bar: 4, 3 or 2 quarter-note beats. Sustain dotted notes for their full duration and remain silent for the full value of each rest.')]+[reading(d,dots,rest,mixed) for d in (2,4,8)]}
baseintro=old[0]['blocks'][:3]
simple={'title':b['title'],'blocks':baseintro+[txt('La negra es la unidad de pulso en estos ejemplos. A la derecha se muestra la equivalencia del valor con puntillo: las notas se ligan para mantener un solo sonido; los silencios conservan la misma duración total. Las figuras adicionales completan el compás.','The quarter note is the beat unit in these examples. The right side shows the dotted value’s equivalent: notes are tied to sustain one sound; rests preserve the same total duration. Additional figures complete the bar.')]+[x for rest in (False,True) for d in (2,4,8) for x in info(d,1,rest)]}
double={'title':tr('El doble puntillo: notas, silencios y equivalencias','The double dot: notes, rests and equivalents'),'blocks':[txt('El primer punto añade la mitad del valor original; el segundo añade la mitad del primer punto. Suma la figura y ambos puntos. En los silencios se suma el mismo tiempo, sin producir sonido.','The first dot adds half the original value; the second adds half the first dot’s value. Add the figure and both dots. Rests add the same time without producing sound.')]+[x for rest in (False,True) for d in (2,4,8) for x in info(d,2,rest)]}

def tie_example(title,en,meter,bars,ties):
 r={'title':tr(title,en),'meter':meter,'bars':bars,'ties':ties,'barStyles':{str(len(bars)-1):'final'},'space':8,'topOffset':64,'notePadding':20}
 flat=[e for bar in bars for e in bar]
 for a,z in ties:
  assert z==a+1 and flat[a].get('pitch')==flat[z].get('pitch') and not flat[a].get('rest')
 return compile_block(r)

def tie_visual():
 # Preserve the original two-bar example, adding a diagram anchored to its noteheads.
 original=copy.deepcopy(ligature['blocks'][-1]['rows'][0]);original.pop('title',None)
 block=compile_block(original);v=copy.deepcopy(b['vectors'][block['vector']])
 block['vector']+='-tie-equivalence';b['vectors'][block['vector']]=v
 pad=155;h=v['height']+pad+45
 x1,x2=[v['notes'][i]['x'] for i in (1,2)]
 svg=f'<g transform="translate(0 {pad})">{v["svg"]}</g>'
 symbols=api['SVGCanvas'](h);saved=api['ns']['c'];api['ns']['c']=symbols
 try:
  for x,d in [(175,4),(285,8),(420,4)]:api['ns']['note']('E4',x,h-62,'G',d,7,acc=False)
 finally:api['ns']['c']=saved
 svg+=''.join(symbols.elements).replace(symbols.color(api['ns']['INK']),'#e77b13')
 svg+='<circle cx="438" cy="54" r="2" fill="#e77b13"/>'
 def label(x,y,es,en,size=10):
  return f'<text x="{x}" y="{y}" text-anchor="middle" font-family="Arial" font-size="{size}" fill="#e77b13">{escape(tr(es,en))}</text>'
 svg+=label(298,16,'Sumamos las duraciones; no repetimos el ataque','Add the durations; do not attack again',12)
 svg+=label(231,57,'+','+',16)+label(350,57,'=','=',16)
 for x,es,en in [(178,'1 tiempo','1 beat'),(288,'½ tiempo','½ beat'),(425,'1½ tiempos','1½ beats')]:svg+=label(x,85,es,en)
 svg+=label(298,108,'Figuras separadas para explicar el valor; abajo, un solo sonido ligado.','Separate symbols explain the value; below, one continuous tied sound.',9)
 for x,es,en in [(x1,'Ataca una vez','Attack once'),(x2,'Continúa sin atacar','Continue without attacking')]:
  svg+=label(x,133,es,en,9)
  svg+=f'<path d="M{x} 141 V{pad+29} m-3 -6 l3 6 l3 -6" fill="none" stroke="#e77b13" stroke-width="1.2"/>'
 svg+=label(298,h-12,'La barra de compás no interrumpe el sonido: 1 + ½ = 1½ tiempos.','The barline does not interrupt the sound: 1 + ½ = 1½ beats.',10)
 v['svg']=svg;v['height']=h
 for n in v['notes']:n['y']+=pad
 block['height']=h-24
 return block

# Keep all approved prose and the original example, now visually annotated.
ligature['blocks']=ligature['blocks'][:-1]+[
 txt('La ligadura puede unir notas <b>dentro del mismo compás</b> o prolongar el sonido <b>al compás siguiente</b>, incluso a través de varios compases. Las notas ligadas conservan la misma altura y octava. La barra divisoria organiza los tiempos, pero no interrumpe el sonido.','A tie can join notes <b>within one bar</b> or sustain a sound <b>into the next bar</b>, even across several bars. Tied notes have the same pitch and octave. The barline organizes beats but does not interrupt the sound.'),
 txt('Toca o canta solamente el comienzo de la primera nota; continúa sosteniendo al llegar a la siguiente. El metrónomo sigue marcando cada tiempo. Las figuras de la suma se muestran separadas para explicar sus valores: <b>no representan ataques separados</b>.','Play or sing only the beginning of the first note; keep sustaining when you reach the next. The metronome continues marking every beat. The symbols in the sum are separated to explain their values: <b>they do not represent separate attacks</b>.'),
 tie_visual(),
 txt('La ligadura de prolongación une notas, no silencios. Dentro del compás ayuda a mostrar la continuidad entre tiempos. Cuando una sola figura o un puntillo expresa el ritmo con mayor claridad, se prefiere esa escritura; aquí también mostramos equivalencias con fines didácticos.','A tie joins notes, not rests. Within a bar it helps show continuity across beats. When one note value or a dot expresses the rhythm more clearly, that notation is preferred; here we also show equivalents for teaching purposes.')]
within={'title':tr('Ligaduras dentro del mismo compás','Ties within the same bar'),'blocks':[
 txt('Cada ejemplo tiene dos compases completos. Mantén un solo sonido en cada pareja ligada. Las demás notas sí tienen su propio ataque. La negra vale un tiempo en estos tres compases.','Each example has two complete bars. Sustain one sound for each tied pair. Other notes have their own attacks. The quarter note is one beat in all three meters.'),
 tie_example('4/4 · Blanca + negra = 3 tiempos','4/4 · Half + quarter = 3 beats','4/4',[[event(2),event(4),event(4,'C4')],[event(2,'E4'),event(4,'E4'),event(4,'C4')]],[[0,1],[3,4]]),
 tie_example('3/4 · Negra + corchea = 1½ tiempos','3/4 · Quarter + eighth = 1½ beats','3/4',[[event(4),event(8),event(8,'A4'),event(4,'C4')],[event(4,'E4'),event(8,'E4'),event(8,'D4'),event(4,'C4')]],[[0,1],[4,5]]),
 tie_example('2/4 · Corchea + corchea = 1 tiempo sostenido entre pulsos','2/4 · Eighth + eighth = 1 beat sustained across beats','2/4',[[event(8,'C4'),event(8),event(8),event(8,'C4')],[event(8,'D4'),event(8,'E4'),event(8,'E4'),event(8,'C4')]],[[1,2],[5,6]]),
 txt('En el ejemplo de 2/4, la ligadura comienza en la segunda mitad del primer tiempo y continúa en el segundo tiempo. Se conservan visibles ambos pulsos: no vuelvas a atacar al comenzar el segundo.','In the 2/4 example the tie begins halfway through beat one and continues into beat two. Both beats remain visible: do not attack again at the start of beat two.') ]}
across={'title':tr('Ligaduras de un compás al siguiente','Ties from one bar to the next'),'blocks':[
 txt('La nota que abre el segundo compás continúa la anterior. Sigue contando con el metrónomo, sin cortar el sonido ni repetir el ataque en la barra. Suma únicamente las figuras que une la ligadura.','The note opening the second bar continues the previous note. Keep counting with the metronome without cutting off or attacking again at the barline. Add only the values joined by the tie.'),
 tie_example('4/4 · Blanca + blanca = 4 tiempos continuos','4/4 · Half + half = 4 continuous beats','4/4',[[event(2,'C4'),event(2)],[event(2),event(2,'C4')]],[[1,2]]),
 tie_example('3/4 · Negra + blanca = 3 tiempos continuos','3/4 · Quarter + half = 3 continuous beats','3/4',[[event(2,'C4'),event(4)],[event(2),event(4,'C4')]],[[1,2]]),
 tie_example('2/4 · Corchea + negra = 1½ tiempos continuos','2/4 · Eighth + quarter = 1½ continuous beats','2/4',[[event(4,'C4'),event(8,'D4'),event(8,'E4')],[event(4,'E4'),event(4,'C4')]],[[2,3]]),
 tie_example('2/4 · Blanca + blanca = 4 tiempos, dos compases completos','2/4 · Half + half = 4 beats, two complete bars','2/4',[[event(2,'C4')],[event(2,'C4')]],[[0,1]]),
 txt('Recuerda: varias figuras escritas pueden representar un solo sonido. La ligadura suma sus duraciones; el cambio de compás no añade otro ataque.','Remember: several written notes can represent one sound. A tie adds their durations; a new bar does not add another attack.') ]}
tip_es='<details><summary>Consejo: cómo sentir la duración del puntillo</summary><div style="padding:12px 4px"><p>Mientras sostienes una nota con puntillo o doble puntillo, mantén internamente el pulso y, cuando lo necesites, su subdivisión. Ese conteo interior te ayuda a sumar el valor de la figura y lo que añade cada puntillo, <b>sin cortar el sonido ni volver a atacar la nota</b>.</p><p>Por ejemplo, en <b>4/4</b>, una blanca con puntillo dura <b>tres tiempos</b>: dos de la blanca y uno del puntillo. Mientras cantas un solo sonido continuo, siente por dentro esos tres pulsos.</p><p>La blanca con <b>doble puntillo</b> dura <b>tres tiempos y medio</b>. Puedes sentir cada tiempo dividido en dos corcheas: sostienes el sonido durante <b>siete subdivisiones</b>, y la última corchea completa el cuarto tiempo.</p><p><b>Cuenta por dentro; mantén el sonido continuo por fuera.</b></p></div></details>'
tip_en='<details><summary>Tip: feeling the duration of dotted notes</summary><div style="padding:12px 4px"><p>While sustaining a dotted or double-dotted note, keep the beat internally and, when needed, its subdivision. This inner count helps you add the original value and each dot, <b>without interrupting the sound or attacking the note again</b>.</p><p>For example, in <b>4/4</b>, a dotted half note lasts <b>three beats</b>: two for the half note and one for the dot. While singing one continuous sound, feel those three beats internally.</p><p>A <b>double-dotted half note</b> lasts <b>three and a half beats</b>. Feel each beat divided into two eighth notes: sustain the sound for <b>seven subdivisions</b>, and the last eighth note completes beat four.</p><p><b>Count internally; keep the sound continuous.</b></p></div></details>'
for section in (simple,double):
 index=next(i for i,block in enumerate(section['blocks']) if block['type']=='diagram')
 section['blocks'].insert(index,txt(tip_es,tip_en,'disclosure'))
b['pages']=[simple,readings(1),readings(1,True),readings(1,True,True),double,readings(2),readings(2,True),ligature,within,across]
for folder,sub,prefix in [('solfeo-course','book-audit','local-solfeo-'),('solfeo-infantil-course','books','local-solfeo-kids-')]:
 target=R/'local-artifacts'/folder/sub/(prefix+'m04-c02.json');current=json.loads(target.read_text());current['pages']=b['pages'];current['vectors']=b['vectors'];target.write_text(json.dumps(current,ensure_ascii=False,separators=(',',':'))+'\n')
tpath.write_text(json.dumps(translations,ensure_ascii=False,separators=(',',':'))+'\n')
print('Six single-dot and six double-dot models; five graded reading pages; tie page preserved.')
