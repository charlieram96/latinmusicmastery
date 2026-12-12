"""Resolve quiz graphics against the written models, never against answer text."""
import collections
import json
import re
import subprocess
from pathlib import Path
from projects import COURSE, OUT

ROOT=COURSE.parents[1]
def read(p):return json.loads(p.read_text())
tonalities=json.loads(subprocess.check_output(['node',str(ROOT/'scripts/solfeo/module-four-pitches.cjs')]))
# Pitches and quarter lengths from modmodel(..., annotate=False) and melody()
# in build-reading-expression.py, for the five assessment-only engravings.
reading=read(Path(__file__).with_name('reading-images.json'))

def glyphs(svg):
    return tuple((x,round(float(a),2),round(float(b),2)) for x,a,b in re.findall(
        r'<path d="([^"]{100,})"[^>]*?matrix\([^)]*? ([\d.]+) ([\d.]+)\)',svg))

def vector(cid,key):
    return read(COURSE/'book-audit'/('local-solfeo-'+cid+'.json'))['vectors'][key]['audio']

def written(notes,beats=4,bpm=80,meter=4):
    start=0
    events=[]
    for i,p in enumerate(notes):
        length=(beats[i] if isinstance(beats,list) else beats)*60/bpm
        if p!='-':events.append(dict(start=start,duration=length,pitch=p,gain=.17))
        start+=length
    return dict(duration=start,bpm=bpm,events=events,meter=meter)

def resolve(src):
    folder,name=Path(src).parent.name,Path(src).stem
    graphic=(ROOT/('public'+src)).read_text()
    svg=graphic.split('>',1)[-1].split('</svg>')[0]
    if svg in identical:return identical[svg]
    if name=='duration-two-halves':return written(['C4','C4'],2)
    if folder=='armaduras-32' and name.startswith('piano-'):return written([name[-1].upper()+'4'])
    if folder=='tonalidades-modulo-4':
        index,tag=name.split('-',1)
        d=tonalities[int(index)]
        if tag=='signature':return None
        if tag=='dominant':return written(d['chords'][1])
        if tag=='raised-seventh-piano':return written([d['notes']['harmonic'][6]])
        if tag=='minor-triad-piano':return written(d['chords'][2][:3],2)
        if tag=='progression':return written(d['notes']['major'][:4]+d['notes']['major'][1:5],1)
        if 'melodic-descent' in tag:return written(d['notes']['natural'][::-1])
    if folder=='applied-clefs':return written([name.split('-')[1]])
    if folder=='reading-quiz':return written([{'visual-1':'D4','visual-3':'E4','visual-5':'F4'}[name]])
    if folder=='intervalos-33':
        return written({'first':['F4','F#4'],'second':['E4','F4'],'fourth':['F4','B4'],'seventh':['F4','E5'],'piano-third':['F4','A4']}[name])
    if folder=='examen-modulo-3':
        return written({'sharps':['G4'],'flats':['Ab4'],'natural':['B4','Bb4'],'unison':['C4']}[name])
    if folder=='examen-modulo-8':
        # Play the printed order only, so the student still has to work out the jumps.
        return written('C4 E4 G4 D4 F4 E4 D4 C4'.split()[:{'casillas':6,'fine':5,'coda':8}[name]],2,80,2)
    if folder=='reading-expression' and name in reading:
        notes,beats=zip(*reading[name])
        compound=name.endswith('-20')
        return written(notes,[b/(1.5 if compound else 1) for b in beats],60,2 if compound else 3 if name.endswith('-19') else 4)
    if folder=='irregular-practice':
        return vector('m04-c05',{'q2':'325c419aa08a7ee8','q5':'b057da90f6f0dfda'}[name])
    if folder=='conducting':return vector('m02-c06','86c8b3b786376005')
    if folder in ['syncopation-practice','tuplets','puntillo-practice']:
        candidates=by_glyph.get(glyphs(svg),[])
        if candidates and len({tuple(e['pitch'] for e in a['events']) for a in candidates})==1:return candidates[0]
    return None

identical={}
by_glyph=collections.defaultdict(list)
for path in sorted((COURSE/'book-audit').glob('local-solfeo-m??-c??.json')):
    book=read(path)
    if not isinstance(book,dict) or not isinstance(book.get('vectors'),dict):continue
    for v in book['vectors'].values():
        if v.get('audio'):
            identical[v['svg']]=v['audio']
            if v['svg'] and 'm04-' in path.name:by_glyph[glyphs(v['svg'])].append(v['audio'])

used={(x['id'],x['number']) for x in read(OUT/'prompts.json')}
rows=[]
missing=set()
for loc in read(OUT/'images.json'):
    if (loc['id'],loc['number']) in used:continue
    if loc['src'].endswith('/combinations-quiz/lesson-example-1.svg'):
        prompt=next(p for p in read(OUT/'prompts.json') if p['src']==loc['src'][:-3]+'wav')
        rows.append(dict(**loc,duration=prompt['duration'],bpm=prompt['bpm'],meter=4,notes=prompt['notes']))
        continue
    a=resolve(loc['src'])
    if not a:
        missing.add(loc['src'])
        continue
    meter=a.get('meter') or (a.get('pulses') or [{}])[0].get('beatsPerBar',4)
    rows.append(dict(**loc,duration=a['duration'],bpm=a['bpm'],meter=meter,
        notes=[[e['start'],e['duration'],e['pitch'],e['gain']] for e in a['events'] if e['gain'] and e['pitch']!='rest' and not e['pitch'].startswith('click')]))
(OUT/'illustrations.json').write_text(json.dumps(rows))
(OUT/'illustrations-pending.txt').write_text('\n'.join(sorted(missing)))
print(len(rows),'illustrations',collections.Counter(Path(s).parent.name for s in missing))
