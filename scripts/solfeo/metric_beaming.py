"""Metric beaming for Solfeo after the introductory grouping lesson.
Keep authored groups; fill ungrouped runs without crossing beats, rests or bars.
"""
from fractions import Fraction

def duration(e):
    dots=e.get('dots',1 if e.get('dot') else 0)
    value=Fraction(4,e.get('dur',4))*(2-Fraction(1,2**dots))
    if e.get('tuplet'):value*=Fraction(e['tuplet'][1],e['tuplet'][0])
    return value

def group_row(row):
    if row.get('keepIndividualFlags') or row.get('durationEquivalence'):return False
    meter=row.get('meter')
    if not isinstance(meter,str) or '/' not in meter:return False
    num,den=map(int,meter.split('/'))
    beat=Fraction(12,den) if num>3 and num%3==0 else Fraction(4,den)
    capacity=Fraction(num*4,den)
    existing=row.get('beams',[]);occupied={i for group in existing for i in group}
    added=[];idx=0
    for bi,bar in enumerate(row.get('bars',[row.get('events',[])])):
        time=max(Fraction(0),capacity-sum(map(duration,bar))) if bi==0 and row.get('pickup') else Fraction(0)
        run=[];bucket=None
        def flush():
            if len(run)>1:added.append(run.copy())
            run.clear()
        for e in bar:
            end=time+duration(e);cell=time//beat
            eligible=e.get('pitch') and not e.get('rest') and e.get('dur',4)>=8 and idx not in occupied
            if not eligible or cell!=bucket:flush()
            if eligible:run.append(idx);bucket=cell
            if end%beat==0 or end//beat>cell:flush();bucket=None
            time=end;idx+=1
        flush()
    if added:row['beams']=existing+added
    return bool(added)

def group_diagram(block):
    changed=False
    for row in block.get('rows',[]):changed=group_row(row) or changed
    return changed
