"""Read-only score snapshot -> local presentation timeline. Input contains no credentials.
Usage: python3 scripts/local/build-ritmo-guides.py /tmp/ritmo-source-scores.json
"""
import json, sys
sections=json.load(open(sys.argv[1])); result=[]
for si,s in enumerate(sections[:10]):
 offset=-10.3102 if s['video_start_seconds']<166.5 else 2.4024
 points=sorted([(p['musical_position_qn'],p['video_time_seconds']+offset) for p in s['points']])
 def at(q):
  for (a,t),(b,u) in zip(points,points[1:]):
   if a<=q<=b: return round(t+(u-t)*(q-a)/(b-a),6)
  return points[-1][1]
 measures=s['score'][0]['parsed_score']['tracks'][0]['measures']; played=0
 for mi,m in enumerate(measures):
  if si==0 and mi>=4: break
  start,end=at(mi*4),at((mi+1)*4)
  if end<=start:continue
  notes=[]
  for voice in m['voices']:
   q=0
   for e in voice['events']:
    if e['kind']=='note':notes.append({'slot':round(q*2),'low':e.get('midi')==68,'duration':e['durationQN']})
    q+=e['durationQN']
  silent=not notes
  bar=1 if si==5 else 0 if si in [2,4] else played%2
  if not silent:played+=1
  mode='pulse' if si==0 else 'accents' if si>=7 else 'grid' if si in [1,3,4,5] else 'staff'
  x,y=(830,90) if si in [0,3,7,8,9] else (24,470) if si in [2,4,5] else (24,100)
  result.append(dict(section=si,start=start,end=end,mode=mode,bar=bar,x=x,y=y,silent=silent,slots=[at(mi*4+j/2) for j in range(8)],notes=notes))
# Spoken CHA demonstration immediately before the first scored performance.
# The three accent syllables have their own word anchors rather than a looping counter.
anchors=[(0,337.56),(2,338.98),(5,340.14),(8,341.095765)]
def syllable_at(slot):
 for (a,t),(b,u) in zip(anchors,anchors[1:]):
  if a<=slot<=b:return t+(u-t)*(slot-a)/(b-a)
result.append(dict(section=7,start=337.56,end=341.095765,mode='accents',bar=0,x=830,y=90,silent=False,slots=[syllable_at(i) for i in range(8)],notes=[dict(slot=i,low=i in [1,3,6],duration=.5) for i in range(8)]))
result.sort(key=lambda m:m['start'])
json.dump(result,open('lib/playsense-studio/ritmo-guide-timeline.json','w'),indent=2)
