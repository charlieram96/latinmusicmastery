"""5.6: editable tuplet comparisons, synchronized readings and practice; local only."""
from pathlib import Path
from fractions import Fraction as F
from xml.sax.saxutils import escape
import copy,json,subprocess,math,wave,struct,sys
R=Path(__file__).resolve().parents[2];sys.path.insert(0,str(R/'scripts/solfeo'))
from metric_beaming import duration,group_row
S=R/'scripts/solfeo/build-module-one-book.py';api={'__file__':str(S)}
exec(compile(S.read_text().split("pages=ns['DATA']['pages'];lessons=[]")[0],str(S),'exec'),api)
TP=R/'lib/solfeo/book-en.json';tr=json.loads(TP.read_text())
def t(es,en):tr[es]=en;return es
def p(es,en):return {'type':'p','text':t(es,en)}
def h(es,en):return {'type':'h','text':t(es,en)}
NAMES={2:('Dosillo','Duplet'),3:('Tresillo','Triplet'),4:('Cuatrosillo','Quadruplet'),5:('Quintillo','Quintuplet'),6:('Seisillo','Sextuplet'),7:('Septillo','Septuplet'),8:('Octosillo','Octuplet'),9:('Novesillo','Nonuplet')}
RATIOS={2:3,3:2,4:3,5:4,6:4,7:4,8:6,9:8}
FIG={4:('negras','quarter notes'),8:('corcheas','eighth notes'),16:('semicorcheas','sixteenth notes')}
freq=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(Object.fromEntries(['C4','D4','E4','F4','G4','A4','B4','D5'].map(n=>[n,require('@tonaljs/note').get(n).freq]))))"],cwd=R))
assets={};models=[];comparison_models={}
def note(d,pitch='G4',dot=False):return {'pitch':pitch,'dur':d,**({'dot':True} if dot else {})}
def group(n,d):return [dict(note(d),tuplet=[n,RATIOS[n]]) for _ in range(n)]
def fill(amount,pitch='G4'):
 out=[]
 if amount==F(3,2):return [note(4,pitch,True)]
 for d in [1,2,4,8,16]:
  while amount>=F(4,d):out.append(note(d,pitch));amount-=F(4,d)
 assert amount==0
 return out

