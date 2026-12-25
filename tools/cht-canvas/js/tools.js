/* CHT Canvas: the Tools page. Bulk create from a sheet, batch photo branding, links and QR codes, saved words, backup. */
(function () {
  'use strict';
  const PS = window.PS, A = PS.app, { h, icon, toast } = A, ST = PS.store;

  /* ---------------- CSV ---------------- */
  function parseCsv(t) {
    t = t.replace(/^\ufeff/, '');
    const first = t.split(/\r?\n/)[0], sep = (first.match(/\t/g) || []).length > (first.match(/,/g) || []).length ? '\t' : ',';
    const rows = []; let row = [], cur = '', q = false;
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (q) { if (c === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; } else if (c === '"' && cur === '') q = true;
      else if (c === sep) { row.push(cur); cur = ''; } else if (c === '\n') { row.push(cur.replace(/\r$/, '')); rows.push(row); row = []; cur = ''; } else cur += c;
    }
    if (cur !== '' || row.length) { row.push(cur.replace(/\r$/, '')); rows.push(row); }
    const clean = rows.filter((r) => r.some((x) => x.trim()));
    if (clean.length < 2) return { cols: [], rows: [] };
    const cols = clean[0].map((c) => c.trim());
    return { cols, rows: clean.slice(1).map((r) => Object.fromEntries(cols.map((c, i) => [c.toLowerCase(), (r[i] || '').trim()]))) };
  }
  const findPhoto = (name) => { if (!name) return null; const k = name.toLowerCase().replace(/\.[a-z]{3,4}$/, '').trim(); for (const u of PS.uploads.values()) if (u.name.toLowerCase().replace(/\.[a-z]{3,4}$/, '') === k) return 'upload:' + u.id; return null; };

  // One row becomes one design. {{Column}} text is replaced everywhere; Headline, Kicker and Body fill the first slide,
  // and "2 Headline" style columns fill later slides.
  function fillRow(base, row) {
    const d = PS.normalizeDesign(PS.clone({ ...base, thumb: undefined })); d.id = PS.uid(); d.createdAt = d.updatedAt = Date.now(); delete d.post;
    d.name = row.title || row.name || row.headline || base.name;
    d.pages.forEach((pg, i) => {
      pg.id = PS.uid();
      for (const e of pg.elements) {
        e.id = PS.uid();
        if (e.type === 'text') {
          e.text = e.text.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (m, k) => row[k.toLowerCase()] ?? m);
          for (const k of ['headline', 'kicker', 'body']) if (e.role === k) { const v = row[`${i + 1} ${k}`] ?? (i === 0 ? row[k] : undefined); if (v) e.text = v; }
          PS.fitText(e);
        }
        if (e.type === 'image' && e.role === 'photo') { const s = findPhoto(row[`${i + 1} photo`] ?? (i === 0 ? row.photo : '')); if (s) e.src = s; }
      }
      if (!pg.elements.some((e) => e.role)) { const s = findPhoto(row[`${i + 1} photo`] ?? (i === 0 ? row.photo : '')), f = pg.elements.filter((e) => e.type === 'image' && !/^(brand|logo)/.test(String(e.src || ''))).sort((a, b) => b.w * b.h - a.w * a.h)[0]; if (s && f) f.src = s; }
    });
    if (PS.story.lookOf(d)) d.pages = PS.story.relayout(d, {});
    return d;
  }
  async function bulkTool(root) {
    const designs = ((await PS.db.all('designs')) || []).sort((a, b) => b.updatedAt - a.updatedAt);
    const base = h('select', { class: 'w-input' }, h('optgroup', { label: 'CHT stories' }, PS.RECIPES.map((r) => h('option', { value: 'r:' + r.id, selected: r.id === 'single' }, r.name))), designs.length ? h('optgroup', { label: 'Your designs' }, designs.map((d) => h('option', { value: 'd:' + d.id }, d.name))) : null);
    const ta = h('textarea', { class: 'w-input', rows: 6, placeholder: 'Paste rows from Google Sheets or Excel here, with column names in the first row.\nTitle, Kicker, Headline, Photo, Date, Instagram' });
    const file = h('input', { type: 'file', accept: '.csv,.tsv,.txt', hidden: true });
    const info = h('p', { class: 'hint' }), go = h('button', { class: 'btn primary', disabled: true }, 'Create the posts'), up = PS.create.photoPicker({ max: 60, label: 'Add the photos your sheet mentions' });
    const read = () => { const { rows, cols } = parseCsv(ta.value); go.disabled = !rows.length; go.textContent = rows.length ? `Create ${rows.length} post${rows.length > 1 ? 's' : ''}` : 'Create the posts'; const miss = rows.flatMap((r) => Object.entries(r).filter(([k, v]) => /photo$/.test(k) && v && !findPhoto(v)).map(([, v]) => v)); info.textContent = rows.length ? `Columns: ${cols.join(', ')}.${miss.length ? ` Photos not found yet: ${[...new Set(miss)].slice(0, 5).join(', ')}.` : ''}` : ''; return rows; };
    ta.addEventListener('input', read); file.addEventListener('change', async () => { if (file.files[0]) { ta.value = await file.files[0].text(); read(); } file.value = ''; });
    go.addEventListener('click', async () => {
      const rows = read().slice(0, 100); go.disabled = true;
      const [k, id] = [base.value[0], base.value.slice(2)], R = k === 'r' ? PS.recipeById(id) : null, b = R ? PS.story.toDesign(R.slides, { look: R.look, name: R.name, ...(R.format ? { w: PS.formatById(R.format).w, h: PS.formatById(R.format).h } : {}) }) : await PS.db.get('designs', id);
      let n = 0;
      for (const row of rows) {
        const d = fillRow(b, row), captions = {};
        for (const P of PS.PLATFORMS) { const v = row[P.id] || row[P.name.toLowerCase()] || row[P.name.toLowerCase() + ' caption']; if (v) captions[P.id] = v; } if (row.caption && !captions.instagram) captions.instagram = row.caption;
        const dt = row.date && !isNaN(new Date(row.date + (/^\d{4}-\d\d-\d\d$/.test(row.date) ? 'T12:00' : ''))) ? new Date(row.date + (/^\d{4}-\d\d-\d\d$/.test(row.date) ? 'T12:00' : '')) : null;
        const date = dt ? `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}` : '', tm = /^(\d{1,2}):(\d\d)\s*(am|pm)?$/i.exec(row.time || '');
        const time = tm ? `${String((+tm[1] % 12) + (/pm/i.test(tm[3] || '') || (!tm[3] && +tm[1] >= 12) ? 12 : 0)).padStart(2, '0')}:${tm[2]}` : date ? '11:00' : '';
        d.thumb = await PS.thumbnail(PS.pageDesign(d, 0), 440);
        await PS.db.put('designs', d); PS.store.designChanged(d);
        await ST.put('posts', { title: d.name, designId: d.id, status: 'draft', pillar: (R && R.pillar) || 'showcase', recipe: R ? R.id : '', platforms: Object.keys(captions).length ? Object.keys(captions) : ['instagram', 'facebook'], captions, date, time });
        info.textContent = `${++n} of ${rows.length} made…`;
      }
      info.textContent = ''; ta.value = ''; toast(`${n} posts created. They are in the planner and in your designs.`, 5000); go.textContent = 'Create the posts';
    });
    root.append(h('p', {}, 'One row in a sheet becomes one finished post, with its caption and date. Use the columns below, or write {{Any column}} inside a design of your own.'), h('label', { class: 'c-label' }, 'Start from'), base, up.el, ta, h('div', { class: 'cap-tools' }, go, h('button', { class: 'btn', onclick: () => file.click() }, 'Open a CSV file'), h('button', { class: 'btn', onclick: () => { ta.value = 'Title,Kicker,Headline,Photo,Date,Time,Instagram\nTheater in Hinsdale,Evening scene,The best seat in the house,theater.jpg,2027-01-12,11:00,"The lights go down. The room goes quiet."\nLake house patio,Outdoor living,The yard has its own soundtrack,patio.jpg,2027-01-14,11:00,"Dinner runs long out here."'; read(); } }, 'Show an example')), file, info);
  }

  /* ---------------- Batch photos ---------------- */
  function photoTool(root) {
    const pick = PS.create.photoPicker({ max: 60, label: 'Add photos' });
    const st = { ratio: 'keep', corner: 'br', logo: 'brand:white', size: 0.14, tone: 'none' };
    const TONES = { none: {}, crisp: { contrast: 108, saturation: 104, brightness: 103 }, evening: { brightness: 96, contrast: 110, saturation: 96, sepia: 8 }, bright: { brightness: 110, contrast: 98, saturation: 102 } };
    const r = (label, opts, key) => h('div', {}, h('span', { class: 'c-label' }, label), PS.create.chipRow(opts, (i) => st[key] === i, (i) => { st[key] = i; show(); }));
    const pv = h('div', { class: 'bp-pv' });
    async function one(src, max = 2160) {
      const im = await PS.loadImage(PS.resolveSrc(src)); if (!im) return null;
      const R = { keep: im.naturalWidth / im.naturalHeight, '4:5': 0.8, '1:1': 1, '9:16': 9 / 16, '1.91:1': 1.91 }[st.ratio];
      let w = im.naturalWidth, hh = Math.round(w / R); if (hh > im.naturalHeight) { hh = im.naturalHeight; w = Math.round(hh * R); }
      const k = Math.min(1, max / Math.max(w, hh)); w = Math.round(w * k); hh = Math.round(hh * k);
      const els = [PS.makeImage(0, 0, w, hh, { src, ...TONES[st.tone] })];
      if (st.corner !== 'none') { const b = await PS.loadImage(PS.resolveSrc(st.logo)), ar = b ? b.naturalWidth / b.naturalHeight : 1.69, lw = Math.round(Math.sqrt(w * hh) * st.size), lh = Math.round(lw / ar), m = Math.round(Math.min(w, hh) * 0.045); els.push(PS.makeImage(st.corner[1] === 'r' ? w - m - lw : m, st.corner[0] === 'b' ? hh - m - lh : m, lw, lh, { src: st.logo, shadow: false })); }
      return PS.renderToCanvas({ width: w, height: hh, background: { color: '#000' }, elements: PS.prepareElements(els) }, 1, { opaque: true });
    }
    let seq = 0;
    const show = async () => { const my = ++seq; const l = pick.get().slice(0, 4), cs = []; for (const s of l) cs.push(await one(s, 420)); if (my !== seq) return; pv.innerHTML = ''; cs.filter(Boolean).forEach((c) => pv.append(c)); };
    pick.el.addEventListener('click', () => setTimeout(show, 50));
    const go = h('button', { class: 'btn primary', html: icon('download', 16) + 'Download them all' });
    go.addEventListener('click', async () => {
      const l = pick.get(); if (!l.length) { toast('Add some photos first.'); return; } go.disabled = true; const files = [];
      for (const [i, s] of l.entries()) { toast(`Photo ${i + 1} of ${l.length}…`, 60000); const c = await one(s); if (!c) continue; const u = PS.uploads.get(s.slice(7)); files.push({ name: `${String(i + 1).padStart(2, '0')}-${A.safeName((u ? u.name : 'photo').replace(/\.\w+$/, ''))}.jpg`, data: await PS.post.bytes(await new Promise((x) => c.toBlob(x, 'image/jpeg', 0.93))) }); }
      if (await A.downloadBlob(PS.makeZip(files), 'cht-photos.zip')) toast('Saved'); go.disabled = false;
    });
    root.append(h('p', {}, 'Crop, tone and add the logo to a whole folder of project photos at once.'), pick.el, r('Crop', [['keep', 'Keep shape'], ['4:5', 'Portrait 4:5'], ['1:1', 'Square'], ['9:16', 'Story 9:16'], ['1.91:1', 'Landscape']], 'ratio'), r('Logo', [['br', 'Bottom right'], ['bl', 'Bottom left'], ['tr', 'Top right'], ['tl', 'Top left'], ['none', 'No logo']], 'corner'), r('Logo color', [['brand:white', 'White, for dark photos'], ['brand:primary', 'Black and blue, for light photos']], 'logo'), r('Tone', [['none', 'As shot'], ['crisp', 'Crisp'], ['evening', 'Evening'], ['bright', 'Bright']], 'tone'), pv, go, h('button', { class: 'btn', style: 'margin-left:8px', onclick: show }, 'Refresh preview'));
  }

  /* ---------------- Links and QR codes ---------------- */
  function qrCanvas(textValue, { size = 1000, fg = '#000000', bg = '#ffffff' } = {}) {
    const q = window.qrcode(0, 'M'); q.addData(textValue); q.make();
    const n = q.getModuleCount(), c = document.createElement('canvas'), quiet = 4, m = Math.max(1, Math.floor(size / (n + quiet * 2))); c.width = c.height = m * (n + quiet * 2);
    const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.fillStyle = fg;
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect((k + quiet) * m, (r + quiet) * m, m, m);
    return c;
  }
  async function qrToUpload(t, name) { const c = qrCanvas(t); const b = await new Promise((r) => c.toBlob(r, 'image/png')); return PS.saveUpload(new File([b], name || 'QR code.png', { type: 'image/png' })); }
  function linkTool(root) {
    const F = {}; const f = (k, label, v, ph) => h('label', {}, label, (F[k] = h('input', { class: 'w-input', value: v || '', placeholder: ph || '' })));
    const out = h('input', { class: 'w-input', readonly: true, 'aria-label': 'Finished link' }), qr = h('div', { class: 'qr' });
    const upd = () => { const u = PS.post.utm(F.url.value.trim(), { source: F.source.value, medium: F.medium.value, campaign: F.campaign.value, content: F.content.value }); out.value = F.url.value.trim() ? u : ''; qr.innerHTML = ''; if (u && F.url.value.trim()) { try { const c = qrCanvas(u, { size: 260 }); qr.append(c); } catch (e) { qr.append('That link is too long for a QR code.'); } } };
    const grid = h('div', { class: 'm-fields' }, f('url', 'Page address', ST.setting('site', ''), 'Paste the page you want people to visit'), h('div', { class: 'two' }, f('source', 'Where it is shared', 'instagram', 'instagram, postcard, yard-sign'), f('medium', 'Kind', 'social', 'social, print, email')), h('div', { class: 'two' }, f('campaign', 'Campaign', '', 'spring-outdoor'), f('content', 'Which post', '', 'optional')));
    grid.addEventListener('input', upd); upd();
    const need = () => { if (!out.value) { toast('Add a page address first.'); return false; } ST.setSetting('site', F.url.value.trim()); return true; };
    root.append(h('p', {}, 'Make a link that shows which post, card or sign brought a visitor, and a QR code to go with it.'), grid, h('div', { class: 'link-out' }, out, h('button', { class: 'btn', onclick: () => need() && PS.post.copyText(out.value, 'Link copied') }, 'Copy')), qr, h('div', { class: 'cap-tools' }, h('button', { class: 'btn', onclick: async () => { if (!need()) return; const c = qrCanvas(out.value, { size: 1600 }); if (await A.downloadBlob(await new Promise((r) => c.toBlob(r, 'image/png')), 'qr-' + A.safeName(F.campaign.value || F.source.value || 'code') + '.png')) toast('Saved'); } }, 'Download QR code'), h('button', { class: 'btn', onclick: async () => { if (!need()) return; await qrToUpload(out.value, `QR ${F.campaign.value || F.source.value}.png`); toast('Added to your photos. Find it under Uploads in any design.', 4000); } }, 'Add to my photos')));
  }
  A.HOOKS.more.push((item) => item('grid', 'Add a QR code', async () => {
    const r = await A.modal({ title: 'Add a QR code', body: 'Best on flyers, postcards and Stories.', fields: [{ name: 'url', label: 'Web address', value: ST.setting('site', '') }], actions: [{ label: 'Cancel', value: null }, { label: 'Add', value: 'ok', primary: true }] });
    if (!r || !r.url.trim()) return;
    const u = PS.post.utm(r.url.trim(), { source: 'qr', campaign: A.S.design.name }); if (!u) { toast('That does not look like a web address.'); return; }
    const rec = await qrToUpload(u, 'QR code.png'), s = Math.round(Math.min(A.S.design.width, A.S.design.height) * 0.24);
    A.addElements([PS.makeImage(Math.round((A.S.design.width - s) / 2), Math.round((A.S.design.height - s) / 2), s, s, { src: 'upload:' + rec.id })]);
  }));

  /* ---------------- Saved words ---------------- */
  function wordsTool(root) {
    const tags = PS.post.tagSets().map((t) => ({ ...t })), ctas = [...PS.post.ctas()], box = h('div', {});
    const save = () => { ST.setSetting('hashtags', tags.filter((t) => t.text.trim())); ST.setSetting('ctas', ctas.filter((t) => t.trim())); };
    const draw = () => {
      box.innerHTML = '';
      box.append(h('h3', { class: 'pl-sub' }, 'Hashtag sets'));
      tags.forEach((t, i) => { const n = h('input', { class: 'w-input', value: t.name, 'aria-label': 'Set name' }), v = h('input', { class: 'w-input', value: t.text, 'aria-label': 'Hashtags' }); n.addEventListener('change', () => { t.name = n.value; save(); }); v.addEventListener('change', () => { t.text = v.value.split(/[\s,]+/).filter(Boolean).map((x) => (x.startsWith('#') ? x : '#' + x)).join(' '); v.value = t.text; save(); }); box.append(h('div', { class: 'wrow' }, n, v, h('button', { class: 'linkbtn', 'aria-label': 'Remove ' + t.name, onclick: () => { tags.splice(i, 1); save(); draw(); } }, '✕'))); });
      box.append(h('button', { class: 'btn', onclick: () => { tags.push({ name: 'New set', text: '' }); draw(); } }, 'Add a set'), h('h3', { class: 'pl-sub' }, 'Calls to action'));
      ctas.forEach((t, i) => { const v = h('input', { class: 'w-input', value: t, 'aria-label': 'Call to action' }); v.addEventListener('change', () => { ctas[i] = PS.copy.clean(v.value); v.value = ctas[i]; save(); }); box.append(h('div', { class: 'wrow one' }, v, h('button', { class: 'linkbtn', 'aria-label': 'Remove', onclick: () => { ctas.splice(i, 1); save(); draw(); } }, '✕'))); });
      box.append(h('button', { class: 'btn', onclick: () => { ctas.push(''); draw(); } }, 'Add a line'));
    };
    draw(); root.append(h('p', {}, 'These appear under Insert whenever you write a caption.'), box);
  }

  /* ---------------- Backup ---------------- */
  function backupTool(root) {
    const file = h('input', { type: 'file', accept: '.json', hidden: true });
    const make = h('button', { class: 'btn primary', html: icon('download', 16) + 'Download a backup' });
    make.addEventListener('click', async () => {
      make.disabled = true; toast('Gathering everything…', 60000);
      const designs = (await PS.db.all('designs')) || [], templates = (await PS.db.all('templates')) || [], uploads = [];
      for (const u of PS.uploads.values()) { if (u.src.startsWith('data:')) { uploads.push(u); continue; } const im = await PS.loadImage(u.src); if (!im) continue; const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); uploads.push({ ...u, src: c.toDataURL('image/jpeg', 0.92) }); }
      const b = new Blob([JSON.stringify({ app: 'cht-canvas-backup', version: 1, made: new Date().toISOString(), designs, templates, uploads, posts: ST.list('posts'), settings: ST.list('settings') })], { type: 'application/json' });
      if (await A.downloadBlob(b, `cht-canvas-backup-${new Date().toISOString().slice(0, 10)}.json`)) { toast('Backup saved'); try { localStorage.setItem('ps.lastBackup', Date.now()); } catch (e) { /* storage blocked */ } } make.disabled = false;
    });
    file.addEventListener('change', async () => {
      try {
        const j = JSON.parse(await file.files[0].text()); file.value = '';
        if (j.app !== 'cht-canvas-backup') throw new Error('This is not a CHT Canvas backup.');
        if (!(await A.confirmModal('Restore this backup?', `It holds ${(j.designs || []).length} designs, ${(j.uploads || []).length} photos and ${(j.posts || []).length} planned posts. Anything newer that you already have is kept.`, 'Restore'))) return;
        for (const u of j.uploads || []) if (!PS.uploads.has(u.id)) { await PS.db.put('uploads', u); PS.uploads.set(u.id, u); ST.pushPhoto(u.id); }
        for (const d of j.designs || []) { const m = await PS.db.get('designs', d.id); if (!m || m.updatedAt < d.updatedAt) { const n = { ...d, updatedAt: ST.stamp(d.updatedAt) }; await PS.db.put('designs', n); ST.designChanged(n); } }
        for (const t of j.templates || []) await PS.db.put('templates', t);
        for (const c of ['posts', 'settings']) for (const p of j[c] || []) { const m = ST.get(c, p.id); if (!m || (m.updatedAt || 0) < (p.updatedAt || 0)) await ST.put(c, p); }
        toast('Restored', 3000);
      } catch (e) { toast('Could not restore: ' + e.message, 5000); }
    });
    root.append(h('p', {}, 'One file with every design, photo, template and planned post. Keep a copy somewhere safe, or use it to move to another browser.'), h('div', { class: 'cap-tools' }, make, h('button', { class: 'btn', onclick: () => file.click() }, 'Restore from a backup')), file);
  }

  const TOOLS = PS.TOOLS = [
    ['bulk', 'Posts from a sheet', 'layers', bulkTool], ['photos', 'Brand a batch of photos', 'image', photoTool], ['links', 'Tracked links and QR codes', 'link', linkTool], ['words', 'Hashtags and calls to action', 'text', wordsTool], ['backup', 'Backup and restore', 'file', backupTool],
  ];
  let cur = 'campaign';
  A.NAV.push(['tools', 'Tools', 'layers']);
  A.VIEWS.tools = (root) => {
    const side = h('div', { class: 'tool-side' }), area = h('div', { class: 'tool-area' });
    // On a phone the list becomes one menu, so every tool is a tap away.
    const pick = h('select', { class: 'w-input' }, TOOLS.map(([id, n]) => h('option', { value: id }, n))); pick.addEventListener('change', () => { cur = pick.value; draw(); });
    const draw = () => { side.innerHTML = ''; area.innerHTML = ''; for (const [id, n, ic] of TOOLS) side.append(h('button', { class: id === cur ? 'on' : '', html: icon(A.ICONS[ic] ? ic : 'star', 18) + `<span>${n}</span>`, onclick: () => { cur = id; draw(); } })); const T = TOOLS.find(([id]) => id === cur); area.append(h('h2', {}, T[1])); T[3](area); pick.value = cur; };
    draw(); root.append(h('label', { class: 'tool-pick' }, 'Tool', pick), h('div', { class: 'tools' }, side, area));
  };
  PS.tools = { open: (id) => { cur = id; A.go('#tools'); }, parseCsv, fillRow, qrCanvas, TOOLS };
})();
