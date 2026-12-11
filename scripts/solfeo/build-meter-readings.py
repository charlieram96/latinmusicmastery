from pathlib import Path
import json,copy,subprocess
R=Path(__file__).resolve().parents[2];S=R/'scripts/solfeo/build-module-one-book.py';api={'__file__':str(S)}
exec(compile(S.read_text().split("pages=ns['DATA']['pages'];lessons=[]")[0],str(S),'exec'),api)
trpath=R/'lib/solfeo/book-en.json';tr=json.loads(trpath.read_text())
def t(es,en):tr[es]=en;return es
freq=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(Object.fromEntries(['C4','D4','E4','F4','G4'].map(n=>[n,require('@tonaljs/note').get(n).freq]))))"],cwd=R))
models=[('2/4',2,2,'Simple binario','Simple duple',['C4','D4','E4','D4'],[{'pitch':'C4','dur':2}]),('3/4',3,2,'Simple ternario','Simple triple',['C4','D4','E4','F4','E4','D4'],[{'pitch':'C4','dur':2,'dot':True}]),('4/4',4,2,'Simple cuaternario','Simple quadruple',['C4','D4','E4','G4','F4','E4','D4','D4'],[{'pitch':'C4','dur':1}]),('6/8',2,3,'Compuesto binario','Compound duple',['C4','E4','G4','F4','E4','D4'],[{'pitch':'C4','dur':2,'dot':True}]),('9/8',3,3,'Compuesto ternario','Compound triple',['C4','D4','E4','G4','F4','E4','F4','E4','D4'],[{'pitch':'C4','dur':2,'dot':True},{'pitch':'C4','dur':4,'dot':True}]),('12/8',4,3,'Compuesto cuaternario','Compound quadruple',['C4','D4','E4','G4','F4','E4','D4','E4','F4','E4','D4','D4'],[{'pitch':'C4','dur':1,'dot':True}])]
pages=[];assets={}
for start,es,en in [(0,'Lectura de compases simples','Reading simple meters'),(3,'Lectura de compases compuestos','Reading compound meters')]:
 blocks=[{'type':'p','text':t('Escucha, marca los tiempos principales y canta cada melodía. Conserva el pulso durante el Do final: ocupa todo el último compás. Las barras de unión muestran las subdivisiones de cada tiempo.','Listen, mark the main beats and sing each melody. Keep the pulse throughout the final C: it fills the last measure. Beams show the subdivisions of each beat.')}]
 for idx,(meter,beats,parts,name,enname,pitches,ending) in enumerate(models[start:start+3],start+1):
  n=len(pitches);bars=[[{'pitch':x,'dur':8} for x in pitches],ending];ties=[[n,n+1]] if len(ending)==2 else []
  row={'title':t(f'{meter} · {name} · ascenso y descenso',f'{meter} · {enname} · ascending and descending'),'meter':meter,'bars':bars,'beams':[list(range(i,i+parts)) for i in range(0,n,parts)],'ties':ties,'space':8,'topOffset':62,'barStyles':{'1':'final'}}
  d={'type':'diagram','kind':'score','height':150,'rowHeights':[135],'rows':[row]};key=api['vector'](d);v=copy.deepcopy(api['assets'][key]);beatsec=.75;step=beatsec/parts;barsec=beats*beatsec
  events=[{'pitch':x,'frequency':freq[x],'start':i*step,'duration':step,'gain':.17,'visualIndex':i} for i,x in enumerate(pitches)]
  events.append({'pitch':'C4','frequency':freq['C4'],'start':barsec,'duration':barsec,'gain':.17,'visualIndex':n})
  v['audio']={'bpm':80,'duration':barsec*2,'stops':[barsec*2],'events':events,'pulses':[{'start':i*beatsec,'beat':i%beats+1,'beatsPerBar':beats,'beatSeconds':beatsec,'bar':i//beats} for i in range(beats*2)]}
  v['captionTitle']=t(f'Lectura {idx} · {meter}',f'Reading {idx} · {meter}')
  v['captionHtml']=t(f'{name}: {beats} tiempos principales por compás, con {parts} corcheas por tiempo. Canta sin añadir acentos escritos y resuelve en Do.',f'{enname}: {beats} main beats per measure, with {parts} eighth notes per beat. Sing without added written accents and resolve to C.')
  v['minDisplayWidth']=1000;assets[key]=v;d['vector']=key;blocks.append(d)
 pages.append({'title':t(es,en),'blocks':blocks})
for folder,ident in [('solfeo-course/book-audit','local-solfeo-m04-c04'),('solfeo-infantil-course/books','local-solfeo-kids-m04-c04')]:
 path=R/'local-artifacts'/folder/(ident+'.json');book=json.loads(path.read_text());book['pages']=[book['pages'][0],*copy.deepcopy(pages)];book['vectors'].update(assets);path.write_text(json.dumps(book,ensure_ascii=False,separators=(',',':'))+'\n')
trpath.write_text(json.dumps(tr,ensure_ascii=False,separators=(',',':'))+'\n')
print('Six readings, two pages, meter-matched count-in and tonic endings.')