def score(title,en,meter,bars,compare=None,reading=False):
 bars=copy.deepcopy(bars);num,den=map(int,meter.split('/'));capacity=F(num*4,den);compound=meter=='6/8';beat=F(3,2) if compound else F(1);beats=2 if compound else num
 for bar in bars:assert sum(map(duration,bar))==capacity,(title,bar)
 rows=[];allgroups=[];globalidx=0
 paired=isinstance(compare,dict)
 per_row=3 if reading and len(bars)==6 else 2 if paired or not compare else 1
 for ri in range(0,len(bars),per_row):
  chunk=bars[ri:ri+per_row];groups=[];idx=0
  for bar in chunk:
   j=0
   while j<len(bar):
    e=bar[j]
    if 'tuplet' in e:
     n,m=e['tuplet'];inds=list(range(idx+j,idx+j+n));assert all(x.get('tuplet')==[n,m] for x in bar[j:j+n]);groups.append({'indices':inds,'ratio':[n,m]});j+=n
    else:j+=1
   idx+=len(bar)
  row={'title':title if ri==0 else '', 'meter':meter,'bars':chunk,'space':8,'topOffset':80 if reading and len(bars)==2 else 72 if reading else 92,'proportionalBars':True,'tupletGroups':groups,'beams':[g['indices'] for g in groups if chunk and [x for b in chunk for x in b][g['indices'][0]]['dur']>=8], 'barStyles':{str(len(chunk)-1):'final'} if ri+per_row>=len(bars) else {}}
  if paired:
   row.update(proportionalBars=False,noteOffsets=compare['offsets'][ri:ri+2],title=t('Valor regular · arriba','Regular values · above') if ri==0 else t('Valor irregular · abajo','Tuplet values · below'))
   row['barStyles']={'1':'final'}
  # Split beams at rests; the numbered arc still spans the whole group.
  flat=[e for bar in chunk for e in bar];runs=[]
  for beam in row['beams']:
   run=[]
   for index in beam:
    if flat[index].get('rest'):
     if len(run)>1:runs.append(run)
     run=[]
    else:run.append(index)
   if len(run)>1:runs.append(run)
  row['beams']=runs
  group_row(row)
  if paired:
   row['topOffset']=64 if ri==0 else 80
   boundaries=[];base=0;beams=[]
   for local,bar in enumerate(chunk):
    count=compare['counts'][local][0 if ri==0 else 1]
    # Keep the equivalent group distinct from the unchanged filler.
    if bar[0]['dur']>=8:beams.append(list(range(base,base+count)))
    for beam in row['beams']:
     tail=[i for i in beam if base+count<=i<base+len(bar)]
     if len(tail)>1:beams.append(tail)
    base+=len(bar)
   row['beams']=beams
  if ri and not paired:row.pop('meter')
  rows.append(row)
  allgroups.extend([{**g,'indices':[x+globalidx for x in g['indices']]} for g in groups]);globalidx+=idx
 rh=156 if paired else 112 if reading else 185
 d={'type':'diagram','kind':'score','height':len(rows)*rh,'rowHeights':[rh]*len(rows),'rows':rows,'captureRestEvents':True}
 # Engrave with shared music glyphs; use an arc and the group number only.
 clean=copy.deepcopy(d)
 for row in clean['rows']:
  row.pop('tupletGroups')
  for bar in row['bars']:
   for e in bar:e.pop('tuplet',None)
 key=api['vector'](clean);v=copy.deepcopy(api['assets'][key]);v['minDisplayWidth']=1150;v['authoredBarlines']=True;v['compactReading']=reading
 if reading:v['height']=max(n['y'] for n in v['notes'])+28
 for gi,g in enumerate(allgroups):
  pts=[v['notes'][i] for i in g['indices']];a=pts[0]['x']-4;b=pts[-1]['x']+4
  # Rests sit above these noteheads; do not let them lift the arc into the title.
  pitched=[pt for pt in pts if not pt.get('rest')]
  y=min(pt['y'] for pt in (pitched or pts))-(24 if paired else 43);mid=(a+b)/2;n,m=g['ratio']

  v['svg']+=f'<path data-tuplet-arc="true" d="M{a} {y+7} Q{a+(b-a)*.2} {y-3} {mid-7} {y-3} M{mid+7} {y-3} Q{b-(b-a)*.2} {y-3} {b} {y+7}" fill="none" stroke="currentColor" stroke-width=".8"/><text data-tuplet-number="{n}" x="{mid}" y="{y}" text-anchor="middle" font-size="9" fill="currentColor">{n}</text>'
 if compare and not paired:
  m,n=compare;left=v['notes'][:m];offset=len(bars[0]);right=v['notes'][offset:offset+n];lastoffset=len(bars[0])+len(bars[1]);last=v['notes'][lastoffset:lastoffset+m]
  for pts,label,enlabel in [(left,'Valor regular','Regular value'),(right,'Valor irregular','Tuplet value'),(last,'Vuelve el valor regular','Return to regular values')]:
   a=pts[0]['x']-5;b=pts[-1]['x']+5;y=max(pt['y'] for pt in pts)+43;mid=(a+b)/2
   v['svg']+=f'<path d="M{a} {y-5} V{y} H{b} V{y-5}" fill="none" stroke="#f58215"/><text x="{mid}" y="{y+14}" text-anchor="middle" font-size="8" fill="#f58215">{t(label,enlabel)}</text>'
 if paired:
  d['comparisonLayout']='regular-above-irregular'
  upper_count=sum(len(b) for b in bars[:2]);up=0;down=upper_count
  v['staffAudioControls']=[{'first':0,'last':upper_count-1,'y':4,'kind':'regular'},{'first':upper_count,'last':len(v['notes'])-1,'y':rh+4,'kind':'irregular'}]
  for bi,(m,n) in enumerate(compare['counts']):
   upper=v['notes'][up:up+m];lower=v['notes'][down:down+n]
   # Bound each annotation by its own first and last note, never by filler.
   left=upper[0]['x']-5
   end=upper[-1]['x']+5
   center=(left+end)/2;target=(lower[0]['x']+lower[-1]['x'])/2;uy=upper[0]['y']+24;ly=lower[0]['y']-58;turn=(uy+ly)/2
   label=t('Misma duración','Same duration')
   v['svg']+=f'<g data-equivalence-column="{bi}"><path d="M{left} {uy-5} V{uy} H{end} V{uy-5} M{center} {uy} V{turn} H{target} V{ly} m-4 -6 l4 6 4 -6" fill="none" stroke="#f58215" stroke-width="1"/><text x="{center+7}" y="{(uy+ly)/2}" font-size="8" fill="#f58215">{label}</text></g>'
   up+=len(bars[bi]);down+=len(bars[bi+2])
  # Join the two aligned staves to make their comparison explicit.
  x=api['ns']['M'];y1=v['notes'][0]['y']-24;y2=v['notes'][upper_count]['y']+8
  v['svg']+=f'<path data-comparison-brace="true" d="M{x-4} {y1} H{x-9} V{y2} H{x-4}" fill="none" stroke="currentColor" stroke-width="1"/>'
 events=[];elapsed=F(0);vi=0;seconds=1/float(beat)
 for bi,bar in enumerate(bars):
  if paired and bi==2:elapsed=F(0)
  for e in bar:
   sounding=e["pitch"]
   dur=duration(e);events.append({'pitch':sounding,'frequency':freq[sounding],'start':float(elapsed)*seconds,'duration':float(dur)*seconds,'gain':0 if e.get('rest') else ((.12 * 10 ** (3 / 20) if bi>=2 else .12) if paired else .17),'visualIndex':vi});elapsed+=dur;vi+=1
 total=float(elapsed)*seconds
 v['audio']={'bpm':60,'duration':total,'stops':[total],'events':events,'pulses':[{'start':i*1.0,'beat':i%beats+1,'beatsPerBar':beats,'beatSeconds':1.0,'bar':i//beats} for i in range(beats*(2 if paired else len(bars)))]}
 # Unique semantic identity, including ratio and pitch data.
 import hashlib
 key='tuplet-'+hashlib.sha256(json.dumps(d,sort_keys=True).encode()).hexdigest()[:16];assets[key]=v;d['vector']=key;models.append(d);return d

def regular_tail(cap,amount,variant=0):
 # Finish the current pulse before using longer figures; keep every measure complete.
 remaining=cap-amount;out=[]
 # Complete a partial quarter beat before adding longer, regular values.
 partial=amount%1
 if partial and remaining:
  step=min(1-partial,remaining)
  out.extend(fill(step));remaining-=step
 if remaining>=2:
  out.append(note(2));remaining-=2
 if remaining>1 and variant%2:
  out.extend([note(8),note(8)]);remaining-=1
 out.extend(fill(remaining))
 assert sum(map(duration,out))==cap-amount
 return copy.deepcopy(out)

def comparison(n,den,meter):
 m=RATIOS[n];cap=F(int(meter[0])*4,int(meter[-1]));amount=F(m*4,den);assert amount<=cap
 title=t(f'{NAMES[n][0]} de {FIG[den][0]}',f'{NAMES[n][1]} in {FIG[den][1]}')
 tail=regular_tail(cap,amount,n+den)
 regular=[note(den) for _ in range(m)]+tail;irregular=group(n,den)+copy.deepcopy(tail)
 d=score(title,title,meter,[regular,irregular,regular],(m,n));comparison_models[n,den,meter]=d;return d

def rest_model(n,meter):
 cap=F(int(meter[0])*4,int(meter[-1]));den=8 if F(RATIOS[n]*4,8)<=cap else 16
 bars=[]
 for position in [0,n-1]:
  bar=group(n,den)
  bar[position]['rest']=True
  bars.append(bar+regular_tail(cap,F(RATIOS[n]*4,den),position))
 d=score(t(f'{meter} · {NAMES[n][0]} con silencios',f'{meter} · {NAMES[n][1]} with rests'),' ',meter,bars,reading=True)
 d['restAlternation']=True
 return d

def paired_comparison(n,meter):
 m=RATIOS[n];cap=F(int(meter[0])*4,int(meter[-1]));dens=[8,16] if F(m,2)<=cap else [16,16]
 regular=[];irregular=[];offsets=[];counts=[]
 for i,den in enumerate(dens):
  tail=regular_tail(cap,F(m*4,den),i)
  regular.append([note(den) for _ in range(m)]+copy.deepcopy(tail))
  irregular.append([{**e, "pitch":"D5"} for e in group(n,den)+copy.deepcopy(tail)]);counts.append((m,n))
  # Match the group's beginning/end and every unchanged filler note vertically.
  span=.55 if tail else .94
  rest=[span+j*(.94-span)/max(len(tail),1) for j in range(len(tail))]
  offsets.append(([j*span/m for j in range(m)]+rest,[j*span/n for j in range(n)]+rest))
 # Use the renderer's equal-width measure geometry for the end of each group.
 start=api['ns']['M']+72;end=api['ns']['M']+api['ns']['CW'];width=(end-start)/2
 ends=[start+i*width+7+(.55 if len(regular[i])>m else .94)*(width-18)+4 for i in range(2)]
 d=score(t(f'{meter} · {NAMES[n][0]}: equivalencia vertical',f'{meter} · {NAMES[n][1]}: vertical equivalence'),' ',meter,regular+irregular,{'offsets':[v[0] for v in offsets]+[v[1] for v in offsets],'counts':counts,'ends':ends})
 return d

intro=[p('Los <strong>valores irregulares</strong>, también llamados <strong>grupos de valoración especial</strong>, permiten repartir una duración en una cantidad de partes diferente de la división habitual. No son duraciones imprecisas ni imposibles de contar: en un grupo de figuras iguales, todas duran lo mismo entre sí y el conjunto ocupa exactamente el espacio indicado.','<strong>Tuplets</strong> divide a duration into a different number of parts from its usual division. They are not imprecise or uncountable: equal figures within the group have equal durations, and the group fills exactly its allotted span.'),p('La proporción <strong>n:m</strong> significa «n figuras en el tiempo que normalmente ocupan m figuras del mismo tipo». Por ejemplo, <strong>3:2</strong> coloca tres negras en el espacio de dos negras, o tres corcheas en el de dos corcheas. Las tres notas se reparten ese espacio por igual; ninguna conserva por separado el valor normal de la figura escrita.','The ratio <strong>n:m</strong> means “n notes in the time normally occupied by m notes of the same kind.” For example, <strong>3:2</strong> places three quarters in the span of two quarters, or three eighths in the span of two eighths. The three share that span equally; each individual note has a modified duration.'),p('El arco con el número del grupo delimita estas figuras: <strong>no son una ligadura de prolongación</strong>. Cada nota se ataca de nuevo. El pulso y la duración del compás permanecen estables. Sobre las notas mostramos solo el número del grupo. La explicación indica qué duración regular sustituye.','The arc and group number identify these notes: <strong>they are not a tie</strong>. Each note has a new attack. The pulse and measure length stay steady. Only the group number appears above the notes. The explanation identifies the regular duration it replaces.'),p('La proporción depende de la escritura y del contexto. Estudiaremos dosillo <strong>2:3</strong>, tresillo <strong>3:2</strong>, cuatrosillo <strong>4:3</strong>, quintillo <strong>5:4</strong>, seisillo <strong>6:4</strong>, septillo <strong>7:4</strong> y octosillo <strong>8:6</strong> y novesillo <strong>9:8</strong>. Son los modelos indicados en estos ejemplos, no una regla que excluya otras proporciones. Primero observa las equivalencias de los grupos aislados. Después compara compases completos con figuras variadas en dos pentagramas alineados: regular arriba e irregular abajo. Cada grupo sigue el mismo orden: 4/4, 3/4, 2/4 y 6/8. La equivalencia indicada determina la duración del grupo; el resto del compás se completa con figuras regulares.','Ratios depend on notation and context. These examples use duplet <strong>2:3</strong>, triplet <strong>3:2</strong>, quadruplet <strong>4:3</strong>, quintuplet <strong>5:4</strong>, sextuplet <strong>6:4</strong>, septuplet <strong>7:4</strong>, octuplet <strong>8:6</strong>, and nonuplet <strong>9:8</strong>. Other ratios are possible. First study isolated group equivalences, then complete measures with mixed note values on aligned staves: regular above and tuplet below. Each group follows the same order: 4/4, 3/4, 2/4, then 6/8. The stated equivalence determines the group span; regular values complete the measure.')]
pages=[{'title':t('5.6 · Valores irregulares','5.6 · Tuplets'),'layout':'source-sections','blocks':intro}]
comparisons=[]
for n in range(2,10):
 m=RATIOS[n];es,en=NAMES[n]
 text=f'El <strong>{es.lower()}</strong> reúne {n} figuras. En el modelo <strong>{n}:{m}</strong>, el grupo ocupa lo mismo que {m} figuras regulares de esa misma especie. Reparte la duración total en {n} partes iguales, manteniendo el pulso. Compara los dos pentagramas: arriba está el valor regular y debajo su equivalente irregular. Cada columna muestra un compás completo en ambas versiones. Las flechas señalan los grupos que duran lo mismo; las figuras restantes no cambian. Al escuchar, los dos pentagramas suenan a la vez: el regular en Sol4 y el irregular en Re5, una quinta más agudo, para distinguirlos. Ambos conservan sus duraciones y comparten el mismo pulso.'
 blocks=[p(text,f'The <strong>{en.lower()}</strong> contains {n} notes. In this <strong>{n}:{m}</strong> model, it fills the span of {m} normal notes of the same kind. Divide that duration equally into {n} parts without changing the pulse. Compare the two staves: regular values above and their tuplet equivalents below. Each column contains a complete measure in both versions. Arrows connect groups of equal duration; the remaining figures stay unchanged. Both staves play simultaneously: regular values sound G4 and tuplets sound D5, a fifth higher, to distinguish them. Both keep their durations and share the same pulse.')]
 if n in [2,4]:blocks.append(p('En 6/8 cada tiempo principal contiene normalmente tres corcheas. El arco con dos o cuatro reparte esa misma duración entre dos o cuatro sonidos iguales. Las figuras restantes completan el compás y conservan su valor regular.','Each main beat in 6/8 normally contains three eighths. The arc with two or four divides that same span into two or four equal sounds. Remaining notes complete the measure at their regular values.'))
 if n==9:blocks.append(p('En este modelo, nueve semicorcheas de novesillo duran lo mismo que ocho semicorcheas regulares: dos negras. No confundas nueve notas ordinarias con un novesillo: el arco y el número nueve indican la división especial. La proporción se declara para que su duración sea inequívoca, también en 6/8.','In this model, nine nonuplet sixteenths last as long as eight regular sixteenths: two quarters. Nine ordinary notes are not automatically a nonuplet: the arc and nine indicate the special division. The explicit ratio makes its duration unambiguous, including in 6/8.'))
 if n==6:blocks.append(p('Seis corcheas normales en 6/8 no forman por sí mismas un seisillo: son la división regular del compás. Aquí el seisillo 6:4 sustituye cuatro figuras por seis dentro de la misma duración.','Six normal eighths in 6/8 are regular notation, not automatically a sextuplet. Here a 6:4 sextuplet replaces four equal values with six in the same span.'))
 if n==8:blocks.append(p('Ocho corcheas normales en 4/4 tampoco son un octosillo. En el modelo 8:6, ocho corcheas ocupan seis corcheas regulares: un compás completo de 6/8. Ocho semicorcheas 8:6 ocupan seis semicorcheas: un tiempo de negra con puntillo.','Eight ordinary eighths in 4/4 are not an octuplet. In 8:6, eight eighths fill six normal eighths: a complete 6/8 measure. Eight 8:6 sixteenths fill six sixteenths: one dotted-quarter beat.'))
 if n in [2,4,8]:blocks.append(p('En los compases simples de esta demostración, el grupo se aplica al espacio de tres o seis figuras indicado expresamente, no a la división habitual de un tiempo. Es una comparación especial de duraciones. En 6/8, la agrupación ternaria proporciona su contexto habitual.','In the simple-meter demonstrations, the group fills the explicitly stated span of three or six notes, not the normal division of a beat. This is a special duration comparison. In 6/8, the ternary grouping supplies its usual context.'))
 for meter in ['4/4','3/4','2/4','6/8']:
  blocks.append(h(f'{meter} · {es}',f'{meter} · {en}'))
  blocks.extend([p('Lee de arriba abajo: el grupo regular y el irregular ocupan la misma duración. Compara el primer compás con el primero de abajo y el segundo con el segundo. Las líneas divisorias y las figuras que completan el compás quedan alineadas.','Read downwards: the regular group and the tuplet fill the same duration. Compare the first measure with the first below, and the second with the second. Barlines and remaining notes are aligned.'),paired_comparison(n,meter)])
  blocks.append(h(f'{meter} · {es}: alternancia con silencios',f'{meter} · {en}: alternating rests'))
  blocks.extend([p('Ahora alterna sonidos y silencios dentro del mismo grupo irregular. El silencio ocupa exactamente la duración de la figura que sustituye y forma parte del grupo indicado por el arco. Mantén el pulso y cuenta interiormente: no cantes en ese espacio ni alargues las notas vecinas. El primer compás comienza con silencio; el segundo lo coloca al final del grupo.','Now alternate sounds and rests within the same tuplet. Each rest occupies exactly the duration of the note it replaces and belongs to the numbered group. Keep the pulse and count internally: do not sing in that space or lengthen neighbouring notes. The first measure begins with a rest; the second places it at the end of the group.'),rest_model(n,meter)])
 pages.append({'title':t(es,en),'layout':'source-sections','blocks':blocks})
pages[0]['blocks'].append({'type':'tuplet-equivalence-table'})

# Four-measure melodic models: three varied bars then a full tonic measure.
def melody_model(meter,ns,variant,title,en,reading=False):
 cap=F(int(meter[0])*4,int(meter[-1]));bars=[];seqs=[['C4','D4','E4','G4','F4','E4','D4','F4','E4','D4'],['E4','F4','G4','A4','G4','F4','E4','D4','C4','D4']];seq=seqs[variant%2];k=variant
 for j,n in enumerate(ns):
  den=(8 if RATIOS[n]<=4 else 16) if meter!='6/8' else (8 if n in [2,4] else 16)

  if reading and j%2:den=16
  amount=F(RATIOS[n]*4,den)
  b=group(n,den)+regular_tail(cap,amount,j+variant)
  if reading and j==2:
   b=([note(2),note(4),note(8),note(8)] if meter=='4/4' else [note(4),note(16),note(16),note(4,'G4',True)])
  for e in b:e['pitch']=seq[k%len(seq)];k+=1
  b[-1]['pitch']='D4';bars.append(b)
 assert len(bars)==(5 if reading else 3)
 bars.append([note({'2/4':2,'3/4':2,'4/4':1,'6/8':2}[meter],'C4',meter in ['3/4','6/8'])])
 return score(t(title,en),en,meter,bars,reading=reading)
reading_specs=[('4/4',[3,4,3,3,4]),('6/8',[2,4,2,4,2]),('4/4',[5,6,7,7,5]),('4/4',[7,5,6,6,7]),('6/8',[8,9,8,9,8]),('4/4',[9,8,9,8,9])]
readings=[]
for i,(meter,ns) in enumerate(reading_specs):readings.append(melody_model(meter,ns,i,f'Lectura {i+1} · {meter}',f'Reading {i+1} · {meter}',reading=True))
for i,name in enumerate(['Dosillo, tresillo y cuatrosillo','Quintillo, seisillo y septillo','Octosillo, novesillo y contraste de grupos']):
 en=['Duplet, triplet and quadruplet','Quintuplet, sextuplet and septuplet','Octuplet, nonuplet and contrasting groups'][i]
 blocks=[p('Mantén el tempo y identifica el número y la duración de cada grupo antes de empezar. Canta cada nota con su ataque; las barras de unión organizan las figuras sin ligarlas. La melodía termina con un compás completo en Do.','Keep the tempo and identify each group’s number and duration before starting. Sing each note with a new attack; beams group the notes without tying them. The melody ends with a full measure on C.')]
 for d in readings[i*2:i*2+2]:blocks.extend([h(d['rows'][0]['title'],tr[d['rows'][0]['title']]),d])
 pages.append({'title':t('Lecturas · '+name,'Readings · '+en),'layout':'source-sections','blocks':blocks})
# Reference 02 (user-authorized): quarter, paired eighths, four sixteenths,
# eighth + two sixteenths, two sixteenths + eighth, and dotted eighth + sixteenth.
def practice_model(meter,ns,level,variant,title,en):
 cap=F(int(meter[0])*4,int(meter[-1]));bars=[]
 patterns=[[note(4)],[note(8),note(8)],[note(16) for _ in range(4)],
           [note(8),note(16),note(16)],[note(16),note(16),note(8)],
           [note(16),note(8),note(16)],[note(8,'G4',True),note(16)]]
 pool=patterns[:2] if level==0 else patterns[:4] if level==1 else patterns
 seq=['C4','D4','E4','F4','G4','F4','E4','D4'] if variant%2==0 else ['E4','F4','G4','A4','G4','F4','E4','D4']
 k=variant
 for bar_index in range(7):
  b=[];used=F(0)
  if bar_index%2:
   n=ns[(bar_index//2)%len(ns)]
   den=8 if n<=4 else 16
   b=group(n,den);used=sum(map(duration,b))
  # Fill to the next pulse boundary, then alternate complete regular cells.
  unit=F(3,2) if meter=='6/8' else F(1)
  if used%unit:
   extra=min(unit-used%unit,cap-used);b.extend(fill(extra));used+=extra
  cell=0
  while used<cap:
   pattern=copy.deepcopy(pool[(bar_index+cell+variant)%len(pool)])
   if meter=='6/8':pattern.append(note(8))
   assert used+sum(map(duration,pattern))<=cap
   b.extend(pattern);used+=sum(map(duration,pattern));cell+=1
  for e in b:e['pitch']=seq[k%len(seq)];k+=1
  if bar_index==3:
   # Replace a note in this existing bar, retaining all eight measures.
   b[min(1,n-1)]['rest']=True
  if bar_index==6:b[-1]['pitch']='D4'
  bars.append(b)
 bars.append([note({'2/4':2,'3/4':2,'4/4':1,'6/8':2}[meter],'C4',meter in ['3/4','6/8'])])
 return score(t(title,en),en,meter,bars,reading=True)

practice=[]
for i,(name,en,specs) in enumerate([
 ('Primer contraste: figuras regulares, tresillos y dosillos','First contrast: regular notes, triplets and duplets',[('4/4',[3]),('6/8',[2])]),
 ('Corcheas, semicorcheas y grupos irregulares','Eighths, sixteenths and tuplets',[('3/4',[3,4,3]),('2/4',[3,4,3])]),
 ('Quintillos, seisillos y septillos','Quintuplets, sextuplets and septuplets',[('4/4',[5,6,7]),('6/8',[5,6,7])]),
 ('Octosillos, novesillos e integración','Octuplets, nonuplets and integration',[('3/4',[8,9,6]),('2/4',[9,8,3])])]):
 blocks=[p('Cada modelo tiene ocho compases a 60 BPM. Escucha y canta alternando compases de figuras regulares con compases que incorporan grupos irregulares. Mantén el pulso aunque cambie la cantidad de notas. En el cuarto compás, guarda el silencio indicado dentro del grupo irregular sin detener el pulso. Después repite sin el modelo y sostén el Do durante todo el último compás.','Each model has eight measures at 60 BPM. Listen and sing, alternating regular-note measures with measures containing tuplets. Keep the pulse steady as the note count changes. In measure four, observe the rest within the tuplet without stopping the pulse. Then repeat independently and sustain C throughout the final measure.')];blocks[0]['authoredPractice']=True
 for j,(meter,ns) in enumerate(specs):
  title=f'Modelo {j+1} · {meter} · ocho compases';eng=f'Model {j+1} · {meter} · eight measures'
  blocks.extend([h(title,eng),practice_model(meter,ns,i,i+j,title,eng)])
 practice.append({'title':t(f'Rutina {i+1} · {name}',f'Routine {i+1} · {en}'),'layout':'source-sections','blocks':blocks})
folder=R/'public/local-course-assets/solfeo/tuplets';folder.mkdir(parents=True,exist_ok=True)
def media(d,name,audio=False):
 v=assets[d['vector']];url='/local-course-assets/solfeo/tuplets/'+name
 if not audio:
  # Neutral staff title for assessment; preserve the notation and ratios.
  svg=v['svg'].replace(escape(d['rows'][0]['title']),'')
  (folder/(name+'.svg')).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {v["width"]} {v["height"]}">'+svg+'</svg>');return url+'.svg'
 a=v['audio'];rate=24000;out=[0.]*round(a['duration']*rate)
 for e in a['events']:
  start=round(e['start']*rate);count=round(e['duration']*rate)
  for j in range(min(count,len(out)-start)):
   sec=j/rate;env=min(1,sec/.008)*min(1,(count-j)/rate/.015);out[start+j]+=.2*env*(math.sin(2*math.pi*e['frequency']*sec)+.2*math.sin(4*math.pi*e['frequency']*sec))
 with wave.open(str(folder/(name+'.wav')),'wb') as f:
  f.setparams((1,2,rate,0,'NONE','not compressed'));f.writeframes(b''.join(struct.pack('<h',round(max(-1,min(1,x))*32767)) for x in out))
 return url+'.wav'
comparisons=[(n,comparison(n,16 if n==9 else 8,'6/8' if n in [2,4,8] else '4/4')) for n in range(2,10)]
comparison(6,16,'4/4')
questions=[]
def q(es,en,choices,why,whyen,d=None,audio=False):
 i=len(questions);correct=i%3;choices=choices[-correct:]+choices[:-correct] if correct else choices
 row={'question_es':es,'question_en':en,'choices':[{'es':a,'en':b} for a,b in choices],'correct':correct,'explanation_es':why,'explanation_en':whyen}
 if d is not None:row['audio_url' if audio else 'image_url']=media(d,f'q{i+1}',audio)
 if audio:row['metronome']={'bpm':60,'beatsPerBar':2 if d['rows'][0]['meter']=='6/8' else 4}
 questions.append(row)
q('¿Qué cambia al interpretar un grupo de valoración especial?','What changes when performing a tuplet?', [('La división interna de una duración determinada','The internal division of a given duration'),('La velocidad del metrónomo','The metronome speed'),('La duración total del compás','The total measure length')], 'Se redistribuye el espacio disponible sin añadir tiempo al compás.','The available span is redistributed without adding time to the measure.')
q('Observa el segundo compás de 4/4. ¿Cuánto duran juntas las tres corcheas bajo el arco con el número tres?','Look at the second 4/4 measure. What is the total duration of the three eighths under the arc with the number three?', [('Un tiempo de negra','One quarter-note beat'),('Tres tiempos de negra','Three quarter-note beats'),('Dos tiempos de negra','Two quarter-note beats')], 'Tres corcheas de tresillo ocupan el tiempo de dos corcheas regulares.','Three triplet eighths fill the time of two regular eighths.',next(d for d in models if d['rows'][0]['title']=='Tresillo de corcheas'))
q('Escucha tres compases de 6/8, con dos tiempos de negra con puntillo por compás. En el segundo compás, ¿cuántos ataques iguales ocupan el primer tiempo?','Listen to three 6/8 measures with two dotted-quarter beats each. In the second measure, how many equal attacks fill the first beat?', [('Dos: un dosillo','Two: a duplet'),('Tres: la división regular','Three: the regular division'),('Cuatro: un cuatrosillo','Four: a quadruplet')], 'El dosillo reparte la duración de tres corcheas regulares entre dos sonidos iguales.','The duplet shares the duration of three regular eighths between two equal sounds.',comparisons[0][1],True)
q('En estos modelos, ¿qué tienen en común el quintillo 5:4, el seisillo 6:4 y el septillo 7:4 de semicorcheas?','What do the 5:4 quintuplet, 6:4 sextuplet and 7:4 septuplet of sixteenths share in these models?', [('Cada grupo ocupa cuatro semicorcheas regulares','Each group fills four regular sixteenths'),('Cada nota conserva el valor regular de una semicorchea','Each note keeps a normal sixteenth’s value'),('Todos contienen el mismo número de notas','All contain the same number of notes')], 'Tienen la misma duración total, pero la reparten en cinco, seis o siete partes.','They share a total duration, divided into five, six or seven parts.')
q('Observa el octosillo del segundo compás de 6/8. ¿Qué espacio ocupa el grupo completo?','Look at the octuplet in the second 6/8 measure. What span does the complete group occupy?', [('Un compás completo: seis corcheas regulares','A full measure: six regular eighths'),('Ocho corcheas regulares','Eight regular eighths'),('Solo un tiempo de negra','Only one quarter-note beat')], 'Ocho corcheas con 8:6 se reparten la duración de seis corcheas, sin alargar el compás.','Eight eighths marked 8:6 share the span of six regular eighths without extending the measure.',dict(comparisons)[8])
q('Escucha tres compases de 4/4, con cuatro tiempos de negra por compás. En el segundo compás, ¿cómo se reparte el primer tiempo?','Listen to three 4/4 measures with four quarter-note beats each. How is the first beat divided in the second measure?', [('En seis sonidos iguales','Into six equal sounds'),('En cuatro sonidos iguales','Into four equal sounds'),('En siete sonidos iguales','Into seven equal sounds')], 'Es un seisillo 6:4 de semicorcheas: seis sonidos en el espacio de cuatro semicorcheas regulares.','It is a 6:4 sixteenth-note sextuplet: six sounds in the span of four regular sixteenths.',next(d for d in models if d['rows'][0]['title']=='Seisillo de semicorcheas'),True)
q('Observa el segundo compás de 4/4. ¿Qué duración total tienen las nueve semicorcheas bajo el arco?', 'Look at the second 4/4 measure. What is the total duration of the nine sixteenths under the arc?', [('Dos tiempos de negra','Two quarter-note beats'),('Un tiempo de negra','One quarter-note beat'),('Tres tiempos de negra','Three quarter-note beats')], 'En este novesillo, nueve semicorcheas ocupan ocho semicorcheas regulares: dos tiempos de negra.','This nonuplet fills eight regular sixteenths: two quarter-note beats.',dict(comparisons)[9])
q('Escucha tres compases de 4/4, con cuatro tiempos de negra por compás. En los dos primeros tiempos del segundo compás, ¿qué grupo escuchas?', 'Listen to three 4/4 measures, with four quarter-note beats per measure. Which group fills the first two beats of the second measure?', [('Nueve ataques iguales: un novesillo','Nine equal attacks: a nonuplet'),('Ocho ataques regulares','Eight regular attacks'),('Seis ataques iguales: un seisillo','Six equal attacks: a sextuplet')], 'Nueve sonidos iguales comparten la duración de ocho semicorcheas regulares.','Nine equal sounds share the duration of eight regular sixteenths.',dict(comparisons)[9],True)
q('¿Qué indica el arco con el número ocho sobre un octosillo?', 'What does the arc with eight above an octuplet indicate?', [('Ocho ataques separados dentro de la duración indicada','Eight separate attacks within the stated duration'),('Un solo sonido ligado','One tied sound'),('Ocho compases completos','Eight complete measures')], 'El arco delimita el grupo irregular; no es una ligadura de prolongación.','The arc marks the tuplet group; it is not a tie.')
q('Al pasar de figuras regulares a un novesillo, ¿qué debes conservar?', 'When moving from regular values to a nonuplet, what must remain steady?', [('El pulso y la duración total asignada al grupo','The pulse and the total allotted span'),('La duración regular de cada semicorchea','Each sixteenth’s regular duration'),('Un silencio después de cada nota','A rest after each note')], 'Cambia la división interna, pero el grupo no añade tiempo al compás.','The internal division changes, but the group adds no time to the measure.')
for folder2,ident in [('solfeo-course/book-audit','local-solfeo-m04-c06'),('solfeo-infantil-course/books','local-solfeo-kids-m04-c06')]:
 path=R/'local-artifacts'/folder2/(ident+'.json');b=json.loads(path.read_text())
 b.update(title='5.6 · Valores irregulares',pages=copy.deepcopy(pages),practice=copy.deepcopy(practice),practicePerTab=True,replaceLegacyQuiz=True,questions=copy.deepcopy(questions),sharedPlaybackControls=True)
 b['vectors']=copy.deepcopy(assets);b['editorialSources']=[{'title':'University of Puget Sound · Tuplets','url':'https://musictheory.pugetsound.edu/mt21c/Tuplets.html'},{'title':'Texas A&M · Steps to Music Theory, Advanced Rhythm and Meter','url':'https://odp.library.tamu.edu/stepstomusictheory/chapter/more-rhythm-meter/'},{'title':'Grammar of Music · Tuplets','url':'https://www.grammarofmusic.com/en/topics/tuplets'}]
 path.write_text(json.dumps(b,ensure_ascii=False,separators=(',',':'))+'\n')
# The later octuplet/nonuplet class uses the same authored models, not legacy SVG overlays.
advanced_practice=[]
for i,specs in enumerate([[('4/4',[8,9,8]),('6/8',[9,8,9])],[('3/4',[8,9,8]),('2/4',[9,8,9])]]):
 blocks=[p('Alterna figuras regulares, octosillos y novesillos a 60 BPM. Cada modelo tiene ocho compases y cierra en Do. Conserva el pulso y escucha la duración total de cada grupo.','Alternate regular values, octuplets and nonuplets at 60 BPM. Each model has eight measures and ends on C. Keep the pulse and listen to each group’s total duration.')];blocks[0]['authoredPractice']=True
 for j,(meter,ns) in enumerate(specs):
  title=f'Modelo {j+1} · {meter} · ocho compases';eng=f'Model {j+1} · {meter} · eight measures'
  blocks.extend([h(title,eng),practice_model(meter,ns,3,i+j,title,eng)])
 advanced_practice.append({'title':t(f'Rutina {i+1} · Octosillos y novesillos',f'Routine {i+1} · Octuplets and nonuplets'),'layout':'source-sections','blocks':blocks})
advanced_questions=copy.deepcopy([questions[i] for i in [0,4,6,7,8,9]])
q('En 6/8, un octosillo de ocho corcheas que sustituye seis corcheas regulares ocupa…','In 6/8, eight octuplet eighths replacing six regular eighths fill…',[('Dos tiempos de negra con puntillo','Two dotted-quarter beats'),('Un tiempo de negra','One quarter-note beat'),('Tres tiempos de negra con puntillo','Three dotted-quarter beats')],'Seis corcheas regulares completan el compás de 6/8.','Six regular eighths fill the 6/8 measure.')
q('En 2/4, nueve semicorcheas de novesillo que sustituyen ocho regulares ocupan…','In 2/4, nine nonuplet sixteenths replacing eight regular ones fill…',[('El compás completo','The full measure'),('Solo medio compás','Only half the measure'),('Dos compases','Two measures')],'Ocho semicorcheas regulares equivalen a dos negras.','Eight regular sixteenths equal two quarters.')
q('¿Ocho corcheas ordinarias en 4/4 son necesariamente un octosillo?','Are eight ordinary eighths in 4/4 necessarily an octuplet?',[('No: son la división regular de ese compás','No: they are the regular division of that measure'),('Sí: cualquier grupo de ocho lo es','Yes: every group of eight is one'),('Solo si se cantan muy rápido','Only when sung very fast')],'El grupo irregular requiere una duración distinta de la división habitual.','A tuplet uses a span different from the usual division.')
q('En estos modelos, ¿cómo se reparten las notas de un novesillo?','In these models, how are the nonuplet notes spaced?',[('En nueve partes iguales de la duración indicada','In nine equal parts of the stated span'),('La primera dura más que todas las demás','The first lasts longer than all the others'),('Cada nota aumenta la velocidad del pulso','Each note speeds up the pulse')],'El pulso permanece estable mientras se divide la duración en nueve partes iguales.','The pulse stays steady while the span is divided into nine equal parts.')
advanced_questions.extend(copy.deepcopy(questions[-4:]))
for folder2,ident in [('solfeo-course/book-audit','local-solfeo-m04-c08'),('solfeo-infantil-course/books','local-solfeo-kids-m04-c08')]:
 path=R/'local-artifacts'/folder2/(ident+'.json');b=json.loads(path.read_text())
 b.update(pages=copy.deepcopy([p for p in pages if p['title'] in ['Octosillo','Novesillo'] or p['title'].startswith('Lecturas · Octosillo')]),practice=advanced_practice,practicePerTab=True,replaceLegacyQuiz=True,questions=advanced_questions,sharedPlaybackControls=True,vectors=copy.deepcopy(assets))
 path.write_text(json.dumps(b,ensure_ascii=False,separators=(',',':'))+'\n')
for rel in ['local-artifacts/solfeo-course/structure.json','local-artifacts/solfeo-infantil-course/structure.json','local-artifacts/solfeo-course/book-audit/manifest.json']:
 path=R/rel;s=path.read_text().replace('4.6 · Valores irregulares','5.6 · Valores irregulares').replace('Dosillo, tresillo y cuatrosillo','Valores irregulares').replace('Duplets, triplets and quadruplets','Tuplets');path.write_text(s)
t('Valores irregulares','Tuplets');TP.write_text(json.dumps(tr,ensure_ascii=False,separators=(',',':'))+'\n')
print(f'{len(pages)} content pages, {len(practice)} routines with two models each, {len(questions)} quiz questions, {len(assets)} scores.')
