"""Add the parallel 5:4 and 7:4 units to Solfeo 5.7. Run after assembling both books."""
import json
import subprocess
from fractions import Fraction
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TAG = 'solfeo-5-7-odd-tuplets'
BOOKS = ['solfeo-course/book-audit/local-solfeo-m04-c07.json',
         'solfeo-infantil-course/books/local-solfeo-kids-m04-c07.json']
LANG = ROOT / 'lib/solfeo/book-en.json'
INDEX = ROOT / 'lib/solfeo/course-search-index.json'
translations = json.loads(LANG.read_text())
# Reuse the manual's Bravura engraver and its note hit targets.
renderer = ROOT / 'scripts/solfeo/build-module-one-book.py'
api = {'__file__': str(renderer)}
exec(compile(renderer.read_text().split("pages=ns['DATA']['pages'];lessons=[]")[0],
             str(renderer), 'exec'), api)
pitches = json.loads(subprocess.check_output([
    'node', '--experimental-strip-types', '--input-type=module', '-e',
    """import {C_MAJOR_OCTAVE} from './lib/solfeo/notes.ts'
       console.log(JSON.stringify(Object.fromEntries(C_MAJOR_OCTAVE.map(n=>[n.name,n.frequency]))))"""
], cwd=ROOT))
beat = Fraction(60, 80)
figures = [('Redonda', 'Whole note'), ('Blanca', 'Half note'), ('Negra', 'Quarter note'),
           ('Corchea', 'Eighth note'), ('Semicorchea', 'Sixteenth note')]
patterns = {5: [[2, 3], [3, 2]], 7: [[2, 2, 3], [3, 2, 2]]}


def tr(es, en):
    translations[es] = en
    return es


def paragraph(es, en):
    return dict(type='p', text=tr(es, en))


def group(n, dur, melody):
    assert len(melody) == n
    return [dict(pitch=letter+'4', dur=dur, tuplet=[n, 2 if n == 3 else 4]) for letter in melody]


