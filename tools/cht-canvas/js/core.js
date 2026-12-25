/* CHT Canvas — core: formats, fonts, text layout, shapes, canvas renderer, storage. */
(function () {
  'use strict';
  const PS = (window.PS = window.PS || {});

  PS.uid = () => Math.random().toString(36).slice(2, 10);
  PS.clone = (o) => JSON.parse(JSON.stringify(o));

  /* ---------------- Formats ---------------- */
  PS.FORMATS = [
    { id: 'ig_post', name: 'Instagram Post', sub: 'Square 1:1', w: 1080, h: 1080 },
    { id: 'ig_portrait', name: 'Instagram Portrait', sub: 'Feed 4:5', w: 1080, h: 1350 },
    { id: 'story', name: 'Story / Reel', sub: 'Instagram · Facebook · TikTok', w: 1080, h: 1920 },
    { id: 'fb_post', name: 'Facebook Post', sub: 'Landscape', w: 1200, h: 630 },
    { id: 'li_post', name: 'LinkedIn Post', sub: 'Landscape', w: 1200, h: 627 },
    { id: 'x_post', name: 'X / Twitter Post', sub: '16:9', w: 1600, h: 900 },
    { id: 'yt_thumb', name: 'YouTube Thumbnail', sub: '16:9', w: 1280, h: 720 },
    { id: 'pin', name: 'Pinterest Pin', sub: '2:3', w: 1000, h: 1500 },
    { id: 'li_banner', name: 'LinkedIn Banner', sub: 'Profile / page cover', w: 1584, h: 396, group: 'web' },
    { id: 'fb_cover', name: 'Facebook Cover', sub: 'Page cover', w: 1640, h: 624, group: 'web' },
    { id: 'yt_banner', name: 'YouTube Banner', sub: 'Channel art', w: 2560, h: 1440, group: 'web' },
    { id: 'gbp', name: 'Google Business Post', sub: '4:3', w: 1200, h: 900, group: 'web' },
    { id: 'email', name: 'Email Header', sub: 'Newsletter banner', w: 1200, h: 400, group: 'web' },
    { id: 'slides', name: 'Presentation', sub: '16:9 slides', w: 1920, h: 1080, group: 'web' },
    { id: 'flyer', name: 'Flyer', sub: 'Letter 8.5×11 in · print', w: 2550, h: 3300, dpi: 300, group: 'print' },
    { id: 'postcard', name: 'Postcard', sub: '6×4 in · print', w: 1800, h: 1200, dpi: 300, group: 'print' },
    { id: 'bizcard', name: 'Business Card', sub: '3.5×2 in · print', w: 1050, h: 600, dpi: 300, group: 'print' },
    { id: 'leave_behind', name: 'One-Pager', sub: 'Letter · print', w: 2550, h: 3300, dpi: 300, group: 'print' },
  ];
  PS.formatById = (id) => PS.FORMATS.find((f) => f.id === id);
  PS.formatOf = (w, h) => PS.FORMATS.find((f) => f.w === w && f.h === h);
  PS.formatLabel = (w, h) => {
    const f = PS.formatOf(w, h);
    return f ? f.name : 'Custom size';
  };

  /* ---------------- Fonts ---------------- */
  // Weights each family ships with on Google Fonts (keep in sync with the <link> in index.html).
  PS.FONTS = [
    { name: 'Montserrat', w: [400, 500, 600, 700, 800], i: true },
    { name: 'Cormorant Garamond', w: [500, 600, 700], i: true },
    { name: 'Fraunces', w: [400, 600], i: true },
    { name: 'Open Sans', w: [300, 400, 700], i: true },
    { name: 'Inter', w: [400, 700, 800], i: true },
    { name: 'Poppins', w: [400, 700, 800], i: true },
    { name: 'Raleway', w: [400, 700, 800], i: true },
    { name: 'Space Grotesk', w: [400, 700] },
    { name: 'Playfair Display', w: [400, 700], i: true },
    { name: 'DM Serif Display', w: [400], i: true },
    { name: 'Lora', w: [400, 700], i: true },
    { name: 'Roboto Slab', w: [400, 700] },
    { name: 'Bebas Neue', w: [400] },
    { name: 'Anton', w: [400] },
    { name: 'Oswald', w: [400, 700] },
    { name: 'Pacifico', w: [400] },
    { name: 'Caveat', w: [400, 700] },
  ];

  const timeout = (ms) => new Promise((r) => setTimeout(r, ms));

  // Text can only be measured once the brand fonts are in, so everything that lays out slides waits on this.
  let fontsReady = null;
  PS.loadFonts = () => (fontsReady ??= loadFonts());
  async function loadFonts() {
    const link = document.getElementById('gfonts');
    if (link && !link.sheet) {
      await Promise.race([new Promise((r) => { link.onload = link.onerror = r; }), timeout(4000)]);
    }
    if (!document.fonts || !document.fonts.load) return;
    const jobs = [];
    for (const f of PS.FONTS) {
      for (const w of f.w) {
        jobs.push(document.fonts.load(`${w} 40px "${f.name}"`));
        if (f.i) jobs.push(document.fonts.load(`italic ${w} 40px "${f.name}"`));
      }
    }
    await Promise.race([Promise.allSettled(jobs), timeout(6000)]);
  }

  PS.cssFont = (fam) => `"${fam}", sans-serif`;
  PS.font = (e) => `${e.italic ? 'italic ' : ''}${e.fontWeight || 400} ${e.fontSize}px ${PS.cssFont(e.fontFamily)}`;

  /* ---------------- Text layout (shared by editor DOM + export canvas) ---------------- */
  const mc = document.createElement('canvas').getContext('2d');
  const layoutCache = new Map();
  PS.clearTextCache = () => layoutCache.clear();

  function wrapPara(para, maxW, measure) {
    const out = [];
    let line = null;
    for (const word of para.split(' ')) {
      const cand = line === null ? word : line + ' ' + word;
      if (measure(cand) <= maxW) { line = cand; continue; }
      if (line !== null) { out.push(line); line = null; }
      if (measure(word) <= maxW) { line = word; continue; }
      let chunk = '';
      for (const ch of [...word]) {
        if (chunk && measure(chunk + ch) > maxW) { out.push(chunk); chunk = ch; } else chunk += ch;
      }
      line = chunk;
    }
    out.push(line === null ? '' : line);
    return out;
  }

  PS.layoutText = function (e) {
    const text = e.uppercase ? (e.text || '').toUpperCase() : e.text || '';
    const key = [text, e.fontFamily, e.fontSize, e.fontWeight, e.italic, e.letterSpacing, e.w, e.lineHeight, e.align].join('\u0001');
    const hit = layoutCache.get(key);
    if (hit) return hit;
    mc.font = PS.font(e);
    const ls = e.letterSpacing || 0;
    const measure = (s) => mc.measureText(s).width + ls * [...s].length;
    const maxW = Math.max(1, e.w) + 0.5;
    const lines = [];
    for (const p of text.split('\n')) lines.push(...wrapPara(p, maxW, measure));
    const lineH = e.fontSize * (e.lineHeight || 1.2);
    const m = mc.measureText('Hg');
    const asc = m.fontBoundingBoxAscent != null ? m.fontBoundingBoxAscent : e.fontSize * 0.8;
    const desc = m.fontBoundingBoxDescent != null ? m.fontBoundingBoxDescent : e.fontSize * 0.2;
    const xs = lines.map((l) => {
      const lw = measure(l);
      if (e.align === 'center') return (e.w - lw) / 2;
      if (e.align === 'right') return e.w - lw;
      return 0;
    });
    const r = { lines, xs, lineH, height: Math.max(lineH, lines.length * lineH), asc, desc };
    if (layoutCache.size > 3000) layoutCache.clear();
    layoutCache.set(key, r);
    return r;
  };

  PS.fitText = function (e) {
    if (e.type === 'text') e.h = Math.round(PS.layoutText(e).height * 100) / 100;
  };

  PS.textShadow = (e) => ({ x: 0, y: Math.max(2, e.fontSize * 0.05), blur: Math.max(4, e.fontSize * 0.16), color: 'rgba(0,0,0,0.38)' });
  PS.boxShadow = () => ({ x: 0, y: 10, blur: 28, color: 'rgba(0,0,0,0.28)' });

  /* ---------------- Shapes (SVG path strings, used by DOM <svg> and canvas Path2D) ---------------- */
  const n = (v) => Math.round(v * 100) / 100;
  // Scale a normalized path (coords in 0..1, x/y pairs) to w×h. Supports M L C Q Z only.
  function norm(str, w, h) {
    let i = 0;
    return str.replace(/-?\d*\.?\d+/g, (num) => n(parseFloat(num) * (i++ % 2 === 0 ? w : h)));
  }
  function roundRect(w, h, r) {
    r = Math.max(0, Math.min(r || 0, w / 2, h / 2));
    if (!r) return `M0,0 H${n(w)} V${n(h)} H0 Z`;
    return `M${n(r)},0 H${n(w - r)} A${n(r)},${n(r)} 0 0 1 ${n(w)},${n(r)} V${n(h - r)} A${n(r)},${n(r)} 0 0 1 ${n(w - r)},${n(h)} H${n(r)} A${n(r)},${n(r)} 0 0 1 0,${n(h - r)} V${n(r)} A${n(r)},${n(r)} 0 0 1 ${n(r)},0 Z`;
  }
  function polygon(w, h, pts) {
    return 'M' + pts.map(([x, y]) => `${n(x * w)},${n(y * h)}`).join(' L') + ' Z';
  }
  function star(w, h, points = 5, inner = 0.42) {
    const pts = [];
    for (let k = 0; k < points * 2; k++) {
      const r = k % 2 === 0 ? 0.5 : 0.5 * inner;
      const a = -Math.PI / 2 + (k * Math.PI) / points;
      pts.push([0.5 + r * Math.cos(a), 0.5 + r * Math.sin(a) + 0.03]);
    }
    return polygon(w, h, pts);
  }
  PS.SHAPES = {
    rect: (w, h, r) => roundRect(w, h, r),
    ellipse: (w, h) => `M0,${n(h / 2)} A${n(w / 2)},${n(h / 2)} 0 1 0 ${n(w)},${n(h / 2)} A${n(w / 2)},${n(h / 2)} 0 1 0 0,${n(h / 2)} Z`,
    triangle: (w, h) => polygon(w, h, [[0.5, 0], [1, 1], [0, 1]]),
    diamond: (w, h) => polygon(w, h, [[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]]),
    hexagon: (w, h) => polygon(w, h, [[0.25, 0], [0.75, 0], [1, 0.5], [0.75, 1], [0.25, 1], [0, 0.5]]),
    star: (w, h) => star(w, h),
    burst: (w, h) => star(w, h, 12, 0.78),
    arrow: (w, h) => polygon(w, h, [[0, 0.3], [0.6, 0.3], [0.6, 0], [1, 0.5], [0.6, 1], [0.6, 0.7], [0, 0.7]]),
    heart: (w, h) => norm('M.5,.95 C.2,.72 0,.52 0,.3 C0,.12 .14,0 .3,0 C.4,0 .47,.06 .5,.15 C.53,.06 .6,0 .7,0 C.86,0 1,.12 1,.3 C1,.52 .8,.72 .5,.95 Z', w, h),
    // Drawing helpers: a square line grid (stroke only) and a leader line that ends in a dot.
    grid: (w, h) => { const st = 54; let d = ''; for (let x = st; x < w - 1; x += st) d += `M${n(x)},0 V${n(h)} `; for (let y = st; y < h - 1; y += st) d += `M0,${n(y)} H${n(w)} `; return d || 'M0,0'; },
    leader: (w, h) => { const r = Math.min(9, w / 4, h / 2); return `M${n(r)},${n(h - r)} m${-n(r)},0 a${n(r)},${n(r)} 0 1 0 ${n(2 * r)},0 a${n(r)},${n(r)} 0 1 0 ${-n(2 * r)},0 M${n(r)},${n(h - r)} L${n(Math.min(w * 0.4, h))},0 H${n(w)}`; },
    bubble: (w, h) => norm('M.1,0 L.9,0 Q1,0 1,.1 L1,.65 Q1,.75 .9,.75 L.42,.75 L.2,1 L.24,.75 L.1,.75 Q0,.75 0,.65 L0,.1 Q0,0 .1,0 Z', w, h),
  };
  PS.shapePath = (e) => (PS.SHAPES[e.shape] || PS.SHAPES.rect)(e.w, e.h, e.radius || 0);

  /* Line icons on a 24×24 grid (stroked; element type 'icon'). */
  PS.ICONS = {
    display: 'M3 4h18v12H3z M8 20h8 M12 16v4',
    film: 'M3 4h18v16H3z M7 4v16 M17 4v16 M3 8h4 M3 12h4 M3 16h4 M17 8h4 M17 12h4 M17 16h4',
    speaker: 'M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z M12 14m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M12 6.5m-1.5 0a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0',
    music: 'M9 18V5l12-2v13 M9 18a3 3 0 1 1-6 0a3 3 0 1 1 6 0z M21 16a3 3 0 1 1-6 0a3 3 0 1 1 6 0z',
    bulb: 'M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z',
    shades: 'M3 3h18 M5 3v12h14V3 M5 7h14 M5 11h14 M12 15v3 M10.5 19.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0',
    home: 'M3 11l9-8 9 8 M5 10v10h14V10 M10 20v-6h4v6',
    keypad: 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z M10 7h4 M10 11h4 M10 15h4',
    wifi: 'M2 9a15 15 0 0 1 20 0 M5 12.5a10 10 0 0 1 14 0 M8.5 16a5 5 0 0 1 7 0 M12 19.5h.01',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9 12l2 2 4-4',
    camera: 'M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z M12 13m-3.5 0a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0',
    climate: 'M12 12m-8 0a8 8 0 1 0 16 0a8 8 0 1 0-16 0 M12 12V7 M12 12l3.5 2',
    sun: 'M12 12m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M12 2v2 M12 20v2 M4.9 4.9l1.4 1.4 M17.7 17.7l1.4 1.4 M2 12h2 M20 12h2 M4.9 19.1l1.4-1.4 M17.7 6.3l1.4-1.4',
    pin: 'M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z M12 9m-2.5 0a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0',
    power: 'M12 2v10 M6.3 6.3a8 8 0 1 0 11.4 0',
    check: 'M5 12l5 5L20 7',
    arrow: 'M4 12h16 M14 6l6 6-6 6',
    phone: 'M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z',
  };
  PS.iconPath = (e) => PS.ICONS[e.icon] || PS.ICONS.check;

  // Gradient endpoints for a CSS-style angle inside a w×h box (shared by SVG and canvas).
  PS.gradientLine = (w, h, g) => {
    const a = (g.angle * Math.PI) / 180;
    const dx = Math.sin(a), dy = -Math.cos(a);
    const len = Math.abs(w * dx) + Math.abs(h * dy);
    return { x1: w / 2 - (dx * len) / 2, y1: h / 2 - (dy * len) / 2, x2: w / 2 + (dx * len) / 2, y2: h / 2 + (dy * len) / 2 };
  };

  /* ---------------- Images & uploads ---------------- */
  PS.uploads = new Map(); // id -> {id, src, w, h, name, created}
  PS.resolveSrc = (src) => {
    if (!src) return null;
    if (src.startsWith('brand:')) { const a = PS.BRAND_ASSETS && PS.BRAND_ASSETS[src.slice(6)]; return a ? a.src : null; }
    if (src.startsWith('upload:')) {
      const u = PS.uploads.get(src.slice(7));
      return u ? u.src : null;
    }
    return src;
  };
  const imgCache = new Map();
  PS.loadImage = (src) => {
    if (!src) return Promise.resolve(null);
    if (!imgCache.has(src)) {
      imgCache.set(src, new Promise((res) => {
        const im = new Image();
        if (!src.startsWith('data:') && !src.startsWith('blob:')) im.crossOrigin = 'anonymous';
        im.onload = () => res(im);
        im.onerror = () => res(null);
        im.src = src;
      }));
    }
    return imgCache.get(src);
  };

  PS.readFileAsDataURL = (file) => new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = () => rej(r.error);
    r.readAsDataURL(file);
  });

  PS.saveUpload = async function (file) {
    let src = await PS.readFileAsDataURL(file);
    let img = await PS.loadImage(src);
    if (!img) throw new Error('Could not read image ' + file.name);
    let w = img.naturalWidth || 1000, h = img.naturalHeight || 1000;
    const MAX = 2400;
    if (Math.max(w, h) > MAX && !/svg/.test(file.type)) {
      const s = MAX / Math.max(w, h);
      const c = document.createElement('canvas');
      c.width = Math.round(w * s); c.height = Math.round(h * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      src = /png|webp|gif/.test(file.type) ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.9);
      w = c.width; h = c.height;
    }
    const rec = { id: PS.uid(), src, w, h, name: file.name || 'image', created: Date.now() };
    await PS.db.put('uploads', rec);
    PS.uploads.set(rec.id, rec);
    return rec;
  };

  PS.loadUploads = async function () {
    const all = (await PS.db.all('uploads')) || [];
    all.sort((a, b) => b.created - a.created);
    PS.uploads = new Map(all.map((u) => [u.id, u]));
  };

  /* ---------------- Canvas renderer (export + thumbnails) ---------------- */
  PS.cssGradient = (g) => `linear-gradient(${g.angle}deg, ${g.from}, ${g.to})`;
  function canvasGradient(ctx, w, h, g) {
    const L = PS.gradientLine(w, h, g);
    const grad = ctx.createLinearGradient(L.x1, L.y1, L.x2, L.y2);
    grad.addColorStop(0, g.from);
    grad.addColorStop(1, g.to);
    return grad;
  }
  function drawCover(ctx, img, w, h) {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const s = Math.max(w / iw, h / ih);
    ctx.drawImage(img, (w - iw * s) / 2, (h - ih * s) / 2, iw * s, ih * s);
  }
  function setShadow(ctx, sh, scale) {
    ctx.shadowColor = sh.color;
    ctx.shadowOffsetX = sh.x * scale;
    ctx.shadowOffsetY = sh.y * scale;
    ctx.shadowBlur = sh.blur * scale;
  }
  function clearShadow(ctx) {
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
  }
  PS.imageFilter = (e) => {
    const b = e.brightness ?? 100, c = e.contrast ?? 100, s = e.saturation ?? 100, sp = e.sepia || 0, hr = e.hueRotate || 0;
    if (b === 100 && c === 100 && s === 100 && !sp && !hr) return 'none';
    return `brightness(${b}%) contrast(${c}%) saturate(${s}%)` + (sp ? ` sepia(${sp}%)` : '') + (hr ? ` hue-rotate(${hr}deg)` : '');
  };
  // Where an image sits inside its frame: cover-fit, then zoom (cropZoom ≥ 1) and focal point (cropX/cropY 0..1).
  PS.coverRect = (iw, ih, w, h, e) => {
    const s = Math.max(w / iw, h / ih) * Math.max(1, e.cropZoom || 1);
    const dw = iw * s, dh = ih * s;
    return { x: (w - dw) * (e.cropX ?? 0.5), y: (h - dh) * (e.cropY ?? 0.5), w: dw, h: dh };
  };

  async function drawElement(ctx, e, scale) {
    ctx.save();
    ctx.globalAlpha = e.opacity ?? 1;
    ctx.translate(e.x + e.w / 2, e.y + e.h / 2);
    if (e.rotation) ctx.rotate((e.rotation * Math.PI) / 180);
    if (e.flipX || e.flipY) ctx.scale(e.flipX ? -1 : 1, e.flipY ? -1 : 1);
    ctx.translate(-e.w / 2, -e.h / 2);

    if (e.type === 'text') {
      const L = PS.layoutText(e);
      ctx.font = PS.font(e);
      ctx.fillStyle = e.color || '#000';
      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left';
      const ls = e.letterSpacing || 0;
      const native = 'letterSpacing' in ctx;
      if (native) ctx.letterSpacing = ls + 'px';
      if (e.shadow) setShadow(ctx, PS.textShadow(e), scale);
      L.lines.forEach((line, i) => {
        const y = i * L.lineH + (L.lineH - (L.asc + L.desc)) / 2 + L.asc;
        let x = L.xs[i];
        if (native || !ls) ctx.fillText(line, x, y);
        else for (const ch of [...line]) { ctx.fillText(ch, x, y); x += ctx.measureText(ch).width + ls; }
      });
    } else if (e.type === 'shape') {
      const path = new Path2D(PS.shapePath(e));
      const hasFill = e.fillGradient || (e.fill && e.fill !== 'transparent');
      if (e.shadow) setShadow(ctx, PS.boxShadow(), scale);
      if (hasFill) { ctx.fillStyle = e.fillGradient ? canvasGradient(ctx, e.w, e.h, e.fillGradient) : e.fill; ctx.fill(path); clearShadow(ctx); }
      if (e.stroke && e.strokeWidth > 0) {
        ctx.strokeStyle = e.stroke; ctx.lineWidth = e.strokeWidth; ctx.stroke(path);
      }
    } else if (e.type === 'icon') {
      if (e.shadow) setShadow(ctx, PS.boxShadow(), scale);
      ctx.scale(e.w / 24, e.h / 24);
      ctx.strokeStyle = e.color || '#000';
      ctx.lineWidth = e.strokeWidth || 1.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke(new Path2D(PS.iconPath(e)));
    } else if (e.type === 'image') {
      const path = new Path2D(PS.SHAPES.rect(e.w, e.h, e.radius || 0));
      const src = PS.resolveSrc(e.src);
      const img = src ? await PS.loadImage(src) : null;
      if (e.shadow) {
        setShadow(ctx, PS.boxShadow(), scale);
        ctx.fillStyle = img ? '#000' : e.placeholderColor || '#e5e7eb';
        ctx.fill(path);
        clearShadow(ctx);
      }
      ctx.save();
      ctx.clip(path);
      if (img) {
        const f = PS.imageFilter(e);
        if (f !== 'none' && 'filter' in ctx) ctx.filter = f;
        const r = PS.coverRect(img.naturalWidth || img.width, img.naturalHeight || img.height, e.w, e.h, e);
        ctx.drawImage(img, r.x, r.y, r.w, r.h);
      } else {
        ctx.fillStyle = e.placeholderColor || '#e5e7eb';
        ctx.fillRect(0, 0, e.w, e.h);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  PS.renderToCanvas = async function (d, scale = 1, opts = {}) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(d.width * scale));
    c.height = Math.max(1, Math.round(d.height * scale));
    const ctx = c.getContext('2d');
    ctx.scale(scale, scale);
    const bg = d.background || {};
    if (opts.opaque) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, d.width, d.height); }
    if (bg.gradient) {
      ctx.fillStyle = canvasGradient(ctx, d.width, d.height, bg.gradient);
      ctx.fillRect(0, 0, d.width, d.height);
    } else if (bg.color && bg.color !== 'transparent') {
      ctx.fillStyle = bg.color;
      ctx.fillRect(0, 0, d.width, d.height);
    }
    if (bg.image) {
      const img = await PS.loadImage(PS.resolveSrc(bg.image));
      if (img) drawCover(ctx, img, d.width, d.height);
    }
    for (const e of d.elements) if (!e.hidden) await drawElement(ctx, e, scale);
    return c;
  };

  PS.thumbnail = async function (d, maxW = 420) {
    const s = Math.min(maxW / d.width, maxW / d.height);
    const c = await PS.renderToCanvas(d, s, { opaque: true });
    return c.toDataURL('image/jpeg', 0.8);
  };

  /* ---------------- Design helpers ---------------- */
  PS.prepareElements = function (elements) {
    return elements.map((src) => {
      const e = PS.clone(src);
      e.id = PS.uid();
      e.rotation = e.rotation || 0;
      e.opacity = e.opacity ?? 1;
      if (e.type === 'text') PS.fitText(e);
      return e;
    });
  };

  const blankBg = () => ({ color: '#ffffff', gradient: null, image: null });
  // A design is {id, name, width, height, pages: [{id, background, elements}]}.
  // Templates may give `pages`, or a single page as `background` + `elements`.
  PS.templatePages = (t) => t.pages || [{ background: t.background, elements: t.elements || [] }];
  PS.allElements = (t) => PS.templatePages(t).flatMap((p) => p.elements || []);
  PS.newDesign = function ({ width, height, name, background, elements, pages }) {
    const src = pages || [{ background, elements }];
    return {
      id: PS.uid(),
      name: name || 'Untitled design',
      width, height,
      pages: src.map((p) => ({ id: PS.uid(), ...(p.slide ? { slide: PS.clone(p.slide) } : {}), background: PS.clone(p.background || blankBg()), elements: PS.prepareElements(p.elements || []) })),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
  };
  // Upgrade designs saved before multi-page support.
  const NUMERIC = ['x', 'y', 'w', 'h', 'rotation', 'strokeWidth', 'radius', 'opacity', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'cropZoom', 'cropX', 'cropY'];
  PS.normalizeDesign = function (d) {
    if (!Array.isArray(d.pages) || !d.pages.length) {
      d.pages = [{ id: PS.uid(), background: d.background || blankBg(), elements: d.elements || [] }];
    }
    delete d.background; delete d.elements;
    for (const p of d.pages) { p.id = p.id || PS.uid(); p.background = p.background || blankBg(); p.elements = (p.elements || []).map((e) => { const c = { ...e, id: e.id || PS.uid() }; for (const k of NUMERIC) if (c[k] != null && typeof c[k] !== 'number') { c[k] = parseFloat(c[k]); if (!isFinite(c[k])) delete c[k]; } return c; }); }
    return d;
  };
  PS.pageDesign = (d, i) => ({ width: d.width, height: d.height, background: d.pages[i].background, elements: d.pages[i].elements });

  /* Minimal PDF writer: one full-page JPEG per page. pages: [{jpeg: Uint8Array, pxW, pxH, ptW, ptH}] */
  PS.makePdf = function (pages) {
    const enc = new TextEncoder();
    const chunks = [], offsets = [];
    let len = 0;
    const push = (x) => { const u = typeof x === 'string' ? enc.encode(x) : x; chunks.push(u); len += u.length; };
    const obj = (n, body) => { offsets[n] = len; push(`${n} 0 obj\n`); body(); push('\nendobj\n'); };
    push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    const n = pages.length, kids = pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
    obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2, () => push(`<< /Type /Pages /Kids [${kids}] /Count ${n} >>`));
    pages.forEach((pg, i) => {
      const pn = 3 + i * 3, cn = pn + 1, im = pn + 2;
      const content = `q ${pg.ptW.toFixed(2)} 0 0 ${pg.ptH.toFixed(2)} 0 0 cm /Im0 Do Q`;
      obj(pn, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pg.ptW.toFixed(2)} ${pg.ptH.toFixed(2)}] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${cn} 0 R >>`));
      obj(cn, () => push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
      obj(im, () => { push(`<< /Type /XObject /Subtype /Image /Width ${pg.pxW} /Height ${pg.pxH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.jpeg.length} >>\nstream\n`); push(pg.jpeg); push('\nendstream'); });
    });
    const xref = len, total = 3 + n * 3;
    let x = `xref\n0 ${total}\n0000000000 65535 f \n`;
    for (let i = 1; i < total; i++) x += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    push(x + `trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(chunks, { type: 'application/pdf' });
  };

  /* Minimal ZIP writer (stored, no compression — PNG/JPG are already compressed). */
  const CRC = (() => { const t = new Uint32Array(256); for (let k = 0; k < 256; k++) { let c = k; for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[k] = c >>> 0; } return t; })();
  const crc32 = (u8) => { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  PS.makeZip = function (files) {
    const enc = new TextEncoder();
    const parts = [], central = [];
    let offset = 0;
    for (const f of files) {
      const name = enc.encode(f.name), data = f.data, crc = crc32(data);
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(12, 0x21, true);
      lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true);
      parts.push(new Uint8Array(lh.buffer), name, data);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(14, 0x21, true);
      ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true); ch.setUint32(42, offset, true);
      central.push(new Uint8Array(ch.buffer), name);
      offset += 30 + name.length + data.length;
    }
    const cdSize = central.reduce((a, b) => a + b.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
    return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: 'application/zip' });
  };

  // Fit content into a new canvas size. Elements touching an edge stay pinned to it;
  // full-bleed shapes/images and full-width text stretch to the new edges.
  PS.resizeDesign = function (d, W, H) {
    const ow = d.width, oh = d.height;
    const s = Math.min(W / ow, H / oh);
    const ox = (W - ow * s) / 2, oy = (H - oh * s) / 2;
    const eps = 2;
    const all = d.pages ? d.pages.flatMap((p) => p.elements) : d.elements;
    for (const e of all) {
      const L = e.x <= eps, R = e.x + e.w >= ow - eps, T = e.y <= eps, B = e.y + e.h >= oh - eps;
      let nx = e.x * s + ox, ny = e.y * s + oy, nw = e.w * s, nh = e.h * s;
      const stretchable = e.type !== 'text' && !e.rotation;
      if (stretchable) {
        if (L && R) { nx = e.x * s; nw = W - e.x * s - (ow - e.x - e.w) * s; }
        else if (L) nx = e.x * s;
        else if (R) nx = W - (ow - e.x) * s;
        if (T && B) { ny = e.y * s; nh = H - e.y * s - (oh - e.y - e.h) * s; }
        else if (T) ny = e.y * s;
        else if (B) ny = H - (oh - e.y) * s;
      } else if (e.type === 'text' && L && R) { nx = 0; nw = W; }
      e.x = nx; e.y = ny; e.w = nw; e.h = nh;
      if (e.type === 'text') { e.fontSize *= s; e.letterSpacing = (e.letterSpacing || 0) * s; PS.fitText(e); }
      if (e.type === 'shape') { e.strokeWidth = (e.strokeWidth || 0) * s; e.radius = (e.radius || 0) * s; }
      if (e.type === 'image') e.radius = (e.radius || 0) * s;
      if (e.type === 'icon') { const m = Math.min(nw, nh); e.x += (nw - m) / 2; e.y += (nh - m) / 2; e.w = m; e.h = m; }
    }
    d.width = W; d.height = H;
    return d;
  };

  /* ---------------- Storage (IndexedDB, falls back to memory) ---------------- */
  PS.db = (function () {
    const STORES = ['designs', 'templates', 'uploads', 'items', 'versions'];
    let dbp = null;
    const mem = Object.fromEntries(STORES.map((s) => [s, new Map()]));
    let useMem = false;
    function open() {
      if (dbp) return dbp;
      dbp = new Promise((res) => {
        try {
          const r = indexedDB.open('post-studio', 2);
          r.onupgradeneeded = () => { for (const s of STORES) if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s, { keyPath: 'id' }); };
          r.onsuccess = () => res(r.result);
          r.onerror = () => { useMem = true; res(null); };
          r.onblocked = () => { useMem = true; res(null); };
        } catch (err) { useMem = true; res(null); }
      });
      return dbp;
    }
    async function run(store, mode, idbFn, memFn) {
      const db = await open();
      if (!db || useMem) return memFn(mem[store]);
      return new Promise((res, rej) => {
        const t = db.transaction(store, mode);
        const req = idbFn(t.objectStore(store));
        t.oncomplete = () => res(req ? req.result : undefined);
        t.onerror = () => rej(t.error);
      });
    }
    return {
      all: (s) => run(s, 'readonly', (st) => st.getAll(), (m) => [...m.values()].map(PS.clone)),
      get: (s, id) => run(s, 'readonly', (st) => st.get(id), (m) => (m.has(id) ? PS.clone(m.get(id)) : undefined)),
      put: (s, v) => run(s, 'readwrite', (st) => st.put(v), (m) => { m.set(v.id, PS.clone(v)); }),
      del: (s, id) => run(s, 'readwrite', (st) => st.delete(id), (m) => { m.delete(id); }),
    };
  })();
})();
