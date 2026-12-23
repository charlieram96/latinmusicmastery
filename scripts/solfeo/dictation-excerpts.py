"""Index contiguous passages of recorded classes. Never synthesize a melody here.
Run locally with python3 scripts/solfeo/dictation-excerpts.py.
"""
import json
from collections import defaultdict, Counter
from pathlib import Path
from random import Random

root=Path('local-artifacts/solfeo-course')
public=Path('public/local-course-assets/solfeo')
takes=json.loads((root/'Aurielle/catalog.json').read_text())
keys=set(json.loads(Path('lib/solfeo/aurielle-recordings.json').read_text())['keys'])
sections=json.loads((root.parent/'solfeo-infantil-course/structure.json').read_text())['sections']
clips=defaultdict(list)
exercises=defaultdict(list)
for t in takes:
    if t['activity'] in ('Clase','Ejercicio') and t['key'] in keys and all((public/s/(t['key']+'.mp3')).is_file() for s in ['aurielle','liam']):
        index=clips if t['activity']=='Clase' else exercises
        index[t['module'],t['lesson'],t['page']].append(t)

def passage(t,offset,bpm,meter,key,bars,first=0):
    return dict(**({'exercise':t['number']} if t['activity']=='Ejercicio' else {}),source=f"{t['module']}.{t['lesson']}",page=t['page'],example=t['example'],
                take=t['key'],seconds=round(t['duration'],6),offset=round(offset,6),first=first,
                bpm=bpm,meter=meter,key=key,music=' | '.join(bars))

def matches(t,events,seconds,beat):
    # Only accept complete attacks in the exact written order. Fast grace notes,
    # extra voices, unrendered ties or tempo changes invalidate this excerpt.
    if not events: return
    for index,event in enumerate(t['events']):
        if event['pitch']!=events[0][0]: continue
        start=event['start']-events[0][1]*beat
        if start<-.001 or start+seconds>t['duration']+.001:continue
        if index and t['events'][index-1]['start']+t['events'][index-1]['duration']>start+.001:continue
        group=t['events'][index:index+len(events)]
        if len(group)!=len(events):continue
        if index+len(group)<len(t['events']) and t['events'][index+len(group)]['start']<start+seconds-.001:continue
        if all(e['pitch']==pitch and abs(e['start']-start-onset*beat)<.002
               and .65*length*beat<=e['duration']<=length*beat+.002 and not e.get('endFrequency')
               for e,(pitch,onset,length) in zip(group,events)):
            return max(0,start)

def collect(rows,takes):
    meter='4/4'
    for r in rows:
        meter=r.setdefault('meter',meter)
    bars=[(r,b) for r in rows for b in r.get('bars',[])]
    for i,(row,_) in enumerate(bars):
        meter=row.get('meter','4/4')
        sharps=row.get('key',0)
        if meter not in ['2/4','3/4','4/4','6/8'] or sharps not in [0,1,2]:continue
        beats=3 if meter=='6/8' else int(meter[0])
        allowed=['C4 D4 E4 F4 G4 A4 B4 C5 D5 E5','D4 E4 F#4 G4 A4 B4 C5 D5 E5 F#5 G5','D4 E4 F#4 G4 A4 B4 C#5 D5 E5'][sharps].split()
        events=[]
        parts=[]
        for r,bar in bars[i:i+6]:
            if r.get('meter','4/4')!=meter or r.get('key',0)!=sharps or r.get('clef','G')!='G':break
            tokens=[]
            cursor=0
            for n in bar:
                pitch='R' if n.get('rest') else n.get('pitch')
                if pitch not in allowed+['R'] or n.get('tuplet') or n.get('dur') not in [1,2,4,8,16]:break
                value=n['dur']
                if n.get('dot') and value>=16:break
                duration=(6 if n.get('dot') else 4)/value
                tied=n.get('tiedFromPrevious')
                if tied:
                    if not tokens or tokens[-1].split('/')[0]!=pitch or pitch=='R':break
                    events[-1][2]+=duration
                elif pitch!='R':
                    events.append([pitch,len(parts)*beats+cursor,duration])
                tokens.append(pitch+'/'+str(value)+('.' if n.get('dot') else '')+('~' if tied else ''))
                cursor+=duration
            if len(tokens)!=len(bar) or cursor!=beats or not any(not n.startswith('R') for n in tokens):break
            parts.append(' '.join(tokens))
            if len(events)<2 or len(parts)==5:continue
            for t in takes:
                quarter=60/t['bpm']/(1.5 if meter=='6/8' else 1)
                offset=matches(t,events,len(parts)*beats*quarter,quarter)
                if offset is not None:
                    yield passage(t,offset,t['bpm'],meter,'CGD'[sharps],parts,i+1)
                    break

