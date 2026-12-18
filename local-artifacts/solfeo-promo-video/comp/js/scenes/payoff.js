/*
 * PAYOFF. The band drops out. "Y un día, sin darte cuenta..." and the staff from the
 * opening returns; the same voice finishes the scale (sol la si do) straight into the finale.
 */
(() => {
  const { tl, el, scene, BG, sfx, W } = C;
  const SYL = ['do', 're', 'mi', 'fa', 'sol', 'la', 'si', 'do'];
  const PITCH = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];

  window.buildPayoff = () => scene('payoff', T.S.payoff, (root, start, end) => {
    const [vA, vB] = T.VO.payoff, P = T.pickup;
    const cam = el('div', 'abs', root); Object.assign(cam.style, { inset: '0', transformOrigin: '50% 46%' });

    // ---- the line ----
    const l1 = el('div', 'abs center-x serif', cam, 'Y un día,');
    Object.assign(l1.style, { top: '700px', fontSize: '158px', color: 'var(--cream)' });
    const l2 = el('div', 'abs center-x serif-i grad-text', cam, 'sin darte cuenta…');
    Object.assign(l2.style, { top: '880px', fontSize: '132px', paddingBottom: '24px' });
    const w1 = new SplitText(l1, { type: 'words', wordsClass: 'wd' });
    // the gradient line is revealed as one piece (a clipped gradient cannot be split into words)
    tl.fromTo(w1.words, { opacity: 0, y: 30, filter: 'blur(10px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.5, stagger: 0.16, ease: 'power3.out' }, vA - 0.08)
      .fromTo(l2, { opacity: 0, y: 30, filter: 'blur(10px)', clipPath: 'inset(-20% 100% -20% 0%)' }, { opacity: 1, y: 0, filter: 'blur(0px)', clipPath: 'inset(-20% -5% -20% 0%)', duration: 0.75, ease: 'power2.out' }, vB - 0.08)
      .to([l1, l2], { y: -150, opacity: 0, filter: 'blur(10px)', duration: 0.45, stagger: 0.05, ease: 'power3.in' }, P[0] - 0.62);

    // ---- the staff from the opening ----
    const SP = 30, SW = 968, SX = (W - SW) / 2, SY = 830;
    const holder = el('div', 'abs', cam); Object.assign(holder.style, { left: SX + 'px', top: SY + 'px', width: SW + 'px', height: 4 * SP + 'px' });
    const st = Notation.staff(holder, { sp: SP, width: SW, perMeasure: 4, notes: PITCH.map(p => ({ pitch: p, dur: 'q' })) });
    const gl = Notation.glows(st);
    const t0 = P[0] - 0.5;
    tl.set(holder, { autoAlpha: 0 }, 0).set(holder, { autoAlpha: 1 }, t0 - 0.02)
      .fromTo(st.lines, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 0.55, stagger: 0.03, ease: 'expo.out' }, t0)
      .fromTo([st.clef, st.time, ...st.bars, st.fin], { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.03 }, t0 + 0.1);
    st.notes.forEach((n, i) => tl.fromTo(n.g, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, t0 + 0.14 + i * 0.03));
    const labels = st.notes.map((n, i) => { const l = el('div', 'abs serif-i', cam, SYL[i]); Object.assign(l.style, { left: SX + n.cx - 80 + 'px', width: '160px', textAlign: 'center', top: SY + 4 * SP + 104 + 'px', fontSize: '66px', color: '#ffb04a', opacity: 0 }); return l; });
    // the first half is already yours: lit softly, as a memory of the opening
    for (let i = 0; i < 4; i++) {
      const n = st.notes[i], parts = [n.head, n.stem, ...n.ledgers].filter(Boolean);
      tl.to(parts.filter(p => p.tagName === 'text'), { fill: '#d98a3c', duration: 0.3 }, t0 + 0.3 + i * 0.05).to(parts.filter(p => p.tagName === 'line'), { stroke: '#d98a3c', duration: 0.3 }, t0 + 0.3 + i * 0.05)
        .to(gl[i], { opacity: 0.2, duration: 0.4 }, t0 + 0.3 + i * 0.05)
        .fromTo(labels[i], { opacity: 0, y: 16 }, { opacity: 0.55, y: 0, duration: 0.4 }, t0 + 0.32 + i * 0.05);
    }
    // sol la si do, sung on the beat
    for (let i = 4; i < 8; i++) {
      const t = P[i - 4];
      Notation.light(tl, st, gl, i, t, { hold: 0.5, pop: 1.36 });
      tl.fromTo(labels[i], { opacity: 0, y: 34, scale: 0.7 }, { opacity: 1, y: 0, scale: 1, duration: 0.34, ease: 'back.out(2.4)' }, t);
    }
    // push in across the second measure, then everything leaps at the downbeat
    tl.fromTo(cam, { scale: 1, x: 0 }, { scale: 1.3, x: -168, y: -60, duration: P[3] - P[0] + 0.5, ease: 'sine.inOut', immediateRender: false }, P[0] - 0.3)
      .to(cam, { scale: 2.6, opacity: 0, filter: 'blur(18px)', duration: 0.2, ease: 'power3.in' }, end - 0.19);
    sfx('swell', end, { dur: 1.5, gain: -4, notes: [55, 62, 67, 71] });   // G7 colour swelling into the C downbeat
    sfx('rise', end, { dur: 1.1, gain: -5 });

    // light: almost dark for the confession, then warming with every sung note
    tl.to(BG, { amber: 0.2, crimson: 0.16, plum: 0.34, pulse: 0, motes: 0.7, ax: 0.5, ay: 0.5, cy: 0.95, duration: 0.6, ease: 'power2.out' }, start - 0.1)
      .to(BG, { amber: 0.9, crimson: 0.7, plum: 0.5, duration: end - P[0], ease: 'power2.in' }, P[0]);
  });
})();
