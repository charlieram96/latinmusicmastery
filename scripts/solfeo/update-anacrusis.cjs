const fs=require('node:fs');const {get}=require('@tonaljs/note');const {diagramSound}=require('./score-audio.cjs');
const {execFileSync}=require('node:child_process');
const rows=[
 {title:'4/4 · dos corcheas de anacrusa: entra en el cuarto tiempo',meter:'4/4',bars:[[['D4',8],['E4',8]],[['F4',4],['E4',4],['G4',2]],[['C4',1]]],beams:[[0,1]]},
 {title:'3/4 · corchea y dos semicorcheas de anacrusa: entra en el tercer tiempo',meter:'3/4',bars:[[['D4',8],['E4',16],['F4',16]],[['G4',4],['F4',8],['E4',8],['D4',4]],[['C4',2,1]]],beams:[[0,1,2],[4,5]]},
 {title:'2/4 · dos corcheas de anacrusa: entra en el segundo tiempo',meter:'2/4',bars:[[['D4',8],['E4',8]],[['F4',8],['E4',16],['D4',16],['G4',4]],[['C4',2]]],beams:[[0,1],[2,3,4]]}
].map(r=>({...r,pickup:true,bars:r.bars.map(bar=>bar.map(([pitch,dur,dots])=>({pitch,dur,...(dots?{dots}:{} )}))),barStyles:{'2':'final'},space:6.8,topOffset:55,proportionalBars:true}));
const block={type:'diagram',kind:'score',height:360,rowHeights:[120,120,120],rows};
const result=JSON.parse(execFileSync('/private/tmp/lmm-notation-venv/bin/python',['-c',`import json,sys\nfrom pathlib import Path\ns=Path('scripts/solfeo/build-module-one-book.py').resolve();a={'__file__':str(s)}\nexec(compile(s.read_text().split("pages=ns['DATA']['pages'];lessons=[]")[0],str(s),'exec'),a)\nb=json.loads(sys.stdin.read());k=a['vector'](b);print(json.dumps({'key':k,'vector':a['assets'][k]}))`],{input:JSON.stringify(block),encoding:'utf8'}));
block.vector=result.key;const v=result.vector;const audio=diagramSound(block,{bpm:100});
v.audio={bpm:100,duration:audio.length,stops:audio.stops,pulses:audio.pulses,events:audio.events.map(e=>({...e,frequency:get(e.pitch).freq}))};v.minDisplayWidth=1000;
v.examples=rows.map((r,i)=>({title:r.title,top:i*120+12,bottom:(i+1)*120+10}));
const copy='Antes de cada ejemplo escucha un compás completo de preparación. Después, sigue contando: en 4/4 entra en «4-y»; en 3/4 entra en el tercer tiempo con una corchea y dos semicorcheas; en 2/4 entra en «2-y». En 2/4 oirás dos clics de preparación, el tercer clic marca el primer tiempo y las corcheas comienzan en el cuarto clic. La siguiente barra coincide con un nuevo tiempo 1. No añadimos silencios escritos al compás de anacrusa.';
for(const file of ['local-artifacts/solfeo-course/book-audit/local-solfeo-m04-c03.json','local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m04-c03.json']){
 const b=JSON.parse(fs.readFileSync(file));const page=b.pages.find(p=>p.title.startsWith('Anacrusa'));
 const i=page.blocks.findIndex(x=>x.type==='diagram');page.blocks[i]=block;
 const p=page.blocks.find(x=>x.type==='p'&&(x.text.startsWith('Da una preparación')||x.text.startsWith('Antes de cada ejemplo')));p.text=copy;
 b.vectors[result.key]=v;fs.writeFileSync(file,JSON.stringify(b)+'\n');
}
const path='lib/solfeo/book-en.json',tr=JSON.parse(fs.readFileSync(path));
rows.forEach((r,i)=>tr[r.title]=['4/4 · two pickup eighth notes: enter on beat four','3/4 · an eighth and two sixteenth pickup notes: enter on beat three','2/4 · two pickup eighth notes: enter on beat two'][i]);
tr[copy]='Before each example, listen to a complete count-in measure. Then keep counting: in 4/4 enter on “4-and”; in 3/4 enter on beat three with an eighth and two sixteenths; in 2/4 enter on “2-and”. In 2/4 you hear two preparation clicks; click three marks beat one, and the eighth notes start on click four. The following bar starts on a new beat one. We do not add written rests to the pickup measure.';
fs.writeFileSync(path,JSON.stringify(tr)+'\n');console.log('Anacrusas: 4/4, 3/4 y 2/4; preparación y entrada desplazada al tiempo correspondiente.');
