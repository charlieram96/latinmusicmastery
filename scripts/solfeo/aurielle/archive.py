"""Validate a mixdown and archive each interpretation at every course location using respaldar-audio."""
import argparse, audioop, importlib.util, json, shutil, struct, subprocess, wave
from pathlib import Path
from projects import OUT, COURSE, project
from concurrent.futures import ThreadPoolExecutor

spec = importlib.util.spec_from_file_location('archive_audio', Path(__file__).parents[1]/'respaldar-audio.py')
backup = importlib.util.module_from_spec(spec)
spec.loader.exec_module(backup)
PUBLIC = COURSE.parents[1]/'public/local-course-assets/solfeo/aurielle'
CAT = json.loads((OUT/'catalog.json').read_text())
BY_KEY = {x['key']:x for x in CAT}

def vlq(n):
    seq=[n&127]
    while n>127:
        n >>= 7
        seq.insert(0,128|(n&127))
    return bytes(seq)

def midi(x):
    ppq=960
    tick=lambda seconds:round(seconds*x['bpm']*ppq/60)
    tempo=round(60000000/x['bpm'])
    events=[]
    for e in x['events']:
        lyric=e['lyric'].encode()
        start=tick(e['start'])
        events.append((start,1,b'\xff\x05'+vlq(len(lyric))+lyric+bytes([0,144,e['midi'],90])))
        events.append((max(start+1,tick(e['start']+e['duration'])),0,bytes([128,e['midi'],0])))
    trk=bytearray(b'\x00\xff\x51\x03'+tempo.to_bytes(3,'big'))
    previous=0
    for t,_,data in sorted(events):
        trk+=vlq(t-previous)+data
        previous=t
    trk+=vlq(max(0,tick(x['duration'])-previous))+b'\xff\x2f\x00'
    return b'MThd'+struct.pack('>IHHH',6,0,1,ppq)+b'MTrk'+struct.pack('>I',len(trk))+trk

