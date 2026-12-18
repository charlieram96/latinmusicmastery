/*
 * Core of the composition: one paused master timeline driven by window.__seek(seconds).
 * Nothing here depends on wall-clock time, so every frame is reproducible.
 */
(() => {
  gsap.registerPlugin(SplitText, DrawSVGPlugin, CustomEase, MotionPathPlugin);
  gsap.ticker.lagSmoothing(0);
  gsap.defaults({ lazy: false, overwrite: false, ease: 'power3.out' });
  gsap.config({ force3D: false, nullTargetWarn: false });
  CustomEase.create('swift', 'M0,0 C0.16,1 0.3,1 1,1');
  CustomEase.create('glide', 'M0,0 C0.3,0 0.1,1 1,1');
  CustomEase.create('settle', 'M0,0 C0.2,0.9 0.25,1.04 0.5,1.01 0.75,0.995 0.9,1 1,1');

  const W = 1080, H = 1920;
  const tl = gsap.timeline({ paused: true });
  const frameHooks = [];
  const world = document.getElementById('world');

  // ---------- deterministic helpers ----------
  const rand = seed => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => t * t * (3 - 2 * t);
  const el = (tag, cls, parent, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; (parent || world).appendChild(e); return e; };
  const svgEl = (tag, attrs, parent) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };

  // ---------- scenes ----------
  // A scene is a full-frame layer that only exists between start and end.
  function scene(id, [start, end], build, { lead = 0, tail = 0 } = {}) {
    const root = el('section', 'scene', world); root.id = id;
    const from = Math.max(0, start - lead);
    gsap.set(root, { autoAlpha: from > 0 ? 0 : 1 });           // a scene that opens the film is there on frame 0
    if (from > 0) tl.set(root, { autoAlpha: 1 }, from);
    if (end + tail < T.DURATION) tl.set(root, { autoAlpha: 0 }, end + tail);
    build(root, start, end);
    return root;
  }

  // ---------- background ----------
  // Warm, slowly breathing light on near-black. All parameters are tweened by the timeline.
  const BG = { amber: 0.0, crimson: 0.0, plum: 0.0, lift: 0, ax: 0.5, ay: 0.62, cx: 0.5, cy: 0.9, spread: 1, kids: 0, pulse: 0, lines: 0, linesY: 0.5, motes: 0 };
  const MOTES = (() => { const r = rand(41); return Array.from({ length: 46 }, () => ({ x: r(), y: r(), z: 0.3 + r() * 0.7, ph: r() * 6.28, sp: 0.012 + r() * 0.03 })); })();
  const STARS = (() => { const r = rand(97), col = ['255,255,255', '255,236,190', '190,225,255', '255,200,220']; return Array.from({ length: 120 }, () => ({ x: r(), y: r(), r: 1.2 + r() * r() * 3.6, ph: r() * 6.28, sp: 1.2 + r() * 2.6, c: col[Math.floor(r() * 4)] })); })();
  const bg = document.getElementById('bg'), ctx = bg.getContext('2d');
  const glow = (x, y, r, rgb, a) => {
    if (a <= 0.002) return;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.45, `rgba(${rgb},${a * 0.42})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  };
  function drawBG(t) {
    ctx.globalCompositeOperation = 'source-over';
    const base = ctx.createLinearGradient(0, 0, 0, H);
    const l = BG.lift;
    base.addColorStop(0, `rgb(${11 + l * 10},${8 + l * 6},${7 + l * 5})`);
    base.addColorStop(1, `rgb(${16 + l * 14},${11 + l * 7},${9 + l * 5})`);
    ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    // beat pulse after the drop
    const since = t >= T.DROP ? ((t - T.DROP) % T.BEAT) : 9;
    const beatPulse = BG.pulse * Math.exp(-since / 0.16) * 0.12;
    const d1 = Math.sin(t * 0.37 + 1.2), d2 = Math.cos(t * 0.29 + 0.4), d3 = Math.sin(t * 0.23 + 2.1);
    const sp = BG.spread;
    glow(W * (BG.ax + 0.10 * d1), H * (BG.ay + 0.04 * d2), 1050 * sp, '255,150,40', BG.amber * (0.52 + beatPulse));
    glow(W * (BG.cx - 0.16 * d2), H * (BG.cy + 0.05 * d3), 1250 * sp, '255,50,77', BG.crimson * (0.44 + beatPulse));
    glow(W * (0.16 + 0.10 * d3), H * (0.18 + 0.06 * d1), 950 * sp, '120,40,150', BG.plum * 0.30);
    glow(W * (0.92 - 0.08 * d1), H * (0.34 + 0.05 * d3), 700 * sp, '255,190,90', BG.amber * 0.16);
    if (BG.motes > 0.003) { // slow rising dust of light, for depth
      for (const m of MOTES) {
        const y = ((m.y - t * m.sp) % 1 + 1) % 1, x = m.x + Math.sin(t * 0.3 + m.ph) * 0.02;
        const a = BG.motes * m.z * (0.35 + 0.3 * Math.sin(t * 1.1 + m.ph)) * Math.sin(Math.PI * y);
        if (a <= 0.01) continue;
        const r = 3 + m.z * 9, g = ctx.createRadialGradient(x * W, y * H, 0, x * W, y * H, r);
        g.addColorStop(0, `rgba(255,214,160,${a})`); g.addColorStop(1, 'rgba(255,160,60,0)');
        ctx.fillStyle = g; ctx.fillRect(x * W - r, y * H - r, r * 2, r * 2);
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    if (BG.kids > 0.003) { // the children's world: indigo night sky with twinkling stars
      const k = BG.kids, g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, `rgba(22,24,78,${k})`); g.addColorStop(0.55, `rgba(36,33,104,${k})`); g.addColorStop(1, `rgba(60,42,124,${k})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      glow(W * (0.18 + 0.05 * d1), H * 0.24, 820, '110,190,255', 0.20 * k); glow(W * (0.86 - 0.05 * d2), H * 0.66, 900, '255,143,168', 0.17 * k); glow(W * 0.5, H * 1.02, 950, '187,161,235', 0.30 * k);
      for (const st of STARS) {
        const a = k * (0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * st.sp + st.ph)));
        ctx.fillStyle = `rgba(${st.c},${a})`; ctx.beginPath(); ctx.arc(st.x * W, st.y * H, st.r, 0, 6.2832); ctx.fill();
        if (st.r > 3.4) { ctx.fillRect(st.x * W - st.r * 3.2, st.y * H - 0.8, st.r * 6.4, 1.6); ctx.fillRect(st.x * W - 0.8, st.y * H - st.r * 3.2, 1.6, st.r * 6.4); }
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    if (BG.lines > 0.003) { // five drifting staff lines, the film's recurring motif
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const y = H * BG.linesY + (i - 2) * 46;
        const g = ctx.createLinearGradient(0, 0, W, 0);
        const a = BG.lines * 0.20;
        g.addColorStop(0, 'rgba(246,238,227,0)'); g.addColorStop(0.2, `rgba(246,238,227,${a})`); g.addColorStop(0.8, `rgba(246,238,227,${a})`); g.addColorStop(1, 'rgba(246,238,227,0)');
        ctx.strokeStyle = g; ctx.beginPath();
        for (let x = 0; x <= W; x += 24) { const yy = y + Math.sin(x * 0.006 + t * 0.9 + i * 0.5) * 10 * BG.lines; x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); }
        ctx.stroke();
      }
    }
  }
  frameHooks.push(drawBG);

  // ---------- film grain (kills banding in the dark gradients) ----------
  const grain = document.getElementById('grain');
  (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    const img = g.createImageData(256, 256), r = rand(7);
    for (let i = 0; i < img.data.length; i += 4) { const v = 128 + (r() - 0.5) * 255 * 0.9; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
    g.putImageData(img, 0, 0); grain.style.backgroundImage = `url(${c.toDataURL()})`;
  })();
  frameHooks.push(t => { const f = Math.round(t * 60); grain.style.backgroundPosition = `${(f * 97) % 256}px ${(f * 57) % 256}px`; });

  // ---------- flashes on musical hits ----------
  const flashEl = document.getElementById('flash');
  const flash = (at, { color = '255,236,214', peak = 0.5, out = 0.5 } = {}) => {
    tl.set(flashEl, { background: `radial-gradient(120% 80% at 50% 50%, rgba(${color},1), rgba(${color},0.55))` }, at - 0.04);
    tl.fromTo(flashEl, { opacity: 0 }, { opacity: peak, duration: 0.05, ease: 'none' }, at - 0.04)
      .to(flashEl, { opacity: 0, duration: out, ease: 'power2.out' }, at + 0.01);
  };

  // ---------- type helpers ----------
  const split = (target, type = 'chars,words') => new SplitText(target, { type, charsClass: 'ch', wordsClass: 'wd', linesClass: 'ln' });
  // Masked line reveal: each line slides up from behind its own clip.
  const riseIn = (target, at, { dur = 0.8, stagger = 0.07, y = 110, ease = 'expo.out' } = {}) => {
    const s = new SplitText(target, { type: 'lines', linesClass: 'ln' });
    s.lines.forEach(line => { const w = document.createElement('div'); w.className = 'ln-mask'; line.parentNode.insertBefore(w, line); w.appendChild(line); });
    tl.fromTo(s.lines, { yPercent: y }, { yPercent: 0, duration: dur, stagger, ease }, at);
    return s;
  };

  // ---------- sound cues ----------
  // Scenes declare their sound effects next to the motion they belong to; the list is exported
  // (render.cjs --cues) and rendered to audio by audio/build_audio.py, so picture and sound cannot drift.
  const cues = [];
  const sfx = (name, at, opts = {}) => { cues.push({ name, t: Math.round(at * 1000) / 1000, ...opts }); return at; };

  window.C = { W, H, tl, frameHooks, world, rand, clamp, lerp, smooth, el, svgEl, scene, BG, flash, split, riseIn, sfx };
  window.__cues = () => ({ bpm: T.BPM, drop: T.DROP, duration: T.DURATION, musicOffset: T.MUSIC_OFFSET, hit: T.HIT, vo: T.VOCUE, scale: T.scale, pickup: T.pickup, scenes: T.S, sfx: cues.slice().sort((a, b) => a.t - b.t) });
  window.__duration = T.DURATION;
  window.__seek = t => { tl.time(Math.max(0, Math.min(T.DURATION, t)), false); for (const fn of frameHooks) fn(t); };
})();
