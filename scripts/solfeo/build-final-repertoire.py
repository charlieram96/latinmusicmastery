"""Author the final repertoire in the local classic and children's manuals."""
import copy
import json
import re
import subprocess
from fractions import Fraction
from pathlib import Path

from metric_beaming import duration, group_row

ROOT = Path(__file__).resolve().parents[2]
# Reuse the manual's Bravura engraving and hit-position capture.
source = ROOT / 'scripts/solfeo/build-module-one-book.py'
engraver = {'__file__': str(source)}
exec(compile(source.read_text().split("pages=ns['DATA']['pages'];lessons=[]")[0], str(source), 'exec'), engraver)

# Title, English title, key, meter, primary-pulse tempo and original scale-degree motif.
CATALOG = """
Primer canto|First song|C|4/4|64|1232321
Por el sendero|Down the path|C|4/4|68|1234321
Tres pasos|Three steps|C|3/4|66|3212343
Pregunta en el patio|A courtyard question|C|2/4|68|1323212
La respuesta del río|The river answers|G|4/4|66|3234543
A media voz|Softly sung|F|3/4|68|1235321
Una hoja al viento|A leaf in the wind|C|4/4|68|1354323
La tarde se alarga|The lingering afternoon|G|3/4|66|3453231
Dos ventanas|Two windows|D|2/4|70|1324353
Balanceo|Swaying|F|6/8|54|1235432
Copla de la plaza|Courtyard song|C|6/8|56|3212354
Faroles|Lanterns|Am|4/4|66|1345321
Camino de regreso|Homeward bound|D|3/4|70|3543212
El aire entre las hojas|Air among the leaves|Eb|4/4|66|1234542
Pequeña serenata|Little serenade|Dm|3/4|68|1354342
Eco de tres|Echo in threes|G|2/4|62|3213542
La fuente|The fountain|C|4/4|64|1345432
Las campanas|Bells|F|6/8|56|5354321
Pasos de lluvia|Rain steps|D|4/4|66|1325342
Canto a contraluz|Song at dusk|Am|3/4|64|1532342
Ronda del balcón|Balcony round|C|2/4|70|3453123
Dos despedidas|Two farewells|G|4/4|68|5312324
La barca ligera|The little boat|Eb|6/8|58|1236543
Un hilo de luz|A thread of light|F|3/4|66|3421354
Seis gotas|Six raindrops|C|2/4|58|1235654
Puentes de aire|Bridges of air|D|4/4|62|5321345
Regreso al signo|Back to the sign|G|3/4|68|3125432
La voz que espera|The waiting voice|Dm|4/4|66|1432543
Coda junto al mar|Coda by the sea|F|6/8|58|2354321
Canto de viola|Viola song|C|3/4|66|3123542
Vuelta al comienzo|Back to the beginning|Eb|4/4|64|1534523
La voz del bajo|The bass sings|F|4/4|64|1352432
Dos orillas|Two shores|G|6/8|60|5312435
Segunda carta de la viola|The viola's second letter|D|2/4|64|3215432
Una puerta hacia Sol|A doorway to G|C|4/4|64|1325432
Respuesta grave|Low-voiced answer|C|3/4|68|3214532
Tras el silencio|After the silence|Am|4/4|66|5321432
De Sol a Re|From G to D|G|3/4|64|1236532
Filigrana|Filigree|F|2/4|56|1356532
Última canción|The final song|C|4/4|60|1536421
""".strip().splitlines()

SCALES = {'E':('E F# G# A B C# D#',4),'Bm':('B C# D E F# G A',2),'A':('A B C# D E F# G#',3),'C':('C D E F G A B',0),'G':('G A B C D E F#',1),'D':('D E F# G A B C#',2),
          'F':('F G A Bb C D E',-1),'Eb':('Eb F G Ab Bb C D',-3),
          'Am':('A B C D E F G',0),'Dm':('D E F G A Bb C',-1)}
KEY_NAMES = {'E':'mi mayor','Bm':'si menor','A':'la mayor','C':'do mayor','G':'sol mayor','F':'fa mayor','D':'re mayor','Eb':'mi bemol mayor','Am':'la menor','Dm':'re menor'}
EN_KEYS = {'E':'E major','Bm':'B minor','A':'A major','C':'C major','G':'G major','F':'F major','D':'D major','Eb':'E-flat major','Am':'A minor','Dm':'D minor'}
MODULATIONS = {35:'G',38:'D'}
ALTERNATE = {22,33,39,40}
REPEAT = {21,28,37}
DS_CODA = {29,36}
DS_FINE = {27}
DC_FINE = {31}
TACET = {28,37}
F_CLEF = {32,36}
C_CLEF = {30,34}
DYNAMIC_GAIN = {'p':.085,'mp':.12,'mf':.16,'f':.21}

def logic_lesson():
    # Transcribed from the supplied “Leccion 1 (C)” score in treble clef.
    measures=(
        'C4/1', 'D4/1', 'E4/1', 'D4/2 D4/2',
        'F4/1', 'E4/1', 'D4/2 D4/2', 'C4/2. rest/4',
        'G4/2 E4/2', 'A4/2 F4/2', 'F4/2 D4/2', 'G4/2 E4/4 rest/4',
        'F4/4 D4/4 E4/4 F4/4', 'G4/4 A4/4 G4/2', 'F4/4 F4/4 D4/4 rest/4', 'C4/1',
    )
    return transcribe(measures)

def second_logic_lesson():
    return transcribe((
        'C4/2 E4/2', 'D4/2 F4/2', 'E4/2 G4/2', 'F4/2 rest/4 A4/4',
        'D4/2 F4/2', 'E4/2 G4/2', 'D4/4 rest/4 E4/2', 'C4/2 rest/4 D4/4',
        'F4/2 A4/2', 'G4/2 E4/2', 'F4/2 F4/2', 'E4/2. G4/4',
        'F4/2 A4/2', 'G4/2 A4/2', 'G4/2 G4/2', 'C5/1',
    ))

def third_logic_lesson():
    return transcribe((
        'C4/4 D4/4 C4/4 D4/4', 'E4/2 C4/4 rest/4', 'D4/4 E4/4 D4/4 E4/4', 'F4/2. rest/4',
        'E4/4 F4/4 E4/4 F4/4', 'G4/2 E4/4 rest/4', 'F4/4 G4/4 F4/4 G4/4', 'A4/2. rest/4',
        'G4/4 A4/4 G4/4 A4/4', 'C5/2 A4/2', 'G4/4 A4/4 G4/4 A4/4', 'G4/1',
        'A4/4 B4/4 C5/4 A4/4', 'D5/2 C5/2', 'B4/4 C5/4 B4/4 D5/4', 'C5/1',
    ))

def fourth_logic_lesson():
    return transcribe((
        'G4/4 E4/4 G4/4 A4/4', 'G4/4 C4/4 E4/4 rest/4',
        'F4/4 E4/4 D4/8 E4/8 F4/8 G4/8', 'E4/4 D4/4 C4/2',
        'A4/4 G4/4 F4/8 E4/8 F4/8 A4/8', 'G4/4 F4/4 E4/8 D4/8 E4/8 G4/8',
        'F4/4 E4/4 D4/4 G4/4', 'B3/4 D4/4 C4/2',
        'G4/4 rest/4 C4/4 rest/4', 'D4/4 rest/4 G4/4 rest/4',
        'D4/4 rest/4 G4/4 rest/4', 'E4/4 rest/4 C4/4 rest/4',
        'A4/4 A4/8 B4/8 C5/8 B4/8 C5/8 A4/8', 'G4/4 G4/8 F4/8 E4/4 rest/4',
        'F4/4 D4/4 G4/4 A4/4', 'G4/4 B4/4 C5/2',
    ))

def fifth_logic_lesson():
    return transcribe((
        'D4/4 G4/4 D4/4 B4/4', 'A4/4 G4/4 F#4/4 rest/4',
        'D4/8 E4/8 F#4/8 G4/8 A4/8 G4/8 F#4/8 E4/8', 'D4/4 F#4/4 G4/4 rest/4',
        'E4/4 C4/4 C4/8 D4/8 E4/8 G4/8', 'F#4/4 D4/4 B3/4 rest/4',
        'A3/8 B3/8 C4/4 rest/4 D4/8 E4/8', 'F#4/4 D4/4 A4/4 rest/4',
        'D4/4 B4/4 G4/4 D4/4', 'C5/8 B4/8 A4/8 G4/8 F#4/4 rest/4',
        'A4/4 F#4/8 D4/8 E4/8 F#4/8 G4/8 A4/8', 'B4/8 C5/8 B4/8 A4/8 G4/4 rest/4',
        'E4/8 E4/8 A4/8 A4/8 D4/8 D4/8 G4/4', 'B4/8 G4/8 D4/8 G4/8 D4/8 D4/8 G4/4',
        'C4/8 D4/8 D4/8 E4/8 F#4/8 G4/8 A4/8 B4/8', 'C5/4 D5/4 G4/4 rest/4',
    ))

