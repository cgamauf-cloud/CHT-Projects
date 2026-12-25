/* CHT Canvas: story engine.
   A story is plain content: [{kind, kicker, headline, body, photo, photo2, items, labels}].
   PS.story.render(slides, {look, w, h}) lays that content out in one of the CHT looks at any size,
   so a carousel can switch look or become a Story, square or landscape post without losing its words or photos.
   Every element carries a `role`, which is how content is read back out of an edited design. */
(function () {
  'use strict';
  const PS = window.PS;
  const T = PS.makeText, S = PS.makeShape, I = PS.makeImage;
  const BLUE = '#00AEEF', TAUPE = '#B8B0A1';
  const pad = (n) => String(n).padStart(2, '0');

  const LOOKS = {
    cinema: {
      id: 'cinema', name: 'Cinema', note: 'Full photos on near black. The everyday CHT look: theaters, evening scenes, reveals.',
      bg: '#0B0B0C', ink: '#FFFFFF', soft: '#D8D3CA', line: '#3A3A3C', num: BLUE, placeholder: '#26272A', dark: true, bleed: true,
      head: { fontFamily: 'Montserrat', fontWeight: 600, lineHeight: 1.18, letterSpacing: 0 }, hs: 62, capHead: 42,
    },
    gallery: {
      id: 'gallery', name: 'Gallery', note: 'Warm white, serif headlines, calm caption bands. Home tours and design partners.',
      bg: '#F7F4EF', ink: '#1E1D1B', soft: '#5B564E', line: '#CFC8BB', num: '#5B564E', placeholder: '#DDD7CC', dark: false, bleed: false,
      head: { fontFamily: 'Cormorant Garamond', fontWeight: 600, lineHeight: 1.06, letterSpacing: 0 }, hs: 84, capHead: 54,
    },
    studio: {
      id: 'studio', name: 'Studio Plan', note: 'Line grid and numbered callouts. Builder prewires, how it works, blueprint markups.',
      bg: '#F4F1EA', ink: '#24272B', soft: '#55585D', line: '#C9C4B8', num: '#55585D', placeholder: '#DCD8CE', dark: false, bleed: false, grid: true,
      head: { fontFamily: 'Montserrat', fontWeight: 600, lineHeight: 1.2, letterSpacing: 0 }, hs: 54, capHead: 38,
    },
  };

  // Margins and the area that is always visible for each shape of post.
  function frame(w, h) {
    const r = w / h;
    if (r > 1.25) return { mode: 'wide', ts: 1.12, k: Math.min(w / 1200, h / 630), mx: Math.round(h * 0.11), top: Math.round(h * 0.11), bot: h - Math.round(h * 0.11) };
    const k = w / 1080;
    if (r < 0.65) return { mode: 'story', ts: 1.14, k: k * 1.16, mx: 84 * k, top: 270 * k, bot: h - 390 * k };
    if (r > 0.95) return { mode: 'square', ts: 1.24, k, mx: 84 * k, top: 88 * k, bot: h - 84 * k };
    return { mode: 'portrait', ts: 1.28, k, mx: 96 * k, top: 135 * k, bot: h - 135 * k };
  }

  // Largest size (down to 62%) at which the text fits the box.
  function fit(text, x, y, w, maxH, o) {
    const base = o.fontSize;
    let e;
    for (let f = 1; f >= 0.6; f -= 0.04) {
      e = T(text, x, y, w, { ...o, fontSize: Math.round(base * f) });
      PS.fitText(e);
      if (e.h <= maxH) break;
    }
    return e;
  }

  // Even out line lengths: the narrowest box that keeps the same number of lines (no lonely last word).
  function balance(e) {
    const lines = PS.layoutText(e).lines.length;
    if (lines < 2 || lines > 5) return e;
    const x0 = e.x, w0 = e.w;
    let lo = w0 * 0.5, hi = w0;
    for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (PS.layoutText({ ...e, w: m }).lines.length > lines) lo = m; else hi = m; }
    e.w = Math.min(w0, Math.ceil(hi + 2));
    if (e.align === 'center') e.x = Math.round(x0 + (w0 - e.w) / 2);
    PS.fitText(e);
    return e;
  }

  // Place blocks top to bottom starting at y; returns the bottom.
  function stack(blocks, y) { for (const b of blocks) { b.e.y = Math.round(y + (b.gap || 0)); y = b.e.y + b.e.h; } return y; }
  const stackH = (blocks) => blocks.reduce((a, b) => a + b.e.h + (b.gap || 0), 0);

  function renderSlide(sl, i, n, L, w, h, opts = {}) {
    const F = frame(w, h), k = F.k, out = [];
    const cw = w - F.mx * 2;
    const add = (role, e) => { e.role = role; out.push(e); return e; };
    const kind = sl.kind || 'split';
    const photo = (role, x, y, pw, ph, key = 'photo') => {
      const p = sl[key] || {};
      return add(role, I(Math.round(x), Math.round(y), Math.round(pw), Math.round(ph), { src: p.src || null, placeholderColor: L.placeholder, ...(p.cropX != null ? { cropX: p.cropX } : {}), ...(p.cropY != null ? { cropY: p.cropY } : {}), ...(p.cropZoom ? { cropZoom: p.cropZoom } : {}), ...(p.filter || {}) }));
    };
    const ts = F.ts;
    const headOpts = (size, o = {}) => ({ ...L.head, fontSize: size * k * ts, color: L.ink, ...o });
    const kicker = (x, tw, o = {}) => (sl.kicker ? { e: T(sl.kicker, x, 0, tw, { fontFamily: 'Montserrat', fontWeight: 600, fontSize: Math.round(21 * k * ts), letterSpacing: Math.round(3.4 * k * 10) / 10, uppercase: true, lineHeight: 1.3, color: L.soft, role: 'kicker', ...o }) } : null);
    const ruleB = (x, o = {}) => (sl.kicker ? { gap: 20 * k, e: S('rect', x, 0, Math.round(64 * k), Math.max(2, Math.round(3 * k)), { fill: BLUE, role: 'rule', ...o }) } : null);
    const headline = (x, tw, maxH, size, o = {}) => (sl.headline ? { gap: (sl.kicker ? 26 : 0) * k, e: Object.assign(balance(fit(sl.headline, x, 0, tw, maxH, headOpts(size, o))), { role: 'headline' }) } : null);
    const bodyB = (x, tw, o = {}) => (sl.body ? { gap: 24 * k, e: T(sl.body, x, 0, tw, { fontFamily: 'Open Sans', fontWeight: 400, fontSize: Math.round(30 * k * ts), lineHeight: 1.45, color: L.dark ? '#E9E6E1' : L.soft, role: 'body', ...o }) } : null);
    const blocksFor = (x, tw, size, maxHead, o = {}) => {
      const bl = [kicker(x, tw, o), ruleB(x, o.align === 'center' ? { x: Math.round(x + tw / 2 - 32 * k) } : {}), headline(x, tw, maxHead, size, o), bodyB(x, tw, o)].filter(Boolean);
      for (const b of bl) if (b.e.type === 'text') PS.fitText(b.e);
      return bl;
    };
    const put = (blocks) => { for (const b of blocks) out.push(b.e); };
    const shade = (y0, y1, a) => add('shade', S('rect', 0, Math.round(y0), w, Math.round(y1 - y0), { fill: '#000000', fillGradient: { from: 'rgba(8,8,9,0)', to: `rgba(8,8,9,${a})`, angle: 180 } }));

    if (L.grid) add('grid', S('grid', 0, 0, w, h, { fill: 'transparent', stroke: '#E3DED2', strokeWidth: 1.5, locked: true }));

    const isClose = kind === 'close';
    const showNum = opts.numbers !== false && n > 1 && !isClose;
    const numH = 26 * k;
    const numY = F.mode === 'story' ? F.bot + 34 * k : h - (F.mode === 'wide' ? F.top - 8 * k : 84 * k);
    // Portrait and Story keep words inside the area every feed and grid crop shows.
    const textBot = F.mode === 'portrait' || F.mode === 'story' ? F.bot : numY - (F.mode === 'wide' ? 0 : 30 * k);

    if (isClose) {
      const ls = (F.mode === 'wide' ? 96 : 150) * k;
      const bl = blocksFor(F.mx, cw, L.hs * 0.92, h * 0.3, { align: 'center' });
      const lg = { e: I(Math.round(w / 2 - (ls * 1.69) / 2), 0, Math.round(ls * 1.69), Math.round(ls), { src: L.dark ? 'brand:white' : 'brand:primary', placeholderColor: 'transparent', role: 'logo' }) };
      if (bl[0]) bl[0].gap = (F.mode === 'wide' ? 34 : 84) * k;
      const all = [lg, ...bl];
      stack(all, Math.max(F.top * 0.6, (h - stackH(all)) / 2));
      put(all);
    } else if (F.mode === 'wide') {
      const hasPhoto = !['statement', 'list', 'quote'].includes(kind) || (sl.photo && sl.photo.src);
      const tw = hasPhoto ? Math.round(w * 0.36) : Math.round(w * 0.7);
      if (hasPhoto) {
        const px = F.mx + tw + F.mx * 0.7;
        if (kind === 'pair') { const hw = (w - px - 8 * k) / 2; photo('photo', px, 0, hw, h); photo('photo2', px + hw + 8 * k, 0, hw, h, 'photo2'); } else photo('photo', px, 0, w - px, h);
      }
      const bl = blocksFor(F.mx, tw, L.hs * 0.74, h * 0.46);
      for (const b of bl) if (b.e.role === 'body') { b.e.fontSize = Math.round(23 * k * ts); PS.fitText(b.e); }
      (sl.items || []).forEach((t, j) => { const e = T(t, F.mx, 0, tw, { fontFamily: 'Open Sans', fontWeight: 400, fontSize: Math.round(24 * k * ts), lineHeight: 1.4, color: L.ink, role: 'item' + j }); PS.fitText(e); bl.push({ gap: (j ? 12 : 22) * k, e }); });
      stack(bl, Math.max(F.top, (h - stackH(bl)) / 2));
      put(bl);
      if (i === 0) add('logo', I(F.mx, Math.round(h - F.top * 0.55 - 58 * k), Math.round(58 * k * 1.69), Math.round(58 * k), { src: L.dark ? 'brand:white' : 'brand:primary', placeholderColor: 'transparent' }));
    } else if (kind === 'cover' || kind === 'photo') {
      const cover = kind === 'cover';
      const size = (cover ? L.hs : L.capHead) * (sl.scale || 1);
      const bl = blocksFor(F.mx, cw, size, h * 0.26);
      const th = stackH(bl);
      if (L.bleed) {
        photo('photo', 0, 0, w, h);
        if (bl.length) shade(Math.max(0, textBot - th - 420 * k), h, cover ? 0.95 : 0.93);
        stack(bl, textBot - th);
      } else if (cover) {
        const ph = Math.round(textBot - th - 64 * k);
        photo('photo', 0, 0, w, ph);
        stack(bl, ph + 64 * k);
      } else {
        const ph = Math.round(textBot - th - (bl.length ? 44 * k : 0) - (F.mode === 'story' ? F.top - 60 * k : 96 * k));
        const py = F.mode === 'story' ? F.top - 60 * k : 96 * k;
        photo('photo', F.mx, py, cw, ph);
        if (L.grid) add('border', S('rect', F.mx, py, Math.round(cw), ph, { fill: 'transparent', stroke: L.ink, strokeWidth: 2 * k }));
        stack(bl, py + ph + 44 * k);
      }
      put(bl);
      if (cover) { add('shadetop', S('rect', 0, 0, w, Math.round(F.mode === 'story' ? 420 * k : 260 * k), { fill: '#000000', fillGradient: { from: 'rgba(8,8,9,0.5)', to: 'rgba(8,8,9,0)', angle: 180 } })); }
      if (cover) add('logo', I(Math.round(F.mx), Math.round(F.mode === 'story' ? F.top - 90 * k : 64 * k), Math.round(76 * k * 1.69), Math.round(76 * k), { src: 'brand:white', placeholderColor: 'transparent' }));
    } else if (kind === 'pair') {
      const bl = blocksFor(F.mx, cw, L.capHead * 1.1, h * 0.16);
      const th = stackH(bl);
      const y0 = L.bleed ? 0 : (F.mode === 'story' ? F.top - 60 * k : 96 * k), x0 = L.bleed ? 0 : F.mx, pw = L.bleed ? w : cw;
      const total = textBot - th - 52 * k - y0, gap = Math.round(8 * k), hh = Math.round((total - gap) / 2);
      photo('photo', x0, y0, pw, hh);
      photo('photo2', x0, y0 + hh + gap, pw, hh, 'photo2');
      (sl.labels || []).slice(0, 2).forEach((t, j) => {
        if (!t) return;
        const e = T(t, 0, 0, 400 * k, { fontFamily: 'Montserrat', fontWeight: 600, fontSize: Math.round(20 * k * ts), letterSpacing: 3 * k, uppercase: true, lineHeight: 1.3, color: '#FFFFFF' });
        const tw = Math.ceil(400 * k - PS.layoutText({ ...e, align: 'right' }).xs[0]);
        const ly = y0 + j * (hh + gap) + hh - 74 * k, lx = x0 + (L.bleed ? F.mx : 28 * k);
        add('tag' + j, S('rect', Math.round(lx - 18 * k), Math.round(ly - 12 * k), Math.round(tw + 32 * k), Math.round(26 * k * ts + 24 * k), { fill: 'rgba(11,11,12,0.78)' }));
        e.x = Math.round(lx); e.y = Math.round(ly); e.w = tw + 20 * k; PS.fitText(e);
        add('label' + j, e);
      });
      stack(bl, y0 + total + 52 * k);
      put(bl);
    } else if (kind === 'statement' || kind === 'quote') {
      const q = kind === 'quote';
      if (q && sl.photo && sl.photo.src && L.bleed) { photo('photo', 0, 0, w, h); add('shade', S('rect', 0, 0, w, h, { fill: 'rgba(8,8,9,0.62)' })); }
      const bl = blocksFor(F.mx, cw, L.hs * (q ? 0.95 : 1.12), h * 0.5);
      if (q) for (const b of bl) if (b.e.role === 'headline' && L.id === 'gallery') { b.e.italic = true; b.e.fontWeight = 500; PS.fitText(b.e); }
      stack(bl, Math.max(F.top, (h - stackH(bl)) / 2 - 30 * k));
      put(bl);
    } else if (kind === 'list') {
      const bl = blocksFor(F.mx, cw, L.hs * 0.88, h * 0.24);
      let y = stack(bl, F.top + 10 * k) + 56 * k;
      put(bl);
      const items = (sl.items || []).slice(0, 5);
      const avail = textBot - y, step = Math.min(avail / Math.max(1, items.length), 190 * k);
      items.forEach((t, j) => {
        add('line' + j, S('rect', F.mx, Math.round(y), Math.round(cw), Math.max(1, Math.round(2 * k)), { fill: L.line }));
        const nx = F.mx, tx = F.mx + 84 * k;
        const ne = T(String(j + 1), nx, 0, 60 * k, { ...L.head, fontSize: Math.round((L.id === 'gallery' ? 46 : 34) * k * ts), color: L.dark ? BLUE : L.soft });
        const te = fit(t, tx, 0, cw - 84 * k, step - 40 * k, { fontFamily: 'Open Sans', fontWeight: 400, fontSize: 32 * k * ts, lineHeight: 1.38, color: L.ink });
        PS.fitText(ne);
        te.y = Math.round(y + 30 * k); ne.y = Math.round(te.y + te.fontSize * 0.69 - ne.h / 2);
        add('n' + j, ne); add('item' + j, te);
        y += step;
      });
    } else { // split, detail, plan: photo above, words below
      const bl = blocksFor(F.mx, cw, L.capHead * 1.18, h * 0.2);
      const th = stackH(bl);
      const y0 = L.bleed || L.id === 'gallery' ? 0 : (F.mode === 'story' ? F.top - 60 * k : 96 * k);
      const x0 = L.bleed || L.id === 'gallery' ? 0 : F.mx, pw = w - x0 * 2;
      const ph = Math.round(textBot - th - 56 * k - y0);
      if (kind === 'plan') add('paper', S('rect', x0, y0, pw, ph, { fill: '#FFFFFF' }));
      photo('photo', x0, y0, pw, ph);
      if (kind === 'plan' || L.grid) add('border', S('rect', x0, y0, pw, ph, { fill: 'transparent', stroke: L.dark ? L.line : L.ink, strokeWidth: 2 * k }));
      if (kind === 'plan') {
        const spots = sl.spots || [[0.24, 0.3], [0.62, 0.42], [0.42, 0.74]];
        spots.forEach(([fx, fy], j) => {
          const d = Math.round(58 * k), cx = x0 + pw * fx - d / 2, cy = y0 + ph * fy - d / 2;
          const g = 'spot' + j;
          const c = add('dot' + j, S('ellipse', Math.round(cx), Math.round(cy), d, d, { fill: BLUE, groupId: g }));
          const t = T(String(j + 1), c.x, 0, d, { fontFamily: 'Montserrat', fontWeight: 700, fontSize: Math.round(26 * k), color: '#000000', align: 'center', groupId: g });
          PS.fitText(t); t.y = Math.round(cy + (d - t.h) / 2);
          add('dotn' + j, t);
        });
      }
      stack(bl, y0 + ph + 56 * k);
      put(bl);
    }

    if (showNum) {
      const nw = 220 * k;
      const e = T(`${pad(i + 1)} / ${pad(n)}`, w - F.mx - nw, numY, nw, { fontFamily: 'Montserrat', fontWeight: 600, fontSize: Math.round(20 * k * ts), letterSpacing: 2 * k, lineHeight: 1.3, align: 'right', color: F.mode === 'wide' && !['statement', 'list'].includes(kind) ? '#FFFFFF' : L.num, ...(F.mode === 'wide' && kind !== 'statement' && kind !== 'list' ? { shadow: true } : {}) });
      e.h = numH; PS.fitText(e);
      add('num', e);
    }
    for (const e of out) for (const p of ['x', 'y', 'w', 'h', 'fontSize', 'letterSpacing']) if (typeof e[p] === 'number') e[p] = Math.round(e[p] * 100) / 100;
    return { slide: { kind, look: L.id, ...(sl.note ? { note: sl.note } : {}) }, background: { color: L.bg, gradient: null, image: null }, elements: out };
  }

  function render(slides, { look = 'cinema', w = 1080, h = 1350, numbers = true } = {}) {
    const L = LOOKS[look] || LOOKS.cinema;
    return slides.map((s, i) => renderSlide(s, i, slides.length, L, w, h, { numbers }));
  }

  /* ---- Reading content back out of a design ---- */
  const FURNITURE = /^(shade|shadetop|grid|rule|num|logo|border|paper|tag\d|line\d|n\d|dot\d|dotn\d)$/;
  const grabPhoto = (e) => {
    if (!e) return undefined;
    const f = {};
    for (const p of ['brightness', 'contrast', 'saturation', 'sepia', 'hueRotate']) if (e[p] != null) f[p] = e[p];
    return { src: e.src, cropX: e.cropX, cropY: e.cropY, cropZoom: e.cropZoom, ...(Object.keys(f).length ? { filter: f } : {}) };
  };
  function extractPage(pg, i, n) {
    const els = pg.elements.filter((e) => !e.hidden);
    const by = (r) => els.find((e) => e.role === r);
    const text = (r) => (by(r) ? by(r).text : undefined);
    if (pg.slide && els.some((e) => e.role)) {
      const sl = { kind: pg.slide.kind, kicker: text('kicker'), headline: text('headline'), body: text('body'), photo: grabPhoto(by('photo')), photo2: grabPhoto(by('photo2')) };
      const items = els.filter((e) => /^item\d/.test(e.role || '')).sort((a, b) => a.role.localeCompare(b.role)).map((e) => e.text);
      if (items.length) sl.items = items;
      const labels = ['label0', 'label1'].map(text);
      if (labels.some(Boolean)) sl.labels = labels;
      if (pg.slide.note) sl.note = pg.slide.note;
      // Moved callout dots keep their place, measured against the photo they point at.
      const ph = by('photo'), dots = els.filter((e) => /^dot\d/.test(e.role || '')).sort((a, b) => a.role.localeCompare(b.role));
      if (dots.length && ph) sl.spots = dots.map((e) => [(e.x + e.w / 2 - ph.x) / ph.w, (e.y + e.h / 2 - ph.y) / ph.h]);
      // A second element with the same part is one you duplicated, so it is yours to keep.
      const taken = new Set(), extras = pg.elements.filter((e) => { if (!e.role) return true; if (taken.has(e.role)) return true; taken.add(e.role); return false; });
      return { sl, extras };
    }
    // A slide that was not made by the engine: biggest type is the headline, small caps the kicker, the rest is body.
    const imgs = els.filter((e) => e.type === 'image' && !(e.src && /^brand:(primary|white)$/.test(e.src)) && e.w * e.h > 40000).sort((a, b) => b.w * b.h - a.w * a.h);
    const junk = /^(swipe.*|\d{1,2}\s*\/\s*\d{1,2}|→|←|chicagoland home \+ theatre|where design meets desire)$/i;
    const txt = els.filter((e) => e.type === 'text' && e.text && e.text.trim() && !junk.test(e.text.trim())).sort((a, b) => a.y - b.y || a.x - b.x);
    const big = [...txt].sort((a, b) => b.fontSize - a.fontSize)[0];
    const kick = txt.find((e) => e !== big && e.letterSpacing > 2 && e.text.length < 44 && big && e.y <= big.y + 4);
    const rest = txt.filter((e) => e !== big && e !== kick);
    const sent = (t) => { const s = t.replace(/\s+/g, ' ').trim(); return s === s.toUpperCase() && s.length > 4 ? s.charAt(0) + s.slice(1).toLowerCase() : s; };
    const sl = { headline: big ? sent(big.text) : undefined, kicker: kick ? sent(kick.text) : undefined, photo: grabPhoto(imgs[0]), photo2: grabPhoto(imgs[1]) };
    if (rest.length >= 4) { sl.kind = 'list'; const lead = rest.filter((e) => e.fontSize <= 40).map((e) => e.text.replace(/\s+/g, ' ').trim()); sl.items = []; for (let j = 0; j < lead.length && sl.items.length < 5; j += 2) sl.items.push([lead[j], lead[j + 1]].filter(Boolean).map((x, z) => (z === 0 ? sent(x).replace(/[.]?$/, '.') : x)).join(' ')); } else {
      sl.body = rest.map((e) => e.text.replace(/\s+/g, ' ').trim()).join(' ') || undefined;
      sl.kind = i === 0 && imgs.length ? 'cover' : i === n - 1 && n > 1 && !imgs.length ? 'close' : imgs.length > 1 ? 'pair' : imgs.length ? 'split' : 'statement';
    }
    return { sl, extras: [] };
  }
  const extract = (d) => d.pages.map((pg, i) => extractPage(pg, i, d.pages.length));
  const lookOf = (d) => { const p = d.pages.find((x) => x.slide && x.slide.look); return p ? p.slide.look : null; };

  /** Switch a design's look and/or size by laying its content out again. Elements you added yourself are kept on top. */
  function relayout(d, { look, w = d.width, h = d.height } = {}) {
    const got = extract(d), L = look || lookOf(d) || 'cinema';
    const pages = render(got.map((g) => g.sl), { look: L, w, h });
    const sx = w / d.width, sy = h / d.height, s = Math.min(sx, sy);
    return pages.map((p, i) => ({
      id: d.pages[i].id, slide: p.slide, background: p.background,
      elements: [...PS.prepareElements(p.elements), ...got[i].extras.map((e) => { const c = PS.clone(e); if (sx !== 1 || sy !== 1) { c.x *= sx; c.y *= sy; c.w *= s; c.h *= s; if (c.type === 'text') { c.fontSize *= s; c.letterSpacing = (c.letterSpacing || 0) * s; PS.fitText(c); } } return c; })],
    }));
  }

  /** Keep "03 / 08" right after slides are added, removed or moved. */
  function renumber(d) {
    const n = d.pages.length;
    d.pages.forEach((p, i) => p.elements.forEach((e) => { if (e.role === 'num') e.text = `${pad(i + 1)} / ${pad(n)}`; }));
  }

  function toDesign(slides, { look, w = 1080, h = 1350, name } = {}) {
    return PS.newDesign({ width: w, height: h, name, pages: render(slides, { look, w, h }) });
  }

  PS.LOOKS = LOOKS;
  // True when a slide still sits exactly where the engine put it, so laying it out again loses nothing.
  function untouched(d, i) {
    if (!d.pages[i].slide || !lookOf(d)) return false;
    const a = d.pages[i].elements, b = relayout(d)[i].elements;
    return a.length === b.length && b.every((e) => a.some((x) => x.role === e.role && x.type === e.type && ['x', 'y', 'w'].every((k) => Math.abs(x[k] - e[k]) <= 2) && (x.fontSize || 0) === (e.fontSize || 0) && x.color === e.color));
  }

  PS.story = { untouched, render, extract, relayout, renumber, toDesign, lookOf, FURNITURE, frame };
})();
