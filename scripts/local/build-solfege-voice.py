"""Copy the eight original sung syllables (Katy / digifishmusic, CC BY 4.0).
No pitch shifting or synthesis. Source and licensing: local credits.txt.
"""
from pathlib import Path
import shutil
root=Path(__file__).resolve().parents[2]
source=root/'local-artifacts/solfeo-course/voice-audition'
out=root/'public/local-course-assets/solfege-voice'
notes=[('C4','060','do'),('D4','062','re'),('E4','064','mi'),('F4','065','fa'),('G4','067','so'),('A4','069','la'),('B4','071','ti'),('C5','072','do')]
for pitch,midi,syllable in notes:
    shutil.copyfile(source/f'note{midi}-{syllable}.wav',out/f'{pitch}-{syllable}.wav')
    # Remove the rejected all-La audition, never use it as a fallback.
    (out/f'{pitch}.wav').unlink(missing_ok=True)