pool=[]
# The opening demonstrations have no barlines. Frame a continuous run of
# notes as one measure, counting the actual time between attacks as one beat.
for (m,l,p),tracks in list(clips.items())+list(exercises.items()):
    if m!=1 or l>3:continue
    for t in tracks:
        # Avoid the large leaps in the fourth exploration in introductory phrases.
        if t['activity']=='Ejercicio' and (l!=1 or t['number']==4):continue
        for size in (2,3,4):
            for i in range(len(t['events'])-size+1):
                notes=t['events'][i:i+size]
                step=notes[1]['start']-notes[0]['start']
                if step<=0 or any(abs(n['start']-notes[0]['start']-j*step)>.001 for j,n in enumerate(notes)):continue
                if not all(n['pitch'] in 'C4 D4 E4 F4 G4 A4 B4 C5'.split() and abs(n['duration']-step)<.001 for n in notes):continue
                pool.append(passage(t,notes[0]['start'],round(60/step,6),str(size)+'/4','C',[' '.join(n['pitch']+'/4' for n in notes)]))
for m,section in enumerate(sections[:10],1):
    for l,c in enumerate(section['classes'][:-1],1):
        if m==1:continue
        book=json.loads((root/'book-audit'/(c['id'].replace('-kids','')+'.json')).read_text())
        assert book.get('displayNumber',l)==l
        for page,data in enumerate(book['pages'],1 if m==10 else 2):
            for block in data['blocks']:
                if block.get('rows') and clips[m,l,page]:
                    pool.extend(collect(block['rows'],clips[m,l,page]))

        for page,data in enumerate(book.get('practice',[]),1):
            for block in data.get('blocks',[]):
                if block.get('rows') and exercises[m,l,page]:
                    pool.extend(collect(block['rows'],exercises[m,l,page]))

# Stable random draw for each destination. Review, retakes and the local
# backup must refer to the same passage as the student's original question.
def rank(p):
    return tuple(map(int,p['source'].split('.')))
def count(p):
    return p['music'].count('|')+1
def features(p):
    pitches=[v.split('/')[0] for v in p['music'].split() if v!='|' and not v.startswith('R') and not v.endswith('~')]
    return len(pitches),len(set(pitches)), '/16' in p['music'], '~' in p['music']
pool=[p for p in pool if not (rank(p)[0]==4 and p['page']>4) and rank(p) not in [(10,12),(10,22),(10,23)]]
# Identify the sung attacks, including register. A new tempo, duration,
# barline, rest or tied continuation does not make a new melody.
def melody(p):
    return tuple(n.split('/')[0] for n in p['music'].split()
                 if n!='|' and not n.startswith('R/') and not n.endswith('~'))

def rhythm(p):
    # Sound/rest lengths, in sixteenth notes. Merge ties and adjacent rests.
    pattern=[]
    for token in p['music'].split():
        if token=='|':continue
        value=token.split('/')[1] if '/' in token else '4'
        duration=(24 if '.' in value else 16)//int(value.rstrip('.~'))
        if token.startswith('R/'):duration=-duration
        if token.endswith('~') or (duration<0 and pattern and pattern[-1]<0):
            pattern[-1]+=duration
        else:pattern.append(duration)
    return tuple(pattern)

def position(m,l):
    # Only module one uses the original lesson ID instead of display order.
    return (m,[1,5,6,2,3,4].index(l)+1) if m==1 else (m,l)

target=Path('lib/solfeo/dictation-excerpts.json')
previous=json.loads(target.read_text()) if target.exists() else {}
out={}
used=set()
rhythms=set()
for p in pool:
    p['features']=features(p)
    p['melody']=melody(p)
    p['pattern']=rhythm(p)
    p['order']=position(*rank(p))

# Keep already published passages where possible, especially assessments.
# Reserve only verified candidates. An outdated index must not introduce music.
def identity(p):
    return (p['source'],p.get('exercise'),p['page'],p['example'],p['first'],p['take'],p['offset'],p['music'] if '/' in p['music'] else ' '.join(n+'/4' for n in p['music'].split()))
verified={identity(p):p for p in pool}
reserved={}
prior_patterns=Counter(rhythm(p) for entries in previous.values() for p in entries)
needs_variety=sum(n==1 for n in prior_patterns.values()) < .8*sum(prior_patterns.values())
for dest,entries in previous.items():
    m,l=dest.split('.')
    for i,entry in enumerate(entries):
        p=verified.get(identity(entry))
        if not p or (dest=='1.5' and i<2):continue
        if l!='exam' and p['order']>position(int(m),int(l)):continue
        priority=3 if dest=='10.60' or (dest=='4.1' and i==0) else 2 if l=='exam' else 1 if i==3 else 0
        if priority>reserved.get(p['melody'],(-1,))[0]:
            reserved[p['melody']]=(priority,dest,i)

