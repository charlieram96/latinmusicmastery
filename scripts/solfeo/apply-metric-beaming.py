"""Update post-5.1 books without replacing audio or authored SVG annotations."""
from pathlib import Path
import json,copy,re,sys
from collections import Counter
from metric_beaming import group_diagram
R=Path(__file__).resolve().parents[2]
S=R/'scripts/solfeo/build-module-one-book.py';api={'__file__':str(S)}
exec(compile(S.read_text().split("pages=ns['DATA']['pages'];lessons=[]")[0],str(S),'exec'),api)
apply='--write' in sys.argv
stats=Counter();fail=[]
def render(d):
    clean=copy.deepcopy(d);clean.pop('vector',None)
    return api['assets'][api['vector'](clean)]['svg']
def delta_svg(actual,old,new,pad=0):
    # Replace only removed notation elements; preserve custom arrows, labels and timing.
    note=re.compile(r'<g class="manual-note".*?</g>')
    a=note.findall(old);b=note.findall(new)
    if len(a)!=len(b):raise ValueError('note count changed')
    for before,after in zip(a,b):
        if before!=after:
            if before not in actual:raise ValueError('custom note geometry')
            actual=actual.replace(before,after,1)
    bareold=note.sub('',old);barenew=note.sub('',new)
    tag=re.compile(r'<g\b.*?</g>|<[^>]+/>',re.S)
    before=Counter(tag.findall(bareold));after=Counter(tag.findall(barenew))
    for element,count in (before-after).items():
        for _ in range(count):
            if element not in actual:raise ValueError('custom stem geometry')
            actual=actual.replace(element,'',1)
    extra=''.join(element*count for element,count in (after-before).items())
    return actual+(f'<g transform="translate(0 {pad})">{extra}</g>' if pad else extra)
for course,folder in [('solfeo-course','book-audit'),('solfeo-infantil-course','books')]:
    base=R/'local-artifacts'/course;structure=json.loads((base/'structure.json').read_text())
    for section in structure['sections'][4:]:
        for cls in section['classes']:
            path=base/folder/(cls['id']+'.json')
            if not path.exists():continue
            book=json.loads(path.read_text());changed=False;seen=set()
            def walk(x):
                if isinstance(x,list):
                    for v in x:yield from walk(v)
                elif isinstance(x,dict):
                    if x.get('kind')=='score' and x.get('vector'):yield x
                    for k,v in x.items():
                        if k!='vectors':yield from walk(v)
            for d in walk(book):
                # The introduction deliberately compares separate flags and beams.
                if cls['id'].endswith('m04-c12'):continue
                key=d['vector'];old=copy.deepcopy(d)
                if not group_diagram(d):continue
                if key in seen:changed=True;continue
                seen.add(key)
                try:
                    v=book['vectors'][key]
                    before=copy.deepcopy(old);after=copy.deepcopy(d);pad=0
                    wrapper=re.match(r'<g transform="translate\(0 (\d+)\)">',v['svg'])
                    if wrapper:
                        pad=int(wrapper.group(1));before['height']=after['height']=140
                    v['svg']=delta_svg(v['svg'],render(before),render(after),pad)
                except (ValueError,KeyError) as e:
                    d.clear();d.update(old);fail.append((cls['id'],key,str(e)));continue
                stats[course]+=1;changed=True
            if changed and apply:path.write_text(json.dumps(book,ensure_ascii=False,separators=(',',':'))+'\n')
print(dict(stats));print('Unmatched:',len(fail))
for f in fail:print(f)
if fail:sys.exit(1)
