"""Original, measured readings for modules 6–7. Reproducible local author/student books."""
from pathlib import Path
from fractions import Fraction as F
from xml.sax.saxutils import escape
import copy,json,subprocess,hashlib,sys,math,wave,struct,runpy
R=Path(__file__).resolve().parents[2];sys.path.insert(0,str(R/'scripts/solfeo'))
from metric_beaming import duration,group_row
S=R/'scripts/solfeo/build-module-one-book.py';api={'__file__':str(S)}
exec(compile(S.read_text().split("pages=ns['DATA']['pages'];lessons=[]")[0],str(S),'exec'),api)
TP=R/'lib/solfeo/book-en.json';tr=json.loads(TP.read_text());assets={};manifest=[]
BACK=R/'local-artifacts/reading-expression-originals';BACK.mkdir(exist_ok=True)
def t(es,en):tr[es]=en;return es
def p(es,en):return {'type':'p','text':t(es,en)}
def h(es,en):return {'type':'h','text':t(es,en)}
def page(es,en,blocks):return {'title':t(es,en),'layout':'source-sections','blocks':blocks}
marking_sample=runpy.run_path(str(R/'scripts/solfeo/expression-symbols.py'))['marking_sample']
def table(rows,title,english,tone):
 if tone=='ornaments':rows=rows+[('Arpegio','La línea ondulada junto al acorde indica que sus notas se atacan sucesivamente, aquí de grave a agudo, manteniendo los sonidos. Se presenta solo como referencia en esta tabla.','The wavy line beside a chord indicates successive attacks, here from low to high, with tones held. Included only as a reference in this table.')]
 def render(lang):
  heading=title if lang==0 else english
  subtitle=('Ataque y énfasis del sonido','Attack and emphasis') if tone=='accents' else ('Notas auxiliares y ornamentación','Auxiliary notes and ornamentation')
  out=f'<section data-expression-table="{tone}"><header><strong>{escape(heading)}</strong><span>{subtitle[lang]}</span></header><table><thead><tr><th>{"Indicación" if lang==0 else "Marking"}</th><th>{"Significado y uso" if lang==0 else "Meaning and use"}</th></tr></thead><tbody>'
  for name,a,b in rows:
   symbol=escape(name)
   if name in ('Acento >','Marcato ^'):
    mark='&gt;' if name=='Acento >' else '⌃'
    symbol=f'<span data-dynamic-symbol="true">{mark}</span><span>{"Acento" if lang==0 else "Accent"}</span>' if name=='Acento >' else f'<span data-dynamic-symbol="true">{mark}</span><span>Marcato</span>'
   elif ' · ' in name:
    term,mark=name.split(' · ',1)
    symbol=f'<span data-dynamic-symbol="true">{escape(mark)}</span><span>{escape(term)}</span>'
   if tone=='ornaments':symbol=marking_sample(name)
   out+=f'<tr><th scope="row">{symbol}</th><td>{escape(a if lang==0 else b)}</td></tr>'
  return out+'</tbody></table></section>'
 return p(render(0),render(1))

KEYS={'C':(0,'Do','C D E F G A B'.split()),'G':(1,'Sol','G A B C D E F#'.split()),'F':(-1,'Fa','F G A Bb C D E'.split()),'D':(2,'Re','D E F# G A B C#'.split()),'A':(3,'La','A B C# D E F# G#'.split()),'Bb':(-2,'Si bemol','Bb C D Eb F G A'.split()),'Eb':(-3,'Mi bemol','Eb F G Ab Bb C D'.split()),'Ab':(-4,'La bemol','Ab Bb C Db Eb F G'.split())}
def pitch(key,degree):
 names=KEYS[key][2];n=names[degree%7];base=4;oct=base+(('CDEFGAB'.index(names[0][0])+degree)//7);return n+str(oct)
pitches=[n+str(o) for n in ['C','D','E','F','G','A','B','F#','C#','G#','D#','Bb','Eb','Ab','Db'] for o in [3,4,5,6]]
freq=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(Object.fromEntries("+json.dumps(pitches)+".map(n=>[n,require('@tonaljs/note').get(n).freq]))))"],cwd=R))
def n(d=4,pt='G4',dot=False,**kw):return dict(pitch=pt,dur=d,**({'dot':True} if dot else {}),**kw)
def unit(i):
 return [[n(4)],[n(8),n(8)],[n(16) for _ in range(4)],[n(8),n(16),n(16)],[n(16),n(16),n(8)],[n(16),n(8),n(16)],[n(8,dot=True),n(16)],[n(8,tuplet=[3,2]) for _ in range(3)],[n(16,tuplet=[6,4]) for _ in range(6)]][i]