# As in lesson 1.1, isolate one pitch at a time before asking for pairs.
# In 1.2 the learner sustains each of these pitches for a whole measure.
def opening(pitch):
    t=next(t for t in exercises[1,1,1] if t['events'][0]['pitch']==pitch)
    return passage(t,0,80,'4/4','C',[pitch+'/1'])

# The unison lesson retains its three rounds. The last assessment moved to
# octaves, together with the original quiz. Keep their published recordings.
interval_rounds={dest:previous[dest] for dest in ('3.3','3.11')}
assert [len(entries) for entries in interval_rounds.values()]==[3,4]
for entries in interval_rounds.values():
    for entry in entries:
        assert entry['take'] in keys
        used.add(melody(entry))
        rhythms.add(rhythm(entry))

def choose(m,l,exam=False):
    if not exam and f'{m}.{l}' in interval_rounds:
        return interval_rounds[f'{m}.{l}']
    selected=[]
    for i in ([3] if exam else range(4)):
        rng=Random(f'{m}.{l}.{i}.{exam}')
        dest=f'{m}.exam' if exam else f'{m}.{l}'
        until=(m,999) if exam else position(m,l)
        version=0 if exam else i
        old=previous.get(dest,[])
        original=old[version] if version<len(old) else None
        if dest=='1.5' and i<2:
            single=opening(['C4','G4'][i])
            used.add(melody(single))
            rhythms.add(rhythm(single))
            selected.append(single)
            continue
        early=m==1 and l<6
        goal=1 if m==1 or (m==2 and l<=4) else 2 if m<4 else 3 if m<=5 else 4
        if m==4:goal=4
        if m==5:goal=3
        if m==6:goal=[2,3,4,4][i]
        if m==10 and l>20:goal=[4,4 if l<45 else 6,6,6][i]
        key='C'
        if m==4 and l>=2:key=('CGD'[(l-1+i)%3] if l>=3 else 'GC'[i%2])
        if m>=5:key='CGCD'[(l+i)%4]
        meter='4/4'
        if m>=6:meter=['2/4','3/4','4/4','6/8'][(l+m+i)%4]
        # The finale includes a compound-meter reading, a syncopation and
        # a D-major reading with eighths and sixteenths.
        if m==10 and l==60:
            key=['G','C','D','G'][i]
            meter=['6/8','4/4','3/4','2/4'][i]
        def eligible(p):
            n,distinct,short,tie=p['features']
            if p['order']>until or p['melody'] in used:return False
            if early:return p['meter']=='2/4' and n==2 and rank(p)[0]==1
            if m==1 or (m==2 and l<5):
                return count(p)==1 and 2<=n<=4 and '/8' not in p['music'] and not short and distinct>=2
            if m<4 and p['key']!='C' or m==4 and l<3 and p['key']=='D' or m==4 and l==1 and p['key']=='G':return False
            if (short or tie) and m<6 or '.' in p['music'] and m<5:return False
            if p['meter']=='6/8' and m<6:return False
            if m>=7 and count(p)!=goal or m==6 and count(p)>goal:return False
            if m==4 and count(p)<2:return False
            if m==2 and l==5 and not exam:
                return count(p)==2 and distinct==2 and all(t.endswith('/1') for t in p['music'].split() if t!='|')
            return distinct>=2 and count(p)<=goal and n<=([0,4,6,8,13,13,16,20,24,28,45][m])
        def score(p):
            n,distinct,short,tie=p['features']
            a,b=rank(p)
            points=5*rng.random()
            if original:
                points+=12*(p['key']==original['key'])+6*(p['meter']==original['meter'])
                points+=10*(count(p)==count(original))
                points-=abs(n-len(melody(original)))
            if p['melody'] in reserved:points-=5000
            if m==1 and l==6 and not exam and n!=[2,3,4,3][i]:points-=1200
            if m==1 and l==6 and any(x['melody'][:2]==p['melody'][:2] for x in selected):points-=1500
            if p['pattern'] not in rhythms:points+=85
            if any(x.get('pattern')==p['pattern'] for x in selected):points-=20
            points-=8*abs(count(p)-goal)
            points+=6*(key==p['key'])+4*(meter==p['meter'])
            points+=4*(a==m)+4*((a,b)==until)
            points-=4*sum(x['source']==p['source'] for x in selected)
            if early:
                points+=10*(l==3 and p['source']=='1.1' and i==0 and p['offset']==0)
            elif m==1 or m==2 and l<5:
                points-=7*abs(n-([2,3,4,3][i] if m==1 else [3,4,4,4][i]))
            elif m in [2,3,4]:
                points-=abs(n-(3 if m==2 else 4))
            elif m==5:
                points+=10*('/8' in p['music'])
            elif m>=6:
                points+=5*('/8' in p['music'])+3*('R/' in p['music'])
                points+=4*short+3*tie if m>=8 else -6*short
                if m==10:
                    points+=10*(a==10)+4*(a==10 and b>l-10)
                    if l>=42 and i==1:points+=25*tie
                    if l==60:points+=100*(key==p['key'] and meter==p['meter'])+12*(i==2 and short)
            return points
        p=verified.get(identity(original)) if original else None
        if not p or not eligible(p) or reserved.get(p['melody'],(None,))[1:]!=(dest,version):
            p=max(filter(eligible,pool),key=score,default=None)
        elif m>=2 and needs_variety and p['pattern'] in rhythms and not exam and dest!='10.60' and not (dest=='4.1' and i==0):
            alternatives=(q for q in pool if eligible(q) and q['pattern'] not in rhythms
                          and q['melody'] not in reserved and q['key']==p['key']
                          and (count(q)==count(p) or m in (3,4) and count(q)>=m-2))
            p=max(alternatives,key=score,default=p)
        if not p:
            raise ValueError(f'No unused recorded melody available for {dest}, version {version+1}')
        used.add(p['melody'])
        rhythms.add(p['pattern'])
        selected.append(p)
    result=[]
    for p in selected:
        entry={k:v for k,v in p.items() if k not in ('features','melody','order','pattern')}
        if early:entry['music']=p['music'].replace('/4','')
        result.append(entry)
    return result

