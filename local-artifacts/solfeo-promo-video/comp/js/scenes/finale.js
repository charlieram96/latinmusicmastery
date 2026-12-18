/*
 * FINALE. The band returns on the downbeat: "YA LEES MÚSICA." Then the platform itself
 * as a moving wall of real screens, the course lockup, and the call to action on the last hit.
 */
(() => {
  const { tl, el, scene, BG, flash, sfx, W, H, rand } = C;
  const fitTo = (node, width) => { node.style.display = 'inline-block'; node.style.whiteSpace = 'nowrap'; node.style.fontSize = '200px'; const w = node.getBoundingClientRect().width; node.style.fontSize = (200 * width / w) + 'px'; node.style.display = 'block'; };
  const masked = (parent, cls, txt) => { const m = el('div', 'ln-mask', parent); const d = el('div', cls, m, txt); return d; };

  window.buildFinale = () => scene('finale', T.S.finale, (root, start, end) => {
    const b17 = T.bar(17), b18 = T.bar(18), HIT = T.HIT, [vSolfeo, vLmm, vHoy] = T.VO.cta;

    // ---------- wall of real screens (behind everything) ----------
    const wall = el('div', 'abs', root); Object.assign(wall.style, { inset: '-12% -24%', perspective: '1800px', opacity: 0 });
    const plane = el('div', 'abs', wall); Object.assign(plane.style, { inset: '0', transformStyle: 'preserve-3d', transform: 'rotateX(16deg) rotateZ(-9deg) scale(1.08)' });
    const shots = window.UI_WALL || [];
    const colsEl = [];
    if (shots.length) {
      const COLS = 4, CW = 372, GAP = 30, CH = CW * 844 / 390, colW = COLS * CW + (COLS - 1) * GAP;
      const planeW = W * 1.48, x0 = (planeW - colW) / 2;
      for (let c = 0; c < COLS; c++) {
        const col = el('div', 'abs', plane); Object.assign(col.style, { left: x0 + c * (CW + GAP) + 'px', top: '-520px', width: CW + 'px' });
        for (let r = 0; r < 4; r++) {
          const src = shots[(c * 3 + r * 2 + c) % shots.length];
          const card = el('div', '', col); Object.assign(card.style, { width: CW + 'px', height: CH + 'px', marginBottom: GAP + 'px', borderRadius: '34px', backgroundImage: `url(${src})`, backgroundSize: 'cover', backgroundPosition: 'top center', boxShadow: '0 0 0 2px rgba(255,236,214,.10), 0 40px 80px -30px rgba(0,0,0,.8)' });
          (window.PRELOAD = window.PRELOAD || []).push(src);
        }
        colsEl.push(col);
        const dir = c % 2 ? 1 : -1;
        tl.fromTo(col, { y: dir > 0 ? -420 : 0 }, { y: dir > 0 ? 0 : -420, duration: end - b17 + 0.6, ease: 'none' }, b17 - 0.6);
      }
    }
    const veil = el('div', 'abs', root); Object.assign(veil.style, { inset: '0', background: 'radial-gradient(96% 66% at 50% 46%, rgba(12,9,7,.93) 0%, rgba(12,9,7,.8) 55%, rgba(12,9,7,.5) 100%)', opacity: 0 });
    tl.to(wall, { opacity: 0.85, duration: 0.7, ease: 'power2.out' }, b17 - 0.45).to(veil, { opacity: 1, duration: 0.7 }, b17 - 0.45)
      .fromTo(plane, { scale: 1.3 }, { scale: 1.08, duration: 1.6, ease: 'expo.out' }, b17 - 0.45)
      .to(wall, { opacity: 0.34, filter: 'blur(9px)', duration: 0.5, ease: 'power2.out' }, HIT);

    // ---------- "YA LEES MÚSICA." ----------
    const hero = el('div', 'abs', root); Object.assign(hero.style, { left: '70px', width: W - 140 + 'px', top: '520px', transformOrigin: '50% 45%' });
    const h1 = masked(hero, 'display', 'Ya lees'), h2 = masked(hero, 'display grad-text', 'Música.');
    fitTo(h1, W - 150); fitTo(h2, W - 150);
    { const pad = parseFloat(h2.style.fontSize) * 0.17; h2.style.paddingTop = pad + 'px'; h2.parentNode.style.marginTop = 22 - pad + 'px'; }   // the accent of MÚSICA needs room inside the gradient's own box
    const hs = el('div', 'serif-i', hero, 'Y ya no hay vuelta atrás.');
    Object.assign(hs.style, { fontSize: '98px', marginTop: '34px', color: 'var(--cream)', whiteSpace: 'nowrap', display: 'inline-block' });
    { const w = hs.offsetWidth; if (w > W - 140) hs.style.fontSize = 98 * (W - 140) / w + 'px'; hs.style.display = 'block'; }
    tl.fromTo(h1, { yPercent: 108 }, { yPercent: 0, duration: 0.6, ease: 'expo.out' }, start + 0.01)
      .fromTo(h2, { yPercent: 108 }, { yPercent: 0, duration: 0.65, ease: 'expo.out' }, start + T.BEAT * 0.98)
      .fromTo(hero, { scale: 1.14 }, { scale: 1, duration: 1.5, ease: 'expo.out' }, start)
      .fromTo(hs, { opacity: 0, y: 30, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.6 }, start + T.BEAT * 2.2);
    for (let b = 2; b < 4; b++) tl.fromTo(hero, { scale: 1.014 }, { scale: 1, duration: 0.5, ease: 'power2.out', immediateRender: false }, start + b * T.BEAT);
    tl.to(hero, { y: -240, opacity: 0, filter: 'blur(12px)', duration: 0.45, ease: 'power3.in' }, b17 - 0.42);
    flash(start, { peak: 0.5, out: 0.7 });
    sfx('boom', start, { gain: -5 });
    // sparks: the notes of the staff scatter when the band lands
    const r = rand(77);
    for (let i = 0; i < 26; i++) {
      const p = el('div', 'abs', root), a = r() * Math.PI * 2, d = 500 + r() * 900, s = 10 + r() * 22;
      Object.assign(p.style, { left: W / 2 - s / 2 + 'px', top: 890 - s / 2 + 'px', width: s + 'px', height: s * 0.72 + 'px', borderRadius: '50%', background: r() > 0.5 ? '#ffb347' : '#ff7a2f', boxShadow: '0 0 24px rgba(255,150,60,.8)', opacity: 0, transform: 'rotate(-20deg)' });
      tl.fromTo(p, { x: 0, y: 0, opacity: 1, scale: 1 }, { x: Math.cos(a) * d, y: Math.sin(a) * d, opacity: 0, scale: 0.3, duration: 0.9 + r() * 0.5, ease: 'power3.out' }, start);
    }

    // ---------- course lockup ----------
    const lock = el('div', 'abs', root); Object.assign(lock.style, { left: '110px', width: W - 220 + 'px', top: '430px', textAlign: 'center', transformOrigin: '50% 40%' });
    const tag = el('div', 'mono', lock, '<span class="dot"></span>&nbsp;&nbsp;Curso completo de lectura musical');
    Object.assign(tag.style, { fontSize: '29px', marginBottom: '30px', color: 'var(--cream)', whiteSpace: 'nowrap' });
    const t1 = masked(lock, 'display', 'Solfeo'), t2 = masked(lock, 'display grad-text', 'Aplicado');
    fitTo(t1, W - 240); fitTo(t2, W - 240); t2.parentNode.style.marginTop = '-6px';
    const by = el('div', '', lock); Object.assign(by.style, { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '26px', marginTop: '44px' });
    by.innerHTML = `<span class="serif-i" style="font-size:70px;color:var(--cream)">de</span><img src="assets/img/lmm-horizontal.svg" style="height:76px;display:block">`;
    (window.PRELOAD = window.PRELOAD || []).push('assets/img/lmm-horizontal.svg');
    const facts = el('div', 'mono', lock, '10 módulos&nbsp;·&nbsp;132 clases&nbsp;·&nbsp;Clásico + Infantil');
    Object.assign(facts.style, { fontSize: '28px', marginTop: '46px', letterSpacing: '.07em', whiteSpace: 'nowrap', color: 'var(--cream)' });
    tl.set(lock, { autoAlpha: 0 }, 0).set(lock, { autoAlpha: 1 }, b17 - 0.1)
      .fromTo(tag, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5 }, b17 + 0.05)
      .fromTo(t1, { yPercent: 108 }, { yPercent: 0, duration: 0.65, ease: 'expo.out' }, b17)
      .fromTo(t2, { yPercent: 108 }, { yPercent: 0, duration: 0.7, ease: 'expo.out' }, b17 + T.BEAT * 0.5)
      .fromTo(by, { opacity: 0, y: 30, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.6 }, vLmm - 0.12)
      .fromTo(facts, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5 }, b18)
      .fromTo(lock, { scale: 1 }, { scale: 1.035, duration: HIT - b17, ease: 'none', immediateRender: false }, b17);
    sfx('whoosh', b17 - 0.36, { dur: 0.52, gain: -2 });

    // ---------- the last hit: call to action ----------
    tl.to(lock, { y: -64, scale: 0.86, duration: 0.5, ease: 'expo.out' }, HIT);
    const cta = el('div', 'abs', root); Object.assign(cta.style, { left: '0', right: '0', top: '1184px', display: 'flex', flexDirection: 'column', alignItems: 'center' });
    const ring = el('div', 'abs', cta); Object.assign(ring.style, { left: '50%', top: '86px', width: '660px', height: '172px', marginLeft: '-330px', marginTop: '-86px', borderRadius: '999px', boxShadow: '0 0 0 3px rgba(255,160,70,.9)', opacity: 0 });
    const pill = el('div', '', cta); Object.assign(pill.style, { height: '172px', padding: '0 74px 0 82px', borderRadius: '999px', background: 'var(--grad)', display: 'flex', alignItems: 'center', gap: '30px', boxShadow: '0 30px 80px -20px rgba(255,90,50,.75), inset 0 2px 0 rgba(255,255,255,.35)' });
    pill.innerHTML = `<span class="display" style="font-size:104px;color:#1a0d05;letter-spacing:.005em;line-height:1;padding-top:6px">Empieza hoy</span><svg width="64" height="64" viewBox="0 0 64 64"><path d="M8 32h44M36 14l18 18-18 18" fill="none" stroke="#1a0d05" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const url = el('div', '', cta, 'LatinMusicMastery.com');
    Object.assign(url.style, { fontFamily: 'var(--f-body)', fontWeight: 700, fontSize: '60px', letterSpacing: '-.01em', marginTop: '46px', color: 'var(--cream)' });
    // the address is on screen from bar 18, under the lockup; on the last hit it steps down to make room for the button
    const urlUp = lock.offsetTop + lock.offsetHeight + 62 - (1184 + 172 + 46);
    tl.set(cta, { autoAlpha: 0 }, 0).set(cta, { autoAlpha: 1 }, b18 - 0.02)
      .fromTo(pill, { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.55, ease: 'back.out(2.1)' }, HIT)
      .fromTo(ring, { opacity: 0.9, scale: 1 }, { opacity: 0, scale: 1.55, duration: 0.9, ease: 'power2.out', immediateRender: false }, HIT + 0.02)
      .fromTo(url, { opacity: 0, y: urlUp + 26 }, { opacity: 1, y: urlUp, duration: 0.6 }, b18 + 0.3)
      .to(url, { y: 0, duration: 0.55, ease: 'expo.out' }, HIT)
      .fromTo(pill, { scale: 1 }, { scale: 1.035, duration: 0.5, yoyo: true, repeat: 1, ease: 'sine.inOut', immediateRender: false }, vHoy + 0.05);
    flash(HIT, { peak: 0.6, out: 0.8 });
    sfx('impact', HIT, { gain: -8 });
    sfx('bell', vHoy - 0.05, { midi: 84, gain: -6 });

    // ---------- light ----------
    tl.set(BG, { amber: 1.0, crimson: 0.86, plum: 0.55, pulse: 1, motes: 1, ax: 0.5, ay: 0.44, cy: 0.96, lines: 0 }, start)
      .to(BG, { amber: 0.66, crimson: 0.6, duration: 2.0, ease: 'power2.out' }, start + 0.05)
      .to(BG, { amber: 0.5, crimson: 0.5, duration: 0.6 }, b17)
      .set(BG, { amber: 0.95, crimson: 0.8 }, HIT).to(BG, { amber: 0.55, crimson: 0.5, pulse: 0, ay: 0.6, duration: 1.8, ease: 'power2.out' }, HIT + 0.02);
  });
})();
