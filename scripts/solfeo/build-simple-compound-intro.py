"""Add a bilingual illustrated introduction, preserving all existing examples."""
from pathlib import Path
import json,copy,subprocess
from xml.sax.saxutils import escape
R=Path(__file__).resolve().parents[2];S=R/'scripts/solfeo/build-module-one-book.py';api={'__file__':str(S)}
exec(compile(S.read_text().split("pages=ns['DATA']['pages'];lessons=[]")[0],str(S),'exec'),api)
trpath=R/'lib/solfeo/book-en.json';tr=json.loads(trpath.read_text())
def t(es,en):tr[es]=en;return es
def p(es,en):return {'type':'p','text':t(es,en),'simpleCompoundIntro':True}
def h(es,en):return {'type':'h','text':t(es,en),'simpleCompoundIntro':True}
blocks=[
p('El <b>compás</b> organiza el pulso en grupos de tiempos. Para comprenderlo distinguimos <b>cuántos tiempos tiene</b> y <b>cómo se divide cada tiempo</b>: son dos características diferentes que se combinan.','A <b>meter</b> organizes the pulse into groups of beats. To understand it, distinguish <b>how many beats it has</b> from <b>how each beat divides</b>: these are two different characteristics that combine.'),
h('¿Qué es un compás simple y qué es un compás compuesto?','What are simple and compound meters?'),
p('Un compás <b>simple</b> es aquel cuyos tiempos se dividen habitualmente en <b>dos partes iguales</b>. En 2/4, 3/4 y 4/4, cada negra se divide en dos corcheas. Un compás <b>compuesto</b> es aquel cuyos tiempos se dividen habitualmente en <b>tres partes iguales</b>. En 6/8, 9/8 y 12/8, cada negra con puntillo se divide en tres corcheas. «Simple» no significa fácil ni «compuesto» difícil: describen la subdivisión habitual.','In <b>simple meter</b>, each beat normally divides into <b>two equal parts</b>. In 2/4, 3/4 and 4/4, each quarter divides into two eighths. In <b>compound meter</b>, each beat normally divides into <b>three equal parts</b>. In 6/8, 9/8 and 12/8, each dotted quarter divides into three eighths. “Simple” and “compound” describe the usual division, not difficulty.'),
p('<b>Binario, ternario y cuaternario</b> indican cuántos <b>tiempos principales tiene el compás</b>. Un compás es <b>binario</b> si tiene dos tiempos principales en cada compás; <b>ternario</b>, si tiene tres tiempos principales; y <b>cuaternario</b>, si tiene cuatro tiempos principales. <b>Simple y compuesto</b> indican cómo se divide habitualmente cada uno de esos tiempos: en <b>dos partes iguales</b> en los compases simples y en <b>tres partes iguales</b> en los compuestos. Por eso 3/4 es <b>simple ternario</b>: tiene tres tiempos principales y cada uno se divide en dos. El 6/8 es <b>compuesto binario</b>: tiene dos tiempos principales y cada uno se divide en tres. Tener tres tiempos principales no convierte un compás en compuesto.','<b>Duple, triple and quadruple</b> indicate how many <b>main beats each measure contains</b>. A meter is <b>duple</b> if each measure has two main beats; <b>triple</b> if it has three main beats; and <b>quadruple</b> if it has four main beats. <b>Simple and compound</b> indicate how each beat normally divides: into <b>two equal parts</b> in simple meters and <b>three equal parts</b> in compound meters. Thus 3/4 is <b>simple triple</b>: it has three main beats, each divided in two. 6/8 is <b>compound duple</b>: it has two main beats, each divided in three. Having three main beats does not make a meter compound.'),
h('¿Por qué hay que distinguirlos?','Why distinguish them?'),
p('La indicación de compás comunica <b>cómo se agrupan las duraciones y dónde se siente el pulso</b>, además de cuánto cabe en un compás. 3/4 y 6/8 admiten seis corcheas, pero se organizan de manera distinta: <b>3/4 = 2 + 2 + 2</b>, tres tiempos; <b>6/8 = 3 + 3</b>, dos tiempos. Al marcar el comienzo de cada grupo haces tres movimientos en 3/4 y dos en 6/8. Cuando cada tiempo se divide habitualmente en tres, el compás compuesto permite expresarlo sin escribir tresillos continuamente.','A time signature communicates <b>how durations group and where the pulse is felt</b>, as well as how much fits into a measure. Both 3/4 and 6/8 contain six eighths, organized differently: <b>3/4 = 2 + 2 + 2</b>, three beats; <b>6/8 = 3 + 3</b>, two beats. Marking each group gives three motions in 3/4 and two in 6/8. Compound meter expresses a habitual division into three without constant triplet signs.'),
p('Di las sílabas de forma regular: en <b>3/4: TA-ta · TA-ta · TA-ta</b>; en <b>6/8: TA-ta-ta · TA-ta-ta</b>. «TA» señala el comienzo de cada tiempo; no significa que todos tengan la misma fuerza métrica. Un tresillo ocasional en 3/4 no cambia su clasificación como compás simple.','Say the syllables evenly: in <b>3/4: TA-ta · TA-ta · TA-ta</b>; in <b>6/8: TA-ta-ta · TA-ta-ta</b>. “TA” marks each beat onset, not equal metrical strength. An occasional triplet in 3/4 does not change its classification as simple meter.')]
assets={};freq=float(subprocess.check_output(['node','-e',"process.stdout.write(String(require('@tonaljs/note').get('G4').freq))"],cwd=R))
def musical_card(beats,compound,en):
 width=470;height=170;c=api['SVGCanvas'](height);saved=api['ns']['c'];api['ns']['c']=c
 parts=3 if compound else 2
 try:
  for beat in range(beats):
   left=15+beat*440/beats;right=15+(beat+1)*440/beats;mid=(left+right)/2
   # A complete beat above; its beamed eighths below, in the same column.
   api['ns']['note']('E4',mid-5,125,'G',4,8,acc=False)
   if compound:c.setFillColor(api['ns']['INK']);c.circle(mid+9,129,1.8,stroke=0,fill=1)
   xs=[left+14+j*(right-left-28)/(parts-1) for j in range(parts)]
   for x in xs:api['ns']['note']('E4',x,44,'G',8,8,acc=False,stem=False)
   c.setStrokeColor(api['ns']['INK']);c.setLineWidth(.7)
   for x in xs:c.line(x+8*1.16,44,x+8*1.16,74)
   c.setLineWidth(3);c.line(xs[0]+8*1.16,74,xs[-1]+8*1.16,74)
 finally:api['ns']['c']=saved
 svg=''.join(c.elements).replace('#252723','currentColor')
 for beat in range(beats):
  left=15+beat*440/beats;right=15+(beat+1)*440/beats;mid=(left+right)/2
  svg+=f'<text x="{mid}" y="77" text-anchor="middle" fill="#e77b13" font-family="Arial" font-size="20">=</text>'
  for j in range(parts):
   x=left+14+j*(right-left-28)/(parts-1)+4
   svg+=f'<text x="{x}" y="147" text-anchor="middle" fill="currentColor" font-family="Arial" font-size="11" font-weight="{700 if j==0 else 400}">{"TA" if j==0 else "ta"}</text>'
  label=('Beat ' if en else 'Tiempo ')+str(beat+1)
  svg+=f'<text x="{mid}" y="166" text-anchor="middle" fill="#e77b13" font-family="Arial" font-size="10">{label}</text>'
  if beat<beats-1:svg+=f'<path d="M{right} 12 V152" stroke="currentColor" opacity=".2" stroke-dasharray="3 4"/>'
 directions={2:['↓','↑'],3:['↓','→','↑'],4:['↓','←','→','↑']}[beats]
 for beat,direction in enumerate(directions):
  mid=15+(beat+.5)*440/beats
  svg+=f'<text x="{mid}" y="197" text-anchor="middle" fill="#e77b13" font-family="Arial" font-size="26">{direction}</text>'
 svg+=f'<text x="235" y="219" text-anchor="middle" fill="currentColor" font-family="Arial" font-size="11">'+('Conducting: one motion per main beat' if en else 'Marcación: un movimiento por tiempo principal')+'</text>'
 return f'<svg role="img" aria-label="{beats} '+('beats, each divided in '+str(parts) if en else 'tiempos, cada uno dividido en '+str(parts))+f'" viewBox="0 0 {width} 230" style="display:block;width:100%;height:auto;max-width:none;max-height:none;color:var(--notation-ink)">{svg}</svg>'