def expressive_audio(audio, entry, rate):
    # The singer supplies the timbre. Apply written accents, crescendos and
    # forte-piano envelopes to the mono recording, preserving gain ratios.
    if entry['module'] not in (5,7):return audio
    notes=entry['events']
    gains={g for e in notes for g in (e['gain'],e.get('gainAfterAttack',e['gain']))}
    if len(gains)<2:return audio
    ceiling=min(1/.14, .95*8388607/(max(gains)*max(1,audioop.max(audio,3))))
    at=0
    last=notes[0]['gain']
    out=bytearray()
    for first in range(0,len(audio)//3,48):
        t=first/rate
        while at+1<len(notes) and notes[at+1]['start']<=t:at+=1
        e=notes[at]
        decay=min(1,max(0,(t-e['start']-.008)/min(.072,e['duration']*.3)))
        target=e['gain']+decay*(e.get('gainAfterAttack',e['gain'])-e['gain'])
        last+=.23*(target-last)
        out.extend(audioop.mul(audio[3*first:3*(first+48)],3,last*ceiling))
    return bytes(out)

def mixdown(name,check):
    cuts=json.loads((OUT/(name+'.cuts.json')).read_text())
    dest=OUT/'masters'
    dest.mkdir(exist_ok=True)
    with wave.open(str(OUT/(name+'_MixDown.wav')),'rb') as w:
        rate=w.getframerate()
        if w.getnchannels()!=1 or w.getsampwidth()!=3 or rate!=48000:
            raise ValueError('Expected mono 48 kHz 24-bit')
        expected=max(c['start']+max(e['start']+e['duration'] for e in BY_KEY[c['key']]['events']) for c in cuts)
        print(name,len(cuts),round(w.getnframes()/rate,2),'s, last note ends at',round(expected,2),flush=True)
        if not expected-.3<w.getnframes()/rate<cuts[-1]['start']+cuts[-1]['duration']+4:
            raise ValueError('Unexpected render length')
        failures=[]
        for c in cuts:
            w.setpos(round(rate*c['start']))
            size=round(rate*c['duration'])
            audio=w.readframes(size)
            audio+=bytes(size*3-len(audio))
            audio=expressive_audio(audio,BY_KEY[c['key']],rate)
            peak=audioop.max(audio,3)
            silent=sum(audioop.rms(audio[3*round(e['start']*rate):3*round((e['start']+e['duration'])*rate)],3)<120 for e in BY_KEY[c['key']]['events'])
            if peak<1000 or silent:
                failures.append((c['key'],peak,silent))
            if check: continue
            path=dest/(c['key']+'.wav')
            if path.exists():
                with wave.open(str(path),'rb') as prior:
                    if prior.readframes(size)!=audio: raise ValueError('Previous take differs: '+str(path))
            else:
                with wave.open(str(path),'wb') as out:
                    out.setparams(w.getparams())
                    out.writeframes(audio)
        if failures:raise ValueError(f'Silent notes in {len(failures)} phrases: {failures[:10]}')

def encode(key):
    src=OUT/'masters'/(key+'.wav')
    mp3=PUBLIC/(key+'.mp3')
    if not mp3.exists():
        tmp=mp3.with_suffix('.tmp.mp3')
        subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-y','-i',str(src),'-codec:a','libmp3lame','-b:a','160k',str(tmp)],check=True)
        tmp.replace(mp3)
    if mp3.stat().st_size<800: raise ValueError(str(mp3))

def archive(x):
    m=x['module']
    lesson=f"{m}.{x['lesson']}" if x['lesson'] else 'Final'
    activity=x['activity']+(f"-{x['number']:02}" if x.get('number') else '')
    title=backup.slug(x['title'])[:50].rstrip('-')
    page,example,key=x['page'],x['example'],x['key']
    folder=backup.ROOT/f'Modulo-{m:02}'/f'Leccion-{lesson}'/activity/f'Pagina-{page:02}'/f'Ejemplo-{example:02}-{title}'
    folder.mkdir(parents=True,exist_ok=True)
    stem=f'M{m:02}-L{lesson}-{activity}-P{page:02}-Ej{example:02}-{title}-Aurielle-{x["bpm"]:.3g}bpm'
    meta=folder/(stem+'.json')
    if meta.exists():
        old=json.loads(meta.read_text())
        if old.get('Clave')!=key or any(backup.sha(folder/f)!=h for f,h in old['SHA256'].items()):raise ValueError(str(meta))
        return
    targets=[]
    for ext,src in [('wav',OUT/'masters'/(key+'.wav')),('mp3',PUBLIC/(key+'.mp3'))]:
        dst=folder/(stem+'.'+ext)
        if not dst.exists():shutil.copy2(src,dst)
        if backup.sha(dst)!=backup.sha(src):raise ValueError(str(dst))
        targets.append(dst)
    mid=folder/(stem+'.mid')
    mid.write_bytes(midi(x))
    svp=folder/(stem+'.svp')
    svp.write_text(json.dumps(project(stem,[x],True)[0]))
    record={'Módulo':m,'Lección':lesson,'Actividad':activity,'Página':page,'Ejemplo':example,'Título':x['title'],
            'Voz':'Aurielle','BPM':x['bpm'],'Carpeta':str(folder.relative_to(backup.ROOT)),
            'Clase':x['id'],'Clave':key,'SHA256':{f.name:backup.sha(f) for f in targets+[mid,svp]}}
    meta.write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('names',nargs='+')
    cli.add_argument('--check',action='store_true')
    a=cli.parse_args()
    keys=set()
    for name in a.names:
        mixdown(name,a.check)
        keys.update(c['key'] for c in json.loads((OUT/(name+'.cuts.json')).read_text()))
    if not a.check:
        PUBLIC.mkdir(parents=True,exist_ok=True)
        with ThreadPoolExecutor(max_workers=4) as pool:
            list(pool.map(encode,sorted(keys)))
            list(pool.map(archive,[x for x in CAT if x['key'] in keys]))
        backup.index()
        print(len(keys),'MP3 verified, index updated')
