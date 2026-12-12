"""Recover the timed monophonic lines of the authored digital prompts, never spoken labels.
Requires numpy and scipy. Harmonic prompts use the authored interval manifest."""
from projects import COURSE,OUT
from scipy.io import wavfile
import numpy as np

import json

from pathlib import Path

ROOT=COURSE.parents[1]
def read(path):return json.loads(Path(path).read_text())
outline=read(COURSE.parent/'solfeo-infantil-course/structure.json')
local=read(COURSE/'questions.json')
extra=read(COURSE.parent/'solfeo-infantil-course/questions.json')
intervals=read(ROOT/'lib/solfeo/interval-audio-manifest.json')
events={}
images=[]
for mi,m in enumerate(outline['sections'],1):
    for li,l in enumerate(m['classes'],1):
        cid=l['id'].replace('-kids','')
        record=read(COURSE/'book-audit'/(cid+'.json')) if mi!=1 else {}
        exam=bool(record.get('exam') or 'Examen final' in l['title_es'])
        if record.get('lessonOnly'):continue
        if mi==2 and exam:qs=read(ROOT/'lib/solfeo/module-two-exam-questions.json')
        elif mi in [1,2] or (mi==3 and cid[-2:] in ['01','02','03']):qs=local.get(cid+'-quiz',[])
        else:
            qs=record.get('questions',[])
            if not exam and not record.get('replaceLegacyQuiz'):qs=qs+extra.get(l['id']+'-exercise',[])
        for j,q in enumerate(qs,1):
            loc=dict(module=mi,lesson=0 if exam else li,id=cid,activity='Examen' if exam else 'Quiz',number=j,page=1,title=f'Pregunta {j}')
            if q.get('image_url'):images.append(dict(**loc,src=q['image_url']))
            src=q.get('audio_url')
            if not src:continue
            metro=q.get('metronome') or (q.get('options') or {}).get('metronome') or {}
            events.setdefault(src,[]).append(dict(**loc,src=src,bpm=metro.get('bpm',90)))

def pitches(src):
    sr, signal=wavfile.read(ROOT/('public'+src))
    if signal.ndim!=1:signal=signal.mean(axis=1)
    length=len(signal)/sr
    signal=signal.astype(float)/np.abs(signal).max()
    if '/intervalos-33/' in src:
        v=intervals[Path(src).stem]
        return length,[(.15 if v['together'] else .15+i*240/v['bpm'],240/v['bpm']-.08,p,.2) for i,p in enumerate(v['notes'])]
    if 'module-one-exam-meter' in src:return length,[(4,1.9,'C5',.2),(6,1.9,'C5',.2)]
    # Each original synthesis applies a short attack and release around exact rests.
    # Detect these even when the next note repeats at the same frequency.
    legato=any(folder in src for folder in ['syncopation-practice','irregular-practice','puntillo-practice','/tuplets/'])
    idx=np.flatnonzero(abs(signal)>(.115 if legato else .003))
    clips=np.split(idx,np.flatnonzero(np.diff(idx)>sr*(.0016 if legato else .004))+1)
    notes=[]
    for clip in clips:
        if not len(clip):continue
        a,b=int(clip[0]),int(clip[-1]+1)
        if (b-a)/sr<.044:continue
        center=(b+a)//2
        n=min(sr//3,(b-a)//2)
        data=signal[center-n:center+n]
        spec=abs(np.fft.rfft(data*np.hanning(len(data)),n=sr))
        hz=int(spec.argmax())
        if hz<45 or hz>1500:continue
        m=round(69+12*np.log2(hz/440))
        pitch='C C# D D# E F F# G G# A A# B'.split()[m%12]+str(m//12-1)
        notes.append((round(a/sr,3),round((b-a)/sr,3),pitch,round(float(np.abs(data).max())*.2,4)))
    return length,notes

rows=[]
for src,locs in events.items():
    length,notes=pitches(src)
    if 'module-one-exam-meter' in src or 'duration-subdivision-16' in src:
        for loc in locs:loc['bpm']=60
    if '/intervalos-33/' in src:
        for loc in locs:loc['bpm']=intervals[Path(src).stem]['bpm']
    if not notes:raise ValueError(src)
    print(Path(src).name,round(length,2),len(notes),','.join(n[2] for n in notes)[:62])
    for loc in locs:
        rows.append(dict(**loc,duration=length,notes=notes))
(OUT/'prompts.json').write_text(json.dumps(rows))
(OUT/'images.json').write_text(json.dumps(images))
print(len(rows),'prompts',len(events),'unique',len(images),'images')