def ending(meter,key):return {'4/4':[n(1,pitch(key,0))],'3/4':[n(2,pitch(key,0),True)],'2/4':[n(2,pitch(key,0))],'6/8':[n(2,pitch(key,0),True)]}[meter]
def melody(meter,key,count=12,level=0,seed=0,varied=False):
 cap=F(int(meter[0])*4,int(meter[-1]));bars=[]
 motifs=[[0,1,2,1,0,2,3,2],[2,3,4,3,2,1,0,1],[0,2,4,3,2,3,1,0],[4,3,2,1,2,0,1,2]]
 for b in range(count-1):
  bar=[]
  if level==0:
   patterns={4:[[2,2],[4,4,2],[1],[2,4,4]],3:[[2,4],[4,4,4],[4,2]],2:[[2],[4,4]]};bar=[n(d) for d in patterns[int(cap)][(b+seed)%len(patterns[int(cap)])]]
  elif meter=='6/8':
   for j in range(2):
    v=(b+j+seed)%4
    bar+=([n(4,dot=True)] if v==0 else [n(8),n(8),n(8)] if v==1 or level<3 else [n(8),n(16),n(16),n(8)] if v==2 else unit(8)+[n(8)])
  else:
   left=cap;u=0
   while left:
    if left>=2 and (b+u+seed)%4==0:bar.append(n(2));left-=2
    else:
     choices=[0,1] if level==1 else [0,1,2,3,4,5,6] if level==2 else list(range(9))
     bar+=unit(choices[(b*3+u+seed)%len(choices)]);left-=1
    u+=1
  motif=motifs[(b//2+seed)%4]
  for j,e in enumerate(bar):e['pitch']=pitch(key,motif[(j+b+seed)%len(motif)])
  if level and b%4==2 and len(bar)>2 and not bar[0].get('tuplet'):bar[0]['rest']=True
  if b==count-2:
   # Expression practice varies approaches while preserving the final tonic.
   bar[-1]['pitch']=pitch(key,([4,2,5,-1][seed%4] if varied else -1))
  bars.append(bar)
 return bars+[ending(meter,key)]

def dynamic_baseline(row,points,row_offset=0):
 """Mirror score_row's staff and lowest-note clearance in SVG coordinates."""
 staff_bottom=12+row_offset+row.get('topOffset',78)
 lowest=max([staff_bottom]+[point['y'] for point in points if not point.get('rest')])
 extended=any(row.get(k) for k in ('hairpin','hairpins','slurs','ties'))
 return max(staff_bottom+(27 if extended else 22),lowest+(35 if extended else 18))

# Deliberately expanded teaching contrast, relative to the existing mf reference.
# These are playback gains, not universal acoustic definitions of musical dynamics.
DYNAMIC_DB={'ppp':-21,'pp':-15,'p':-10,'mp':-5,'mf':0,'f':6,'ff':9,'fff':12}
DYNAMIC_GAIN={name:.14*10**(db/20) for name,db in DYNAMIC_DB.items()}
def teaching_hairpin(progress):
 return DYNAMIC_GAIN['p']*10**((DYNAMIC_DB['f']-DYNAMIC_DB['p'])*progress/20)

def score(es,en,meter,bars,key='C',bpm=72,style=None,labels=None,keyAfter=None,accomp=None,keyChangeBar=4):
 """Four measures per system; explicit audio durations and beat grid share one clock."""
 style=style or {};bars=copy.deepcopy(bars);cap=F(int(meter[0])*4,int(meter[-1]));compound=meter=='6/8';beat=F(3,2) if compound else F(1);beats=2 if compound else int(meter[0]);rows=[];offset=0
 for bar in bars:assert sum(map(duration,bar))==cap,(es,bar)
 if not style.get('tempo') and style.get('mode') not in ['rit','accel','riten','rubato']:bpm=60 if any(e['dur']>=8 for bar in bars for e in bar) else 75
 for ri in range(0,len(bars),4):
  chunk=bars[ri:ri+4];flat=[e for b in chunk for e in b];groups=[];i=0
  while i<len(flat):
   if flat[i].get('tuplet'):
    a,b=flat[i]['tuplet'];assert all(e.get('tuplet')==[a,b] for e in flat[i:i+a]);groups.append({'indices':list(range(i,i+a)),'ratio':[a,b]});i+=a
   else:i+=1
  row={'title':'','key':KEYS[keyAfter if keyAfter and ri>=keyChangeBar else key][0],'meter':meter,'bars':chunk,'space':8,'topOffset':78,'proportionalBars':True,'tupletGroups':groups,'beams':[],'barStyles':{str(len(chunk)-1):'final'} if ri+4>=len(bars) else {}}
  group_row(row)
  for g in groups:
   inds=g['indices'];row['beams']=[beam for beam in row['beams'] if not set(beam)&set(inds)];run=[]
   for ix in inds:
    if flat[ix].get('rest'):
     if len(run)>1:row['beams'].append(run)
     run=[]
    else:run.append(ix)
   if len(run)>1:row['beams'].append(run)
  mode=style.get('mode');dyn=style.get('dynamic');mark=style.get('mark')
  if dyn:
   flat[0]['dynamic']=dyn
   if dyn in ['sfz','fp','pf'] and len(flat)>1:flat[1]['dynamic']='mf' if dyn=='sfz' else 'f' if dyn=='pf' else 'p'
  if mode in ['cresc','dim']:
   flat[0]['dynamic']='p' if mode=='cresc' else 'f';flat[-1]['dynamic']='f' if mode=='cresc' else 'p';row.update(hairpin=mode,hairpinFrom=0,hairpinTo=len(flat)-1)
  if mode=='swell':
   middle=sum(len(b) for b in chunk[:2]);flat[0]['dynamic']='p';flat[middle]['dynamic']='f';flat[-1]['dynamic']='p'
   row['hairpins']=[{'kind':'cresc','from':0,'to':middle},{'kind':'dim','from':middle,'to':len(flat)-1}]
  if mode in ('subito','subito_f'):
   # Authored measure + quarter-note offset, never a midpoint in the note count.
   change_bar,change_time=style.get('dynamicChangeByRow',{}).get(ri//4,(len(chunk)//2,0))
   onset=F(0);change_index=None
   for ni,event in enumerate(chunk[change_bar]):
    if onset==F(change_time):
     change_index=sum(len(b) for b in chunk[:change_bar])+ni;break
    onset+=duration(event)
   assert change_index is not None,(es,'No note at dynamic change',change_bar,change_time)
   row['dynamicChangeIndex']=change_index
   flat[0]['dynamic']='p' if mode=='subito_f' else 'f'
   flat[change_index]['dynamic']='f' if mode=='subito_f' else 'p'
  if mode in ['legato','portato','phrase']:
   base=0;slurs=[]
   for bar in chunk:
    group=[]
    for j,event in enumerate(bar):
     if event.get('rest'):
      if len(group)>1:slurs.append([group[0],group[-1]])
      group=[]
     else:group.append(base+j)
    if len(group)>1:slurs.append([group[0],group[-1]])
    base+=len(bar)
   row['slurs']=slurs
  if mode=='portato':mark='staccato';row['slursAbove']=True
  if mode in ('legato','phrase','portato','tie'):row['topOffset']+=40
  if mark:
   for ni,e in enumerate(flat):
    if not e.get('rest') and (mode!='portato' or any(a<=ni<=b for a,b in row.get('slurs',[]))) and (mark not in ['accent','marcato'] or ni%4==1):e['mark']=mark
  if mode=='breath' and not style.get('authoredBreaths'):flat[max(0,len(flat)//2-1)]['breath']=True
  if mode=='fermata' and (style.get('fermataRows') is None or ri//4 in style['fermataRows']):flat[-1]['mark']='fermata'
  if mode=='tie':
   flat[1]['pitch']=flat[0]['pitch'];row['ties']=[[0,1]]
  if style.get('tempo'):row['tempo']=style['tempo']
  if mode in ['rit','accel','riten','rubato']:
   midpoint=sum(len(bar) for bar in chunk[:2])
   row['spans']=[{'from':0,'to':midpoint-1,'text':{'rit':'rit.','accel':'accel.','riten':'ritenuto','rubato':'rubato'}[mode]},{'from':midpoint,'to':len(flat)-1,'text':'a tempo'}]
  if mode in ['tr','mordent','upper_mordent','turn']:flat[0]['mark']=mode
  if mode in ['appoggiatura','acciaccatura']:
   pt=flat[0]['pitch'];letters='CDEFGAB';ix=letters.index(pt[0]);letter=letters[(ix+1)%7];upper=next(n for n in KEYS[key][2] if n[0]==letter)+str(int(pt[-1])+(ix==6));flat[0]['grace']={'pitch':upper,'dur':8,'slash':mode=='acciaccatura'}
  if mode=='caesura':flat[max(0,len(flat)//2-1)]['mark']='//'
  if keyAfter and ri<keyChangeBar<ri+len(chunk):
   local_change=keyChangeBar-ri;row['keyChanges']={str(local_change):KEYS[keyAfter][0]};row['barStyles'][str(local_change-1)]='double'
  if keyAfter and ri+len(chunk)==keyChangeBar:
   row['barStyles'][str(len(chunk)-1)]='double'
  if ri:row.pop('meter',None)
  rows.append(row);offset+=len(flat)
 dynamic_guide=bool(style.get('dynamic') or style.get('mode') in ('cresc','dim','swell','subito','subito_f'))
 # Consecutive systems belong to one phrase: reserve the larger caption area only at its end.
 multi=len(rows)>1
 rh=(150 if style.get('mode') in ('cresc','dim','swell') else 132) if dynamic_guide and multi else 222 if dynamic_guide else 150 if style and multi and not labels else 174 if style or labels else 132
 if style.get('mode') in ('legato','phrase','portato','tie'):rh+=40
 row_heights=[rh]*len(rows)
 if dynamic_guide and multi:row_heights[-1]=222
 d={'type':'diagram','kind':'score','height':sum(row_heights),'rowHeights':row_heights,'rows':rows,'captureRestEvents':True,'authoredReading':True}
 k=api['vector'](d);v=copy.deepcopy(api['assets'][k]);v.update(minDisplayWidth=max(1100,math.ceil(v['width']*1.5)),authoredBarlines=True,compactReading=True)
 # Explain the actual curve, using the same endpoints and Bezier midpoint as engraving.
 note_offset=0;row_offset=0
 for row, row_height in zip(rows,row_heights):
  flat=[e for bar in row['bars'] for e in bar];points=v['notes'][note_offset:note_offset+len(flat)]
  pairs=row.get('slurs',[])+row.get('ties',[])
  if style.get('mode')=='phrase' and pairs:
   x1=points[0]['x'];x2=points[-1]['x'];cy=min(pt['y'] for pt in points)-65
   v['svg']+=f'<g data-phrase-guide="true"><path d="M{x1} {cy} Q{(x1+x2)/2} {cy-30} {x2} {cy}" fill="none" stroke="currentColor" stroke-width="1.1"/><text x="{(x1+x2)/2}" y="{cy-26}" text-anchor="middle" font-size="8" fill="#f58215">{t("Frase completa · curvas cortas: grupos de articulación","Whole phrase · short curves: articulation groups")}</text></g>'
  if pairs:
   a,b=pairs[0];pa,pb=points[a],points[b];tie=pairs[0] in row.get('ties',[])
   bottom=12+row_offset+row['topOffset']
   positions=[(pt['x']-4,-pt['y'],event) for pt,event in zip(points,flat)]
   x1,y1,x2,y2,drop=api['ns']['slur_geometry'](row,pairs[0],positions,-bottom,row['space'])
   tx=(x1+x2)/2;ty=-(y1+y2)/2+drop*.75;above=drop<0
   caption=t('Grupo de articulación dentro de la frase','Articulation group within the phrase') if style.get('mode')=='phrase' else t('Portato: pequeñas separaciones suaves','Portato: small, gentle separations') if style.get('mode')=='portato' else t('Un solo sonido: suma las duraciones','One sound: combine the durations') if tie else t('Une los sonidos sin separarlos','Connect sounds without gaps')
   if above:label_y=ty-26;tip=ty-4;start=ty-20
   else:label_y=ty+34;tip=ty+4;start=ty+23
   wing=5 if above else -5
   v['svg']+=f'<g data-slur-guide="true"><text x="{tx}" y="{label_y}" text-anchor="middle" font-size="8" fill="#f58215">{escape(caption)}</text><path d="M{tx} {start} L{tx} {tip} m-3 {-wing} l3 {wing} 3 {-wing}" fill="none" stroke="#f58215"/></g>'
  note_offset+=len(flat);row_offset+=row_height
 if dynamic_guide:
  note_offset=0
  for ri,row in enumerate(rows):
   flat=[e for bar in row['bars'] for e in bar];points=v['notes'][note_offset:note_offset+len(flat)];note_offset+=len(flat)
   x0=points[0]['x'];end=v['width']-40
   # Keep the scope immediately under the actual dynamic/hairpin, not at a fixed footer.
   symbol_y=dynamic_baseline(row,points,sum(row_heights[:ri]))
   y=symbol_y+18
   def span(left,right,es,en):
    text=t(es,en);mid=(left+right)/2
    v['svg']+=f'<g data-dynamic-scope="true" fill="#f58215"><path d="M{left} {y-4} V{y+4} M{left} {y} H{right} M{right} {y-4} V{y+4}" stroke="#f58215" stroke-width="1" stroke-dasharray="4 3" fill="none"/><text x="{mid}" y="{y+13}" text-anchor="middle" font-size="8">{escape(text)}</text></g>'
   mode=style.get('mode');dyn=style.get('dynamic')
   if mode in ('subito','subito_f'):
    split=points[row['dynamicChangeIndex']]['x'];a,b=('f','p') if mode=='subito' else ('p','f')
    span(x0,split-8,f'{a}: hasta el cambio',f'{a}: until the change');span(split,end,f'{b}: continúa desde aquí',f'{b}: continues from here')
   elif dyn in ('sfz','fz','rfz','fp','pf'):
    split=points[1]['x'];span(x0-5,x0+7,'','')
    label='f: continúa tras el inicio suave' if dyn=='pf' else 'p: continúa tras el ataque' if dyn=='fp' else 'Vuelve al matiz del contexto'
    span(split,end,label,'f: continues after the soft beginning' if dyn=='pf' else 'p: continues after the attack' if dyn=='fp' else 'Return to the contextual dynamic')
    v['svg']+=f'<text data-dynamic-scope="true" x="{x0-12}" y="{y-10}" text-anchor="end" fill="#f58215" font-size="8">{escape(t("Inicio suave" if dyn=="pf" else "Ataque puntual","Soft beginning" if dyn=="pf" else "Local attack"))}</text>'
   elif mode=='swell':
    mid=points[sum(len(b) for b in row['bars'][:2])]['x'];span(x0,mid-5,'Aumenta: p → f','Increase: p → f');span(mid+5,points[-1]['x'],'Disminuye: f → p','Decrease: f → p')
   elif mode in ('cresc','dim'):
    span(x0,points[-1]['x'],'Aumenta gradualmente' if mode=='cresc' else 'Disminuye gradualmente','Gradually louder' if mode=='cresc' else 'Gradually softer')
   else:span(x0,end,f'{dyn}: se mantiene en todo este tramo',f'{dyn}: maintained throughout this span')
   foot='Guía visual: el matiz continúa hasta una nueva indicación dinámica.' if dyn not in ('sfz','fz','rfz') else 'Guía visual del refuerzo puntual mostrado en este ejemplo.'
   foot_en='Visual guide: the dynamic continues until a new dynamic direction.' if dyn not in ('sfz','fz','rfz') else 'Visual guide to the local emphasis shown in this example.'
   if ri==len(rows)-1:v['svg']+=f'<text data-dynamic-scope="true" x="{(x0+end)/2}" y="{y+27}" text-anchor="middle" fill="#f58215" font-size="7">{escape(t(foot,foot_en))}</text>'
 # Titles outside the SVG reserve their own line. Annotations have a dedicated lower band.
 if labels:
  for target,wording in labels.items():
   bi=target[0] if isinstance(target,tuple) else target
   offset=sum(len(bar) for bar in bars[:bi]);label_pt=v['notes'][offset]
   note_offset=target[1] if isinstance(target,tuple) else (1 if wording[0] in ['Alteración: nueva sensible','Alteración accidental: Si♭'] else 0)
   pt=v['notes'][offset+note_offset];y=(bi//4)*rh+rh-20
   if isinstance(target,tuple):
    label_pt=pt
    if len(target)>2:y+=target[2]
   anchor='end' if bi%4==3 and len(wording[0])>22 else 'start'
   if isinstance(target,tuple) and bi==2 and note_offset==0:anchor='end'
   txt=t(*wording);v['svg']+=f'<g data-reading-annotation="true"><path d="M{pt["x"]+4} {y-12} V{pt["y"]+21} m-3 5 l3 -5 3 5" stroke="#f58215" fill="none"/><text x="{label_pt["x"]}" y="{y}" text-anchor="{anchor}" font-size="7" fill="#f58215">{escape(txt)}</text></g>'
 if keyAfter and keyChangeBar%4:
  change_note=v['notes'][sum(len(bar) for bar in bars[:keyChangeBar])]
  sx=change_note['x']-26;sy=change_note['y']-24
  title=t('Nueva armadura de clave','New key signature')
  caption=t('Modula de Do mayor a Sol mayor','Modulates from C major to G major') if key=='C' and keyAfter=='G' else t(f'Modula de {KEYS[key][1]} mayor a {KEYS[keyAfter][1]} mayor',f'Modulates from {key} major to {keyAfter} major')
  v['svg']+=f'<g data-key-change-annotation="true" fill="#f58215"><text x="{sx+25}" y="{sy-39}" text-anchor="middle" font-size="7">{escape(title)}</text><text x="{sx+25}" y="{sy-28}" text-anchor="middle" font-size="7">{escape(caption)}</text><path d="M{sx+4} {sy-23} V{sy-9} m-3 -5 l3 5 3 -5 M{sx-5} {sy-8} Q{sx-12} {sy} {sx-5} {sy+8} M{sx+12} {sy-8} Q{sx+19} {sy} {sx+12} {sy+8}" stroke="#f58215" stroke-width=".8" fill="none"/></g>'
 events=[];pulses=[];elapsed=0.;vi=0;flatall=[e for row in rows for b in row['bars'] for e in b];mode=style.get('mode');baseGain=DYNAMIC_GAIN.get(style.get('dynamic'),DYNAMIC_GAIN['mf'])
 # Tempo is integrated per main beat so notation, click and highlights stay aligned.
 for bi,bar in enumerate(bars):
  row=rows[bi//4];bar=row['bars'][bi%4];start=elapsed;grid=[0.]
  for j in range(beats):
   phase=(bi%4)*beats+j;half=2*beats
   factor=1
   if phase<half:
    progress=phase/max(1,half-1)
    if mode=='rit':factor=1+.55*progress
    if mode=='accel':factor=1-.3*progress
    if mode=='riten':factor=1.4
    if mode=='rubato':factor=[1.12,.88,1.08,.92][phase%4]
   seconds=60/bpm*factor
   if mode=='fermata' and bar[-1].get('mark')=='fermata' and j==beats-1:seconds*=2
   pulses.append({'start':start+grid[-1],'beat':j+1,'beatsPerBar':beats,'beatSeconds':seconds,'bar':bi});grid.append(grid[-1]+seconds)
  def at(q):
   x=float(q/beat);whole=min(int(x),beats-1);return grid[whole]+(x-whole)*(grid[whole+1]-grid[whole])
  q=F(0)
  for e in bar:
   span=duration(e);st=start+at(q);end=start+at(q+span);dur=end-st;g=baseGain;rowstart=sum(len(b) for r in rows[:bi//4] for b in r['bars']);local=vi-rowstart;phase=local/max(1,sum(len(b) for b in row['bars'])-1)
   if mode in ['cresc','dim']:g=teaching_hairpin(phase if mode=='cresc' else 1-phase)
   if mode=='swell':
    middle=sum(len(b) for b in row['bars'][:2]);last=sum(len(b) for b in row['bars'])-1
    g=teaching_hairpin(local/middle if local<=middle else (last-local)/max(1,last-middle))
   if mode=='subito':g=DYNAMIC_GAIN['f'] if local<row['dynamicChangeIndex'] else DYNAMIC_GAIN['p']
   if mode=='subito_f':g=DYNAMIC_GAIN['p'] if local<row['dynamicChangeIndex'] else DYNAMIC_GAIN['f']
   if style.get('dynamic')=='pf':g=DYNAMIC_GAIN['p'] if local==0 else DYNAMIC_GAIN['f']
   if style.get('dynamic')=='fp':g=DYNAMIC_GAIN['f'] if local==0 else DYNAMIC_GAIN['p']
   if style.get('dynamic') in ['sfz','fz','rfz']:g=DYNAMIC_GAIN['ff'] if local==0 else DYNAMIC_GAIN['mf']
   if e.get('mark') in ['accent','marcato']:g*=1.5
   gate=.94
   if mode=='legato' or mode=='phrase':gate=1
   if mode=='portato':gate=.8
   if style.get('mark')=='staccato':gate=.45
   if style.get('mark')=='tenuto':gate=1
   if e.get('breath'):gate=.65
   if e.get('rest'):g=0
   sound=e.get('pitch','C4');event={'pitch':sound,'frequency':freq[sound],'start':st,'duration':dur*gate,'gain':min(g,.6),'visualIndex':vi}
   if mode in ('legato','phrase'):
    # Connect only adjacent sounding notes within the same written slur.
    follows=local+1<len([x for rb in row['bars'] for x in rb])
    next_event=flatall[vi+1] if vi+1<len(flatall) else None
    connected=bool(not e.get('rest') and follows and next_event and not next_event.get('rest') and any(a<=local<b for a,b in row.get('slurs',[])))
    event['connected']=connected
    event['duration']=dur+.008 if connected else dur*(1 if vi==len(flatall)-1 else .9)
   if style.get('dynamic') in ['fp','pf','sfz','fz','rfz'] and local==0:event['gainAfterAttack']=DYNAMIC_GAIN['f'] if style['dynamic']=='pf' else DYNAMIC_GAIN['p'] if style['dynamic']=='fp' else DYNAMIC_GAIN['mf']
   if mode=='tie' and vi in [sum(len(b) for r in rows[:bi//4] for b in r['bars'])+1]:
    prev=events[-1];prev['duration']=end-prev['start'];prev['continuations']=[{'offset':st-prev['start'],'visualIndex':vi}]
   elif mode in ['tr','mordent','upper_mordent','turn','appoggiatura','acciaccatura'] and vi==sum(len(b) for r in rows[:bi//4] for b in r['bars']):
    names=['C','D','E','F','G','A','B'];idx=names.index(sound[0]);octave=int(sound[-1]);upper=next(n for n in KEYS[key][2] if n[0]==names[(idx+1)%7])+str(octave+(idx==6));lower=next(n for n in KEYS[key][2] if n[0]==names[(idx-1)%7])+str(octave-(idx==0));seq={'tr':[sound,upper]*4,'mordent':[sound,lower,sound],'upper_mordent':[sound,upper,sound],'turn':[upper,sound,lower,sound],'appoggiatura':[upper,sound],'acciaccatura':[upper,sound]}[mode]
    weights=([.12,.88] if mode=='acciaccatura' else [.25,.25,.5] if mode in ('mordent','upper_mordent') else [1/len(seq)]*len(seq));cursor=st
    for pt,w in zip(seq,weights):events.append(dict(event,pitch=pt,frequency=freq[pt],start=cursor,duration=dur*w*.97));cursor+=dur*w
   else:events.append(event)
   q+=span;vi+=1
  if accomp:
   for pt in accomp[bi]:events.append({'pitch':pt,'frequency':freq[pt],'start':start,'duration':grid[-1]*.95,'gain':.035,'visualIndex':vi-len(bar)})
  elapsed+=grid[-1]
 # A caesura suspends the musical timeline, including the click, before its marked entry.
 # Two seconds is an explicit teaching realization, not a notation rule.
 pauses=[]
 for index in reversed([i for i,e in enumerate(flatall) if e.get('mark')=='//']):
  cut=next(e['start'] for e in events if e['visualIndex']==index)
  pause=float(style.get('caesuraSeconds',2.0))
  for event in events:
   if event['start']>=cut-1e-8:event['start']+=pause
   elif event['start']+event['duration']>cut:event['duration']=max(0,cut-event['start'])
  for pulse in pulses:
   if pulse['start']>=cut-1e-8:pulse['start']+=pause
  pauses=[dict(x,start=x['start']+pause) for x in pauses]
  pauses.insert(0,{'start':cut,'duration':pause,'kind':'caesura'})
  elapsed+=pause
 v['audio']={'dynamicGainCeiling':.6 if style.get('dynamic') or mode in ('cresc','dim','swell','subito','subito_f') else .3,'preserveTempo':bool(style.get('tempo') or style.get('mode') in ['rit','accel','riten','rubato']),'readingDurations':[e['dur'] for bar in bars for e in bar],'authoredTempo':True,'bpm':bpm,'duration':elapsed,'stops':[elapsed],'events':events,'pulses':pulses,'pauses':pauses}
 keyid='reading-expression-'+hashlib.sha256(json.dumps(d,sort_keys=True).encode()).hexdigest()[:20];assets[keyid]=v;d['vector']=keyid
 manifest.append({'title':es,'meter':meter,'bars':len(bars),'rows':len(rows),'vector':keyid,'style':style,'key':key,'destination':keyAfter,'duration':elapsed})
 return [h(es,en),d]

def load(id):return json.loads((R/f'local-artifacts/solfeo-course/book-audit/local-solfeo-{id}.json').read_text())
def save(id,book):
 used={}
 def walk(x):
  if isinstance(x,dict):
   if x.get('vector'):used[x['vector']]=assets.get(x['vector'],book.get('vectors',{}).get(x['vector']))
   for k,v in x.items():
    if k!='vectors':walk(v)
  elif isinstance(x,list):
   for v in x:walk(v)
 walk(book);book['vectors']=used;assert all(used.values())
 for folder,prefix in [('solfeo-course/book-audit','local-solfeo-'),('solfeo-infantil-course/books','local-solfeo-kids-')]:
  path=R/'local-artifacts'/folder/(prefix+id+'.json');backup=BACK/(prefix+id+'.json')
  if not backup.exists():backup.write_bytes(path.read_bytes())
  original=json.loads(path.read_text());out=copy.deepcopy(book);out['id']=original['id'];out['nextHref']=original.get('nextHref');path.write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n')

def question(es,en,answer,wrong,why,whyen,model=None,audio=False):
 choices=[answer]+wrong;return {'question_es':es,'question_en':en,'choices':[{'es':a,'en':b} for a,b in choices],'correct':0,'explanation_es':why,'explanation_en':whyen,**({'_model':model,'_audio':audio} if model else {})}
MEDIA=R/'public/local-course-assets/solfeo/reading-expression';MEDIA.mkdir(parents=True,exist_ok=True)
def finalize(qs,prefix):
 for i,q in enumerate(qs):
  turn=i%len(q['choices']);q['choices']=q['choices'][-turn:]+q['choices'][:-turn] if turn else q['choices'];q['correct']=turn
  model=q.pop('_model',None);audio=q.pop('_audio',False)
  if not model:continue
  v=assets[model['vector']];name=f'{prefix}-{i+1}';url='/local-course-assets/solfeo/reading-expression/'+name
  if not audio:
   (MEDIA/(name+'.svg')).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {v["width"]} {v["height"]}">'+v['svg']+'</svg>');q['image_url']=url+'.svg'
  else:
   a=v['audio'];rate=16000;out=[0.]*round(a['duration']*rate)
   for e in a['events']:
    if e['gain']==0:continue
    start=round(e['start']*rate);count=round(e['duration']*rate)
    for j in range(min(count,len(out)-start)):
     sec=j/rate;env=min(1,sec/.008)*min(1,(count-j)/rate/.018);out[start+j]+=(e.get('gainAfterAttack',e['gain']) if sec>.08 else e['gain'])*env*(math.sin(2*math.pi*e['frequency']*sec)+.15*math.sin(4*math.pi*e['frequency']*sec))
   with wave.open(str(MEDIA/(name+'.wav')),'wb') as f:f.setparams((1,2,rate,0,'NONE','not compressed'));f.writeframes(b''.join(struct.pack('<h',round(max(-.98,min(.98,x))*32767)) for x in out))
   q['audio_url']=url+'.wav';q['metronome']={'bpm':a['bpm'],'beatTimes':[pulse['start'] for pulse in a['pulses']]}
 return qs

# 6.1: retain original readings; add a deliberately graded sequence.
b=load('m02-c07');old=BACK/'local-solfeo-m02-c07.json'
if old.exists():b=json.loads(old.read_text())
for pg in b['pages']:
 for d in pg['blocks']:
  if d.get('kind')=='score':
   changed=False
   for row in d.get('rows',[]):
    if row.get('meter') in ['C','common','c'] or row.get('meterSymbol'):
     row['meter']='4/4';row.pop('meterSymbol',None);changed=True
   if changed:
    k=api['vector'](d);b['vectors'][d['vector']]['svg']=api['assets'][k]['svg']
sequence=[('C','4/4',0),('C','3/4',0),('G','2/4',1),('F','4/4',1),('G','6/8',1),('D','3/4',2),('Bb','4/4',2),('A','2/4',2),('Eb','6/8',2),('F','3/4',3),('Ab','4/4',3),('D','2/4',3),('Bb','6/8',3),('Eb','4/4',3)]
for i,(key,meter,level) in enumerate(sequence):
 es=f'Lectura progresiva {i+1} · {KEYS[key][1]} mayor · {meter}';en=f'Progressive reading {i+1} · {key} major · {meter}'
 intro=p('Observa la armadura y escucha la preparación. Canta las tres líneas como una sola frase de doce compases. Mantén el pulso durante los silencios; las figuras breves subdividen el tiempo, no aceleran el tempo. El último compás descansa en la tónica. Repite después sin el modelo.','Read the key signature and listen to the count-in. Sing all three systems as one twelve-measure reading. Keep the beat through rests; shorter notes subdivide the beat without speeding up. The final measure rests on the tonic. Then repeat independently.')
 reading_bars=melody(meter,key,12,level,i)
 if i==9:  # Current page 12: keep triplets; replace each sextuplet by four regular sixteenths.
  for bi,bar in enumerate(reading_bars):
   revised=[];j=0
   while j<len(bar):
    if bar[j].get('tuplet')==[6,4]:
     group=bar[j:j+6]
     for k in (0,2,4,5):
      event=copy.deepcopy(group[k]);event.pop('tuplet',None);revised.append(event)
     j+=6
    else:revised.append(bar[j]);j+=1
   reading_bars[bi]=revised
 b['pages'].append(page(es,en,[intro]+score(es,en,meter,reading_bars,key,bpm=60)))
# Consolidate the simple source readings before the rhythmic progression.
retained=b['pages'][:7];new=b['pages'][7:];preparatory=[]
for index,source_pages in enumerate([retained[:1],retained[1:3],retained[3:5],retained[5:7]]):
 bars=[copy.deepcopy(bar) for pg in source_pages for diagram in pg['blocks'] for row in diagram.get('rows',[]) for bar in row.get('bars',[])]
 # User-selected systems refer to the original four-bar layout, before removal.
 if index==0:bars=bars[:16]  # page 2: close at the whole-note C in system four
 if index==1:bars=[bar for system in (0,2,5) for bar in bars[system*4:system*4+4]]  # page 3: keep systems 1, 3 and 6
 if index==1:bars[8][0]['pitch']='G4'  # page 3, system three: G4 half note
 if index==2:
  bars=bars[:16]  # page 4: retain only the first four systems
  for bar in bars[:-1]:
   last_pitch=next((event['pitch'] for event in reversed(bar) if not event.get('rest') and event.get('pitch')),'C4')
   bar.append(n(2,last_pitch))  # complete the second group of two quarter-note beats
  bars[-1]=[n(1,'C4',True)]  # six beats held on the final tonic
 es=f'Lectura inicial {index+1} · Figuras básicas y silencios';en=f'Opening reading {index+1} · Basic values and rests'
 meter='6/4' if index==2 else '4/4'
 if index==2:es+=' · 6/4 (4 + 2)';en+=' · 6/4 (4 + 2)'
 blocks=score(es,en,meter,bars,'C',bpm=60)
 for block in blocks:
  if block.get('authoredReading'):block['preservedReading']=True
 if index==2:
  initial_intro=p('En esta lectura el compás de 6/4 se organiza en dos grupos: cuatro tiempos de negra y después dos, dentro del mismo compás. Cuenta uno, dos, tres, cuatro; uno, dos. La negra mantiene el pulso a 75 BPM. Escucha seis clics de preparación y lee los cuatro pentagramas de forma continua. Sostén el Do4 final durante seis tiempos, hasta la doble barra final.','In this reading, each 6/4 measure has two groups: four quarter-note beats followed by two, within the same measure. Count one, two, three, four; one, two. Keep the quarter-note beat at 75 BPM. Listen to six count-in clicks and read all four systems continuously. Hold the final C4 for six beats, up to the final double bar.')
 else:initial_intro=p('Lee los pentagramas de forma continua. Mantén cuatro pulsos por compás durante las redondas, blancas, negras y silencios. Una sola reproducción recorre toda la lectura hasta la doble barra final.','Read the systems continuously. Keep four beats per measure through whole, half and quarter notes and rests. One playback follows the entire reading to its final double bar.')
 preparatory.append(page(es,en,[initial_intro]+blocks))
# Remove former UI pages 5–7: opening reading four and the first two progressive readings.
b['pages']=preparatory[:3]+[pg for i,pg in enumerate(new) if i>=2 and i not in (10,13)]  # remove current UI pages 13 and 16 together
b.update(practice=[],questions=[],lessonOnly=True,replaceLegacyQuiz=True,sharedPlaybackControls=True);save('m02-c07',b)

# 6.2: departure and arrival each receive a real cadential phrase.
def modmodel(source,dest,kind='direct',level=1,seed=0,annotate=True):
 bars=melody('4/4',source,4,level,seed)+melody('4/4',dest,4,level,seed+2);labels={};accomp=None
 bars[2]=[n(2,pitch(source,4)),n(4,pitch(source,1)),n(4,pitch(source,-1))]
 bars[6]=[n(2,pitch(dest,4)),n(4,pitch(dest,1)),n(4,pitch(dest,-1))]
 if kind=='chromatic':
  # Source tonic is heard first; its raised fourth becomes the destination leading tone.
  bars[2]=[n(2,pitch(source,3)),n(4,pitch(dest,-1)),n(4,pitch(dest,1))]
  bars[3]=[n(2,pitch(dest,4)),n(4,pitch(dest,1)),n(4,pitch(dest,-1))]
 if kind=='pivot':
  assert source=='C' and dest=='G'
  patterns=[[0,2,4,2],[3,5,3,0],[5,0,2,5],[1,3,5,6],[0,2,4,2],[3,2,1,0],[1,4,1,-1],[0]]
  bars=[]
  for i,degrees in enumerate(patterns):
   k=source if i<3 else dest
   if i==3:bar=[n(4,x) for x in ['D4','F#4','A4','C5']]
   elif i==7:bar=ending('4/4',dest)
   else:bar=[n(4,pitch(k,d)) for d in degrees]
   bars.append(bar)
  accomp=[['C3','E3','G3'],['F3','A3','C4'],['A3','C4','E4'],['D3','F#3','A3','C4'],['G3','B3','D4'],['C3','E3','G3'],['D3','F#3','A3','C4'],['G3','B3','D4']]
  if annotate:labels={0:('Do: I','C: I'),1:('Do: IV','C: IV'),2:('Lam: vi de Do = ii de Sol','Am: vi in C = ii in G'),3:('Re7: V7 de Sol','D7: V7 in G'),4:('Sol: nueva tónica','G: new tonic'),6:('Re7 → Sol','D7 → G')}
 elif annotate:
  labels={0:(f'Tónica: {KEYS[source][1]}',f'Tonic: {source}'),4:(f'Nuevo centro: {KEYS[dest][1]}',f'New centre: {dest}'),7:('Reposo en la nueva tónica','New tonic arrival')}
  if kind=='chromatic':labels[2]=('Alteración: nueva sensible','Alteration: new leading tone');labels[3]=('Dominante de llegada','Destination dominant')
 # A change of key signature starts system two; accidentals before it prepare chromatic motion.
 es=f'{KEYS[source][1]} mayor → {KEYS[dest][1]} mayor';en=f'{source} major → {dest} major'
 if source=='C' and dest=='F' and kind=='direct' and annotate:
  bars[3]=[n(4,pt) for pt in ['C5','Bb4','A4','G4']]
  bars[4][0]['pitch']='F4';bars[4][1]['pitch']='G4'
  labels[3]=('Alteración accidental: Si♭','Accidental: B♭')
 if source=='G' and dest=='D' and kind=='chromatic' and annotate and seed==2:
  bars[0][6]['pitch']='F#4';bars[2][0]['pitch']='G4'
  labels={(2,0):('Tónica: Sol','Tonic: G'),(2,1,12):('Nueva alteración: Do♯','New accidental: C♯'),(3,2):('Do♯ resuelve en Re','C♯ resolves to D'),4:('Nuevo centro tonal: Re','New tonal centre: D'),7:('Reposo en la nueva tónica: Re','Rest on the new tonic: D')}
 if source=='D' and dest=='A' and kind=='chromatic' and annotate and seed==3:
  bars[0][0]['pitch']='D4';bars[4][0]['pitch']='A4'
  labels={0:('Tónica: Re','Tonic: D'),(2,1,12):('Nueva alteración: Sol♯','New accidental: G♯'),(3,2):('Sol♯ resuelve en La','G♯ resolves to A'),4:('Nuevo centro tonal: La','New tonal centre: A'),7:('Reposo en la nueva tónica: La','Rest on the new tonic: A')}
 if source=='Bb' and dest=='Eb' and kind=='direct' and annotate and seed==4:
  bars[5][0]['pitch']='G4';bars[5][4]['pitch']='C5'
 if source=='Eb' and dest=='Ab' and kind=='direct' and annotate and seed==5:
  bars[2][1]['pitch']='G4';bars[2][2]['pitch']='Bb4'
  bars[3]=[n(2,'C5'),n(4,'Ab4'),n(4,'Db5')]
  bars[6][2]['pitch']='C5'
 special=source=='C' and dest=='G' and kind=='chromatic' and annotate
 if special:
  bars[3][0]['pitch']='G4';bars[4][0]['pitch']='G4'
  labels[3]=('Nueva tónica: Sol','New tonic: G')
  labels[4]=('Se reafirma la tónica: Sol','Tonic reaffirmed: G')
  labels[7]=('Reposo en la nueva tónica: Sol','Rest on the new tonic: G')
 return score(es,en,'4/4',bars,source,60,labels=labels,keyAfter=dest,accomp=accomp,keyChangeBar=3 if special else 4)
b=load('m07-c02');original=json.loads((BACK/'local-solfeo-m07-c02.json').read_text()) if (BACK/'local-solfeo-m07-c02.json').exists() else copy.deepcopy(b)
intro=[
 p('La <b>modulación</b> es el paso de una tonalidad a otra. En solfeo, eso significa que <b>cambia la nota que el oído reconoce como tónica</b>, es decir, como punto de reposo y referencia para entonar los demás grados. La armonía ayuda a establecer esa nueva tónica, generalmente mediante una cadencia.','<b>Modulation</b> is the move from one key to another. In solfège, this means that <b>the note the ear recognizes as the tonic changes</b>: the point of rest and reference for singing the other scale degrees. Harmony helps establish that new tonic, generally through a cadence.'),
 p('Cuando una modulación se escribe con una nueva armadura, en este curso colocamos una <b>doble barra fina</b> justo antes del cambio. Son dos líneas verticales del mismo grosor. Si la nueva armadura comienza en el pentagrama siguiente, busca las dos líneas al final del anterior. Mantén el pulso y sigue leyendo las notas con la nueva armadura. También puedes oír una modulación escrita con alteraciones accidentales.','When a modulation is written with a new key signature, this course places a <b>thin double barline</b> immediately before the change. Both vertical lines have the same weight. If the new signature begins on the next system, look for the two lines at the end of the preceding system. Keep the pulse and read on in the new key. A modulation can also be written with accidentals.'),
 h('Qué no basta para demostrarla','What is not enough to demonstrate it'),
 p('Una nota alterada puede ser un adorno cromático o pertenecer a una dominante secundaria. Una <b>tonicización</b> destaca momentáneamente otro acorde sin establecer una nueva tonalidad de manera comparable. No existe un número fijo de compases que convierta por sí solo una tonicización en modulación.','An altered note may be a chromatic embellishment or belong to a secondary dominant. <b>Tonicization</b> briefly highlights another chord without comparably establishing a new key. No fixed number of measures alone turns tonicization into modulation.'),
 p('Aquí empezamos por cambios entre tonalidades próximas y por cambios directos de frase. No existe un único destino obligatorio: el compositor elige. Para reconocer el cambio, escucha la sensible y la cadencia que afirman la nueva tónica.','We begin with nearby keys and direct changes between phrases. There is no mandatory destination: the composer chooses. Listen for the leading tone and cadence that establish the new tonic.'),
]
b['pages']=[page('6.2 · Modulación en la lectura musical','6.2 · Modulation in music reading',intro)]
configs=[('C','G','chromatic'),('C','F','direct'),('G','D','chromatic'),('D','A','chromatic'),('Bb','Eb','direct'),('Eb','Ab','direct')]
modmodels=[]
for i,(src,dst,kind) in enumerate(configs):
 explanation={'direct':('La primera frase concluye en su tonalidad. La siguiente comienza directamente en el nuevo centro. Observa la nueva armadura al comienzo de la segunda línea y escucha su cadencia final: el cambio de armadura ayuda a leer, pero es la afirmación de la nueva tónica la que establece la modulación.','The first phrase closes in its key. The next begins directly in the new centre. Observe the new key signature in system two and listen to its closing cadence: notation helps reading, but the new tonic must be established musically.'),'chromatic':('La primera parte presenta el tono de salida. Una alteración introduce la sensible del nuevo tono; después, la dominante prepara su tónica. Las alteraciones se escriben dentro del compás antes de cambiar la armadura en la segunda línea. Canta primero la sensible y su resolución; después escucha la frase completa.','The opening establishes the departure key. An accidental introduces the new leading tone; its dominant prepares the new tonic. Accidentals appear within the measure before the key signature changes in system two. Sing the leading-tone resolution first, then listen to the complete phrase.'),'pivot':('La menor se escucha una sola vez: es el sexto grado de Do mayor y puede reinterpretarse como segundo grado de Sol mayor. Re7 contiene Fa sostenido y conduce a Sol. Las letras señalan los acordes; el acompañamiento digital toca esos acordes bajo la melodía. El pivote conecta ambos contextos y la cadencia confirma el nuevo centro.','A minor sounds once: it is vi in C major and can be reinterpreted as ii in G major. D7 contains F sharp and resolves to G. Chord labels identify the digital accompaniment beneath the melody. The pivot connects both contexts; the cadence confirms the new centre.')}[kind]
 if i==0:explanation=('El Fa sostenido del tercer compás prepara el cambio. En el cuarto compás entra Sol4 como nueva tónica y comienza la armadura de Sol mayor, con Fa sostenido, precedida por dos barras finas. El quinto compás vuelve a comenzar en Sol4 y reafirma la tónica. La armadura se repite al inicio del segundo pentagrama como recordatorio; el cambio ya ocurrió en el compás cuatro. La lectura termina en reposo sobre Sol.','F sharp in measure three prepares the change. In measure four, G4 enters as the new tonic and the G major key signature, with F sharp, begins after a thin double barline. Measure five starts on G4 again, reaffirming the tonic. The signature is repeated at the start of the second system as a reminder; the change already occurred in measure four. The reading ends at rest on G.')
 if i==1:explanation=('El cuarto compás presenta cuatro negras: Do5, Si bemol4, La4 y Sol4. El Si bemol se escribe como alteración accidental y prepara la llegada a Fa mayor. El quinto compás comienza con las corcheas Fa4 y Sol4, seguidas de Fa4 blanca. Aquí aparece la nueva armadura de Fa mayor, con Si bemol. Escucha la llegada a Fa y el reposo final en esa tónica.','Measure four contains four quarter notes: C5, B-flat4, A4 and G4. B flat is written as an accidental and prepares the arrival in F major. Measure five begins with eighth notes F4 and G4 followed by a half-note F4. The new F major key signature, with B flat, appears here. Listen to the arrival on F and the final rest on that tonic.')
 blocks=modmodel(src,dst,kind,1 if i<2 else 2,i);modmodels.append(blocks[-1]);label={'direct':('Cambio directo','Direct modulation'),'chromatic':('Preparación cromática','Chromatic preparation'),'pivot':('Acorde pivote','Pivot chord')}[kind]
 if i==1:label=('Preparación del cambio','Preparing the change')
 b['pages'].append(page(f'{label[0]} · {KEYS[src][1]} a {KEYS[dst][1]}',f'{label[1]} · {src} to {dst}',[p(*explanation)]+blocks))
b['practice']=[]
for i,(src,dst,kind) in enumerate(configs[:6]):
 title=f'Rutina {i+1} · {KEYS[src][1]} mayor a {KEYS[dst][1]} mayor'
 b['practice'].append(page(title,f'Routine {i+1} · {src} major to {dst} major',[p('Escucha el tono inicial y canta la primera frase. Conserva el pulso al pasar al tono indicado; escucha la nueva sensible y sostén la tónica final. Repite con el modelo y después sin él.','Listen to the starting key and sing the first phrase. Keep the beat through the indicated change; listen for the new leading tone and sustain the final tonic. Repeat with the model, then independently.')]+modmodel(src,dst,kind,2,i+5)))
qs=[]
for i,(src,dst,kind) in enumerate(configs[:6]):
 model=modmodel(src,dst,kind,1,i,False)[-1]
 qs.append(question(f'En este ejemplo de 4/4, cuatro tiempos de negra por compás, la referencia inicial es {KEYS[src][1]} mayor. ¿En qué tonalidad descansa el compás octavo?',f'In this 4/4 example, four quarter-note beats per measure, the starting reference is {src} major. Which key is established in measure eight?',(f'{KEYS[dst][1]} mayor',f'{dst} major'),[(f'{KEYS[src][1]} mayor',f'{src} major'),('La menor','A minor')],f'La cadencia final afirma {KEYS[dst][1]} mayor; no basta con detectar una alteración.',f'The final cadence establishes {dst} major; an isolated accidental is insufficient.',model,i%2==0))
qs+=[question('¿Qué distingue una modulación de una alteración aislada?','What distinguishes modulation from an isolated accidental?',('La afirmación de una nueva tónica','Establishing a new tonic'),[('La presencia de cualquier sostenido','Any sharp sign'),('Una nota más aguda','A higher note')],'La nueva tonalidad debe reconocerse en el contexto y su llegada.','The new key must be established by context and arrival.'),question('En Do mayor → Sol mayor, ¿por qué La menor puede actuar como pivote?','In C major → G major, why can A minor be a pivot?',('Pertenece a ambas tonalidades con funciones distintas','It belongs to both keys with different functions'),[('Es la tónica de ambas','It is the tonic of both'),('Cambia de sonido al reinterpretarlo','Its sound changes when reinterpreted')],'La menor es vi en Do y ii en Sol; el acorde se toca una sola vez.','A minor is vi in C and ii in G; the chord is played once.')]
modquestions=finalize(qs,'modulation')
b.update(title='6.2 · Modulación en la lectura musical',practice=[],questions=[],practicePerTab=True,replaceLegacyQuiz=True,sharedPlaybackControls=True,lessonOnly=True);save('m07-c02',b)

# Each expression entry: term, ES explanation, EN explanation, audible/engraved settings.
DYNAMICS=[
 ('ppp · pianississimo','Intensidad muy, muy suave. Conserva una emisión clara: suave no significa sin apoyo. Es una indicación relativa al contexto, no un volumen fijo.','Very, very soft. Keep a clear supported sound. This is relative to context, not a fixed volume.',{'dynamic':'ppp'}),
 ('pp · pianissimo','Muy suave; escucha el contraste con piano manteniendo las mismas alturas y duraciones.','Very soft; compare it with piano while preserving pitches and note values.',{'dynamic':'pp'}),
 ('p · piano','Suave. La intensidad disminuye, pero el pulso y la duración escrita se mantienen.','Soft. Intensity decreases, but the beat and written duration remain unchanged.',{'dynamic':'p'}),
 ('mp · mezzopiano','Moderadamente suave, entre piano y mezzoforte en esta gradación.','Moderately soft, between piano and mezzoforte in this progression.',{'dynamic':'mp'}),
 ('mf · mezzoforte','Moderadamente fuerte. Sirve aquí como referencia intermedia de intensidad.','Moderately loud. Here it provides a middle reference level.',{'dynamic':'mf'}),
 ('f · forte','Fuerte. Busca una sonoridad firme sin convertir cada nota en un acento ni acelerar.','Loud. Seek a firm sound without accenting every note or accelerating.',{'dynamic':'f'}),
 ('ff · fortissimo','Muy fuerte; mantiene la claridad y el control del sonido.','Very loud; retain clarity and control.',{'dynamic':'ff'}),
 ('fff · fortississimo','Muy, muy fuerte. La gradación depende del instrumento, del conjunto y del estilo.','Very, very loud. The level depends on instrument, ensemble and style.',{'dynamic':'fff'}),
 ('Crescendo · regulador que se abre','Aumenta gradualmente la intensidad durante el tramo señalado. El regulador se abre hacia la derecha; no indica acelerar.','Gradually increase intensity over the marked span. The hairpin opens to the right; it does not mean accelerate.',{'mode':'cresc'}),
 ('Diminuendo / decrescendo','Disminuye gradualmente la intensidad. El regulador se cierra hacia la derecha; el pulso continúa estable.','Gradually decrease intensity. The hairpin closes to the right; keep the beat steady.',{'mode':'dim'}),
 ('Subito piano','Cambia de fuerte a suave de manera inmediata, no mediante un regulador progresivo.','Change from loud to soft immediately, rather than gradually.',{'mode':'subito'})]
DYNAMICS += [
 ('Forte-piano · fp','Ataque fuerte seguido inmediatamente de suave.','Loud attack immediately followed by soft.',{'dynamic':'fp'}),
 ('Sforzando · sfz','Énfasis súbito en la primera nota; después vuelve a la intensidad de contexto.','Sudden emphasis on the first note, then return to the contextual level.',{'dynamic':'sfz'}),
 ('Forzando · fz','Refuerzo enérgico localizado en la primera nota.','Localized forceful emphasis on the first note.',{'dynamic':'fz'}),
 ('Rinforzando · rfz','Refuerza aquí la primera nota; en otras partituras puede abarcar un pasaje.','Reinforce the first note here; other scores may apply it to a passage.',{'dynamic':'rfz'}),
 ('Subito forte','Pasa de suave a fuerte de manera inmediata.','Change immediately from soft to loud.',{'mode':'subito_f'}),
 ('Crescendo y diminuendo','Aumenta de piano a forte y después vuelve gradualmente a piano en el mismo pentagrama. Mantén estable el pulso.','Increase from piano to forte, then gradually return to piano on the same staff. Keep a steady beat.',{'mode':'swell'}),
 ('Contraste · piano y forte','Reconoce dos niveles de intensidad en una misma frase, con un cambio inmediato de piano a forte.','Recognize two intensity levels in one phrase, changing immediately from piano to forte.',{'mode':'subito_f'})]
ACCENTS=[
 ('Acento >','Destaca el ataque de la nota marcada respecto a su entorno. No cambia por sí solo su valor ni convierte el tiempo débil en un tiempo fuerte real.','Emphasize the marked attack relative to its surroundings. It does not itself change duration or relocate the metrical beat.',{'mark':'accent'}),
 ('Marcato ^','Indica una ejecución especialmente marcada. Su intensidad y separación dependen del estilo; no equivale a duplicar la duración.','Indicates a strongly marked execution. Strength and separation depend on style; it does not double duration.',{'mark':'marcato'}),
 ('Sforzando · sfz','Un refuerzo súbito y localizado del sonido. Después se recupera la intensidad de contexto; no es un crescendo.','A sudden localized emphasis. Afterwards return to the contextual level; it is not a crescendo.',{'dynamic':'sfz'}),
 ('Forte-piano · fp','Ataque fuerte seguido inmediatamente de una intensidad suave. En este modelo se oye el contraste entre el inicio y la continuación.','A loud attack immediately followed by softness. This model contrasts the opening with its continuation.',{'dynamic':'fp'}),
 ('Acento y pulso','Un acento expresivo puede caer entre apoyos métricos. Mantén la cuenta mientras destacas solamente las notas señaladas.','An expressive accent can occur between metrical beats. Keep counting while emphasizing only marked notes.',{'mark':'accent'})]
# Scope of dynamic markings: a sudden onset does not imply a one-note duration.
def dynamic_scope(settings):
 d=settings.get('dynamic');mode=settings.get('mode')
 if d in ('ppp','pp','p','mp','mf','f','ff','fff'):
  return ('Este matiz establece el nivel de referencia desde su aparición hasta otra indicación que lo modifique; puede abarcar varias notas o frases. No prescribe un volumen mecánicamente idéntico en cada nota.','This marking establishes the reference level until another direction modifies it; it may span several notes or phrases. It does not demand mechanically identical loudness on every note.')
 if mode in ('subito','subito_f'):
  return ('Subito indica que el cambio es inmediato, no que dure una sola nota. El nuevo piano o forte continúa como referencia hasta otra indicación o cambio de contexto.','Subito means the change is immediate, not that it lasts for only one note. The new piano or forte remains the reference until another direction or contextual change.')
 if d=='pf':
  return ('El sonido comienza suave y pasa inmediatamente a fuerte; no es un crescendo gradual. En estos modelos digitales el cambio ocurre dentro de la primera nota sostenida y el forte continúa después. La realización depende del instrumento: un piano acústico no puede aumentar una nota ya atacada sin volver a pulsarla.','The sound begins softly and immediately becomes loud; this is not a gradual crescendo. In these digital models the change occurs within the first sustained note and forte continues afterwards. Realization depends on the instrument: an acoustic piano cannot increase a struck note without restriking it.')
 if d=='fp':
  return ('El ataque fuerte es puntual, pero el piano que sigue no tiene por qué terminar con esa nota: queda como referencia hasta otra indicación. En un sonido sostenido puede oírse el paso de fuerte a suave dentro de la misma nota, según el instrumento.','The loud attack is local, but the following piano need not end with that note: it remains the reference until another direction. On a sustained sound the loud-to-soft change may occur within the same note, depending on the instrument.')
 if d in ('sfz','fz'):
  return ('Se aplica normalmente a la nota o acorde señalado. Después se retoma el matiz del contexto; no establece por sí solo un forte para toda la frase. La fuerza del énfasis depende del estilo y del matiz que lo rodea.','It normally applies to the marked note or chord. Afterwards the contextual dynamic resumes; it does not itself establish forte for the whole phrase. The strength of the emphasis depends on style and the surrounding dynamic.')
 if d=='rfz':
  return ('Rinforzando no se limita siempre a una nota: puede reforzar una nota, un acorde o un pasaje. Su alcance se interpreta por la colocación, el contexto y el estilo. Este modelo demuestra un refuerzo puntual en la primera nota.','Rinforzando is not always limited to one note: it may reinforce a note, chord or passage. Placement, context and style determine its scope. This model demonstrates local reinforcement on the first note.')
 return None
def dynamic_note(settings):
 scope=dynamic_scope(settings)
 return [p('<b>Alcance del matiz:</b> '+scope[0],'<b>Scope of the marking:</b> '+scope[1])] if scope else []

TEMPO=[
 ('Largo','Aire amplio y lento. Las palabras de tempo orientan carácter y movimiento; no fijan por sí solas una cifra universal de BPM.','Broad and slow. Tempo words suggest character and motion; they do not prescribe one universal BPM.',{'tempo':'Largo','bpm':48}),
 ('Adagio','Lento y reposado. En esta demostración la negra es la referencia de pulso; observa cómo se conservan las proporciones de las figuras.','Slow and unhurried. Here the quarter is the beat; note-value proportions remain unchanged.',{'tempo':'Adagio','bpm':56}),
 ('Andante','Movimiento de paso tranquilo. El número de metrónomo especifica la velocidad concreta de este ejemplo.','At a walking pace. The metronome number specifies this example’s exact speed.',{'tempo':'Andante','bpm':72}),
 ('Moderato','Movimiento moderado. Compara la misma célula con los ejemplos lentos y rápidos.','Moderate pace. Compare the same motif with slower and faster models.',{'tempo':'Moderato','bpm':92}),
 ('Allegro','Movimiento rápido, frecuentemente asociado a un carácter vivo. El carácter no sustituye la precisión rítmica.','Fast, often lively. Character does not replace rhythmic precision.',{'tempo':'Allegro','bpm':120}),
 ('Vivace y Presto','Vivace sugiere vivacidad y Presto gran rapidez. No deben memorizarse como velocidades idénticas para todas las obras. Este modelo muestra Vivace.','Vivace suggests liveliness and Presto great speed. Neither means an identical speed in every work. This model demonstrates Vivace.',{'tempo':'Vivace','bpm':144}),
 ('Presto','Muy rápido. Escucha la unidad de pulso, no intentes convertir cada subdivisión en un nuevo tiempo principal.','Very fast. Hear the beat unit rather than treating every subdivision as a main beat.',{'tempo':'Presto','bpm':168}),
 ('Ritardando / rallentando y a tempo','Disminuye progresivamente la velocidad. A tempo recupera la velocidad anterior. Los matices entre ritardando y rallentando dependen del contexto; ambos se distinguen de bajar el volumen.','Gradually slow down. A tempo restores the previous speed. Nuances between ritardando and rallentando depend on context; neither means reducing volume.',{'mode':'rit','tempo':'Andante'}),
 ('Accelerando y a tempo','Aumenta gradualmente la velocidad sin cambiar la relación entre las figuras. A tempo recupera el pulso de partida.','Gradually speed up while retaining note-value proportions. A tempo restores the starting pulse.',{'mode':'accel','tempo':'Andante'}),
 ('Ritenuto','Retén el movimiento de manera más inmediata que un ritardando gradual. La extensión la señala el contexto; aquí a tempo indica la recuperación.','Hold back more immediately than a gradual ritardando. Context determines its span; a tempo marks the return here.',{'mode':'riten','tempo':'Andante'}),
 ('Rubato','Flexibilidad expresiva del tiempo, coordinada con la frase y el acompañamiento. Aquí se oye una pequeña compensación entre pulsos más largos y más cortos; es una demostración, no una fórmula obligatoria.','Expressive flexibility coordinated with phrase and accompaniment. Here slightly longer and shorter beats compensate; this demonstration is not a mandatory formula.',{'mode':'rubato','tempo':'Andante'})]
ARTICULATION=[
 ('Ligadura de articulación y ejecución legato','La curva es la ligadura de articulación; legato es la manera de ejecutarla: conectar las notas sin separaciones perceptibles. La palabra legato también puede escribirse como indicación. Cada nota conserva su altura y duración.','The curve is a slur; legato is the manner of execution: connect notes without perceptible gaps. The word legato can also appear as a written direction. Each note retains its pitch and duration.',{'mode':'legato'}),
 ('Staccato · picado','El punto indica sonido corto y separado. En una sola voz suele ir del lado de la cabeza, opuesto a la plica: debajo si la plica sube y encima si baja. Puede entrar en un espacio del pentagrama, nunca sobre una línea. No se confunde con el puntillo situado a la derecha, que añade duración. El grado de separación depende del contexto.','A dot indicates detached sound. In one voice it usually sits on the notehead side, opposite the stem: below an up-stem and above a down-stem. It may occupy a staff space, never a line. It differs from an augmentation dot to the right, which adds duration. Separation depends on context.',{'mark':'staccato'}),
 ('Tenuto','La rayita pide sostener o dar pleno valor a la nota según el contexto; no añade una duración matemática como el puntillo.','The short line asks for sustained or full-value delivery according to context; it does not mathematically add duration like a dot.',{'mark':'tenuto'}),
 ('Portato','Los puntos bajo una ligadura indican notas suavemente reiteradas, con pequeñas separaciones dentro de la frase. No es portamento: no se desliza la altura entre notas.','Dots under a slur indicate gently reiterated notes with small separations within a phrase. This is not portamento: pitch does not slide between notes.',{'mode':'portato'}),
 ('Ligadura de fraseo','La curva superior abarca una idea musical de varios compases. Las curvas cortas indican grupos de articulación dentro de esa frase. Frasear no exige eliminar toda separación: el ejemplo deja una pequeña separación entre grupos y mantiene la dirección de la frase.','The upper curve spans a musical idea across several measures. Short curves show articulation groups within that phrase. Phrasing does not require eliminating every gap: this example leaves a small separation between groups while preserving the phrase direction.',{'mode':'phrase'})]
PHRASING=[
 ('Fraseo','Organiza la melodía en unidades con dirección y reposo. Una ligadura puede señalar una frase o una articulación; su alcance debe interpretarse con el contexto musical.','Organize melody into units with direction and repose. A slur may indicate a phrase or articulation; interpret its scope in context.',{'mode':'phrase'}),
 ('Respiración · coma','La coma señala dónde tomar aire o separar brevemente. En este modelo se abrevia el final de la nota anterior y se conserva el pulso: no se añade automáticamente un tiempo.','The comma marks a breath or brief separation. Here the preceding note is shortened while the beat is preserved: no extra beat is automatically added.',{'mode':'breath'}),
 ('Cesura · doble trazo','Señala una interrupción de la continuidad. La duración depende de la obra y del director. En estos modelos se suspenden el sonido y el clic durante unos dos segundos antes de continuar. Es una duración didáctica, no un mínimo obligatorio ni un valor fijo de silencio.','Marks a break in continuity. Duration depends on the work and conductor. These models suspend sound and click for about two seconds before continuing. This is a teaching duration, not a required minimum or fixed rest value.',{'mode':'caesura'}),
 ('Calderón · fermata','Prolonga una nota o un silencio más allá de su valor escrito; suspende la regularidad del movimiento. Su duración se decide interpretativamente. Aquí el último pulso se alarga para hacer audible el efecto, no como regla universal.','Holds a note or rest beyond its written value and suspends regular motion. Duration is interpretive. Here the last beat is lengthened to demonstrate the effect, not as a universal rule.',{'mode':'fermata'}),
 ('Respirar sin perder la continuidad','Prepara el aire antes del siguiente ataque y conserva la dirección de la frase. Respiración y calderón son señales distintas: no toda respiración detiene el pulso.','Prepare breath before the next attack and preserve phrase direction. Breath marks and fermatas differ: not every breath stops the beat.',{'mode':'breath'})]
ORNAMENTS=[
 ('Apoyatura','Una pequeña nota se apoya sobre la principal y toma parte de su duración. La realización depende del estilo y de la escritura; aquí la nota superior ocupa la primera mitad de la nota principal.','A small note leans into the principal note and borrows part of its duration. Realization depends on style and notation; here the upper note takes the first half of the main note.',{'mode':'appoggiatura'}),
 ('Acciaccatura','La pequeña nota con trazo oblicuo se realiza brevemente alrededor del ataque principal, según el estilo. Aquí suena al inicio y toma una pequeña parte de la duración principal.','The slashed grace note is played briefly around the principal attack according to style. Here it starts on the beat and takes a small portion of the main duration.',{'mode':'acciaccatura'}),
 ('Trino · tr','Alternancia rápida entre la nota principal y su vecina superior. El inicio y el número de alternancias dependen del estilo. Este modelo comienza en la principal y no modifica la duración total del compás.','Rapid alternation between the main note and upper neighbour. Starting note and repetition count depend on style. This model starts on the main note and preserves measure duration.',{'mode':'tr'}),
 ('Mordente inferior','En este modelo: nota principal, vecina inferior y regreso a la principal. La denominación y los signos históricos requieren atender a la edición; aquí se declara la realización para evitar ambigüedad.','Here: main note, lower neighbour, return to the main note. Historical names and symbols require attention to the edition; the realization is stated explicitly here.',{'mode':'mordent'}),
 ('Mordente superior','Nota principal, vecina superior y regreso a la principal: una alternancia breve. Se representa aquí con el signo ondulado sin trazo vertical.','Main note, upper neighbour and return to the main note: one brief alternation. Here it uses the wavy sign without a vertical stroke.',{'mode':'upper_mordent'}),
 ('Grupeto','Rodea la nota principal con sus vecinas. Este modelo realiza superior, principal, inferior y principal dentro de la duración escrita. La posición del signo puede cambiar el momento de ejecución.','Surrounds the main note with its neighbours. This model plays upper, main, lower and main within the written duration. Symbol placement can change when it is performed.',{'mode':'turn'})]
# Additional conventional tempo words, shown individually before agogic changes.
TEMPO+= [
 ('Grave','Movimiento muy lento y de carácter solemne. El carácter es parte de la indicación; la cifra de este modelo es una referencia práctica, no una definición universal.','Very slow, with a solemn character. Character is part of the indication; this model’s number is a practical reference, not a universal definition.',{'tempo':'Grave','bpm':44}),
 ('Lento','Movimiento lento. Su relación exacta con Adagio o Largo depende del compositor y de la obra; escucha el pulso indicado en este modelo.','Slow movement. Its precise relationship to Adagio or Largo depends on composer and work; listen to this model’s indicated beat.',{'tempo':'Lento','bpm':52}),
 ('Larghetto','Movimiento amplio, generalmente algo menos lento que Largo. Conserva el fraseo sin fragmentar las notas sostenidas.','Broad movement, generally somewhat less slow than Largo. Preserve phrasing without breaking sustained notes.',{'tempo':'Larghetto','bpm':60}),
 ('Andantino','Término próximo a Andante cuya interpretación histórica varía. Aquí se muestra ligeramente más ligero que nuestro Andante; una indicación metronómica o el contexto precisan la intención.','A term close to Andante whose historical interpretation varies. Here it is slightly lighter than our Andante; a metronome marking or context clarifies the intention.',{'tempo':'Andantino','bpm':80}),
 ('Allegretto','Movimiento moderadamente vivo, generalmente menos rápido que Allegro. Mantén la ligereza sin perder la proporción de las figuras.','Moderately lively, generally less fast than Allegro. Keep a light character without losing rhythmic proportions.',{'tempo':'Allegretto','bpm':104})]
TEMPO=sorted([e for e in TEMPO if not e[3].get('mode')],key=lambda e:e[3]['bpm'])+[e for e in TEMPO if e[3].get('mode')]
MODULE=[('Dinámica y matices','Dynamics and shading',DYNAMICS),('Acentos e intensidad puntual','Accents and local emphasis',ACCENTS),('Tempo y agógica','Tempo and agogics',TEMPO),('Legato, staccato y portato','Legato, staccato and portato',ARTICULATION),('Fraseo, respiración y suspensión','Phrasing, breathing and suspension',PHRASING),('Ornamentos','Ornaments',ORNAMENTS)]
import runpy
placement_note=runpy.run_path(str(R/"scripts/solfeo/expression-placement.py"))["placement_note"]
category_introductions=runpy.run_path(str(R/'scripts/solfeo/expression-category-pages.py'))['category_pages'](page,p,t)
expressionquestions=[]
for ci,(name,english,entries) in enumerate(MODULE,1):
 id=f'm08-c{ci:02d}';book=load(id);original=copy.deepcopy(book);book['pages']=[];intro=p('Observa un signo cada vez, escucha su efecto y repite la frase. La altura, la duración, la intensidad, la velocidad y la forma de enlazar los sonidos son aspectos distintos. Las demostraciones digitales hacen perceptible cada contraste; el estilo y el instrumento orientan la interpretación real.','Study one sign at a time, listen to its effect and repeat the phrase. Pitch, duration, intensity, tempo and connection between sounds are distinct aspects. Digital demonstrations make each contrast audible; style and instrument guide real performance.')
 category={1:('La dinámica organiza la intensidad del sonido. Los matices indican niveles relativos y los reguladores indican cambios graduales entre ellos.','Dynamics organize sound intensity. Dynamic marks indicate relative levels; hairpins indicate gradual changes between them.'),2:('Los acentos destacan sonidos concretos. Se relacionan con la intensidad y la articulación, pero no cambian la estructura métrica ni añaden duración automáticamente.','Accents emphasize particular sounds. They concern intensity and articulation, but do not change meter or automatically add duration.'),3:('El tempo indica la velocidad del pulso y el aire sugiere también carácter. La agógica trata las modificaciones expresivas del movimiento: retener, acelerar y flexibilizar el tiempo.','Tempo indicates beat speed, while tempo words may also suggest character. Agogics concern expressive modifications of movement: holding back, speeding up and flexing time.'),4:('La articulación determina cómo empieza, se sostiene y se separa o conecta cada sonido. No debe confundirse con la intensidad ni con los signos que suman duraciones.','Articulation concerns how sounds begin, are sustained, separated or connected. It differs from intensity and from signs that combine durations.'),5:('El fraseo organiza el discurso musical. La respiración indica una separación para tomar aire; la cesura interrumpe y el calderón suspende el movimiento. Su realización depende del contexto.','Phrasing organizes musical discourse. Breath marks suggest separation for breath; caesuras interrupt and fermatas suspend motion. Realization depends on context.'),6:('La ornamentación añade notas auxiliares a una nota principal. La escritura abreviada debe interpretarse según la época, el estilo y la edición; cada modelo declara aquí su realización.','Ornamentation adds auxiliary notes around a principal note. Abbreviated notation depends on period, style and edition; each model here specifies its realization.')}[ci]
 intro_blocks=[p(*category),intro]
 if ci==1:
  intro_blocks=[p('La <b>expresión musical</b> es el conjunto de decisiones que da intención y forma a una interpretación. La <b>dinámica</b> es el aspecto de la interpretación que organiza la intensidad del sonido y sus cambios. Permite dar relieve a una melodía, contrastar frases y dirigir la tensión hacia un punto de llegada. Se refiere a sonar más suave o más fuerte, no a cantar más grave o más agudo ni a tocar más despacio o más rápido.','<b>Musical expression</b> encompasses the decisions that give a performance intention and shape. <b>Dynamics</b> organize sound intensity and its changes in performance. They give a melody shape, contrast phrases and direct tension towards an arrival. They concern softer or louder sound, not lower or higher pitch or slower or faster tempo.'),p('Los <b>matices dinámicos</b> son los niveles relativos de intensidad indicados por signos como piano, mezzoforte o fortissimo. Un matiz permanece como referencia hasta una nueva indicación. Los <b>reguladores</b> muestran una transformación gradual: crescendo aumenta la intensidad y diminuendo la reduce. Subito pide un cambio inmediato; sfz y fp describen un efecto localizado en el ataque y su continuación.','<b>Dynamic levels</b> are relative intensities indicated by markings such as piano, mezzoforte and fortissimo. A level remains the reference until a new instruction. <b>Hairpins</b> show gradual change: crescendo increases intensity and diminuendo reduces it. Subito requests an immediate change; sfz and fp specify a localized attack and continuation.'),p('En esta clase, «matices» se refiere a la intensidad. La palabra también puede emplearse en un sentido expresivo más amplio. Ningún matiz exige un volumen fijo: se interpreta según la voz o el instrumento, el conjunto, el espacio y el contexto musical. Conserva una emisión cómoda y clara incluso en los extremos suaves y fuertes.','In this class, “shading” refers to intensity, though the term can have a broader expressive meaning. No dynamic requires a fixed volume: interpretation depends on voice or instrument, ensemble, space and musical context. Keep sound comfortable and clear even at soft and loud extremes.')]
 if ci not in category_introductions:
  intro_blocks.append(table([(a,es,en) for a,es,en,_ in entries],name,english,'accents' if ci==2 else 'ornaments'))
 if ci==1:
  # Keep the table and closing note with the introduction; its opening prose repeats these concepts.
  intro_blocks.extend(copy.deepcopy(category_introductions[1][0]['blocks'][1:]))
 if ci==3:
  intro_blocks=[
   p('El <b>tempo</b> indica la velocidad del pulso. Las indicaciones de aire, como Adagio o Allegro, orientan el movimiento y a menudo también el carácter. Su sentido depende de la época, el estilo y la obra; no forman una escala universal de velocidades. La <b>agógica</b> comprende las modificaciones expresivas del tiempo musical, como acelerar, retener o flexibilizar el movimiento.','<b>Tempo</b> indicates the speed of the beat. Directions such as Adagio or Allegro suggest movement and often character. Their meaning depends on period, style and work; they do not form a universal speed scale. <b>Agogics</b> encompass expressive modifications of musical timing, such as accelerating, holding back or flexibly shaping movement.'),
   p('Una indicación metronómica precisa cuántas veces por minuto se repite la figura indicada. La figura de referencia importa: a 60 BPM, una negra por pulso y una negra con puntillo por pulso duran un segundo cada una, pero contienen distintas subdivisiones. Velocidad e intensidad son aspectos independientes: un Allegro puede interpretarse piano y un Adagio, forte.','A metronome marking specifies how many times per minute the indicated note value repeats. The reference note matters: at 60 BPM, a quarter-note beat and a dotted-quarter beat each last one second, but contain different subdivisions. Speed and intensity are independent: an Allegro may be performed piano and an Adagio forte.'),
   p('La columna derecha ofrece <b>rangos orientativos de BPM (pulsaciones por minuto)</b>, tomando aquí la negra como pulso. Por ejemplo, <b>Andante · ♩ = 100</b> significa cien negras por minuto. Los rangos se superponen y varían entre fuentes; no son límites obligatorios ni equivalencias exactas. Si la partitura indica otra figura, esa figura es la referencia. Una cifra metronómica explícita precisa la velocidad de la obra; Andantino, en particular, requiere atender al contexto histórico.','The right column gives <b>approximate BPM ranges (beats per minute)</b>, using the quarter note as the beat here. For example, <b>Andante · ♩ = 100</b> means one hundred quarter notes per minute. Ranges overlap and vary between sources; they are not mandatory limits or exact equivalents. If the score specifies another note value, that value is the reference. An explicit metronome mark specifies the work’s speed; Andantino especially requires historical context.'),
   copy.deepcopy(category_introductions[3][0]['blocks'][1])]
 if ci==4:intro_blocks=copy.deepcopy(category_introductions[4][0]['blocks'])
 if ci==5:
  clarification=p('<aside data-expression-placement="true"><strong>Tempo y carácter: no significan lo mismo, aunque se relacionan</strong><table><thead><tr><th>Categoría</th><th>Qué indica</th><th>Ejemplos</th></tr></thead><tbody><tr><th>Tempo</th><td>La velocidad o movimiento de la música.</td><td>Adagio: lento y reposado. Andante: a paso de caminar.</td></tr><tr><th>Carácter y expresión</th><td>La intención con la que se interpreta.</td><td>Tranquillo: con calma. Grazioso: con gracia y elegancia.</td></tr></tbody></table><small>Andante grazioso combina movimiento y carácter. Las categorías se relacionan: Grave también sugiere solemnidad. Estas palabras se interpretan según la obra; no todas fijan un número de BPM.</small></aside>','<aside data-expression-placement="true"><strong>Tempo and character: related, but not the same</strong><table><thead><tr><th>Category</th><th>Meaning</th><th>Examples</th></tr></thead><tbody><tr><th>Tempo</th><td>The speed or movement of the music.</td><td>Adagio: slow and restful. Andante: at a walking pace.</td></tr><tr><th>Character and expression</th><td>The expressive intention of the performance.</td><td>Tranquillo: calmly. Grazioso: gracefully and elegantly.</td></tr></tbody></table><small>Andante grazioso combines movement and character. Categories overlap: Grave also suggests solemnity. Interpret these words in context; they do not all specify a BPM value.</small></aside>')
  intro_blocks=[p(*category),clarification]+copy.deepcopy(category_introductions[5][0]['blocks'])
 book['pages'].append(page(f'7.{ci} · {name}',f'7.{ci} · {english}',intro_blocks))
 if ci not in (1,4,5):book['pages'].extend(copy.deepcopy(category_introductions.get(ci,[])[1:] if ci==3 else category_introductions.get(ci,[])))
 demos=[];demo_pages=[]
 for ei,(term,es,en,settings) in enumerate(entries):
  bars=[[n(4,x) for x in ['G4','A4','B4','A4']],[n(2,'G4'),n(2,'E4')],[n(4,x) for x in ['F4','E4','D4','B3']],[n(1,'C4')]]
  if ci==4 and settings.get('mark')=='staccato':
   bars[1]=[n(4,x) for x in ['B4','C5','D5','B4']]
  if settings.get('mode')=='phrase':
   bars=[[n(8,x) for x in notes] for notes in [
    ['C4','D4','E4','F4','G4','F4','E4','D4'],
    ['E4','F4','G4','A4','G4','F4','E4','D4'],
    ['F4','E4','D4','E4','D4','B3','C4','C4']]]
  if ci==3:
   # Modest rhythmic variety: keep the tempo effect easy to hear and the tonic close.
   models=[
    [[n(4,'G4'),n(8,'A4'),n(8,'B4'),n(2,'A4')],[n(2,'G4'),n(4,'F4'),n(4,'E4')],[n(4,'F4'),n(8,'E4'),n(8,'D4'),n(4,'D4'),n(4,'B3')]],
    [[n(2,'G4'),n(4,'A4'),n(4,'B4')],[n(8,'A4'),n(8,'G4'),n(4,'F4'),n(2,'E4')],[n(4,'F4'),n(4,'E4'),n(8,'D4'),n(8,'C4'),n(4,'B3')]],
    [[n(4,'G4'),n(4,'A4'),n(8,'B4'),n(8,'C5'),n(4,'B4')],[n(2,'A4'),n(2,'G4')],[n(8,'F4'),n(8,'E4'),n(4,'D4'),n(4,'G4'),n(4,'B3')]],
   ]
   bars=models[ei%len(models)]+[[n(1,'C4')]]
  if settings.get('mode')!='phrase':bars[-2][-1]['pitch']=pitch('C',[4,2,5,-1][ei%4])
  block=score(term,term,'4/4',bars,'C',settings.get('bpm',72),settings)
  # The mark belongs to the first affected note; a short guide stays clear of all notation.
  d=block[-1];d['expressionTerm']=term;v=assets[d['vector']];pt=v['notes'][0]
  below=settings.get('dynamic') or settings.get('mode') in ['cresc','dim','subito','subito_f','swell'];target=dynamic_baseline(d['rows'][0],v['notes']) if below else pt['y']-40;y=target+68 if below else target+38
  # Select the actual marked event and reuse its engraving geometry for the guide.
  if settings.get('mode') in ('legato','phrase','portato','tie'):
   pass # The shared score renderer labels and points to the actual curve.
  elif settings.get('mark') in ('staccato','tenuto'):
   row=d['rows'][0];tip_x=pt['x'];mark_y=12+row['topOffset']-api['ns']['articulation_y'](row,0,0,row['space'])
   below_dot=mark_y>pt['y'];tip_y=mark_y+(4 if below_dot else -4);start_y=tip_y+(20 if below_dot else -20)
   caption=t('Tenuto: sostiene el valor completo','Tenuto: sustain the full value') if settings.get('mark')=='tenuto' else t('Staccato: sonido corto y separado','Staccato: short and detached')
   wing=-5 if below_dot else 5
   v['svg']+=f'<g data-expression-guide="true"><text x="{tip_x+40}" y="{start_y+(12 if below_dot else -6)}" text-anchor="middle" font-size="8" fill="#f58215">{escape(caption)}</text><path d="M{tip_x+20} {start_y} L{tip_x} {tip_y} m0 {-wing} l0 {wing} 5 0" fill="none" stroke="#f58215"/></g>'
  elif settings.get('mark') in ('accent','marcato'):
   row=d['rows'][0];flat=[e for bar in row['bars'] for e in bar]
   index=next(i for i,event in enumerate(flat) if event.get('mark')==settings['mark'])
   pt=v['notes'][index];target=12+row['topOffset']-api['ns']['articulation_y'](row,index,0,row['space'])
   tip_x=pt['x']-8;tip_y=target-5
   caption=t('Acento: destaca esta nota','Accent: emphasize this note') if settings['mark']=='accent' else t('Marcato: ataque marcado','Marcato: marked attack')
   v['svg']+=f'<g data-expression-guide="true" data-target-note="{index}"><text x="{tip_x-14}" y="{tip_y-19}" text-anchor="middle" fill="#f58215" font-size="8">{escape(caption)}</text><path d="M{tip_x-22} {tip_y-14} L{tip_x} {tip_y} m-6 0 l6 0 -2 -6" fill="none" stroke="#f58215"/></g>'
  elif settings.get('mode') in ('breath','caesura','fermata'):
   row=d['rows'][0];flat=[e for bar in row['bars'] for e in bar];mode=settings['mode']
   index=next(i for i,e in enumerate(flat) if e.get('breath')) if mode=='breath' else next(i for i,e in enumerate(flat) if e.get('mark')==('fermata' if mode=='fermata' else '//'))
   marked=v['notes'][index]
   symbol_x=marked['x']+9 if mode=='breath' else marked['x']-4
   symbol_y=12+row['topOffset']-(row['space']*4+12) if mode=='breath' else 12+row['topOffset']-api['ns']['articulation_y'](row,index,0,row['space'])
   tip_x=symbol_x-4;tip_y=symbol_y-5
   caption=t('Respira aquí, antes del siguiente sonido','Breathe here, before the next sound') if mode=='breath' else t('Cesura: interrupción de la continuidad','Caesura: break in continuity') if mode=='caesura' else t('Calderón: prolonga este sonido','Fermata: hold this sound')
   label_x=max(100,min(v['width']-125,tip_x-40))
   v['svg']+=f'<g data-expression-guide="true" data-target-note="{index}" data-target-mark="{mode}"><text x="{label_x}" y="{tip_y-24}" text-anchor="middle" fill="#f58215" font-size="8">{escape(caption)}</text><path d="M{tip_x-20} {tip_y-18} L{tip_x} {tip_y} m-5 -1 l5 1 -1 -5" stroke="#f58215" fill="none"/></g>'
  elif settings.get('mode') in ('appoggiatura','acciaccatura','tr','mordent','upper_mordent','turn'):
   row=d['rows'][0];flat=[e for bar in row['bars'] for e in bar];mode=settings['mode']
   index=next(i for i,e in enumerate(flat) if e.get('grace')) if mode in ('appoggiatura','acciaccatura') else next(i for i,e in enumerate(flat) if e.get('mark')==mode)
   marked=v['notes'][index];event=flat[index]
   if event.get('grace'):
    # Same note anchor, diatonic height and stem geometry as the engraver.
    grace_y=marked['y']-(api['ns']['degree'](event['grace']['pitch'])-api['ns']['degree'](event['pitch']))*row['space']/2
    tip_x=marked['x']-18;tip_y=grace_y-22
    caption=t('Apoyatura: nota auxiliar sin raya','Appoggiatura: unslashed grace note') if mode=='appoggiatura' else t('Acciaccatura: nota auxiliar con raya','Acciaccatura: slashed grace note')
   else:
    symbol_y=12+row['topOffset']-api['ns']['articulation_y'](row,index,0,row['space'])
    tip_x=marked['x']-8;tip_y=symbol_y-4
    caption=t({'tr':'Trino','mordent':'Mordente inferior','upper_mordent':'Mordente superior','turn':'Grupeto'}[mode],{'tr':'Trill','mordent':'Lower mordent','upper_mordent':'Upper mordent','turn':'Turn'}[mode])
   label_x=max(70,tip_x-35)
   v['svg']+=f'<g data-expression-guide="true" data-target-note="{index}" data-target-mark="{mode}"><text x="{label_x}" y="{tip_y-26}" text-anchor="middle" fill="#f58215" font-size="8">{escape(caption)}</text><path d="M{tip_x-22} {tip_y-18} L{tip_x} {tip_y} m-5 -1 l5 1 -1 -5" fill="none" stroke="#f58215"/></g>'
  elif target<pt['y'] and settings.get('tempo'):
   # Tempo words start at x=100, baseline topOffset-34 in the shared engraver.
   # Approach their LEFT edge, never the first note's x (which lands inside text).
   # Other above-staff marks retain a vertical safety gap from the arrowhead.
   tip_x=93 if settings.get('tempo') else pt['x']-2
   tip_y=d['rows'][0]['topOffset']-38 if settings.get('tempo') else target-12
   v['svg']+=f'<path data-expression-guide="true" data-guide-clearance="7" d="M{tip_x-18} {tip_y-14} L{tip_x} {tip_y} m-5 -1 l5 1 -2 -5" fill="none" stroke="#f58215"/>'
  elif below:
   v['svg']+=f'<path data-expression-guide="true" d="M{pt["x"]-38} {y-12} L{pt["x"]+4} {target+5} m-6 2 l6 -2 -1 6" fill="none" stroke="#f58215"/><text x="{pt["x"]-38}" y="{y}" text-anchor="middle" fill="#f58215" font-size="8">{t("Indicación de intensidad","Dynamic marking")}</text>'
  demos.append(d);demo_pages.append(page(term,term,block[:1]+[p(es,en)]+dynamic_note(settings)+block[1:]+placement_note(settings,p)))
  if settings.get('mode')=='legato':
   comparison=[p('<b>Nota importante:</b> la ligadura de prolongación pertenece a la duración rítmica, estudiada junto al puntillo. Aquí aparece solo para distinguirla del fraseo, no como un signo nuevo de expresión.','<b>Important:</b> a tie belongs to rhythmic duration, studied alongside augmentation dots. It appears here only to distinguish it from phrasing, not as a new expression mark.')]
   for label,labelen,kind,ex,exen in [
    ('Ligadura de articulación','Articulation slur','legato','La curva agrupa notas que se ejecutan legato: sonidos conectados sin separaciones perceptibles. Cada nota conserva su altura y valor.','The curve groups notes played legato: connected sounds without perceptible gaps. Each note retains its pitch and duration.'),
    ('Ligadura de fraseo','Phrase mark','phrase','Agrupa una idea musical. Las notas conservan sus alturas y valores; la curva orienta la continuidad de la frase.','Groups a musical idea. Notes retain their pitches and durations; the curve guides phrase continuity.'),
    ('Ligadura de prolongación','Tie','tie','Une dos notas de igual altura: se ataca la primera y se sostiene el sonido durante la suma de ambas. Dos blancas ligadas duran cuatro tiempos de negra, sin repetir el ataque.','Joins two notes of the same pitch: attack the first and sustain through their combined duration. Two tied half notes last four quarter-note beats without another attack.')]:
    model_bars=[[n(2,'G4'),n(2,'G4')]] if kind=='tie' else [[n(8,x) for x in notes] for notes in ([['C4','D4','E4','F4','G4','F4','E4','D4'],['E4','F4','G4','A4','G4','E4','D4','C4']] if kind=='phrase' else [['C4','D4','E4','F4','G4','E4','D4','C4']])]
    model=score(label,labelen,'4/4',model_bars,'C',60,{'mode':kind});model[-1]['expressionTerm']=label
    comparison+=model+[p(ex,exen)]
   demo_pages[-1]['blocks'].append({'type':'disclosure','text':t('Comparar ligaduras · articulación, fraseo y prolongación','Compare articulation slurs, phrase marks and ties'),'blocks':comparison})

 if ci==1:
  demo_pages[-2:]=reversed(demo_pages[-2:])
  # Add both pf models beside fp without shifting assessment/routine entry indices.
  pf_pages=[]
  for meter,key,bars in [
   ('4/4','C',[[n(2,'C4'),n(4,'E4'),n(4,'G4')],[n(4,'A4'),n(4,'G4'),n(2,'E4')],[n(4,'F4'),n(4,'E4'),n(4,'D4'),n(4,'B3')],[n(1,'C4')]]),
   ('3/4','G',[[n(2,'G4'),n(4,'B4')],[n(4,'D5'),n(4,'C5'),n(4,'B4')],[n(4,'A4'),n(4,'F#4'),n(4,'D4')],[n(2,'G4',True)]])]:
   settings={'dynamic':'pf'};title=f'Piano-forte · pf · {meter}'
   block=score(title,title,meter,bars,key,75,settings);block[-1]['expressionTerm']=title
   pf_pages.append(page(title,title,block[:1]+[p('Comienza suave y pasa inmediatamente a fuerte dentro de la primera blanca. Mantén después el forte hasta el final de la frase. Compara este recorrido con el forte-piano del ejemplo anterior.','Begin softly and immediately become loud within the opening half note. Then maintain forte through the end of the phrase. Compare this direction with the preceding forte-piano example.')]+dynamic_note(settings)+block[1:]+placement_note(settings,p)))
  demo_pages[12:12]=pf_pages
 chunks=[demo_pages[:6],demo_pages[6:14],demo_pages[14:]] if ci==1 else [demo_pages[start:start+6] for start in range(0,len(demo_pages),6)]
 for group_index,chunk in enumerate(chunks):
  grouped=[]
  for item in chunk:grouped.extend(item['blocks'])
  book['pages'].append(page(f'Práctica de escucha · {name.lower()} {group_index+1}',f'Listening models · {english.lower()} {group_index+1}',grouped))
 # Contrast pages: independent controls let the same melody be compared directly.
 first,last=entries[0],entries[-1]
 if ci not in (1,4):book['pages'][-1]['blocks'].extend(page('Comparación · de una interpretación a otra','Comparison · one interpretation to another',[p('Escucha las dos versiones de la misma melodía. Conserva su identidad y reconoce qué cambia en la interpretación. Repite cada versión por separado.','Listen to both versions of the same melody. Preserve its identity and recognize what changes in performance. Repeat each version separately.')]+dynamic_note(first[3])+score(first[0],first[0],'4/4',melody('4/4','C',8,1,2),'C',first[3].get('bpm',72),first[3])+dynamic_note(last[3])+score(last[0],last[0],'4/4',melody('4/4','C',8,1,2),'C',last[3].get('bpm',72),last[3]))['blocks'])
 # Retain additional ornament concepts from the existing class after the expanded models.
 if ci==6:
  source=json.loads((BACK/('local-solfeo-'+id+'.json')).read_text()) if (BACK/('local-solfeo-'+id+'.json')).exists() else original
  for pg in source['pages'][1:3]:book['pages'].append(copy.deepcopy(pg))
 book['practice']=[]
 for i in range(8):
  selected=([2,4,5,8,9,10,11,16][i] if ci==1 else [1,4,6,9,len(entries)-4,len(entries)-3,len(entries)-2,len(entries)-1][i] if ci==3 else i%len(entries));term,es,en,settings=entries[selected];meter=['4/4','3/4','2/4','6/8'][i%4];key=['C','G','F','D'][i%4];bars=melody(meter,key,8,1 if i<4 else 2,i,varied=True)
  if ci==5 and i==6:
   # Breathe after the first system's half note and the second system's quarter note.
   bars[2][-1].update(breath=True,breathAtBarEnd=True)
   bars[5][0]['breath']=True
   settings=dict(settings,authoredBreaths=True)
  if ci==5 and i==4:
   # Four deliberate breath points after sustained arrivals; preserve eight bars.
   bars[1]=[n(4,'E4'),n(8,'F4'),n(8,'D4'),n(2,'C4')]
   bars[3]=[n(8,'D4',dot=True),n(16,'E4'),n(4,'F4'),n(2,'G4')]
   bars[5]=[n(4,'E4'),n(8,'D4'),n(8,'F4'),n(2,'E4')]
   for bi in (1,3,5,6):bars[bi][-1].update(breath=True,breathAtBarEnd=True)
   settings=dict(settings,authoredBreaths=True)
  if ci==5 and i==3:

   bars[3]=[n(2,'D4',dot=True)]
   settings=dict(settings,fermataRows=[0])
  if ci==1 and i==5:settings=dict(settings,dynamicChangeByRow={0:(1,2)})
  if ci==1 and i==1:
   # Establish G as the tonic: lower only the opening four bars by a perfect fourth.
   lower_fourth={'C5':'G4','D5':'A4','B4':'F#4','A4':'E4'}
   for bar in bars[:4]:
    for event in bar:event['pitch']=lower_fourth[event['pitch']]
  if settings.get('mode') in ['tr','mordent','upper_mordent','turn','appoggiatura','acciaccatura']:bars[0][0]['pitch']='G4'
  book['practice'].append(page(f'Rutina {i+1} · {term}',f'Routine {i+1} · {term}',[p('Escucha la preparación y el modelo. Canta los ocho compases con la indicación escrita, manteniendo la afinación y la proporción de las figuras. Repite sin el modelo y vuelve a escuchar para comparar. La última nota descansa en la tónica.','Listen to the count-in and model. Sing all eight measures using the written instruction, preserving intonation and note-value proportions. Repeat independently, then listen again to compare. The final note rests on the tonic.')]+dynamic_note(settings)+score(term,term,meter,bars,key,settings.get('bpm',72),settings)))
 qs=[]
 for i in range(6 if ci==1 else 8):
  selected=([2,4,5,8,9,10,11,16][i] if ci==1 else [1,4,6,9,len(entries)-4,len(entries)-3,len(entries)-2,len(entries)-1][i] if ci==3 else i%len(entries));term,es,en,settings=entries[selected];other=entries[(selected+1)%len(entries)][0];other2=entries[(selected+2)%len(entries)][0]
  if i%3==0:
   qs.append(question(f'En el modelo de 4/4, cuatro tiempos de negra por compás, observa los signos del primer compás. ¿Qué indicación representa?', 'In this 4/4 model, four quarter-note beats per measure, observe the marking in measure one. Which instruction does it represent?',(term,term),[(other,other),(other2,other2)],es,en,demos[selected]))
  elif i%3==1 and settings.get('mode') not in ['rit','accel','riten','rubato','fermata']:
   if ci==1 and not settings.get('mode'):
    # Musical comparison, rather than guessing an absolute p/pp level from speaker volume.
    base=copy.deepcopy(assets[demos[selected]['vector']]);target=base['audio'];duration0=target['duration'];reference=[dict(e,gain=.14) for e in target['events']];target['events']=reference+[dict(e,start=e['start']+duration0) for e in target['events']];target['pulses']=target['pulses']+[dict(pulse,start=pulse['start']+duration0) for pulse in target['pulses']];target['duration']*=2;target['stops']=[target['duration']]
    mk=copy.deepcopy(demos[selected]);mk['vector']+='-comparison';assets[mk['vector']]=base
    softer=settings.get('dynamic') in ['ppp','pp','p','mp'];correct=('Más suave que la referencia','Softer than the reference') if softer else ('Más fuerte que la referencia','Louder than the reference');opposite=('Más fuerte que la referencia','Louder than the reference') if softer else ('Más suave que la referencia','Softer than the reference')
    qs.append(question('Escucha ocho compases de 4/4, cuatro tiempos de negra por compás. Los primeros cuatro son la referencia mezzoforte. ¿Cómo se escucha la segunda versión?','Listen to eight 4/4 measures, four quarter-note beats per measure. The first four provide a mezzoforte reference. How does the second version sound?',correct,[opposite,('Con el mismo nivel','At the same level')],'La comparación de intensidad se hace respecto a la referencia, no al volumen de tus altavoces.','Compare intensity with the reference, not with your speaker volume.',mk,True))
   else:
    qs.append(question('Escucha los cuatro compases de 4/4, cuatro tiempos de negra por compás. ¿Qué interpretación corresponde al modelo?','Listen to four measures in 4/4, four quarter-note beats per measure. Which interpretation matches the model?',(term,term),[(other,other),(other2,other2)],es,en,demos[selected],True))
  else:
   prompt_es=f'¿Qué indica «{term}» en la interpretación musical?'
   prompt_en=f'What does “{term}” indicate in musical performance?'
   if term=='Fraseo':prompt_es='¿Qué se entiende por fraseo musical?';prompt_en='What is musical phrasing?'
   if term=='f · forte':prompt_es='¿Qué indica el matiz dinámico f (forte) en una partitura?';prompt_en='What does the dynamic marking f (forte) indicate in a score?'
   # Definitions are general; performance directions tied to a specific model stay in its lesson.
   definitions={
    'f · forte':('Interpretar con intensidad fuerte, conservando la claridad y el control del sonido.','Perform loudly, preserving clarity and control of the sound.'),
    'Sforzando · sfz':('Dar un énfasis súbito a la nota o acorde señalado; después se recupera el matiz del contexto.','Give sudden emphasis to the marked note or chord, then return to the contextual dynamic.'),
    'Cesura · doble trazo':('Interrumpir brevemente la continuidad musical; su duración depende del contexto interpretativo.','Briefly interrupt musical continuity; its duration depends on the performance context.'),
    'Rubato':('Flexibilizar expresivamente el tiempo de la frase, en relación con el acompañamiento y el estilo.','Shape phrase timing expressively in relation to the accompaniment and style.'),
    'Trino · tr':('Alternar rápidamente la nota principal y su vecina superior; la realización depende del estilo.','Alternate rapidly between the principal note and its upper neighbour; realization depends on style.'),
    'Apoyatura':('Una nota ornamental que se apoya en la principal y toma parte de su duración, según el estilo y la escritura.','An ornamental note that leans into the principal note and takes part of its duration, according to style and notation.')}
   answer=definitions.get(term,(es,en))
   qs.append(question(prompt_es,prompt_en,answer,[(entries[(selected+1)%len(entries)][1],entries[(selected+1)%len(entries)][2]),(entries[(selected+2)%len(entries)][1],entries[(selected+2)%len(entries)][2])],*answer))
 if ci==4:
  qs[-1]=question('Escribe un Do4 negra y añádele staccato. Selecciona la figura, su posición y el signo de articulación.','Write a C4 quarter note and add staccato. Select its value, position and articulation.',('Do4 negra con staccato','C4 quarter note with staccato'),[],'El punto de staccato se escribe arriba o abajo de la cabeza; no a su derecha.','The staccato dot goes above or below the head, not to its right.')
  qs[-1]['writing']={'meter':'4/4','pitch':'C4','dur':4,'mark':'staccato','label_es':'Do4 negra con staccato','label_en':'C4 quarter note with staccato'}
 if ci==1:
  qs[-1]=question('Observe los cuatro compases de 4/4, cuatro tiempos de negra por compás. ¿Cómo cambia la intensidad entre el comienzo, el tercer compás y el final?','Observe four measures of 4/4, four quarter-note beats per measure. How does intensity change from the opening through measure three to the end?',('Aumenta y luego disminuye: piano, forte, piano','It increases then decreases: piano, forte, piano'),[('Disminuye todo el tiempo','It decreases throughout'),('Se mantiene siempre fuerte','It remains loud throughout')],'El primer regulador abre hacia forte y el segundo cierra hacia piano, sin cambiar el tempo.','The first hairpin opens towards forte and the second closes towards piano without changing tempo.',demos[16])
 book.update(practicePerTab=True,replaceLegacyQuiz=True,sharedPlaybackControls=True,questions=finalize(qs,f'expression-{ci}'));save(id,book);expressionquestions.append(copy.deepcopy(book['questions']))

# Module 6 exam: reading and modulation only, with a balanced set of twenty questions.
exam=load('m07-c03');exam['pages']=[page('Examen final · Módulo 6','Final examination · Module 6',[p('Lee, escucha y reconoce los recursos de lectura progresiva y modulación de este módulo. Las preguntas auditivas indican el compás y la referencia tonal.','Read, listen and identify the progressive reading and modulation techniques from this module. Listening questions specify meter and tonal reference.')])];exam['practice']=[]
eq=copy.deepcopy(modquestions[:7])
eq.append(question('¿Qué diferencia una tonicización de una modulación?','What distinguishes tonicization from modulation?',('Destaca momentáneamente otro acorde sin establecer una nueva tonalidad comparable','It briefly highlights another chord without comparably establishing a new key'),[('Siempre cambia la armadura','It always changes the key signature'),('Solo cambia el registro de la melodía','It only changes the melodic register')],'La modulación establece una nueva tónica; una tonicización puede ser momentánea.','Modulation establishes a new tonic; tonicization may be momentary.'))
exam_items=[
 ('Al continuar una melodía en el siguiente pentagrama, ¿qué referencia tonal conservas si no hay cambio indicado?','When continuing a melody on the next system, which tonal reference remains if no change is indicated?',('La tonalidad y la armadura vigentes','The current key and key signature'),[('Una tonalidad nueva en cada línea','A new key on every system'),('Do mayor automáticamente','C major automatically')]),
 ('¿Qué te ayuda a entonar una frase después de un silencio?','What helps you sing a phrase after a rest?',('Conservar internamente la referencia de la tónica','Retaining the tonic reference internally'),[('Elegir una altura al azar','Choosing a random pitch'),('Cambiar de tonalidad al respirar','Changing key when breathing')]),
 ('En la lectura en Sol mayor, ¿cómo interpretas los Fa sin alteración accidental?','In a G major reading, how do you perform F without a local accidental?',('Fa sostenido, por la armadura','F sharp, as in the key signature'),[('Fa natural siempre','Always F natural'),('Fa bemol','F flat')]),
 ('En Fa mayor, ¿qué altura toma el Si de la armadura?','In F major, which B is prescribed by the signature?',('Si bemol','B flat'),[('Si natural','B natural'),('Si sostenido','B sharp')]),
 ('Al leer en Re mayor, ¿qué notas modifica la armadura?','When reading in D major, which notes does the signature alter?',('Fa y Do sostenidos','F sharp and C sharp'),[('Si y Mi bemoles','B flat and E flat'),('Solo Fa sostenido','Only F sharp')]),
 ('En una lectura en Mi bemol mayor, ¿cómo cantas La si no aparece un becuadro?','In an E-flat major reading, how do you sing A without a natural sign?',('La bemol','A flat'),[('La natural','A natural'),('La sostenido','A sharp')]),
 ('¿Qué indica el becuadro ante un Si bemol de la armadura en una melodía?','What does a natural sign before a signature B-flat indicate in a melody?',('Cantar Si natural en ese lugar','Sing B natural at that point'),[('Cambiar automáticamente a Do mayor','Automatically change to C major'),('Cantar Si sostenido','Sing B sharp')]),
 ('En el cambio de Sol mayor a Re mayor, ¿qué nueva sensible conduce hacia Re?','In a change from G major to D major, which new leading tone leads to D?',('Do sostenido','C sharp'),[('Do natural','C natural'),('Mi bemol','E flat')]),
 ('¿Qué confirma el cambio de Do mayor a Sol mayor?','What confirms C major changing to G major?',('La llegada cadencial y el reposo en Sol','Cadential arrival and repose on G'),[('Cualquier Fa sostenido aislado','Any isolated F sharp'),('El salto de una línea a otra','A system break')]),
 ('¿Es obligatorio cambiar la armadura para modular?','Must the key signature change for a modulation?',('No; pueden escribirse alteraciones accidentales','No; local accidentals can be used'),[('Sí, sin excepción','Yes, without exception'),('Basta cambiar de pentagrama','A system break is enough')])]
for es,en,answer,wrong in exam_items:eq.append(question(es,en,answer,wrong,answer[0],answer[1]))
for key,meter in [('C','3/4'),('Bb','6/8')]:
 model=score('Modelo de evaluación','Assessment model',meter,melody(meter,key,4,2,3),key,60)[-1]
 tonic=KEYS[key][1]
 eq.append(question(f'Observa el cuarto compás de {meter}, en {tonic} mayor. ¿En qué nota reposa la melodía al final?',f'Observe measure four in {meter}, {key} major. On which note does the melody finally rest?',(tonic,key),[('Sol','G'),('Re','D')],f'La melodía termina en {tonic}, la tónica de la tonalidad indicada.',f'The melody ends on {key}, the tonic of the indicated key.',model))
exam.update(questions=finalize(eq,'module-six-final'),replaceLegacyQuiz=True);save('m07-c03',exam)
exam=load('m08-c07');exam['pages']=[page('Examen final · Módulo 7','Final examination · Module 7',[p('Relaciona cada signo con su efecto musical. Distingue intensidad, velocidad, articulación, fraseo y ornamentación.','Match each marking with its musical effect. Distinguish dynamics, tempo, articulation, phrasing and ornamentation.')])];exam['practice']=[]
exam.update(questions=[expressionquestions[i][j] for j in range(3) for i in range(6)]+[expressionquestions[3][7],expressionquestions[4][7]],replaceLegacyQuiz=True);save('m08-c07',exam)
# Sidebar and activity sequence share the same class records.
for folder in ['solfeo-course','solfeo-infantil-course']:
 path=R/'local-artifacts'/folder/'structure.json';backup=BACK/(folder+'-structure.json')
 if not backup.exists():backup.write_bytes(path.read_bytes())
 data=json.loads(path.read_text())
 for section in data['sections']:
  for cls in section['classes']:
   if cls['id'].endswith('m02-c07'):cls['items']=[x for x in cls['items'] if x['item_type'] not in ['EXERCISE','QUIZ','JAM']]
   if cls['id'].endswith('m07-c02'):
    cls['title_es']='6.2 · Modulación en la lectura musical';cls['title']='6.2 · Modulation in music reading'
    for item in cls['items']:
     if item['item_type']=='VIDEO':item['title_es']='Modulación en la lectura musical';item['title']='Modulation in music reading'
 path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
TP.write_text(json.dumps(tr,ensure_ascii=False,separators=(',',':'))+'\n')
(R/'local-artifacts/reading-expression-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
(R/'local-artifacts/reading-expression-provenance.json').write_text(json.dumps({'scope':'local-only','authorship':'Original melodies and examples; no copied scores. Rhythm vocabulary informed by user references 02 and 03.','sources':['https://iris.unipa.it/retrieve/6c6a9cea-2a88-4df3-9e94-ac7cc2ef6573/AglioloGallitto_2025_Phys._Educ._60_065034.pdf','https://education.nsw.gov.au/teaching-and-learning/curriculum/creative-arts/creative-arts-curriculum-resources-k-12/7-10-curriculum-resources/concepts-of-music-duration-tempo','https://repositorio.ufpe.br/bitstream/123456789/61944/1/DISSERTA%C3%87%C3%83O%20Miguel%20Iago%20Batista%20Neves%20Cavalcanti.pdf','https://repository.tcu.edu/server/api/core/bitstreams/06fc1979-9f4b-4d98-b809-0882156cdebe/content','https://musictech.ithaca.edu/MusicTech/ThIII/day15/ModTypes.html','https://musictheory.pugetsound.edu/mt21c/ModulationsWithoutPivotChords.html','https://milnepublishing.geneseo.edu/fundamentals-function-form/chapter/28-modulation/','https://www.open.edu/openlearn/history-the-arts/music/an-introduction-music-theory/content-section-8.1','https://dictionary.onmusic.org/appendix/topics/pause-markings','https://odp.library.tamu.edu/stepstomusictheory/chapter/the-basics/','https://www.unisa.ac.za/static/corporate_web/Content/About/Directorate%20Music/Documents/Theory%20of%20Music%20Syllabus%202015%20Pg1-Gr5%2020190122.pdf'],'interpretation':'Digital articulation gates, tempo changes and fermata lengths are explicitly illustrative, not universal prescriptions.'},ensure_ascii=False,indent=2)+'\n')
print('Generated',len(manifest),'original scores, with measured audio and shared classic/kids books.')
