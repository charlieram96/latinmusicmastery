"""Audit the live index, local masters and one independently usable backup per location."""
import csv
import json
import wave
from collections import Counter
from pathlib import Path
from archive import CAT, BASE, COURSE, backup, locations


def verify(singer='Aurielle'):
    OUT, PUBLIC = locations(singer)
    root = COURSE.parents[1]
    release = json.loads((root/'lib/release/manifest.json').read_text())['files']
    player = json.loads((root/'lib/solfeo/aurielle-recordings.json').read_text())
    ready = set(player['keys'])
    missing = {row['key'] for row in CAT}-ready
    if (BASE/'pending.txt').read_text().strip():
        raise ValueError('Unresolved catalog entries')
    copies = {}
    pairs = {}
    for file in backup.ROOT.rglob('*.json'):
        info = json.loads(file.read_text())
        if info.get('Voz') != singer:continue
        key = info.get('Clave')
        if key and key not in ready:continue
        folder = backup.ROOT/info['Carpeta']
        if file.parent != folder:raise ValueError(file)
        if not {'.wav','.mid','.mp3','.svp'}.issubset({Path(name).suffix for name in info['SHA256']}):
            raise ValueError('Incomplete backup '+str(folder))
        for f,h in info['SHA256'].items():
            if backup.sha(folder/f)!=h:raise ValueError(folder/f)
        svp=json.loads(file.with_suffix('.svp').read_text().rstrip('\0'))
        groups=[g for track in svp['tracks'] for g in track['groups']]
        if not groups or any(g['database']['name']!=singer or g['database']['languageOverride']!='spanish' for g in groups):
            raise ValueError(file)
        location=(info['Carpeta'],key)
        if location in pairs:raise ValueError('Repeated backup '+str(folder))
        pairs[location]={Path(name).suffix:h for name,h in info['SHA256'].items()}
        midi = file.with_suffix('.mid')
        if midi.read_bytes()[:4]!=b'MThd':raise ValueError(midi)
        if not key:
            pilot='public/local-course-assets/solfeo/lesson-1-1/'+file.stem+'.mp3'
            if release[pilot]['sha']!=backup.sha(root/pilot) or release[pilot]['sha']!=info['SHA256'][file.stem+'.mp3']:
                raise ValueError(pilot)
            continue
        id_ = (info['Clase'],info['Actividad'],info['Página'],info['Ejemplo'],key)
        if id_ in copies:raise ValueError('Repeated location '+str(folder))
        copies[id_]=info
    checked = set()
    counts = Counter()
    for x in CAT:
        key = x['key']
        if key in missing:continue
        activity=x['activity']+(f"-{x['number']:02}" if x.get('number') else '')
        info=copies[(x['id'],activity,x['page'],x['example'],key)]
        if x['id'] not in player['lessons']:raise ValueError(x['id'])
        if x.get('src'):
            if player['quiz'].get(x['src'])!=key:raise ValueError(x['src'])
            if x['src'].endswith('.svg') and x['src'] not in player['images']:raise ValueError(x['src'])
            if any(e['lyric']!='la' for e in x['events']):raise ValueError('Named answer in a quiz')
        file=PUBLIC/(key+'.mp3')
        expected=release[str(file.relative_to(root))]['sha']
        if expected!=next(h for f,h in info['SHA256'].items() if f.endswith('.mp3')):raise ValueError(file)
        if key not in checked:
            if backup.sha(file)!=expected:raise ValueError(file)
            with wave.open(str(OUT/'masters'/(key+'.wav')),'rb') as wav:
                if abs(wav.getnframes()/wav.getframerate()-x['duration'])>.001:raise ValueError(key)
        checked.add(key)
        counts[x['activity']]+=1
    if checked!=ready:raise ValueError('Unused release entries')
    with (backup.ROOT/'Indice.csv').open(encoding='utf-8-sig') as index:
        folders={row['Carpeta'] for row in csv.DictReader(index) if row['Voz']==singer}
    if not all(folder in folders for folder,_ in pairs):raise ValueError('Incomplete CSV')
    if len(pairs)!=len(copies)+1:raise ValueError('Check the staircase recording')
    print(singer,len(checked),'verified files,',len(copies),'locations plus pilot,',len(player['lessons']),'classes',counts,flush=True)
    if missing:raise SystemExit(f'{len(missing)} takes pending')
    return pairs


if __name__=='__main__':
    first=verify()
    second=verify('Liam')
    if first.keys()!=second.keys():raise ValueError('Different lesson coverage')
    for location, hashes in first.items():
        other=second[location]
        if hashes['.mid']!=other['.mid'] or any(hashes[ext]==other[ext] for ext in ['.mp3','.wav']):
            raise ValueError('Expected identical scores and distinct recordings at '+str(location))
    print(len(first),'paired scores with distinct recordings')
