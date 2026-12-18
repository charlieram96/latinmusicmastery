/*
 * One clock for picture and sound. The score runs at exactly 95 BPM and its first downbeat
 * (the drop) sits at 10.000 s, so every cut, hit and sung note is addressed in bars and beats.
 * audio/build_audio.py reads these same cues (exported by render/render.cjs --cues).
 */
window.T = (() => {
  const BPM = 95, BEAT = 60 / BPM, BAR = BEAT * 4, DROP = 10.0, DURATION = 60.0;
  const bar = (n, beats = 0) => DROP + n * BAR + beats * BEAT;
  const S = {
    hookA: [0, bar(-2)], hookB: [bar(-2), bar(0)], title: [bar(0), bar(2)],
    f1: [bar(2), bar(4)], f2: [bar(4), bar(6)], f3: [bar(6), bar(8)], f4: [bar(8), bar(10)],
    path: [bar(10), bar(12)], kids: [bar(12), bar(14)], payoff: [bar(14), bar(16)], finale: [bar(16), DURATION],
  };
  const scale = Array.from({ length: 8 }, (_, i) => bar(-2, i));     // sung do..do, one note per beat
  const pickup = Array.from({ length: 4 }, (_, i) => bar(15, i));    // sung sol la si do into the finale
  // Narration: the film time at which each chosen take starts speaking.
  const VOCUE = {
    '01_hook1': 0.40, '02_hook2': 3.05, '03_title': 10.30, '04_f1': 15.45, '05_f2': 20.55, '06_f3': 25.60, '07_f4': 30.65,
    '08_path': 35.55, '09_kids': 40.65, '10a_payoff': 45.55, '10b_payoff': 50.62, '11_cta1': 53.20, '12_cta2': 58.05,
  };
  // Word onsets (film time) for the lines that are set in type word by word.
  const VO = {
    hook1: [0.40, 0.78, 1.02, 1.24, 1.46],                                     // Esto lo lees sin pensar.
    hook2: [3.05],                                                              // ¿Y esto?
    title2: [11.92, 12.32, 12.38, 12.64, 12.77, 13.36, 13.66, 13.94, 14.12],   // Aprende a leer la música como lees las palabras.
    path: [35.55, 36.78, 38.62],                                               // Diez módulos. / Más de ciento treinta clases. / Desde cero.
    kids: [40.65, 42.05, 43.29],                                               // Y para los más pequeños: / Solfeo Infantil. / Aprender jugando.
    payoff: [45.55, 46.55, 50.62],                                             // Y un día, / sin darte cuenta... / ...ya lees música.
    cta: [53.20, 54.78, 58.05],                                                // Solfeo Aplicado, / de Latin Music Mastery. / Empieza hoy.
  };
  return { BPM, BEAT, BAR, DROP, bar, S, scale, pickup, HIT: 57.81, DURATION, VO, VOCUE, MUSIC_OFFSET: 0.080 };
})();