for m,section in enumerate(sections[:10],1):
    for l in range(3 if m==1 else 1,len(section['classes'])):
        out[f'{m}.{l}']=choose(m,l)
    if m<10:out[f'{m}.exam']=choose(m,len(section['classes'])-1,True)
# A later question may have reused an earlier rhythm. Replace the repeats
# with previously unheard patterns, keeping the early sustained-note drills.
def diversify():
    counts=Counter(rhythm(p) for entries in out.values() for p in entries)
    slots=[(dest,i,p) for dest,entries in out.items() for i,p in enumerate(entries)
           if dest not in interval_rounds and dest not in ('4.1','10.60') and not dest.endswith('exam') and int(dest.split('.')[0])>=3]
    # Removing one of a pair makes two dictations unique.
    for dest,i,p in sorted(slots,key=lambda s:counts[rhythm(s[2])]):
        pattern=rhythm(p)
        if counts[pattern]<2:continue
        m,l=map(int,dest.split('.'))
        def fits(q):
            n,distinct,short,tie=q['features']
            if q['order']>(m,l) or counts[q['pattern']] or distinct<2:return False
            if q['melody'] in used and q['melody']!=melody(p):return False
            if m<6 and (short or tie or q['meter']=='6/8'):return False
            if m<5 and '.' in q['music']:return False
            if q['key']!=p['key'] and not (m==5 and q['key']=='C' and p['key']=='D'):return False
            if m>=6:return count(q)==count(p) and n<=min(45,len(melody(p))+6)
            return count(q) in {3:(1,2),4:(2,3,4),5:(1,2,3)}[m] and n<=(8 if m==3 else 13)
        def preference(q):
            return (q['melody']!=melody(p),count(q)==count(p),q['meter']==p['meter'],
                    -abs(count(q)-count(p)),q['order'],-abs(len(q['melody'])-len(melody(p))))
        q=max(filter(fits,pool),key=preference,default=None)
        if q:
            counts[pattern]-=1
            counts[q['pattern']]+=1
            used.remove(melody(p))
            used.add(q['melody'])
            out[dest][i]={k:v for k,v in q.items() if k not in ('features','melody','order','pattern')}
    return +counts

patterns=diversify()
total=sum(map(len,out.values()))
if len({melody(p) for entries in out.values() for p in entries}) != total:
    raise ValueError('Duplicate dictation melody')
if sum(n==1 for n in patterns.values()) < .8*total:
    raise ValueError('Fewer than 80% of the dictations have an exclusive rhythm')
target.write_text('{\n'+',\n'.join(json.dumps(k)+':'+json.dumps(v,separators=(',',':')) for k,v in out.items())+'\n}\n')
print(len(pool),'eligible excerpts,',len(used),'distinct phrases,',len(patterns),'distinct rhythms')
