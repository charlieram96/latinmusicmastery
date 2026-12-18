/* Boot: wait for fonts and images, build every scene on the master timeline, then expose __ready. */
(async () => {
  const faces = ["900 100px 'Big Shoulders'", "800 100px 'Big Shoulders'", "400 100px 'Instrument Serif'", "italic 400 100px 'Instrument Serif'", "500 30px 'Hanken Grotesk'", "600 30px 'Hanken Grotesk'", "500 30px 'DM Mono'", "100px Bravura", "600 40px Fredoka", "700 40px Fredoka", "700 40px Nunito", "800 40px Nunito", "400 20px Inter", "700 20px Inter"];
  await Promise.all(faces.map(f => document.fonts.load(f, 'Solfeo ¿áé? \uE050\uE0A4')));
  await document.fonts.ready;
  for (const b of ['buildHook', 'buildTitle', 'buildFeatures', 'buildPath', 'buildKids', 'buildPayoff', 'buildFinale']) if (window[b]) window[b]();
  // every capture a scene asked for must be decoded before the first frame is taken
  const keep = window.__images = [];
  await Promise.all([...new Set(window.PRELOAD || [])].map(async src => { const i = new Image(); i.src = src; keep.push(i); try { await i.decode(); } catch (e) { console.error('image failed', src); } }));
  C.tl.set({}, {}, T.DURATION);           // pin the timeline length
  window.__seek(0);
  window.__ready = true;
  // Preview outside the renderer: ?t=12.5 shows a frame, ?play=1 plays in real time.
  const q = new URLSearchParams(location.search);
  if (q.get('t')) window.__seek(Number(q.get('t')));
  if (q.get('play')) { const t0 = performance.now() - Number(q.get('from') || 0) * 1000; const loop = () => { const t = (performance.now() - t0) / 1000; window.__seek(t % T.DURATION); requestAnimationFrame(loop); }; loop(); }
})();
