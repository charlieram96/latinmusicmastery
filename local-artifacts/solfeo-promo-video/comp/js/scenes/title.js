/*
 * TITLE. The band comes in and the course gets its name.
 * A small brand bug then stays at the top of the frame for the rest of the film.
 */
(() => {
  const { tl, el, scene, BG, flash, sfx, W } = C;
  const MARK = `<svg viewBox="0 0 714 534" width="100%" height="100%"><defs><linearGradient id="mk" x1="832" y1="94" x2="-37" y2="524" gradientUnits="userSpaceOnUse"><stop stop-color="#FFA524"/><stop offset="1" stop-color="#FF324D"/></linearGradient></defs><path d="M138 271.8V383.2L357 492.5L485 414.5V533.7H576V254.5L357 385L138 271.8Z" fill="url(#mk)"/><path d="M0 533.2V0L91 54.5V442.9H142.8L238.6 489.5V533.2H0Z" fill="url(#mk)"/><path d="M138.8 212.5V84L359.9 219.5L714 1.5V534H622.5V172.1L357 330L138.8 212.5Z" fill="url(#mk)"/></svg>`;
  window.LMM_MARK = MARK;

  // fit a display line to an exact width by measuring it
  const fit = (node, width) => { node.style.fontSize = '200px'; const w = node.getBoundingClientRect().width; node.style.fontSize = (200 * width / w) + 'px'; };

  window.buildTitle = () => {
    const [start, end] = T.S.title;
    scene('title', [start, end], (root) => {
      // giant clef, barely there, drifting behind everything
      const clef = el('div', 'abs', root, '\uE050');
      Object.assign(clef.style, { fontFamily: 'Bravura', fontSize: '1500px', lineHeight: '1', left: '250px', top: '520px', color: 'rgba(255,196,130,.07)', filter: 'blur(3px)' });
      tl.fromTo(clef, { opacity: 0, scale: 1.25, rotate: -8 }, { opacity: 1, scale: 1, rotate: 0, duration: 1.6, ease: 'expo.out' }, start)
        .to(clef, { y: -60, rotate: 3, duration: end - start, ease: 'none' }, start);

      const block = el('div', 'abs', root); Object.assign(block.style, { left: '70px', width: W - 140 + 'px', top: '560px' });
      const tag = el('div', 'mono', block, '<span class="dot"></span>&nbsp;&nbsp;Curso de lectura musical');
      Object.assign(tag.style, { marginBottom: '34px', fontSize: '34px', color: 'var(--cream)' });
      const l1 = el('div', 'display', block, 'Solfeo'), l2 = el('div', 'display grad-text', block, 'Aplicado');
      [l1, l2].forEach(l => { l.style.display = 'inline-block'; l.style.whiteSpace = 'nowrap'; });
      fit(l1, W - 150); fit(l2, W - 150);
      l1.style.display = l2.style.display = 'block'; l2.style.marginTop = '-18px'; l2.style.paddingBottom = '24px';
      const sub = el('div', 'serif-i', block, 'Aprende a leer la música<br>como lees las palabras.');
      Object.assign(sub.style, { fontSize: '92px', marginTop: '26px', color: 'var(--cream)' });

      // slam in on the downbeat: masked rise with a little overshoot of the whole block
      const m1 = el('div', 'ln-mask', block), m2 = el('div', 'ln-mask', block);
      block.insertBefore(m1, l1); m1.appendChild(l1); block.insertBefore(m2, l2); m2.appendChild(l2);
      tl.fromTo(l1, { yPercent: 108 }, { yPercent: 0, duration: 0.7, ease: 'expo.out' }, start + 0.02)
        .fromTo(l2, { yPercent: 108 }, { yPercent: 0, duration: 0.75, ease: 'expo.out' }, start + 0.02 + T.BEAT * 0.5)
        .fromTo(block, { scale: 1.12 }, { scale: 1, duration: 1.4, ease: 'expo.out', transformOrigin: '50% 40%' }, start)
        .fromTo(tag, { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.6 }, start + 0.3);
      // the tagline arrives with the narrator, word by word
      const sw = new SplitText(sub, { type: 'words', wordsClass: 'wd' });
      const wt = T.VO.title2 || sw.words.map((_, i) => T.bar(1) - 0.2 + i * 0.3);
      sw.words.forEach((w, i) => tl.fromTo(w, { opacity: 0, y: 30, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.5, ease: 'power3.out' }, wt[i] - 0.08));
      // breathe with the band
      for (let b = 1; b < 8; b++) tl.fromTo(block, { scale: 1.012 }, { scale: 1, duration: 0.5, ease: 'power2.out', immediateRender: false }, start + b * T.BEAT);
      // leave: the block lifts away as the first phone rises
      tl.to(block, { y: -260, opacity: 0, filter: 'blur(12px)', duration: 0.5, ease: 'power3.in' }, end - 0.42)
        .to(clef, { opacity: 0, duration: 0.4 }, end - 0.4);

      sfx('whoosh', end - 0.5, { dur: 0.52, gain: -4 });
      tl.set(BG, { amber: 0.95, crimson: 0.8, plum: 0.5, ay: 0.42, cy: 0.95, pulse: 1, motes: 1, lines: 0 }, start)
        .to(BG, { amber: 0.62, crimson: 0.56, duration: 2.2, ease: 'power2.out' }, start + 0.05);
    });

    // persistent brand bug (from the first feature to the breakdown)
    const bug = el('div', 'abs', C.world); Object.assign(bug.style, { left: '0', right: '0', top: '176px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '18px', zIndex: 20 });
    bug.innerHTML = `<div style="width:54px;height:40px">${MARK.replace(/mk/g, 'mk2')}</div><div class="mono" style="font-size:25px;letter-spacing:.26em;color:var(--cream)">Solfeo Aplicado</div>`;
    gsap.set(bug, { autoAlpha: 0 });
    tl.fromTo(bug, { autoAlpha: 0, y: -20 }, { autoAlpha: 1, y: 0, duration: 0.6 }, end + 0.1).to(bug, { autoAlpha: 0, duration: 0.4 }, T.S.kids[0] - 0.3);
    window.BRAND_BUG = bug;
  };
})();
