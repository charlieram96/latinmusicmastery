"""Show complementary opening and closing measures with synchronized pickup audio."""
from pathlib import Path
import json,copy,subprocess
from xml.sax.saxutils import escape
R=Path(__file__).resolve().parents[2];S=R/'scripts/solfeo/build-module-one-book.py';api={'__file__':str(S)}
exec(compile(S.read_text().split("pages=ns['DATA']['pages'];lessons=[]")[0],str(S),'exec'),api)
tp=R/'lib/solfeo/book-en.json';raw=tp.read_text();tr=json.loads(raw)
def t(es,en):tr[es]=en;return es
def p(es,en):return {'type':'p','tag':'anacrusis-completion','text':t(es,en)}
bars=[[{'pitch':'D4','dur':8},{'pitch':'E4','dur':8}],[{'pitch':'G4','dur':4},{'pitch':'E4','dur':4}],[{'pitch':'C4','dur':4}]]
row={'meter':'2/4','bars':bars,'pickup':True,'beams':[[0,1]],'barStyles':{'2':'final'},'space':8,'topOffset':64,'notePadding':22}
d={'type':'diagram','kind':'score','tag':'anacrusis-completion','height':140,'rowHeights':[140],'rows':[row]}
k=api['vector'](d);v=copy.deepcopy(api['assets'][k]);pad=55
v['svg']=f'<g transform="translate(0 {pad})">{v["svg"]}</g>'
for note in v['notes']:note['y']+=pad
first=(v['notes'][0]['x']+v['notes'][1]['x'])/2;last=v['notes'][-1]['x'];bottom=max(n['y'] for n in v['notes'])+35
for x,es,en in [(first,'Inicio incompleto: 1 tiempo','Incomplete opening: 1 beat'),(last,'Final incompleto: 1 tiempo','Incomplete ending: 1 beat')]:
 v['svg']+=f'<text x="{x}" y="22" text-anchor="middle" font-family="Arial" font-size="9" fill="#e77b13">{escape(t(es,en))}</text>'
for x,es,en in [(first,'Dos corcheas = 1 tiempo','Two eighths = 1 beat'),(last,'Do4 negra = 1 tiempo','C4 quarter = 1 beat')]:
 v['svg']+=f'<text x="{x}" y="{bottom}" text-anchor="middle" font-family="Arial" font-size="8" fill="#e77b13">{escape(t(es,en))}</text>'
# A return arrow is explanatory only, not a tie or a repeat instruction.
y=bottom+14
v['svg']+=f'<path d="M{last} {y} C{last} {y+68} {first} {y+68} {first} {y} m-4 7 l4 -7 l4 7" fill="none" stroke="#e77b13" stroke-width="1.3"/>'
for yy,es,en in [(y+76,'1 tiempo final + 1 tiempo inicial = 2 tiempos','1 closing beat + 1 opening beat = 2 beats'),(y+93,'Juntos completan la duración de un compás de 2/4.','Together they complete the duration of one 2/4 measure.')]:
 v['svg']+=f'<text x="298" y="{yy}" text-anchor="middle" font-family="Arial" font-size="10" fill="#e77b13">{escape(t(es,en))}</text>'
v.update(height=y+112,minDisplayWidth=1000)
freq=json.loads(subprocess.check_output(['node','-e',"const n=require('@tonaljs/note');process.stdout.write(JSON.stringify(Object.fromEntries(['C4','D4','E4','G4'].map(p=>[p,n.get(p).freq]))))"],cwd=R))
time=.75;events=[];idx=0
for bar in bars:
 for note in bar:
  beats=4/note['dur'];v['notes'][idx]['beats']=beats;events.append({'pitch':note['pitch'],'frequency':freq[note['pitch']],'start':time,'duration':beats*.75,'gain':.16,'visualIndex':idx});time+=beats*.75;idx+=1
v['audio']={'bpm':80,'duration':time,'stops':[time],'events':events,'pulses':[{'start':i*.75,'beat':i%2+1,'beatsPerBar':2,'beatSeconds':.75,'bar':i//2} for i in range(5)]}
k+='-anacrusis-completion';d.update(vector=k,height=v['height']-24)
blocks=[p('<b>Cómo se complementan la anacrusa y el compás final</b>','<b>How the pickup and final measure complement each other</b>'),p('En muchas obras, el compás inicial de anacrusa y el compás final tienen duraciones complementarias. <b>No es un error ni faltan notas:</b> juntos suman la duración de un compás completo. Es una convención frecuente, no una obligación de todas las obras.','In many works, the opening pickup and the final measure have complementary durations. <b>This is not an error or missing notes:</b> together they total one complete measure. This is a common convention, not a requirement for every work.'),p('En este ejemplo de <b>2/4</b>, las dos corcheas iniciales suman <b>un tiempo</b> y entran en el <b>tiempo 2</b>. Después hay un compás completo de dos negras. El último compás contiene solo <b>Do4 negra, un tiempo</b>: completa la duración que falta al inicio. La flecha curva relaciona ambos extremos; <b>no es una ligadura ni indica repetir</b>.','In this <b>2/4</b> example, the two opening eighths total <b>one beat</b> and enter on <b>beat 2</b>. A full measure of two quarters follows. The final measure contains only <b>a C4 quarter, one beat</b>: it complements the opening duration. The curved arrow connects the two ends; <b>it is neither a tie nor a repeat instruction</b>.'),d]
for path in [R/'local-artifacts/solfeo-course/book-audit/local-solfeo-m04-c03.json',R/'local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m04-c03.json']:
 rawbook=path.read_text();b=json.loads(rawbook);page=next(pg for pg in b['pages'] if pg['title'].startswith('Anacrusa'))
 page['blocks']=[x for x in page['blocks'] if x.get('tag')!='anacrusis-completion']
 # Place after the existing demonstration and its listening instructions, before sources.
 at=next((i for i,x in enumerate(page['blocks']) if x['type']=='small'),len(page['blocks']))
 page['blocks'][at:at]=blocks;b['vectors'][k]=v
 path.write_text(json.dumps(b,ensure_ascii=False,indent=2 if rawbook.count('\n')>2 else None)+'\n')
tp.write_text(json.dumps(tr,ensure_ascii=False,indent=2 if raw.count('\n')>2 else None)+'\n')
print('Complementary pickup and ending added in both books.')
