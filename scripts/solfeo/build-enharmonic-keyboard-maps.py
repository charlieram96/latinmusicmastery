"""Three comparable spellings and an interactive keyboard, in both directions."""
from pathlib import Path
import json
R=Path.cwd();helper=R/'scripts/solfeo/build-key-signature-diagrams.py'
exec(compile(helper.read_text().split('blocks={}')[0],str(helper),'exec'))
rows=[['C4','D4','E4','F4','G4','A4','B4','C5'],['B#3','C##4','D##4','E#4','F##4','G##4','A##4','B#4'],['Dbb4','Ebb4','Fb4','Gbb4','Abb4','Bbb4','Cb5','Dbb5']]
names={'C':'Do','D':'Re','E':'Mi','F':'Fa','G':'Sol','A':'La','B':'Si'}
for descending in [False,True]:
 id='m03-c02-keyboard-'+('descending' if descending else 'ascending')
 start(id,'Descendente: distintas escrituras, mismas teclas' if descending else 'Ascendente: distintas escrituras, mismas teclas','Descending: different spellings, same keys' if descending else 'Ascending: different spellings, same keys',510)
 for r,(row,base) in enumerate(zip(rows,[240,350,460])):
  txt(['Misma tecla: escritura natural','Misma tecla: escrituras con sostenidos','Misma tecla: escrituras con bemoles'][r],40,base-47,10,'#265b4d',True)
  ns['staff'](35,H-base,525,'G',6.8)
  c.setStrokeColor(ns['INK']);c.setLineWidth(.7);c.line(555,H-base,555,H-base+27.2);c.setLineWidth(1.7);c.line(560,H-base,560,H-base+27.2)
  for i,pitch in enumerate(reversed(row) if descending else row):
   x=123+i*58
   c.elements.append(f'<g class="manual-note" style="--note-order:{len(hits)}">');yy=ns['note'](pitch,x,H-base,'G',1,6.8,acc=True);c.elements.append('</g>')
   hits.append({'pitch':pitch,'x':x+4,'y':H-yy,'dur':1})
   label=names[pitch[0]]+pitch[1:].replace('##','𝄪').replace('bb','𝄫').replace('#','♯').replace('b','♭')
   txt(label,x+4,base+31,10)
 c.elements.append('<path d="M30 212.8 C17 212.8 25 267 17 307 C13 325 9 331 5 336.4 C9 342 13 348 17 366 C25 406 17 460 30 460" fill="none" stroke="#252723" stroke-width="2"/>')
 c.elements.append('<path d="M35 212.8 V460 M555 212.8 V460" fill="none" stroke="#252723" stroke-width=".7"/><path d="M560 212.8 V460" fill="none" stroke="#252723" stroke-width="1.7"/>')
 end();new[id]['kind']='enharmonic-map';new[id]['descending']=descending
for f in ['local-artifacts/solfeo-course/book-audit/local-solfeo-m03-c02.json','local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m03-c02.json']:
 p=R/f;d=json.loads(p.read_text());page=next(p for p in d['pages'] if p['title']=='Un teclado, varias escrituras');page['layout']='source-sections'
 page['blocks']=[b for b in page['blocks'] if b['type']!='diagram']
 page['blocks'][1:1]=[{'type':'diagram','kind':'enharmonic-map','vector':'m03-c02-keyboard-'+direction} for direction in ['ascending','descending']]
 
 def update_references(value):
  if isinstance(value,dict):
   if value.get('vector')=='06d420e8100043eb':value['vector']='m03-c02-keyboard-ascending'
   for child in value.values():update_references(child)
  elif isinstance(value,list):
   for child in value:update_references(child)
 update_references(d)
 d['vectors'].update(new);d['vectors'].pop('06d420e8100043eb',None);p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
p=R/'lib/solfeo/book-en.json';d=json.loads(p.read_text());d.update(translations);d.update({'Misma tecla: escritura natural':'Same key: natural spelling','Misma tecla: escrituras con sostenidos':'Same key: sharp spellings','Misma tecla: escrituras con bemoles':'Same key: flat spellings'})
for row in rows:
 for pitch in row:
  label=names[pitch[0]]+pitch[1:].replace('##','𝄪').replace('bb','𝄫').replace('#','♯').replace('b','♭');d[label]=pitch.replace('##','𝄪').replace('bb','𝄫').replace('#','♯').replace('b','♭')
p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