def table(en=False):
 columns=[]
 for compound in (False,True):
  title=('COMPOUND' if compound else 'SIMPLE') if en else ('COMPUESTOS' if compound else 'SIMPLES')
  subtitle=('Each beat divides into three' if compound else 'Each beat divides into two') if en else ('Cada tiempo se divide en tres' if compound else 'Cada tiempo se divide en dos')
  cards=[]
  for beats,name,namen in [(2,'binario','duple'),(3,'ternario','triple'),(4,'cuaternario','quadruple')]:
   meter=f'{beats*3}/8' if compound else f'{beats}/4'
   caption=(('Compound ' if compound else 'Simple ')+namen) if en else (('Compuesto ' if compound else 'Simple ')+name)
   cards.append(f'<section style="border:1px solid var(--notation-border);border-radius:12px;padding:12px;margin-top:12px;background:var(--notation-paper);color:var(--notation-ink)"><h4 style="color:#e77b13;margin:0 0 6px">{meter} · {caption}</h4>'+musical_card(beats,compound,en)+'</section>')
  columns.append(f'<div><h3 style="color:#e77b13;margin:0">{title}</h3><p>{subtitle}</p>'+''.join(cards)+'</div>')
 return '<div style="overflow-x:auto;margin:24px 0" role="region" aria-label="'+('Visual meter comparison' if en else 'Comparación visual de compases')+'"><div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;min-width:660px">'+''.join(columns)+'</div></div>'
