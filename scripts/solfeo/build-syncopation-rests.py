"""Demonstrate silence and syncopation without moving the metrical pulse."""
from pathlib import Path
import json, copy, subprocess
from xml.sax.saxutils import escape
R=Path(__file__).resolve().parents[2]
S=R/'scripts/solfeo/build-module-one-book.py';api={'__file__':str(S)}
exec(compile(S.read_text().split("pages=ns['DATA']['pages'];lessons=[]")[0],str(S),'exec'),api)
p=R/'lib/solfeo/book-en.json';tr=json.loads(p.read_text())
def t(es,en):tr[es]=en;return es
def para(es,en):return {'type':'p','text':t(es,en)}
def n(p,d,dots=0):return {'pitch':p,'dur':d,**({'dots':dots} if dots else {})}
def rest(d):return {'rest':True,'dur':d}
freq=json.loads(subprocess.check_output(['node','-e',"const n=require('@tonaljs/note');process.stdout.write(JSON.stringify(Object.fromEntries(['C4','E4','G4'].map(p=>[p,n.get(p).freq]))))"],cwd=R))
assets={}
def model(title,en,meter,bars,ties,marked,counting=False):
 # Use the same staff scale as the 2.6 reading examples. Extra room above
 # the staff is needed only for instructions that point down at a note.
 row={'meter':meter,'bars':bars,'ties':ties,'barStyles':{str(len(bars)-1):'final'},'space':6.8,'topOffset':64,'notePadding':18,'proportionalBars':True,'centerWholeMeasures':True}
 block={'type':'diagram','kind':'score','height':140,'rowHeights':[140],'rows':[row]}
 key=api['vector'](block);a=copy.deepcopy(api['assets'][key]);pad=60 if marked else 0
 a['svg']=f'<g transform="translate(0 {pad})">{a["svg"]}</g>'
 a['svg']+=f'<text x="40" y="19" font-family="Arial" font-size="9" fill="#65bca5">{escape(t(title,en))}</text>'
 events=[];pulses=[];time=0;written=0;visual=0;owners={};parents={end:start for start,end in ties}
 for bi,bar in enumerate(bars):
  length=lambda e:4/e['dur']*(2-2**(-e.get('dots',0)))
  assert sum(map(length,bar))==int(meter[0])
  pulses.extend({'start':time+beat*.75,'beat':beat+1,'beatsPerBar':int(meter[0]),'beatSeconds':.75,'bar':bi} for beat in range(int(meter[0])))
  for e in bar:
   duration=length(e)*.75
   if not e.get('rest'):
    note=a['notes'][visual];note['y']+=pad;note['beats']=length(e)
    if written in parents:
     event=owners[parents[written]];assert event['pitch']==e['pitch'];event['duration']+=duration;event['continuations'].append({'offset':time-event['start'],'visualIndex':visual})
    else:
     event={'pitch':e['pitch'],'frequency':freq[e['pitch']],'start':time,'duration':duration,'gain':.16,'visualIndex':visual,'continuations':[]};events.append(event)
    owners[written]=event
    if written in marked:
     label,english=marked[written];x=note['x'];y=note['y']-35
     label_y=40 if written==min(marked) else 67
     a['svg']+=f'<text x="{x}" y="{label_y}" text-anchor="middle" font-family="Arial" font-size="8" fill="#e77b13">{escape(t(label,english))}</text><path d="M{x} {label_y+7} V{y} m-3 -5 l3 5 l3 -5" stroke="#e77b13" stroke-width="1" fill="none"/>'
    visual+=1
   time+=duration;written+=1
 a['height']=max(note['y'] for note in a['notes'])+24
 if counting:
  # All practice bars alternate equal eighth rests and notes. Their engraving
  # positions are uniformly spaced; derive rest centers from adjacent heads.
  # Preserve each pointer's x position. A separate baseline per action
  # leaves a whole beat for each word, even in the densest 4/4 example.
  baseline=max(note['y'] for note in a['notes'])+32
  vi=0
  for bar in bars[:-1]:
   count=len(bar)//2;heads=a['notes'][vi:vi+count]
   step=(heads[1]['x']-heads[0]['x'])/2
   for beat,head in enumerate(heads):
    for x,word,enword,symbol in [(head['x']-step,'Silencio','Rest',str(beat+1)),(head['x'],'Canta','Sing','y')]:
     a['svg']+=f'<path d="M{x} {baseline-10} V{baseline-26} m-2 4 l2 -4 l2 4" fill="none" stroke="#e77b13" stroke-width=".8"/>'
     a['svg']+=f'<text data-beat-count="" x="{x}" y="{baseline}" text-anchor="middle" font-family="Arial" font-size="8" fill="#e77b13">{escape(t(symbol,"and" if symbol=="y" else symbol))}</text>'
     action_y=baseline+(27 if symbol=='y' else 14)
     a['svg']+=f'<text x="{x}" y="{action_y}" text-anchor="middle" font-family="Arial" font-size="8" fill="#e77b13">{escape(t(word,enword))}</text>'
   vi+=count
  a['height']=baseline+37
 a['audio']={'bpm':80,'duration':time,'stops':[time],'events':events,'pulses':pulses}
 key+='-rests';assets[key]=a;block.update(vector=key,height=a['height']-24);return block
