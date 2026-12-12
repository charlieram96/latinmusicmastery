"""Prepare complete vocal phrases for offline Synthesizer V mixdown. No sample library."""
import json
from copy import deepcopy
from pathlib import Path
from uuid import uuid4
from math import ceil, log2
from itertools import count

COURSE = Path(__file__).resolve().parents[3]/'local-artifacts/solfeo-course'
OUT = COURSE/'Aurielle'
MODEL = json.loads((COURSE/'aurielle-pilot/Leccion 1.1 - Aurielle.svp').read_text().rstrip('\0'))
TICKS = 705600000
VOICE = MODEL['tracks'][0]['groups'][0]
assert VOICE['database']['name']=='Aurielle' and VOICE['database']['languageOverride']=='spanish'

def uid():
    return str(uuid4())

def parts(entry):
    voices=[]
    for e in sorted(entry['events'],key=lambda event:event['start']):
        assert e['lyric'] and 0<=e['midi']<=127 and e['duration']>0
        v=next((v for v in voices if v[-1]['start']+v[-1]['duration']<=e['start']+.0001),None)
        if v is None:
            v=[]
            voices.append(v)
        v.append(e)
    return voices

def pack_for_mixdown(s):
    """Keep the batch editor responsive. The musical clock and individual SVPs are unchanged."""
    groups={g['uuid']:g for g in s['library']}
    packed=[]
    for track in s['tracks']:
        refs=[]
        last=None
        for ref in track['groups']:
            g=groups[ref['groupID']]
            curves=any(p.get('points') for p in g['parameters'].values())
            if last is None or curves or ref['blickOffset']-refs[-1]['blickOffset']>=150*TICKS:
                packed.append(g)
                refs.append(ref)
                last=None if curves else g
            else:
                assert ref['database']==refs[-1]['database'] and ref['voice']==refs[-1]['voice']
                delta=ref['blickOffset']-refs[-1]['blickOffset']
                assert last['notes'][-1]['onset']+last['notes'][-1]['duration']<=delta+g['notes'][0]['onset']
                last['notes'].extend(dict(n,onset=n['onset']+delta) for n in g['notes'])
        track['groups']=refs
    s['library']=packed
    return s

def project(name,entries,individual=False):
    s=deepcopy(MODEL)
    s['uuid']=uid()
    s['tracks']=[]
    s['library']=[]
    s['renderConfig'].update(destination=str(OUT),filename=name)
    bpm=entries[0]['bpm'] if individual else 60
    s['time']['tempo']=[dict(position=0,bpm=bpm)]
    offset=0 if individual else 1
    cuts=[]
    for x in entries:
        cuts.append(dict(key=x['key'],start=offset,duration=x['duration']))
        for i,part in enumerate(parts(x)):
            if i>=len(s['tracks']):
                track=deepcopy(MODEL['tracks'][0])
                track.update(name='Aurielle '+str(i+1),dispOrder=i,groups=[])
                track['mainGroup']['uuid']=uid()
                track['mainRef'].update(uuid=uid(),groupID=track['mainGroup']['uuid'])
                s['tracks'].append(track)
            g=deepcopy(MODEL['library'][0])
            g.update(uuid=uid(),name=f"{x['module']}.{x['lesson']} {x['activity']} P{x['page']} E{x['example']}",notes=[])
            for e in part:
                note=deepcopy(MODEL['library'][0]['notes'][0])
                start=round(e['start']*TICKS*bpm/60)
                end=round((e['start']+e['duration'])*TICKS*bpm/60)
                if g['notes']:
                    prev=g['notes'][-1]
                    prev['duration']=min(prev['duration'],start-prev['onset'])
                note.update(uuid=uuid4().hex[:16],pitch=e['midi'],lyrics=e['lyric'],onset=start,duration=end-start)
                g['notes'].append(note)
                if e.get('endFrequency'):
                    origin=440*2**((e['midi']-69)/12)
                    delta=1200*log2(e['endFrequency']/origin)
                    curve=g['parameters']['pitchDelta']
                    curve['mode']='linear'
                    curve['points'].extend([start,0,end-1,delta,end,0])
            ref=deepcopy(VOICE)
            ref.update(uuid=uid(),groupID=g['uuid'],blickOffset=round(offset*TICKS*bpm/60))
            s['library'].append(g)
            s['tracks'][i]['groups'].append(ref)
        offset+=ceil(x['duration'])+2
    if not individual:pack_for_mixdown(s)
    return s,cuts

def prepare():
    rows=json.loads((OUT/'catalog.json').read_text())
    recorded={cut['key'] for file in OUT.glob('*.cuts.json') for cut in json.loads(file.read_text())}
    remaining={}
    for x in rows:
        if x['key'] not in recorded:
            remaining.setdefault(x['key'],x)
    batches=[]
    for m in [10,4,2,3,5,6,7,8,9,1]:
        batch=[]
        for x in remaining.values():
            if x['module']!=m: continue
            if batch and sum(ceil(v['duration'])+2 for v in batch)+x['duration']>4600:
                batches.append((m,batch))
                batch=[]
            batch.append(x)
        if batch:batches.append((m,batch))
    for m,batch in batches:
        name=next(f'M{m:02}-{n:02}' for n in count(1) if not (OUT/f'M{m:02}-{n:02}.svp').exists())
        svp,cuts=project(name,batch)
        (OUT/(name+'.svp')).write_text(json.dumps(svp))
        (OUT/(name+'.cuts.json')).write_text(json.dumps(cuts,indent=1))
        print(name,len(batch),'phrases,',len(svp['tracks']),'tracks,',round(cuts[-1]['start']+cuts[-1]['duration'],2),'s')
if __name__=='__main__':
    prepare()

def combine(name, batches):
    """Render several short sets together, retaining an explicit cut per phrase."""
    if (OUT/(name+'.svp')).exists(): raise FileExistsError(name)
    by_key={x['key']:x for x in json.loads((OUT/'catalog.json').read_text())}
    rows=[by_key[c['key']] for b in batches for c in json.loads((OUT/(b+'.cuts.json')).read_text())]
    s,cuts=project(name,rows)
    seconds=cuts[-1]['start']+cuts[-1]['duration']
    if seconds>13000: raise ValueError('Split this batch')
    (OUT/(name+'.svp')).write_text(json.dumps(s))
    (OUT/(name+'.cuts.json')).write_text(json.dumps(cuts,indent=1))
    print(name,len(rows),len(s['tracks']),round(seconds))
