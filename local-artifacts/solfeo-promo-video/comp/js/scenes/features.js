/*
 * FEATURES. Four things you do in the course, each shown on the real interface:
 * listen (the note lights up as it sounds), trace a sign with your finger,
 * conduct the bar, and test yourself.
 *
 * The screens are captures of the running platform. Everything that moves on top of them
 * (sounding notes, the traced stroke, the conductor's hand) is drawn here as vectors, placed
 * with the DOM measurements in js/ui-data.js so it lands exactly where the platform draws it.
 */
(() => {
  const { tl, el, svgEl, scene, BG, sfx, W, rand, frameHooks } = C;
  const U = window.UI;
  CustomEase.create('ictus', 'M0,0 C0.34,0.04 0.66,0.32 1,1');   // the hand falls into each beat

  // Put CSS point (cx, cy) of a device screen at frame point (fx, fy), at K frame px per CSS px.
  const at = (dev, cx, cy, K, fx = 540, fy = 1075) => ({ x: fx - K * (dev.pad + cx), y: fy - K * ((dev.padY ?? dev.pad) + cy), scale: K / dev.k });

  // A phone built at its largest on-screen size, so captures are never upscaled.
  function phone(parent, shots, kMax = 2.42) {
    const p = Phone.create(parent, { width: 416 * kMax, x: 0, y: 0 });
    p.rig.style.transformOrigin = '0 0';
    p.layers = shots.map((s, i) => { const l = p.layer(s); if (i) l.style.opacity = 0; return l; });
    gsap.set(p.rig, { autoAlpha: 0 });
    return p;
  }
  // The lesson as it looks in a browser window (a 900 x 1100 CSS px capture).
  function appWindow(parent, shots) {
    const VW = 900, VH = 1100, k = 3;
    const rig = el('div', 'abs', parent); Object.assign(rig.style, { left: '0', top: '0', width: VW * k + 'px', height: VH * k + 'px', perspective: '5200px', transformOrigin: '0 0' });
    const root = el('div', 'abs', rig); Object.assign(root.style, { inset: '0', transformOrigin: '50% 30%' });
    const body = el('div', 'abs', root); Object.assign(body.style, { inset: '0', borderRadius: 24 * k + 'px', overflow: 'hidden', background: '#100d0b', boxShadow: `0 0 0 ${0.7 * k}px rgba(255,236,214,.20), 0 ${30 * k}px ${60 * k}px ${-14 * k}px rgba(0,0,0,.9)` });
    const screen = el('div', 'abs', body); Object.assign(screen.style, { left: '0', top: '0', width: VW + 'px', height: VH + 'px', transformOrigin: '0 0', transform: `scale(${k})` });
    const layers = shots.map((src, i) => { const d = el('div', 'abs', screen); Object.assign(d.style, { inset: '0', backgroundImage: `url(${src})`, backgroundSize: '100% 100%', opacity: i ? 0 : 1 }); (window.PRELOAD = window.PRELOAD || []).push(src); return d; });
    gsap.set(rig, { autoAlpha: 0 });
    return { rig, root, body, screen, layers, k, pad: 0 };
  }
  // An svg laid over a region of a capture, in that region's own user units.
  const overlay = (dev, rect, vb) => { const s = svgEl('svg', { viewBox: vb, width: rect.w, height: rect.h }, dev.screen); Object.assign(s.style, { position: 'absolute', left: rect.x + 'px', top: rect.y + 'px', overflow: 'visible' }); return s; };
  // tap ripple in screen coordinates (works for the window too)
  const ripple = (dev, x, y, t, size = 60) => { const r = el('div', 'abs', dev.screen); Object.assign(r.style, { left: x - size / 2 + 'px', top: y - size / 2 + 'px', width: size + 'px', height: size + 'px', borderRadius: '50%', background: 'rgba(255,160,60,.5)', boxShadow: '0 0 0 2px rgba(255,170,80,.95)', opacity: 0 }); tl.fromTo(r, { opacity: 0.95, scale: 0.3 }, { opacity: 0, scale: 1.7, duration: 0.55, ease: 'power2.out', immediateRender: false }, t); };
  // a ring that opens from a point on the frame
  const ring = (parent, x, y, t, { size = 220, color = '255,160,70', dur = 0.8, width = 5 } = {}) => { const r = el('div', 'abs', parent); Object.assign(r.style, { left: x - size / 2 + 'px', top: y - size / 2 + 'px', width: size + 'px', height: size + 'px', borderRadius: '50%', boxShadow: `0 0 0 ${width}px rgba(${color},.95), 0 0 40px rgba(${color},.6)`, opacity: 0 }); tl.fromTo(r, { opacity: 1, scale: 0.25 }, { opacity: 0, scale: 1.5, duration: dur, ease: 'power2.out', immediateRender: false }, t); };
  // confetti in the brand colours, with a little gravity
  function confetti(parent, x, y, t, { n = 44, seed = 5, spread = 620, colors = ['#ffa524', '#ff7a2f', '#ff324d', '#f6eee3', '#83d6b4'] } = {}) {
    const r = rand(seed);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (r() - 0.5) * 2.5, d = spread * (0.35 + r() * 0.75), w = 12 + r() * 16, life = 1.0 + r() * 0.7;
      const p = el('div', 'abs', parent); Object.assign(p.style, { left: x - w / 2 + 'px', top: y - w / 2 + 'px', width: w + 'px', height: w * (r() > 0.5 ? 0.42 : 1) + 'px', borderRadius: r() > 0.6 ? '50%' : '3px', background: colors[i % colors.length], opacity: 0 });
      const dx = Math.cos(a) * d, up = Math.sin(a) * d;
      tl.fromTo(p, { x: 0, opacity: 1, rotation: 0 }, { x: dx, rotation: (r() - 0.5) * 900, duration: life, ease: 'power2.out', immediateRender: false }, t)
        .fromTo(p, { y: 0 }, { y: up, duration: life * 0.36, ease: 'power2.out', immediateRender: false }, t)
        .to(p, { y: up + 260 + r() * 360, duration: life * 0.64, ease: 'power1.in' }, t + life * 0.36)
        .to(p, { opacity: 0, duration: 0.3 }, t + life - 0.3);
    }
  }

  window.buildFeatures = () => scene('features', [T.S.f1[0], T.S.f4[1]], (root, start, end) => {
    const B = T.BEAT, S1 = T.S.f1[0], S2 = T.S.f2[0], S3 = T.S.f3[0], S4 = T.S.f4[0];
    const stage = el('div', 'abs', root); stage.style.inset = '0';
    stage.style.webkitMaskImage = stage.style.maskImage = 'linear-gradient(to bottom, transparent 598px, #000 652px)';   // devices fade out under the heading
    const fxLayer = el('div', 'abs', root); fxLayer.style.inset = '0';

    // ================= heading: 01 ESCUCHA ... 04 PONTE A PRUEBA =================
    const HEAD = [['Escucha', 'cada nota mientras se ilumina.'], ['Traza', 'cada signo con tu dedo.'], ['Marca', 'el compás y siente el pulso.'], ['Ponte a prueba', 'con quizzes y exámenes.']];
    const STARTS = [S1, S2, S3, S4, end];
    const head = el('div', 'abs', root); Object.assign(head.style, { left: '70px', top: '256px', width: W - 140 + 'px' });
    const row = el('div', '', head); Object.assign(row.style, { display: 'flex', alignItems: 'center', gap: '12px', height: '34px' });
    const idxMask = el('div', '', row); Object.assign(idxMask.style, { position: 'relative', width: '64px', height: '34px', overflow: 'hidden' });
    const idx = HEAD.map((_, i) => { const d = el('div', 'abs mono', idxMask, '0' + (i + 1)); Object.assign(d.style, { left: '0', top: '0', fontSize: '30px', lineHeight: '34px', letterSpacing: '.08em', color: 'var(--cream)' }); return d; });
    const fills = HEAD.map(() => { const s = el('div', '', row); Object.assign(s.style, { position: 'relative', width: '92px', height: '6px', borderRadius: '3px', background: 'rgba(246,238,227,.18)', overflow: 'hidden' }); const f = el('div', 'abs', s); Object.assign(f.style, { inset: '0', background: 'var(--grad)', transformOrigin: '0 50%' }); return f; });
    const beatsEl = el('div', '', row); Object.assign(beatsEl.style, { marginLeft: 'auto', display: 'flex', gap: '26px', opacity: 0 });
    const beatNum = [1, 2, 3, 4].map(n => { const d = el('div', 'display', beatsEl, String(n)); Object.assign(d.style, { fontSize: '50px', lineHeight: '34px', color: 'rgba(246,238,227,.3)' }); return d; });
    const wordMask = el('div', '', head); Object.assign(wordMask.style, { position: 'relative', height: '156px', marginTop: '12px', overflow: 'hidden' });
    const words = HEAD.map(([w]) => { const d = el('div', 'abs display', wordMask, w); Object.assign(d.style, { left: '0', bottom: '4px', whiteSpace: 'nowrap', fontSize: '172px' }); const wd = d.getBoundingClientRect().width; if (wd > W - 140) d.style.fontSize = 172 * (W - 140) / wd + 'px'; return d; });
    const subBox = el('div', '', head); Object.assign(subBox.style, { position: 'relative', height: '76px', marginTop: '10px' });
    const subs = HEAD.map(([, s]) => { const d = el('div', 'abs serif-i', subBox, s); Object.assign(d.style, { left: '2px', top: '0', fontSize: '66px', whiteSpace: 'nowrap', color: 'var(--cream)' }); return d; });
    gsap.set([...words, ...idx], { yPercent: 112 }); gsap.set(subs, { opacity: 0 }); gsap.set(fills, { scaleX: 0 });
    tl.fromTo(row, { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.5 }, S1 - 0.1);
    HEAD.forEach((_, i) => {
      const t = STARTS[i], next = STARTS[i + 1];
      tl.fromTo(words[i], { yPercent: 112 }, { yPercent: 0, duration: 0.62, ease: 'expo.out' }, t - 0.02)
        .fromTo(idx[i], { yPercent: 112 }, { yPercent: 0, duration: 0.5, ease: 'expo.out' }, t - 0.02)
        .fromTo(subs[i], { opacity: 0, x: 26, filter: 'blur(8px)' }, { opacity: 1, x: 0, filter: 'blur(0px)', duration: 0.5 }, t + 0.26)
        .fromTo(fills[i], { scaleX: 0 }, { scaleX: 1, duration: next - t, ease: 'none' }, t)
        .to(words[i], { yPercent: -112, duration: 0.3, ease: 'power3.in' }, next - 0.31)
        .to(idx[i], { yPercent: -112, duration: 0.3, ease: 'power3.in' }, next - 0.31)
        .to(subs[i], { opacity: 0, x: -20, duration: 0.24, ease: 'power2.in' }, next - 0.3);
      if (i) sfx('whoosh', t - 0.34, { dur: 0.46, gain: -6, dir: i % 2 ? 1 : -1 });
    });
    tl.to(head, { opacity: 0, y: -40, duration: 0.3, ease: 'power2.in' }, end - 0.32);

    // device choreography shared by the three phones: rise through the frame into the close-up
    const enter = (dev, t, from, to, { dur = 1.0, tilt = 20, yaw = 0 } = {}) => {
      tl.set(dev.rig, { autoAlpha: 1 }, t)
        .fromTo(dev.rig, from, { ...to, duration: dur, ease: 'expo.out' }, t)
        .fromTo(dev.root, { rotateX: tilt, rotateY: yaw }, { rotateX: 0, rotateY: 0, duration: dur, ease: 'expo.out' }, t);
    };
    const leave = (dev, t, { dy = -760, dur = 0.42 } = {}) => {
      tl.to(dev.rig, { y: `+=${dy}`, duration: dur, ease: 'power3.in' }, t).to(dev.rig, { autoAlpha: 0, duration: dur * 0.8, ease: 'power2.in' }, t + dur * 0.2);
    };

    // ================= 01 · ESCUCHA =================
    {
      const win = appWindow(stage, ['assets/ui/f1-playing.jpg']);
      const F = U.f1, sv = overlay(win, F.svg, F.svg.vb);
      const defs = svgEl('defs', {}, sv), rg = svgEl('radialGradient', { id: 'f1glow' }, defs);
      svgEl('stop', { offset: '0', 'stop-color': '#ffb85c', 'stop-opacity': '0.9' }, rg); svgEl('stop', { offset: '0.4', 'stop-color': '#ff8a2a', 'stop-opacity': '0.32' }, rg); svgEl('stop', { offset: '1', 'stop-color': '#ff5a2a', 'stop-opacity': '0' }, rg);
      // first two bars of the lesson: [beat, length in beats]
      const SEQ = [[0, 0.5], [0.5, 0.5], [1, 1], [2, 0.5], [2.5, 0.5], [3, 1], [4, 2], [6, 0.5], [6.5, 0.5], [7, 1]];
      const MIDI = { Do: 60, Re: 62, Mi: 64, Fa: 65, Sol: 67, La: 69, Si: 71 };
      const sy = F.svg.y + 74 * F.svg.w / 545.28;                              // middle line of the first system
      const wide = at(win, 450, 0, 1.02, 540, 712), close = at(win, 304, sy, 3.0, 540, 1004), closeEnd = at(win, 432, sy, 3.12, 540, 1004);
      tl.set(win.rig, { autoAlpha: 1 }, S1 - 0.5)
        .fromTo(win.rig, at(win, 450, 0, 0.96, 540, 2000), { ...wide, duration: 0.66, ease: 'expo.out' }, S1 - 0.5)
        .fromTo(win.root, { rotateX: 30 }, { rotateX: 0, duration: 0.8, ease: 'expo.out' }, S1 - 0.5)
        .to(win.rig, { ...close, duration: 1.05, ease: 'power3.inOut' }, S1 + 0.16)
        .to(win.rig, { ...closeEnd, duration: S2 - 0.45 - (S1 + 1.21), ease: 'sine.inOut' }, S1 + 1.21);
      ripple(win, F.listen.x, F.listen.y, S1 - 0.16, 54);                    // press play
      sfx('tap', S1 - 0.16, { gain: -4 });
      SEQ.forEach(([b, len], i) => {
        const [name, cx, cy] = F.notes[i], t = S1 + b * B, dur = len * B, syl = name.replace(/\d+$/, ''), hollow = len >= 2;
        const glow = svgEl('circle', { cx, cy, r: 34, fill: 'url(#f1glow)', opacity: 0 }, sv); glow.style.mixBlendMode = 'screen';
        const g = svgEl('g', { opacity: 0 }, sv);
        svgEl('rect', { x: cx - 12, y: cy - 23, width: 24, height: 40, rx: 6, fill: '#ff820044' }, g);
        svgEl('ellipse', { cx, cy, rx: 4.6, ry: 3.2, transform: `rotate(-18 ${cx} ${cy})`, fill: hollow ? 'none' : F.accent, stroke: F.accent, 'stroke-width': 1.5 }, g);
        svgEl('circle', { cx, cy, r: 10, fill: 'none', stroke: '#f58215', 'stroke-width': 2 }, g);
        const label = svgEl('text', { x: cx, y: cy + 23, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: F.green, 'font-family': 'Inter, sans-serif' }, g); label.textContent = syl;
        gsap.set(label, { svgOrigin: `${cx} ${cy + 20}` });
        tl.set(g, { opacity: 1 }, t).to(g, { opacity: 0, duration: 0.07 }, t + dur - 0.07)
          .fromTo(label, { opacity: 0.3, y: 3, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.18, ease: 'power1.out' }, t)
          .fromTo(glow, { opacity: 0 }, { opacity: 1, duration: 0.05, ease: 'none' }, t).to(glow, { opacity: 0, duration: Math.max(0.3, dur + 0.25), ease: 'power2.out' }, t + 0.05);
        sfx('note', t, { midi: MIDI[syl], dur: Math.max(0.7, dur + 0.5), gain: -4, bright: 0.88, pan: -0.25 + 0.5 * i / 9 });
      });
      leave(win, S2 - 0.42, { dy: -900 });
    }

    // ================= 02 · TRAZA =================
    {
      const ph = phone(stage, ['assets/ui/f2-base.jpg']), F = U.f2;
      const cx = F.svg.x + F.svg.w / 2, cy = F.svg.y + F.svg.h / 2;
      const close = at(ph, 195, cy, 2.3, 540, 1078), closeEnd = at(ph, 195, cy, 2.4, 540, 1078);
      enter(ph, S2 - 0.3, at(ph, 195, 0, 2.0, 540, 2060), close, { yaw: -9 });
      tl.to(ph.rig, { ...closeEnd, duration: S3 - 0.42 - (S2 + 0.75), ease: 'none' }, S2 + 0.72);
      const sv = overlay(ph, F.svg, F.svg.vb);
      const defs = svgEl('defs', {}, sv), fl = svgEl('filter', { id: 'f2blur', x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs); svgEl('feGaussianBlur', { stdDeviation: 7 }, fl);
      const glowP = svgEl('path', { d: F.path, fill: 'none', stroke: '#ff8a2a', 'stroke-width': 14, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', filter: 'url(#f2blur)', opacity: 0.75 }, sv);
      const drawP = svgEl('path', { d: F.path, fill: 'none', stroke: '#f58213', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, sv);
      const L = drawP.getTotalLength();
      [glowP, drawP].forEach(p => { p.style.strokeDasharray = `${L} ${L}`; p.style.strokeDashoffset = L; });
      const fingerAt = svgEl('g', {}, sv), finger = svgEl('g', { opacity: 0 }, fingerAt);      // outer follows the path, inner scales
      svgEl('circle', { r: 56, fill: 'rgba(255,255,255,.16)' }, finger); svgEl('circle', { r: 36, fill: 'rgba(255,255,255,.36)', stroke: 'rgba(255,255,255,.96)', 'stroke-width': 4 }, finger);
      const p0 = drawP.getPointAtLength(0), touch = svgEl('circle', { cx: p0.x, cy: p0.y, r: 40, fill: 'none', stroke: 'rgba(255,255,255,.9)', 'stroke-width': 4, opacity: 0 }, sv); gsap.set(touch, { svgOrigin: `${p0.x} ${p0.y}` });   // touch-down
      gsap.set(finger, { svgOrigin: '0 0' });
      const pct = el('div', 'abs', ph.screen, '0%');
      Object.assign(pct.style, { left: F.pct.x + 'px', top: F.pct.y + 'px', width: F.pct.w + 'px', height: F.pct.h + 'px', lineHeight: F.pct.h + 'px', textAlign: 'center', font: "400 16px Inter, sans-serif", color: 'rgb(244,239,233)' });
      const st = { p: 0 };
      frameHooks.push(() => {
        const d = L * st.p, pt = drawP.getPointAtLength(d);
        drawP.style.strokeDashoffset = glowP.style.strokeDashoffset = L - d;
        fingerAt.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
        pct.textContent = Math.round(st.p * 100) + '%';
      });
      const t0 = S2 + 1.0, tDone = S2 + 6 * B, tEnd = tDone - 0.06;          // the stroke closes on a beat
      tl.fromTo(touch, { opacity: 0.9, scale: 0.5 }, { opacity: 0, scale: 2.4, duration: 0.6, ease: 'power2.out', immediateRender: false }, t0 - 0.1)
        .fromTo(finger, { opacity: 0, scale: 1.7 }, { opacity: 1, scale: 1, duration: 0.26, ease: 'power2.out' }, t0 - 0.3)
        .fromTo(st, { p: 0 }, { p: 1, duration: tEnd - t0, ease: 'sine.inOut' }, t0)
        .to(finger, { opacity: 0, scale: 1.6, duration: 0.3, ease: 'power2.out' }, tEnd + 0.02)
        .to(drawP, { stroke: '#ffd9a0', duration: 0.1, ease: 'none' }, tDone).to(drawP, { stroke: '#f58213', duration: 0.7 }, tDone + 0.1)
        .fromTo(glowP, { opacity: 0.75 }, { opacity: 1, duration: 0.1, ease: 'none', immediateRender: false }, tDone).to(glowP, { opacity: 0.6, duration: 0.8 }, tDone + 0.1)
        .to(pct, { color: '#ffad55', scale: 1.5, duration: 0.14, ease: 'power2.out' }, tDone).to(pct, { scale: 1.15, duration: 0.5, ease: 'power2.out' }, tDone + 0.14)
        .fromTo(ph.aura, { opacity: 0 }, { opacity: 1, duration: 0.12, ease: 'none' }, tDone).to(ph.aura, { opacity: 0.25, duration: 0.9 }, tDone + 0.12);
      ring(fxLayer, 540 + (F.svg.x + (268 - 100) * F.svg.w / 700 - 195) * 2.38, 1078, tDone, { size: 460, dur: 0.9 });   // opens from the clef
      sfx('tap', t0 - 0.12, { gain: -5 }); sfx('scratch', t0, { dur: tEnd - t0, gain: -7, from: -0.35, to: 0.35 });
      sfx('chime', tDone, { gain: -7, notes: [76, 79, 84] }); sfx('sparkle', tDone + 0.05, { gain: -12, count: 7, dur: 0.6 });
      leave(ph, S3 - 0.42);
    }

    // ================= 03 · MARCA =================
    {
      const ph = phone(stage, ['assets/ui/f3-base.jpg'], 2.96), F = U.f3;
      const cy = F.rect.y + F.rect.h / 2;                                    // full-bleed close-up on the diagram
      const close = at(ph, 195, cy, 2.82, 540, 1140), closeEnd = at(ph, 195, cy, 2.94, 540, 1140);
      enter(ph, S3 - 0.3, at(ph, 195, 0, 2.3, 540, 2080), close, { yaw: 9 });
      tl.to(ph.rig, { ...closeEnd, duration: S4 - 0.42 - (S3 + 0.75), ease: 'none' }, S3 + 0.72);
      const sv = overlay(ph, F.rect, F.vb);
      const strokes = F.polylines.map(s => s.trim().split(/\s+/).map(p => p.split(',').map(Number)));
      const lines = strokes.map(pts => { const p = svgEl('polyline', { points: pts.map(q => q.join(',')).join(' '), fill: 'none', stroke: '#f58215', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0 }, sv); const L = p.getTotalLength(); p.style.strokeDasharray = `${L} ${L}`; p._L = L; return p; });
      const dots = strokes.map(pts => { const [x, y] = pts[pts.length - 1]; const c = svgEl('circle', { cx: x, cy: y, r: 9, fill: '#f58215', opacity: 0 }, sv); gsap.set(c, { svgOrigin: `${x} ${y}` }); return c; });
      // each numbered arrival lights up as a badge (drawn over the diagram's own numerals)
      const BADGE = [[199.5, 212.5], [45.7, 115.6], [344.7, 100.3], [199.7, 14.4]];
      const badges = BADGE.map(([x, y], i) => { const g = svgEl('g', { opacity: 0 }, sv); svgEl('circle', { cx: x, cy: y, r: 15, fill: '#f58215' }, g); svgEl('circle', { cx: x, cy: y, r: 15, fill: 'none', stroke: '#ffd9a0', 'stroke-width': 1.6 }, g); const t = svgEl('text', { x, y: y + 6.4, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#1a0d05', 'font-family': 'Inter, sans-serif' }, g); t.textContent = i + 1; gsap.set(g, { svgOrigin: `${x} ${y}` }); return g; });
      const hand = svgEl('g', { opacity: 0 }, sv), handIn = svgEl('g', { transform: 'scale(1.9)' }, hand); handIn.innerHTML = F.hand;
      hand.style.filter = 'drop-shadow(0 3px 5px rgba(0,0,0,.55))';
      // strokes in the order they are conducted here: 3, 4 | 1, 2, 3, 4  (each arrives on a beat)
      const ORDER = [2, 3, 0, 1, 2, 3], first = S3 + 1 * B;                  // first stroke leaves on beat 2, arrives on beat 3
      const st = { u: 0 }, ease = gsap.parseEase('ictus');
      frameHooks.push(() => {
        const k = Math.min(ORDER.length - 1, Math.floor(st.u)), p = ease(Math.min(1, st.u - k)), pts = strokes[ORDER[k]];
        const f = p * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), a = pts[i], b = pts[i + 1], m = f - i;
        hand.setAttribute('transform', `translate(${a[0] + (b[0] - a[0]) * m} ${a[1] + (b[1] - a[1]) * m})`);
        lines.forEach((ln, j) => { ln.style.strokeDashoffset = j === ORDER[k] ? ln._L * (1 - p) : ln._L; });
      });
      tl.fromTo(hand, { opacity: 0 }, { opacity: 1, duration: 0.3 }, first - 0.34)
        .fromTo(st, { u: 0 }, { u: ORDER.length, duration: ORDER.length * B, ease: 'none' }, first)
        .to(hand, { opacity: 0, duration: 0.25 }, first + ORDER.length * B + 0.2)
        .fromTo(beatsEl, { opacity: 0 }, { opacity: 1, duration: 0.4 }, S3 + 0.3).to(beatsEl, { opacity: 0, duration: 0.25 }, S4 - 0.32);
      ORDER.forEach((s, j) => {
        const t0 = first + j * B, hit = t0 + B, n = beatNum[s];
        tl.set(lines[s], { opacity: 1 }, t0).to(lines[s], { opacity: 0, duration: 0.3, ease: 'power1.in' }, hit + 0.05)
          .fromTo(dots[s], { opacity: 1, scale: 0.6 }, { opacity: 0, scale: 3.2, duration: 0.5, ease: 'power2.out', immediateRender: false }, hit)
          .fromTo(badges[s], { opacity: 1, scale: 0.4 }, { scale: 1, duration: 0.3, ease: 'back.out(3)', immediateRender: false }, hit).to(badges[s], { opacity: 0, duration: 0.3, ease: 'power1.in' }, hit + B * 0.95)
          .fromTo(n, { color: '#ffa524', scale: 1.5 }, { color: 'rgba(246,238,227,.3)', scale: 1, duration: 0.55, ease: 'power2.out', immediateRender: false }, hit)
          .fromTo(ph.aura, { opacity: s === 0 ? 0.9 : 0.5 }, { opacity: 0.12, duration: 0.5, ease: 'power2.out', immediateRender: false }, hit);
        sfx('clave', hit, { gain: s === 0 ? 0.5 : -3, f: s === 0 ? 1640 : 1320 });
      });
      leave(ph, S4 - 0.42);
    }

    // ================= 04 · PONTE A PRUEBA =================
    {
      const ph = phone(stage, ['assets/ui/f4-idle.jpg', 'assets/ui/f4-selected.jpg', 'assets/ui/f4-feedback.jpg', 'assets/ui/f4-result.jpg']);
      const [idle, selected, feedback, result] = ph.layers, A = U.f4.opts[0];
      const q = at(ph, 195, 548, 2.16, 540, 1118), q2 = at(ph, 195, 548, 2.22, 540, 1118), res = at(ph, 195, 398, 2.13, 540, 1080), res2 = at(ph, 195, 398, 2.18, 540, 1077);
      const tTap = S4 + 2 * B - 0.1, tOk = S4 + 4 * B, tRes = S4 + 6 * B;
      enter(ph, S4 - 0.3, at(ph, 195, 0, 1.9, 540, 2060), q, { yaw: -9 });
      tl.to(ph.rig, { ...q2, duration: tRes - 0.12 - (S4 + 0.75), ease: 'none' }, S4 + 0.72);
      // choose the answer
      Phone.tap(tl, ph, A.x + A.w * 0.42, A.y + A.h / 2, tTap);
      tl.set(selected, { opacity: 1 }, tTap + 0.07);
      sfx('tap', tTap, { gain: -3 });
      // correct!
      const good = el('div', 'abs', ph.screen); Object.assign(good.style, { inset: '0', background: 'radial-gradient(70% 45% at 50% 62%, rgba(110,231,170,.42), rgba(110,231,170,0))', opacity: 0, mixBlendMode: 'screen' });
      tl.set(feedback, { opacity: 1 }, tOk)                                  // the app reflows here, so cut on the beat
        .fromTo(good, { opacity: 0 }, { opacity: 1, duration: 0.1, ease: 'none' }, tOk).to(good, { opacity: 0, duration: 0.8, ease: 'power2.out' }, tOk + 0.1)
        .fromTo(ph.root, { scale: 1.025 }, { scale: 1, duration: 0.6, ease: 'power3.out', immediateRender: false }, tOk);
      ring(fxLayer, 540, 1118 - (548 - 464) * 2.2, tOk, { size: 300, color: '110,231,170', dur: 0.8, width: 4 });
      sfx('chime', tOk, { gain: -5 });
      // the result: 100 %
      const white = el('div', 'abs', ph.screen); Object.assign(white.style, { inset: '0', background: 'rgba(255,236,214,.85)', opacity: 0 });
      tl.set(result, { opacity: 1 }, tRes)
        .fromTo(white, { opacity: 0.7 }, { opacity: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, tRes)
        .to(ph.rig, { ...res, duration: 0.7, ease: 'expo.out' }, tRes - 0.12)
        .to(ph.rig, { ...res2, duration: end - 0.4 - (tRes + 0.58), ease: 'none' }, tRes + 0.58)
        .fromTo(ph.aura, { opacity: 0 }, { opacity: 1, duration: 0.12, ease: 'none' }, tRes).to(ph.aura, { opacity: 0.3, duration: 1.0 }, tRes + 0.12);
      confetti(fxLayer, 540, 1080 - (398 - 288) * 2.13, tRes + 0.02);
      ring(fxLayer, 540, 1080 - (398 - 288) * 2.13, tRes, { size: 420, dur: 0.9 });
      sfx('pop', tRes, { gain: -6 }); sfx('sparkle', tRes + 0.04, { gain: -9, count: 11, dur: 0.8 });
      leave(ph, end - 0.4, { dy: 900 });
    }

    // ================= light =================
    tl.to(BG, { amber: 0.5, crimson: 0.42, plum: 0.5, ax: 0.5, ay: 0.6, cy: 0.98, duration: 0.8 }, S1 - 0.3)
      .to(BG, { amber: 0.62, crimson: 0.34, plum: 0.35, ax: 0.62, duration: 0.8 }, S2 - 0.3)
      .to(BG, { amber: 0.4, crimson: 0.52, plum: 0.6, ax: 0.38, duration: 0.8 }, S3 - 0.3)
      .to(BG, { amber: 0.56, crimson: 0.4, plum: 0.45, ax: 0.5, duration: 0.8 }, S4 - 0.3);
  }, { lead: 0.55 });
})();
