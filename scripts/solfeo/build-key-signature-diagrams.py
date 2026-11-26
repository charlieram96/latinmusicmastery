import json,io
from pathlib import Path
from xml.sax.saxutils import escape
R=Path.cwd()
# Reuse the established Bravura glyph and staff renderer, without compiling other books.
source=R/'scripts/solfeo/build-module-one-book.py'
nsmod={'__file__':str(source)}
exec(compile(source.read_text().split('pages=ns[')[0],str(source),'exec'),nsmod)
ns=nsmod['ns'];Canvas=nsmod['SVGCanvas'];new={};translations={}
def start(id,title,en,height=195):
 global c,H,hits,key
 key=id;H=height;c=Canvas(H);ns['c']=c;hits=[];txt(title,40,18,10,'#265b4d',True);translations[title]=en

def txt(s,x,y,size=9,color='#252723',bold=False):
 c.elements.append(f'<text x="{x}" y="{y}" font-family="Arial,sans-serif" font-size="{size}" fill="{color}" font-weight="{700 if bold else 400}" text-anchor="middle">{escape(s)}</text>' if x!=40 else f'<text x="{x}" y="{y}" font-family="Arial,sans-serif" font-size="{size}" fill="{color}" font-weight="{700 if bold else 400}">{escape(s)}</text>')
def arrow(x,y,u,v,color='#df670b',curved=False):
 import math
 if curved:
  c.elements.append(f'<path d="M{x} {y} Q{(x+u)/2} {min(y,v)-17} {u} {v}" fill="none" stroke="{color}" stroke-width="1"/>')
  dx=u-(x+u)/2;dy=v-(min(y,v)-17)
 else:
  c.elements.append(f'<path d="M{x} {y} L{u} {v}" fill="none" stroke="{color}" stroke-width="1"/>');dx=u-x;dy=v-y
 a=math.atan2(dy,dx)
 pts=[(u,v),(u-5*math.cos(a-.45),v-5*math.sin(a-.45)),(u-5*math.cos(a+.45),v-5*math.sin(a+.45))]
 c.elements.append('<polygon points="'+' '.join(f'{a},{b}' for a,b in pts)+f'" fill="{color}"/>')
def staff():
 ns['staff'](35,H-100,525,'G',6.8)
def final():
 c.setStrokeColor(ns['INK']);c.setLineWidth(.7);c.line(555,H-100,555,H-72.8);c.setLineWidth(1.7);c.line(560,H-100,560,H-72.8)
def bar(x):
 c.setStrokeColor(ns['INK']);c.setLineWidth(.7);c.line(x,H-100,x,H-72.8)
def note(p,x,dur=2,acc=True,label=None):
 c.elements.append(f'<g class="manual-note" style="--note-order:{len(hits)}">')
 yy=ns['note'](p,x,H-100,'G',dur,6.8,acc=acc);c.elements.append('</g>')
 hits.append({'pitch':p,'x':x+4,'y':H-yy,'dur':dur})
 if label:txt(label,x+4,126,9)
 return x+4,H-yy

def keys(n,x=82,spacing=12,labels=False):
 pitches=['F5','C5','G5','D5','A4','E5','B4'] if n>0 else ['B4','E5','A4','D5','G4','C5','F4']
 names=['Fa','Do','Sol','Re','La','Mi','Si'] if n>0 else ['Si','Mi','La','Re','Sol','Do','Fa']
 for i,p in enumerate(pitches[:abs(n)]):
  ns['glyph'](0xe262 if n>0 else 0xe260,x+i*spacing,H-100+(ns['degree'](p)-ns['degree']('E4'))*3.4,23.8)
  if labels:txt(names[i]+('♯' if n>0 else '♭'),x+i*spacing+3,128,5.5 if spacing<20 else 8)
def meter(x):
 ns['glyph'](0xe084,x,H-79.6,27.2);ns['glyph'](0xe084,x,H-93.2,27.2)
def end():
 new[key]={'width':595.28,'height':H,'minDisplayWidth':595,'kind':'score','svg':''.join(c.elements),'notes':hits,'showPlaybackNames':False}
 return {'type':'diagram','kind':'score','vector':key}
blocks={}
for n,suffix,title,en in [(7,'sharps','Armadura completa de sostenidos','Complete sharp key signature'),(-7,'flats','Armadura completa de bemoles','Complete flat key signature')]:
 start('m03-c02-signature-'+suffix,title,en);staff();keys(n,75,12,True);meter(169)
 for pitch,x,duration,label in ([("F#4",235,4,"Fa♯"),("G#4",345,4,"Sol♯"),("A#4",455,2,"La♯")] if n>0 else [("Bb4",235,4,"Si♭"),("Ab4",345,4,"La♭"),("Gb4",455,2,"Sol♭")]):
  note(pitch,x,duration,False,label)
 final()
 txt('Armadura de clave',116,43,9,'#df670b',True);arrow(116,47,113,68)
 txt('Clave de Sol',53,160,9);arrow(53,149,48,111)
 txt('Cifra de compás',179,160,9);arrow(179,149,175,105)
 txt('Música',355,160,9);arrow(355,149,365,105)
 blocks[suffix]=end()