sync_blocks=[
 para('<b>Una síncopa puede estar precedida por un silencio.</b> El silencio prepara la entrada; la síncopa se produce cuando la nota comienza en una parte débil y continúa sobre el apoyo siguiente, sin interrumpir el sonido ni repetir el ataque.', '<b>A syncopation can be preceded by a rest.</b> The rest prepares the entry; syncopation occurs when the note begins on a weak subdivision and sustains over the next beat without interruption or another attack.'),
 para('<b>No basta con que aparezca un silencio:</b> importa dónde entra la nota y hasta dónde se prolonga. Aquí el apoyo siguiente está ocupado por el sonido sostenido. El pulso y la posición de los tiempos fuertes permanecen; cambia el lugar del ataque sonoro.', '<b>A rest alone is not enough:</b> what matters is where the note enters and how far it sustains. Here, the sustained sound occupies the next beat. The pulse and strong-beat positions remain fixed; the attack occurs elsewhere.'),
 para('<b>4/4 · Silencio, entrada débil y sonido sostenido.</b> Guarda silencio en la primera mitad del tiempo 1. Mi4 entra en «1-y» y se prolonga sobre el tiempo 2 mediante una ligadura, sin un nuevo ataque. Después canta Sol4 y Mi4 en negras en los tiempos 3 y 4. El segundo compás cierra con Do4 redonda.', '<b>4/4 · Rest, offbeat entry and sustained sound.</b> Rest in the first half of beat 1. E4 enters on “1-and” and sustains over beat 2 through a tie without another attack. Then sing G4 and E4 quarters on beats 3 and 4. The second measure closes with a C4 whole note.'),
 model('4/4 · Silencio previo y síncopa por prolongación','4/4 · A preceding rest and sustained syncopation','4/4',[[rest(8),n('E4',8),n('E4',4),n('G4',4),n('E4',4)],[n('C4',1)]],[[1,2]],{1:('Ataque en «1-y»','Attack on “1-and”'),2:('Sigue sonando','Keep sustaining')}),
 para('<b>3/4 · Escucha y sigue la ligadura.</b> Guarda silencio en la primera corchea del tiempo 1. Sol4 entra en «1-y» y se liga a la negra del tiempo 2. Al oír el clic de 2, continúa el mismo sonido: no vuelvas a atacar. En el tiempo 3 canta Mi4 negra. El segundo compás resuelve con Do4 blanca con puntillo. La síncopa está en Sol4; el silencio anterior, por sí solo, no la produce.', '<b>3/4 · Listen and follow the tie.</b> Rest during the first eighth of beat 1. G4 enters on “1-and” and ties to the quarter on beat 2. At the click on 2, sustain the same sound without another attack. Sing an E4 quarter on beat 3. The second measure resolves with a C4 dotted half. The syncopation is on G4; the preceding rest alone does not produce it.'),
 model('3/4 · Silencio previo y síncopa por prolongación','3/4 · A preceding rest and sustained syncopation','3/4',[[rest(8),n('G4',8),n('G4',4),n('E4',4)],[n('C4',2,1)]],[[1,2]],{1:('Ataque en «1-y»','Attack on “1-and”'),2:('Sigue sonando','Keep sustaining')}),
]
offbeat_blocks=[
 para('El <b>contratiempo</b> es un recurso rítmico en el que un sonido aparece en un tiempo o parte débil, precedido por un silencio en una posición más fuerte. En estos modelos, el sonido termina antes del siguiente apoyo: no se prolonga sobre él.', '<b>Offbeat playing (contratiempo)</b> is a rhythmic device in which a sound occurs on a weak beat or subdivision, preceded by a rest in a stronger position. In these models, the sound ends before the next beat rather than sustaining over it.'),
 para('Se utiliza para dar movimiento y variedad al ritmo, destacando las entradas entre los apoyos. <b>El silencio también se cuenta:</b> conserva el pulso interior y escucha el clic aunque no estés cantando. Tocar a contratiempo no significa perder el tempo ni cambiar el compás.', 'It adds movement and variety by highlighting entries between beats. <b>Rests must also be counted:</b> maintain the internal pulse and listen to the click even while not singing. Playing off the beat does not mean losing the tempo or changing the meter.'),
 para('Para reconocerlo, cuenta «1-y, 2-y…». En cada tiempo de los modelos, el número coincide con un silencio de corchea y la «y» con una corchea sonora. Son dos mitades de un mismo pulso. Los cuatro tiempos de 4/4 no tienen la misma fuerza métrica: aquí comparamos el apoyo de cada pulso con su subdivisión débil.', 'To recognize it, count “1-and, 2-and…”. In each beat of these models, the number aligns with an eighth rest and “and” with a sounded eighth. These are two halves of one beat. The four beats of 4/4 do not have equal metric weight: here we compare each beat onset with its weak subdivision.'),
 para('<b>Cómo interpretarlo:</b> calla en el número, canta en «y» y termina el sonido al llegar al siguiente número. No añadas ligaduras ni alargues la corchea. Los dos primeros compases practican este patrón; el tercero resuelve en Do4.', '<b>How to perform it:</b> rest on the number, sing on “and,” and end the sound at the next number. Do not add ties or lengthen the eighth. The first two measures practice this pattern; the third resolves to C4.'),
]
for meter,pitches,ending in [('4/4',['E4','G4','E4','G4'],n('C4',1)),('3/4',['E4','G4','E4'],n('C4',2,1)),('2/4',['G4','E4'],n('C4',2))]:
 offbeat_blocks.append(model(f'{meter} · Contratiempo: silencio en el apoyo, sonido en «y»',f'{meter} · Offbeat attacks: rest on the beat, sound on “and”',meter,[[v for pitch in pitches for v in [rest(8),n(pitch,8)]]]*2+[[ending]],[],{},counting=True))
