"""Melodic practice for the six meters introduced in lesson 5.4."""
from pathlib import Path
import json,copy,subprocess
R=Path(__file__).resolve().parents[2];S=R/'scripts/solfeo/build-module-one-book.py';api={'__file__':str(S)}
exec(compile(S.read_text().split("pages=ns['DATA']['pages'];lessons=[]")[0],str(S),'exec'),api)
trpath=R/'lib/solfeo/book-en.json';tr=json.loads(trpath.read_text())
def t(es,en):tr[es]=en;return es
freq=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(Object.fromEntries(['C4','D4','E4','F4','G4','A4'].map(n=>[n,require('@tonaljs/note').get(n).freq]))))"],cwd=R))
models=[('2/4',2,2,'Simple binario','Simple duple',['E4','G4','F4','D4'],[{'pitch':'C4','dur':2}]),('3/4',3,2,'Simple ternario','Simple triple',['G4','E4','F4','A4','G4','D4'],[{'pitch':'C4','dur':2,'dot':True}]),('4/4',4,2,'Simple cuaternario','Simple quadruple',['E4','F4','G4','A4','G4','E4','F4','D4'],[{'pitch':'C4','dur':1}]),('6/8',2,3,'Compuesto binario','Compound duple',['C4','E4','G4','A4','F4','D4'],[{'pitch':'C4','dur':2,'dot':True}]),('9/8',3,3,'Compuesto ternario','Compound triple',['E4','G4','A4','G4','E4','F4','E4','F4','D4'],[{'pitch':'C4','dur':2,'dot':True},{'pitch':'C4','dur':4,'dot':True}]),('12/8',4,3,'Compuesto cuaternario','Compound quadruple',['C4','E4','G4','A4','G4','F4','E4','G4','F4','E4','F4','D4'],[{'pitch':'C4','dur':1,'dot':True}])]
practice=[];assets={}
for idx,(meter,beats,parts,name,enname,pitches,ending) in enumerate(models,1):
 n=len(pitches);bars=[[{'pitch':x,'dur':8} for x in pitches],ending]
 row={'title':t(f'{meter} · {name} · melodía y resolución en Do',f'{meter} · {enname} · melody resolving to C'),'meter':meter,'bars':bars,'beams':[list(range(i,i+parts)) for i in range(0,n,parts)],'ties':[[n,n+1]] if len(ending)==2 else [],'space':8,'topOffset':62,'barStyles':{'1':'final'}}
 d={'type':'diagram','kind':'score','height':165,'rowHeights':[150],'rows':[row]};key=api['vector'](d);v=copy.deepcopy(api['assets'][key]);beatsec=.75;step=beatsec/parts;barsec=beats*beatsec
 events=[{'pitch':x,'frequency':freq[x],'start':i*step,'duration':step,'gain':.17,'visualIndex':i} for i,x in enumerate(pitches)]
 events.append({'pitch':'C4','frequency':freq['C4'],'start':barsec,'duration':barsec,'gain':.17,'visualIndex':n})
 v['audio']={'bpm':80,'duration':barsec*2,'stops':[barsec*2],'events':events,'pulses':[{'start':i*beatsec,'beat':i%beats+1,'beatsPerBar':beats,'beatSeconds':beatsec,'bar':i//beats} for i in range(beats*2)]}
 v['minDisplayWidth']=1000;assets[key]=v;d['vector']=key
 text=t(f'Escucha la melodía en {meter}. Marca sus {beats} tiempos principales y canta las notas siguiendo las agrupaciones de {parts} corcheas. Repite primero con el modelo y después sin él. Mantén el Do final durante todo el último compás, sin interrumpir el pulso.',f'Listen to the melody in {meter}. Mark its {beats} main beats and sing the notes following groups of {parts} eighths. Repeat with the model, then without it. Hold the final C throughout the last measure while maintaining the pulse.')
 practice.append({'title':t(f'Práctica {idx} · {meter} · {name.lower()}',f'Practice {idx} · {meter} · {enname.lower()}'),'blocks':[{'type':'p','text':text,'authoredPractice':True},d]})
for folder,ident in [('solfeo-course/book-audit','local-solfeo-m04-c04'),('solfeo-infantil-course/books','local-solfeo-kids-m04-c04')]:
 path=R/'local-artifacts'/folder/(ident+'.json');book=json.loads(path.read_text());book['practice']=copy.deepcopy(practice);book['vectors'].update(assets);path.write_text(json.dumps(book,ensure_ascii=False,separators=(',',':'))+'\n')
trpath.write_text(json.dumps(tr,ensure_ascii=False,separators=(',',':'))+'\n')
print('Replaced stale practice with six melodic routines and full-measure C4 endings.')
