/*
 * PATH. The size of the course, in three beats that follow the narrator:
 * "Diez módulos." -> "Más de ciento treinta clases." -> "Desde cero."
 * Module names and class counts are the course's own (132 classes in 10 modules).
 */
(() => {
  const { tl, el, scene, BG, sfx, W } = C;
  const MODULES = [
    ['Elementos de la notación musical', 7], ['Pulso, compás y lectura inicial', 7], ['Alturas, tonos e intervalos', 12],
    ['Escalas, tonalidad y arpegios', 17], ['Ritmo y métrica musical', 9], ['Lectura musical progresiva', 3],
    ['Expresión, articulación y agógica', 7], ['Repeticiones, saltos y abreviaturas', 5], ['Aplicando las claves musicales', 4],
    ['Repertorio: 60 lecciones de entonación', 61],
  ];

  window.buildPath = () => scene('path', T.S.path, (root, start, end) => {
    const [tA, tB, tC] = [start, T.VO.path[1] - 0.12, T.VO.path[2] - 0.1];
    const stage = el('div', 'abs', root); Object.assign(stage.style, { inset: '0', transformOrigin: '50% 45%' });

    // ---------- A + B share one block: label, a giant numeral, its unit ----------
    const blk = el('div', 'abs', stage); Object.assign(blk.style, { left: '70px', top: '318px', width: W - 140 + 'px' });
    const tag = el('div', 'mono', blk, '<span class="dot"></span>&nbsp;&nbsp;Ruta de aprendizaje');
    Object.assign(tag.style, { fontSize: '32px', marginBottom: '6px', color: 'var(--cream)' });
    const numMask = el('div', 'abs', blk); Object.assign(numMask.style, { left: '-14px', top: '44px', width: W - 100 + 'px', height: '470px', overflow: 'hidden' });
    const mkNum = txt => { const n = el('div', 'abs display grad-text', numMask, txt); Object.assign(n.style, { left: '14px', top: '-6px', fontSize: '560px', lineHeight: '0.86', letterSpacing: '-0.02em', whiteSpace: 'nowrap', paddingRight: '20px' }); return n; };
    const n10 = mkNum('10'), n130 = mkNum('<span style="font-size:.62em;vertical-align:.3em;margin-right:.02em">+</span><span class="cnt">130</span>');
    const cnt = n130.querySelector('.cnt');
    const unitMask = el('div', 'abs', blk); Object.assign(unitMask.style, { left: '0', top: '484px', width: '100%', height: '214px', overflow: 'hidden' });
    const mkUnit = txt => { const u = el('div', 'abs display', unitMask, txt); Object.assign(u.style, { left: '0', top: '46px', fontSize: '178px', letterSpacing: '0.005em' }); return u; };
    const uMod = mkUnit('Módulos'), uCls = mkUnit('Clases');

    tl.fromTo(tag, { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.5 }, tA + 0.05)
      .fromTo(n10, { yPercent: 104 }, { yPercent: 0, duration: 0.7, ease: 'expo.out' }, tA)
      .fromTo(uMod, { yPercent: 135 }, { yPercent: 0, duration: 0.7, ease: 'expo.out' }, tA + 0.14)
      .fromTo(stage, { scale: 1.1 }, { scale: 1, duration: 1.3, ease: 'expo.out' }, tA);
    sfx('whoosh', tA - 0.3, { dur: 0.5, gain: -2 }); sfx('boom', tA, { gain: -9 });

    // module list: the real names, numbered, a highlight running down them
    const list = el('div', 'abs', stage); Object.assign(list.style, { left: '70px', top: '1046px', width: W - 140 + 'px' });
    const rows = MODULES.map(([name], i) => {
      const r = el('div', '', list); Object.assign(r.style, { display: 'flex', alignItems: 'baseline', gap: '26px', height: '50px', borderTop: '1.5px solid rgba(246,238,227,.11)', paddingTop: '9px' });
      r.innerHTML = `<span style="font-family:var(--f-mono);font-weight:500;font-size:22px;letter-spacing:.12em;color:var(--amber);width:44px">${String(i + 1).padStart(2, '0')}</span><span style="font-family:var(--f-body);font-weight:600;font-size:31px;letter-spacing:-.005em;color:var(--cream);white-space:nowrap">${name}</span>`;
      return r;
    });
    rows.forEach((r, i) => {
      tl.fromTo(r, { opacity: 0, x: 60 }, { opacity: 0.5, x: 0, duration: 0.5, ease: 'expo.out' }, tA + 0.22 + i * 0.045)
        .to(r, { opacity: 1, duration: 0.08, ease: 'none' }, tA + 0.5 + i * 0.045).to(r, { opacity: 0.5, duration: 0.2, ease: 'power1.out' }, tA + 0.5 + i * 0.045 + 0.1);
    });
    for (let i = 0; i < 10; i += 3) sfx('tick', tA + 0.5 + i * 0.045, { f: 1500 + i * 90, gain: -13, pan: -0.3 });

    // ---------- B: 10 -> +130, and every class becomes a light ----------
    tl.to(n10, { yPercent: -104, duration: 0.5, ease: 'expo.inOut' }, tB - 0.1)
      .fromTo(n130, { yPercent: 104 }, { yPercent: 0, duration: 0.55, ease: 'expo.out' }, tB + 0.02)
      .to(uMod, { yPercent: -150, duration: 0.5, ease: 'expo.inOut' }, tB - 0.04)
      .fromTo(uCls, { yPercent: 135 }, { yPercent: 0, duration: 0.55, ease: 'expo.out' }, tB + 0.1);
    const count = { v: 10 };
    tl.fromTo(count, { v: 10 }, { v: 130, duration: 0.95, ease: 'power3.out', onUpdate: () => { cnt.textContent = Math.round(count.v); } }, tB + 0.02);
    tl.set(cnt, { textContent: '130' }, tB + 1.0);
    sfx('whoosh', tB - 0.32, { dur: 0.48, gain: -3 });
    [0, 0.07, 0.15, 0.25, 0.38, 0.55].forEach((d, i) => sfx('tick', tB + 0.05 + d, { f: 1700 + i * 130, gain: -14, pan: 0.2 }));

    tl.to(rows, { opacity: 0, x: -50, duration: 0.3, stagger: 0.016, ease: 'power2.in', overwrite: 'auto' }, tB - 0.16);
    // 132 dots, grouped by module so the real proportions read at a glance
    const grid = el('div', 'abs', stage); Object.assign(grid.style, { left: '70px', top: '1068px', width: W - 140 + 'px' });
    const COLS = 22, CELL = (W - 140) / COLS, D = 25;
    const dots = []; let k = 0;
    MODULES.forEach(([, n], m) => { for (let j = 0; j < n; j++, k++) {
      const d = el('div', 'abs', grid); const col = k % COLS, row = Math.floor(k / COLS);
      Object.assign(d.style, { left: col * CELL + (CELL - D) / 2 + 'px', top: row * CELL + 'px', width: D + 'px', height: D + 'px', borderRadius: '50%', background: m % 2 ? '#ffb347' : '#ff7a2f', boxShadow: '0 0 18px rgba(255,140,50,.55)' });
      dots.push(d);
    } });
    tl.fromTo(dots, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.34, ease: 'back.out(2.6)', stagger: { each: 0.0068, from: 'start' } }, tB + 0.08);
    const cap = el('div', 'abs mono', stage, '132 clases · 10 módulos · exámenes por módulo');
    Object.assign(cap.style, { left: '70px', top: 1068 + 6 * CELL + 26 + 'px', fontSize: '30px', letterSpacing: '.09em', color: 'var(--cream)', whiteSpace: 'nowrap' });
    tl.fromTo(cap, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, tB + 0.75);

    // ---------- C: "Desde cero." ----------
    tl.to([blk, grid, cap], { y: -170, opacity: 0, filter: 'blur(10px)', duration: 0.4, ease: 'power3.in', stagger: 0.03 }, tC - 0.3);
    const zero = el('div', 'abs', stage); Object.assign(zero.style, { left: '70px', top: '470px', width: W - 140 + 'px' });
    const fitLine = (txt, cls) => { const m = el('div', 'ln-mask', zero); const d = el('div', 'display ' + cls, m, txt); d.style.display = 'inline-block'; d.style.whiteSpace = 'nowrap'; d.style.fontSize = '200px'; const w = d.getBoundingClientRect().width / (stage.getBoundingClientRect().width / W); d.style.fontSize = 200 * (W - 150) / w + 'px'; d.style.display = 'block'; return d; };
    const z1 = fitLine('Desde', ''), z2 = fitLine('Cero', 'grad-text');
    z2.parentNode.style.marginTop = '-4px';
    const sub = el('div', 'serif-i', zero, 'Paso a paso, hasta leer<br>y cantar una partitura.');
    Object.assign(sub.style, { fontSize: '80px', marginTop: '36px', color: 'var(--cream)' });
    tl.set(zero, { autoAlpha: 0 }, 0).set(zero, { autoAlpha: 1 }, tC - 0.05)
      .fromTo(z1, { yPercent: 108 }, { yPercent: 0, duration: 0.65, ease: 'expo.out' }, tC - 0.02)
      .fromTo(z2, { yPercent: 108 }, { yPercent: 0, duration: 0.7, ease: 'expo.out' }, tC + 0.12)
      .fromTo(zero, { scale: 1.08 }, { scale: 1, duration: 1.2, ease: 'expo.out', transformOrigin: '50% 30%' }, tC - 0.02);
    const sw = new SplitText(sub, { type: 'lines', linesClass: 'ln' });
    tl.fromTo(sw.lines, { opacity: 0, y: 34, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.6, stagger: 0.12 }, tC + 0.5);
    sfx('whoosh', tC - 0.34, { dur: 0.5, gain: -3 }); sfx('boom', tC, { gain: -10 });
    // the staff motif rises behind the words
    tl.to(BG, { lines: 1, linesY: 0.74, duration: 0.9, ease: 'power2.out' }, tC).to(BG, { lines: 0, duration: 0.4 }, end - 0.4);

    // exit into the kids' world
    tl.to(stage, { scale: 0.9, opacity: 0, filter: 'blur(14px)', duration: 0.36, ease: 'power3.in' }, end - 0.34);
    tl.to(BG, { amber: 0.8, crimson: 0.62, plum: 0.55, ax: 0.7, ay: 0.3, cy: 0.98, duration: 1.0, ease: 'power2.out' }, start);
  });
})();
