"""Insert measure/beat/division demonstrations before the conducting pages."""
from pathlib import Path
import json,copy,subprocess
R=Path(__file__).resolve().parents[2];S=R/'scripts/solfeo/build-module-one-book.py';api={'__file__':str(S)}
exec(compile(S.read_text().split("pages=ns['DATA']['pages'];lessons=[]")[0],str(S),'exec'),api)
trpath=R/'lib/solfeo/book-en.json';tr=json.loads(trpath.read_text())
def t(es,en):tr[es]=en;return es
def p(es,en):return {'type':'p','text':t(es,en)}
freq=float(subprocess.check_output(['node','-e',"console.log(require('@tonaljs/note').get('C4').freq)"],cwd=R))
pages=[];assets={}
for beats,word,enword,fig,enfig,values in [
 (5,'cinco','five','Blanca con puntillo ligada a una blanca','Dotted half tied to a half',[(2,True),(2,False)]),
 (6,'seis','six','Redonda con puntillo','Dotted whole',[(1,True)]),
 (7,'siete','seven','Redonda ligada a una blanca con puntillo','Whole tied to a dotted half',[(1,False),(2,True)])]:
 blocks=[p(f'En {beats}/4, el compás completo contiene <strong>{word} negras</strong>. En esta demostración contamos <strong>una negra por tiempo</strong> y dividimos cada negra en <strong>dos corcheas</strong>. Los tres pentagramas representan la misma duración total, escrita de tres maneras.',f'In {beats}/4, the complete measure contains <strong>{enword} quarter notes</strong>. In this demonstration we count <strong>one quarter note per beat</strong> and divide it into <strong>two eighth notes</strong>. All three staves represent the same total duration, written in three ways.')]
 if beats==6:blocks.append(p('Aquí usamos la marcación por negras del modelo <strong>cuatro más dos</strong>. Si el 6/4 se interpreta como compuesto binario, la unidad de tiempo es la <strong>blanca con puntillo</strong> y su subdivisión es la <strong>negra</strong>: dos tiempos, cada uno dividido en tres. La duración total del compás sigue siendo una redonda con puntillo.','Here we use quarter-note counting for the <strong>four plus two</strong> model. When 6/4 is interpreted as compound duple, the beat unit is a <strong>dotted half note</strong>, divided into three <strong>quarter notes</strong>. There are two beats, and the total measure duration is still a dotted whole note.'))
 if beats==7:blocks.append(p('Una <strong>redonda con doble puntillo</strong> también dura siete negras. En el primer pentagrama usamos dos figuras ligadas para que se vea la suma de cuatro más tres, sin interrumpir el sonido.','A <strong>double-dotted whole note</strong> also lasts seven quarter notes. The first staff uses two tied notes to make four plus three visible without interrupting the sound.'))
 for kind,es,en,notes in [('measure','Unidad de compás','Measure unit',[{'pitch':'C4','dur':d,**({'dot':True} if dot else {})} for d,dot in values]),('beat','Unidad de tiempo','Beat unit',[{'pitch':'C4','dur':4} for _ in range(beats)]),('division','Unidad de subdivisión','Beat-division unit',[{'pitch':'C4','dur':8} for _ in range(beats*2)])]:
  title=t(f'{beats}/4 · {es}',f'{beats}/4 · {en}')
  caption=(f'{fig}: equivale a {word} negras y ocupa todo el compás. La ligadura suma las duraciones en un solo sonido.' if len(values)>1 else f'{fig}: equivale a {word} negras y ocupa todo el compás.') if kind=='measure' else (f'Una negra = un tiempo. {word.capitalize()} negras completan el compás.' if kind=='beat' else f'Una corchea = medio tiempo. Dos corcheas equivalen a una negra; {beats*2} corcheas completan el compás.')
  encaption=(f'{enfig}: equals {enword} quarter notes and fills the entire measure. Ties combine durations into one sustained sound.' if len(values)>1 else f'{enfig}: equals {enword} quarter notes and fills the entire measure.') if kind=='measure' else (f'One quarter note = one beat. {enword.capitalize()} quarter notes fill the measure.' if kind=='beat' else f'One eighth note = half a beat. Two eighth notes equal one quarter note; {beats*2} eighth notes fill the measure.')
  blocks.append({'type':'h','text':t(es,en)})
  blocks.append(p(caption,encaption))
  row={'title':title,'meter':f'{beats}/4','bars':[notes],'ties':[[0,1]] if kind=='measure' and len(notes)>1 else [],'beams':[list(range(i,i+2)) for i in range(0,len(notes),2)] if kind=='division' else [],'space':8,'topOffset':62,'barStyles':{'0':'final'}}
  d={'type':'diagram','kind':'score','height':165,'rowHeights':[150],'rows':[row]};key=api['vector'](d);v=copy.deepcopy(api['assets'][key]);v['minDisplayWidth']=1000
  durations=[4/n['dur']*(1.5 if n.get('dot') else 1) for n in notes];events=[];start=0
  if kind=='measure':
   event={'pitch':'C4','frequency':freq,'start':0,'duration':beats*.75,'gain':.17,'visualIndex':0}
   if len(notes)>1:event['continuations']=[{'offset':durations[0]*.75,'visualIndex':1}]
   events=[event]
  else:
   for i,dur in enumerate(durations):events.append({'pitch':'C4','frequency':freq,'start':start,'duration':dur*.75,'gain':.17,'visualIndex':i});start+=dur*.75
  v['audio']={'bpm':80,'duration':beats*.75,'stops':[beats*.75],'events':events,'pulses':[{'start':i*.75,'beat':i+1,'beatsPerBar':beats,'beatSeconds':.75,'bar':0} for i in range(beats)]}
  if kind=='division':
   for i in range(0,len(notes),2):
    a,b=v['notes'][i:i+2];x=a['x']-5;y=b['x']+5
    v['svg']+=f'<path d="M{x} 115 v6 H{y} v-6" fill="none" stroke="#f58215" stroke-width="1.2"/><text x="{(x+y)/2}" y="137" text-anchor="middle" font-size="9" fill="#f58215">'+t('1 tiempo','1 beat')+'</text>'
  assets[key]=v;d['vector']=key;blocks.append(d)
 pages.append({'title':t(f'{beats}/4 · Compás, tiempo y subdivisión',f'{beats}/4 · Measure, beat and division'),'unitDemonstration':True,'layout':'source-sections','blocks':blocks})
for folder,ident in [('solfeo-course/book-audit','local-solfeo-m04-c05'),('solfeo-infantil-course/books','local-solfeo-kids-m04-c05')]:
 path=R/'local-artifacts'/folder/(ident+'.json');book=json.loads(path.read_text());existing=[x for x in book['pages'] if not x.get('unitDemonstration')];book['pages']=[existing[0],*copy.deepcopy(pages),*existing[1:]];book['vectors'].update(assets);path.write_text(json.dumps(book,ensure_ascii=False,separators=(',',':'))+'\n')
trpath.write_text(json.dumps(tr,ensure_ascii=False,separators=(',',':'))+'\n')
print('Inserted three unit demonstration pages, preserving existing introduction and conducting pages.')
