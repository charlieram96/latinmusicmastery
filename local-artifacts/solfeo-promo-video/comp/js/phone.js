/*
 * A phone that shows real captures of the platform. The screen is a 390 x 844 CSS-pixel
 * viewport; anything placed inside `screen` uses those coordinates and is scaled to the
 * device, so overlays can be positioned with the app's own DOM measurements.
 * Above the capture sits the phone's own status bar (clock, island, battery), so the
 * island never covers the app's header.
 */
(() => {
  const { el } = C;
  const VW = 390, VH = 844, SB = 46;             // SB: status bar, in CSS px, above the capture
  // the status bar continues the top edge of each capture (measured from the captures)
  const barColor = src => /\/k-/.test(src) ? '#131732' : 'linear-gradient(to right, #15100c, #19120c 45%)';
  const STATUS = `<svg viewBox="0 0 390 46" width="390" height="46" style="position:absolute;left:0;top:0"><g fill="#f6eee3" opacity=".94"><text x="52" y="30" text-anchor="middle" font-family="Inter, sans-serif" font-weight="700" font-size="16.5" letter-spacing="-.2">9:41</text><rect x="290" y="25" width="3.2" height="5" rx="1"/><rect x="295" y="22.5" width="3.2" height="7.5" rx="1"/><rect x="300" y="20" width="3.2" height="10" rx="1"/><rect x="305" y="17.5" width="3.2" height="12.5" rx="1" opacity=".4"/><path d="M315.2 22.3a10.6 10.6 0 0 1 14.6 0l-1.7 1.8a8.1 8.1 0 0 0-11.2 0Zm2.9 3a6.4 6.4 0 0 1 8.8 0l-1.8 1.8a3.9 3.9 0 0 0-5.2 0Zm2.9 3a2.2 2.2 0 0 1 3 0l-1.5 1.6Z"/><rect x="336.5" y="18.5" width="24" height="11.5" rx="3.6" fill="none" stroke="#f6eee3" stroke-opacity=".5" stroke-width="1.1"/><rect x="338.3" y="20.3" width="16" height="7.9" rx="2.1"/><rect x="362" y="22" width="1.6" height="4.5" rx=".8" opacity=".5"/></g></svg>`;

  function create(parent, { width = 640, x = 0, y = 0 } = {}) {
    const k = width / (VW + 2 * 13);                 // device px per CSS px (13 css px bezel)
    const bezel = 13 * k, height = (VH + SB + 2 * 13) * k;
    const rig = el('div', 'abs', parent);            // carries the perspective
    Object.assign(rig.style, { left: x + 'px', top: y + 'px', width: width + 'px', height: height + 'px', perspective: '2600px' });
    const root = el('div', 'phone', rig); Object.assign(root.style, { inset: '0' });
    const shadow = el('div', 'abs', root);
    Object.assign(shadow.style, { left: '6%', right: '6%', top: '8%', bottom: '-4%', borderRadius: 70 * k / 1.6 + 'px', background: 'rgba(0,0,0,.55)', filter: 'blur(60px)', transform: 'translateZ(-80px) translateY(60px)' });
    const aura = el('div', 'abs', root);             // warm light the screen throws onto the scene
    Object.assign(aura.style, { inset: '-14%', borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,150,50,.34), rgba(255,60,70,.10) 60%, rgba(255,60,70,0))', opacity: 0, transform: 'translateZ(-60px)' });
    const body = el('div', 'body', root); body.style.borderRadius = 58 * k + 'px';
    const rim = el('div', 'abs', root);
    Object.assign(rim.style, { inset: '0', borderRadius: 58 * k + 'px', boxShadow: 'inset 0 0 0 2.5px rgba(255,236,214,.22), inset 0 0 0 5px rgba(0,0,0,.85)', pointerEvents: 'none' });
    const glass = el('div', 'screen', root);
    Object.assign(glass.style, { inset: bezel + 'px', borderRadius: 46 * k + 'px' });
    const screen = el('div', 'abs', glass);          // 390 x 844 coordinate space
    Object.assign(screen.style, { left: '0', top: SB * k + 'px', width: VW + 'px', height: VH + 'px', transformOrigin: '0 0', transform: `scale(${k})` });
    const status = el('div', 'abs', glass, STATUS);  // clock, signal, battery: part of the phone, above every capture
    Object.assign(status.style, { left: '0', top: '0', width: VW + 'px', height: SB + 'px', transformOrigin: '0 0', transform: `scale(${k})`, zIndex: 4 });
    const island = el('div', 'abs', root);
    Object.assign(island.style, { top: bezel + 9 * k + 'px', left: '50%', width: 100 * k + 'px', height: 29 * k + 'px', marginLeft: -50 * k + 'px', borderRadius: 20 * k + 'px', background: '#000', zIndex: 5 });
    const glare = el('div', 'abs', root);
    Object.assign(glare.style, { inset: bezel + 'px', borderRadius: 46 * k + 'px', pointerEvents: 'none', zIndex: 6, background: 'linear-gradient(118deg, rgba(255,255,255,.13) 0%, rgba(255,255,255,.03) 20%, rgba(255,255,255,0) 38%)', mixBlendMode: 'screen' });

    // a full-screen capture; taller captures can be scrolled by tweening `y`
    const layer = (src, { h = VH } = {}) => {
      const d = el('div', 'abs', screen); Object.assign(d.style, { left: '0', top: '0', width: VW + 'px', height: h + 'px', backgroundImage: `url(${src})`, backgroundSize: '100% 100%' });
      const bar = el('div', 'abs', d); Object.assign(bar.style, { left: '0', top: -SB + 'px', width: VW + 'px', height: SB + 0.5 + 'px', background: barColor(src) });
      (window.PRELOAD = window.PRELOAD || []).push(src); return d;
    };
    return { rig, root, body, screen, glass, glare, aura, layer, k, width, height, VW, VH, pad: 13, padY: 13 + SB };
  }

  // tap ripple at a screen coordinate
  function tap(tl, phone, x, y, at, color = '255,160,60') {
    const r = el('div', 'abs', phone.screen);
    Object.assign(r.style, { left: x - 30 + 'px', top: y - 30 + 'px', width: '60px', height: '60px', borderRadius: '50%', background: `rgba(${color},.55)`, boxShadow: `0 0 0 2px rgba(${color},.9)`, opacity: 0, zIndex: 9 });
    tl.fromTo(r, { opacity: 0.95, scale: 0.3 }, { opacity: 0, scale: 1.7, duration: 0.55, ease: 'power2.out', immediateRender: false }, at);
    return r;
  }

  window.Phone = { create, tap, VW, VH, SB };
})();
