"""Audit the live index, local masters and one independently usable backup per location."""
import csv
import json
import re
import wave
from collections import Counter
from pathlib import Path
from archive import CAT, BASE, COURSE, backup, locations, midi

STAIRCASE = 'Modulo-01/Leccion-1.1/Clase/Pagina-04/Ejemplo-01-Escala-de-Do-mayor'


def verify_staircase_octave():
    folder = backup.ROOT/STAIRCASE
    original, = folder.glob('*-Aurielle-100bpm.mid')
    lower, = folder.glob('*-Liam-100bpm.mid')
    # The pilot has 15 quarter notes, each 480 ticks. Change only the two
    # pitch bytes per note, checking that timing, lyrics and metadata match.
    expected = bytearray(original.read_bytes())
    notes = list(re.finditer(rb'\x90([\x3c-\x48])\x50\x83\x60\x80\1\x00', expected))
    for note in notes:
        expected[note.start(1)] -= 12
        expected[note.end()-2] -= 12
    if len(notes) != 15 or lower.read_bytes() != expected:
        raise ValueError('Expected the male staircase exactly one octave lower')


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
        score = file.with_suffix('.mid')
        if score.read_bytes()[:4]!=b'MThd':raise ValueError(score)
        if not key:
            pilot='public/local-course-assets/solfeo/lesson-1-1/'+file.stem+'.mp3'
            if release[pilot]['sha']!=backup.sha(root/pilot) or release[pilot]['sha']!=info['SHA256'][file.stem+'.mp3']:
                raise ValueError(pilot)
            continue
        if singer=='Liam':
            if info.get('Semitonos')!=-12:raise ValueError('Wrong register '+str(file))
            # Verify all parts of chords and intervals, including timing and lyrics.
            original, = folder.glob('*-Aurielle-*.svp')
            upper=json.loads(original.read_text().rstrip('\0'))
            def notes(song, offset):
                return [[(n['pitch']+offset, n['onset'], n['duration'], n['lyrics'])
                         for n in g['notes']] for g in song['library']]
            if notes(upper,-12)!=notes(svp,0):raise ValueError('Mismatched octave '+str(file))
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
        midi_path=backup.ROOT/info['Carpeta']/next(n for n in info['SHA256'] if n.endswith('.mid'))
        if midi_path.read_bytes()!=midi(x,-12 if singer=='Liam' else 0):
            raise ValueError('MIDI does not match the score and register '+str(midi_path))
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
        if location == (STAIRCASE, None):
            verify_staircase_octave()
        if any(hashes[ext]==other[ext] for ext in ['.mp3','.wav','.mid']):
            raise ValueError('Expected distinct recordings at '+str(location))
    print(len(first),'paired scores with distinct recordings')
