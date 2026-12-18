/*
 * KIDS. "Y para los más pequeños: Solfeo Infantil. Aprender jugando."
 * The film steps into the children's world: night sky, rounded type, and Corcheita, the
 * course mascot (the platform's own vector, animated here). The screens are captures of the
 * children's lesson and of a quiz answered correctly.
 */
(() => {
  const { tl, el, svgEl, scene, BG, sfx, W, rand } = C;
  const PASTEL = ['#ff8fa8', '#ffd166', '#6ee7c8', '#8fd3ff', '#bba1eb', '#ffb86b'];
  const at = (dev, cx, cy, K, fx, fy) => ({ x: fx - K * (dev.pad + cx), y: fy - K * ((dev.padY ?? dev.pad) + cy), scale: K / dev.k });

  // The mascot, with its parts grouped so it can hop, wave and blink.
  function corcheita(parent, size) {
    const box = el('div', '', parent, UI.corcheita); Object.assign(box.style, { width: size * 120 / 130 + 'px', height: size + 'px', flex: 'none' });
    const svg = box.querySelector('svg'); svg.setAttribute('width', '100%'); svg.setAttribute('height', '100%'); svg.style.overflow = 'visible'; svg.style.display = 'block';
    const shadow = svg.children[0], g = svg.children[1], parts = [...g.children];
    // parts: 0 stem, 1 flag, 2-3 legs, 4-5 feet, 6 left arm, 7 right arm, 8 left hand, 9 right hand, 10 body, ... eyes 12-15
    const arm = svgEl('g', {}); g.insertBefore(arm, parts[7]); arm.appendChild(parts[7]); arm.appendChild(parts[9]);
    const eyes = svgEl('g', {}); g.insertBefore(eyes, parts[12]); parts.slice(12, 16).forEach(e => eyes.appendChild(e));
    gsap.set(g, { svgOrigin: '52 124' }); gsap.set(arm, { svgOrigin: '78 90' }); gsap.set(eyes, { svgOrigin: '51 81' }); gsap.set(shadow, { svgOrigin: '52 126' });
    const hop = (t, h = 22, dur = 0.42) => {
      tl.to(g, { scaleY: 0.88, scaleX: 1.09, duration: 0.07, ease: 'power1.out' }, t - 0.07)
        .to(g, { y: -h, scaleY: 1.07, scaleX: 0.95, duration: dur * 0.46, ease: 'power2.out' }, t)
        .to(g, { y: 0, scaleY: 1, scaleX: 1, duration: dur * 0.46, ease: 'power2.in' }, t + dur * 0.46)
        .to(g, { scaleY: 0.9, scaleX: 1.08, duration: 0.05, ease: 'none' }, t + dur * 0.92)
        .to(g, { scaleY: 1, scaleX: 1, duration: 0.22, ease: 'back.out(3)' }, t + dur * 0.92 + 0.05)
        .to(shadow, { scale: 1 - h / 90, opacity: 0.6, duration: dur * 0.46, ease: 'power2.out' }, t).to(shadow, { scale: 1, opacity: 1, duration: dur * 0.46, ease: 'power2.in' }, t + dur * 0.46);
    };
    const wave = (t, n = 3) => tl.to(arm, { rotation: -34, duration: 0.13, ease: 'sine.inOut', yoyo: true, repeat: n * 2 - 1 }, t);
    const blink = t => tl.to(eyes, { scaleY: 0.12, duration: 0.05, ease: 'none', yoyo: true, repeat: 1 }, t);
    return { box, g, hop, wave, blink };
  }

  // a small firework: rays opening from a point, in one pastel colour
  function firework(parent, x, y, t, { color, n = 16, R = 240, seed = 1 }) {
    const r = rand(seed);
    const core = el('div', 'abs', parent); Object.assign(core.style, { left: x - 60 + 'px', top: y - 60 + 'px', width: '120px', height: '120px', borderRadius: '50%', background: `radial-gradient(closest-side, #fff, ${color} 45%, transparent 72%)`, opacity: 0 });
    tl.fromTo(core, { opacity: 1, scale: 0.2 }, { opacity: 0, scale: 1.5, duration: 0.45, ease: 'power2.out', immediateRender: false }, t);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + r() * 0.3, d = R * (0.75 + r() * 0.4), ray = el('div', 'abs', parent);
      Object.assign(ray.style, { left: x - 19 + 'px', top: y - 6 + 'px', width: '38px', height: '12px', borderRadius: '6px', background: i % 3 ? color : '#fff', opacity: 0 });
      tl.fromTo(ray, { x: Math.cos(a) * d * 0.12, y: Math.sin(a) * d * 0.12, rotation: a * 180 / Math.PI, scaleX: 0.4, opacity: 1 }, { x: Math.cos(a) * d, y: Math.sin(a) * d + 26, scaleX: 1, duration: 0.75, ease: 'power3.out', immediateRender: false }, t)
        .to(ray, { opacity: 0, scaleX: 0.2, duration: 0.3, ease: 'power1.in' }, t + 0.45);
    }
  }
  const STAR = 'M50 4 L61 37 L96 38 L68 59 L78 93 L50 73 L22 93 L32 59 L4 38 L39 37 Z';
  function star(parent, x, y, size, t, color = '#ffd166', rot = 0) {
    const s = el('div', 'abs', parent, `<svg viewBox="0 0 100 100" width="100%" height="100%"><path d="${STAR}" fill="${color}" stroke="#fff6d8" stroke-width="5" stroke-linejoin="round"/></svg>`);
    Object.assign(s.style, { left: x - size / 2 + 'px', top: y - size / 2 + 'px', width: size + 'px', height: size + 'px', opacity: 0, filter: `drop-shadow(0 0 18px ${color})` });
    tl.fromTo(s, { opacity: 1, scale: 0, rotation: rot - 80 }, { scale: 1, rotation: rot, duration: 0.5, ease: 'back.out(2.4)', immediateRender: false }, t);
    return s;
  }

  window.buildKids = () => scene('kids', T.S.kids, (root, start, end) => {
    const B = T.BEAT, tTitle = T.VO.kids[1] - 0.06, tMove = start + 4 * B, tPlay = T.VO.kids[2] - 0.05, tOk = start + 5 * B, out = end - 0.38;
    const stage = el('div', 'abs', root); stage.style.inset = '0';
    stage.style.webkitMaskImage = stage.style.maskImage = 'linear-gradient(to bottom, transparent 498px, #000 540px)';
    const fx = el('div', 'abs', root); fx.style.inset = '0';

    // ---------- the phone: children's lesson, then the quiz ----------
    const ph = Phone.create(stage, { width: 416 * 2.1, x: 0, y: 0 }); ph.rig.style.transformOrigin = '0 0';
    const lesson = ph.layer('assets/ui/k-p1.jpg'), quiz = ph.layer('assets/ui/k-quiz-sel.jpg'), ok = ph.layer('assets/ui/k-quiz-ok.jpg');
    gsap.set([quiz, ok], { opacity: 0 });
    const peek = at(ph, 195, 0, 2.05, 540, 1128), play = at(ph, 195, 133, 2.05, 540, 520), play2 = at(ph, 195, 133, 2.12, 540, 520);   // the gap under the tabs sits in the fade
    tl.fromTo(ph.rig, at(ph, 195, 0, 1.9, 540, 2080), { ...peek, duration: 1.0, ease: 'expo.out' }, start - 0.12)
      .fromTo(ph.root, { rotateX: 22 }, { rotateX: 0, duration: 1.0, ease: 'expo.out' }, start - 0.12)
      .to(ph.rig, { y: '-=36', duration: tMove - (start + 0.9), ease: 'none' }, start + 0.88)
      .to(ph.rig, { ...play, duration: 0.8, ease: 'expo.out' }, tMove - 0.1)
      .set(quiz, { opacity: 1 }, tMove - 0.06).fromTo(quiz, { x: 390 }, { x: 0, duration: 0.36, ease: 'power3.out', immediateRender: false }, tMove - 0.06)
      .to(ph.rig, { ...play2, duration: out - (tMove + 0.72), ease: 'none' }, tMove + 0.7);
    // "¡Esta es mi respuesta!" -> correct
    Phone.tap(tl, ph, 195, 737, tOk - 0.15, '255,214,120');
    const white = el('div', 'abs', ph.screen); Object.assign(white.style, { inset: '0', background: 'rgba(255,246,220,.9)', opacity: 0 });
    tl.set(ok, { opacity: 1 }, tOk).fromTo(white, { opacity: 0.6 }, { opacity: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, tOk)
      .fromTo(ph.root, { scale: 1.03 }, { scale: 1, duration: 0.6, ease: 'power3.out', immediateRender: false }, tOk);
    sfx('tap', tOk - 0.15, { gain: -3 }); sfx('chime', tOk, { gain: -4, notes: [79, 84, 88, 91] });

    // ---------- "Y para los más pequeños" ----------
    const intro = el('div', 'abs center-x serif-i', root, 'Y para los más pequeños…');
    Object.assign(intro.style, { top: '420px', fontSize: '86px', color: 'var(--cream)' });
    const iw = new SplitText(intro, { type: 'words', wordsClass: 'wd' });
    iw.words.forEach((w, i) => tl.fromTo(w, { opacity: 0, y: 26, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.45 }, T.VO.kids[0] - 0.08 + i * 0.2));
    tl.to(intro, { opacity: 0, y: -40, duration: 0.3, ease: 'power2.in' }, tMove - 0.3);

    // ---------- lockup: Corcheita + "Solfeo Infantil" ----------
    const lock = el('div', 'abs', root); Object.assign(lock.style, { left: '0', top: '0', display: 'flex', alignItems: 'flex-end', gap: '14px', transformOrigin: '0 0' });
    const mascot = corcheita(lock, 330);
    const txt = el('div', '', lock); Object.assign(txt.style, { fontFamily: 'Fredoka', fontWeight: 700, fontSize: '158px', lineHeight: '0.94', letterSpacing: '-0.01em', paddingBottom: '10px' });
    const letters = [];
    [['Solfeo', () => '#fff6ea'], ['Infantil', i => PASTEL[i % PASTEL.length]]].forEach(([word, col]) => {
      const line = el('div', '', txt); line.style.whiteSpace = 'nowrap';
      [...word].forEach((ch, i) => { const s = el('span', '', line, ch); Object.assign(s.style, { display: 'inline-block', color: col(i), textShadow: '0 8px 0 rgba(18,16,66,.6)' }); letters.push(s); });
    });
    const lw = lock.getBoundingClientRect().width, lh = lock.getBoundingClientRect().height;
    const big = { x: (W - lw) / 2 - 10, y: 590, scale: 1 }, small = { x: 70, y: 258, scale: 0.58 };
    gsap.set(lock, big);
    tl.fromTo(mascot.box, { scale: 0, rotation: -30, transformOrigin: '50% 95%' }, { scale: 1, rotation: 0, duration: 0.6, ease: 'back.out(2)' }, tTitle - 0.62);
    mascot.wave(tTitle - 0.25, 3); mascot.blink(tTitle + 0.5); mascot.blink(tOk + 0.9);
    letters.forEach((s, i) => tl.fromTo(s, { scale: 0, y: 50, rotation: i % 2 ? 16 : -16 }, { scale: 1, y: 0, rotation: 0, duration: 0.5, ease: 'back.out(2.6)' }, tTitle + i * 0.034));
    tl.to(lock, { ...small, duration: 0.7, ease: 'expo.inOut' }, tMove - 0.28);
    // everything dances on the beat
    for (let b = 3; b <= 7; b++) {
      const t = start + b * B; if (t < tTitle + 0.5 || t > out - 0.2) continue;
      letters.forEach((s, i) => tl.to(s, { y: -18, duration: 0.13, ease: 'power2.out', yoyo: true, repeat: 1 }, t + i * 0.016));
      mascot.hop(t, b === 5 ? 46 : 20);
    }
    mascot.wave(tOk + 0.05, 4);

    // ---------- "Aprender jugando" badge ----------
    const badge = el('div', 'abs', root, 'Aprender<br>jugando');
    Object.assign(badge.style, { left: '660px', top: '268px', padding: '18px 38px 22px', borderRadius: '34px', background: '#ffd166', color: '#231f63', fontFamily: 'Fredoka', fontWeight: 700, fontSize: '62px', lineHeight: '1.0', textAlign: 'center', border: '6px solid #fff6d8', boxShadow: '0 12px 0 rgba(18,16,66,.55), 0 30px 60px -10px rgba(0,0,0,.5)', opacity: 0 });
    tl.fromTo(badge, { opacity: 1, scale: 0, rotation: 14 }, { scale: 1, rotation: -6, duration: 0.5, ease: 'back.out(2.4)', immediateRender: false }, tPlay);
    for (let b = 6; b <= 7; b++) tl.to(badge, { scale: 1.07, duration: 0.13, ease: 'power2.out', yoyo: true, repeat: 1 }, start + b * B);
    star(root, 668, 276, 74, tPlay + 0.18, '#ff8fa8', -12); star(root, 982, 452, 58, tPlay + 0.3, '#6ee7c8', 10);

    // ---------- celebration ----------
    [[170, 800, '#ff8fa8', 0], [915, 730, '#6ee7c8', 0.16], [540, 650, '#ffd166', 0.06], [905, 1120, '#8fd3ff', B], [175, 1110, '#bba1eb', B + 0.12], [540, 700, '#ff8fa8', 1.5 * B], [930, 940, '#ffd166', 1.5 * B + 0.1]]
      .forEach(([x, y, color, d], i) => { firework(fx, x, y, tOk + d, { color, seed: 11 + i }); sfx('pop', tOk + d, { gain: i ? -9 : -5, pan: (x - 540) / 700 }); });
    sfx('sparkle', tOk + 0.02, { gain: -8, count: 12, dur: 1.0 });
    [[120, 980, 62, 0.05], [968, 1040, 78, 0.14], [100, 1500, 54, 0.3], [985, 1560, 60, 0.22]].forEach(([x, y, s, d], i) => {
      const st = star(fx, x, y, s, tOk + d, PASTEL[(i * 2 + 1) % 6], i % 2 ? 14 : -14);
      tl.to(st, { opacity: 0, scale: 0.4, duration: 0.3 }, out - 0.05);
    });

    // ---------- in and out of the children's world ----------
    tl.to(BG, { kids: 1, duration: 0.5, ease: 'power2.inOut' }, start - 0.3).to(BG, { kids: 0, duration: 0.42, ease: 'power2.inOut' }, out);
    sfx('whoosh', start - 0.32, { dur: 0.5, gain: -3 }); sfx('sparkle', start + 0.05, { gain: -11, count: 8, dur: 0.9 });
    sfx('pop', tTitle - 0.6, { gain: -9 }); sfx('sparkle', tTitle, { gain: -10, count: 9, dur: 0.5 });
    sfx('whoosh', tMove - 0.3, { dur: 0.46, gain: -6 }); sfx('pop', tPlay, { gain: -8 });
    tl.to([lock, badge, intro], { opacity: 0, y: '-=50', duration: 0.3, ease: 'power2.in' }, out)
      .to(root.querySelectorAll('.abs > svg'), { opacity: 0, duration: 0.2 }, out)
      .to(ph.rig, { y: '+=700', duration: 0.38, ease: 'power3.in' }, out).to([stage, fx], { opacity: 0, duration: 0.3 }, out + 0.06);
  }, { lead: 0.35 });
})();