def timed(rows, vector):
    # Reference figures are part of the source diagram only. TupletStudy
    # skips the reference and supplies the closing rests for the written meter.
    events, stops, pulses = [], [], []
    elapsed = Fraction()
    for row in rows:
        start = elapsed
        bars = row['bars'] if 'bars' in row else [row['events']]
        for bar in bars:
            bar_start = elapsed
            for note in bar:
                n, m = note.get('tuplet', [1, 1])
                length = Fraction(4*m, note['dur']*n)
                i = len(events)
                assert vector['notes'][i]['pitch'] == note['pitch']
                events.append(dict(pitch=note['pitch'], frequency=pitches[note['pitch']],
                                   start=float(elapsed*beat), duration=float(length*beat)*.92,
                                   visualIndex=i, gain=.17))
                elapsed += length
            if 'bars' in row:
                assert elapsed - bar_start == 2
        if 'bars' in row:
            for i in range(int(elapsed-start)):
                pulses.append(dict(start=float((start+i)*beat), beat=i%2+1,
                                   beatsPerBar=2, beatSeconds=float(beat), bar=i//2))
        stops.append(float(elapsed*beat))
    assert len(events) == len(vector['notes'])
    vector['audio'] = dict(bpm=80, authoredTempo=True, duration=stops[-1], events=events,
                           pulses=pulses, stops=stops,
                           readingDurations=[note['dur'] for note in vector['notes']])


def score(rows, geometry=None):
    height = 100 if 'bars' in rows[0] else 90
    block = dict(type='diagram', kind='score', height=height*len(rows), rows=rows,
                 rowHeights=[height]*len(rows))
    if geometry:
        block['sourceGeometry'] = geometry
    key = api['vector'](block)
    timed(rows, api['assets'][key])
    block['vector'] = key
    return block


def equivalence(n, power, pitch, pattern=None):
    ref = 2**power
    indices = list(range(1, n+1))
    title = tr(f'{figures[power][0]} · {n}:4', f'{figures[power][1]} · {n}:4')
    return dict(title=title, durationEquivalence=True, space=6.8, topOffset=66,
                events=[dict(pitch=pitch+'4', dur=ref), *group(n, ref*4, pitch*n)],
                tupletGroups=[dict(indices=indices, ratio=[n, 4])],
                beams=[indices] if ref>1 else [])


def grouping(n, pitch):
    geometry = []
    for pattern in patterns[n]:
        # Beam levels are relative to the playable notes, after the reference.
        split = []
        start = 0
        for size in pattern:
            split.append(list(range(start, start+size)))
            start += size
        geometry.append(dict(beamLevels=[[list(range(n))], split]))
    return score([equivalence(n, 2, pitch) for _ in patterns[n]], geometry)


# The first beat carries the group. The next quarter note lands on beat two.
# Practice reverses the order of the groups and uses new melodic contours.
phrases = {
    5: [('CDEFG','F','EDC','C'), ('GFEDC','D','EFG','G'), ('CEGFE','D','EDC','C')],
    7: [('CDEFGFE','D','EDC','C'), ('GFEDCDE','F','GFE','D'), ('CEGFEFD','E','EDC','C')],
}
echoes = {
    5: [('CDE','F','GFEDC','C'), ('GFE','D','CEGFE','D'), ('EFG','E','DCDEC','C')],
    7: [('CDE','F','GFEDCDE','C'), ('GFE','D','CDEFGAG','G'), ('EFG','A','GFEDEDC','C')],
}


def melodic_score(n, es, en, practice):
    rows = []
    left, right = (3, n) if practice else (n, 3)
    title = tr(f'Tresillo y {es} en 2/4', f'Triplet and {en} in 2/4') if practice else tr(
        f'{es.capitalize()} y tresillo en 2/4', f'{en.capitalize()} and triplet in 2/4')
    for i, (a,b,c,d) in enumerate((echoes if practice else phrases)[n], 1):
        bars, groups = [], []
        for count, melody, ending in [(left,a,b), (right,c,d)]:
            first = sum(map(len, bars))
            dur = 8 if count == 3 else 16
            bars.append([*group(count, dur, melody), dict(pitch=ending+'4', dur=4)])
            groups.append(dict(indices=list(range(first, first+count)), ratio=bars[-1][0]['tuplet']))
        rows.append(dict(title=tr(f'{title} · Frase {i}', f'{translations[title]} · Phrase {i}'),
                         meter='2/4', space=6.8, topOffset=66, bars=bars, barStyles={'1':'final'},
                         tupletGroups=groups, beams=[g['indices'] for g in groups]))
    return score(rows)


def unit(n, practice):
    es, en, num, number = ('quintillo','quintuplet','cinco','five') if n==5 else (
                            'septillo','septuplet','siete','seven')
    pitch = 'B' if practice else 'G'
    name, name_en = es.capitalize(), en.capitalize()
    title = tr(f'El {es} · Equivalencias', f'The {en} · Equivalent values')
    intro = paragraph(
        f'El <b>{es}</b> es un grupo de valoración especial que reúne <b>{num} figuras</b>. En estos modelos, la relación <b>{n}:4</b> indica que las {num} figuras ocupan el tiempo de cuatro del mismo valor. El número <b>{n}</b> sobre el arco te indica cuántas notas debes repartir en ese espacio.',
        f'A <b>{en}</b> is a tuplet of <b>{number} notes</b>. In these examples, <b>{n}:4</b> means that {number} notes take the time of four of the same written value. The <b>{n}</b> above the arc tells you how many notes to fit into that span.')
    guide = paragraph(
        f'Compara las dos primeras partituras. Las {num} negras del {es} duran cuatro tiempos en total. Las {num} corcheas duran dos. La figura a la izquierda del signo igual indica cuánto dura el grupo y se usa solo como referencia.',
        f'Compare the first two staves. The {number} quarter notes in this {en} last four beats in all. The {number} eighth notes last two. The note to the left of the equals sign shows the total duration of the group and serves only as a reference.')
    pulse = paragraph(
        f'Marca el pulso con el pie. Escucha el <b>{es}</b> y repite con palmadas los dos primeros modelos. Cuenta del 1 al {n} a intervalos iguales. Deja que el metrónomo marque el final del grupo.',
        f'Tap the beat with your foot. Listen to the <b>{en}</b> and clap back the first two examples. Count evenly from 1 to {n}. Let the metronome mark the end of the group.')
    fast = paragraph(
        'En el tercer ejemplo, el grupo dura un tiempo. En los dos últimos, escucha cómo se reduce a medio tiempo y después a un cuarto de tiempo. Sigue el pulso durante los silencios que completan el compás.',
        'In the third example, the group lasts one beat. In the last two, listen as it shrinks to half a beat and then a quarter of a beat. Keep the beat through the rests that complete the measure.')
    yield dict(title=title, supplementId=TAG, blocks=[
        *([pulse] if practice else [intro, guide]), fast,
        score([equivalence(n, i, pitch) for i in range(5)])])

    title = tr(f'{name} y tresillo · Lectura melódica', f'{name_en} and triplet · Melodic reading')
    if practice:
        lead = paragraph(
            f'Escucha una frase y repítela cantando. Empieza con un <b>tresillo</b> de corcheas y, en el segundo compás, canta el <b>{es}</b> de semicorcheas. En los dos compases, haz coincidir la negra con el segundo clic.',
            f'Listen to a phrase and sing it back. Start with an eighth-note <b>triplet</b>. In the second measure, sing the sixteenth-note <b>{en}</b>. In both measures, land on the quarter note with the second click.')
    else:
        lead = paragraph(
            f'Marca dos tiempos por compás. En el primero, reparte las <b>{num} semicorcheas</b> del {es} en el primer tiempo. En el compás siguiente, ese mismo tiempo se divide en <b>tres corcheas</b> de tresillo. La negra del segundo tiempo te sirve de guía en ambos compases.',
            f'Tap two beats per measure. In the first measure, fit the <b>{number} sixteenth notes</b> of the {en} into beat one. In the next measure, the same beat contains the <b>three eighth notes</b> of a triplet. Use the quarter note on beat two as your guide in both measures.')
    sing = paragraph(
        'Canta primero con la sílaba «ta» y luego con los nombres de las notas. Mantén la misma intensidad y conserva el pulso de principio a fin.',
        'Sing on “ta” first, then sing the note names. Keep the same intensity and a steady beat from start to finish.')
    yield dict(title=title, supplementId=TAG, blocks=[lead, sing, melodic_score(n,es,en,practice)])

    title = tr(f'{name} · Agrupación interna', f'{name_en} · Inner grouping')
    a,b = [' + '.join(map(str, p)) for p in patterns[n]]
    if practice:
        lead = paragraph(
            f'Sigue las barras inferiores con la vista. Cuenta el primer {es} en grupos de <b>{a}</b> y el segundo en grupos de <b>{b}</b>. Repite con palmadas y guarda silencio durante el segundo tiempo.',
            f'Follow the lower beams. Count the first {en} in groups of <b>{a}</b> and the second in groups of <b>{b}</b>. Clap each pattern back and rest on beat two.')
    else:
        lead = paragraph(
            f'Estas son dos maneras de escribir el mismo <b>{es}</b> de semicorcheas. La barra superior une las {num} notas. La inferior las agrupa en <b>{a}</b> en el primer modelo y en <b>{b}</b> en el segundo.',
            f'These are two ways of writing the same sixteenth-note <b>{en}</b>. The upper beam joins all {number} notes. The lower beam groups them as <b>{a}</b> in the first example and <b>{b}</b> in the second.')
    listen = paragraph(
        f'Los dos modelos suenan igual. Toca las {num} notas con la misma duración e intensidad, sin pausas entre los grupos. El {es} ocupa el primer tiempo y el silencio de negra completa el segundo.',
        f'Both examples sound the same. Play the {number} notes with equal duration and intensity, without pausing between groups. The {en} fills beat one and the quarter rest fills beat two.')
    yield dict(title=title, supplementId=TAG, blocks=[lead, listen, grouping(n,pitch)])


pages = list(unit(5, False)) + list(unit(7, False))
practice = list(unit(5, True)) + list(unit(7, True))
for name in BOOKS:
    path = ROOT / 'local-artifacts' / name
    book = json.loads(path.read_text())
    for part, additions in [('pages',pages), ('practice',practice)]:
        for old in book[part]:
            if old.get('supplementId') == TAG:
                for block in old['blocks']:
                    if 'vector' in block:
                        book['vectors'].pop(block['vector'], None)
        book[part] = [p for p in book[part] if p.get('supplementId') != TAG] + additions
    book['vectors'].update(api['assets'])
    path.write_text(json.dumps(book, ensure_ascii=False, separators=(',',':'))+'\n')

LANG.write_text(json.dumps(translations, ensure_ascii=False, separators=(',',':'))+'\n')
# Only extend the existing search entry for this class.
index = json.loads(INDEX.read_text())
entry = index[book['id']]
first = len(book['pages']) - len(pages)
entry[first:] = []
for page in pages:
    labels = [page['title'], page['title'], *[b['text'] for b in page['blocks'] if 'text' in b]]
    entry.append(dict(es=labels, en=[translations[s] for s in labels]))
INDEX.write_text(json.dumps(index, separators=(',',':'))+'\n')