def d_major_reading():
    return transcribe((
        'A4/8 B4/8 A4/4 F#4/8 G4/8 A4/4',
        'E4/16 F#4/16 E4/16 F#4/16 G4/8 A4/8 F#4/8 E4/8 D4/4',
        'G4/8. A4/16 G4/4 F#4/8. G4/16 F#4/4',
        'E4/8 E4/16 F#4/16 E4/8 D4/8 C#4/8 B3/8 A3/4',
        'D4/8 A3/16 D4/16 F#4/8 D4/8 A4/8 B4/8 A4/4',
        'G4/16 F#4/16 E4/16 F#4/16 G4/8 A4/8 F#4/8 E4/8 D4/4',
        'B3/8 B3/8 D4/4 A3/8 A3/8 D4/4',
        'E4/4 E4/8 D4/8 F#4/8 D4/8 D4/4',
        'G4/8. A4/16 G4/8 F#4/8 E4/8 F#4/8 G4/4',
        'F#4/8. G4/16 F#4/8 E4/8 D4/8 E4/8 F#4/4',
        'E4/4 rest/8 E4/8 A4/4 A4/4', 'D4/4 E4/4 D4/4 rest/4',
        'F#4/4 F#4/8 G4/8 F#4/8 D4/16 E4/16 F#4/8 G4/8',
        'A4/8. B4/16 A4/8 G4/8 F#4/4 rest/4',
        'E4/4 E4/8 F#4/8 G4/4 A4/4', 'B4/4 C#5/4 D5/4 rest/4',
    ))

def e_flat_major_reading():
    return transcribe((
        'G4/4 rest/8 Bb4/8 Eb4/4 rest/8 F4/8',
        'G4/8. Ab4/16 Bb4/8 Ab4/8 G4/4 rest/4',
        'F4/4 rest/8 G4/8 Ab4/8. Bb4/16 Ab4/8 G4/8',
        'F4/8 Eb4/8 D4/8 C4/8 Bb3/4 rest/4',
        'Eb4/4 Eb4/16 F4/16 G4/16 Ab4/16 Bb4/8 Ab4/8 G4/8 F4/8',
        'Eb4/8 G4/8 Bb4/8 C5/8 Bb4/4 rest/4',
        'Ab4/8 Ab4/16 G4/16 F4/8 Bb4/8 G4/8 F4/8 Eb4/4',
        'F4/8 F4/16 G4/16 Ab4/8 F4/8 Bb4/8 C5/8 Bb4/4',
        'Eb4/16 Bb3/16 C4/16 D4/16 Eb4/16 F4/16 G4/16 Ab4/16 Bb4/8 Ab4/8 G4/4',
        'F4/8 F4/16 G4/16 Ab4/8 Bb4/8 G4/16 F4/16 Eb4/16 F4/16 Eb4/4',
        'C4/8 C4/8 F4/4 Bb3/8 Bb3/8 Eb4/4',
        'C4/4 Ab4/8 G4/8 F4/8 G4/8 Eb4/4',
        'Eb4/8 Eb4/8 Bb4/8 Bb4/8 Eb4/8 Eb4/8 Bb4/4',
        'Eb4/8 Eb4/8 Bb4/8 C5/8 Bb4/8 Ab4/8 G4/4',
        'F4/4 Ab4/16 G4/16 F4/16 Eb4/16 D4/8 Eb4/8 F4/8 G4/8',
        'Ab4/8 Bb4/8 C5/8 D5/8 Eb5/4 Eb4/4',
    ))

def harmonic_a_minor_reading():
    return transcribe((
        'A4/1', 'G#4/2 E4/2', 'A4/4. B4/8 C5/4 B4/8 A4/8', 'G#4/2 rest/2',
        'D5/2 B4/2', 'C5/2 A4/2', 'B4/2 E4/2', 'A4/2. rest/4',
        'D5/4 B4/4 G#4/4 E4/4', 'E5/4 C5/4 A4/4 rest/4',
        'G#4/4 D4/8 E4/8 F4/4 rest/4', 'E4/2. rest/4',
        'D4/4 B3/4 G#3/4 rest/4', 'E4/4 C4/4 A3/4 B3/8 C4/8',
        'D4/8 E4/8 F4/8 G#4/8 B4/4 C5/4', 'A4/2. rest/4',
    ))

def f_major_reading():
    return transcribe((
        'rest/2 rest/4 E4/8 F4/8', 'G4/4 C4/4 A4/4 rest/4',
        'D4/8. E4/16 F4/8 G4/8 E4/4 rest/8 C4/8',
        'A4/8. G4/16 F4/8 E4/8 D4/4 rest/4',
        'Bb4/4 G4/4 C5/4 rest/4', 'E4/8. F4/16 G4/8 C4/8 A4/2',
        'Bb4/8. G4/16 A4/8 Bb4/8 C5/4 rest/4', 'A4/4 rest/4 G4/4 C5/4',
        'E4/4 D4/4 C4/4 rest/4',
        'F4/8. C4/16 F4/8. C4/16 F4/16 G4/16 A4/16 Bb4/16 A4/4',
        'G4/8. F4/16 G4/8 A4/8 F4/4 rest/4',
        'D4/4 Bb4/8 A4/8 G4/8 F4/8 E4/8 D4/8',
        'C4/8 C4/8 D4/8 E4/8 G4/4 rest/4',
        'F4/8. C4/16 F4/8. C4/16 F4/16 G4/16 A4/16 Bb4/16 A4/8 G4/8',
        'F4/4 D4/4 D4/4 rest/4', 'Bb4/4 A4/8 G4/8 F4/8 E4/8 D4/8 C4/8',
        'D4/8 E4/8 F4/8 G4/8 F4/2',
    ))

def c_major_triple_meter_reading():
    return transcribe((
        'G4/4 rest/4 E4/4', 'C5/2 E4/4', 'F4/2 B4/4', 'D5/2 rest/4',
        'B4/2 G4/4', 'F4/2 A4/4', 'E5/4 rest/4 D5/4', 'C5/2 rest/4',
        'A4/4 A4/8 B4/8 C5/4', 'G4/4 G4/8 B4/8 C5/4',
        'F4/4 F4/8 G4/8 A4/4', 'G4/2 rest/4',
        'A4/4 A4/8 B4/8 C5/8 D5/8', 'C5/4 G4/4 E4/4',
        'F4/4 E4/4 D4/4', 'C4/2.',
    ))

def e_flat_to_a_flat_reading():
    # A trailing t marks each eighth note belonging to a triplet.
    return transcribe((
        'rest/4 rest/8 Bb3/8',
        'Eb4/8. Eb4/16 F4/8t Eb4/8t F4/8t',
        'G4/4 Bb4/4', 'Ab4/8t Bb4/8t Ab4/8t G4/8 F4/8',
        'Eb4/4 rest/8 Bb3/8',
        'Eb4/8. Eb4/16 F4/8t Eb4/8t F4/8t',
        'G4/4 Eb4/4', 'C4/4 C4/4', 'D4/4 rest/4',
        'Bb4/8t Ab4/8t G4/8t F4/4', 'Ab4/8t G4/8t F4/8t Eb4/4',
        'G4/8t F4/8t Eb4/8t D4/16 C4/16 D4/8',
        'Eb4/4 Bb3/4', 'Bb4/8t Ab4/8t G4/8t F4/4',
        'Ab4/8t G4/8t F4/8t Eb4/4', 'F4/8t G4/8t Ab4/8t G4/8. F4/16',
        'Eb4/4 rest/4', 'Ab4/4 Ab4/8. Eb4/16',
        'Ab4/8t Bb4/8t C5/8t Db5/8 C5/8',
        'Bb4/8 C5/8 Db5/8 Eb5/8', 'C5/4 rest/4',
        'Db5/8 C5/8 Bb4/4', 'C5/8 Bb4/8 Ab4/4',
        'G4/8. Ab4/16 Bb4/8. G4/16', 'F4/8. G4/16 Eb4/4',
        'Ab4/4 Ab4/8. Eb4/16', 'Ab4/8t Bb4/8t C5/8t Db5/8 C5/8',
        'Bb4/8 C5/8 Db5/8 Eb5/8', 'C5/4 rest/4', 'F4/8 F4/8 Bb4/4',
        'Eb4/8. Eb4/16 Ab4/4', 'Bb4/8t Ab4/8t G4/8t F4/8t G4/8t Bb4/8t',
        'Ab4/4 rest/4',
    ))

