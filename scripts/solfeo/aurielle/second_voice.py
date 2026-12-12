"""Prepare the licensed second singer from the approved Spanish projects without touching the originals."""
import json
from pathlib import Path
from uuid import uuid4

COURSE = Path(__file__).resolve().parents[3] / 'local-artifacts/solfeo-course'
BASE = COURSE/'Aurielle'
SECOND = COURSE/'Liam'
BATCHES = ['M10-01','M04-01','Intervalos','Lectura','Evaluaciones']
PILOT = 'Escala'
PILOT_FILE = COURSE/'aurielle-pilot/Leccion 1.1 - Aurielle.svp'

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
    return song

def prepare():
    SECOND.mkdir(exist_ok=True)
    keys = []
    for name in [PILOT,*BATCHES]:
        src = PILOT_FILE if name==PILOT else BASE/(name+'.svp')
        target = SECOND/(name+'.svp')
        if not target.exists():
            song = as_liam(json.loads(src.read_text().rstrip('\0')),name)
            target.write_text(json.dumps(song))
        if name!=PILOT:
            cuts = (BASE/(name+'.cuts.json')).read_text()
            (SECOND/(name+'.cuts.json')).write_text(cuts)
            keys.extend(r['key'] for r in json.loads(cuts))
    if len(keys)!=len(set(keys)) or set(keys)!={r['key'] for r in json.loads((BASE/'catalog.json').read_text())}:
        raise ValueError('Check batch coverage')
    print(len(keys),'performances plus the staircase')

if __name__=='__main__':
    prepare()
