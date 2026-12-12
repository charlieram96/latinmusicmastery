"""Prepare the licensed second singer from the approved Spanish projects without touching the originals."""
import json
from pathlib import Path
from uuid import uuid4

COURSE = Path(__file__).resolve().parents[3] / 'local-artifacts/solfeo-course'
BASE = COURSE/'Aurielle'
SECOND = COURSE/'Liam'/'Octava-grave'
SEMITONES = -12
BATCHES = ['M10-01','M04-01','Intervalos','Lectura','Evaluaciones']

def as_liam(song, name):
    song['uuid'] = str(uuid4())
    song['renderConfig'].update(filename=name,destination=str(SECOND))
    for i, track in enumerate(song['tracks'],1):
        track['name'] = f'Liam {i}'
        for ref in [track['mainRef'],*track['groups']]:
            db = ref['database']
            if not db['name'] and ref is track['mainRef']:
                continue
            if db['name']!='Aurielle' or db['languageOverride']!='spanish':
                raise ValueError('Unexpected source voice or language')
            db.update(name='Liam',version='205')
            ref['uuid'] = str(uuid4())
    # Transpose the performance, never the shared score, timing or pitch bends.
    for group in song['library']:
        for note in group['notes']:
            note['pitch'] += SEMITONES
            if not 0 <= note['pitch'] <= 127:
                raise ValueError('Male note outside MIDI range')
    return song

def prepare():
    SECOND.mkdir(parents=True,exist_ok=True)
    keys = []
    # The separately rendered staircase in 1.1 is already in the lower octave.
    for name in BATCHES:
        src = BASE/(name+'.svp')
        target = SECOND/(name+'.svp')
        if not target.exists():
            song = as_liam(json.loads(src.read_text().rstrip('\0')),name)
            target.write_text(json.dumps(song))
        cuts = (BASE/(name+'.cuts.json')).read_text()
        (SECOND/(name+'.cuts.json')).write_text(cuts)
        keys.extend(r['key'] for r in json.loads(cuts))
    if len(keys)!=len(set(keys)) or set(keys)!={r['key'] for r in json.loads((BASE/'catalog.json').read_text())}:
        raise ValueError('Check batch coverage')
    print(len(keys),'performances plus the staircase')

if __name__=='__main__':
    prepare()