def b_minor_to_g_major_reading():
    bars=transcribe((
        'B3/4 D4/4 F#4/4 B3/4', 'A#3/4 C#4/4 E4/4 rest/4',
        'F#4/4 D4/4 B3/4 G4/4', 'C#4/2 rest/4 D4/8 E4/8',
        'F#4/4 G4/4 E4/4 G4/4', 'F#4/4 D4/4 B3/2',
        'C#4/2 A#3/4 rest/4', 'B3/2 rest/8 G3/8 B3/8 D4/8',
        'G4/4 G4/8 A4/8 B4/8 C5/8 B4/8 A4/8',
        'G4/4 F#4/8 E4/8 D4/4 rest/8 E4/8',
        'D4/4 D4/8 F#4/8 A4/4 F#4/8 D4/8',
        'G4/8. F#4/16 G4/8 A4/8 B4/2',
        'C5/8 E4/8 E4/4 C5/8. D5/16 C5/4',
        'B4/8 D4/8 D4/4 B4/8. C5/16 B4/4',
        'A4/8. G4/16 F#4/8 G4/8 A4/8 G4/8 F#4/8 E4/8',
        'D4/4 D5/4 C5/8 B4/8 A4/8 B4/8',
        'G4/8 D4/8 G4/8 B4/8 C5/8 B4/8 A4/8 B4/8',
        'G4/8 D4/8 F#4/8 A4/8 G4/4 rest/4',
        'E4/8. E4/16 C5/8 E4/8 D4/4 B4/4',
        'C5/16 B4/16 A4/16 G4/16 F#4/16 G4/16 A4/16 B4/16 G4/8 D4/8 G4/4',
        'rest/1',
    ))
    bars[-1][0]['measureRest']=True
    return bars

def a_minor_to_f_major_reading():
    return transcribe((
        'rest/2 rest/8 A4/8 E4/8 A4/8', 'C5/4 B4/4 A4/4 F4/4',
        'E4/4 rest/4 rest/8 D4/8 rest/8 C4/8', 'rest/8 D4/8 rest/8 F4/8 E4/4 B4/4',
        'A4/4 rest/4 rest/8 E4/8 F4/8 G4/8', 'G4/8 F4/8 F4/8 E4/8 F4/8 D4/8 E4/8 F4/8',
        'F4/8 E4/8 E4/8 D4/8 E4/4 rest/8 D4/16 C4/16', 'D4/8 F4/8 E4/8 D4/8 E4/4 B4/4',
        'rest/8 C5/8 B4/8 A4/8 A4/4 rest/4', 'G4/4 C5/8 G4/16 C5/16 D5/8 E5/8 rest/8 D5/8',
        'C5/8 B4/8 A4/8 B4/8 G4/4 C5/4', 'A4/4 A4/8 B4/8 G4/4 G4/8 A4/8',
        'F4/8 E4/8 D4/8 E4/8 C4/4 rest/4', 'F4/4 F4/16 G4/16 A4/16 Bb4/16 A4/8 G4/8 F4/8 C4/8',
        'D4/4 E4/8 F4/8 C4/4 rest/4', 'G4/4 G4/16 A4/16 Bb4/16 C5/16 D5/8 Bb4/8 G4/8 F4/8',
        'E4/4 C4/4 F4/4 rest/4', 'D4/4 Bb4/4 Bb4/4 rest/4',
        'C4/4 A4/4 A4/4 rest/4', 'Bb4/8 A4/8 G4/8 F4/8 E4/4 C4/4',
        'G4/4 A4/4 F4/4 rest/4',
    ))

def d_major_six_four_reading():
    return transcribe((
        'D4/4 F#4/8 A4/8 G4/4 F#4/4 E4/8 F#4/8 G4/4',
        'F#4/4 D4/4 G4/4 F#4/8 E4/8 F#4/4 D4/4',
        'E4/4 rest/4 A4/4 rest/4 B4/4 A4/4',
        'F#4/4 G4/8 A4/8 A4/8 G4/8 G4/4 E4/4 F#4/8 G4/8',
        'F#4/4 A4/4 G4/8 F#4/8 E4/8 F#4/8 D4/4 E4/8 F#4/8',
        'D4/4 rest/8 D4/8 G4/8 D4/8 G4/8 B4/8 D5/4 C#5/4',
        'D5/4 A4/4 D5/4 C#5/8 B4/8 A4/4 A4/8 G4/8',
        'F#4/4 E4/4 D4/4 rest/4 G4/8t F#4/8t G4/8t A4/8 G4/8',
        'F#4/4 rest/4 E4/8t D4/8t E4/8t F#4/8 E4/8 D4/4 rest/4',
        'G4/4 G4/8 D4/8 G4/8 A4/8 B4/4 A4/4 B4/4',
        'G4/4 rest/4 E4/4 A4/4 F#4/4 A4/4',
        'G4/4 B4/4 G4/4 rest/4 D5/4 C#5/8 B4/8',
        'A4/4 rest/4 A4/4 B4/8 A4/8 G4/4 A4/8. B4/16',
        'A4/4 D5/4 A4/4 rest/4 C#5/4 rest/4',
        'D5/4 rest/4 A4/8 B4/8 D5/8t C#5/8t B4/8t A4/4 F#4/4',
        'D5/2. rest/4 rest/2',
    ))

def g_major_six_eight_reading():
    return transcribe((
        'G4/4 D4/8 G4/8 A4/8 B4/8', 'C5/8 B4/8 A4/8 G4/4.',
        'A4/8 D5/8 A4/8 F#4/8 G4/8 A4/8', 'G4/4. G4/4.', 'A4/4 A4/8 C5/4.',
        'B4/4 B4/8 D5/4.', 'C5/8 C5/16t B4/16t A4/16t rest/8 G4/8 F#4/8 A4/8',
        'G4/8 D4/8 B4/8 G4/4.', 'C5/8 C5/16 B4/16 C5/16 D5/16 C5/4.',
        'B4/8 B4/16 A4/16 B4/16 C5/16 B4/4.',
        'A4/8 E5/8 D5/8 A4/8 E5/8 D5/8', 'G4/4 F#4/8 G4/4.',
        'C5/8 C5/16 B4/16 C5/16 D5/16 C5/8 B4/8 A4/8',
        'G4/8 F#4/16 G4/16 A4/16 B4/16 G4/4.',
        'A4/16 B4/16 C5/16 D5/16 E5/16 F#5/16 G5/8 F#5/8 E5/8',
        'D5/8 G5/8 F#5/8 G5/4.', 'E5/4. D5/4.', 'C5/4. B4/4.',
        'C5/4. B4/4.', 'A4/4. G4/4.', 'E4/4. C5/4.',
        'B4/4. G4/4.', 'A4/8 C5/8 A4/8 F#4/8 D4/8 F#4/8', 'G4/4 B4/8 G4/4.',
    ))

def syncopated_c_major_reading():
    bars=transcribe((
        'E4/4 G4/8. C4/16 rest/16 D4/8 E4/16 E4/8 G4/8',
        'F4/4 A4/4 D4/4 rest/4',
        'G4/4 B4/8. A4/16 rest/16 G4/8 F4/16 F4/8 E4/8',
        'D4/4 E4/4 C4/4 rest/4',
        'A4/4 F4/8. F4/16 rest/16 A4/8 C5/16 C5/4',
        'G4/4 E4/8. E4/16 rest/16 G4/8 C5/16 C5/4',
        'D5/4 B4/8. G4/16 rest/16 A4/8 B4/16 B4/8 D5/8',
        'C5/8 B4/8 C5/8. D5/16 rest/16 E5/8 C5/16 rest/4',
        'A4/4 F4/8. D4/16 rest/16 E4/8 F4/16 rest/4',
        'G4/4 E4/8. C4/16 rest/16 D4/8 E4/16 rest/4',
        'D4/8 D4/8 A4/8. D4/16 rest/16 D4/8 A4/16 A4/4',
        'G4/8 G4/8 A4/8. B4/16 rest/16 G4/16 G4/8 F4/8 G4/8',
        'A4/4 F4/8. D4/16 rest/16 E4/8 F4/16 rest/4',
        'G4/4 E4/8. C4/16 rest/16 D4/8 E4/16 rest/4',
        'D4/8 D4/8 F4/4 B4/4 G4/4', 'C5/4 G4/8. C5/16 rest/2',
    ))
    for bar,note in [(0,6),(2,6),(4,6),(5,6),(6,6),(10,7),(11,6)]:
        assert bars[bar][note]['pitch']==bars[bar][note-1]['pitch']
        bars[bar][note]['tiedFromPrevious']=True
    return bars