page={'title':t('Síncopa precedida de silencio','Syncopation preceded by a rest'),'tag':'syncopation-rests','blocks':sync_blocks}
offbeat_page={'title':t('El contratiempo','Offbeat attacks'),'tag':'dedicated-offbeat','blocks':offbeat_blocks}
for path in [R/'local-artifacts/solfeo-course/book-audit/local-solfeo-m04-c03.json',R/'local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m04-c03.json']:
 raw=path.read_text();b=json.loads(raw);b['pages']=[pg for pg in b['pages'] if pg.get('tag') not in ('syncopation-rests','dedicated-offbeat')];b['pages'][1:1]=[page,offbeat_page];b['vectors'].update(assets)
 b.setdefault('sources',[])
 for url in ['https://www.rolandocarrascosegovia.com/wp-content/uploads/2020/05/Teoria-musical-y-armonia-moderna-Vol-1-Enric-Herrera.pdf','https://descargas.intef.es/recursos_educativos/RED_ES/04_Bachillerato/1/B_1_081_2025_1133/sncopas_y_contratiempos.html']:
  if url not in b['sources']:b['sources'].append(url)
 path.write_text(json.dumps(b,ensure_ascii=False,indent=2 if raw.count('\n')>2 else None)+'\n')
raw=p.read_text();p.write_text(json.dumps(tr,ensure_ascii=False,indent=2 if raw.count('\n')>2 else None)+'\n')
print('Separated syncopation and offbeat pages with four synchronized examples.')
