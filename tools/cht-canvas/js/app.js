/* CHT Canvas — home screen + editor UI. */
(function () {
  'use strict';
  const PS = window.PS;

  /* ================= Utilities ================= */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  function h(tag, attrs = {}, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style') el.style.cssText = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(c));
    return el;
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const r1 = (v) => Math.round(v * 10) / 10;

  const ICONS = {
    back: '<path d="m15 18-6-6 6-6"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    unlock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/>',
    template: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
    shapes: '<circle cx="7.5" cy="7.5" r="4.5"/><rect x="13" y="13" width="8" height="8" rx="1"/><path d="M17 2.5l4 7h-8z"/><path d="M3 21l4-7 4 7z"/>',
    text: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/>',
    palette: '<circle cx="12" cy="12" r="9"/><circle cx="7.5" cy="11" r="1.3"/><circle cx="11" cy="7" r="1.3"/><circle cx="16" cy="8.5" r="1.3"/><path d="M14 21c-2-2 0-4 2-4h2.5"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 13 9 5 9-5"/>',
    download: '<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 20h16"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><path d="M3 3l18 18"/>',
    resize: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
    alignL: '<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>',
    alignC: '<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>',
    alignR: '<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>',
    more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
    rotate: '<path d="M20 12a8 8 0 1 1-2.4-5.7L20 8.5"/><path d="M20 3.5v5h-5"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
    opacity: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
    spacing: '<path d="M4 4v16M20 4v16M8 12h8M10 9l-2 3 2 3M14 9l2 3-2 3"/>',
    position: '<rect x="4" y="4" width="10" height="10" rx="1"/><path d="M10 20h10V10"/>',
    effects: '<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
    border: '<rect x="4" y="4" width="16" height="16" rx="3" stroke-dasharray="3 3"/>',
    corners: '<path d="M4 20V10a6 6 0 0 1 6-6h10"/>',
    adjust: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    replace: '<path d="M4 12a8 8 0 0 1 14-5.3L20 9"/><path d="M20 4v5h-5"/><path d="M20 12a8 8 0 0 1-14 5.3L4 15"/><path d="M4 20v-5h5"/>',
    bgset: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 15l5-5 4 4 3-3 6 6"/>',
    up: '<path d="m6 15 6-6 6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    clipboard: '<rect x="8" y="3" width="8" height="4" rx="1"/><path d="M8 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>',
    file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    link: '<path d="M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-6-6l-1 1"/><path d="M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 6 6l1-1"/>',
    sparkle: '<path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9z"/><path d="M19 16v4M17 18h4"/>',
    check: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    play: '<path d="M7 4l13 8-13 8z"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    caret: '<path d="m7 10 5 5 5-5"/>',
    crop: '<path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/>',
    flipH: '<path d="M12 3v18"/><path d="M8 7l-5 5 5 5z"/><path d="M16 7l5 5-5 5z"/>',
    flipV: '<path d="M3 12h18"/><path d="M7 8l5-5 5 5z"/><path d="M7 16l5 5 5-5z"/>',
    group: '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/><path d="M7 15v2a2 2 0 0 0 2 2h2M17 9V7a2 2 0 0 0-2-2h-2"/>',
    paint: '<rect x="3" y="3" width="15" height="6" rx="1"/><path d="M18 6h2v5h-8v3"/><rect x="10" y="14" width="4" height="7" rx="1"/>',
    grid: '<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
    write: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    distH: '<path d="M4 4v16M20 4v16"/><rect x="9" y="8" width="6" height="8" rx="1"/>',
    distV: '<path d="M4 4h16M4 20h16"/><rect x="8" y="9" width="8" height="6" rx="1"/>',
  };
  const icon = (n, s = 20) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ''}</svg>`;
  const iconEl = (n, s) => { const t = document.createElement('template'); t.innerHTML = icon(n, s); return t.content.firstChild; };

  let toastTimer;
  function toast(msg, ms = 2400) {
    const t = $('#toast');
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (t.hidden = true), ms);
  }

  function modal({ title, body, fields, actions, wide }) {
    return new Promise((resolve) => {
      const back = h('div', { class: 'modal-back' });
      const inputs = {};
      const close = (v) => { back.remove(); document.removeEventListener('keydown', onKey, true); resolve(v); };
      const onKey = (ev) => {
        if (ev.key === 'Escape') { ev.stopPropagation(); close(null); }
        if (ev.key === 'Enter' && ev.target.tagName === 'INPUT') { ev.preventDefault(); const p = actions.find((a) => a.enter) || actions.find((a) => a.primary); if (p) close(collect(p.value)); }
      };
      const collect = (v) => (fields ? { action: v, ...Object.fromEntries(Object.entries(inputs).map(([k, i]) => [k, i.value])) } : v);
      const m = h('div', { class: 'modal' + (wide ? ' wide' : ''), role: 'dialog', 'aria-label': title },
        h('h3', {}, title),
        body ? (typeof body === 'string' ? h('p', {}, body) : body) : null,
        fields ? h('div', { class: 'm-fields' }, fields.map((f) => {
          const i = h('input', { type: f.type || 'text', value: f.value ?? '', min: f.min, max: f.max });
          inputs[f.name] = i;
          return h('label', {}, f.label, i);
        })) : null,
        h('div', { class: 'm-actions' }, actions.map((a) => h('button', { class: 'btn ' + (a.primary ? 'primary' : a.danger ? 'danger' : ''), onclick: () => close(a.value === null ? null : collect(a.value)) }, a.label))),
      );
      back.append(m);
      back.addEventListener('pointerdown', (ev) => { if (ev.target === back) close(null); });
      document.body.append(back);
      document.addEventListener('keydown', onKey, true);
      const first = m.querySelector('input') || m.querySelector('.btn.primary');
      if (first) setTimeout(() => { first.focus(); if (first.select) first.select(); }, 20);
    });
  }
  const confirmModal = (title, body, okLabel = 'OK', danger = false) =>
    modal({ title, body, actions: [{ label: 'Cancel', value: null }, { label: okLabel, value: true, primary: !danger, danger }] });

  // Inside a claude.ai artifact, files are saved through the `downloads` capability;
  // opened as a plain local page, a normal download link is used.
  let dlCap;
  const downloadsCap = () => (dlCap ??= window.claude && window.claude.use ? window.claude.use('downloads').catch(() => null) : Promise.resolve(null));
  if (window.claude && window.claude.use) downloadsCap();
  async function downloadBlob(blob, name) {
    const cap = await downloadsCap();
    if (cap) {
      try { await cap.save({ filename: name, data: blob }); return true; } catch (err) {
        if (err && err.code === 'declined') return false;
        if (err && err.code === 'host_unavailable') { toast('This app can’t save files — open the page in a browser to download.'); return false; }
        if (err && err.code === 'rate_limited') { toast('A save prompt is already open.'); return false; }
        toast('Download unavailable here (' + ((err && err.code) || 'error') + ').');
        return false;
      }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    return true;
  }
  const safeName = (s) => (s || 'design').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'design';
  const timeAgo = (t) => {
    const s = (Date.now() - t) / 1000;
    if (s < 60) return 'just now';
    if (s < 3600) return Math.floor(s / 60) + 'm ago';
    if (s < 86400) return Math.floor(s / 3600) + 'h ago';
    return Math.floor(s / 86400) + 'd ago';
  };

  /* ================= Palettes ================= */
  const PALETTE = [
    '#000000', '#3f3f46', '#71717a', '#a1a1aa', '#d4d4d8', '#f4f4f5', '#ffffff', 'transparent',
    '#7f1d1d', '#dc2626', '#f87171', '#ea580c', '#fb923c', '#f59e0b', '#facc15', '#fef08a',
    '#14532d', '#16a34a', '#4ade80', '#0f766e', '#14b8a6', '#06b6d4', '#7dd3fc', '#e0f2fe',
    '#1e3a8a', '#2563eb', '#60a5fa', '#4c1d95', '#7c3aed', '#a78bfa', '#db2777', '#f9a8d4',
  ];
  const GRADIENTS = [
    { from: '#ff7a59', to: '#ff3d77', angle: 135 }, { from: '#4f46e5', to: '#db2777', angle: 160 },
    { from: '#0ea5e9', to: '#22c55e', angle: 135 }, { from: '#f59e0b', to: '#ef4444', angle: 135 },
    { from: '#0b1e3f', to: '#1d4ed8', angle: 120 }, { from: '#065f46', to: '#022c22', angle: 180 },
    { from: '#fdf2f8', to: '#e0e7ff', angle: 135 }, { from: '#111827', to: '#4b5563', angle: 180 },
    { from: '#a18cd1', to: '#fbc2eb', angle: 135 }, { from: '#fceabb', to: '#f8b500', angle: 160 },
    { from: '#43e97b', to: '#38f9d7', angle: 135 }, { from: '#30cfd0', to: '#330867', angle: 160 },
  ];
  const OVERLAY_GRADIENTS = [
    { from: 'rgba(0,0,0,0)', to: 'rgba(0,0,0,0.85)', angle: 180 }, { from: 'rgba(0,0,0,0.85)', to: 'rgba(0,0,0,0)', angle: 180 },
    { from: 'rgba(255,255,255,0)', to: 'rgba(255,255,255,0.95)', angle: 180 }, { from: 'rgba(0,174,239,0)', to: 'rgba(0,174,239,0.9)', angle: 180 },
  ];
  const EMOJI = ['⭐', '🔥', '❤️', '✨', '🎉', '📣', '✅', '👉', '💡', '📍', '🛍️', '🎁', '🎄', '☀️', '🌸', '☕', '📸', '🚀'];
  const SHAPE_ITEMS = [
    { label: 'Square', shape: 'rect' },
    { label: 'Rounded square', shape: 'rect', radius: 0.18 },
    { label: 'Circle', shape: 'ellipse' },
    { label: 'Triangle', shape: 'triangle' },
    { label: 'Star', shape: 'star' },
    { label: 'Burst', shape: 'burst' },
    { label: 'Diamond', shape: 'diamond' },
    { label: 'Hexagon', shape: 'hexagon' },
    { label: 'Arrow', shape: 'arrow', ratio: 0.6 },
    { label: 'Heart', shape: 'heart', ratio: 0.92 },
    { label: 'Speech bubble', shape: 'bubble', ratio: 0.8 },
    { label: 'Line', shape: 'rect', line: true },
    { label: 'Outline square', shape: 'rect', outline: true },
    { label: 'Outline circle', shape: 'ellipse', outline: true },
    { label: 'Pill', shape: 'rect', ratio: 0.32, radius: 0.5 },
  ];

  const brand = {
    get() { try { const v = localStorage.getItem('ps.brandColors'); return v ? JSON.parse(v) : [...PS.CHT_COLORS]; } catch { return [...PS.CHT_COLORS]; } },
    add(c) { try { const a = brand.get().filter((x) => x !== c); a.unshift(c); localStorage.setItem('ps.brandColors', JSON.stringify(a.slice(0, 16))); } catch {} },
    remove(c) { try { localStorage.setItem('ps.brandColors', JSON.stringify(brand.get().filter((x) => x !== c))); } catch {} },
  };

  /* ================= State ================= */
  const S = {
    design: null,
    sel: [],
    zoom: 1,
    fit: true,
    panel: 'templates',
    panelOpen: innerWidth > 640,
    history: [],
    future: [],
    clipboard: null,
    editingId: null,
    hoverId: null,
    gesture: null,
    tplFilter: 'looks',
    pendingReplace: null,
    page: 0,
    cropId: null,
    styleClip: null,
    view: (() => { try { return JSON.parse(localStorage.getItem('ps.view') || '{}'); } catch { return {}; } })(),
  };
  const PAD = 40;
  const byId = (id) => S.design && S.design.elements.find((e) => e.id === id);
  const selectedEls = () => S.sel.map(byId).filter(Boolean);
  const W = () => S.design.width;
  const H = () => S.design.height;

  /* ================= History & saving ================= */
  const snapshot = () => JSON.stringify({ name: S.design.name, width: S.design.width, height: S.design.height, pages: S.design.pages });
  // S.design.elements / .background always mean the current page.
  function attachPageAccessors(d) {
    for (const key of ['elements', 'background']) {
      Object.defineProperty(d, key, {
        configurable: true, enumerable: false,
        get() { return d.pages[clamp(S.page, 0, d.pages.length - 1)][key]; },
        set(v) { d.pages[clamp(S.page, 0, d.pages.length - 1)][key] = v; },
      });
    }
  }
  function resetHistory() { S.history = [snapshot()]; S.future = []; updateUndo(); }
  function commit() {
    if (!S.design) return;
    const snap = snapshot();
    if (snap === S.history[S.history.length - 1]) return;
    S.history.push(snap);
    if (S.history.length > 120) S.history.shift();
    S.future = [];
    updateUndo();
    scheduleSave();
    scheduleStrip();
  }
  let commitTimer;
  const commitSoon = () => { clearTimeout(commitTimer); commitTimer = setTimeout(commit, 400); };
  function restore(snap) {
    const o = JSON.parse(snap);
    Object.assign(S.design, o);
    S.page = clamp(S.page, 0, S.design.pages.length - 1);
    S.sel = S.sel.filter((id) => byId(id));
    if (S.cropId && !byId(S.cropId)) S.cropId = null;
    renderPageStrip();
    $('#design-name').value = S.design.name;
    applyZoom();
    renderAll();
    if (S.panel === 'background' || S.panel === 'layers') renderPanel();
    updateUndo();
    scheduleSave();
  }
  function undo() {
    stopEditing(false);
    clearTimeout(commitTimer); commit();
    if (S.history.length < 2) return;
    S.future.push(S.history.pop());
    restore(S.history[S.history.length - 1]);
  }
  function redo() {
    stopEditing(false);
    const s = S.future.pop();
    if (!s) return;
    S.history.push(s);
    restore(s);
  }
  function updateUndo() {
    $('#btn-undo').disabled = S.history.length < 2;
    $('#btn-redo').disabled = !S.future.length;
  }

  let saveTimer = null;
  function setStatus(t) { $('#save-status').textContent = t; }
  function scheduleSave() {
    if (!S.design) return;
    setStatus('Saving…');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 700);
  }
  const RESCUE = 'cht-canvas-rescue';
  async function rescue() {
    try {
      const raw = localStorage.getItem(RESCUE); if (!raw) return;
      const r = JSON.parse(raw), cur = await PS.db.get('designs', r.id);
      if (cur && cur.updatedAt < r.updatedAt) { await PS.db.put('designs', r); if (PS.store) PS.store.designChanged(r); }
      localStorage.removeItem(RESCUE);
    } catch (e) { /* nothing to recover */ }
  }
  let saving = 0;
  async function saveNow() {
    clearTimeout(saveTimer); saveTimer = null;
    const d = S.design;
    if (!d) return;
    d.updatedAt = PS.store ? PS.store.stamp(d.updatedAt) : Date.now();
    // The work itself is written first, so leaving while the thumbnail is drawn loses nothing.
    const put = (thumb) => PS.db.put('designs', { ...JSON.parse(JSON.stringify(d)), thumb });
    saving++;
    try {
      await put(S.thumb || null);
      let thumb = S.thumb || null;
      try { thumb = await PS.thumbnail(PS.pageDesign(d, 0), 440); } catch (err) { console.warn(err); }
      if (S.design === d) { S.thumb = thumb; await put(thumb); if (!saveTimer) setStatus('All changes saved'); }
      for (const fn of HOOKS.saved) fn(d, thumb);
    } catch (err) {
      console.error(err);
      setStatus('Save failed');
      toast('Could not save. Browser storage may be full or blocked.');
    } finally { saving--; }
  }

  /* ================= Routing ================= */
  const VIEWS = {}; // full-page views added by other modules: hash -> (root) => void
  const NAV = [['', 'Studio', 'template']];
  function renderNav(active) {
    const nav = $('#home-nav');
    nav.innerHTML = '';
    for (const [id, label, ic] of NAV) nav.append(h('button', { class: active === id ? 'on' : '', 'aria-current': active === id ? 'page' : null, html: icon(ic, 17) + `<span>${label}</span>`, onclick: () => go(id ? '#' + id : '') }));
  }
  async function route() {
    closePopover();
    const m = location.hash.match(/^#design-([a-z0-9]+)$/i);
    if (m) {
      if (S.design && S.design.id === m[1]) return;
      if (S.design) { stopEditing(); if (saveTimer) await saveNow(); const id = S.design.id; S.design = null; if (PS.store) await PS.store.editorClosed(id); }
      const d = await PS.db.get('designs', m[1]);
      if (d) { openEditor(d); return; }
      history.replaceState(null, '', location.pathname + location.search);
    }
    const view = VIEWS[location.hash.slice(1)];
    if (S.design) { stopEditing(); if (saveTimer) await saveNow(); const id = S.design.id; S.design = null; if (PS.store) await PS.store.editorClosed(id); }
    await showHome(view ? location.hash.slice(1) : '');
  }
  const go = (hash) => { if (location.hash === hash) route(); else location.hash = hash; };

  async function createAndOpen(d) {
    await PS.db.put('designs', d);
    go('#design-' + d.id);
  }
  function blankDesign(dw, dh) {
    const name = PS.formatOf(dw, dh) ? 'Untitled – ' + PS.formatLabel(dw, dh) : `Untitled – ${dw}×${dh}`;
    return PS.newDesign({ width: dw, height: dh, name });
  }
  function designFromTemplate(t, dw, dh) {
    if (t.recipe && dw && dh) return PS.story.toDesign(PS.recipeById(t.recipe).slides, { look: PS.recipeById(t.recipe).look, w: dw, h: dh, name: t.name });
    const d = PS.newDesign({ ...PS.clone(t.design), name: t.name });
    if (dw && dh && (dw !== d.width || dh !== d.height)) PS.resizeDesign(d, dw, dh);
    return d;
  }

  /* ================= Home ================= */
  const HOOKS = { home: [], saved: [], open: [], more: [], card: [], download: [], text: [] };
  const thumbCache = new Map();
  // Template cards borrow your own photos for their empty frames, so they look like finished posts.
  function samplePhotos() {
    const ups = [...PS.uploads.values()].filter((u) => u.w * u.h > 400000 && !/^QR/.test(u.name)).slice(0, 10).map((u) => 'upload:' + u.id);
    return ups.length ? ups : Object.keys(PS.BRAND_ASSETS).filter((k) => /^weber-/.test(k)).map((k) => 'brand:' + k);
  }
  async function templateThumb(t, size = 360) {
    const pool = samplePhotos();
    const key = t.id + ':' + size + ':' + (pool[0] || '') + ':' + (t.updatedAt || 0);
    if (!thumbCache.has(key)) {
      thumbCache.set(key, t.thumb ? Promise.resolve(t.thumb) : (async () => {
        const fp = PS.templatePages(t.design)[0];
        let n = [...t.id].reduce((a, c) => a + c.charCodeAt(0), 0);
        const els = PS.prepareElements(fp.elements).map((e) => (pool.length && e.type === 'image' && !e.src && !e.panoCount && !userTemplates.includes(t) ? { ...e, src: pool[n++ % pool.length] } : e));
        return PS.thumbnail({ width: t.design.width, height: t.design.height, background: fp.background, elements: els }, size);
      })());
    }
    return thumbCache.get(key);
  }
  let userTemplates = [];
  async function loadUserTemplates() {
    userTemplates = ((await PS.db.all('templates')) || []).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  }
  const allTemplates = () => [...userTemplates, ...PS.TEMPLATES];

  const slideCount = (d) => PS.templatePages(d).length;
  function formatIcon(fw, fh, max = 46) {
    const s = max / Math.max(fw, fh);
    return h('div', { class: 'shape' }, h('i', { style: `width:${Math.round(fw * s)}px;height:${Math.round(fh * s)}px` }));
  }

  async function showHome(view = '') {
    $('#editor').hidden = true;
    $('#home').hidden = false;
    document.title = 'CHT Canvas';
    renderNav(view);
    $('#home-main').hidden = !!view;
    $('#view-main').hidden = !view;
    if (view) { const root = $('#view-main'); root.innerHTML = ''; await loadUserTemplates(); VIEWS[view](root); window.scrollTo(0, 0); return; }
    for (const fn of HOOKS.home) fn();
    const row = $('#format-row');
    row.innerHTML = '';
    for (const [grp, label] of [[undefined, 'Social'], ['web', 'Web, email + presentations'], ['print', 'Print']]) {
      const r = h('div', { class: 'format-group' }, h('span', { class: 'format-label' }, label));
      const cards = h('div', { class: 'format-cards' });
      for (const f of PS.FORMATS.filter((x) => x.group === grp)) {
        cards.append(h('button', { class: 'format-card', title: f.sub, onclick: () => createAndOpen(blankDesign(f.w, f.h)) },
          formatIcon(f.w, f.h), h('b', {}, f.name), h('small', {}, f.dpi ? f.sub.replace(' · print', '') : `${f.w} × ${f.h}`)));
      }
      r.append(cards);
      row.append(r);
    }
    await loadUserTemplates();
    renderMyDesigns();
    renderTemplateFilters();
    renderTemplateGrid();
  }

  async function renderMyDesigns() {
    const grid = $('#my-designs');
    const all = ((await PS.db.all('designs')) || []).sort((a, b) => b.updatedAt - a.updatedAt);
    const q = $('#design-search').value.trim().toLowerCase();
    const fold = PS.app.folderOf || (() => ''), names = [...new Set(all.map(fold).filter(Boolean))].sort(), frow = $('#folder-row');
    if (S.folder && !names.includes(S.folder)) S.folder = '';
    frow.innerHTML = ''; frow.hidden = !names.length;
    if (names.length) for (const n of ['', ...names]) frow.append(h('button', { class: 'chip' + (n === (S.folder || '') ? ' on' : ''), onclick: () => { S.folder = n; renderMyDesigns(); } }, n || 'All designs'));
    const designs = all.filter((d) => (!S.folder || fold(d) === S.folder) && (!q || (d.name + ' ' + fold(d)).toLowerCase().includes(q)));
    $('#designs-section').classList.toggle('none', !all.length);
    grid.innerHTML = '';
    if (all.length && !designs.length) { grid.append(h('div', { class: 'empty', style: 'grid-column:1/-1' }, 'No designs match.')); return; }
    if (!designs.length) {
      grid.append(h('div', { class: 'empty', style: 'grid-column:1/-1' }, 'No designs yet. Pick a size above or start from a template.'));
      return;
    }
    for (const d of designs) {
      const card = h('div', { class: 'card', tabindex: 0, role: 'button', onclick: () => go('#design-' + d.id), onkeydown: (ev) => { if (ev.key === 'Enter') go('#design-' + d.id); } },
        h('div', { class: 'thumb' }, d.thumb ? h('img', { src: d.thumb, alt: '' }) : null),
        h('div', { class: 'meta' }, h('b', {}, d.name), h('small', {}, `${PS.formatLabel(d.width, d.height)} · ${d.pages && d.pages.length > 1 ? d.pages.length + ' slides' : d.width + '×' + d.height} · ${timeAgo(d.updatedAt)}`)),
        h('div', { class: 'actions' },
          h('button', { title: 'Duplicate', html: icon('copy', 16), onclick: async (ev) => {
            ev.stopPropagation();
            const copy = { ...PS.clone(d), id: PS.uid(), name: d.name + ' (copy)', createdAt: Date.now(), updatedAt: Date.now() }; delete copy.post;
            await PS.db.put('designs', copy);
            renderMyDesigns();
          } }),
          h('button', { title: 'Delete', html: icon('trash', 16), onclick: async (ev) => {
            ev.stopPropagation();
            if (await confirmModal('Delete design?', `“${d.name}” will be permanently deleted.`, 'Delete', true)) {
              await PS.db.del('designs', d.id); if (PS.store) PS.store.designDeleted(d.id, d.updatedAt);
              renderMyDesigns();
            }
          } })));
      for (const fn of HOOKS.card) fn(card, d);
      grid.append(card);
    }
  }

  function renderTemplateFilters() {
    const box = $('#tpl-filters');
    box.innerHTML = '';
    const opts = [['looks', 'CHT looks'], ['cinema', 'Cinema'], ['gallery', 'Gallery'], ['studio', 'Studio Plan'], ['project', 'Projects'], ['product', 'Products'], ['education', 'Education'], ['classic', 'Classic CHT'], ...(userTemplates.length ? [['mine', 'My templates']] : []), ['basic', 'Basic layouts'], ['all', 'Everything']];
    for (const [id, label] of opts) {
      box.append(h('button', { class: 'chip' + (S.tplFilter === id ? ' on' : ''), onclick: () => { S.tplFilter = id; renderTemplateFilters(); renderTemplateGrid(); } }, label));
    }
  }

  function matchesSearch(t, q) {
    if (!q) return true;
    const f = PS.formatById(t.format);
    const hay = [t.name, t.category, t.about, t.series, f && f.name, ...PS.allElements(t.design).filter((e) => e.type === 'text').map((e) => e.text)].join(' ').toLowerCase();
    return q.toLowerCase().split(/\s+/).every((w) => hay.includes(w));
  }

  function renderTemplateGrid() {
    const grid = $('#tpl-grid');
    const q = $('#tpl-search').value.trim();
    let list = allTemplates();
    if (S.tplFilter === 'mine') list = userTemplates;
    else if (S.tplFilter === 'looks') list = list.filter((t) => t.gen === 2 || userTemplates.includes(t));
    else if (PS.LOOKS[S.tplFilter]) list = list.filter((t) => t.recipe && PS.recipeById(t.recipe).look === S.tplFilter);
    else if (S.tplFilter === 'classic') list = list.filter((t) => t.brand === 'cht' && t.gen !== 2);
    else if (S.tplFilter === 'basic') list = list.filter((t) => t.brand !== 'cht' && !userTemplates.includes(t));
    else if (['product', 'project', 'education'].includes(S.tplFilter)) list = list.filter((t) => t.series === S.tplFilter);
    list = list.filter((t) => matchesSearch(t, q));
    grid.innerHTML = '';
    if (!list.length) { grid.append(h('div', { class: 'empty', style: 'grid-column:1/-1' }, 'No templates match.')); return; }
    for (const t of list) {
      const img = h('img', { alt: '' });
      templateThumb(t).then((u) => (img.src = u));
      const isUser = userTemplates.includes(t);
      const card = h('div', { class: 'card', tabindex: 0, role: 'button', onclick: () => createAndOpen(designFromTemplate(t)), onkeydown: (ev) => { if (ev.key === 'Enter') createAndOpen(designFromTemplate(t)); } },
        h('div', { class: 'thumb' }, img),
        h('div', { class: 'meta' }, h('b', {}, t.name), h('small', {}, `${PS.formatLabel(t.design.width, t.design.height)} · ${slideCount(t.design) > 1 ? slideCount(t.design) + ' slides' + (t.category ? ' · ' + t.category : '') : t.category || 'My template'}`)),
        isUser ? h('div', { class: 'actions' }, h('button', { title: 'Delete template', html: icon('trash', 16), onclick: async (ev) => {
          ev.stopPropagation();
          if (await confirmModal('Delete template?', `“${t.name}” will be removed from My templates.`, 'Delete', true)) {
            await PS.db.del('templates', t.id);
            await loadUserTemplates();
            if (!userTemplates.length && S.tplFilter === 'mine') S.tplFilter = 'all';
            renderTemplateFilters(); renderTemplateGrid();
          }
        } })) : null);
      grid.append(card);
    }
  }

  async function customSizeModal(title = 'Custom size', label = 'Create design') {
    const r = await modal({
      title,
      fields: [{ name: 'w', label: 'Width (px)', type: 'number', value: 1080, min: 50, max: 8000 }, { name: 'h', label: 'Height (px)', type: 'number', value: 1080, min: 50, max: 8000 }],
      actions: [{ label: 'Cancel', value: null }, { label, value: 'ok', primary: true }],
    });
    if (!r) return null;
    const w = clamp(Math.round(+r.w || 0), 50, 8000), hh = clamp(Math.round(+r.h || 0), 50, 8000);
    return { w, h: hh };
  }

  /* ================= Editor: open / layout ================= */
  const page = () => $('#page');
  const overlay = () => $('#overlay');

  function openEditor(d) {
    S.thumb = d.thumb || null;
    delete d.thumb;
    S.cropId = null;
    PS.normalizeDesign(d);
    S.page = 0;
    attachPageAccessors(d);
    S.design = d;
    S.sel = [];
    S.editingId = null;
    S.hoverId = null;
    S.fit = true;
    $('#home').hidden = true;
    $('#editor').hidden = false;
    $('#design-name').value = d.name;
    document.title = d.name + ' – CHT Canvas';
    setStatus('All changes saved');
    resetHistory();
    page().innerHTML = '';
    renderRail();
    renderPanel();
    renderPageStrip();
    applyZoom();
    renderAll();
    for (const fn of HOOKS.open) fn(d);
  }

  function fitZoom() {
    const wrap = $('#stage-wrap');
    const z = Math.min((wrap.clientWidth - PAD * 2 - 20) / W(), (wrap.clientHeight - PAD * 2 - 20) / H());
    return clamp(z, 0.05, 2);
  }
  function applyZoom(z) {
    if (!S.design) return;
    if (z != null) { S.zoom = clamp(z, 0.05, 3); S.fit = false; } else if (S.fit) S.zoom = fitZoom();
    const st = $('#stage');
    st.style.width = W() * S.zoom + PAD * 2 + 'px';
    st.style.height = H() * S.zoom + PAD * 2 + 'px';
    page().style.transform = `scale(${S.zoom})`;
    overlay().style.width = W() * S.zoom + 'px';
    overlay().style.height = H() * S.zoom + 'px';
    $('#zoom-label').textContent = Math.round(S.zoom * 100) + '%';
    $('#zoom-range').value = Math.round(S.zoom * 100);
    $('#size-badge').textContent = `${W()} × ${H()} px`;
    renderOverlay();
  }

  /* ================= Rendering the page ================= */
  function renderAll() { renderPage(); renderSelectionUI(); }
  function renderSelectionUI() {
    renderOverlay();
    renderToolbar();
    if (S.panel === 'layers' && S.panelOpen) renderPanel();
  }

  function contentSig(e) {
    const { x, y, rotation, opacity, hidden, locked, id, ...rest } = e;
    if (e.type === 'image') rest._src = !!PS.resolveSrc(e.src);
    return JSON.stringify(rest);
  }

  function elementInner(e) {
    if (e.type === 'text') {
      const L = PS.layoutText(e);
      return L.lines.map((l, i) => `<div class="tl" style="top:${r1(i * L.lineH)}px;left:${r1(L.xs[i])}px;height:${L.lineH}px;line-height:${L.lineH}px">${esc(l)}</div>`).join('');
    }
    if (e.type === 'shape') {
      let fill = e.fill && e.fill !== 'transparent' ? esc(e.fill) : 'none';
      let defs = '';
      if (e.fillGradient) {
        const g = e.fillGradient, L = PS.gradientLine(e.w, e.h, g), gid = 'g' + PS.uid();
        defs = `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${L.x1}" y1="${L.y1}" x2="${L.x2}" y2="${L.y2}"><stop offset="0" stop-color="${esc(g.from)}"/><stop offset="1" stop-color="${esc(g.to)}"/></linearGradient></defs>`;
        fill = `url(#${gid})`;
      }
      const stroke = e.stroke && e.strokeWidth > 0 ? `stroke="${esc(e.stroke)}" stroke-width="${e.strokeWidth}"` : '';
      return `<svg width="${e.w}" height="${e.h}" viewBox="0 0 ${e.w} ${e.h}">${defs}<path d="${PS.shapePath(e)}" fill="${fill}" ${stroke}/></svg>`;
    }
    if (e.type === 'icon') {
      return `<svg width="${e.w}" height="${e.h}" viewBox="0 0 24 24" preserveAspectRatio="none"><path d="${PS.iconPath(e)}" fill="none" stroke="${esc(e.color || '#000')}" stroke-width="${e.strokeWidth || 1.5}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    }
    if (e.type === 'image') {
      const src = PS.resolveSrc(e.src);
      const r = Math.min(e.radius || 0, e.w / 2, e.h / 2);
      if (!src) {
        const fs = clamp(Math.min(e.w, e.h) * 0.07, 10, 60);
        return `<div class="ph" style="background:${esc(e.placeholderColor || '#e5e7eb')};border-radius:${r}px;font-size:${fs}px">${icon('image')}<span>Drop an image</span></div>`;
      }
      const f = PS.imageFilter(e);
      const dims = srcDims(e.src);
      const fs = f !== 'none' ? 'filter:' + f + ';' : '';
      if (!dims) return `<div class="clip" style="border-radius:${r}px"><img src="${esc(src)}" draggable="false" alt="" style="${fs}"></div>`;
      const cr = PS.coverRect(dims.w, dims.h, e.w, e.h, e);
      return `<div class="clip" style="border-radius:${r}px;position:relative"><img src="${esc(src)}" draggable="false" alt="" style="position:absolute;left:${cr.x}px;top:${cr.y}px;width:${cr.w}px;height:${cr.h}px;max-width:none;object-fit:fill;${fs}"></div>`;
    }
    return '';
  }

  function srcDims(src) {
    if (!src) return null;
    if (src.startsWith('upload:')) { const u = PS.uploads.get(src.slice(7)); return u ? { w: u.w, h: u.h } : null; }
    if (src.startsWith('brand:')) { const a = PS.BRAND_ASSETS[src.slice(6)]; return a ? { w: a.w, h: a.h } : null; }
    return null;
  }
  const elTransform = (e) => {
    const t = [];
    if (e.rotation) t.push(`rotate(${e.rotation}deg)`);
    if (e.flipX || e.flipY) t.push(`scale(${e.flipX ? -1 : 1},${e.flipY ? -1 : 1})`);
    return t.length ? `transform:${t.join(' ')};` : '';
  };
  function updateElDom(div, e) {
    const editing = e.type === 'text' && S.editingId === e.id;
    const sig = contentSig(e);
    if (div._sig !== sig && !editing) { div.innerHTML = elementInner(e); div._sig = sig; }
    div.className = `el el-${e.type}${e.locked ? ' locked' : ''}`;
    let st = `left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;opacity:${e.opacity ?? 1};`;
    st += elTransform(e);
    if (e.hidden) st += 'display:none;';
    if (e.type === 'text') {
      st += `font-family:${PS.cssFont(e.fontFamily)};font-size:${e.fontSize}px;font-weight:${e.fontWeight || 400};font-style:${e.italic ? 'italic' : 'normal'};color:${e.color};letter-spacing:${e.letterSpacing || 0}px;`;
      if (e.shadow) { const s = PS.textShadow(e); st += `text-shadow:${s.x}px ${s.y}px ${s.blur}px ${s.color};`; }
    } else if (e.shadow) {
      const s = PS.boxShadow();
      st += `filter:drop-shadow(${s.x}px ${s.y}px ${s.blur / 2}px ${s.color});`;
    }
    div.style.cssText = st;
    if (editing) {
      const ta = div.querySelector('textarea');
      if (ta) {
        const lh = e.fontSize * (e.lineHeight || 1.2);
        ta.style.lineHeight = lh + 'px';
        ta.style.textAlign = e.align;
        ta.style.textTransform = e.uppercase ? 'uppercase' : 'none';
        ta.style.height = '0px';
        ta.style.height = Math.max(lh, ta.scrollHeight) + 'px';
      }
    }
  }

  function renderPage() {
    const d = S.design;
    const pg = page();
    pg.style.width = d.width + 'px';
    pg.style.height = d.height + 'px';
    const bg = d.background || {};
    pg.classList.toggle('transparent-bg', !bg.gradient && bg.color === 'transparent' && !bg.image);
    pg.style.background = bg.gradient ? PS.cssGradient(bg.gradient) : bg.color === 'transparent' ? '' : bg.color || '#fff';
    let bgImg = pg.querySelector(':scope > img.bgimg');
    const bgSrc = PS.resolveSrc(bg.image);
    if (bgSrc) {
      if (!bgImg) { bgImg = h('img', { class: 'bgimg', alt: '', draggable: 'false' }); pg.prepend(bgImg); }
      if (bgImg.getAttribute('src') !== bgSrc) bgImg.src = bgSrc;
    } else if (bgImg) bgImg.remove();

    const existing = new Map($$(':scope > .el', pg).map((c) => [c.dataset.id, c]));
    const ordered = d.elements.map((e) => {
      let div = existing.get(e.id);
      existing.delete(e.id);
      if (!div) { div = h('div', { 'data-id': e.id }); }
      updateElDom(div, e);
      return div;
    });
    for (const old of existing.values()) old.remove();
    const current = $$(':scope > .el', pg);
    const sameOrder = current.length === ordered.length && current.every((c, i) => c === ordered[i]);
    if (!sameOrder) for (const div of ordered) pg.append(div);
  }
  const domOf = (id) => page().querySelector(`:scope > .el[data-id="${id}"]`);
  function refreshEls(els) { for (const e of els) { const div = domOf(e.id); if (div) updateElDom(div, e); } }

  /* ================= Overlay (selection, handles, guides) ================= */
  function bboxOf(els) {
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    for (const e of els) { x1 = Math.min(x1, e.x); y1 = Math.min(y1, e.y); x2 = Math.max(x2, e.x + e.w); y2 = Math.max(y2, e.y + e.h); }
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  }
  function renderOverlay(guides = [], label = null) {
    if (!S.design) return;
    const ov = overlay();
    const z = S.zoom;
    ov.innerHTML = '';
    drawViewGuides(ov, z);
    const boxFor = (e, cls) => {
      const b = h('div', { class: cls });
      b.style.cssText = `left:${e.x * z}px;top:${e.y * z}px;width:${e.w * z}px;height:${e.h * z}px;${e.rotation ? `transform:rotate(${e.rotation}deg)` : ''}`;
      ov.append(b);
      return b;
    };
    const hov = S.hoverId && !S.sel.includes(S.hoverId) && !S.gesture ? byId(S.hoverId) : null;
    if (hov && !hov.hidden) boxFor(hov, 'hoverbox');
    const sel = selectedEls().filter((e) => !e.hidden);
    for (const e of sel) {
      const b = boxFor(e, 'selbox' + (sel.length > 1 ? ' multi' : ''));
      if (sel.length === 1) {
        if (e.locked) b.append(h('div', { class: 'lock-badge', html: icon('lock', 12) + 'Locked' }));
        else if (S.cropId === e.id) drawCropExtent(b, e, z);
        else addHandles(b, e);
      }
    }
    if (sel.length > 1) {
      const bb = bboxOf(sel);
      const grouped = sel.every((x) => x.groupId && x.groupId === sel[0].groupId);
      const g = h('div', { class: 'groupbox' + (grouped ? ' grouped' : '') });
      g.style.cssText = `left:${bb.x * z - 4}px;top:${bb.y * z - 4}px;width:${bb.w * z + 8}px;height:${bb.h * z + 8}px`;
      if (!sel.some((x) => x.locked) && !S.gesture) {
        for (const [hx, hy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const hd = h('div', { class: 'handle', style: `left:${((hx + 1) / 2) * 100}%;top:${((hy + 1) / 2) * 100}%;cursor:${hx === hy ? 'nwse-resize' : 'nesw-resize'}` });
          hd.addEventListener('pointerdown', (ev) => startGroupResize(ev, hx, hy));
          g.append(hd);
        }
      }
      ov.append(g);
    }
    for (const g of guides) {
      const el = h('div', { class: 'guide ' + g.type });
      if (g.type === 'v') el.style.left = g.at * z + 'px'; else el.style.top = g.at * z + 'px';
      ov.append(el);
    }
    if (S.marquee) {
      const m = S.marquee;
      ov.append(h('div', { class: 'marquee', style: `left:${m.x * z}px;top:${m.y * z}px;width:${m.w * z}px;height:${m.h * z}px` }));
    }
    if (label) {
      ov.append(h('div', { class: 'dim-label', style: `left:${label.x * z}px;top:${label.y * z + 14}px` }, label.text));
    }
  }

  function drawViewGuides(ov, z) {
    const v = S.view, Wd = W(), Hd = H();
    const line = (cls, css) => ov.append(h('div', { class: 'vguide ' + cls, style: css }));
    if (v.margins) {
      const m = Math.round(Math.min(Wd, Hd) * 0.074);
      line('margin', `left:${m * z}px;top:${m * z}px;width:${(Wd - 2 * m) * z}px;height:${(Hd - 2 * m) * z}px`);
    }
    if (v.center) { line('cv', `left:${(Wd / 2) * z}px;top:0;height:${Hd * z}px`); line('ch', `top:${(Hd / 2) * z}px;left:0;width:${Wd * z}px`); }
    if (v.thirds) for (const f of [1 / 3, 2 / 3]) { line('tv', `left:${Wd * f * z}px;top:0;height:${Hd * z}px`); line('th', `top:${Hd * f * z}px;left:0;width:${Wd * z}px`); }
    if (v.safe) {
      const ratio = Wd / Hd;
      if (Math.abs(ratio - 9 / 16) < 0.02) {
        line('unsafe', `left:0;top:0;width:${Wd * z}px;height:${Hd * 0.13 * z}px`);
        line('unsafe', `left:0;top:${Hd * (1 - 0.18) * z}px;width:${Wd * z}px;height:${Hd * 0.18 * z}px`);
        ov.append(h('div', { class: 'vlabel', style: `left:8px;top:${Hd * 0.13 * z - 22}px` }, 'Story UI: keep text out of shaded areas'));
      } else if (ratio <= 1.01 && ratio >= 0.74) {
        const cw = Math.min(Wd, Hd * 0.75);
        line('igcrop', `left:${((Wd - cw) / 2) * z}px;top:0;width:${cw * z}px;height:${Hd * z}px`);
        if (Hd > Wd) {
          const bw = Wd * (1012 / 1080), bh = Wd;
          line('igcrop box', `left:${((Wd - bw) / 2) * z}px;top:${((Hd - bh) / 2) * z}px;width:${bw * z}px;height:${bh * z}px`);
        }
        ov.append(h('div', { class: 'vlabel', style: `left:${((Wd - cw) / 2) * z + 8}px;top:8px` }, Hd > Wd ? 'Keep cover words inside the inner box' : 'Instagram profile grid (3:4) crop'));
      }
    }
  }
  function drawCropExtent(box, e, z) {
    const d = srcDims(e.src);
    if (!d) return;
    const r = PS.coverRect(d.w, d.h, e.w, e.h, e);
    box.classList.add('cropping');
    box.append(h('div', { class: 'crop-extent', style: `left:${r.x * z}px;top:${r.y * z}px;width:${r.w * z}px;height:${r.h * z}px` }));
  }
  function addHandles(box, e) {
    const z = S.zoom;
    const sw = e.w * z, sh = e.h * z;
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    const sides = e.type === 'text' ? [[-1, 0], [1, 0]] : [[0, -1], [1, 0], [0, 1], [-1, 0]];
    const list = [...corners];
    for (const s of sides) {
      if ((s[0] && sh > 36) || (s[1] && sw > 36)) list.push(s);
    }
    const cursors = { '-1,-1': 'nwse-resize', '1,1': 'nwse-resize', '1,-1': 'nesw-resize', '-1,1': 'nesw-resize', '0,-1': 'ns-resize', '0,1': 'ns-resize', '-1,0': 'ew-resize', '1,0': 'ew-resize' };
    for (const [hx, hy] of list) {
      const cls = 'handle' + (hx && !hy ? ' side-v' : '') + (!hx && hy ? ' side-h' : '');
      const el = h('div', { class: cls, style: `left:${((hx + 1) / 2) * 100}%;top:${((hy + 1) / 2) * 100}%;cursor:${cursors[hx + ',' + hy]}` });
      el.addEventListener('pointerdown', (ev) => startResize(ev, hx, hy));
      box.append(el);
    }
    const rot = h('div', { class: 'handle rot', title: 'Rotate', html: icon('rotate', 14) });
    rot.addEventListener('pointerdown', startRotate);
    box.append(rot);
  }

  /* ================= Pointer interaction ================= */
  function toDesign(ev) {
    const r = page().getBoundingClientRect();
    return { x: (ev.clientX - r.left) / S.zoom, y: (ev.clientY - r.top) / S.zoom };
  }
  function trackGesture(onMove, onUp) {
    const move = (ev) => onMove(ev);
    const up = (ev) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      S.gesture = null;
      onUp && onUp(ev);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }

  function onStagePointerDown(ev) {
    if (ev.button !== 0 || !S.design) return;
    if (ev.target.closest('.handle')) return;
    closePopover();
    const elDiv = ev.target.closest('.el');
    if (S.editingId) {
      if (elDiv && elDiv.dataset.id === S.editingId) return;
      stopEditing();
    }
    if (S.cropId && !(elDiv && elDiv.dataset.id === S.cropId)) exitCrop();
    const pt = toDesign(ev);
    if (S.cropId && elDiv) { ev.preventDefault(); startPan(pt); return; }
    if (!elDiv) {
      if (!ev.shiftKey) S.sel = [];
      startMarquee(pt, ev);
      renderSelectionUI();
      return;
    }
    ev.preventDefault();
    const id = elDiv.dataset.id;
    const members = groupMembers(id);
    if (ev.shiftKey) {
      S.sel = S.sel.includes(id) ? S.sel.filter((x) => !members.includes(x)) : [...new Set([...S.sel, ...members])];
      renderSelectionUI();
      return;
    }
    if (ev.metaKey || ev.ctrlKey) { S.sel = [id]; renderSelectionUI(); startMove(pt, ev); return; } // select inside a group
    if (!S.sel.includes(id)) { S.sel = members; renderSelectionUI(); }
    startMove(pt, ev);
  }

  function groupMembers(id) {
    const e = byId(id);
    if (!e || !e.groupId) return [id];
    return S.design.elements.filter((x) => x.groupId === e.groupId && !x.hidden).map((x) => x.id);
  }
  function groupSelection() {
    const els = selectedEls();
    if (els.length < 2) return;
    const gid = 'g' + PS.uid();
    for (const e of els) e.groupId = gid;
    renderSelectionUI(); commit(); toast('Grouped ' + els.length + ' elements');
  }
  function ungroupSelection() {
    const els = selectedEls();
    if (!els.some((e) => e.groupId)) return;
    for (const e of els) delete e.groupId;
    renderSelectionUI(); commit(); toast('Ungrouped');
  }
  const remapGroups = (els) => {
    const map = {};
    for (const e of els) if (e.groupId) e.groupId = map[e.groupId] ||= 'g' + PS.uid();
    return els;
  };

  // Scale a multi-selection or group from a corner of its bounding box.
  function startGroupResize(ev, hx, hy) {
    ev.stopPropagation(); ev.preventDefault();
    const els = selectedEls();
    const orig = els.map((e) => ({ e, o: PS.clone(e) }));
    const bb = bboxOf(els);
    const ax = hx > 0 ? bb.x : bb.x + bb.w, ay = hy > 0 ? bb.y : bb.y + bb.h;
    const p0 = toDesign(ev);
    S.gesture = 'gresize';
    trackGesture((mv) => {
      const p = toDesign(mv);
      const dx = p.x - p0.x, dy = p.y - p0.y;
      const s = Math.max(0.05, 1 + (hx * dx * bb.w + hy * dy * bb.h) / (bb.w * bb.w + bb.h * bb.h));
      for (const { e, o } of orig) {
        e.x = r1(ax + (o.x - ax) * s); e.y = r1(ay + (o.y - ay) * s); e.w = r1(o.w * s); e.h = r1(o.h * s);
        if (e.type === 'text') { e.fontSize = Math.round(o.fontSize * s * 10) / 10; e.letterSpacing = r1((o.letterSpacing || 0) * s); PS.fitText(e); }
        if (e.type === 'shape') { e.strokeWidth = (o.strokeWidth || 0) * s; e.radius = (o.radius || 0) * s; }
        if (e.type === 'image') e.radius = (o.radius || 0) * s;
      }
      refreshEls(els);
      renderOverlay([], { x: bb.x + bb.w / 2, y: bb.y + bb.h, text: Math.round(s * 100) + '%' });
    }, () => { commit(); renderSelectionUI(); });
  }

  function distribute(axis) {
    const els = selectedEls().filter((e) => !e.locked);
    if (els.length < 3) { toast('Select 3 or more elements to distribute'); return; }
    const k = axis === 'h' ? 'x' : 'y', d = axis === 'h' ? 'w' : 'h';
    els.sort((a, b) => a[k] - b[k]);
    const first = els[0], last = els[els.length - 1];
    const span = last[k] + last[d] - first[k];
    const gap = (span - els.reduce((a, e) => a + e[d], 0)) / (els.length - 1);
    let pos = first[k];
    for (const e of els) { e[k] = Math.round(pos); pos += e[d] + gap; }
    renderAll(); commit();
  }

  /* ---- Crop mode: drag the photo inside its frame; slider zooms ---- */
  function enterCrop(id) {
    const e = byId(id);
    if (!e || e.type !== 'image' || !e.src || !srcDims(e.src)) { if (e && e.src) toast('This image can’t be cropped.'); return; }
    S.cropId = id; S.sel = [id];
    renderSelectionUI();
  }
  function exitCrop() {
    if (!S.cropId) return;
    S.cropId = null;
    renderSelectionUI();
  }
  function startPan(p0) {
    const e = byId(S.cropId);
    const d = srcDims(e.src);
    const r0 = PS.coverRect(d.w, d.h, e.w, e.h, e);
    const rad = ((e.rotation || 0) * Math.PI) / 180, cos = Math.cos(rad), sin = Math.sin(rad);
    S.gesture = 'pan';
    trackGesture((mv) => {
      const p = toDesign(mv);
      let ldx = (p.x - p0.x) * cos + (p.y - p0.y) * sin, ldy = -(p.x - p0.x) * sin + (p.y - p0.y) * cos;
      if (e.flipX) ldx = -ldx;
      if (e.flipY) ldy = -ldy;
      const ex = e.w - r0.w, ey = e.h - r0.h;
      e.cropX = ex ? clamp((r0.x + ldx) / ex, 0, 1) : 0.5;
      e.cropY = ey ? clamp((r0.y + ldy) / ey, 0, 1) : 0.5;
      refreshEls([e]);
      renderOverlay();
    }, () => { commit(); renderOverlay(); });
  }

  /* ---- Copy / paste style ---- */
  const STYLE_KEYS = {
    text: ['fontFamily', 'fontSize', 'fontWeight', 'italic', 'uppercase', 'color', 'align', 'lineHeight', 'letterSpacing'],
    shape: ['fill', 'fillGradient', 'stroke', 'strokeWidth', 'radius'],
    image: ['radius', 'brightness', 'contrast', 'saturation', 'sepia', 'hueRotate'],
    icon: ['color', 'strokeWidth'],
  };
  function copyStyle() {
    const e = selectedEls()[0];
    if (!e) return;
    const st = { _type: e.type, opacity: e.opacity, shadow: e.shadow };
    for (const k of STYLE_KEYS[e.type] || []) st[k] = PS.clone(e[k] ?? null);
    S.styleClip = st;
    toast('Style copied — select other elements and choose Paste style');
    renderToolbar();
  }
  function pasteStyle() {
    const st = S.styleClip;
    if (!st) return;
    setProp((x) => {
      x.opacity = st.opacity ?? 1; x.shadow = st.shadow;
      if (x.type === st._type) { for (const k of STYLE_KEYS[x.type] || []) { if (st[k] == null) delete x[k]; else x[k] = PS.clone(st[k]); } }
      else if (st.color && (x.type === 'text' || x.type === 'icon')) x.color = st.color;
      else if (st.color && x.type === 'shape') { x.fill = st.color; delete x.fillGradient; }
      else if (st.fill && (x.type === 'text' || x.type === 'icon')) x.color = st.fill;
    });
    renderToolbar();
  }

  function computeSnap(b, exclude) {
    const th = 7 / S.zoom;
    const vx = [0, W() / 2, W()], hy = [0, H() / 2, H()];
    for (const e of S.design.elements) {
      if (exclude.has(e.id) || e.hidden) continue;
      vx.push(e.x, e.x + e.w / 2, e.x + e.w);
      hy.push(e.y, e.y + e.h / 2, e.y + e.h);
    }
    const best = (cands, targets) => {
      let r = null;
      for (const c of cands) for (const t of targets) {
        const d = Math.abs(t - c);
        if (d < th && (!r || d < r.d)) r = { d, delta: t - c, at: t };
      }
      return r;
    };
    const bx = best([b.x, b.x + b.w / 2, b.x + b.w], vx);
    const by = best([b.y, b.y + b.h / 2, b.y + b.h], hy);
    const guides = [];
    if (bx) guides.push({ type: 'v', at: bx.at });
    if (by) guides.push({ type: 'h', at: by.at });
    return { dx: bx ? bx.delta : 0, dy: by ? by.delta : 0, guides };
  }

  function startMove(p0, ev0) {
    const items = selectedEls().filter((e) => !e.locked).map((e) => ({ e, x: e.x, y: e.y }));
    if (!items.length) return;
    const ids = new Set(items.map((i) => i.e.id));
    const bb0 = bboxOf(items.map((i) => ({ x: i.x, y: i.y, w: i.e.w, h: i.e.h })));
    let moved = false;
    S.gesture = 'move';
    trackGesture((ev) => {
      const p = toDesign(ev);
      let dx = p.x - p0.x, dy = p.y - p0.y;
      if (!moved && Math.hypot(dx, dy) * S.zoom < 3) return;
      moved = true;
      const snap = ev.altKey ? { dx: 0, dy: 0, guides: [] } : computeSnap({ x: bb0.x + dx, y: bb0.y + dy, w: bb0.w, h: bb0.h }, ids);
      dx += snap.dx; dy += snap.dy;
      for (const it of items) { it.e.x = Math.round(it.x + dx); it.e.y = Math.round(it.y + dy); }
      refreshEls(items.map((i) => i.e));
      renderOverlay(snap.guides);
    }, () => {
      if (moved) commit();
      renderOverlay();
      renderToolbar();
    });
  }

  function startMarquee(p0, ev0) {
    const base = ev0.shiftKey ? [...S.sel] : [];
    S.gesture = 'marquee';
    let active = false;
    trackGesture((ev) => {
      const p = toDesign(ev);
      const m = { x: Math.min(p0.x, p.x), y: Math.min(p0.y, p.y), w: Math.abs(p.x - p0.x), h: Math.abs(p.y - p0.y) };
      if (!active && Math.max(m.w, m.h) * S.zoom < 4) return;
      active = true;
      S.marquee = m;
      const hit = S.design.elements.filter((e) => !e.hidden && !e.locked && e.x < m.x + m.w && e.x + e.w > m.x && e.y < m.y + m.h && e.y + e.h > m.y).map((e) => e.id);
      S.sel = [...new Set([...base, ...hit])];
      renderOverlay();
    }, () => {
      S.marquee = null;
      renderSelectionUI();
    });
  }

  function startResize(ev, hx, hy) {
    ev.stopPropagation();
    ev.preventDefault();
    const e = selectedEls()[0];
    if (!e || e.locked) return;
    if (S.editingId) stopEditing(false);
    const o = { ...e };
    const p0 = toDesign(ev);
    const rad = ((o.rotation || 0) * Math.PI) / 180, cos = Math.cos(rad), sin = Math.sin(rad);
    const cx = o.x + o.w / 2, cy = o.y + o.h / 2;
    const fx = -hx, fy = hy ? -hy : e.type === 'text' ? -1 : 0;
    const ax = (fx * o.w) / 2, ay = (fy * o.h) / 2;
    const awx = cx + ax * cos - ay * sin, awy = cy + ax * sin + ay * cos;
    const corner = hx && hy;
    S.gesture = 'resize';
    trackGesture((mv) => {
      const p = toDesign(mv);
      const dx = p.x - p0.x, dy = p.y - p0.y;
      const ldx = dx * cos + dy * sin, ldy = -dx * sin + dy * cos;
      let nw = o.w + hx * ldx, nh = o.h + hy * ldy;
      const keep = corner && (e.type === 'text' || e.type === 'image' || e.type === 'icon' || mv.shiftKey);
      if (keep) {
        const s = Math.max(0.02, 1 + (hx * ldx * o.w + hy * ldy * o.h) / (o.w * o.w + o.h * o.h));
        nw = o.w * s; nh = o.h * s;
      }
      nw = Math.max(8, nw); nh = Math.max(4, nh);
      if (e.type === 'text') {
        if (corner) {
          const s = nw / o.w;
          e.fontSize = Math.max(4, Math.round(o.fontSize * s * 10) / 10);
          e.letterSpacing = r1((o.letterSpacing || 0) * s);
        }
        e.w = nw;
        PS.fitText(e);
        nh = e.h;
      } else {
        e.w = nw; e.h = nh;
      }
      const ncx = awx - ((fx * nw) / 2) * cos + ((fy * nh) / 2) * sin;
      const ncy = awy - ((fx * nw) / 2) * sin - ((fy * nh) / 2) * cos;
      e.x = r1(ncx - nw / 2); e.y = r1(ncy - nh / 2);
      e.w = r1(e.w); if (e.type !== 'text') e.h = r1(e.h);
      refreshEls([e]);
      const text = e.type === 'text' && corner ? `${Math.round(e.fontSize)} px font` : `${Math.round(e.w)} × ${Math.round(e.h)}`;
      renderOverlay([], { x: e.x + e.w / 2, y: e.y + e.h, text });
    }, () => { commit(); renderSelectionUI(); });
  }

  function startRotate(ev) {
    ev.stopPropagation();
    ev.preventDefault();
    const e = selectedEls()[0];
    if (!e || e.locked) return;
    const c = { x: e.x + e.w / 2, y: e.y + e.h / 2 };
    S.gesture = 'rotate';
    trackGesture((mv) => {
      const p = toDesign(mv);
      let a = (Math.atan2(p.y - c.y, p.x - c.x) * 180) / Math.PI + 90;
      a = ((a % 360) + 360) % 360;
      if (mv.shiftKey) a = Math.round(a / 15) * 15;
      else for (const s of [0, 45, 90, 135, 180, 225, 270, 315, 360]) if (Math.abs(a - s) < 4) a = s;
      a = Math.round(a) % 360;
      e.rotation = a > 180 ? a - 360 : a;
      refreshEls([e]);
      renderOverlay([], { x: e.x + e.w / 2, y: e.y + e.h, text: `${e.rotation}°` });
    }, () => { commit(); renderSelectionUI(); });
  }

  /* ================= Text editing ================= */
  function startEditing(id, selectAll = true) {
    const e = byId(id);
    if (!e || e.type !== 'text' || e.locked) return;
    S.editingId = id;
    S.sel = [id];
    const div = domOf(id);
    div.innerHTML = '';
    div._sig = null;
    const lh = e.fontSize * (e.lineHeight || 1.2);
    const ta = h('textarea', { class: 'ta', spellcheck: 'false', style: `line-height:${lh}px;text-align:${e.align};text-transform:${e.uppercase ? 'uppercase' : 'none'}` });
    ta.value = e.text;
    div.append(ta);
    const size = () => { ta.style.height = '0px'; ta.style.height = Math.max(lh, ta.scrollHeight) + 'px'; };
    size();
    ta.addEventListener('input', () => {
      e.text = ta.value;
      PS.fitText(e);
      updateElDom(div, e);
      size();
      renderOverlay();
      setStatus('Saving…');
      commitSoon();
    });
    ta.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') { ev.preventDefault(); stopEditing(); }
      ev.stopPropagation();
    });
    ta.addEventListener('blur', () => stopEditing());
    ta.addEventListener('pointerdown', (ev) => ev.stopPropagation());
    ta.focus();
    if (selectAll) ta.select(); else ta.setSelectionRange(ta.value.length, ta.value.length);
    renderSelectionUI();
  }
  function stopEditing(doCommit = true) {
    if (!S.editingId) return;
    const id = S.editingId;
    S.editingId = null;
    const e = byId(id);
    if (e) {
      if (!e.text.trim()) { S.design.elements = S.design.elements.filter((x) => x !== e); S.sel = []; }
      else PS.fitText(e);
    }
    const div = domOf(id);
    if (div) div._sig = null;
    renderAll();
    if (doCommit) commit();
  }

  /* ================= Element operations ================= */
  function addElements(els, { select = true, center = true, at = null, group = true } = {}) {
    const prepared = PS.prepareElements(els);
    if (group && prepared.length > 1) { const gid = 'g' + PS.uid(); for (const e of prepared) e.groupId = gid; }
    if (center || at) {
      const bb = bboxOf(prepared);
      const tx = at ? at.x - bb.w / 2 : (W() - bb.w) / 2;
      const ty = at ? at.y - bb.h / 2 : (H() - bb.h) / 2;
      for (const e of prepared) { e.x = Math.round(e.x - bb.x + tx); e.y = Math.round(e.y - bb.y + ty); }
    }
    S.design.elements.push(...prepared);
    if (select) S.sel = prepared.map((e) => e.id);
    renderAll();
    commit();
    return prepared;
  }
  const baseScale = () => Math.min(W(), H()) / 1080;

  function addText(kind) {
    const s = baseScale();
    const presets = {
      heading: { text: 'Add a heading', fontSize: 96, fontWeight: 800, w: 900 },
      subheading: { text: 'Add a subheading', fontSize: 56, fontWeight: 700, w: 800 },
      body: { text: 'Add a little bit of body text', fontSize: 34, fontWeight: 400, w: 700 },
    };
    const p = presets[kind];
    const brandStyle = kind === 'body' ? { fontFamily: 'Open Sans', fontWeight: 400 } : { fontFamily: 'Montserrat', fontWeight: 700, uppercase: true, letterSpacing: Math.round(p.fontSize * s * 0.06) };
    const [e] = addElements([PS.makeText(p.text, 0, 0, p.w * s, { fontSize: Math.round(p.fontSize * s), align: 'center', ...brandStyle })]);
    startEditing(e.id, true);
  }
  function scaleEls(src, s) {
    return src.map((o) => {
      const e = PS.clone(o);
      e.x *= s; e.y *= s; e.w *= s; e.h = (e.h || 0) * s;
      if (e.type === 'text') { e.fontSize *= s; e.letterSpacing = (e.letterSpacing || 0) * s; }
      if (e.type === 'shape') { e.strokeWidth = (e.strokeWidth || 0) * s; e.radius = (e.radius || 0) * s; }
      if (e.type === 'image') e.radius = (e.radius || 0) * s;
      return e;
    });
  }
  function addCombo(combo) { addElements(scaleEls(combo.els, baseScale())); }
  // Brand element: scaled to the canvas; `full` pieces stretch edge to edge.
  function addBrandElement(item) {
    if (item.full) {
      const els = PS.clone(item.els).map((e) => {
        const ratio = e.h / 1080;
        if (item.full === 'all') { e.x = 0; e.y = 0; e.w = W(); e.h = H(); }
        else { e.x = 0; e.w = W(); e.h = Math.round(H() * ratio); e.y = item.full === 'bottom' ? H() - e.h : 0; }
        return e;
      });
      addElements(els, { center: false });
      return;
    }
    addElements(scaleEls(item.els, baseScale()));
  }
  function addIcon(name) {
    const sz = Math.round(Math.min(W(), H()) * 0.14);
    addElements([{ ...PS.makeIcon(name), w: sz, h: sz }]);
  }
  function shapeElement(item, size) {
    const w = size, hh = item.line ? Math.max(4, size * 0.03) : size * (item.ratio || 1);
    return PS.makeShape(item.shape, 0, 0, item.line ? size * 1.4 : w, hh, {
      fill: item.outline ? 'transparent' : item.line ? '#000000' : '#00AEEF',
      stroke: item.outline ? '#111111' : null,
      strokeWidth: item.outline ? Math.max(2, size * 0.03) : 0,
      radius: item.radius ? item.radius * Math.min(w, hh) : 0,
    });
  }
  function addShape(item, at) { addElements([shapeElement(item, Math.round(Math.min(W(), H()) * 0.3))], { at }); }
  const PHOTO_GRIDS = [
    { name: 'Two side by side', cells: [[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]] },
    { name: 'Two stacked', cells: [[0, 0, 1, 0.5], [0, 0.5, 1, 0.5]] },
    { name: 'Three columns', cells: [[0, 0, 1 / 3, 1], [1 / 3, 0, 1 / 3, 1], [2 / 3, 0, 1 / 3, 1]] },
    { name: 'Feature + two', cells: [[0, 0, 0.6, 1], [0.6, 0, 0.4, 0.5], [0.6, 0.5, 0.4, 0.5]] },
    { name: 'Four grid', cells: [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]] },
    { name: 'Top feature + three', cells: [[0, 0, 1, 0.6], [0, 0.6, 1 / 3, 0.4], [1 / 3, 0.6, 1 / 3, 0.4], [2 / 3, 0.6, 1 / 3, 0.4]] },
    { name: 'Framed photo', cells: [[0.074, 0.074, 0.852, 0.7]] },
    { name: 'Half photo', cells: [[0, 0, 1, 0.6]] },
  ];
  function addPhotoGrid(g) {
    const gut = Math.round(Math.min(W(), H()) * 0.006);
    const els = g.cells.map(([x, y, w, hh], i) => PS.makeImage(
      Math.round(x * W() + (x > 0 ? gut : 0)), Math.round(y * H() + (y > 0 ? gut : 0)),
      Math.round(w * W() - (x > 0 ? gut : 0) - (x + w < 0.999 ? gut : 0)), Math.round(hh * H() - (y > 0 ? gut : 0) - (y + hh < 0.999 ? gut : 0)),
      { placeholderColor: i % 2 ? '#dcd7cf' : '#e6e2dc' }));
    addElements(els, { center: false });
  }
  function addFrame(circle) {
    const size = Math.round(Math.min(W(), H()) * 0.45);
    addElements([PS.makeImage(0, 0, size, size, { radius: circle ? size / 2 : 0 })]);
  }
  function addEmoji(ch) {
    const s = Math.round(Math.min(W(), H()) * 0.16);
    addElements([PS.makeText(ch, 0, 0, s * 1.5, { fontSize: s, align: 'center', lineHeight: 1.15 })]);
  }
  function addUploadImage(u, at) {
    const maxW = W() * 0.6, maxH = H() * 0.6;
    const s = Math.min(maxW / u.w, maxH / u.h);
    addElements([PS.makeImage(0, 0, Math.round(u.w * s), Math.round(u.h * s), { src: 'upload:' + u.id })], { at });
  }
  function fillImage(id, uploadId) {
    const e = byId(id);
    if (!e || e.type !== 'image') return false;
    e.src = 'upload:' + uploadId;
    if (e.panoGroup) {
      // Seamless panorama: the same photo spans every frame in the group, one slide-width each.
      const u = PS.uploads.get(uploadId);
      for (const el of S.design.pages.flatMap((pg) => pg.elements).filter((x) => x.panoGroup === e.panoGroup)) {
        el.src = 'upload:' + uploadId;
        const n = el.panoCount || 1;
        const dw0 = u.w * Math.max(el.w / u.w, el.h / u.h);
        el.cropZoom = Math.max(1, (n * el.w) / dw0);
        el.cropX = n > 1 ? (el.panoIndex || 0) / (n - 1) : 0.5;
        el.cropY = 0.5;
      }
      toast('Photo placed across all ' + (e.panoCount || 1) + ' slides');
      renderPageStrip();
    }
    S.sel = [id];
    renderAll();
    commit();
    return true;
  }
  function setBackgroundImage(uploadId) {
    S.design.background = { ...S.design.background, image: uploadId ? 'upload:' + uploadId : null };
    renderPage();
    commit();
    if (S.panel === 'background') renderPanel();
  }

  function deleteSelection() {
    const ids = new Set(selectedEls().filter((e) => !e.locked).map((e) => e.id));
    if (!ids.size) return;
    S.design.elements = S.design.elements.filter((e) => !ids.has(e.id));
    S.sel = [];
    renderAll();
    commit();
  }
  function duplicateSelection() {
    const els = selectedEls();
    if (!els.length) return;
    const off = Math.round(Math.min(W(), H()) * 0.02);
    const copies = remapGroups(els.map((e) => ({ ...PS.clone(e), id: PS.uid(), x: e.x + off, y: e.y + off, locked: false })));
    S.design.elements.push(...copies);
    S.sel = copies.map((c) => c.id);
    renderAll();
    commit();
  }
  function copySelection() {
    const els = selectedEls();
    if (els.length) { S.clipboard = PS.clone(els); S.pasteCount = 0; }
  }
  function pasteClipboard() {
    if (!S.clipboard) return;
    S.pasteCount = (S.pasteCount || 0) + 1;
    const off = Math.round(Math.min(W(), H()) * 0.02) * S.pasteCount;
    const copies = remapGroups(S.clipboard.map((e) => ({ ...PS.clone(e), id: PS.uid(), x: e.x + off, y: e.y + off })));
    S.design.elements.push(...copies);
    S.sel = copies.map((c) => c.id);
    renderAll();
    commit();
  }
  function arrange(dir) {
    const els = S.design.elements;
    const sel = new Set(S.sel);
    if (dir === 'front') S.design.elements = [...els.filter((e) => !sel.has(e.id)), ...els.filter((e) => sel.has(e.id))];
    else if (dir === 'back') S.design.elements = [...els.filter((e) => sel.has(e.id)), ...els.filter((e) => !sel.has(e.id))];
    else if (dir === 'forward') {
      for (let i = els.length - 2; i >= 0; i--) if (sel.has(els[i].id) && !sel.has(els[i + 1].id)) [els[i], els[i + 1]] = [els[i + 1], els[i]];
    } else if (dir === 'backward') {
      for (let i = 1; i < els.length; i++) if (sel.has(els[i].id) && !sel.has(els[i - 1].id)) [els[i], els[i - 1]] = [els[i - 1], els[i]];
    }
    renderAll();
    commit();
  }
  function alignTo(where) {
    const els = selectedEls().filter((e) => !e.locked);
    if (!els.length) return;
    const ref = els.length > 1 ? bboxOf(els) : { x: 0, y: 0, w: W(), h: H() };
    for (const e of els) {
      if (where === 'left') e.x = ref.x;
      if (where === 'center') e.x = ref.x + (ref.w - e.w) / 2;
      if (where === 'right') e.x = ref.x + ref.w - e.w;
      if (where === 'top') e.y = ref.y;
      if (where === 'middle') e.y = ref.y + (ref.h - e.h) / 2;
      if (where === 'bottom') e.y = ref.y + ref.h - e.h;
      e.x = Math.round(e.x); e.y = Math.round(e.y);
    }
    renderAll();
    commit();
  }
  function setProp(fn, mode = 'commit') {
    for (const e of selectedEls()) { fn(e); if (e.type === 'text') PS.fitText(e); }
    renderPage();
    renderOverlay();
    if (mode === 'commit') commit(); else if (mode === 'soon') commitSoon();
  }
  function nudge(dx, dy) {
    const els = selectedEls().filter((e) => !e.locked);
    if (!els.length) return;
    for (const e of els) { e.x += dx; e.y += dy; }
    refreshEls(els);
    renderOverlay();
    commitSoon();
  }

  /* ================= Popovers ================= */
  let pop = null, popAnchor = null;
  function closePopover() {
    if (pop) { pop.remove(); pop = null; popAnchor = null; document.removeEventListener('pointerdown', onOutside, true); }
  }
  function onOutside(ev) {
    if (pop && !pop.contains(ev.target) && !(popAnchor && popAnchor.contains(ev.target))) closePopover();
  }
  function openPopover(anchor, content, cls = '') {
    if (pop && popAnchor === anchor) { closePopover(); return null; }
    closePopover();
    pop = h('div', { class: 'popover ' + cls });
    pop.append(content);
    pop.addEventListener('mousedown', keepEditFocus);
    document.body.append(pop);
    popAnchor = anchor;
    const r = anchor.getBoundingClientRect();
    const pw = pop.offsetWidth, ph = pop.offsetHeight;
    let left = r.left, top = r.bottom + 6;
    if (left + pw > innerWidth - 8) left = Math.max(8, innerWidth - pw - 8);
    if (top + ph > innerHeight - 8) top = Math.max(8, r.top - ph - 6);
    pop.style.left = left + 'px';
    pop.style.top = top + 'px';
    document.addEventListener('pointerdown', onOutside, true);
    return pop;
  }

  function docColors() {
    const set = new Set();
    const bg = S.design.background || {};
    if (bg.color && bg.color !== 'transparent') set.add(bg.color.toLowerCase());
    for (const e of S.design.elements) {
      for (const c of [e.color, e.fill, e.stroke]) if (c && c !== 'transparent' && /^#[0-9a-f]{6}$/i.test(c)) set.add(c.toLowerCase());
    }
    return [...set].slice(0, 16);
  }
  const toHex6 = (c) => {
    if (!c || c === 'transparent') return '#ffffff';
    if (/^#[0-9a-f]{6}$/i.test(c)) return c;
    if (/^#[0-9a-f]{3}$/i.test(c)) return '#' + [...c.slice(1)].map((x) => x + x).join('');
    const m = c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (m) return '#' + m.slice(1, 4).map((v) => (+v).toString(16).padStart(2, '0')).join('');
    return '#000000';
  };

  /* Color picker: onPick(color, final) ; final=false while dragging native picker */
  function colorPicker(value, onPick, { transparent = false, gradients = null, gradientList = GRADIENTS } = {}) {
    const root = h('div', { class: 'cp' });
    const swatch = (c, extraCls = '') => {
      const b = h('button', { class: 'swatch ' + extraCls + (c === 'transparent' ? ' transparent' : '') + (c && value && c.toLowerCase() === String(value).toLowerCase() ? ' on' : ''), title: c, style: c !== 'transparent' ? `background:${c}` : '' });
      b.addEventListener('click', () => { onPick(c, true); closePopover(); });
      return b;
    };
    const dc = docColors();
    if (dc.length) root.append(h('h5', {}, 'Document colors'), h('div', { class: 'swatch-grid' }, dc.map((c) => swatch(c))));
    const bc = brand.get();
    const brandGrid = h('div', { class: 'swatch-grid' }, bc.map((c) => {
      const s = swatch(c);
      s.addEventListener('contextmenu', (ev) => { ev.preventDefault(); brand.remove(c); s.remove(); toast('Removed from brand colors'); });
      return s;
    }));
    const addBtn = h('button', { class: 'swatch add', title: 'Add current color to brand colors', html: '+' });
    addBtn.addEventListener('click', () => { const c = toHex6(hex.value); brand.add(c); closePopover(); toast('Added ' + c + ' to brand colors'); });
    brandGrid.append(addBtn);
    root.append(h('h5', {}, 'Brand colors'), brandGrid);
    root.append(h('h5', {}, 'Default colors'), h('div', { class: 'swatch-grid' }, PALETTE.filter((c) => transparent || c !== 'transparent').map((c) => swatch(c))));
    if (gradients) {
      root.append(h('h5', {}, 'Gradients'), h('div', { class: 'grad-grid' }, gradientList.map((g) => {
        const b = h('button', { class: 'swatch', style: `background:${PS.cssGradient(g)}`, title: `${g.from} → ${g.to}` });
        b.addEventListener('click', () => { gradients(g); closePopover(); });
        return b;
      })));
    }
    const native = h('input', { type: 'color', value: toHex6(value) });
    const hex = h('input', { class: 'hex', value: value === 'transparent' ? '' : toHex6(value), placeholder: '#000000', spellcheck: 'false' });
    native.addEventListener('input', () => { hex.value = native.value; onPick(native.value, false); });
    native.addEventListener('change', () => onPick(native.value, true));
    hex.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') {
        let v = hex.value.trim();
        if (!v.startsWith('#')) v = '#' + v;
        if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)) { onPick(toHex6(v), true); closePopover(); } else toast('Enter a hex color like #ff5733');
      }
      ev.stopPropagation();
    });
    root.append(h('div', { class: 'custom' }, native, hex));
    return root;
  }

  function slider(label, value, min, max, step, onInput, fmt = (v) => v) {
    const out = h('span', { style: 'width:44px;text-align:right;font-size:12px;color:var(--muted)' }, fmt(value));
    const r = h('input', { type: 'range', min, max, step, value });
    r.addEventListener('input', () => { out.textContent = fmt(+r.value); onInput(+r.value, false); });
    r.addEventListener('change', () => onInput(+r.value, true));
    return h('div', { class: 'row' }, h('label', {}, label), r, out);
  }

  /* ================= Context toolbar ================= */
  function tb(iconName, title, onclick, { on = false, label = null, cls = '' } = {}) {
    const b = h('button', { class: 'tbtn ' + cls + (on ? ' on' : ''), title, html: (iconName ? icon(iconName, 18) : '') + (label ? `<span>${esc(label)}</span>` : '') });
    b.addEventListener('click', (ev) => onclick(ev, b));
    return b;
  }
  const sep = () => h('div', { class: 'sep' });

  function colorButton(value, title, onPick, opts = {}) {
    const b = h('button', { class: 'tbtn color-btn', title });
    if (opts.textStyle) b.innerHTML = `<span class="text-a">A<i style="background:${esc(value)}"></i></span>`;
    else b.innerHTML = `<span class="chip-c" style="background:${opts.css || (value === 'transparent' ? 'linear-gradient(135deg,#fff 45%,#ef4444 45%,#ef4444 55%,#fff 55%)' : esc(value))}"></span>`;
    b.addEventListener('click', () => openPopover(b, colorPicker(value, onPick, opts)));
    return b;
  }

  function renderToolbar() {
    const bar = $('#ctx-toolbar');
    bar.innerHTML = '';
    const add = (...xs) => bar.append(...xs.filter(Boolean));
    if (!S.design) return;
    const sel = selectedEls();
    if (!sel.length) {
      const bg = S.design.background || {};
      add(
        colorButton(bg.color || '#ffffff', 'Background color', (c, final) => setBackground({ color: c, gradient: null }, final), {
          transparent: true,
          css: bg.gradient ? PS.cssGradient(bg.gradient) : null,
          gradients: (g) => setBackground({ gradient: { ...g } }, true),
        }),
        h('span', { class: 'tb-label' }, 'Background'),
        bg.image ? tb('trash', 'Remove background image', () => setBackgroundImage(null), { label: 'Remove image' }) : null,
        h('span', { class: 'tb-hint' }, 'Select an element to edit it · Double-click text to type · Drag photos onto frames'),
      );
      return;
    }
    if (sel.length > 1) {
      add(
        h('span', { class: 'tb-label' }, `${sel.length} selected`), sep(),
        tb('alignL', 'Align left', () => alignTo('left')),
        tb('alignC', 'Align centers', () => alignTo('center')),
        tb('alignR', 'Align right', () => alignTo('right')),
        tb(null, 'Align top', () => alignTo('top'), { label: 'Top' }),
        tb(null, 'Align middle', () => alignTo('middle'), { label: 'Middle' }),
        tb(null, 'Align bottom', () => alignTo('bottom'), { label: 'Bottom' }), sep(),
        tb('distH', 'Distribute horizontally', () => distribute('h')),
        tb('distV', 'Distribute vertically', () => distribute('v')), sep(),
        sel.every((x) => x.groupId && x.groupId === sel[0].groupId)
          ? tb('group', 'Ungroup (Ctrl+Shift+G)', ungroupSelection, { label: 'Ungroup' })
          : tb('group', 'Group (Ctrl+G)', groupSelection, { label: 'Group' }),
        S.styleClip ? tb('paint', 'Paste style (Ctrl+Alt+V)', pasteStyle, { label: 'Paste style', on: true }) : null,
        transparencyBtn(sel),
        tb('position', 'Position', (ev, b) => openPopover(b, positionPanel()), { label: 'Position' }),
        h('div', { class: 'grow' }),
        tb('copy', 'Duplicate (Ctrl+D)', duplicateSelection),
        tb('trash', 'Delete (Del)', deleteSelection),
      );
      return;
    }
    const e = sel[0];
    if (S.cropId === e.id) {
      add(
        h('span', { class: 'tb-label' }, 'Crop'),
        h('span', { class: 'tb-hint', style: 'margin-left:0' }, 'Drag the photo to reposition it ·'),
        h('div', { style: 'width:230px' }, slider('Zoom', Math.round((e.cropZoom || 1) * 100), 100, 400, 1, (v, final) => setProp((x) => (x.cropZoom = v / 100), final ? 'commit' : 'none'), (v) => v + '%')),
        tb(null, 'Reset crop', () => { setProp((x) => { delete x.cropZoom; delete x.cropX; delete x.cropY; }); renderToolbar(); }, { label: 'Reset' }),
        h('div', { class: 'grow' }),
        h('button', { class: 'btn primary', onclick: exitCrop }, 'Done'),
      );
      return;
    }
    if (e.locked) {
      add(h('span', { class: 'tb-label' }, 'Locked element'), tb('unlock', 'Unlock', () => setProp((x) => (x.locked = false)), { label: 'Unlock' }));
      return;
    }
    if (e.type === 'text') {
      const fontBtn = h('button', { class: 'tbtn font-btn', title: 'Font', html: `<span style="font-family:${esc(PS.cssFont(e.fontFamily))}">${esc(e.fontFamily)}</span>${icon('caret', 16)}` });
      fontBtn.addEventListener('click', () => openPopover(fontBtn, fontList(e), 'font-list'));
      const sizeIn = h('input', { value: Math.round(e.fontSize * 10) / 10, list: 'ps-sizes', 'aria-label': 'Font size' });
      const setSize = (v, mode) => { v = clamp(+v || e.fontSize, 4, 2000); setProp((x) => (x.fontSize = v), mode); sizeIn.value = Math.round(v * 10) / 10; };
      sizeIn.addEventListener('change', () => setSize(sizeIn.value));
      sizeIn.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') sizeIn.blur(); ev.stopPropagation(); });
      const step = (d) => { const v = e.fontSize; setSize(d > 0 ? Math.floor(v) + (v >= 100 ? 4 : 1) : Math.ceil(v) - (v > 100 ? 4 : 1), 'soon'); };
      const sizeCtl = h('div', { class: 'size-ctl' }, h('button', { title: 'Decrease font size', onclick: () => step(-1) }, '−'), sizeIn, h('button', { title: 'Increase font size', onclick: () => step(1) }, '+'));
      const alignIcon = { left: 'alignL', center: 'alignC', right: 'alignR' }[e.align] || 'alignL';
      add(
        fontBtn, sizeCtl,
        colorButton(e.color, 'Text color', (c, final) => setProp((x) => (x.color = c), final ? 'commit' : 'none'), { textStyle: true }),
        tb(null, 'Bold (Ctrl+B)', () => { setProp((x) => (x.fontWeight = (x.fontWeight || 400) >= 600 ? 400 : 700)); renderToolbar(); }, { on: (e.fontWeight || 400) >= 600, label: 'B', cls: 'text' }),
        tb(null, 'Italic (Ctrl+I)', () => { setProp((x) => (x.italic = !x.italic)); renderToolbar(); }, { on: e.italic, label: 'I', cls: 'italic-btn' }),
        tb(null, 'Uppercase', () => { setProp((x) => (x.uppercase = !x.uppercase)); renderToolbar(); }, { on: e.uppercase, label: 'aA' }),
        tb(alignIcon, 'Alignment', () => { const order = ['left', 'center', 'right']; setProp((x) => (x.align = order[(order.indexOf(x.align) + 1) % 3])); renderToolbar(); }),
        tb('spacing', 'Spacing', (ev, b) => openPopover(b, spacingPanel(e))),
        ...HOOKS.text.map((fn) => fn(e, tb)),
        sep(),
      );
      bar.querySelector('.italic-btn span').style.cssText = 'font-style:italic;font-family:Georgia,serif;font-weight:700';
    } else if (e.type === 'shape') {
      add(
        colorButton(e.fill || 'transparent', 'Fill color', (c, final) => setProp((x) => { x.fill = c; delete x.fillGradient; }, final ? 'commit' : 'none'), {
          transparent: true,
          css: e.fillGradient ? PS.cssGradient(e.fillGradient) : null,
          gradients: (g) => { setProp((x) => (x.fillGradient = { ...g })); renderToolbar(); },
          gradientList: [...OVERLAY_GRADIENTS, ...GRADIENTS],
        }),
        tb('border', 'Border', (ev, b) => openPopover(b, borderPanel(e)), { label: 'Border' }),
        e.shape === 'rect' ? tb('corners', 'Corner rounding', (ev, b) => openPopover(b, cornerPanel(e)), { label: 'Corners' }) : null,
        sep(),
      );
    } else if (e.type === 'icon') {
      add(
        colorButton(e.color || '#000000', 'Icon color', (c, final) => setProp((x) => (x.color = c), final ? 'commit' : 'none')),
        tb('border', 'Line weight', (ev, b) => openPopover(b, h('div', {}, h('h5', {}, 'Line weight'),
          slider('Weight', e.strokeWidth || 1.5, 0.5, 4, 0.1, (v, final) => setProp((x) => (x.strokeWidth = v), final ? 'commit' : 'none'), (v) => (+v).toFixed(1)))), { label: 'Weight' }),
        sep(),
      );
    } else if (e.type === 'image') {
      add(
        tb('replace', 'Replace image', () => pickFilesFor(e.id), { label: e.src ? 'Replace' : 'Upload image' }),
        e.src && srcDims(e.src) ? tb('crop', 'Crop and reposition (double-click the photo)', () => enterCrop(e.id), { label: 'Crop' }) : null,
        tb('corners', 'Corner rounding', (ev, b) => openPopover(b, cornerPanel(e)), { label: 'Corners' }),
        e.src ? tb('adjust', 'Adjust', (ev, b) => openPopover(b, adjustPanel(e)), { label: 'Adjust' }) : null,
        e.src ? tb('bgset', 'Use as background', () => {
          const id = e.src.startsWith('upload:') ? e.src.slice(7) : null;
          if (!id) return;
          S.design.elements = S.design.elements.filter((x) => x !== e);
          S.sel = [];
          setBackgroundImage(id);
          renderAll();
        }, { label: 'Set as background' }) : null,
        sep(),
      );
    }
    add(
      tb('effects', 'Shadow', () => { setProp((x) => (x.shadow = !x.shadow)); renderToolbar(); }, { on: !!e.shadow, label: 'Shadow' }),
      transparencyBtn([e]),
      tb('position', 'Position & arrange', (ev, b) => openPopover(b, positionPanel()), { label: 'Position' }),
      h('div', { class: 'grow' }),
      tb('paint', 'Copy style (Ctrl+Alt+C)', copyStyle),
      S.styleClip ? tb(null, 'Paste style (Ctrl+Alt+V)', pasteStyle, { label: 'Paste style', on: true }) : null,
      e.groupId ? tb('group', 'Ungroup (Ctrl+Shift+G)', () => { S.sel = groupMembers(e.id); ungroupSelection(); }) : null,
      tb('lock', 'Lock', () => { setProp((x) => (x.locked = true)); renderSelectionUI(); }),
      tb('copy', 'Duplicate (Ctrl+D)', duplicateSelection),
      tb('trash', 'Delete (Del)', deleteSelection),
    );
  }

  function transparencyBtn(els) {
    return tb('opacity', 'Transparency', (ev, b) => openPopover(b, h('div', {},
      h('h5', {}, 'Transparency'),
      slider('Opacity', Math.round((els[0].opacity ?? 1) * 100), 0, 100, 1, (v, final) => setProp((x) => (x.opacity = v / 100), final ? 'commit' : 'none'), (v) => v + '%'))));
  }

  function fontList(e) {
    const root = h('div', {});
    for (const f of PS.FONTS) {
      const b = h('button', { class: f.name === e.fontFamily ? 'on' : '', style: `font-family:${PS.cssFont(f.name)}` }, f.name);
      b.addEventListener('click', () => {
        setProp((x) => {
          x.fontFamily = f.name;
          if (!f.w.includes(x.fontWeight || 400)) x.fontWeight = f.w.reduce((a, w) => (Math.abs(w - (x.fontWeight || 400)) < Math.abs(a - (x.fontWeight || 400)) ? w : a), f.w[0]);
        });
        closePopover();
        renderToolbar();
      });
      root.append(b);
    }
    return root;
  }
  function spacingPanel(e) {
    return h('div', {},
      h('h5', {}, 'Spacing'),
      slider('Letter spacing', r1(e.letterSpacing || 0), -Math.round(e.fontSize * 0.1), Math.round(e.fontSize * 0.6), 0.5, (v, final) => setProp((x) => (x.letterSpacing = v), final ? 'commit' : 'none')),
      slider('Line height', e.lineHeight || 1.2, 0.7, 2.5, 0.05, (v, final) => setProp((x) => (x.lineHeight = v), final ? 'commit' : 'none'), (v) => v.toFixed(2)),
    );
  }
  function borderPanel(e) {
    const maxW = Math.max(20, Math.round(Math.min(e.w, e.h) / 4));
    return h('div', {},
      h('h5', {}, 'Border'),
      slider('Weight', e.strokeWidth || 0, 0, maxW, 1, (v, final) => setProp((x) => { x.strokeWidth = v; if (v && !x.stroke) x.stroke = '#111111'; }, final ? 'commit' : 'none')),
      h('div', { class: 'row' }, h('label', {}, 'Color'), colorButton(e.stroke || '#111111', 'Border color', (c, final) => setProp((x) => { x.stroke = c; if (!x.strokeWidth) x.strokeWidth = Math.max(2, Math.round(Math.min(x.w, x.h) * 0.02)); }, final ? 'commit' : 'none'))),
    );
  }
  function cornerPanel(e) {
    const max = Math.round(Math.min(e.w, e.h) / 2);
    return h('div', {}, h('h5', {}, 'Corner rounding'),
      slider('Radius', Math.min(Math.round(e.radius || 0), max), 0, max, 1, (v, final) => setProp((x) => (x.radius = v), final ? 'commit' : 'none')));
  }
  function adjustPanel(e) {
    const LOOKS = {
      Original: {}, 'B&W': { saturation: 0, contrast: 110 }, Warm: { sepia: 18, saturation: 110, brightness: 103 },
      Cool: { hueRotate: -8, saturation: 90, brightness: 102 }, Vivid: { saturation: 135, contrast: 110 },
      Soft: { contrast: 88, brightness: 108, saturation: 85 }, Cinema: { contrast: 118, saturation: 85, brightness: 94 }, Golden: { sepia: 30, saturation: 120, brightness: 105, contrast: 105 },
    };
    const looks = h('div', { class: 'grid3' }, Object.entries(LOOKS).map(([name, v]) => h('button', { class: 'btn', onclick: () => {
      setProp((x) => { for (const k of ['brightness', 'contrast', 'saturation', 'sepia', 'hueRotate']) delete x[k]; Object.assign(x, v); });
      closePopover();
    } }, name)));
    const root = h('div', { style: 'width:290px' }, h('h5', {}, 'Looks'), looks, h('h5', {}, 'Adjust image'),
      slider('Brightness', e.brightness ?? 100, 0, 200, 1, (v, f) => setProp((x) => (x.brightness = v), f ? 'commit' : 'none'), (v) => v + '%'),
      slider('Contrast', e.contrast ?? 100, 0, 200, 1, (v, f) => setProp((x) => (x.contrast = v), f ? 'commit' : 'none'), (v) => v + '%'),
      slider('Saturation', e.saturation ?? 100, 0, 200, 1, (v, f) => setProp((x) => (x.saturation = v), f ? 'commit' : 'none'), (v) => v + '%'),
    );
    root.append(h('div', { class: 'grid2', style: 'margin-top:10px' },
      h('button', { class: 'btn', onclick: () => { setProp((x) => { x.saturation = 0; }); closePopover(); } }, 'Black & white'),
      h('button', { class: 'btn', onclick: () => { setProp((x) => { delete x.brightness; delete x.contrast; delete x.saturation; delete x.sepia; delete x.hueRotate; }); closePopover(); } }, 'Reset')));
    return root;
  }
  function positionPanel() {
    const els = selectedEls();
    const root = h('div', { style: 'width:270px' });
    root.append(h('h5', {}, 'Arrange'), h('div', { class: 'grid2' },
      h('button', { class: 'btn', onclick: () => arrange('forward') }, 'Forward'),
      h('button', { class: 'btn', onclick: () => arrange('backward') }, 'Backward'),
      h('button', { class: 'btn', onclick: () => arrange('front') }, 'To front'),
      h('button', { class: 'btn', onclick: () => arrange('back') }, 'To back')));
    root.append(h('h5', {}, 'Flip'), h('div', { class: 'grid2' },
      h('button', { class: 'btn', html: icon('flipH', 16) + 'Horizontal', onclick: () => setProp((x) => (x.flipX = !x.flipX)) }),
      h('button', { class: 'btn', html: icon('flipV', 16) + 'Vertical', onclick: () => setProp((x) => (x.flipY = !x.flipY)) })));
    root.append(h('h5', {}, els.length > 1 ? 'Align elements' : 'Align to page'), h('div', { class: 'grid3' },
      ...[['left', 'Left'], ['center', 'Center'], ['right', 'Right'], ['top', 'Top'], ['middle', 'Middle'], ['bottom', 'Bottom']].map(([k, l]) => h('button', { class: 'btn', onclick: () => alignTo(k) }, l))));
    if (els.length === 1) {
      const e = els[0];
      const field = (label, key, disabled) => {
        const i = h('input', { class: 'num', type: 'number', value: Math.round(e[key]), disabled });
        i.addEventListener('change', () => {
          const v = +i.value;
          if (!isFinite(v)) return;
          setProp((x) => {
            if (key === 'w') x.w = Math.max(8, v);
            else if (key === 'h') x.h = Math.max(4, v);
            else if (key === 'rotation') x.rotation = ((v % 360) + 540) % 360 - 180;
            else x[key] = v;
          });
        });
        i.addEventListener('keydown', (ev) => ev.stopPropagation());
        return h('div', { class: 'row' }, h('label', {}, label), i);
      };
      root.append(h('h5', {}, 'Size & position'), h('div', { class: 'grid2' },
        field('W', 'w'), field('H', 'h', e.type === 'text'), field('X', 'x'), field('Y', 'y'), field('Rotate°', 'rotation')));
    }
    return root;
  }

  function setBackground(patch, final) {
    S.design.background = { ...S.design.background, ...patch };
    if (patch.color) S.design.background.gradient = null;
    renderPage();
    if (final) { commit(); renderToolbar(); if (S.panel === 'background') renderPanel(); }
  }

  /* ================= Left rail + panels ================= */
  const RAIL = [
    ['templates', 'template', 'Templates'],
    ['look', 'effects', 'Look'],
    ['write', 'write', 'Post'],
    ['check', 'check', 'Check'],
    ['brand', 'star', 'CHT Brand'],
    ['elements', 'shapes', 'Elements'],
    ['text', 'text', 'Text'],
    ['uploads', 'upload', 'Uploads'],
    ['background', 'palette', 'Background'],
    ['layers', 'layers', 'Layers'],
  ];
  const PANELS = {}; // panels added by other modules: id -> (p) => void
  function renderRail() {
    const rail = $('#rail');
    rail.innerHTML = '';
    for (const [id, ic, label] of RAIL) {
      const b = h('button', { class: S.panel === id && S.panelOpen ? 'on' : '', html: icon(ic, 22) + `<span>${label}</span>` });
      b.addEventListener('click', () => {
        if (S.panel === id && S.panelOpen) S.panelOpen = false;
        else { S.panel = id; S.panelOpen = true; }
        renderRail();
        renderPanel();
        if (S.fit) applyZoom();
      });
      rail.append(b);
    }
  }

  function renderPanel() {
    const p = $('#panel');
    p.classList.toggle('collapsed', !S.panelOpen);
    if (!S.panelOpen) return;
    const scroll = p.scrollTop;
    p.innerHTML = '';
    ({ templates: panelTemplates, brand: panelBrand, elements: panelElements, text: panelText, uploads: panelUploads, background: panelBackground, layers: panelLayers, ...PANELS }[S.panel] || panelTemplates)(p);
    p.scrollTop = scroll;
  }

  const brandLogos = {
    get() { try { return JSON.parse(localStorage.getItem('ps.brandLogos') || '[]').filter((id) => PS.uploads.has(id)); } catch { return []; } },
    set(a) { try { localStorage.setItem('ps.brandLogos', JSON.stringify(a)); } catch {} },
  };
  const brandThumbs = new Map();
  function brandThumb(item) {
    if (!brandThumbs.has(item.name)) {
      const els = PS.prepareElements(item.full ? item.els.map((e) => ({ ...e })) : item.els);
      const bb = bboxOf(els);
      const padd = item.full ? 0 : 60;
      for (const e of els) { e.x += padd - bb.x; e.y += padd - bb.y; }
      brandThumbs.set(item.name, PS.thumbnail({ width: bb.w + padd * 2, height: bb.h + padd * 2, background: { color: item.bg }, elements: els }, 300));
    }
    return brandThumbs.get(item.name);
  }
  function applyBrandColor(c) {
    const sel = selectedEls().filter((e) => !e.locked);
    if (!sel.length) { setBackground({ color: c, gradient: null }, true); return; }
    setProp((x) => {
      if (x.type === 'text' || x.type === 'icon') x.color = c;
      else if (x.type === 'shape') { if (x.fill === 'transparent' && x.stroke) x.stroke = c; else { x.fill = c; delete x.fillGradient; } }
    });
    renderToolbar();
  }
  function panelBrand(p) {
    p.append(h('h3', {}, 'CHT Brand'));
    // Logos
    p.append(h('h4', {}, 'Logos'));
    const builtIn = h('div', { class: 'upload-grid' });
    for (const L of PS.BRAND_LOGOS) {
      const a = PS.BRAND_ASSETS[L.key];
      builtIn.append(h('div', { class: 'upload-item logo-item builtin', title: `${L.name} — ${L.note}`, style: `background:${L.bg}`, onclick: () => {
        const maxW = W() * 0.4, maxH = H() * 0.22, s = Math.min(maxW / a.w, maxH / a.h);
        addElements([PS.makeImage(0, 0, Math.round(a.w * s), Math.round(a.h * s), { src: 'brand:' + L.key, placeholderColor: 'transparent' })]);
      } }, h('img', { src: a.src, alt: L.name }), h('span', { class: 'logo-cap' }, L.name)));
    }
    p.append(builtIn, h('p', { class: 'hint' }, 'From the CHT Design System. Use the white logo on black, charcoal, CHT Blue and photos. Never stretch or recolor it.'));
    const logos = brandLogos.get();
    const lg = h('div', { class: 'upload-grid' });
    for (const id of logos) {
      const u = PS.uploads.get(id);
      lg.append(h('div', { class: 'upload-item logo-item', title: 'Add logo', onclick: () => {
        const maxW = W() * 0.32, maxH = H() * 0.12, s = Math.min(maxW / u.w, maxH / u.h);
        addElements([PS.makeImage(0, 0, Math.round(u.w * s), Math.round(u.h * s), { src: 'upload:' + id, placeholderColor: 'transparent' })]);
      } }, h('img', { src: u.src, alt: 'Logo' }),
      h('div', { class: 'u-actions' }, h('button', { title: 'Remove from brand logos', onclick: (ev) => { ev.stopPropagation(); brandLogos.set(brandLogos.get().filter((x) => x !== id)); renderPanel(); } }, '✕'))));
    }
    if (lg.childElementCount) p.append(lg);
    p.append(h('button', { class: 'btn block', style: 'margin-top:10px', html: icon('upload', 16) + 'Add another logo (partner, sub-brand)', onclick: () => {
      const fi = h('input', { type: 'file', accept: 'image/*', multiple: true });
      fi.addEventListener('change', async () => {
        const recs = [];
        for (const f of fi.files) { try { recs.push(await PS.saveUpload(f)); } catch { toast('Could not read ' + f.name); } }
        brandLogos.set([...brandLogos.get(), ...recs.map((r) => r.id)]);
        renderPanel();
      });
      fi.click();
    } }));
    // Colors
    p.append(h('h4', {}, 'Brand colors'));
    const names = { '#00AEEF': 'CHT Blue', '#000000': 'Black', '#FFFFFF': 'White', '#333333': 'Charcoal', '#B8B0A1': 'Warm Taupe' };
    p.append(h('div', { class: 'brand-colors' }, PS.CHT_COLORS.map((c) => h('button', { class: 'brand-color', title: 'Apply ' + names[c], onclick: () => applyBrandColor(c) },
      h('span', { style: `background:${c}` }), h('b', {}, names[c]), h('small', {}, c)))));
    p.append(h('p', { class: 'hint' }, 'Click a color to apply it to the selection, or to the background when nothing is selected.'));
    // Text styles
    p.append(h('h4', {}, 'Text styles'));
    p.append(h('div', { class: 'text-add' }, PS.BRAND_TEXT.map((t) => h('button', { style: t.style, onclick: () => addElements(scaleEls([t.el], baseScale())) }, t.name === 'Body' ? 'Body text — Open Sans' : t.name.toUpperCase()))));
    // Elements
    p.append(h('h4', {}, 'Brand elements'));
    const grid = h('div', { class: 'tpl-list' });
    for (const item of PS.BRAND_ELEMENTS) {
      const img = h('img', { alt: item.name });
      brandThumb(item).then((u) => (img.src = u));
      grid.append(h('button', { class: 'tpl-item brand-item', title: item.name, onclick: () => addBrandElement(item) }, img, h('span', { class: 'tag' }, item.name)));
    }
    p.append(grid);
    // Icons
    p.append(h('h4', {}, 'Technology icons'));
    p.append(h('div', { class: 'icon-grid' }, PS.BRAND_ICONS.map((n) => h('button', { title: n, onclick: () => addIcon(n),
      html: `<svg viewBox="0 0 24 24" width="30" height="30"><path d="${PS.ICONS[n]}" fill="none" stroke="#00AEEF" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>` }))));
  }

  function panelTemplates(p) {
    const search = h('input', { class: 'search', type: 'search', placeholder: 'Search templates', style: 'width:100%;max-width:none;margin:0 0 12px' });
    const listBox = h('div', {});
    const draw = () => {
      listBox.innerHTML = '';
      const q = search.value.trim();
      const all = allTemplates().filter((t) => matchesSearch(t, q));
      const same = all.filter((t) => t.design.width === W() && t.design.height === H());
      const other = all.filter((t) => !same.includes(t));
      const section = (title, list, note) => {
        if (!list.length) return;
        listBox.append(h('h4', {}, title));
        if (note) listBox.append(h('p', { class: 'hint', style: 'margin:-4px 0 10px' }, note));
        const grid = h('div', { class: 'tpl-list' });
        for (const t of list) {
          const img = h('img', { alt: t.name });
          templateThumb(t, 300).then((u) => (img.src = u));
          const b = h('button', { class: 'tpl-item', title: t.name }, img, h('span', { class: 'tag' }, t.name));
          b.addEventListener('click', () => applyTemplate(t));
          grid.append(b);
        }
        listBox.append(grid);
      };
      section('For this size', same);
      section('Other sizes', other, 'These will be fitted to your current size.');
      if (!all.length) listBox.append(h('p', { class: 'hint' }, 'No templates match.'));
    };
    search.addEventListener('input', draw);
    search.addEventListener('keydown', (ev) => ev.stopPropagation());
    p.append(h('h3', {}, 'Templates'), search, listBox);
    draw();
  }

  async function applyTemplate(t) {
    const multi = slideCount(t.design) > 1;
    const hasContent = S.design.pages.some((pg) => pg.elements.length);
    if (multi ? hasContent : S.design.elements.length) {
      const ok = await confirmModal(multi ? 'Replace all slides?' : 'Replace this slide?', multi
        ? `“${t.name}” has ${slideCount(t.design)} slides and replaces every slide in this design. You can undo afterwards.`
        : `Applying “${t.name}” replaces everything on this slide. You can undo afterwards.`, 'Apply template');
      if (!ok) return;
    }
    const d = designFromTemplate(t, W(), H());
    if (multi) { S.design.pages = d.pages; S.page = 0; }
    else { S.design.background = d.pages[0].background; S.design.elements = d.pages[0].elements; if (d.pages[0].slide) S.design.pages[S.page].slide = d.pages[0].slide; else delete S.design.pages[S.page].slide; }
    renderPageStrip();
    if (/^Untitled/.test(S.design.name)) { S.design.name = t.name; $('#design-name').value = t.name; }
    S.sel = [];
    renderAll();
    commit();
  }

  function shapePreview(item) {
    const e = shapeElement(item, 60);
    const vb = item.line ? `-2 ${-40 + e.h / 2} ${e.w + 4} 80` : `-4 -4 ${e.w + 8} ${e.h + 8}`;
    const fill = e.fill === 'transparent' ? 'none' : '#4b5563';
    return `<svg viewBox="${vb}"><path d="${PS.shapePath(e)}" fill="${fill}" ${e.stroke ? `stroke="#4b5563" stroke-width="${e.strokeWidth}"` : ''}/></svg>`;
  }
  function panelElements(p) {
    p.append(h('h3', {}, 'Elements'), h('h4', {}, 'Shapes'));
    const grid = h('div', { class: 'shape-grid' });
    SHAPE_ITEMS.forEach((item, i) => {
      const b = h('button', { class: 'shape-item', title: item.label, draggable: 'true', html: shapePreview(item) });
      b.addEventListener('click', () => addShape(item));
      b.addEventListener('dragstart', (ev) => ev.dataTransfer.setData('text/x-ps', JSON.stringify({ kind: 'shape', i })));
      grid.append(b);
    });
    p.append(grid);
    p.append(h('h4', {}, 'Photo frames'), h('div', { class: 'grid2', style: 'display:grid;grid-template-columns:1fr 1fr;gap:8px' },
      h('button', { class: 'btn', onclick: () => addFrame(false), html: icon('image', 16) + 'Square frame' }),
      h('button', { class: 'btn', onclick: () => addFrame(true), html: icon('image', 16) + 'Circle frame' })));
    p.append(h('p', { class: 'hint' }, 'Frames are placeholders — drop a photo from Uploads onto one to fill it.'));
    p.append(h('h4', {}, 'Photo grids'));
    p.append(h('div', { class: 'shape-grid' }, PHOTO_GRIDS.map((g) => h('button', { class: 'shape-item', title: g.name, onclick: () => addPhotoGrid(g),
      html: `<svg viewBox="0 0 100 100">${g.cells.map(([x, y, w, hh]) => `<rect x="${x * 100 + 2}" y="${y * 100 + 2}" width="${w * 100 - 4}" height="${hh * 100 - 4}" fill="#9aa1ad"/>`).join('')}</svg>` }))));
    p.append(h('p', { class: 'hint' }, 'Grids fill the page. Ctrl-click a single frame to adjust it.'));
    p.append(h('h4', {}, 'Stickers'));
    p.append(h('div', { class: 'emoji-grid' }, EMOJI.map((ch) => h('button', { onclick: () => addEmoji(ch), title: 'Add ' + ch }, ch))));
  }

  const comboThumbs = new Map();
  function panelText(p) {
    p.append(h('h3', {}, 'Text'),
      h('div', { class: 'text-add' },
        h('button', { onclick: () => addText('heading'), style: 'font-size:24px;font-weight:800' }, 'Add a heading'),
        h('button', { onclick: () => addText('subheading'), style: 'font-size:17px;font-weight:700' }, 'Add a subheading'),
        h('button', { onclick: () => addText('body'), style: 'font-size:13px' }, 'Add a little bit of body text')),
      h('h4', {}, 'Font combinations'));
    const grid = h('div', { class: 'combo-grid' });
    for (const c of PS.TEXT_COMBOS) {
      const img = h('img', { alt: c.name });
      if (!comboThumbs.has(c.name)) {
        const els = PS.prepareElements(c.els);
        const bb = bboxOf(els);
        for (const e of els) { e.x += 40 - bb.x; e.y += 40 - bb.y; }
        comboThumbs.set(c.name, PS.thumbnail({ width: bb.w + 80, height: bb.h + 80, background: { color: '#f3f4f7' }, elements: els }, 300));
      }
      comboThumbs.get(c.name).then((u) => (img.src = u));
      grid.append(h('button', { class: 'combo-item', title: c.name, onclick: () => addCombo(c) }, img));
    }
    p.append(grid, h('p', { class: 'hint', style: 'margin-top:14px' }, 'Tip: double-click any text on the page to edit it. Drag the corner handles to scale text, the side handles to change its width.'));
  }

  function panelUploads(p) {
    const zone = h('div', { class: 'drop-zone' }, 'Drag & drop images here, or paste from your clipboard');
    zone.addEventListener('dragover', (ev) => { ev.preventDefault(); zone.classList.add('over'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('over'));
    zone.addEventListener('drop', async (ev) => {
      ev.preventDefault(); ev.stopPropagation(); zone.classList.remove('over');
      await handleFiles([...ev.dataTransfer.files], { addToCanvas: false });
    });
    p.append(h('h3', {}, 'Uploads'),
      h('button', { class: 'btn primary block', onclick: () => pickFilesFor(null, false), html: icon('upload', 18) + 'Upload images' }),
      zone);
    const ups = [...PS.uploads.values()];
    if (!ups.length) { p.append(h('p', { class: 'hint', style: 'margin-top:14px' }, 'Your uploaded photos and logos appear here and are available in every design. Click one to add it, or drag it onto a photo frame.')); return; }
    const sel = selectedEls();
    const target = sel.length === 1 && sel[0].type === 'image' ? sel[0] : null;
    if (target) p.append(h('p', { class: 'hint', style: 'margin-top:12px' }, 'Click a photo to place it in the selected frame.'));
    const grid = h('div', { class: 'upload-grid' });
    for (const u of ups) {
      const item = h('div', { class: 'upload-item', draggable: 'true', title: u.name }, h('img', { src: u.src, alt: u.name }),
        h('div', { class: 'u-actions' },
          h('button', { title: 'Use as background', onclick: (ev) => { ev.stopPropagation(); setBackgroundImage(u.id); } }, 'BG'),
          h('button', { title: 'Delete upload', onclick: async (ev) => {
            ev.stopPropagation();
            if (await confirmModal('Delete upload?', 'Designs that use this image will show an empty frame instead.', 'Delete', true)) {
              await PS.db.del('uploads', u.id);
              if (PS.store && PS.store.get('photos', u.id)) PS.store.del('photos', u.id);
              PS.uploads.delete(u.id);
              renderAll();
              renderPanel();
            }
          } }, '✕')));
      item.addEventListener('click', () => {
        const s = selectedEls();
        if (s.length === 1 && s[0].type === 'image' && !s[0].locked) fillImage(s[0].id, u.id);
        else addUploadImage(u);
      });
      item.addEventListener('dragstart', (ev) => ev.dataTransfer.setData('text/x-ps', JSON.stringify({ kind: 'upload', id: u.id })));
      grid.append(item);
    }
    p.append(grid);
  }

  function panelBackground(p) {
    const bg = S.design.background || {};
    p.append(h('h3', {}, 'Background'), h('h4', {}, 'Color'));
    const grid = h('div', { class: 'swatch-grid' });
    const colors = [...new Set([...brand.get(), ...PALETTE])];
    for (const c of colors) {
      const b = h('button', { class: 'swatch' + (c === 'transparent' ? ' transparent' : '') + (!bg.gradient && bg.color === c ? ' on' : ''), title: c, style: c !== 'transparent' ? `background:${c}` : '' });
      b.addEventListener('click', () => setBackground({ color: c, gradient: null }, true));
      grid.append(b);
    }
    const native = h('input', { type: 'color', value: toHex6(bg.color), style: 'width:100%;height:36px;border:1px solid var(--line);border-radius:8px;margin-top:10px;background:#fff' });
    native.addEventListener('input', () => setBackground({ color: native.value, gradient: null }, false));
    native.addEventListener('change', () => setBackground({ color: native.value, gradient: null }, true));
    p.append(grid, native);
    p.append(h('h4', {}, 'Gradient'));
    const gg = h('div', { class: 'grad-grid' });
    for (const g of GRADIENTS) {
      const b = h('button', { class: 'swatch' + (bg.gradient && bg.gradient.from === g.from && bg.gradient.to === g.to ? ' on' : ''), style: `background:${PS.cssGradient(g)};aspect-ratio:1.4` });
      b.addEventListener('click', () => setBackground({ gradient: { ...g } }, true));
      gg.append(b);
    }
    p.append(gg);
    if (bg.gradient) {
      const g = bg.gradient;
      const c1 = h('input', { type: 'color', value: toHex6(g.from) });
      const c2 = h('input', { type: 'color', value: toHex6(g.to) });
      const upd = (final) => setBackground({ gradient: { ...S.design.background.gradient, from: c1.value, to: c2.value } }, final);
      c1.addEventListener('input', () => upd(false)); c1.addEventListener('change', () => upd(true));
      c2.addEventListener('input', () => upd(false)); c2.addEventListener('change', () => upd(true));
      const ang = slider('Angle', g.angle, 0, 360, 1, (v, final) => setBackground({ gradient: { ...S.design.background.gradient, angle: v } }, final), (v) => v + '°');
      p.append(h('div', { class: 'row', style: 'display:flex;gap:8px;align-items:center;margin-top:12px' }, h('span', { style: 'flex:1;font-size:13px' }, 'Colors'), c1, c2), ang);
    }
    p.append(h('h4', {}, 'Image'));
    if (bg.image) p.append(h('button', { class: 'btn block', onclick: () => setBackgroundImage(null), html: icon('trash', 16) + 'Remove background image' }));
    const ups = [...PS.uploads.values()];
    if (ups.length) {
      const ug = h('div', { class: 'upload-grid' });
      for (const u of ups) ug.append(h('div', { class: 'upload-item', style: 'cursor:pointer', onclick: () => setBackgroundImage(u.id) }, h('img', { src: u.src, alt: u.name })));
      p.append(ug);
    } else p.append(h('p', { class: 'hint' }, 'Upload a photo in the Uploads tab to use it as a background.'));
  }

  function panelLayers(p) {
    p.append(h('h3', {}, 'Layers'));
    const els = [...S.design.elements].reverse();
    if (!els.length) { p.append(h('p', { class: 'hint' }, 'Nothing on the page yet.')); return; }
    for (const e of els) {
      let thumb;
      if (e.type === 'text') thumb = h('div', { class: 'lthumb', style: `font-family:${PS.cssFont(e.fontFamily)};color:${e.color};background:#f3f4f7;font-weight:700` }, 'Aa');
      else if (e.type === 'image') thumb = h('div', { class: 'lthumb' }, PS.resolveSrc(e.src) ? h('img', { src: PS.resolveSrc(e.src) }) : iconEl('image', 18));
      else if (e.type === 'icon') thumb = h('div', { class: 'lthumb', html: `<svg viewBox="0 0 24 24" width="26" height="26"><path d="${PS.iconPath(e)}" fill="none" stroke="${esc(e.color)}" stroke-width="1.8"/></svg>` });
      else thumb = h('div', { class: 'lthumb', html: `<svg viewBox="-2 -2 ${e.w + 4} ${e.h + 4}" width="28" height="28"><path d="${PS.shapePath(e)}" fill="${e.fill === 'transparent' ? 'none' : esc(e.fill)}" stroke="${esc(e.stroke || 'none')}" stroke-width="${e.strokeWidth || 0}"/></svg>` });
      const name = e.type === 'icon' ? 'Icon · ' + e.icon : e.type === 'text' ? e.text.split('\n')[0].slice(0, 40) : e.type === 'image' ? (e.src ? 'Image' : 'Photo frame') : ({ rect: 'Rectangle', ellipse: 'Ellipse', triangle: 'Triangle', star: 'Star', burst: 'Burst', diamond: 'Diamond', hexagon: 'Hexagon', arrow: 'Arrow', heart: 'Heart', bubble: 'Speech bubble' }[e.shape] || 'Shape');
      const row = h('div', { class: 'layer-row' + (S.sel.includes(e.id) ? ' on' : '') + (e.hidden ? ' dim' : '') },
        thumb, h('div', { class: 'lname' }, name),
        h('button', { class: 'lbtn', title: 'Move up', html: icon('up', 16), onclick: (ev) => { ev.stopPropagation(); S.sel = [e.id]; arrange('forward'); } }),
        h('button', { class: 'lbtn', title: 'Move down', html: icon('down', 16), onclick: (ev) => { ev.stopPropagation(); S.sel = [e.id]; arrange('backward'); } }),
        h('button', { class: 'lbtn', title: e.hidden ? 'Show' : 'Hide', html: icon(e.hidden ? 'eyeoff' : 'eye', 16), onclick: (ev) => { ev.stopPropagation(); e.hidden = !e.hidden; renderAll(); commit(); } }),
        h('button', { class: 'lbtn', title: e.locked ? 'Unlock' : 'Lock', html: icon(e.locked ? 'lock' : 'unlock', 16), onclick: (ev) => { ev.stopPropagation(); e.locked = !e.locked; renderAll(); commit(); } }));
      row.addEventListener('click', (ev) => {
        if (ev.shiftKey) S.sel = S.sel.includes(e.id) ? S.sel.filter((x) => x !== e.id) : [...S.sel, e.id];
        else S.sel = [e.id];
        renderSelectionUI();
      });
      p.append(row);
    }
  }

  /* ================= Files: upload, drop, paste ================= */
  function pickFilesFor(replaceId, addToCanvas = true) {
    S.pendingReplace = { replaceId, addToCanvas };
    const fi = $('#file-input');
    fi.value = '';
    fi.click();
  }
  async function handleFiles(files, { replaceId = null, addToCanvas = true, at = null } = {}) {
    const imgs = files.filter((f) => f.type.startsWith('image/'));
    if (!imgs.length) { if (files.length) toast('Only image files can be uploaded.'); return; }
    toast(imgs.length > 1 ? `Uploading ${imgs.length} images…` : 'Uploading…', 1500);
    const recs = [];
    for (const f of imgs) {
      try { recs.push(await PS.saveUpload(f)); } catch (err) { console.error(err); toast('Could not read ' + f.name); }
    }
    if (!recs.length) return;
    if (S.design) {
      if (replaceId && fillImage(replaceId, recs[0].id)) recs.shift();
      if (addToCanvas) for (const r of recs) addUploadImage(r, at);
    }
    if (S.panel === 'uploads' && S.panelOpen) renderPanel();
  }

  function setupDrop() {
    const wrap = $('#stage-wrap');
    let lastTarget = null;
    const clearTarget = () => { if (lastTarget) lastTarget.classList.remove('drop-target'); lastTarget = null; };
    wrap.addEventListener('dragover', (ev) => {
      ev.preventDefault();
      const t = ev.target.closest && ev.target.closest('.el-image');
      if (t !== lastTarget) { clearTarget(); if (t && !byId(t.dataset.id)?.locked) { t.classList.add('drop-target'); lastTarget = t; } }
    });
    wrap.addEventListener('dragleave', (ev) => { if (!wrap.contains(ev.relatedTarget)) clearTarget(); });
    wrap.addEventListener('drop', async (ev) => {
      ev.preventDefault();
      const target = lastTarget ? lastTarget.dataset.id : null;
      clearTarget();
      if (!S.design) return;
      const at = toDesign(ev);
      const data = ev.dataTransfer.getData('text/x-ps');
      if (data) {
        const d = JSON.parse(data);
        if (d.kind === 'upload') {
          const u = PS.uploads.get(d.id);
          if (!u) return;
          if (!(target && fillImage(target, u.id))) addUploadImage(u, at);
        } else if (d.kind === 'shape') addShape(SHAPE_ITEMS[d.i], at);
        return;
      }
      const files = [...ev.dataTransfer.files];
      if (files.length) await handleFiles(files, { replaceId: target, addToCanvas: !target || files.length > 1, at });
    });
  }

  /* ================= Export ================= */
  function downloadPanel() {
    const fmt = PS.formatOf(W(), H());
    const fmtSel = h('select', {}, h('option', { value: 'png' }, 'PNG — best quality'), h('option', { value: 'jpg' }, 'JPG — smaller file'),
      h('option', { value: 'pdf', selected: !!(fmt && fmt.dpi) }, 'PDF — print or email (all slides)'));
    const sizeSel = h('select', {});
    const sizes = [0.5, 1, 2, 3];
    for (const s of sizes) sizeSel.append(h('option', { value: s, selected: s === 1 }, `${s}× — ${Math.round(W() * s)} × ${Math.round(H() * s)} px`));
    const multi = S.design.pages.length > 1;
    const pagesSel = h('select', {}, h('option', { value: 'all' }, `All ${S.design.pages.length} slides (.zip)`), h('option', { value: 'current' }, `Current slide only (${S.page + 1})`));
    const go = h('button', { class: 'btn primary block', html: icon('download', 18) + 'Download' });
    go.addEventListener('click', async () => {
      go.disabled = true; go.textContent = 'Preparing…';
      try {
        if (fmtSel.value === 'pdf') await exportPdf(+sizeSel.value);
        else if (multi && pagesSel.value === 'all') await exportAll(fmtSel.value, +sizeSel.value);
        else await exportImage(fmtSel.value, +sizeSel.value);
        closePopover();
      } catch (err) { console.error(err); toast('Export failed: ' + err.message); }
      go.disabled = false; go.innerHTML = icon('download', 18) + 'Download';
    });
    const copy = h('button', { class: 'btn block', style: 'margin-top:8px', html: icon('clipboard', 18) + 'Copy image to clipboard' });
    copy.addEventListener('click', async () => {
      try {
        const c = await PS.renderToCanvas(S.design, 1);
        const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        toast('Image copied — paste it straight into your post');
        closePopover();
      } catch (err) { toast('Clipboard not available in this browser — use Download instead.'); }
    });
    return h('div', { style: 'width:280px' },
      h('h5', {}, 'Download'),
      h('label', { class: 'dl-field' }, 'File type', fmtSel),
      h('label', { class: 'dl-field' }, 'Size', sizeSel),
      multi ? h('label', { class: 'dl-field' }, 'Slides', pagesSel) : null,
      go, copy, ...HOOKS.download.map((fn) => fn(closePopover)).filter(Boolean));
  }
  async function exportImage(type, scale) {
    stopEditing();
    const c = await PS.renderToCanvas(S.design, scale, { opaque: type === 'jpg' });
    const mime = type === 'jpg' ? 'image/jpeg' : 'image/png';
    const blob = await new Promise((r) => c.toBlob(r, mime, 0.95));
    const suffix = S.design.pages.length > 1 ? '-' + String(S.page + 1).padStart(2, '0') : '';
    if (await downloadBlob(blob, `${safeName(S.design.name)}${suffix}.${type}`)) toast('Saved ' + c.width + '×' + c.height + ' ' + type.toUpperCase());
  }

  async function exportPdf(scale) {
    stopEditing();
    const f = PS.formatOf(W(), H());
    const dpi = (f && f.dpi) || 96;
    const pages = [];
    for (let i = 0; i < S.design.pages.length; i++) {
      const c = await PS.renderToCanvas(PS.pageDesign(S.design, i), scale, { opaque: true });
      const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.93));
      pages.push({ jpeg: new Uint8Array(await blob.arrayBuffer()), pxW: c.width, pxH: c.height, ptW: (W() / dpi) * 72, ptH: (H() / dpi) * 72 });
    }
    if (await downloadBlob(PS.makePdf(pages), safeName(S.design.name) + '.pdf')) toast(`Saved PDF (${pages.length} page${pages.length > 1 ? 's' : ''})`);
  }

  async function exportAll(type, scale) {
    stopEditing();
    const mime = type === 'jpg' ? 'image/jpeg' : 'image/png';
    const base = safeName(S.design.name);
    const files = [];
    for (let i = 0; i < S.design.pages.length; i++) {
      const c = await PS.renderToCanvas(PS.pageDesign(S.design, i), scale, { opaque: type === 'jpg' });
      const blob = await new Promise((r) => c.toBlob(r, mime, 0.95));
      files.push({ name: `${base}-${String(i + 1).padStart(2, '0')}.${type}`, data: new Uint8Array(await blob.arrayBuffer()) });
    }
    if (await downloadBlob(PS.makeZip(files), base + '-slides.zip')) toast(`Saved ${files.length} slides as a ZIP`);
  }

  async function designFileBlob(d) {
    const used = new Set();
    const collect = (src) => { if (src && src.startsWith('upload:')) used.add(src.slice(7)); };
    for (const pg of d.pages) collect(pg.background && pg.background.image);
    for (const e of d.pages.flatMap((pg) => pg.elements)) if (e.type === 'image') collect(e.src);
    const uploads = [];
    for (const id of used) {
      const u = PS.uploads.get(id);
      if (!u) continue;
      if (u.src.startsWith('data:')) { uploads.push(u); continue; }
      const im = await PS.loadImage(u.src); // a photo from the shared library: embed it so the file works anywhere
      if (!im) continue;
      const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
      c.getContext('2d').drawImage(im, 0, 0);
      uploads.push({ ...u, src: c.toDataURL('image/jpeg', 0.92) });
    }
    const { thumb, ...clean } = d;
    return new Blob([JSON.stringify({ app: 'cht-canvas', version: 1, design: clean, uploads }, null, 1)], { type: 'application/json' });
  }
  async function importDesignFile(file) {
    try {
      const data = JSON.parse(await file.text());
      if (!data || !data.design || !(Array.isArray(data.design.elements) || Array.isArray(data.design.pages))) throw new Error('Not a CHT Canvas design file');
      for (const u of data.uploads || []) { if (!PS.uploads.has(u.id)) { await PS.db.put('uploads', u); PS.uploads.set(u.id, u); } }
      const d = { ...data.design, id: PS.uid(), createdAt: Date.now(), updatedAt: Date.now() }; delete d.post;
      PS.normalizeDesign(d);
      await createAndOpen(d);
      toast('Imported “' + d.name + '”');
    } catch (err) { toast('Import failed: ' + err.message); }
  }

  function moreMenu() {
    const item = (ic, label, fn) => h('button', { html: icon(ic, 18) + `<span>${esc(label)}</span>`, onclick: () => { closePopover(); fn(); } });
    return h('div', {},
      item('star', 'Save as my template', async () => {
        const r = await modal({ title: 'Save as template', body: 'Saved templates appear under “My templates” on the home screen and in the Templates panel.', fields: [{ name: 'name', label: 'Template name', value: S.design.name }], actions: [{ label: 'Cancel', value: null }, { label: 'Save template', value: 'ok', primary: true }] });
        if (!r) return;
        stopEditing();
        const t = { id: 'u-' + PS.uid(), name: r.name || S.design.name, category: 'My template', format: (PS.formatOf(W(), H()) || {}).id || 'custom', updatedAt: Date.now(),
          design: { width: W(), height: H(), pages: PS.clone(S.design.pages).map((pg) => ({ ...(pg.slide ? { slide: pg.slide } : {}), background: pg.background, elements: pg.elements.map(({ id, ...e }) => e) })) } };
        t.thumb = await PS.thumbnail(PS.pageDesign(S.design, 0), 360);
        await PS.db.put('templates', t);
        await loadUserTemplates();
        toast('Saved to My templates');
        if (S.panel === 'templates') renderPanel();
      }),
      item('copy', 'Make a copy', async () => {
        stopEditing();
        await saveNow();
        const copy = { ...PS.clone(S.design), id: PS.uid(), name: S.design.name + ' (copy)', createdAt: Date.now() }; delete copy.post;
        PS.normalizeDesign(copy);
        await createAndOpen(copy);
        toast('Opened a copy');
      }),
      ...HOOKS.more.map((fn) => fn(item)),
      h('div', { class: 'msep' }),
      item('file', 'Export design file (.json)', async () => { stopEditing(); downloadBlob(await designFileBlob(S.design), safeName(S.design.name) + '.post.json'); }),
      item('upload', 'Import design file…', () => $('#json-input').click()),
      h('div', { class: 'msep' }),
      item('trash', 'Delete design', async () => {
        if (!(await confirmModal('Delete design?', `“${S.design.name}” will be permanently deleted.`, 'Delete', true))) return;
        const id = S.design.id, prev = S.design.updatedAt;
        clearTimeout(saveTimer); saveTimer = null;
        S.design = null;
        await PS.db.del('designs', id); if (PS.store) PS.store.designDeleted(id, prev);
        go('');
      }),
    );
  }

  function resizePanel() {
    let choice = PS.formatOf(W(), H()) ? PS.formatOf(W(), H()).id : 'custom';
    const list = h('div', { class: 'fmt-list' });
    const cw = h('input', { class: 'num', type: 'number', value: W() });
    const ch = h('input', { class: 'num', type: 'number', value: H() });
    for (const inp of [cw, ch]) { inp.addEventListener('keydown', (ev) => ev.stopPropagation()); inp.addEventListener('focus', () => { choice = 'custom'; list.querySelector('input[value=custom]').checked = true; }); }
    for (const f of [...PS.FORMATS, { id: 'custom', name: 'Custom size' }]) {
      const radio = h('input', { type: 'radio', name: 'fmt', value: f.id, checked: f.id === choice });
      radio.addEventListener('change', () => { choice = f.id; if (f.w) { cw.value = f.w; ch.value = f.h; } });
      list.append(h('label', {}, radio, f.name, f.w ? h('small', {}, `${f.w}×${f.h}`) : null));
    }
    const dims = () => ({ w: clamp(Math.round(+cw.value || W()), 50, 8000), h: clamp(Math.round(+ch.value || H()), 50, 8000) });
    const doResize = h('button', { class: 'btn primary', onclick: () => {
      const { w, h: hh } = dims();
      stopEditing();
      PS.resizeDesign(S.design, w, hh);
      S.fit = true;
      closePopover();
      applyZoom();
      renderAll();
      commit();
      if (S.panel === 'templates') renderPanel();
    } }, 'Resize');
    const doCopy = h('button', { class: 'btn', onclick: async () => {
      const { w, h: hh } = dims();
      stopEditing();
      await saveNow();
      const copy = PS.clone(S.design);
      copy.id = PS.uid(); delete copy.post;
      copy.name = `${S.design.name} – ${PS.formatOf(w, hh) ? PS.formatLabel(w, hh) : w + '×' + hh}`;
      copy.createdAt = Date.now();
      PS.resizeDesign(copy, w, hh);
      closePopover();
      await createAndOpen(copy);
      toast('Created a resized copy');
    } }, 'Copy & resize');
    return h('div', { style: 'width:300px' }, h('h5', {}, 'Resize design'), list,
      h('div', { class: 'row', style: 'margin-top:8px' }, h('label', {}, 'Width'), cw, h('label', { style: 'flex:none' }, 'Height'), ch),
      h('div', { class: 'grid2', style: 'margin-top:12px' }, doCopy, doResize));
  }

  function shortcutsModal() {
    const rows = [
      ['Undo / Redo', 'Ctrl Z', 'Ctrl Shift Z'], ['Duplicate', 'Ctrl D'], ['Copy / Paste', 'Ctrl C', 'Ctrl V'], ['Select all', 'Ctrl A'],
      ['Delete', 'Del'], ['Nudge (×10 with Shift)', '← ↑ → ↓'], ['Edit selected text', 'Enter'], ['Bold / Italic', 'Ctrl B', 'Ctrl I'],
      ['Add text', 'T'], ['Group / ungroup', 'Ctrl G', 'Ctrl Shift G'], ['Select one element inside a group', 'Ctrl click'],
      ['Copy / paste style', 'Ctrl Alt C', 'Ctrl Alt V'], ['Crop a photo', 'Double-click photo'], ['Next / previous slide', 'PgDn', 'PgUp'], ['Deselect / stop editing', 'Esc'], ['Multi-select', 'Shift click'], ['Move without snapping', 'Alt drag'],
      ['Keep proportions while resizing shapes', 'Shift drag'], ['Zoom', 'Ctrl scroll'], ['Fit to screen', 'Ctrl 0'],
    ];
    const table = h('table', { class: 'kbd-table' }, rows.map(([l, ...k]) => h('tr', {}, h('td', {}, l), h('td', { html: k.map((x) => `<kbd>${esc(x)}</kbd>`).join(' / ') }))));
    modal({ title: 'Keyboard shortcuts', body: table, actions: [{ label: 'Close', value: null, primary: true }] });
  }

  /* ================= Slides (pages) ================= */
  const stripThumbs = new Map(); // page id -> {sig, url}
  let stripTimer;
  function scheduleStrip() { clearTimeout(stripTimer); stripTimer = setTimeout(renderPageStrip, 350); }
  function gotoPage(i) {
    if (!S.design) return;
    stopEditing();
    S.cropId = null;
    S.page = clamp(i, 0, S.design.pages.length - 1);
    S.sel = [];
    renderAll();
    renderPageStrip();
    if (['background', 'layers'].includes(S.panel)) renderPanel();
  }
  function pageOp(op) {
    stopEditing();
    const pages = S.design.pages, i = S.page;
    if (op === 'add') { pages.splice(i + 1, 0, { id: PS.uid(), background: PS.clone(pages[i].background), elements: [] }); S.page = i + 1; }
    if (op === 'dup') { const c = PS.clone(pages[i]); c.id = PS.uid(); c.elements.forEach((e) => (e.id = PS.uid())); pages.splice(i + 1, 0, c); S.page = i + 1; }
    if (op === 'del') { if (pages.length < 2) return; pages.splice(i, 1); S.page = Math.min(i, pages.length - 1); }
    if (op === 'left' && i > 0) { [pages[i - 1], pages[i]] = [pages[i], pages[i - 1]]; S.page = i - 1; }
    if (op === 'right' && i < pages.length - 1) { [pages[i + 1], pages[i]] = [pages[i], pages[i + 1]]; S.page = i + 1; }
    PS.story.renumber(S.design);
    S.sel = [];
    renderAll();
    commit();
    renderPageStrip();
  }
  function renderPageStrip() {
    const strip = $('#pagestrip');
    if (!S.design) return;
    const d = S.design;
    strip.innerHTML = '';
    const list = h('div', { class: 'ps-list' });
    d.pages.forEach((pg, i) => {
      const img = h('img', { alt: '' });
      const sig = JSON.stringify(pg) + d.width + 'x' + d.height;
      const cached = stripThumbs.get(pg.id);
      if (cached && cached.sig === sig) img.src = cached.url;
      else {
        if (cached) img.src = cached.url;
        PS.thumbnail(PS.pageDesign(d, i), 160).then((url) => { stripThumbs.set(pg.id, { sig, url }); img.src = url; });
      }
      const b = h('button', { class: 'ps-page' + (i === S.page ? ' on' : ''), title: 'Slide ' + (i + 1), style: `aspect-ratio:${d.width}/${d.height}` }, img, h('span', {}, i + 1));
      b.addEventListener('click', () => gotoPage(i));
      list.append(b);
    });
    list.append(h('button', { class: 'ps-add', title: 'Add slide', html: icon('plus', 20), onclick: () => pageOp('add') }));
    const n = d.pages.length;
    const tools = h('div', { class: 'ps-tools' },
      h('span', { class: 'ps-count' }, `Slide ${S.page + 1} of ${n}`),
      h('button', { class: 'tbtn', title: 'Move slide left', html: icon('back', 16), disabled: S.page === 0, onclick: () => pageOp('left') }),
      h('button', { class: 'tbtn', title: 'Move slide right', html: '<span style="display:inline-block;transform:scaleX(-1)">' + icon('back', 16) + '</span>', disabled: S.page === n - 1, onclick: () => pageOp('right') }),
      h('button', { class: 'tbtn', title: 'Duplicate slide', html: icon('copy', 16), onclick: () => pageOp('dup') }),
      h('button', { class: 'tbtn', title: 'Delete slide', html: icon('trash', 16), disabled: n < 2, onclick: () => pageOp('del') }));
    strip.append(list, tools);
    const on = list.querySelector('.ps-page.on');
    if (on) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  /* ================= Keyboard ================= */
  function onKey(ev) {
    if (!S.design || $('#editor').hidden) return;
    if (document.querySelector('.modal-back')) return;
    const t = ev.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    const mod = ev.ctrlKey || ev.metaKey;
    const k = ev.key.toLowerCase();
    if (mod && k === 'z') { ev.preventDefault(); ev.shiftKey ? redo() : undo(); return; }
    if (mod && k === 'y') { ev.preventDefault(); redo(); return; }
    if (mod && k === 'd') { ev.preventDefault(); duplicateSelection(); return; }
    if (mod && k === 'g') { ev.preventDefault(); ev.shiftKey ? ungroupSelection() : groupSelection(); return; }
    if (mod && ev.altKey && k === 'c') { ev.preventDefault(); copyStyle(); return; }
    if (mod && ev.altKey && k === 'v') { ev.preventDefault(); pasteStyle(); return; }
    if (mod && k === 'c') { copySelection(); return; }
    if (mod && k === 'x') { copySelection(); deleteSelection(); return; }
    if (mod && k === 'a') { ev.preventDefault(); S.sel = S.design.elements.filter((e) => !e.locked && !e.hidden).map((e) => e.id); renderSelectionUI(); return; }
    if (mod && k === '0') { ev.preventDefault(); S.fit = true; applyZoom(); return; }
    if (mod && (k === '=' || k === '+')) { ev.preventDefault(); applyZoom(S.zoom * 1.2); return; }
    if (mod && k === '-') { ev.preventDefault(); applyZoom(S.zoom / 1.2); return; }
    const sel = selectedEls();
    const textSel = sel.filter((e) => e.type === 'text');
    if (mod && k === 'b' && textSel.length) { ev.preventDefault(); setProp((x) => { if (x.type === 'text') x.fontWeight = (x.fontWeight || 400) >= 600 ? 400 : 700; }); renderToolbar(); return; }
    if (mod && k === 'i' && textSel.length) { ev.preventDefault(); setProp((x) => { if (x.type === 'text') x.italic = !x.italic; }); renderToolbar(); return; }
    if (mod) return;
    if (k === 'delete' || k === 'backspace') { ev.preventDefault(); deleteSelection(); return; }
    if (k === 'escape') { closePopover(); if (S.cropId) { exitCrop(); return; } S.sel = []; renderSelectionUI(); return; }
    if (k === 'enter' && sel.length === 1 && sel[0].type === 'text') { ev.preventDefault(); startEditing(sel[0].id, false); return; }
    if (k === 't') { ev.preventDefault(); addText('subheading'); return; }
    if (k === 'pagedown') { ev.preventDefault(); gotoPage(S.page + 1); return; }
    if (k === 'pageup') { ev.preventDefault(); gotoPage(S.page - 1); return; }
    const step = ev.shiftKey ? 10 : 1;
    const arrows = { arrowleft: [-step, 0], arrowright: [step, 0], arrowup: [0, -step], arrowdown: [0, step] };
    if (arrows[k] && sel.length) { ev.preventDefault(); nudge(...arrows[k]); }
  }

  /* ================= Wire up chrome ================= */
  // While editing text, clicks on toolbar/popover buttons must not blur the textarea.
  function keepEditFocus(ev) {
    if (S.editingId && !ev.target.closest('input,select,textarea')) ev.preventDefault();
  }
  function bindChrome() {
    $('#ctx-toolbar').addEventListener('mousedown', keepEditFocus);
    $('#btn-home').innerHTML = icon('back', 20) + '<span>Home</span>';
    $('#btn-home').addEventListener('click', () => go(''));
    $('#btn-undo').innerHTML = icon('undo', 18);
    $('#btn-redo').innerHTML = icon('redo', 18);
    $('#btn-undo').addEventListener('click', undo);
    $('#btn-redo').addEventListener('click', redo);
    $('#btn-resize').innerHTML = icon('resize', 18) + '<span>Resize</span>';
    $('#btn-resize').addEventListener('click', (ev) => openPopover(ev.currentTarget, resizePanel()));
    $('#btn-more').innerHTML = icon('more', 20);
    $('#btn-more').addEventListener('click', (ev) => openPopover(ev.currentTarget, moreMenu(), 'menu'));
    $('#btn-download').innerHTML = icon('download', 18) + '<span>Download</span>';
    $('#btn-download').addEventListener('click', (ev) => { stopEditing(); openPopover(ev.currentTarget, downloadPanel()); });
    $('#btn-shortcuts').addEventListener('click', shortcutsModal);
    $('#btn-guides').innerHTML = icon('grid', 16) + '<span>Guides</span>';
    $('#btn-guides').addEventListener('click', (ev) => {
      const opts = [['margins', 'Brand margins'], ['center', 'Center lines'], ['thirds', 'Rule of thirds'], ['safe', 'Platform safe zones (Story UI, Instagram grid crop)']];
      openPopover(ev.currentTarget, h('div', { style: 'width:280px' }, h('h5', {}, 'Guides (not exported)'), opts.map(([k, label]) => {
        const cb = h('input', { type: 'checkbox', id: 'view-' + k, checked: !!S.view[k] });
        cb.addEventListener('change', () => { S.view[k] = cb.checked; try { localStorage.setItem('ps.view', JSON.stringify(S.view)); } catch {} renderOverlay(); });
        return h('label', { class: 'row check-row', for: 'view-' + k }, cb, label);
      })));
    });

    const name = $('#design-name');
    name.addEventListener('change', () => { S.design.name = name.value.trim() || 'Untitled design'; name.value = S.design.name; document.title = S.design.name + ' – CHT Canvas'; commit(); });
    name.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === 'Escape') name.blur(); });

    $('#zoom-range').addEventListener('input', (ev) => applyZoom(+ev.target.value / 100));
    $('#zoom-in').addEventListener('click', () => applyZoom(S.zoom * 1.2));
    $('#zoom-out').addEventListener('click', () => applyZoom(S.zoom / 1.2));
    $('#zoom-label').addEventListener('click', () => { S.fit = true; applyZoom(); });

    const wrap = $('#stage-wrap');
    wrap.addEventListener('pointerdown', onStagePointerDown);
    wrap.addEventListener('dblclick', (ev) => {
      const div = ev.target.closest('.el');
      if (!div) return;
      const e = byId(div.dataset.id);
      if (!e || e.locked) return;
      if (e.type === 'text') startEditing(e.id, true);
      else if (e.type === 'image') { if (e.src && srcDims(e.src)) enterCrop(e.id); else pickFilesFor(e.id, false); }
    });
    wrap.addEventListener('pointermove', (ev) => {
      if (S.gesture || ev.buttons) return;
      const div = ev.target.closest && ev.target.closest('.el');
      const id = div ? div.dataset.id : null;
      if (id !== S.hoverId) { S.hoverId = id; renderOverlay(); }
    });
    wrap.addEventListener('pointerleave', () => { if (S.hoverId) { S.hoverId = null; renderOverlay(); } });
    wrap.addEventListener('wheel', (ev) => {
      if (!(ev.ctrlKey || ev.metaKey)) return;
      ev.preventDefault();
      applyZoom(S.zoom * (ev.deltaY < 0 ? 1.1 : 1 / 1.1));
    }, { passive: false });
    setupDrop();

    $('#file-input').addEventListener('change', async (ev) => {
      const files = [...ev.target.files];
      const pr = S.pendingReplace || {};
      S.pendingReplace = null;
      await handleFiles(files, { replaceId: pr.replaceId, addToCanvas: pr.addToCanvas !== false && !pr.replaceId });
    });
    $('#json-input').addEventListener('change', (ev) => { const f = ev.target.files[0]; ev.target.value = ''; if (f) importDesignFile(f); });

    document.addEventListener('keydown', onKey);
    document.addEventListener('paste', async (ev) => {
      if (!S.design || $('#editor').hidden) return;
      const t = ev.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      const files = [...(ev.clipboardData ? ev.clipboardData.files : [])].filter((f) => f.type.startsWith('image/'));
      if (files.length) { ev.preventDefault(); await handleFiles(files); return; }
      if (S.clipboard) { ev.preventDefault(); pasteClipboard(); }
    });
    window.addEventListener('resize', () => { if (S.design && S.fit) applyZoom(); closePopover(); });
    // Leaving the page: write at once, without waiting for a new thumbnail.
    const leaving = () => {
      if (!S.design) return;
      const typing = S.editingId; if (typing) stopEditing(false);
      clearTimeout(commitTimer); commit();
      if (!saveTimer && !saving) return;
      clearTimeout(saveTimer); saveTimer = null;
      const d = S.design; d.updatedAt = PS.store ? PS.store.stamp(d.updatedAt) : Date.now();
      const rec = { ...JSON.parse(JSON.stringify(d)), thumb: S.thumb || null };
      // Database writes can be dropped while a page closes. This one is instant and is picked up on the next open.
      try { localStorage.setItem(RESCUE, JSON.stringify(rec)); } catch (e) { /* blocked or full: the database write below is the fallback */ }
      PS.db.put('designs', rec); setStatus('All changes saved');
    };
    window.addEventListener('beforeunload', leaving); window.addEventListener('pagehide', leaving);

    // Home
    $('#home-custom').addEventListener('click', async () => { const r = await customSizeModal(); if (r) createAndOpen(blankDesign(r.w, r.h)); });
    $('#home-import').addEventListener('click', () => $('#json-input').click());
    $('#tpl-search').addEventListener('input', renderTemplateGrid);
    $('#design-search').addEventListener('input', renderMyDesigns);

    const dl = h('datalist', { id: 'ps-sizes' }, [12, 16, 20, 24, 32, 40, 48, 56, 64, 72, 96, 120, 144, 200, 300].map((v) => h('option', { value: v })));
    document.body.append(dl);
  }

  async function init() {
    await PS.loadFonts();
    PS.clearTextCache();
    try { await PS.loadUploads(); } catch (err) { console.warn(err); }
    await rescue();
    bindChrome();
    window.addEventListener('hashchange', route);
    $('#boot').remove();
    await route();
  }

  // Exposed for automated tests / debugging.
  window.PSApp = { state: S, exportImage, addText, addShape: (i) => addShape(SHAPE_ITEMS[i]), selectAll: () => { S.sel = S.design.elements.map((e) => e.id); renderSelectionUI(); } };

  // Shared with the other modules (post, planner, create, motion, bulk).
  PS.app = { S, $, $$, h, esc, clamp, icon, toast, modal, confirmModal, downloadBlob, safeName, timeAgo, go, route, createAndOpen, saveNow, scheduleSave, commit, commitSoon, renderAll, renderPanel, renderRail,
    renderPageStrip, gotoPage, applyZoom, stopEditing, openPopover, closePopover, byId, selectedEls, renderSelectionUI, addElements, renderMyDesigns, handleFiles, resetHistory, fillImage,
    tb, setProp, renderMyDesigns, PANELS, VIEWS, NAV, HOOKS, RAIL, ICONS, allTemplates: () => allTemplates(), designFromTemplate, templateThumb, blankDesign, designFileBlob, slideCount, attachPageAccessors };

  init();
})();