def introductory_c_major_reading():
    return transcribe((
        'C4/4 E4/4 D4/4 F4/4', 'E4/4 G4/4 F4/2',
        'D4/4 F4/4 E4/4 G4/4', 'F4/4 A4/4 G4/4 rest/4',
        'F4/4 A4/4 G4/4 B4/4', 'A4/4 C5/4 B4/4 rest/4',
        'A4/4 C5/4 B4/4 D5/4', 'C5/4 E5/4 C5/4 rest/4',
        'E5/4 C5/4 D5/4 B4/4', 'C5/4 A4/4 B4/4 rest/4',
        'D5/4 B4/4 C5/4 A4/4', 'B4/4 G4/4 A4/4 rest/4',
        'C5/4 A4/4 B4/4 G4/4', 'A4/4 F4/4 G4/4 rest/4',
        'A4/4 F4/4 G4/4 E4/4', 'F4/4 D4/4 E4/4 rest/4',
        'F4/4 D4/4 E4/4 C4/4', 'D4/4 E4/4 C4/2',
    ))

def e_major_to_a_major_reading():
    return transcribe((
        'E4/8t F#4/8t G#4/8t A4/8t G#4/8t F#4/8t E4/4 B3/4',
        'C#4/8t D#4/8t E4/8t F#4/8t G#4/8t A4/8t F#4/4 rest/4',
        'F#4/8t G#4/8t A4/8t B4/8t A4/8t G#4/8t F#4/4 D#4/4',
        'E4/8t F#4/8t G#4/8t A4/8t G#4/8t F#4/8t E4/4 rest/4',
        'G#4/8t E4/8t G#4/8t B4/8t A4/8t B4/8t E5/4 rest/4',
        'C#5/8t A4/8t C#5/8t E5/8t D#5/8t C#5/8t B4/4 rest/4',
        'A4/8t B4/8t A4/8t A4/4 G#4/8t A4/8t G#4/8t A4/4',
        'F#4/8t G#4/8t A4/8t G#4/8t F#4/8t E4/8t E4/4 rest/4',
        'A4/8. E4/16 A4/8. B4/16 C#5/4 A4/4',
        'B4/8t C#5/8t D5/8t C#5/8 B4/8 A4/4 rest/4',
        'F#4/8. B4/16 B4/4 E4/8. A4/16 A4/4',
        'B4/8t A4/8t G#4/8t F#4/8t E4/8t F#4/8t A4/4 rest/4',
        'A4/8 E4/8 A4/8 B4/8 C#5/4 A4/4',
        'D5/8t E5/8t D5/8t C#5/8 B4/8 A4/4 rest/4',
        'F#4/8 C#5/8 B4/4 E4/8. B4/16 A4/4',
        'E4/8 F#4/8 G#4/8 B4/8 A4/4 rest/4',
        'F#4/8 C#5/8 B4/4 E4/8. B4/16 A4/4',
        'E4/8 F#4/8 G#4/8 B4/8 A4/4 rest/4',
        'A4/4 rest/4 C#5/4 rest/4', 'F#4/4 rest/4 D5/4 rest/4',
        'G#4/4 rest/4 A4/4 rest/4',
    ))

def a_major_reading():
    return transcribe((
        'E4/4 A4/8 E4/8 A4/4', 'F#4/4 B4/8 F#4/8 B4/4',
        'G#4/4 E4/4 A4/4', 'A4/2 rest/4',
        'D5/8. C#5/16 B4/8 A4/8 G#4/8 F#4/8', 'E4/4 rest/4 rest/4',
        'E4/4 G#4/4 B4/4', 'A4/4 rest/4 rest/4',
        'F#4/8. D4/16 E4/8 F#4/8 G#4/8 A4/8',
        'E4/8. C#4/16 D4/8 E4/8 F#4/8 G#4/8',
        'F#4/8. E4/16 D4/8 C#4/8 B3/8 E4/8', 'C#4/4 rest/4 rest/4',
        'F#4/8. D4/16 E4/8 F#4/8 G#4/8 A4/8',
        'C#5/8. A4/16 E4/8 A4/8 C#5/8 A4/8',
        'D5/8. C#5/16 B4/8 A4/8 G#4/8 B4/8', 'A4/2 rest/4',
        'E5/4 C#5/4 A4/4', 'F#4/4 rest/4 rest/4',
        'G#4/4 E4/4 D5/4', 'C#5/2 rest/4',
        'F#4/4 D4/4 B4/4', 'A4/4 E4/4 C#4/4',
        'A4/8 G#4/8 F#4/8 E4/8 F#4/8 A4/8', 'A4/2 rest/4',
    ))

def transcribe(measures):
    bars=[]
    for measure in measures:
        bar=[]
        for token in measure.split():
            name,value=token.split('/')
            triplet=value.endswith('t')
            value=value.removesuffix('t')
            event={'pitch':'C4' if name=='rest' else name,'dur':int(value.rstrip('.'))}
            if triplet:event['tuplet']=[3,2]
            if name=='rest':event['rest']=True
            if value.endswith('.'):event['dot']=True
            bar.append(event)
        bars.append(bar)
    for measure in range(2, len(bars), 2):
        bars[measure-1][-1].update(breath=True, breathAtBarEnd=True)
    return bars

def ritardando(number):
    if number < 20:
        return None
    if number % 3 == 0:
        return 20, 22
    return 22, 24

def pitch(key, degree, clef):
    names = SCALES[key][0].split()
    base = 3 if clef=='F' or key=='Am' else 4
    if clef=='C' and key=='D': base=4
    index = degree-1
    octave = base + ('CDEFGAB'.index(names[0][0])+index)//7
    return names[index%7]+str(octave)

# Cells are a single quarter pulse (or a dotted quarter in compound time).
# Multiplets retain their written values and explicit ratio.
def cell(code):
    groups = {'t':(3,8,2),'quintuplet':(5,16,4),'s':(6,16,4),'septuplet':(7,16,4)}
    if code in groups:
        count,value,normal=groups[code]
        return [dict(dur=value,tuplet=[count,normal]) for _ in range(count)]
    values={'q':[4],'e':[8,8],'l':[8,16,16],'r':[16,16,8],'v':[16,8,16],
            'f':[8,16,32,32],'d':['8.',16],'c':['4.'],'w':[4,8],'j':[8,4],
            'k':[8,8,8],'b':[8,16,16,8]}
    return [dict(dur=int(str(v).rstrip('.')),**({'dot':True} if '.' in str(v) else {})) for v in values[code]]

