"""Local, idempotent symbol-tracing routines and compact ornament references.
Run after content generators. Preserves existing routines and quiz questions.
"""
import json,copy,runpy
from pathlib import Path
R=Path(__file__).resolve().parents[2]
source=R/'scripts/solfeo/build-reading-expression.py'
g={'__file__':str(source)}
exec(compile(source.read_text().split('# 6.1: retain original readings')[0],str(source),'exec'),g)
T=g['tr'];P=g['p'];score=g['score']
folders=[('solfeo-course/book-audit','local-solfeo-'),('solfeo-infantil-course/books','local-solfeo-kids-')]
back=R/'local-artifacts/symbol-writing-backup';back.mkdir(exist_ok=True)
def books(id):
 for folder,prefix in folders:
  path=R/'local-artifacts'/folder/(prefix+id+'.json')
  if path.exists():
   if not (back/path.name).exists():(back/path.name).write_bytes(path.read_bytes())
   yield path,json.loads(path.read_text())
def save(path,b):path.write_text(json.dumps(b,ensure_ascii=False,separators=(',',':'))+'\n')
def trace(b,group,es,en):
 title=g['t'](es,en)
 if not any(x.get('kind')==group and x.get('type')=='symbol-trace' for pg in b.get('practice',[]) for x in pg.get('blocks',[])):
  b.setdefault('practice',[]).append({'title':title,'blocks':[{'type':'symbol-trace','kind':group}]})
 b['practicePerTab']=True;b['lessonOnly']=False
# Independent exercises, all symbols of a class in one scrollable routine.
for id,groups in {'m03-c02':[('accidentals','Traza las cinco alteraciones','Trace the five accidentals'),('signatures','Traza el orden de sostenidos y bemoles','Trace the sharp and flat orders')],'m04-c12':[('flags','Corchetes y barras de unión','Flags and beams')],'m04-c02':[('ties','Traza ligaduras dentro y entre compases','Trace ties within and across bars')]}.items():
 for path,b in books(id):
  for args in groups:trace(b,*args)
  if id=='m04-c12':b['noQuiz']=True
  save(path,b)
for module,ids in [(7,range(1,7)),(8,range(1,6))]:
 for i in ids:
  for path,b in books(f'm{8 if module==7 else 9:02d}-c{i:02d}'):
   trace(b,f'{module}.{i}',f'Traza los signos de la clase {module}.{i}',f'Trace the markings of lesson {module}.{i}')
   save(path,b)
# 5.1 was lesson-only: expose its new practice item in both course shells.
for folder,prefix in [('solfeo-course','local-solfeo-'),('solfeo-infantil-course','local-solfeo-kids-')]:
 path=R/'local-artifacts'/folder/'structure.json'
 structure=json.loads(path.read_text())
 for section in structure['sections']:
  for cls in section['classes']:
   if cls['id']==prefix+'m04-c12' and not any(item['item_type']=='EXERCISE' for item in cls['items']):
    item=copy.deepcopy(cls['items'][0]);item.update(id=cls['id']+'-exercise',item_type='EXERCISE',title='Flags and beams',title_es='Corchetes y barras de unión',order_index=len(cls['items']))
    cls['items'].append(item)
 save(path,structure)
