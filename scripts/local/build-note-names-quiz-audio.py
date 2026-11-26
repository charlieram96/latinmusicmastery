"""Local keyboard prompt; pitches derive from the shared tested Tonal conversion."""
from pathlib import Path
import subprocess,json,wave,math,struct
root=Path(__file__).resolve().parents[2]
freqs=json.loads(subprocess.check_output(['node','--experimental-strip-types','-e',"const {lessonNote}=require('./lib/solfeo/notes.ts');console.log(JSON.stringify(['C4','G4','E4'].map(n=>lessonNote(n).frequency)))"],cwd=root))
out=root/'public/local-course-assets/solfeo-note-names';out.mkdir(exist_ok=True)
sr=44100;frames=[]
for frequency in freqs:
 for i in range(int(sr*.9)):
  t=i/sr;env=min(1,t/.015,(.9-t)/.1)
  # A gently enveloped triangle, matching the existing keyboard demonstrations.
  value=(2/math.pi)*math.asin(math.sin(2*math.pi*frequency*t))*.24*max(0,env)
  frames.append(struct.pack('<h',round(value*32767)))
 frames.append(bytes(int(sr*.55)*2))
with wave.open(str(out/'three-sounds.wav'),'wb') as w:
 w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes(b''.join(frames))