chart=[]
for compound in (False,True):
 for beats in (2,3,4):
  chart.append({'beats':beats,'compound':compound,'svg':musical_card(beats,compound,False).split('>',1)[1].rsplit('</svg>',1)[0],'svgEn':musical_card(beats,compound,True).split('>',1)[1].rsplit('</svg>',1)[0]})
(R/'lib/solfeo/meter-comparison-graphics.json').write_text(json.dumps(chart,ensure_ascii=False,separators=(',',':'))+'\n')
blocks.append({'type':'meter-comparison-interactive','simpleCompoundIntro':True})
for number,(beats,size,meter,name,enname) in enumerate([(2,2,'2/4','Simple binario','Simple duple'),(3,2,'3/4','Simple ternario','Simple triple'),(4,2,'4/4','Simple cuaternario','Simple quadruple'),(2,3,'6/8','Compuesto binario','Compound duple'),(3,3,'9/8','Compuesto ternario','Compound triple'),(4,3,'12/8','Compuesto cuaternario','Compound quadruple')],1):
 count=beats*size;unit='negra con puntillo' if size==3 else 'negra';unit_en='dotted quarter' if size==3 else 'quarter'
 title=t(f'{meter} · {name}',f'{meter} · {enname}')
 explanation=t(f'<b>{meter} es un compás {name.lower()}.</b> Tiene <b>{beats} tiempos principales</b> de {unit}. Cada tiempo se divide en <b>{size} corcheas</b>: el compás reúne {count} corcheas agrupadas en {beats} grupos de {size}. Cada corchete inferior identifica un tiempo completo. La precuenta tiene {beats} tiempos principales.',f'<b>{meter} is {enname.lower()} meter.</b> It has <b>{beats} main {unit_en}-note beats</b>. Each beat divides into <b>{size} eighths</b>: the measure contains {count} eighths arranged in {beats} groups of {size}. Each lower bracket identifies a complete beat. The count-in has {beats} main beats.')
 row={'title':title,'meter':meter,'bars':[[{'pitch':'G4','dur':8} for _ in range(count)]],'beams':[list(range(i,i+size)) for i in range(0,count,size)],'space':8,'topOffset':62,'barStyles':{'0':'final'}}
 d={'type':'diagram','kind':'score','height':160,'rowHeights':[140],'rows':[row],'simpleCompoundIntro':True}
 k=api['vector'](d);v=copy.deepcopy(api['assets'][k]);notes=v['notes'];y=max(n['y'] for n in notes)+30
 for i in range(0,count,size):
  a=notes[i]['x']-5;b=notes[i+size-1]['x']+5;mid=(a+b)/2
  label=t(f'Tiempo {i//size+1}: {size} corcheas',f'Beat {i//size+1}: {size} eighths')
  v['svg']+=f'<path d="M{a} {y-5} V{y} H{b} V{y-5}" fill="none" stroke="#e77b13" stroke-width="1.2"/><text x="{mid}" y="{y+16}" text-anchor="middle" font-family="Arial" font-size="9" fill="#e77b13">{escape(label)}</text>'
 beatseconds=.75;step=beatseconds/size;duration=beats*beatseconds
 v['audio']={'bpm':80,'duration':duration,'stops':[duration],'events':[{'pitch':'G4','frequency':freq,'start':i*step,'duration':step,'visualIndex':i,'gain':.23 if i==0 else .19 if i%size==0 else .12} for i in range(count)],'pulses':[{'start':i*beatseconds,'beat':i+1,'beatsPerBar':beats,'beatSeconds':beatseconds,'bar':0} for i in range(beats)]}
 v['captionTitle']=t(f'Ejemplo {number}',f'Example {number}');v['captionHtml']=explanation;v['minDisplayWidth']=1000;assets[k]=v;d['vector']=k;blocks.append(d)
for folder,ident in [('solfeo-course/book-audit','local-solfeo-m04-c04'),('solfeo-infantil-course/books','local-solfeo-kids-m04-c04')]:
 path=R/'local-artifacts'/folder/(ident+'.json');b=json.loads(path.read_text());page=b['pages'][0]
 # Replace only this introductory page; preserve all following pages.
 page['blocks']=copy.deepcopy(blocks);b['sharedPlaybackControls']=True;b['vectors'].update(assets);path.write_text(json.dumps(b,ensure_ascii=False,separators=(',',':'))+'\n')
trpath.write_text(json.dumps(tr,ensure_ascii=False,separators=(',',':'))+'\n')
print('Updated both books with six classified meter examples after the interactive chart.')
