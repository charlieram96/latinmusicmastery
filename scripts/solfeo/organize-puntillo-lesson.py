"""Organize the approved dotted-note lesson; preserve removed source pages locally."""
from pathlib import Path
import json,copy
from xml.sax.saxutils import escape
R=Path(__file__).resolve().parents[2]
p=R/'local-artifacts/solfeo-course/book-audit/local-solfeo-m04-c02.json'
archive=R/'local-artifacts/solfeo-course/archived-lessons/puntillo-page-review'
archive.mkdir(parents=True,exist_ok=True)
source=archive/'original-book.json'
if not source.exists():source.write_text(p.read_text())
b=json.loads(source.read_text());old=copy.deepcopy(b['pages'])
S=R/'scripts/solfeo/build-module-one-book.py';api={'__file__':str(S)}
exec(compile(S.read_text().split("pages=ns['DATA']['pages'];lessons=[]")[0],str(S),'exec'),api)
tpath=R/'lib/solfeo/book-en.json';translations=json.loads(tpath.read_text())
def tr(es,en):translations[es]=en;return es
def text(es,en,kind='p'):return {'type':kind,'text':tr(es,en)}
def compile_block(block):
 k=api['vector'](block);v=copy.deepcopy(api['assets'][k]);v['minDisplayWidth']=850
 events=[e for row in block['rows'] for bar in row.get('bars',[]) for e in bar if not e.get('rest')]
 for n,e in zip(v['notes'],events):n['beats']=4/e.get('dur',4)*(2-2**(-e.get('dots',1 if e.get('dot') else 0)))
 block['vector']=k;b['vectors'][k]=v;return block

def example(dots=1,info=False):
 title=tr('Negra con puntillo y corchea','Dotted quarter and eighth') if dots==1 else tr('Negra con doble puntillo y semicorchea','Double-dotted quarter and sixteenth')
 row={'title':title,'meter':'2/4','bars':[[{'pitch':'G4','dur':4,'dots':dots},{'pitch':'A4','dur':8 if dots==1 else 16}],[{'pitch':'C5','dur':2}]],'barStyles':{'1':'final'},'space':8,'topOffset':64,'notePadding':20}
 if info:row.pop('title',None)
 block=compile_block({'type':'diagram','kind':'score','height':145,'rowHeights':[145],'rows':[row]})
 if not info:return block
 v=copy.deepcopy(b['vectors'][block['vector']]);block['vector']+='-info';b['vectors'][block['vector']]=v;pad=105;original=v['svg'];n=v['notes'][0];x=n['x'];y=n['y']+pad
 labels=[(85,tr('Negra: 1 tiempo','Quarter: 1 beat'),x,y),(260,tr('Primer puntillo: ½ tiempo','First dot: ½ beat'),x-4+8*1.8,y-4)]
 if dots==2:labels.append((445,tr('Segundo puntillo: ¼ de tiempo','Second dot: ¼ beat'),x-4+8*1.8+6,y-4))
 overlay=''
 for lx,label,tx,ty in labels:
  overlay+=f'<text x="{lx}" y="32" text-anchor="middle" fill="#252723" font-family="Arial" font-size="12">{escape(label)}</text><path d="M{lx} 43 L{tx} {ty-8}" fill="none" stroke="#e77b13" stroke-width="1.5"/><path d="M{tx-3} {ty-13} L{tx} {ty-6} L{tx+3} {ty-13}" fill="none" stroke="#e77b13" stroke-width="1.5"/>'
 total=tr('1 + ½ = 1½ tiempos = 3 corcheas','1 + ½ = 1½ beats = 3 eighth notes') if dots==1 else tr('1 + ½ + ¼ = 1¾ tiempos = 7 semicorcheas','1 + ½ + ¼ = 1¾ beats = 7 sixteenth notes')
 h=v['height']+pad+40
 overlay+=f'<text x="297" y="{h-18}" text-anchor="middle" font-family="Arial" font-size="16" font-weight="700" fill="#e77b13">{escape(total)}</text>'
 v['svg']=f'<g transform="translate(0 {pad})">{original}</g>'+overlay;v['height']=h
 for note in v['notes']:note['y']+=pad
 v['examples']=[{'title':title,'top':0,'bottom':h}]
 block['height']=h-24
 return block

# Archive by the original visible page numbers, before inserting new content.
removed=[6,9,11,12,13,14,15]
(archive/'removed-pages.json').write_text(json.dumps([{'originalPage':n,'page':old[n-2]} for n in removed],ensure_ascii=False,indent=2))
intro=old[0]['blocks']
simple={'title':b['title'],'blocks':intro[:3]+[example(1,True),text('Cuenta la negra como un tiempo y el puntillo como medio tiempo. La corchea siguiente completa el compás de 2/4. El segundo compás permite cerrar y sostener el sonido.','Count the quarter as one beat and the dot as half a beat. The following eighth completes the 2/4 bar. The second bar closes and sustains the sound.'),example(1)]}
double={'title':tr('El doble puntillo: paso a paso','The double dot: step by step'),'blocks':[text('El primer puntillo añade la mitad del valor de la figura. El segundo añade la mitad del primer puntillo. En una negra: <b>1 + ½ + ¼ = 1¾ tiempos</b>. Es un solo sonido continuo. Una semicorchea más completa los dos tiempos del compás.','The first dot adds half the figure’s value. The second adds half the first dot’s value. For a quarter note: <b>1 + ½ + ¼ = 1¾ beats</b>. This is one continuous sound. One more sixteenth completes the two-beat bar.'),example(2,True),example(2)]}
# Keep the existing additional examples, giving each short staff a closing bar.
extra=copy.deepcopy(old[2])
for block in extra['blocks']:
 if block.get('rows'):
  for row in block['rows']:
   if len(row.get('bars',[]))==1:row['bars'].append([{'pitch':'C5','dur':2}]);row['barStyles']={'1':'final'}
  compile_block(block)
ligature={'title':tr('La ligadura de prolongación','The tie'),'blocks':intro[3:6]}
ligature['blocks'].append(compile_block({'type':'diagram','kind':'score','height':150,'rowHeights':[150],'rows':[{'title':tr('Un solo ataque al cruzar la barra de compás','One attack across the barline'),'meter':'2/4','space':8,'topOffset':64,'bars':[[{'pitch':'C4','dur':4},{'pitch':'G4','dur':4}],[{'pitch':'G4','dur':8},{'pitch':'C5','dur':4,'dot':True}]],'ties':[[1,2]],'barStyles':{'1':'final'}}]}))
b['pages']=[simple,old[5],old[6],old[8],double,extra,old[3],ligature]
for folder,sub,prefix in [('solfeo-course','book-audit','local-solfeo-'),('solfeo-infantil-course','books','local-solfeo-kids-')]:
 target=R/'local-artifacts'/folder/sub/(prefix+'m04-c02.json');current=json.loads(target.read_text());current['pages']=copy.deepcopy(b['pages']);current['vectors']=b['vectors'];target.write_text(json.dumps(current,ensure_ascii=False,separators=(',',':'))+'\n')
tpath.write_text(json.dumps(translations,ensure_ascii=False,separators=(',',':'))+'\n')
print('8 content pages; original pages archived:',removed)