# Table rows: octave directions and continuous glissandi are techniques, not grace notes.
rows=[('Octava alta · 8va','8va','Colocada arriba, pide tocar una octava por encima de lo escrito, hasta el final de la línea discontinua.','Placed above, play one octave above the written notes until the dashed line ends.'),('Octava baja · 8va bassa','8va bassa','Colocada debajo, pide una octava por debajo. También se encuentra la abreviatura 8vb.','Placed below, play one octave below. The abbreviation 8vb is also encountered.'),('Glissando ascendente','gliss. ↗','Deslizamiento de una nota grave a otra aguda. El modelo sonoro es continuo; en instrumentos de altura fija se oyen pasos intermedios.','A glide from a lower to a higher note. The audio model is continuous; fixed-pitch instruments produce intermediate steps.'),('Glissando descendente','gliss. ↘','Deslizamiento de una nota aguda a otra grave. La línea conecta los extremos y no es una ligadura.','A glide from a higher to a lower note. The line connects the endpoints and is not a slur.')]
for path,b in books('m08-c06'):
 for block in b['pages'][0]['blocks']:
  if 'data-expression-table="ornaments"' in block.get('text','') and 'Octava alta' not in block['text']:
   old=block['text'];old_en=T.get(old,old)
   def added(en=False):return ''.join(f'<tr><th scope="row"><span data-dynamic-symbol="true">{symbol}</span><span>{["Octave above","Octave below","Ascending glissando","Descending glissando"][i] if en else name}</span></th><td>{descen if en else desc}</td></tr>' for i,(name,symbol,desc,descen) in enumerate(rows))
   block['text']=old.replace('</tbody>',added()+'</tbody>');T[block['text']]=old_en.replace('</tbody>',added(True)+'</tbody>')
 # Remove only the final two duplicate, two-system comparison models on displayed page 3.
 pg=b['pages'][1];cut=next((i for i,x in enumerate(pg['blocks']) if x.get('text','').startswith('Escucha las dos versiones de la misma melodía.')),None)
 if cut is not None:pg['blocks']=pg['blocks'][:cut]
 # Preserve all eight reading routines, retain their ending four bars and tonic.
 modes=['appoggiatura','acciaccatura','tr','mordent','upper_mordent','turn']
 for i,pg in enumerate(b['practice']):
  for j,block in enumerate(pg['blocks']):
   if block.get('type')=='diagram' and len(block.get('rows',[]))>1:
    row=block['rows'][-1];key=next(k for k,v in g['KEYS'].items() if v[0]==row.get('key',0));bars=copy.deepcopy(row['bars']);title=block.get('expressionTerm',pg['title'])
    new=score(title,T.get(title,title),row.get('meter',block['rows'][0].get('meter','4/4')),bars,key,60,{'mode':modes[i%6]})[-1];pg['blocks'][j]=new;b['vectors'][new['vector']]=g['assets'][new['vector']]
  for block in pg['blocks']:
   if block.get('type')=='p' and 'ocho compases' in block.get('text',''):
    old=block['text'];block['text']=old.replace('ocho compases','cuatro compases');T[block['text']]=T.get(old,old).replace('eight measures','four measures')
 symbols=['appoggiatura','acciaccatura','trill','lower-mordent','upper-mordent','turn','ottava-up','ottava-down','gliss-up','gliss-down']
 names=['apoyatura','acciaccatura','trino','mordente inferior','mordente superior','grupeto','octava alta','octava baja','glissando ascendente','glissando descendente']
 for symbol,name in zip(symbols,names):
  if not any(q.get('traceSymbol')==symbol for q in b['questions']):b['questions'].append({'traceSymbol':symbol,'question_es':f'Traza el modelo de {name} sobre el pentagrama.','question_en':f'Trace the {symbol.replace("-"," ")} model on the staff.','choices':[],'correct':0,'explanation_es':'Completa todos los trazos grises y conserva su posición respecto a las notas.','explanation_en':'Complete all grey strokes and preserve their placement relative to the notes.'})
 save(path,b)