def rhythm(number,bar,meter):
    pulses=int(meter[0])
    position=bar%4
    # Return to the opening rhythm during the reprise, with a varied cadence.
    phrase=[0,2,0,3,1,0][bar//4]
    selector=(number+position+phrase)%4
    if position==3 and (bar//4 in (1,5) or selector==0):
        return [{'dur':{'4/4':1,'3/4':2,'2/4':2,'6/8':2}[meter],
                 **({'dot':True} if meter in ('3/4','6/8') else {})}]
    if meter=='6/8':
        patterns=[('w','k'),('k','c'),('c','j'),('j','w')]
        a,b=patterns[selector]
        if number>=18 and bar%5==2:b='b'
        return cell(a)+cell(b)
    if meter=='4/4' and selector in (0,2) and position!=2:
        return [{'dur':2}]+cell('e' if selector==2 else 'q')+cell('q')
    if meter=='3/4' and selector==0:return [{'dur':2},{'dur':4}]
    if number>=7 and bar%6==2 and not (number>=25 and bar%8==2):
        return [{'dur':4,'dot':True},{'dur':8}]+[{'dur':4} for _ in range(pulses-2)]
    codes=[('q','e','q','q'),('e','q','e','q'),('q','q','e','e'),('e','e','q','q')][selector][:pulses]
    codes=list(codes)
    if number>=10 and position==1 and number%3==0:codes[0]='d'
    if number>=16 and bar%6==4:codes[-1]='t'
    if number>=18 and bar%3==1:codes[0]=['l','r','v'][bar//3%3]
    if number>=25 and bar%8==2:
        codes[0]=('s','quintuplet','septuplet')[(number-25+bar//8)%3]
    if number>=39 and bar in (5,18):codes[-1]='f'
    return [e for code in codes for e in cell(code)]

def compose(number,key,meter,clef,motif):
    bars=[]
    for b in range(24):
        local=MODULATIONS.get(number,key) if b>=12 else key
        bar=rhythm(number,b,meter)
        section=[0,1,0,2,1,0][b//4]
        rest=(b in (5,13,21) or (number>=4 and b in (2,10,18)))
        # Recurring opening, answering phrase, contrasting middle and final return.
        pos=b%4
        degrees=[motif[(pos*2+j+section)%len(motif)] for j in range(len(bar))]
        if section==1:degrees=[min(6,d+1) for d in degrees]
        if section==2:degrees=[max(1,7-d) for d in degrees]
        # Shape fast ornaments as singable turns around a target note.
        for j,event in enumerate(bar):
            ratio=event.get('tuplet')
            if ratio and (j==0 or bar[j-1].get('tuplet')!=ratio):
                anchor=max(2,min(4,degrees[j]))
                turn={3:[0,1,0],5:[0,1,2,1,0],6:[0,1,2,1,0,-1],7:[0,1,2,1,0,-1,0]}[ratio[0]]
                degrees[j:j+len(turn)]=[anchor+step for step in turn]
            elif event['dur']==32 and j:
                degrees[j]=max(1,min(7,degrees[j-1]+(1 if j==1 or bar[j-1]['dur']!=32 else -1)))
        if b==0:degrees[0]=1
        if b%4==3:degrees[-1]=[5,1,5,3,5,1][b//4]
        if number<=4:
            for j,d in enumerate(degrees):
                prev=degrees[j-1] if j else (bars[-1][-1]['degree'] if bars else 1)
                degrees[j]=max(prev-2,min(prev+2,d))
        if number in DS_FINE|DC_FINE and b==15:degrees[-1]=1
        if b==22:degrees[-1]=2
        if b==23:degrees=[1]*len(bar)
        for j,(e,d) in enumerate(zip(bar,degrees)):
            e.update(pitch=pitch(local,d,clef),degree=d)
        if rest and len(bar)>1 and not bar[0].get('tuplet'):bar[0]['rest']=True
        if number>=12 and b%8==2:
            for e in bar[1:3]:e['mark']='staccato'
        if number>=9 and b in (0,8,16):bar[0]['dynamic']={0:'mp',8:'p',16:'mf'}[b]
        bars.append(bar)
    if number in MODULATIONS:
        # Old tonic triad becomes IV, then V7–I explicitly establishes the new tonic.
        root={'C':['C4','E4','G4'],'G':['G4','B4','D5']}[key]
        dominant={'G':['D4','F#4','A4','C5'],'D':['A4','C#5','E5','G4']}[MODULATIONS[number]]
        for b,notes in [(11,root),(12,dominant),(13,[pitch(MODULATIONS[number],1,clef)])]:
            bars[b]=[{'pitch':notes[j%len(notes)],'dur':4} for j in range(int(meter[0]))]
    # Sustain across a beat or bar without a second attack: the next printed head
    # still needs its own highlight while the original sound continues.
    if number in (13,19,23,29,34,40):
        first,second=bars[8][-1],bars[9][0]
        second.update(pitch=first['pitch'],degree=first['degree'],tiedFromPrevious=True)
    if number>=14:
        start,end=next(e for e in bars[8] if not e.get('rest')),bars[11][-1]
        start['dynamic']='p'
        end['dynamic']=('mp','mf','f')[(number-14)%3]
    # Keep the agreed early phrasing where the written values still allow it.
    phrase_ends={
        1:(2,8,10,14,16,18,20,23),
        2:(3,8,11,16,19,23),
    }.get(number,range(2,24,2))
    for measure in phrase_ends:
        for b in (measure-1,measure-2):
            last,following=bars[b][-1],bars[b+1][0]
            if (b<0 or last.get('breath') or (b>0 and bars[b-1][-1].get('breath'))
                    or last.get('rest') or last.get('tuplet') or last['dur'] not in (2,4)
                    or following.get('rest') or following.get('tiedFromPrevious')):
                continue
            last['breath']=True
            break
    return bars

def performance_order(n,bar_count):
    if n in ALTERNATE:return list(range(8))+list(range(7))+list(range(8,24))
    if n in REPEAT:return list(range(8))+list(range(24))
    if n in DS_CODA:return list(range(20))+list(range(4,12))+list(range(20,24))
    if n in DS_FINE:return list(range(24))+list(range(4,16))
    if n in DC_FINE:return list(range(24))+list(range(16))
    return list(range(bar_count))

def make_rows(number,key,meter,clef,bars):
    rows=[]
    starts=[0,5,12,19,26] if number==-11 else list(range(0,len(bars),4))
    if number==-16:starts=[0,5,10,14,21]
    if number==-15:starts=[0,3,6,9,13]
    if number==-13:starts=[0,4,8,12,16]
    if number==-12:starts=[0,5,10,14,18]
    for start,stop in zip(starts,starts[1:]+[len(bars)]):
        chunk=bars[start:stop];flat=sum(chunk,[])
        row={'bars':chunk,'key':SCALES[MODULATIONS.get(number,key) if start>=12 else key][1],
             'clef':clef,'meter':meter,'space':8,'topOffset':68,'startBarNumber':start+1,
             'barStyles':{},'beams':[],'tupletGroups':[],'nav':[],'slurNearHeads':True}
        if number==-16:row['startBarNumber']=112+start
        if number==-15:row['startBarNumber']=95+start
        if number==-14 and start>=8:row['key']=SCALES['A'][1]
        if number==-13:
            if start==12:
                row['keyChanges']={'1':-1}
                row['signatureBeforeBarline']=True
            if start>=16:row['key']=-1
        if number==-12:
            if start==5:
                row['keyChanges']={'3':1}
                row['signatureBeforeBarline']=True
            if start>=10:row['key']=1
        if number==-11:
            row['startBarNumber']=59+start
            if start>=19:row['key']=-4
            if start==12:
                row['keyChanges']={'5':-4}
                row['signatureBeforeBarline']=True
        i=0
        while i<len(flat):
            if flat[i].get('tuplet'):
                ratio=flat[i]['tuplet'];indices=list(range(i,i+ratio[0]))
                row['tupletGroups'].append({'indices':indices,'ratio':ratio});row['beams'].append(indices);i+=ratio[0]
            else:i+=1
        row['ties']=[[i-1,i] for i,e in enumerate(flat) if e.get('tiedFromPrevious')]
        group_row(row)
        if start:del row['meter']
        if start+len(chunk)==len(bars):row['barStyles'][str(len(chunk)-1)]='final'
        if number in MODULATIONS and start==8:row['barStyles']['3']='double'
        if number in ALTERNATE|REPEAT and start==0:row['repeatStart']=True
        if number in ALTERNATE|REPEAT and start==4:row['barStyles']['3']='repeat'
        if number in ALTERNATE and start in (4,8):
            idx=3 if start==4 else 0
            row['endings']=[{'from':idx,'to':idx,'number':'1' if start==4 else '2'}]
        def nav(bar,where,**mark):
            if start<=bar<start+4:row['nav'].append(dict(bar=bar-start,where=where,**mark))
        if number in DS_CODA|DS_FINE:nav(4,'start',symbol='segno')
        if number in DS_CODA:
            nav(11,'end',text='A Coda',symbol='coda');nav(19,'end',text='D.S. al Coda');nav(20,'start',symbol='coda')
        if number in DS_FINE|DC_FINE:
            nav(15,'end',text='Fine');nav(23,'end',text='D.S. al Fine' if number in DS_FINE else 'D.C. al Fine')
        if number in TACET:nav(0,'start',text='Tacet 1ª vez · 1–4')
        if number>=10 and start in (4,16):
            first=next(i for i,e in enumerate(flat) if not e.get('rest'))
            row['slurs']=[[first,first+1]] if not flat[first+1].get('rest') else []
        if number>=14 and start==8:
            first=next(i for i,e in enumerate(flat) if e.get('dynamic')=='p')
            row['hairpins']=[{'kind':'cresc','from':first,'to':len(flat)-1}]
        tempo=ritardando(number)
        if tempo and start<=tempo[0]<start+4:
            begin,end=tempo
            row['ritardando']={
                'from':sum(len(bar) for bar in bars[start:begin]),
                'toBar':end-start,
                **({'resume':sum(len(bar) for bar in bars[start:end])} if end<24 else {}),
            }
        rows.append(row)
    return rows

def timeline(number,bars,meter,bpm,frequencies):
    events=[];pulses=[];clock=0.;voices_seen=set();offsets=[];total=0
    for bar in bars:offsets.append(total);total+=len(bar)
    beats=2 if meter=='6/8' else int(meter[0]);unit=1.5 if meter=='6/8' else 1.
    tempo=ritardando(number)
    gain=.14
    crescendo_length=sum(duration(e) for bar in bars[8:12] for e in bar)-duration(bars[11][-1])
    crescendo_gain=DYNAMIC_GAIN[bars[11][-1]['dynamic']] if number>=14 else gain
    for b in performance_order(number,len(bars)):
        # Integrate the final ritardando one pulse at a time, including the click.
        grid=[0.]
        for beat in range(beats):
            stretch=1.
            if tempo and tempo[0]<=b<tempo[1]:
                begin,end=tempo
                stretch+=.35*((b-begin)*beats+beat)/((end-begin)*beats-1)
            seconds=60/bpm*stretch
            pulses.append(dict(start=clock+grid[-1],beat=beat+1,beatsPerBar=beats,beatSeconds=seconds,bar=b))
            grid.append(grid[-1]+seconds)
        def at(q):
            t=float(q)/unit;i=min(int(t),beats-1)
            return grid[i]+(t-i)*(grid[i+1]-grid[i])
        elapsed=Fraction(0)
        for j,e in enumerate(bars[b]):
            span=duration(e);dt=at(elapsed+span)-at(elapsed)
            if e.get('dynamic'):
                gain=DYNAMIC_GAIN[e['dynamic']]
            elif number>=14 and 8<=b<12:
                progress=(Fraction(str(beats*unit))*(b-8)+elapsed)/crescendo_length
                gain=DYNAMIC_GAIN['p']+float(progress)*(crescendo_gain-DYNAMIC_GAIN['p'])
            if not e.get('rest') and not(number in TACET and b<4 and b not in voices_seen):
                gate=.53 if e.get('mark')=='staccato' else .78 if e.get('breath') else .96
                onset=clock+at(elapsed)
                if e.get('tiedFromPrevious'):
                    previous=events[-1]
                    previous['continuations']=[dict(offset=onset-previous['start'],visualIndex=offsets[b]+j)]
                    previous['duration']=onset-previous['start']+dt*gate
                    previous['connected']=True
                else:
                    events.append(dict(pitch=e['pitch'],frequency=frequencies[e['pitch']],duration=dt*gate,
                                       gain=gain,visualIndex=offsets[b]+j,start=onset))
            elapsed+=span
        assert elapsed==beats*Fraction(str(unit))
        clock+=grid[-1];voices_seen.add(b)
    return dict(events=events,pulses=pulses,duration=clock,bpm=bpm,preserveTempo=True)

def guidance(n):
    if n==-15:return ('Cuenta seis negras por compás, agrupadas de tres en tres. La armadura indica fa sostenido y do sostenido.','Count six quarter notes per bar in two groups of three. The key signature gives you F sharp and C sharp.')
    if n==-19:return ('Canta una nota por pulso en las negras. Mantén las blancas durante dos pulsos y cuenta un pulso en cada silencio de negra.','Sing one note per beat for the quarter notes. Hold each half note for two beats and count one beat for each quarter rest.')
    if n==-17:return ('Mantén el pulso durante los silencios de semicorchea. Cuando dos notas estén ligadas, canta la primera y prolonga su sonido durante la segunda.','Keep the beat through the sixteenth rests. When two notes are tied, sing the first and sustain its sound through the second.')
    if n==-18:return ('Vuelve a cantar la lectura. Marca las cuatro negras del compás mientras sostienes las notas ligadas.','Sing the reading again. Mark all four quarter-note beats as you sustain the tied notes.')
    if n==-16:return ('Siente dos pulsos por compás. Cada pulso reúne tres corcheas. El fa sostenido de la armadura se aplica en todas las octavas.','Feel two beats per bar, each spanning three eighth notes. The F sharp in the key signature applies in every octave.')
    if n==-14:return ('En el compás 9, la melodía modula a la mayor. La armadura conserva fa, do y sol sostenidos. Desde ahí, canta re natural. Mantén las tres corcheas de cada tresillo dentro de un pulso.','In measure 9, the melody moves to A major. The key signature keeps F sharp, C sharp and G sharp. From there, sing D natural. Fit the three eighth notes of each triplet into one beat.')
    if n==-13:return ('La lectura comienza en la menor y pasa a do mayor. Ambas tonalidades comparten la armadura sin alteraciones. Al final del compás 13 aparece el si bemol de la nueva armadura. Desde el compás 14, lee en fa mayor.','The reading begins in A minor and moves to C major. Both keys share a key signature with no sharps or flats. The B flat at the end of bar 13 introduces F major, which starts in bar 14.')
    if n==-12:return ('En si menor, la armadura indica fa sostenido y do sostenido. En los compases 2 y 7, canta el la sostenido escrito junto a la nota. Desde el compás 9, en sol mayor, la armadura lleva solo fa sostenido.','In B minor, the key signature gives you F sharp and C sharp. In bars 2 and 7, sing the A sharp marked beside the note. From bar 9, the G major key signature has just F sharp.')
    if n==-11:return ('Cuenta dos pulsos por compás y reparte cada tresillo por igual dentro de un pulso. En el compás 76, la armadura añade re bemol a si bemol, mi bemol y la bemol.','Count two beats per bar and space each triplet evenly within one beat. At bar 76 the key signature adds D flat to B flat, E flat and A flat.')
    if n==-10:return ('Cuenta tres pulsos por compás. La armadura indica fa sostenido, do sostenido y sol sostenido en toda la lectura.','Count three beats per bar. The key signature makes every F, C and G sharp throughout the reading.')
    if n==-9:return ('Cuenta tres pulsos por compás. En el último compás, sostén el do durante los tres pulsos.','Count three beats per bar. Hold the final C for all three beats.')
    if n==-8:return ('El bemol de la armadura indica si bemol. Cuenta los tres primeros pulsos en silencio y entra en el cuarto con mi y fa.','The flat in the key signature indicates B flat. Count the first three beats silently and enter on beat four with E and F.')
    if n==-7:return ('La armadura de la menor está vacía. Canta sol sostenido donde veas el sostenido delante de la nota.','A minor has an empty key signature. Sing G sharp wherever the sharp appears before the note.')
    if n==-6:return ('La armadura indica si bemol, mi bemol y la bemol. Mantén el pulso al pasar de las corcheas a las semicorcheas.','The key signature indicates B flat, E flat and A flat. Keep the beat steady as you move from eighth notes to sixteenth notes.')
    if n==-5:return ('Lee fa sostenido y do sostenido en toda la melodía. Divide cada pulso en cuatro partes iguales para cantar las semicorcheas.','Read F sharp and C sharp throughout the melody. Divide each beat into four equal parts to sing the sixteenth notes.')
    if n==-4:return ('El sostenido de la armadura indica que cada fa se canta como fa sostenido. Mantén el pulso en los silencios y respira en las comas.','The sharp in the key signature means every F is sung as F sharp. Keep the beat through the rests and breathe at the commas.')
    if n==-3:return ('Canta dos corcheas por pulso. En los compases 9 a 12, alterna una negra cantada con un pulso en silencio. Respira en las comas.','Sing two eighth notes per beat. In bars 9 through 12, alternate a sung quarter note with one silent beat. Breathe at the commas.')
    if n==-2:return ('Respira cada dos compases. En los compases 2, 4, 6 y 8, toma aire durante el silencio de negra.','Breathe every two bars. In bars 2, 4, 6 and 8, breathe during the quarter rest.')
    if n==-1:return ('Sostén cada blanca durante dos pulsos. En los compases 4, 7 y 8, cuenta un pulso en silencio. Respira al final de cada grupo de dos compases.','Hold each half note for two beats. In bars 4, 7 and 8, count one silent beat. Breathe at the end of each two-bar phrase.')
    if n==0:return ('Canta en do mayor, respira cada dos compases y mantén el pulso. En los compases 8 y 12, aprovecha el silencio final para tomar aire.','Sing in C major, breathe every two bars and keep the beat. Use the rests at the ends of bars 8 and 12 to breathe.')
    if n in TACET:return ('Cuenta en silencio los compases 1 a 4 en la primera pasada. Entra en el 5. Al volver al comienzo, canta también los cuatro primeros.','Count measures 1–4 silently on the first pass. Enter in measure 5. Sing the opening four when you return.')
    if n in ALTERNATE:return ('Canta hasta la primera casilla y vuelve al principio. En la segunda pasada, salta del compás 7 al 9 y continúa hasta el final.','Sing through the first ending and return to the start. On the second pass, go from measure 7 to measure 9 and continue to the end.')
    if n in DS_CODA:return ('Al terminar el 20, vuelve al signo del 5. Esta vez, al terminar el 12, salta a la coda en el 21.','After measure 20, return to the sign at measure 5. This time, jump from the end of measure 12 to the coda at measure 21.')
    if n in DC_FINE|DS_FINE:
        target='al principio' if n in DC_FINE else 'al signo en el compás 5'
        return (f'Al llegar al final escrito, vuelve {target}. En esta pasada termina al llegar a Fine, en el compás 16.',f'At the written end, return to {"the beginning" if n in DC_FINE else "the sign at measure 5"}. Finish at Fine in measure 16 on this pass.')
    if n in REPEAT:return ('Al cerrar el compás 8, vuelve al principio. En la segunda pasada continúa hacia el 9.','After measure 8 return to the start. Continue into measure 9 on the second pass.')
    if n in MODULATIONS:return ('Escucha el arpegio del compás 12. Sus notas enlazan las dos tonalidades. La dominante del 13 prepara la llegada a la nueva tónica en el 14.','Listen to the arpeggio in measure 12: its notes link the two keys. The dominant in measure 13 leads to the new tonic in measure 14.')
    if n==25 or n==26:
        count,es,en=(6,'seisillo','sextuplet') if n==25 else (5,'quintillo','quintuplet')
        return (f'En el compás 3, canta el {es} de {count} semicorcheas dentro de un pulso y llega con precisión a la figura siguiente.',f'In measure 3, sing the {en} of {count} sixteenth notes within one beat and land on the next note in time.')
    if n>=16:return ('Sostén las figuras largas durante todo su valor. Anticipa las subdivisiones rápidas y respira en las comas antes de retomar la frase.','Sustain long notes for their full value. Anticipate the quicker subdivisions and breathe at the commas before starting the next phrase.')
    return ('Escucha la frase inicial y luego cántala con los nombres de las notas. Sigue el pulso durante los silencios y respira donde veas la coma.','Listen to the opening phrase and sing it with note names. Keep the beat through the rests and breathe at each comma.')

def save(path,data):
    path.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')

def compact_paths(svg,prefix):
    """Keep each Bravura outline once per score, with a separate positioned use per note."""
    definitions={}
    def replace(match):
        outline,attrs=match.groups()
        if outline not in definitions:
            definitions[outline]=prefix+'-'+str(len(definitions))
        return '<use href="#'+definitions[outline]+'" '+attrs+'/>'
    svg=re.sub(r'<path d="([^"]+)" (transform="matrix\(0\.0[^"]+" fill="[^"]+" stroke="none"[^>]*)/>',replace,svg)
    return '<defs>'+''.join(f'<path id="{identifier}" d="{outline}"/>' for outline,identifier in definitions.items())+'</defs>'+svg

def build():
    translations_path=ROOT/'lib/solfeo/book-en.json'
    translations=json.loads(translations_path.read_text())
    def translated(es,en):
        translations[es]=en
        return es
    translated('Tacet 1ª vez · 1–4','Tacet 1st time · 1–4')
    translated('A Coda','To Coda')
    all_bars=[('Do mayor','C major','C','4/4',64,'G',logic_lesson()),
              ('Do mayor','C major','C','4/4',64,'G',second_logic_lesson()),
              ('Do mayor','C major','C','4/4',64,'G',third_logic_lesson()),
              ('Do mayor','C major','C','4/4',64,'G',fourth_logic_lesson()),
              ('Sol mayor','G major','G','4/4',64,'G',fifth_logic_lesson())]
    for i,line in enumerate(CATALOG,1):
        title,en,key,meter,bpm,motif=line.split('|')
        clef='C' if i in C_CLEF else 'F' if i in F_CLEF else 'G'
        bars=compose(i,key,meter,clef,list(map(int,motif)))
        all_bars.append((title,en,key,meter,int(bpm),clef,bars))
    all_bars.insert(4, ('Do mayor en 3/4','C major in 3/4','C','3/4',64,'G',c_major_triple_meter_reading()))
    all_bars.insert(10, ('La menor armónica','A harmonic minor','Am','4/4',64,'G',harmonic_a_minor_reading()))
    all_bars.insert(11, ('Fa mayor','F major','F','4/4',64,'G',f_major_reading()))
    all_bars.insert(13, ('Re mayor','D major','D','4/4',64,'G',d_major_reading()))
    all_bars.insert(14, ('Mi bemol mayor','E-flat major','Eb','4/4',64,'G',e_flat_major_reading()))
    all_bars.insert(15, ('La mayor','A major','A','3/4',64,'G',a_major_reading()))
    all_bars.insert(30, ('De mi bemol mayor a la bemol mayor','From E-flat major to A-flat major','Eb','2/4',60,'G',e_flat_to_a_flat_reading()))
    all_bars.insert(20, ('De si menor a sol mayor','From B minor to G major','Bm','4/4',64,'G',b_minor_to_g_major_reading()))
    all_bars.insert(21, ('De la menor a do mayor y fa mayor','From A minor to C major and F major','Am','4/4',64,'G',a_minor_to_f_major_reading()))
    all_bars.insert(28, ('Re mayor en 6/4','D major in 6/4','D','6/4',72,'G',d_major_six_four_reading()))
    all_bars.insert(30, ('Sol mayor en 6/8','G major in 6/8','G','6/8',54,'G',g_major_six_eight_reading()))
    all_bars.insert(39, ('De mi mayor a la mayor','From E major to A major','E','4/4',64,'G',e_major_to_a_major_reading()))
    syncopation=syncopated_c_major_reading()
    all_bars.insert(40, ('Síncopas en do mayor','Syncopation in C major','C','4/4',64,'G',syncopation))
    all_bars.insert(43, ('Repaso de síncopas en do mayor','Syncopation review in C major','C','4/4',64,'G',syncopation))
    all_bars.insert(3, ('Lectura inicial en do mayor','Beginning reading in C major','C','4/4',64,'G',introductory_c_major_reading()))
    names=sorted({e['pitch'] for *_,bars in all_bars for bar in bars for e in bar})
    frequencies=json.loads(subprocess.check_output(['node','-e',
        "const {lessonNote}=require('./lib/solfeo/notes.ts');const p=JSON.parse(process.argv[1]);console.log(JSON.stringify(Object.fromEntries(p.map(k=>[k,lessonNote(k).frequency]))))",json.dumps(names)],cwd=ROOT))
    books=[]
    authored_numbers={1:0,2:-1,3:-2,4:-19,5:-3,6:-9,7:-4,12:-7,13:-8,15:-5,
                      16:-6,17:-10,22:-12,23:-13,30:-15,32:-16,36:-11,41:-14,42:-17,45:-18}
    catalog_numbers=iter(range(1,len(CATALOG)+1))
    for display,(title,en,key,meter,bpm,clef,bars) in enumerate(all_bars,1):
        i=authored_numbers[display] if display in authored_numbers else next(catalog_numbers)
        rows=make_rows(i,key,meter,clef,bars)
        # Separate successive five-line staves by 7.5 staff spaces, allowing
        # extra clearance for expression below and navigation above.
        heights=[]
        for index,row in enumerate(rows):
            following=rows[index+1] if index+1<len(rows) else {}
            has_lower_marks=row.get('hairpins') or row.get('ritardando') or any(e.get('dynamic') for bar in row['bars'] for e in bar)
            has_upper_marks=following.get('nav') or following.get('endings') or following.get('tupletGroups')
            coda_jump=any(mark.get('symbol')=='coda' and mark.get('text') for mark in following.get('nav',[]))
            heights.append(92 + (12 if has_lower_marks else 0) + (8 if has_upper_marks else 0) + (8 if coda_jump else 0))
        diagram=dict(type='diagram',kind='score',height=sum(heights),rowHeights=heights,rows=rows,captureRestEvents=True)
        identifier=engraver['vector'](diagram)
        vector=engraver['assets'].pop(identifier)
        assert len(vector['notes'])==sum(map(len,bars))
        for note,event in zip(vector['notes'],[e for bar in bars for e in bar]):
            if not event.get('rest'):note['pitch']=event['pitch']
        vector.update(svg=compact_paths(vector['svg'],identifier),audio=timeline(i,bars,meter,bpm,frequencies),
                      authoredBarlines=True,repertoire=True,minDisplayWidth=round(vector['width']*1.5))
        diagram['vector']=identifier
        heading=translated(f'Lección {display:02d} · {title}',f'Lesson {display:02d} · {en}')
        es,en_text=guidance(i)
        clef_es={'G':'sol en segunda','C':'do en tercera','F':'fa en cuarta'}[clef]
        clef_en={'G':'treble clef','C':'third-line C clef','F':'bass clef'}[clef]
        info=translated(f'{KEY_NAMES[key].capitalize()} · {meter} · Clave de {clef_es} línea. {es}',
                        f'{EN_KEYS[key]} · {meter} · {clef_en}. {en_text}')
        books.append(dict(title=heading,lessonOnly=True,noQuiz=True,displayModule=10,displayNumber=display,module=11,
                          pages=[dict(title=heading,layout='full-width',blocks=[dict(type='p',text=info),diagram])],
                          practice=[],questions=[],vectors={identifier:vector}))
    goodbye=translated('Despedida del curso','Farewell')
    farewell=[
        ('Querido estudiante:',
         'Dear student,'),
        ('Si has llegado hasta aquí, has recorrido un camino que merece celebrarse. Hubo símbolos que al principio te parecían extraños, ritmos que tuviste que repetir y melodías que solo empezaron a fluir después de varios intentos. Cada vez que volviste a escuchar, tomaste aire y probaste de nuevo, aprendiste algo que hoy llevas contigo. Date un momento para reconocer cuánto has avanzado.',
         'If you have made it this far, you have come a long way, and that deserves to be celebrated. Some symbols may have looked unfamiliar, some rhythms took several tries, and some melodies only began to flow after you came back to them. Every time you listened again, took a breath, and gave it another try, you learned something that stays with you today. Take a moment to recognize how far you have come.'),
        ('Has aprendido a leer y escribir en un nuevo idioma, el de la música. Una partitura puede reunir a personas que hablan lenguas distintas y que nunca se han conocido. Un pulso compartido les permite empezar juntas. Una melodía les da algo que decirse. Hoy tú también puedes leer lo que otro músico dejó escrito y poner en papel una idea tuya para que alguien más la haga sonar.',
         'You have learned to read and write in a new language, the language of music. A score can bring together people who speak different languages and have never met. A shared pulse lets them begin together. A melody gives them something to say to each other. Now you, too, can read what another musician wrote and put an idea of your own on paper for someone else to bring to life.'),
        ('La música es el idioma del amor y de la alegría, y también sabe hablar de la tristeza y la melancolía. Una canción puede devolverte a un momento que creías olvidado. Un ritmo puede reunir a toda una sala. Una melodía puede llevarte a un lugar en el que nunca has estado. Ese es el poder de combinar sonidos y silencios en el tiempo: lo que tú sientes al cantar o tocar puede llegar a otra persona y quedarse con ella.',
         'Music is the language of love and joy, and it can speak of sadness and longing too. A song can take you back to a moment you thought you had forgotten. A rhythm can bring an entire room together. A melody can take you somewhere you have never been. That is the power of combining sounds and silences in time. What you feel when you sing or play can reach someone else and stay with them.'),
        ('Espero que hayas disfrutado este curso tanto como yo disfruté al preparar cada sección. Lo hice con un objetivo claro en mente: ayudarte a convertirte en un verdadero maestro de la música latina, con una formación académica a la altura de la de los mejores concertistas. Ahora es tiempo de poner en práctica lo que has aprendido y llevarlo más lejos con tu voz o con tu instrumento. Nos vemos en tu próximo curso. Escoge el que más te inspire, porque ahora es TU TURNO...',
         'I hope you enjoyed this course as much as I enjoyed preparing each section. I had one clear goal in mind: for you to become a true master of Latin music, with the academic training of the finest symphonic concert performers. Now it is time to put what you have learned into practice and take it further with your voice or your instrument. See you in your next course. Just choose it, because now it is YOUR TURN...'),
    ]
    farewell_blocks=[dict(type='p',text=translated(es,en)) for es,en in farewell]
    books.append(dict(title=goodbye,courseFarewell=True,lessonOnly=True,noQuiz=True,displayModule=10,displayNumber=len(books)+1,module=11,
                      pages=[dict(title=goodbye,blocks=farewell_blocks)],practice=[],questions=[],vectors={}))
    for kids in (False,True):
        root=ROOT/'local-artifacts'/('solfeo-infantil-course' if kids else 'solfeo-course')
        folder=root/('books' if kids else 'book-audit')
        outline=json.loads((root/'structure.json').read_text())
        prefix='local-solfeo-kids' if kids else 'local-solfeo'
        section=next(s for s in outline['sections'] if s['id']==prefix+'-m11')
        current={c['id']:c for c in section['classes']}
        route='/dashboard/course/solfeo-aplicado?class=' if kids else '/solfeo-preview?class='
        classes=[]
        # Give the new opening piece its own ID so existing links and progress
        # still refer to the same scores after their display numbers change.
        ids=[prefix+'-m11-c43',prefix+'-m11-c44',prefix+'-m11-c45',prefix+'-m11-c46',prefix+'-m11-c47',*(f'{prefix}-m11-c{i:02d}' for i in range(2,43))]
        ids.insert(4, prefix+'-m11-c52')
        ids.insert(10, prefix+'-m11-c50')
        ids.insert(11, prefix+'-m11-c51')
        ids[13:13] = [prefix+'-m11-c48', prefix+'-m11-c49', prefix+'-m11-c53']
        ids.insert(30, prefix+'-m11-c54')
        ids.insert(20, prefix+'-m11-c55')
        ids.insert(21, prefix+'-m11-c56')
        ids.insert(28, prefix+'-m11-c58')
        ids.insert(30, prefix+'-m11-c59')
        ids.insert(39, prefix+'-m11-c57')
        ids.insert(40, prefix+'-m11-c60')
        ids.insert(43, prefix+'-m11-c61')
        ids.insert(3, prefix+'-m11-c62')
        prior=outline['sections'][outline['sections'].index(section)-1]['classes'][-1]
        translations[prior.get('title_es') or prior['title']]=prior['title']
        for i,(cid,book) in enumerate(zip(ids,books)):
            lesson=current.get(cid)
            if lesson is None:
                lesson=copy.deepcopy(current[prefix+'-m11-c02'])
                lesson['id']=cid
            # The former exam may contain only a quiz. Give its farewell a document lesson item.
            video=next((x for x in lesson['items'] if x['item_type']=='VIDEO'),None)
            if not video:video=copy.deepcopy(current[prefix+'-m11-c02']['items'][0])
            video.update(id=cid+'-video',class_id=cid,order_index=0,title=translations[book['title']],title_es=book['title'],
                         description=None,description_es=None,rich_content=None,video_url=None)
            lesson.update(order_index=i,title=video['title'],title_es=video['title_es'],description=None,description_es=None,items=[video])
            classes.append(lesson)
            data=dict(book,id=cid,number=i+2,nextHref=(route+ids[i+1] if i+1<len(ids) else '/dashboard/courses'))
            data['previousLesson']={
                'href':route+(ids[i-1] if i else prior['id']),
                'title':books[i-1]['title'] if i else prior.get('title_es') or prior['title'],
            }
            if i+1<len(books):data['nextLessonTitle']=books[i+1]['title']
            save(folder/(cid+'.json'),data)
        section['classes']=classes
        save(root/'structure.json',outline)
        # The previous class's own completion link must agree with the sidebar.
        previous_path=folder/(prior['id']+'.json')
        previous=json.loads(previous_path.read_text());previous['nextHref']=route+classes[0]['id'];save(previous_path,previous)
        for name in ('questions','activities'):
            path=root/(name+'.json')
            if path.exists():
                data=json.loads(path.read_text())
                save(path,{k:v for k,v in data.items() if not k.startswith(prefix+'-m11-')})
        manifest_path=folder/'manifest.json'
        if manifest_path.exists():
            manifest=json.loads(manifest_path.read_text())
            if isinstance(manifest,list) and all('id' in item for item in manifest):
                entries=[item for item in manifest if not item['id'].startswith(prefix+'-m11-')]
                by_id={item['id']:item for item in manifest}
                for cid in ids:
                    data=json.loads((folder/(cid+'.json')).read_text())
                    entries.append({**by_id.get(cid,{}),**{k:data[k] for k in ('id','title','nextHref','number','module','displayModule','displayNumber')}})
                save(manifest_path,entries)
    save(translations_path,translations)

if __name__=='__main__':
    build()
