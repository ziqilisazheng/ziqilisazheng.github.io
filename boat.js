/* The art page's setting: a rowboat in a sea cave.
   The cave, the boat and the lantern are paintings in assets/cave/ (a wide set and a tall set for phones).
   This file fits them around the zines, then animates the light: a few glowing koi, their
   reflections on the rock overhead, and the twinkling specks on the vines and in the water. */
(() => {
  const FISH = 5;                       /* how many koi */
  const $ = id => document.getElementById(id), desk = $('desk'), rock = $('rock'), glow = $('glow'), hull = $('hull'), boat = $('boat'), lantern = $('lantern');
  const G = glow.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rgb = (c, a = 1) => `rgba(${c.join()},${a})`;
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  /* each painting: its size, where its horizon is, and the length of its boat */
  const SET = { wide: { w: 2200, h: 1375, sky: .27, len: 1.20, bh: 1 }, tall: { w: 1300, h: 2058, sky: .37, len: 1.62, bh: 1688 / 1500 } };
  /* the small lights in each painting, as fractions of its width and height */
  const LIGHTS = {"wide":{"vine":[[0.256,0.254],[0.479,0.175],[0.449,0.184],[0.819,0.182],[0.579,0.146],[0.422,0.189],[0.483,0.13],[0.679,0.146],[0.49,0.128],[0.331,0.258],[0.406,0.106],[0.39,0.1],[0.481,0.105],[0.669,0.203],[0.447,0.212],[0.44,0.165],[0.357,0.26],[0.425,0.127],[0.514,0.26],[0.682,0.18],[0.33,0.157],[0.48,0.153],[0.682,0.202],[0.518,0.18],[0.687,0.255],[0.495,0.226],[0.441,0.138],[0.221,0.164],[0.391,0.153],[0.534,0.156],[0.413,0.212],[0.572,0.189],[0.568,0.202],[0.698,0.253],[0.536,0.117],[0.704,0.104],[0.495,0.249],[0.401,0.14],[0.439,0.239],[0.67,0.242],[0.405,0.168],[0.436,0.214],[0.486,0.075],[0.355,0.209],[0.474,0.153],[0.412,0.155]],"sea":[[0.855,0.558],[0.681,0.806],[0.204,0.516],[0.181,0.489],[0.84,0.595],[0.967,0.911],[0.63,0.661],[0.772,0.51],[0.076,0.534],[0.555,0.654],[0.845,0.717],[0.499,0.722],[0.881,0.584],[0.877,0.769],[0.652,0.529],[0.056,0.553],[0.049,0.526],[0.589,0.618],[0.675,0.794],[0.983,0.654],[0.856,0.54],[0.683,0.308],[0.866,0.676],[0.946,0.607],[0.544,0.537],[0.866,0.649],[0.949,0.695],[0.594,0.633],[0.623,0.627],[0.842,0.814],[0.602,0.553],[0.176,0.492],[0.171,0.526],[0.487,0.683],[0.687,0.647],[0.946,0.849],[0.27,0.647],[0.584,0.644],[0.63,0.769],[0.717,0.62],[0.754,0.57],[0.978,0.996],[0.665,0.67],[0.982,0.75],[0.569,0.557],[0.012,0.605],[0.727,0.665],[0.877,0.641],[0.535,0.593],[0.799,0.612],[0.755,0.526],[0.932,0.695],[0.521,0.525],[0.858,0.73],[0.507,0.46],[0.889,0.758],[0.634,0.611],[0.817,0.596],[0.898,0.542],[0.137,0.553],[0.611,0.531],[0.709,0.663],[0.809,0.608],[0.514,0.688],[0.924,0.735],[0.86,0.566],[0.875,0.652],[0.912,0.852],[0.72,0.743],[0.873,0.962],[0.624,0.514],[0.993,0.737],[0.995,0.642],[0.627,0.612],[0.775,0.611],[0.425,0.986],[0.954,0.567],[0.856,0.983],[0.764,0.738],[0.59,0.564],[0.693,0.623],[0.466,0.663],[0.356,0.295],[0.996,0.78],[0.695,0.682],[0.415,0.305],[0.856,0.714],[0.607,0.537],[0.697,0.737],[0.721,0.57],[0.557,0.691],[0.986,0.686],[0.907,0.567],[0.699,0.746],[0.87,0.577],[0.88,0.683],[0.826,0.53],[0.606,0.735],[0.767,0.801],[0.631,0.751],[0.807,0.58],[0.575,0.855],[0.636,0.65],[0.651,0.302],[0.223,0.292],[0.567,0.514],[0.081,0.514],[0.859,0.58],[0.972,0.891],[0.798,0.604],[0.894,0.705],[0.281,0.466],[0.63,0.54],[0.099,0.538],[0.64,0.652],[0.904,0.83],[0.656,0.676],[0.745,0.566],[0.104,0.564],[0.943,0.685],[0.799,0.514],[0.187,0.524],[0.677,0.507],[0.997,0.575],[0.891,0.603],[0.448,0.965],[0.961,0.748],[0.79,0.613],[0.996,0.824],[0.591,0.783],[0.948,0.57],[0.601,0.52],[0.641,0.537],[0.595,0.455],[0.761,0.628],[0.096,0.555],[0.988,0.995],[0.686,0.601],[0.547,0.583],[0.784,0.661],[0.111,0.503],[0.616,0.555],[0.914,0.618],[0.165,0.521],[0.846,0.581],[0.673,0.636],[0.123,0.579],[0.885,0.692],[0.74,0.752],[0.684,0.77]]},"tall":{"vine":[[0.714,0.21],[0.545,0.214],[0.405,0.203],[0.642,0.166],[0.375,0.278],[0.369,0.21],[0.806,0.152],[0.404,0.147],[0.341,0.287],[0.761,0.123],[0.522,0.331],[0.491,0.072],[0.757,0.167],[0.492,0.357],[0.499,0.121],[0.471,0.229],[0.779,0.243],[0.498,0.191],[0.325,0.295],[0.418,0.315],[0.773,0.328],[0.478,0.144],[0.459,0.296],[0.341,0.316],[0.529,0.313],[0.801,0.36],[0.394,0.209],[0.621,0.184],[0.393,0.174],[0.403,0.229],[0.638,0.209],[0.819,0.285],[0.402,0.35],[0.322,0.261],[0.551,0.165],[0.478,0.189],[0.496,0.173],[0.541,0.18],[0.265,0.317],[0.416,0.245],[0.825,0.329],[0.619,0.22],[0.27,0.364],[0.392,0.228],[0.355,0.278],[0.625,0.124]],"sea":[[0.623,0.551],[0.783,0.704],[0.332,0.476],[0.888,0.606],[0.647,0.659],[0.788,0.375],[0.534,0.571],[0.308,0.982],[0.718,0.529],[0.643,0.638],[0.609,0.526],[0.995,0.567],[0.304,0.49],[0.506,0.632],[0.445,0.554],[0.969,0.588],[0.895,0.558],[0.999,0.624],[0.618,0.571],[0.64,0.536],[0.658,0.497],[0.113,0.545],[0.496,0.477],[0.336,0.471],[0.269,0.386],[0.861,0.59],[0.567,0.475],[0.707,0.489],[0.801,0.599],[0.62,0.743],[0.662,0.529],[0.955,0.613],[0.832,0.605],[0.588,0.543],[0.897,0.597],[0.672,0.54],[0.999,0.585],[0.658,0.718],[0.897,0.631],[0.855,0.539],[0.989,0.563],[0.895,0.602],[0.924,0.702],[0.446,0.625],[0.977,0.638],[0.956,0.591],[0.858,0.561],[0.885,0.555],[0.753,0.526],[0.563,0.636],[0.585,0.602],[0.915,0.578],[0.462,0.49],[0.901,0.59],[0.805,0.552],[0.488,0.655],[0.775,0.53],[0.956,0.586],[0.954,0.559],[0.868,0.551],[0.493,0.493],[0.21,0.512],[0.531,0.635],[0.779,0.576],[0.781,0.609],[0.743,0.571],[0.811,0.541],[0.516,0.541],[0.915,0.566],[0.699,0.597],[0.543,0.698],[0.688,0.771],[0.663,0.564],[0.362,0.479],[0.619,0.599],[0.71,0.619],[0.732,0.596],[0.551,0.638],[0.742,0.542],[0.941,0.613],[0.935,0.565],[0.71,0.541],[0.665,0.55],[0.969,0.569],[0.881,0.704],[0.525,0.647],[0.539,0.691],[0.597,0.573],[0.842,0.563],[0.989,0.708],[0.649,0.525],[0.832,0.549],[0.854,0.712],[0.973,0.581],[0.417,0.812],[0.511,0.491],[0.626,0.58],[0.1,0.541],[0.853,0.551],[0.604,0.548],[0.713,0.562],[0.982,0.588],[0.831,0.599],[0.943,0.587],[0.79,0.589],[0.989,0.654],[0.778,0.684],[0.771,0.54],[0.79,0.677],[0.435,0.478],[0.488,0.488],[0.507,0.471],[0.719,0.546],[0.714,0.558],[0.784,0.539],[0.641,0.642],[0.824,0.564],[0.631,0.697],[0.663,0.671],[0.778,0.891],[0.54,0.481],[0.199,0.526],[0.379,0.826],[0.679,0.536],[0.456,0.956],[0.693,0.545],[0.91,0.55],[0.781,0.588],[0.56,0.467],[0.791,0.537],[0.779,0.565],[0.481,0.483],[0.623,0.592],[0.409,0.575],[0.8,0.581],[0.798,0.689],[0.618,0.647],[0.917,0.665],[0.672,0.483],[0.492,0.535],[0.989,0.575],[0.363,0.393],[0.645,0.557],[0.719,0.612],[0.756,0.611],[0.662,0.573],[0.702,0.568],[0.742,0.631],[0.168,0.543],[0.561,0.535]]}};

  let kind, P, W, H, SG, yW, bg, mask = {}, quiet, school = [], dashes = [], spots = [], sheet;

  /* where a point of the boat model lands in its painting, as fractions */
  function at(x, y, z){
    const el = 1.02, D = 6.2, s = Math.sin(el), c = Math.cos(el), Y = y - .25, Z = z + .22, d = D - (Y * s + Z * c), v = (Y * c - Z * s) * D / d, u = x * D / d;
    return [.5 + u / 3.9, .5 - v / 3.9 / P.bh];
  }
  const sheer = z => { const t = (z + P.len) / (2 * P.len); return .40 + .20 * Math.pow(1 - t, 2.4) + .04 * t * t; };

  function fit(){
    kind = W > H * 1.02 ? 'wide' : 'tall';
    const src = `assets/cave/${kind}.webp`; if (rock.getAttribute('src') !== src) rock.src = src;
    /* the boat goes round the zines: its floor between the two seats holds both rows */
    const b = boat.getBoundingClientRect(), deck = $('zines').getBoundingClientRect(), zs = [...document.querySelectorAll('.zine')].map(z => z.getBoundingClientRect());
    const l = Math.min(...zs.map(r => r.left)), r = Math.max(...zs.map(r => r.right)), t = Math.min(...zs.map(r => r.top)) - b.top, e = Math.max(...zs.map(r => r.bottom)) - b.top;
    /* the longer boat is for zines stacked tall, as on a phone */
    const long = (e - t) / (r - l) > .9 ? 'tall' : 'wide', L = SET[long].len, hs = `assets/cave/boat-${long}.webp`; P = SET[long]; if (hull.getAttribute('src') !== hs) hull.src = hs;
    const top = at(0, .47, -.70 * L + .09)[1], end = at(0, .28, L - .32)[1], half = at(.80, .10, L * .55)[0] - .5;
    let w = (r - l) * 1.05 / 2 / half; if (W < 700) w = Math.min(w, W * 1.14 / (2 * (at(.93, .42, L * .5)[0] - .5)));
    const h = clamp((e - t + 14) / (end - top), w * P.bh * .84, w * P.bh * 1.2), y = (t + e) / 2 - (top + end) / 2 * h, x = W / 2 - w / 2;
    Object.assign(hull.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    const hook = at(-.005, sheer(-.9 * L) + .665, -.9 * L - .02), lw = clamp(w * .066, 46, 104);
    Object.assign(lantern.style, { left: x + hook[0] * w - lw / 2 + 'px', top: y + hook[1] * h - lw * .06 + 'px', width: lw + 'px' });
    boat.style.setProperty('--ly', y + hook[1] * h + lw + 'px');
    /* the cave: the far water meets the mist just behind the bow */
    yW = Math.round(boat.offsetTop + y + at(0, sheer(-L), -L)[1] * h - (W < 700 ? 8 : 14));
    P = SET[kind]; const s = Math.max(W / P.w, yW / (P.sky * P.h), (H - yW) / ((1 - P.sky) * P.h)); bg = { w: P.w * s, h: P.h * s }; bg.x = (W - bg.w) / 2; bg.y = yW - P.sky * bg.h;
    Object.assign(rock.style, { left: bg.x + 'px', top: bg.y + 'px', width: bg.w + 'px', height: bg.h + 'px' });
    for (const part of ['rock', 'water']) if (!mask[kind + part]){ const m = mask[kind + part] = new Image(); m.src = `assets/cave/${kind}-${part}.webp`; }
  }

  /* a koi seen from above, glowing under the water: one small painting for each beat of its tail */
  const KOI = [
    { body: [255, 138, 62], belly: [255, 214, 150], light: [255, 140, 66] },
    { body: [84, 226, 232], belly: [214, 255, 250], light: [84, 226, 236] },
    { body: [255, 116, 128], belly: [255, 212, 200], light: [255, 112, 128] },
    { body: [240, 236, 255], belly: [255, 150, 84], light: [170, 180, 255] }
  ];
  function koi(ink, size, seed){
    return Array.from({ length: 12 }, (_, f) => {
      const c = canvas(size * 1.5, size * .8), g = c.getContext('2d'), r = rnd(seed), ph = f / 12 * 6.283; g.translate(size * .78, size * .4); g.scale(size / 2, size / 2); g.lineCap = g.lineJoin = 'round';
      /* spine from the nose (1) to the root of the tail (-1) */
      const bend = s => Math.sin(ph + s * 2.3) * .13 * Math.pow((1 - s) / 2, 1.4), th = s => .205 * Math.pow(Math.max(0, 1 - s), .42) * Math.pow((s + 1.12) / 2.12, .85);
      const fin = (x, side, len, sweep) => { const y = bend(x) + side * th(x) * .8; g.beginPath(); g.moveTo(x + .1, y); g.quadraticCurveTo(x - .02, y + side * len, x - sweep, y + side * len * .95); g.quadraticCurveTo(x - sweep * .7, y + side * len * .3, x - .12, y); g.fill(); };
      g.fillStyle = rgb(ink.belly, .5); [-1, 1].forEach(s => { fin(.42, s, .30 + .04 * Math.sin(ph), .34); fin(-.28, s, .15, .24); });
      const ty = bend(-1), sw = Math.sin(ph - 2.9) * .16;
      g.beginPath(); g.moveTo(-.92, ty - .04); g.bezierCurveTo(-1.15, ty - .10 + sw * .5, -1.35, ty - .26 + sw, -1.54, ty - .24 + sw * 1.4); g.quadraticCurveTo(-1.32, ty + sw * .9, -1.50, ty + .22 + sw * 1.4); g.bezierCurveTo(-1.32, ty + .24 + sw, -1.12, ty + .10 + sw * .5, -.92, ty + .04); g.fill();
      const shape = () => { g.beginPath(); for (let s = -1; s <= 1.001; s += .08) g.lineTo(s, bend(s) - th(s)); for (let s = 1; s >= -1.001; s -= .08) g.lineTo(s, bend(s) + th(s)); g.closePath(); };
      shape(); g.fillStyle = rgb(ink.body); g.fill(); g.save(); shape(); g.clip();
      for (let i = 0; i < 26; i++){ const s = r() * 1.9 - .95, o = (r() * 2 - 1) * .17, q = r(); g.strokeStyle = rgb(q < .55 ? ink.belly : q < .8 ? [255, 255, 255] : [60, 40, 90], .16 + r() * .22); g.lineWidth = .02 + r() * .05; g.beginPath(); g.moveTo(s, bend(s) + o); g.lineTo(s - .22, bend(s - .22) + o * .9); g.stroke(); }
      g.restore(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .026; g.beginPath(); for (let s = .7; s >= -.9; s -= .1) g.lineTo(s, bend(s)); g.stroke();
      return c; });
  }
  function halo(col, s, k = .5){ const c = canvas(s, s), g = c.getContext('2d'), q = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); q.addColorStop(0, rgb(col, k)); q.addColorStop(.35, rgb(col, k * .34)); q.addColorStop(1, rgb(col, 0)); g.fillStyle = q; g.fillRect(0, 0, s, s); return c; }
  /* the same koi as soft light: blurred by stacking faint offset copies */
  function soften(im, k){ const m = 14, c = canvas(im.width * k + m * 2, im.height * k + m * 2), g = c.getContext('2d'); g.globalAlpha = .09;
    for (let i = 0; i < 26; i++){ const a = i * 2.4, d = Math.sqrt(i / 26) * 5; g.drawImage(im, m + Math.cos(a) * d * 1.4, m + Math.sin(a) * d, im.width * k, im.height * k); } return c; }

  function plant(){
    const r = rnd(29), small = W < 700, n = small ? 4 : FISH, depth = H - yW - 90, side = W * .5;
    school = Array.from({ length: n }, (_, i) => { const ink = KOI[[0, 1, 0, 3, 2][i % 5]], t = (i * .618 + .22) % 1, size = (small ? 40 : 54) * (.62 + t * .75), img = koi(ink, size, i + 3);
      return { ink, img, soft: soften(img[3], small ? 1.3 : 1.45), halo: halo(ink.light, Math.round(size * 3.4), .42), dir: i % 2 ? 1 : -1, x: r() * W, base: yW + 54 + t * depth, v: 9 + r() * 9, p: r() * 6.28 }; });
    dashes = Array.from({ length: Math.round(clamp(W * yW / 620, 160, 620)) }, () => { const x = r() * W, y = r() * yW; return { x, y, a: Math.atan2(y - yW, x - W / 2) + Math.PI / 2 + (r() - .5) * .8, l: 8 + r() * 20, w: 1.2 + r() * 2.6, p: r() * 6.28, s: .5 + r() * .9 }; });
    const spot = (q, sea) => ({ x: bg.x + q[0] * bg.w, y: bg.y + q[1] * bg.h, sea, p: r() * 6.28, s: sea ? .5 + r() * 1.6 : .35 + r() * .7, z: sea ? 5 + r() * 7 + (q[1] - P.sky) * 16 : 20 + r() * 22 });
    spots = [...LIGHTS[kind].vine.map(q => spot(q, false)), ...LIGHTS[kind].sea.map(q => spot(q, true))].filter(s => s.x > -20 && s.x < W + 20 && s.y > -20 && s.y < H + 20 && !(s.x > quiet[0] - 14 && s.x < quiet[2] + 14 && s.y > quiet[1] - 14 && s.y < quiet[3] + 14));
    sheet = canvas(W * SG, yW * SG);
  }
  const DOT = halo([190, 236, 255], 64, .95), LAMP = halo([120, 230, 255], 96, .5);

  function draw(t){
    /* where each koi is, and where its light lands on the rock overhead */
    for (const f of school){
      const span = W + 240; f.X = ((f.x + f.dir * f.v * t) % span + span) % span - 120; f.Y = f.base + Math.sin(t * .35 + f.p) * 16; f.tilt = Math.cos(t * .35 + f.p) * .16 * f.dir;
      const off = Math.abs(f.X - W / 2) / (W / 2); f.up = clamp(yW * (.16 + .62 * off * off + .10 * Math.sin(f.p)), 26, yW - 30); f.reach = 105;
      const gx = Math.max(quiet[0] - f.X, f.X - quiet[2], 0), gy = Math.max(quiet[1] - f.up, f.up - quiet[3], 0); f.dim = .2 + .8 * clamp(Math.hypot(gx, gy) / 110, 0, 1);
    }
    /* reflections are drawn on their own sheet, then cut to the shape of the rock */
    const C = sheet.getContext('2d'), m = mask[kind + 'rock'], sea = mask[kind + 'water'];
    C.setTransform(1, 0, 0, 1, 0, 0); C.globalCompositeOperation = 'source-over'; C.clearRect(0, 0, sheet.width, sheet.height);
    if (m.complete && m.naturalWidth){
      C.setTransform(SG, 0, 0, SG, 0, 0); C.globalCompositeOperation = 'lighter'; C.lineCap = 'round';
      for (const d of dashes){
        const wob = Math.sin(t * d.s + d.p); let a = Math.pow(Math.max(0, Math.sin(t * d.s * .6 + d.p + d.x / 130 + d.y / 90)), 5) * .13, c = [96, 170, 255];
        for (const f of school){ const q = Math.hypot(d.x - f.X, (d.y - f.up) * 1.25) / f.reach; if (q < 1){ const k = (1 - q) * (1 - q) * (.5 + .25 * wob) * f.dim; if (k > a){ a = k; c = f.ink.light; } } }
        if (a < .03) continue;
        const l = d.l * (.8 + .2 * wob) / 2, x = d.x + wob * 5, y = d.y + Math.cos(t * d.s + d.p) * 3, ca = Math.cos(d.a), sa = Math.sin(d.a);
        C.strokeStyle = rgb(c, a); C.lineWidth = d.w * (1 + a); C.beginPath(); C.moveTo(x - ca * l, y - sa * l); C.quadraticCurveTo(x + sa * l * .25, y - ca * l * .25, x + ca * l, y + sa * l); C.stroke();
      }
      for (const f of school){
        const im = f.soft, bands = 12, bh = im.height / bands; C.globalAlpha = .5 * f.dim; C.drawImage(f.halo, f.X - 115, f.up - 80, 230, 160); C.globalAlpha = .62 * f.dim;
        for (let b = 0; b < bands; b++){ C.save(); C.translate(f.X + Math.sin(t * 1.5 + b * .6 + f.p) * 6, f.up); C.scale(f.dir, -1); C.drawImage(im, 0, b * bh, im.width, bh, -im.width / 2, -im.height / 2 + b * bh, im.width, bh); C.restore(); }
        C.globalAlpha = 1;
      }
      C.globalCompositeOperation = 'destination-in'; C.drawImage(m, bg.x, bg.y, bg.w, bg.h);
    }
    G.setTransform(1, 0, 0, 1, 0, 0); G.clearRect(0, 0, glow.width, glow.height); G.setTransform(SG, 0, 0, SG, 0, 0); G.globalCompositeOperation = 'lighter';
    /* koi under the water; the rocks hide them */
    for (const f of school){ const s = f.halo.width; G.globalAlpha = .8 + .2 * Math.sin(t * .9 + f.p); G.drawImage(f.halo, f.X - s / 2, f.Y - s / 2); }
    G.globalCompositeOperation = 'source-over'; G.globalAlpha = .86;
    for (const f of school){ const im = f.img[Math.floor(t * 7 + f.p * 2) % 12]; G.save(); G.translate(f.X, f.Y); G.scale(f.dir, 1); G.rotate(f.tilt * f.dir); G.drawImage(im, -im.width / 2, -im.height / 2); G.restore(); }
    if (sea.complete && sea.naturalWidth){ G.globalAlpha = 1; G.globalCompositeOperation = 'destination-in'; G.drawImage(sea, bg.x, bg.y, bg.w, bg.h); }
    G.globalAlpha = 1; G.globalCompositeOperation = 'lighter'; G.drawImage(sheet, 0, 0, W, sheet.height / SG);
    /* specks in the water and lights on the vines, each breathing in its own time */
    G.globalCompositeOperation = 'lighter';
    for (const s of spots){ const a = Math.pow(.5 + .5 * Math.sin(t * s.s + s.p), s.sea ? 3 : 1.4), z = s.z * (.7 + .5 * a); if (a < .05) continue; G.globalAlpha = a * (s.sea ? .95 : .75); const x = s.x + (s.sea ? Math.sin(t * .3 + s.p) * 4 : 0); G.drawImage(s.sea ? DOT : LAMP, x - z / 2, s.y - z / 2, z, z); }
    G.globalAlpha = 1;
  }

  function build(){
    const w = desk.clientWidth, h = desk.offsetHeight; if (w === W && Math.abs(h - H) < 3) return;
    W = w; H = h; SG = Math.min(devicePixelRatio || 1, Math.sqrt(1.1e6 / (W * H))); glow.width = Math.round(W * SG); glow.height = Math.round(H * SG);
    const d = desk.getBoundingClientRect(), q = document.querySelector('.welcome').getBoundingClientRect(); quiet = [q.left - d.left, q.top - d.top, q.right - d.left, q.bottom - d.top];
    fit(); plant(); draw(last / 1000);
  }
  let last = 9000, seen = 0;
  function frame(now){
    requestAnimationFrame(frame);
    if (document.hidden || document.documentElement.classList.contains('reading')){ seen = now; return; }
    if (now - seen < 38) return;
    last += Math.min(80, now - seen); seen = now; draw(last / 1000);
  }
  build(); addEventListener('load', () => still && draw(9));
  let wait; new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(build, 160); }).observe(desk);
  if (!still) requestAnimationFrame(frame);
})();
