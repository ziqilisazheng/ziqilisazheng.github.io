/* The art page's setting: a rowboat in a sea cave.
   #rock   painted once, stroke by stroke: ceiling, far opening, water, dark rocks.
   #glow   moves: pixel fish in the water, and their light thrown up on the ceiling.
   #hull   the boat, painted once; CSS rocks it together with the zines.
   Sizes are measured from the page, so the boat always fits around the zines. */
(() => {
  const FISH = 6;                       /* how many small fish; there is also one manta ray */
  const desk = document.getElementById('desk'), rock = document.getElementById('rock'), glow = document.getElementById('glow');
  const hull = document.getElementById('hull'), boat = document.getElementById('boat');
  const R = rock.getContext('2d'), G = glow.getContext('2d'), B = hull.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rgb = (c, a = 1) => `rgba(${c.map(Math.round).join()},${a})`;
  const NIGHT = [11, 10, 34], NAVY = [24, 24, 78], VIOLET = [62, 40, 124], BLUE = [40, 74, 190], SKY = [70, 160, 232], CYAN = [98, 232, 232];
  const RAMP = [[0, CYAN], [.13, SKY], [.28, BLUE], [.5, VIOLET], [.74, NAVY], [1, NIGHT]];
  const ramp = t => { t = clamp(t, 0, 1); for (let i = 1; i < RAMP.length; i++) if (t <= RAMP[i][0]) return mix(RAMP[i - 1][1], RAMP[i][1], (t - RAMP[i - 1][0]) / (RAMP[i][0] - RAMP[i - 1][0])); return NIGHT; };

  let quiet, W, H, S, SG, yW, cx, open, dashes = [], glints = [], school = [];

  /* one dry-brush stroke: a few bristles side by side */
  function stroke(g, x, y, a, len, wide, col, alpha, r, bend = 0){
    g.save(); g.translate(x, y); g.rotate(a); g.lineCap = 'round';
    const n = Math.max(2, Math.round(wide / 4.6));
    for (let i = 0; i < n; i++){
      const o = (i / (n - 1) - .5) * wide, l = len * (.72 + r() * .28), s = (r() - .5) * len * .16;
      g.strokeStyle = rgb(mix(col, r() < .5 ? [255, 255, 255] : NIGHT, r() * .13), alpha * (.55 + r() * .45)); g.lineWidth = 3.6 + r() * 3.4;
      g.beginPath(); g.moveTo(-l / 2 + s, o); g.quadraticCurveTo(s, o - bend, l / 2 + s, o); g.stroke();
    }
    g.restore();
  }
  /* distance from the opening, 0 at its rim, 1 at the far corners of the cave */
  const far = (x, y) => clamp((Math.hypot((x - cx) / (W * .74 + 160), (y - yW) / (yW * 1.12)) - .07) / .95, 0, 1);

  /* a jagged rock edge, filled dark, with a few lit strokes along it */
  function boulder(pts, r, lit){
    R.fillStyle = rgb([9, 8, 28]); R.beginPath(); pts.forEach(([x, y], i) => i ? R.lineTo(x, y) : R.moveTo(x, y)); R.closePath(); R.fill();
    for (let i = 1; i < pts.length; i++){
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], l = Math.hypot(x1 - x0, y1 - y0);
      if (l > 260 || l < 6) continue;
      stroke(R, (x0 + x1) / 2, (y0 + y1) / 2, Math.atan2(y1 - y0, x1 - x0), l * 1.05, 9, mix([20, 18, 54], lit, .22 + r() * .3), .8, r);
    }
  }

  function paintRock(){
    const r = rnd(11), area = W * H;
    R.setTransform(S, 0, 0, S, 0, 0);
    R.fillStyle = rgb(NIGHT); R.fillRect(0, 0, W, H);
    /* rock overhead: strokes follow the curve of the vault */
    let n = Math.round(W * yW / 210);
    for (let i = 0; i < n; i++){
      const x = r() * (W + 80) - 40, y = r() * (yW + 20), d = far(x, y), a = Math.atan2(y - yW, x - cx) + Math.PI / 2 + (r() - .5) * .5;
      /* ribs: bands of lighter and darker rock, one behind another */
      const rib = Math.sin(Math.pow(d + .02, .62) * 21 + Math.sin(x / 90) * .5) * .085;
      const c = mix(ramp(d + rib + (r() - .5) * .12), r() < .08 ? [150, 80, 190] : NIGHT, r() * .22);
      stroke(R, x, y, a, 26 + d * 74 * (.6 + r() * .6), 7 + d * 17, c, .62, r, 3 + d * 9);
    }
    /* stalactites: hanging rock at three depths, the nearest longest and darkest */
    [[.34, .13, BLUE], [.19, .22, VIOLET], [.05, .31, NAVY]].forEach(([top, long, col], layer) => {
      const gap = clamp(W / (15 - layer * 3), 46, 150);
      for (let x = -gap / 2 + r() * gap; x < W + gap; x += gap * (.55 + r() * .9)){
        const e = Math.abs(x - cx) / (W * .6), y0 = yW * (top + e * e * .34) - 16, len = yW * long * (.5 + r() * .9) * (.7 + e * .6), w = len * (.22 + r() * .14) + 6;
        const lean = (cx - x) * .02, dark = mix(col, NIGHT, .74), side = x < cx ? 1 : -1;
        R.fillStyle = rgb(dark, .9); R.beginPath(); R.moveTo(x - w, y0); R.quadraticCurveTo(x - w * .35, y0 + len * .35, x + lean, y0 + len); R.quadraticCurveTo(x + w * .35, y0 + len * .35, x + w, y0); R.quadraticCurveTo(x, y0 - w * .5, x - w, y0); R.fill();
        for (let k = 0; k < 9; k++){ const t = r(), o = (r() * 1.1 - .3) * side; stroke(R, x + lean * t + o * w * .55 * (1 - t), y0 + len * t * .85, Math.PI / 2 - o * .22, len * (.2 + r() * .22), 6, mix(dark, col, clamp(.15 + o * side * .75 * r() + r() * .2, 0, .85)), .75, r); }
      }
    });
    /* the way out */
    const oy = yW, g = R.createRadialGradient(cx, oy - open * .5, open * .1, cx, oy - open * .4, open * 3.6);
    g.addColorStop(0, 'rgba(150,240,240,.75)'); g.addColorStop(.28, 'rgba(80,170,235,.34)'); g.addColorStop(1, 'rgba(60,90,220,0)');
    R.fillStyle = g; R.fillRect(0, 0, W, yW);
    R.save(); R.beginPath(); R.moveTo(cx - open, oy + 2);
    for (let k = 0; k <= 22; k++){ const a = Math.PI * (1 + k / 22), j = 1 + (r() - .5) * .13; R.lineTo(cx + Math.cos(a) * open * j, oy + Math.sin(a) * open * 1.18 * j); }
    R.lineTo(cx + open, oy + 2); R.closePath(); R.clip();
    for (let i = 0; i < 260; i++){ const y = oy - r() * open * 1.3, t = (oy - y) / (open * 1.3); stroke(R, cx + (r() - .5) * open * 2.2, y, (r() - .5) * .3, open * .5, 10, mix([206, 250, 240], t > .55 ? [116, 160, 246] : [140, 236, 236], r() * .9), .6, r); }
    R.restore();
    /* water */
    n = Math.round(W * (H - yW) / 330);
    const wg = R.createLinearGradient(0, yW, 0, H); wg.addColorStop(0, rgb([28, 58, 140])); wg.addColorStop(.3, rgb([22, 28, 92])); wg.addColorStop(1, rgb([9, 10, 36]));
    R.fillStyle = wg; R.fillRect(0, yW, W, H - yW);
    for (let i = 0; i < n; i++){
      const t = Math.pow(r(), 1.35), y = yW + t * (H - yW), x = r() * W, col = Math.abs(x - cx) / (open * (1.05 + t * 3.4));
      const lit = Math.exp(-col * col) * (1 - t * .95), c = mix(mix([30, 62, 158], [10, 11, 40], Math.pow(t, .55) + (r() - .5) * .25), r() < .16 ? [90, 56, 170] : CYAN, lit * (.35 + r() * .5) + (r() < .16 ? .22 : 0));
      stroke(R, x, y, (r() - .5) * .07, 26 + t * 150, 4 + t * 13, c, .5, r, 2);
    }
    /* dark rock close to you: overhead, and at both sides of the water */
    const teeth = [[-20, -20]], step = clamp(W / 26, 26, 56);
    for (let x = -20; x <= W + 20; x += step * (.6 + r() * .7)){ const e = Math.abs(x / W - .5) * 2; teeth.push([x, 6 + r() * 14 + Math.pow(e, 5) * yW * .3 + (r() < .3 ? 18 + r() * 34 : 0)]); }
    teeth.push([W + 20, -20]); boulder(teeth, r, VIOLET);

    [-1, 1].forEach(s => {
      const edge = s < 0 ? 0 : W, w = clamp(W * .1, 26, 150), p = [[edge - s * -30, yW - w * .9]];
      for (let k = 0; k <= 9; k++) p.push([edge - s * w * Math.sin(Math.PI * (.12 + k / 10.5)) * (.55 + r() * .45), yW - w * .75 + k * w * .16]);
      p.push([edge + s * 30, yW + w * .8]); boulder(p, r, BLUE);
    });
  }

  /* ---- the boat, seen from the seat at the back ---- */
  const WOOD = [128, 80, 92], WARM = [255, 186, 118], PLUM = [40, 22, 50], COOL = [78, 92, 176];
  function paintBoat(){
    const r = rnd(7), w = hull.offsetWidth, h = hull.offsetHeight, k = Math.min(devicePixelRatio || 1, Math.sqrt(1.6e6 / (w * h))), m = w / 2;
    hull.width = Math.round(w * k); hull.height = Math.round(h * k); B.setTransform(k, 0, 0, k, 0, 0);
    const small = w < 700, tip = small ? 118 : 152, zs = [...document.querySelectorAll('.zine')], bx = boat.getBoundingClientRect();
    const box = zs.map(z => z.getBoundingClientRect()), left = Math.min(...box.map(b => b.left)) - bx.left, back = Math.min(...box.map(b => b.top)) - bx.top;
    const HW = m - left + (small ? 34 : 92), rail = small ? 13 : 24;
    const half = y => { const t = clamp((y - tip) / (h - tip), 0, 1); return HW * Math.pow(1 - Math.pow(1 - t, 2.3), .66); };
    const side = (s, y, k = 1) => [m + s * half(y) * k, y];
    const outline = (k, y0) => { B.beginPath(); for (let y = h + 10; y >= y0; y -= 6) B.lineTo(...side(-1, y - (y0 - tip), k)); B.lineTo(m, y0); for (let y = y0; y <= h + 10; y += 6) B.lineTo(...side(1, y - (y0 - tip), k)); B.closePath(); };
    const shift = (k, y0) => { B.beginPath(); for (let y = h + 10; y >= y0; y -= 6) B.lineTo(m - half(y - (y0 - tip)) * k, y); for (let y = y0; y <= h + 10; y += 6) B.lineTo(m + half(y - (y0 - tip)) * k, y); B.closePath(); };
    const lamp = (x, y) => clamp(1 - Math.hypot((x - m) / (HW * 1.35), (y - tip) / (h * .78)), 0, 1);        /* how much lantern light lands here */
    const lit = (c, x, y) => { const q = lamp(x, y); return mix(mix(mix(c, PLUM, .5), COOL, .1), mix(c, WARM, .42), Math.pow(q, 1.1)); };

    /* lantern light and dark hull on the water */
    let g = B.createRadialGradient(m, tip + 40, 10, m, tip + 60, HW * 1.9); g.addColorStop(0, 'rgba(255,184,100,.5)'); g.addColorStop(.4, 'rgba(255,150,90,.18)'); g.addColorStop(1, 'rgba(255,140,90,0)'); B.fillStyle = g; B.fillRect(0, small ? 96 : 128, w, h);
    for (let i = 0; i < 90; i++){ const y = tip + Math.pow(r(), 1.3) * (h - tip), s = r() < .5 ? -1 : 1, x = m + s * (half(y) + 14 + r() * r() * HW * .7), q = lamp(x, y); stroke(B, x, y, (r() - .5) * .08, 24 + r() * 60, 5, mix([70, 120, 220], WARM, q * 1.3 > r() ? 1 : 0), .16 + q * .5, r); }
    B.save(); B.shadowColor = 'rgba(4,4,20,.95)'; B.shadowBlur = 34 * k; B.shadowOffsetY = 8; B.fillStyle = rgb(PLUM); outline(1 + rail / HW * .6, tip - rail * .5); B.fill(); B.restore();

    /* inside: planked walls, then the floor */
    B.save(); outline(1, tip); B.fillStyle = rgb([58, 34, 62]); B.fill(); B.clip();
    for (let i = 0; i < 420; i++){ const y = tip + r() * (h - tip), s = r() < .5 ? -1 : 1, e = .84 + r() * .17, [x] = side(s, y, e), [x2] = side(s, y + 8, e); stroke(B, x, y, Math.atan2(8, x2 - x), 40 + r() * 60, 6, lit(mix(WOOD, PLUM, r() * .6), x, y), .7, r); }
    [.95, .9].forEach(e => [-1, 1].forEach(s => { B.strokeStyle = 'rgba(24,12,38,.75)'; B.lineWidth = 2; B.beginPath(); for (let y = tip; y <= h; y += 8) B.lineTo(...side(s, y, e)); B.stroke(); }));
    const fy = tip + (small ? 26 : 40), fk = .85;
    g = B.createLinearGradient(0, fy, 0, h); shift(fk, fy); B.save(); B.shadowColor = 'rgba(10,4,20,.9)'; B.shadowBlur = 16 * k; B.fillStyle = rgb(PLUM); B.fill(); B.restore();
    B.save(); shift(fk, fy); B.clip();
    /* floorboards run toward the bow */
    const bw = small ? 34 : 56, V = -(small ? 620 : 900), at = (x, y) => m + (x - m) * (y - V) / (h - V);
    for (let x = m - bw * 12; x < m + bw * 12; x += bw){
      const tone = mix(mix(WOOD, PLUM, r() * .32), [150, 104, 110], r() * .4);
      for (let y = fy; y < h; y += 26){ const c = lit(tone, at(x + bw / 2, y), y); B.fillStyle = rgb(c); B.beginPath(); B.moveTo(at(x, y), y); B.lineTo(at(x + bw, y), y); B.lineTo(at(x + bw, y + 27), y + 27); B.lineTo(at(x, y + 27), y + 27); B.fill(); }
      for (let i = 0; i < 16; i++){ const y = fy + r() * (h - fy), q = x + r() * bw, X = at(q, y); stroke(B, X, y, Math.atan2(20, at(q, y + 20) - X), 50 + r() * 100, 5, lit(mix(tone, r() < .5 ? PLUM : WARM, r() * .35), X, y), .5, r); }
      B.strokeStyle = 'rgba(22,10,34,.85)'; B.lineWidth = 2.2; B.beginPath(); B.moveTo(at(x, fy), fy); B.lineTo(at(x, h), h); B.stroke();
    }
    B.restore();
    /* ribs up the walls */
    for (let y = back - 6; y < h; y += small ? 92 : 118) [-1, 1].forEach(s => { const a = [m + s * half(y - (fy - tip)) * fk * .97, y + 16], b = side(s, y, .99); B.strokeStyle = rgb(mix(lit(WOOD, b[0], y), PLUM, .2)); B.lineWidth = small ? 7 : 12; B.lineCap = 'butt'; B.beginPath(); B.moveTo(...a); B.lineTo(...b); B.stroke(); B.strokeStyle = rgb(lit([190, 130, 120], b[0], y), .8); B.lineWidth = 2; B.beginPath(); B.moveTo(a[0], a[1] - (small ? 4 : 6)); B.lineTo(b[0], b[1] - (small ? 4 : 6)); B.stroke(); });
    B.restore();

    /* rail all the way round */
    [-1, 1].forEach(s => {
      B.lineJoin = 'round'; for (let y = tip; y < h + 10; y += 7){ const t = (y - tip) / (h - tip), [x] = side(s, y), [x2] = side(s, y + 9), th = rail * (.5 + t * .6); B.lineCap = 'round'; B.lineWidth = th + 4; B.strokeStyle = rgb([24, 12, 38]); B.beginPath(); B.moveTo(x, y); B.lineTo(x2, y + 9); B.stroke(); }
      for (let y = tip; y < h + 10; y += 7){ const t = (y - tip) / (h - tip), [x] = side(s, y), [x2] = side(s, y + 9), th = rail * (.5 + t * .6); B.lineWidth = th; B.strokeStyle = rgb(lit([164, 104, 104], x, y)); B.beginPath(); B.moveTo(x, y); B.lineTo(x2, y + 9); B.stroke(); }
      for (let i = 0; i < 120; i++){ const y = tip + r() * (h - tip), t = (y - tip) / (h - tip), [x] = side(s, y), [x2] = side(s, y + 9), th = rail * (.5 + t * .6); stroke(B, x + (r() - .5) * th * .7, y, Math.atan2(9, x2 - x), 26 + r() * 40, 3, lit(mix([170, 110, 108], r() < .5 ? PLUM : WARM, r() * .5), x, y), .7, r); }
    });
    /* little deck at the bow, with the lantern's pole */
    const dy = tip + (small ? 34 : 54); B.save(); B.beginPath(); B.moveTo(m, tip); for (let y = tip; y <= dy; y += 4) B.lineTo(...side(-1, y, .97)); B.quadraticCurveTo(m, dy + 10, ...side(1, dy, .97)); for (let y = dy; y >= tip; y -= 4) B.lineTo(...side(1, y, .97)); B.closePath(); B.fillStyle = rgb(lit([170, 112, 104], m, tip)); B.fill(); B.clip();
    for (let i = 0; i < 60; i++) stroke(B, m + (r() - .5) * half(dy) * 2, tip + r() * (dy - tip + 8), 0, 40 + r() * 40, 4, lit(mix([176, 116, 108], r() < .4 ? PLUM : WARM, r() * .4), m, tip), .6, r);
    B.restore(); B.strokeStyle = rgb([24, 12, 38], .9); B.lineWidth = 2.5; B.beginPath(); B.moveTo(...side(-1, dy, .97)); B.quadraticCurveTo(m, dy + 10, ...side(1, dy, .97)); B.stroke();
    const pole = (c, wd) => { B.strokeStyle = rgb(c); B.lineWidth = wd; B.lineCap = 'round'; B.beginPath(); B.moveTo(m + 46, tip + 30); B.bezierCurveTo(m + 62, tip - 50, m + 58, 14, m, 24); B.stroke(); };
    pole([24, 12, 38], 11); pole([150, 96, 92], 7); pole([236, 170, 120], 2);
    /* oars, resting on the rail */
    if (!small) [-1, 1].forEach(s => { const y = tip + (h - tip) * .66, [x] = side(s, y), a = [x - s * 60, y + 66], b = [x + s * 178, y - 104];
      [[[24, 12, 38], 14], [lit([176, 116, 104], x, y), 9], [[236, 176, 140], 2]].forEach(([c, wd]) => { B.strokeStyle = rgb(c, wd === 2 ? .7 : 1); B.lineWidth = wd; B.lineCap = 'round'; B.beginPath(); B.moveTo(...a); B.lineTo(...b); B.stroke(); });
      B.save(); B.translate(...b); B.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); B.fillStyle = rgb([24, 12, 38]); B.beginPath(); B.ellipse(36, 0, 54, 19, 0, 0, 7); B.fill(); B.fillStyle = rgb([122, 92, 140]); B.beginPath(); B.ellipse(36, 0, 50, 15, 0, 0, 7); B.fill(); for (let i = 0; i < 12; i++) stroke(B, 30 + (r() - .5) * 60, (r() - .5) * 18, 0, 34, 4, mix([122, 92, 140], r() < .5 ? COOL : [214, 160, 170], r() * .6), .6, r); B.restore();
      B.strokeStyle = 'rgba(150,240,240,.45)'; B.lineWidth = 1.6; [70, 92].forEach((q, i) => { B.beginPath(); B.ellipse(b[0] + s * 34, b[1] - 16, q, 13 + i * 6, 0, 0, 7); B.stroke(); }); });
  }

  /* pixel fish: . empty, 1 body, 2 light belly, 3 dark eye, 4 fin. Two frames of tail. */
  const ART = {
    fish: [['..........', '4..1111...', '44111111..', '.411111131', '441222211.', '4..2222...', '....4.....'], ['..........', '...1111...', '4.111111..', '4411111131', '4.1222211.', '...2222...', '....4.....']],
    ray:  [['......44......', '.....1111.....', '...11111111...', '.111121121111.', '11..111111..11', '1....1111....1', '......11......', '......4.......', '......4.......', '.......4......'], ['......44......', '.....1111.....', '1..11111111..1', '11112112111111', '..1.111111.1..', '.....1111.....', '......11......', '.......4......', '......4.......', '......4.......']]
  };
  const INKS = [
    { 1: '#ff9a4a', 2: '#ffd89a', 3: '#241a4a', 4: '#ff6f4e', light: [255, 146, 70] },
    { 1: '#5ff0e4', 2: '#d6fff6', 3: '#16204e', 4: '#2fb4d8', light: [96, 240, 230] },
    { 1: '#ff7fa0', 2: '#ffd0cf', 3: '#241a4a', 4: '#ff9a4a', light: [255, 112, 140] },
    { 1: '#8f9cff', 2: '#c9c7f3', 3: '#16204e', 4: '#6a72e6', light: [130, 140, 255] }
  ];
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function sprite(kind, ink, px){
    return ART[kind].map(rows => { const c = canvas(rows[0].length * px, rows.length * px), g = c.getContext('2d');
      rows.forEach((row, y) => [...row].forEach((k, x) => { if (ink[k]){ g.fillStyle = ink[k]; g.fillRect(x * px, y * px, px, px); } })); return c; });
  }
  function halo(col, s){ const c = canvas(s, s), g = c.getContext('2d'), k = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); k.addColorStop(0, rgb(col, .5)); k.addColorStop(.35, rgb(col, .17)); k.addColorStop(1, rgb(col, 0)); g.fillStyle = k; g.fillRect(0, 0, s, s); return c; }

  /* the same fish as soft light: blurred by stacking faint offset copies */
  function soften(im, k){ const m = 14, c = canvas(im.width * k + m * 2, im.height * k + m * 2), g = c.getContext('2d'); g.globalAlpha = .09; g.imageSmoothingEnabled = true;
    for (let i = 0; i < 26; i++){ const a = i * 2.4, d = Math.sqrt(i / 26) * 4; g.drawImage(im, m + Math.cos(a) * d * 1.4, m + Math.sin(a) * d, im.width * k, im.height * k); } return c; }

  function plant(){
    const r = rnd(29), small = W < 700;
    dashes = Array.from({ length: Math.round(clamp(W * yW / 480, 220, 800)) }, () => { const x = r() * W, y = 14 + r() * (yW - 20), d = far(x, y);
      return { x, y, d, a: Math.atan2(y - yW, x - cx) + Math.PI / 2 + (r() - .5) * .7, l: 7 + d * 30 * (.6 + r() * .8), w: 1.6 + d * 5, p: r() * 6.28, s: .5 + r() * .9, c: r() < .7 ? CYAN : [126, 150, 255] }; });
    glints = Array.from({ length: Math.round(clamp(W / 11, 36, 120)) }, () => { const t = Math.pow(r(), 1.6); return { t, x: cx + (r() - .5) * open * (1.7 + t * 6), y: yW + 4 + t * Math.min(H - yW, 560), l: 8 + t * 46, p: r() * 6.28, s: .7 + r() * 1.3 }; });
    const count = small ? Math.ceil(FISH * .6) : FISH, depth = H - yW - 110;
    school = Array.from({ length: count + 1 }, (_, i) => { const ray = i === count, ink = INKS[ray ? 3 : [0, 1, 0, 2, 1, 0][i % 6]], k = (i + .5) / (count + 1), px = ray ? (small ? 3 : 5) : 3 + (i % 3 ? 0 : 1);
      const img = sprite(ray ? 'ray' : 'fish', ink, px);
      return { ray, ink, soft: soften(img[0], ray ? 1.5 : 2.2), dir: i % 2 ? 1 : -1, x: r() * W, base: yW + 44 + (ray ? .7 : (i * .618 + .1) % 1) * depth, v: (ray ? 13 : 17 + r() * 14), p: r() * 6.28, img, halo: halo(ink.light, ray ? 300 : 190) }; });
  }

  function draw(t){
    G.setTransform(SG, 0, 0, SG, 0, 0); G.clearRect(0, 0, W, H);
    G.globalCompositeOperation = 'lighter'; G.lineCap = 'round'; G.imageSmoothingEnabled = true;
    /* where each fish is, and where its light lands on the ceiling */
    for (const f of school){
      const span = W + 240; f.X = ((f.x + f.dir * f.v * t) % span + span) % span - 120; f.Y = f.base + Math.sin(t * .5 + f.p) * 13;
      f.up = clamp(yW - 26 - (f.Y - yW - 40) / (H - yW - 110) * (yW - 70), 36, yW - 26); f.reach = f.ray ? 150 : 100;
      const gx = Math.max(quiet[0] - f.X, f.X - quiet[2], 0), gy = Math.max(quiet[1] - f.up, f.up - quiet[3], 0); f.dim = .22 + .78 * clamp(Math.hypot(gx, gy) / 110, 0, 1);
    }
    /* ripples of light on the rock; near a fish they take its colour */
    for (const d of dashes){
      const wob = Math.sin(t * d.s + d.p), base = Math.pow(Math.max(0, Math.sin(t * d.s * .6 + d.p + d.x / 130 + d.y / 90)), 5) * .3 * (1 - d.d * .6);
      let a = base, c = d.c;
      for (const f of school){ const q = Math.hypot(d.x - f.X, (d.y - f.up) * 1.25) / f.reach; if (q < 1){ const k = (1 - q) * (1 - q) * (.72 + .28 * wob) * f.dim; if (k > a){ a = k; c = f.ink.light; } } }
      if (a < .035) continue;
      G.strokeStyle = rgb(c, a); G.lineWidth = d.w * (1 + a); const l = d.l * (.8 + .2 * wob) / 2, x = d.x + wob * 5, y = d.y + Math.cos(t * d.s + d.p) * 3, ca = Math.cos(d.a), sa = Math.sin(d.a);
      G.beginPath(); G.moveTo(x - ca * l, y - sa * l); G.quadraticCurveTo(x + sa * l * .25, y - ca * l * .25, x + ca * l, y + sa * l); G.stroke();
    }
    /* the fish themselves, upside down and rippling, on the ceiling */
    for (const f of school){
      const im = f.soft, bands = 12, bh = im.height / bands;
      G.globalAlpha = .55 * f.dim; G.drawImage(f.halo, f.X - 120, f.up - 85, 240, 170); G.globalAlpha = .75 * f.dim;
      for (let b = 0; b < bands; b++){
        const off = Math.sin(t * 1.5 + b * .6 + f.p) * 7;
        G.save(); G.translate(f.X + off, f.up); G.scale(f.dir, -1); G.drawImage(im, 0, b * bh, im.width, bh, -im.width / 2, -im.height / 2 + b * bh, im.width, bh); G.restore();
      }
      G.globalAlpha = 1;
    }
    /* light on the water */
    for (const g of glints){ const a = Math.pow(Math.max(0, Math.sin(t * g.s + g.p)), 2) * .5 * (1 - g.t * .75); if (a < .03) continue;
      G.strokeStyle = rgb([150, 240, 240], a); G.lineWidth = 1.5 + g.t * 3; G.beginPath(); G.moveTo(g.x - g.l / 2, g.y); G.quadraticCurveTo(g.x, g.y - 2, g.x + g.l / 2, g.y); G.stroke(); }
    /* pixel fish in the water */
    for (const f of school){ const s = f.halo.width; G.drawImage(f.halo, f.X - s / 2, f.Y - s / 2); }
    G.globalCompositeOperation = 'source-over'; G.imageSmoothingEnabled = false;
    for (const f of school){ const im = f.img[Math.floor(t * (f.ray ? 1.4 : 3) + f.p) % 2]; G.save(); G.translate(Math.round(f.X), Math.round(f.Y)); G.scale(f.dir, 1); G.globalAlpha = .95; G.drawImage(im, -im.width / 2, -im.height / 2); G.restore(); }
  }

  function build(){
    const w = desk.clientWidth, h = desk.offsetHeight; if (w === W && Math.abs(h - H) < 3) return;
    W = w; H = h; S = Math.min(devicePixelRatio || 1, Math.sqrt(1.9e6 / (W * H))); SG = Math.min(1, Math.sqrt(8e5 / (W * H)));
    [[rock, S], [glow, SG]].forEach(([c, k]) => { c.width = Math.round(W * k); c.height = Math.round(H * k); });
    const d = desk.getBoundingClientRect(), small = W < 700;
    yW = Math.round(boat.offsetTop + (small ? 96 : 128)); open = clamp(W * .1, 60, 128); cx = W / 2;
    /* the words sit on the ceiling too, so the light stays low behind them */
    const q = document.querySelector('.welcome').getBoundingClientRect(); quiet = [q.left - d.left, q.top - d.top, q.right - d.left, q.bottom - d.top];
    paintRock(); paintBoat(); plant(); draw(last / 1000);
  }
  let last = 9000, seen = 0;
  function frame(now){
    requestAnimationFrame(frame);
    if (document.hidden || document.documentElement.classList.contains('reading')){ seen = now; return; }
    if (now - seen < 38) return;
    last += Math.min(80, now - seen); seen = now; draw(last / 1000);
  }
  build(); document.fonts.ready.then(build); addEventListener('load', build);
  let wait; new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(build, 160); }).observe(desk);
  if (!still) requestAnimationFrame(frame);
})();
