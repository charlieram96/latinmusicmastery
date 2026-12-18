/*
 * HOOK. "Esto lo lees sin pensar." -> the words become notes -> "¿Y esto?"
 * -> the course's own sung C major scale decodes the staff, note by note.
 */
(() => {
  const { tl, el, svgEl, scene, BG, split, flash, sfx, W } = C;
  const SYL = ['do', 're', 'mi', 'fa', 'sol', 'la', 'si', 'do'];
  const PITCH = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];

  window.buildHook = () => scene('hook', [0, T.S.hookB[1]], (root) => {
    const cam = el('div', 'abs', root); cam.style.inset = '0'; cam.style.transformOrigin = '50% 47%';

    // ---- the sentence anyone can read ----
    const line = el('div', 'abs center-x serif', cam, 'Esto lo lees<br>sin pensar.');
    Object.assign(line.style, { top: '770px', fontSize: '164px', lineHeight: '1.0', color: 'var(--cream)' });
    const s = split(line, 'chars,words');
    const words = T.VO.hook1 || [0.30, 0.62, 0.84, 1.20, 1.50];           // word onsets of the narrator
    // on screen from the very first frame, dim; each word lights up as the narrator reads it
    gsap.set(s.words, { opacity: 0.3 });
    s.words.forEach((w, i) => tl.to(w, { opacity: 1, duration: 0.2, ease: 'power2.out' }, words[i] - 0.05)
      .fromTo(w, { y: 0 }, { y: -9, duration: 0.13, ease: 'power2.out', yoyo: true, repeat: 1, immediateRender: false }, words[i] - 0.05));

    // ---- the staff nobody can read (yet) ----
    const SP = 30, SW = 968, SX = (W - SW) / 2, SY = 800;
    const holder = el('div', 'abs', cam); Object.assign(holder.style, { left: SX + 'px', top: SY + 'px', width: SW + 'px', height: 4 * SP + 'px' });
    const st = Notation.staff(holder, { sp: SP, width: SW, perMeasure: 4, notes: PITCH.map(p => ({ pitch: p, dur: 'q' })) });
    // a soft light behind every note, switched on when it sounds
    const glows = st.notes.map(n => { const c = svgEl('circle', { cx: n.cx, cy: n.cy, r: SP * 3.4, fill: 'url(#noteGlow)', opacity: 0 }); st.svg.insertBefore(c, st.svg.firstChild); return c; });
    const defs = svgEl('defs', {}, st.svg);
    const rg = svgEl('radialGradient', { id: 'noteGlow' }, defs);
    svgEl('stop', { offset: '0', 'stop-color': '#ffb347', 'stop-opacity': '0.95' }, rg); svgEl('stop', { offset: '0.35', 'stop-color': '#ff7a2f', 'stop-opacity': '0.38' }, rg); svgEl('stop', { offset: '1', 'stop-color': '#ff324d', 'stop-opacity': '0' }, rg);

    const morph = T.bar(-3);                                               // 2.42 s: words -> notes
    tl.set(holder, { autoAlpha: 0 }, 0).set(holder, { autoAlpha: 1 }, morph - 0.02);
    tl.fromTo(st.lines, { drawSVG: '50% 50%' }, { drawSVG: '0% 100%', duration: 0.8, stagger: { each: 0.035, from: 'center' }, ease: 'expo.out' }, morph + 0.26);   // after the letters have let go
    tl.fromTo([st.clef, st.time], { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.6, stagger: 0.08, ease: 'expo.out' }, morph + 0.4);
    tl.fromTo([...st.bars, st.fin], { opacity: 0 }, { opacity: 1, duration: 0.5 }, morph + 0.56);
    // every letter falls into the note it becomes
    const box = holder.getBoundingClientRect(), stage = root.getBoundingClientRect();
    s.chars.forEach((ch, i) => {
      const r = ch.getBoundingClientRect(), n = st.notes[Math.min(7, Math.floor(i / s.chars.length * 8))];
      const dx = box.left - stage.left + n.cx - (r.left - stage.left + r.width / 2), dy = box.top - stage.top + n.cy - (r.top - stage.top + r.height / 2);
      tl.to(ch, { x: dx, y: dy, scale: 0.12, opacity: 0, duration: 0.62, ease: 'power3.in' }, morph - 0.2 + i * 0.011);
    });
    st.notes.forEach((n, i) => {
      gsap.set(n.g, { svgOrigin: `${n.cx} ${n.cy}` });
      tl.fromTo(n.g, { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2.2)' }, morph + 0.34 + i * 0.045);
    });

    // ---- "¿Y esto?" ----
    const q = el('div', 'abs center-x serif-i grad-text', cam, '¿Y esto?');
    Object.assign(q.style, { top: '1120px', fontSize: '168px', paddingBottom: '20px' });
    const qAt = (T.VO.hook2 || [3.05])[0];
    tl.fromTo(q, { opacity: 0, y: 40, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'expo.out' }, qAt - 0.05)
      .to(q, { opacity: 0, y: -24, filter: 'blur(8px)', duration: 0.4, ease: 'power2.in' }, T.scale[0] - 0.5);

    // ---- the keyboard under the staff: the same notes, as keys ----
    const KW = 104, KH = 300, KX = (W - 8 * KW) / 2, KY = 1236;
    const kb = el('div', 'abs', cam); Object.assign(kb.style, { left: KX + 'px', top: KY + 'px', width: 8 * KW + 'px', height: KH + 'px' });
    const whites = PITCH.map((p, i) => {
      const k = el('div', 'abs', kb); Object.assign(k.style, { left: i * KW + 3 + 'px', top: '0', width: KW - 6 + 'px', height: KH + 'px', borderRadius: '6px 6px 16px 16px', background: 'linear-gradient(180deg,#efe6d8 0%,#fbf6ee 16%,#f3ebdf 100%)', boxShadow: 'inset 0 -14px 0 rgba(120,90,60,.16), 0 18px 30px -12px rgba(0,0,0,.6)' });
      const lit = el('div', 'abs', k); Object.assign(lit.style, { inset: '0', borderRadius: 'inherit', background: 'linear-gradient(180deg,#ffb347 0%,#ff7a2f 70%,#ff5a3a 100%)', opacity: 0 });
      return { k, lit };
    });
    [0, 1, 3, 4, 5].forEach(i => { const b = el('div', 'abs', kb); Object.assign(b.style, { left: (i + 1) * KW - 31 + 'px', top: '0', width: '62px', height: '186px', borderRadius: '0 0 10px 10px', background: 'linear-gradient(180deg,#2a221c,#0e0b09 78%,#241d18)', boxShadow: '0 10px 14px -4px rgba(0,0,0,.7), inset 0 -8px 0 rgba(255,255,255,.05)' }); });
    tl.fromTo(kb, { opacity: 0, y: 120 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out' }, T.scale[0] - 0.55);

    // ---- the decode: one note per beat, sung in the course's own voice ----
    const labels = st.notes.map((n, i) => {
      const l = el('div', 'abs serif-i', cam, SYL[i]);
      Object.assign(l.style, { left: SX + n.cx - 80 + 'px', width: '160px', textAlign: 'center', top: SY + 4 * SP + 104 + 'px', fontSize: '66px', color: '#ffb04a', opacity: 0 });
      return l;
    });
    st.notes.forEach((n, i) => {
      const t = T.scale[i], parts = [n.head, n.stem, ...n.ledgers];
      tl.to(parts.filter(p => p.tagName === 'text'), { fill: '#ff9a2e', duration: 0.08 }, t)
        .to(parts.filter(p => p.tagName === 'line'), { stroke: '#ff9a2e', duration: 0.08 }, t)
        .fromTo(n.g, { scale: 1 }, { scale: 1.32, duration: 0.11, ease: 'power2.out' }, t).to(n.g, { scale: 1.08, duration: 0.5, ease: 'power2.out' }, t + 0.11)
        .fromTo(glows[i], { opacity: 0, scale: 0.4, svgOrigin: `${n.cx} ${n.cy}` }, { opacity: 1, scale: 1.25, duration: 0.16, ease: 'power2.out' }, t).to(glows[i], { opacity: 0.42, scale: 0.86, duration: 0.7, ease: 'power2.out' }, t + 0.16)
        .fromTo(labels[i], { opacity: 0, y: 34, scale: 0.7 }, { opacity: 1, y: 0, scale: 1, duration: 0.34, ease: 'back.out(2.4)' }, t)
        .to(whites[i].lit, { opacity: 1, duration: 0.05 }, t).to(whites[i].k, { y: 9, duration: 0.07, ease: 'power2.out' }, t)
        .to(whites[i].lit, { opacity: 0.0, duration: 0.5, ease: 'power1.in' }, t + T.BEAT * 0.8).to(whites[i].k, { y: 0, duration: 0.25 }, t + T.BEAT * 0.8);
    });

    // slow push-in while the scale climbs, then everything rushes into the drop
    tl.to(cam, { scale: 1.34, x: 165, y: -90, duration: 0.7, ease: 'power3.inOut' }, T.scale[0] - 0.6)
      .to(cam, { x: -165, duration: T.scale[7] - T.scale[0], ease: 'none' }, T.scale[0])
      .to(cam, { scale: 1.0, x: 0, y: 0, duration: 0.42, ease: 'power3.inOut' }, T.scale[7] + 0.02)
      .to(cam, { scale: 2.2, opacity: 0, filter: 'blur(16px)', duration: 0.22, ease: 'power3.in' }, T.DROP - 0.2);

    // light: black for the words, a first warmth for the staff, rising with the scale
    tl.fromTo(BG, { amber: 0.1, crimson: 0.05, ay: 0.5, motes: 0.5 }, { amber: 0.15, crimson: 0.08, duration: morph, ease: 'none' }, 0)
      .to(BG, { amber: 0.24, crimson: 0.12, ay: 0.5, duration: 1.4, ease: 'power2.out' }, morph)
      .to(BG, { amber: 0.75, crimson: 0.5, plum: 0.4, duration: T.DROP - T.scale[0], ease: 'power2.in' }, T.scale[0]);
    flash(T.DROP, { peak: 0.6, out: 0.7 });
    sfx('shimmer', morph - 0.12, { dur: 0.9, gain: -9 });                  // the words become notes
    sfx('whoosh', morph - 0.28, { dur: 0.6, gain: -9 });
    sfx('bell', qAt, { midi: 79, gain: -13 });
    sfx('rise', T.DROP, { dur: 1.3, gain: -7 }); sfx('boom', T.DROP, { gain: -4 });
  });
})();