# Uniform route presentation, notation, click and synchronized measure order.
route_classes={'m09-c01':['repeat','volta','volta3'],'m09-c02':['dsfine','dccoda'],'m09-c03':['dcfine','dscoda']}
for id,kinds in route_classes.items():
 for path,b in books(id):
  for i,pg in enumerate(b['pages']):
   pg['title']=pg['title'].replace('9.','8.',1)
   pg['layout']='full-width'
   pg['blocks']=[({'type':'repeat-route','kind':kinds[min(i,len(kinds)-1)]} if x.get('type')=='diagram' else x) for x in pg['blocks']]
  # Keep the existing routines, adding an explicit rehearsal set with all routes.
  if id=='m09-c03':
   title=g['t']('Recorridos completos y tacet la primera vez','Complete routes and tacet on the first pass')
   if not any(pg['title']==title for pg in b['practice']):b['practice'].append({'title':title,'blocks':[{'type':'repeat-route','kind':k} for k in ['dcfine','dsfine','dccoda','dscoda','volta','tacet']]})
   if not any(x.get('kind')=='tacet' for pg in b['pages'] for x in pg['blocks']):b['pages'].append({'title':g['t']('Tacet la primera vez','Tacet on the first pass'),'blocks':[P('Tacet indica silencio. Para callar solo en la primera pasada se escribe «tacet la primera vez»; la segunda se interpreta. No significa simplemente omitir un matiz.','Tacet means silence. To remain silent only on the first pass, write “tacet the first time”; play on the second pass. It does not simply mean omitting a dynamic marking.'),{'type':'repeat-route','kind':'tacet'}]})
  for i,pg in enumerate(b['practice']):
   for j,x in enumerate(pg['blocks']):
    if x.get('type')=='diagram':pg['blocks'][j]={'type':'repeat-route','kind':kinds[i%len(kinds)]}
  save(path,b)
# Keep surrounding explanations aligned with the authored route markers.
corrections={
 'En el ejemplo, el segno está en el compás 1 y Fine, al terminar el 2. La orden al terminar el 4 produce el recorrido <b>1-2-3-4 / 1-2 y fin</b>.':('En el ejemplo, el segno está en el compás 2 y Fine, al terminar el 3. La orden al terminar el 4 produce el recorrido <b>1-2-3-4 / 2-3 y fin</b>.','The segno is in bar 2 and Fine ends bar 3. The instruction at the end of bar 4 gives <b>1-2-3-4 / 2-3 and stop</b>.'),
 '<b>D.S. al Coda:</b> toca 1-2-3; regresa al segno del compás 1. En la nueva pasada, al cerrar el compás 2, salta a la coda del compás 4. Recorrido: 1-2-3 / 1-2 / 4.':('<b>D.S. al Coda:</b> toca 1-2-3; regresa al segno del compás 2. Al cerrar ese compás, salta a la coda del compás 4. Recorrido: 1-2-3 / 2 / 4.','<b>D.S. al Coda:</b> play 1-2-3; return to the segno in bar 2, then jump to the coda in bar 4. Route: 1-2-3 / 2 / 4.')}
for id in route_classes:
 for path,b in books(id):
  for pg in b['pages']+b['practice']:
   for block in pg['blocks']:
    if block.get('text') in corrections:
     es,en=corrections[block['text']];block['text']=g['t'](es,en)
  save(path,b)
# Standardize remaining module-eight system dimensions without stretching glyphs.
for id in ['m09-c04','m09-c05']:
 for path,b in books(id):
  for pg in b['pages']+b['practice']:
   pg['title']=pg['title'].replace('9.','8.',1)
  for v in b['vectors'].values():
   if v.get('kind')=='score':v.pop('minDisplayWidth',None)
  save(path,b)
(R/'lib/solfeo/book-en.json').write_text(json.dumps(T,ensure_ascii=False,separators=(',',':'))+'\n')
(R/'local-artifacts/symbol-writing-provenance.json').write_text(json.dumps({'scope':'local-only','sources':['https://smufl.formats.music/latest/tables/repeats.html','https://smufl.formats.music/latest/tables/octaves.html','https://lilypond.org/doc/v2.24/Documentation/notation/repeats','https://dictionary.onmusic.org/terms/3453-tacet'],'tracing':'Single centre lines, sampled continuously, shared MeterTraceBoard. Not font outlines.','tacet':'Authored example explicitly says first time tacet; it is not the generic meaning of tacet.'},ensure_ascii=False,indent=2)+'\n')
print('Updated local classic/kids books; preserved existing routines and non-ornament quizzes.')