start('m03-c02-accidental-effects','Cómo cambia la altura de una nota','How a note changes pitch',185);staff();meter(75)
for a,b,x1,x2,lab1,lab2,desc in [('F4','F#4',120,188,'Fa','Fa♯','Sube un semitono'),('B4','Bb4',282,350,'Si','Si♭','Baja un semitono'),('G#4','Gn4',444,512,'Sol♯','Sol♮','Vuelve a Sol natural')]:
 note(a,x1,label=lab1);note(b,x2,label=lab2);arrow(x1+4,61,x2+4,61,curved=True);txt(desc,(x1+x2)/2+4,40,8,'#df670b',True)
 arrow(x2-12,150,x2-10,106 if b.startswith('F') else 97 if b.startswith('B') else 104)
 txt('Alteración accidental', (x1+x2)/2+4,169,7.5)
bar(236);bar(398);final();blocks['effects']=end()
start('m03-c02-a-major-natural','La mayor: la armadura y el becuadro accidental','A major: key signature and accidental',205);staff();keys(3);meter(133)
note('G#4',204,2,False,'Sol♯');note('Gn4',310,2,True,'Sol natural');bar(385);note('G#4',469,1,False,'Sol♯');final()
txt('Armadura de La mayor',122,38,9,'#df670b',True);arrow(122,44,100,71)
txt('Becuadro: cancela el Sol♯',320,38,9,'#df670b',True);arrow(320,44,300,86)
txt('Vuelve a regir la armadura',461,159,8,'#df670b',True);arrow(461,145,473,105)
txt('Sol♯ → Sol natural: baja un semitono.',260,186,8)
blocks['natural']=end()
# Install each diagram immediately after its corresponding explanation.
files=[R/'local-artifacts/solfeo-course/book-audit/local-solfeo-m03-c02.json',R/'local-artifacts/solfeo-infantil-course/books/local-solfeo-kids-m03-c02.json']
backup=R/'local-artifacts/solfeo-course/editor-staging/m03-c02-before-explanatory-diagrams.json'
if not backup.exists():backup.write_text(files[0].read_text())
for f in files:
 d=json.loads(f.read_text());out=[]
 for suffix,prefix,heading in [('sharps','<b>Fa♯ →','El orden de los sostenidos: quintas ascendentes'),('flats','<b>Si♭ →','El orden de los bemoles: quintas descendentes')]:
  vid='m03-c02-signature-'+suffix
  old=d['vectors'].get(vid,{})
  paragraph=next((b['text'] for b in d['pages'][0]['blocks'] if b.get('text','').startswith(prefix)),None)
  new[vid]['captionTitle']='Armadura completa de sostenidos' if suffix=='sharps' else 'Armadura completa de bemoles'
  new[vid]['captionHtml']=('<h3>'+heading+'</h3><div>'+paragraph+'</div>') if paragraph else old.get('captionHtml','')
  import re
  new[vid]['svg']=re.sub(r'^<text[^>]*>Armadura completa de (sostenidos|bemoles)</text>','',new[vid]['svg'])
  new[vid]['viewY']=25

 for b in d['pages'][0]['blocks']:
  
  if b.get('vector') in new or b.get('text')=='La armadura de bemoles en el pentagrama':continue
  t=b.get('text','')
  if t.startswith('El orden de los sostenidos:') or t.startswith('El orden de los bemoles:'):continue
  if t.startswith('<b>Fa♯ →'):
   continue
  if t.startswith('<b>Si♭ →'):
   continue
  out.append(b)
  if t.startswith('<b>Clave →'):out.extend([blocks['sharps'],blocks['flats']])
  elif t.startswith('El <b>sostenido ('):out.append(blocks['effects'])
  elif t.startswith('La <b>armadura</b> establece'):out.append(blocks['natural'])
 d['pages'][0]['blocks']=out;d['vectors'].update(new);f.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
p=R/'lib/solfeo/book-en.json';t=json.loads(p.read_text());t.update(translations);t['La armadura de bemoles en el pentagrama']='The flat key signature on the staff';t.update({'Armadura de clave':'Key signature','Clave de Sol':'Treble clef','Cifra de compás':'Time signature','Música':'Music','Sube un semitono':'Raises by a half step','Baja un semitono':'Lowers by a half step','Vuelve a Sol natural':'Restores G natural','Alteración accidental':'Accidental','5.ª descendente':'Descending 5th','5.ª ascendente':'Ascending 5th','Cuenta cinco nombres, incluyendo el primero y el último.':'Count five note names, including both endpoints.','Armadura de La mayor':'A major key signature','Becuadro: cancela el Sol♯':'Natural: cancels G♯','Vuelve a regir la armadura':'The key signature applies again','Sol♯ → Sol natural: baja un semitono.':'G♯ → G natural: down a half step.','Sol natural':'G natural'})
p.write_text(json.dumps(t,ensure_ascii=False,indent=2)+'\n')
print('Installed',len(new),'annotated diagrams in both books.')
