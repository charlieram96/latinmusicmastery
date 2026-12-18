/*
 * A small engraver for the film's staves. Glyphs are SMuFL (Bravura, the platform's
 * notation font); one em is four staff spaces, and every measurement below is in
 * staff spaces (sp), following the Bravura engraving defaults.
 */
(() => {
  const { svgEl } = C;
  const G = { gClef: '\uE050', fClef: '\uE062', time: n => String.fromCodePoint(0xE080 + n), black: '\uE0A4', half: '\uE0A3', whole: '\uE0A2' };
  const STEPS = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };
  // Diatonic steps above the bottom line of a treble staff (E4 = 0).
  const stepOf = pitch => { const m = /^([A-G])(\d)$/.exec(pitch); return STEPS[m[1]] + 7 * (Number(m[2]) - 4) - 2; };
  const HEAD_W = 1.18, STEM_W = 0.12, STEM_LEN = 3.5, LINE_W = 0.13, LEDGER_W = 0.16, LEDGER_EXT = 0.4, BAR_THIN = 0.16, BAR_THICK = 0.5, BAR_GAP = 0.4;

  /**
   * opts: { sp, width, notes: [{ pitch, dur: 'q'|'h'|'w' }], perMeasure, time: [4,4] }
   * The svg's origin is the left end of the TOP staff line.
   */
  function staff(parent, opts) {
    const sp = opts.sp, width = opts.width, notes = opts.notes, per = opts.perMeasure || 4;
    const svg = svgEl('svg', { class: 'staff', width, height: 4 * sp, viewBox: `0 0 ${width} ${4 * sp}` }, parent);
    svg.style.overflow = 'visible';
    const yOf = step => 4 * sp - step * sp / 2;           // y of a staff step
    const glyph = (ch, x, y, cls = 'ink', g = svg) => { const t = svgEl('text', { x, y, 'font-size': 4 * sp, class: cls }, g); t.textContent = ch; return t; };

    // staff lines
    const lines = [];
    for (let i = 0; i < 5; i++) lines.push(svgEl('line', { x1: 0, x2: width, y1: i * sp, y2: i * sp, class: 'line', 'stroke-width': LINE_W * sp }, svg));

    // clef, then the time signature straight after it (no key signature, no reserved gap)
    const clef = glyph(G.gClef, 0.55 * sp, yOf(2));
    const timeX = 3.75 * sp;
    const time = svgEl('g', {}, svg);
    glyph(G.time(opts.time ? opts.time[0] : 4), timeX, yOf(6), 'ink', time);
    glyph(G.time(opts.time ? opts.time[1] : 4), timeX, yOf(2), 'ink', time);

    // measures: equal widths after the prefix, notes centred in equal cells
    const startX = timeX + 2.75 * sp, endX = width - (BAR_THIN + BAR_GAP + BAR_THICK) * sp;
    const measures = Math.ceil(notes.length / per), mW = (endX - startX) / measures;
    const bars = [];
    for (let m = 1; m < measures; m++) bars.push(svgEl('line', { x1: startX + m * mW, x2: startX + m * mW, y1: 0, y2: 4 * sp, class: 'line', 'stroke-width': BAR_THIN * sp }, svg));
    // final barline: thin + thick, flush with the end of the staff
    const fin = svgEl('g', {}, svg);
    svgEl('line', { x1: endX + BAR_THIN * sp / 2, x2: endX + BAR_THIN * sp / 2, y1: 0, y2: 4 * sp, class: 'line', 'stroke-width': BAR_THIN * sp }, fin);
    svgEl('rect', { x: width - BAR_THICK * sp, y: -LINE_W * sp / 2, width: BAR_THICK * sp, height: 4 * sp + LINE_W * sp, class: 'ink' }, fin);

    const out = [];
    notes.forEach((n, i) => {
      const m = Math.floor(i / per), k = i % per, cell = (mW - 1.1 * sp) / per;
      const cx = startX + m * mW + 0.9 * sp + cell * (k + 0.42);    // notehead centre
      const step = stepOf(n.pitch), y = yOf(step), x0 = cx - HEAD_W * sp / 2;
      const g = svgEl('g', { class: 'note' }, svg);
      const ledgers = [];
      for (let s = -2; s >= step; s -= 2) ledgers.push(svgEl('line', { x1: x0 - LEDGER_EXT * sp, x2: x0 + (HEAD_W + LEDGER_EXT) * sp, y1: yOf(s), y2: yOf(s), class: 'line', 'stroke-width': LEDGER_W * sp }, g));
      for (let s = 10; s <= step; s += 2) ledgers.push(svgEl('line', { x1: x0 - LEDGER_EXT * sp, x2: x0 + (HEAD_W + LEDGER_EXT) * sp, y1: yOf(s), y2: yOf(s), class: 'line', 'stroke-width': LEDGER_W * sp }, g));
      const head = glyph(n.dur === 'w' ? G.whole : n.dur === 'h' ? G.half : G.black, x0, y, 'ink', g);
      let stem = null;
      if (n.dur !== 'w') {
        const up = step < 4;                                   // below the middle line: stem up
        const sx = up ? x0 + (HEAD_W - STEM_W / 2) * sp : x0 + STEM_W * sp / 2;
        const y1 = up ? y - 0.168 * sp : y + 0.168 * sp, y2 = up ? y - STEM_LEN * sp : y + STEM_LEN * sp;
        stem = svgEl('line', { x1: sx, x2: sx, y1, y2, class: 'line', 'stroke-width': STEM_W * sp, 'stroke-linecap': 'butt' }, g);
      }
      out.push({ g, head, stem, ledgers, cx, cy: y, step, pitch: n.pitch, up: step < 4 });
    });
    return { svg, sp, width, lines, clef, time, bars, fin, notes: out, yOf, startX, endX };
  }

  // A soft light behind every note; returns the circles in note order.
  let glowId = 0;
  function glows(st, radius = 3.4) {
    const id = 'noteGlow' + (glowId++), defs = svgEl('defs', {}, st.svg), rg = svgEl('radialGradient', { id }, defs);
    svgEl('stop', { offset: '0', 'stop-color': '#ffb347', 'stop-opacity': '0.95' }, rg); svgEl('stop', { offset: '0.35', 'stop-color': '#ff7a2f', 'stop-opacity': '0.38' }, rg); svgEl('stop', { offset: '1', 'stop-color': '#ff324d', 'stop-opacity': '0' }, rg);
    return st.notes.map(n => { const c = svgEl('circle', { cx: n.cx, cy: n.cy, r: st.sp * radius, fill: `url(#${id})`, opacity: 0 }); st.svg.insertBefore(c, st.svg.firstChild); gsap.set(n.g, { svgOrigin: `${n.cx} ${n.cy}` }); return c; });
  }
  // Light one note the way the platform does while it sounds: the head turns orange.
  function light(tl, st, gl, i, t, { color = '#ff9a2e', hold = 0.42, pop = 1.32 } = {}) {
    const n = st.notes[i], parts = [n.head, n.stem, ...n.ledgers].filter(Boolean);
    tl.to(parts.filter(p => p.tagName === 'text'), { fill: color, duration: 0.08 }, t)
      .to(parts.filter(p => p.tagName === 'line'), { stroke: color, duration: 0.08 }, t)
      .fromTo(n.g, { scale: 1 }, { scale: pop, duration: 0.11, ease: 'power2.out', immediateRender: false }, t).to(n.g, { scale: 1.08, duration: 0.5, ease: 'power2.out' }, t + 0.11)
      .fromTo(gl[i], { opacity: 0, scale: 0.4, svgOrigin: `${n.cx} ${n.cy}` }, { opacity: 1, scale: 1.25, duration: 0.16, ease: 'power2.out', immediateRender: false }, t).to(gl[i], { opacity: hold, scale: 0.86, duration: 0.7, ease: 'power2.out' }, t + 0.16);
  }

  window.Notation = { staff, stepOf, G, glows, light };
})();
