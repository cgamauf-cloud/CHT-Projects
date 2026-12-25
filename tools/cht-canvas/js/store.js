/* CHT Canvas: storage. Everything is kept in this browser first (IndexedDB). Inside Claude it is also
   mirrored to the page's own database and photo store, so the same designs, planner and photos open on
   every device. Last change wins. If the cloud side is missing or fails, the app keeps working locally. */
(function () {
  'use strict';
  const PS = window.PS, A = PS.app;
  const COLLS = ['posts', 'ideas', 'settings', 'photos'];
  const cache = Object.fromEntries(COLLS.map((c) => [c, new Map()]));
  const listeners = new Set();
  const emit = (coll) => listeners.forEach((fn) => { try { fn(coll); } catch (e) { console.error(e); } });
  let db = null, assets = null, synced = new Set();
  let state = 'local'; // local | connecting | syncing | synced | error
  let detail = '';

  function setState(s, d = '') {
    state = s; detail = d;
    const el = A.$('#sync-status');
    if (!el) return;
    el.hidden = false;
    el.className = 'sync ' + s;
    el.textContent = { local: 'Saved in this browser', connecting: 'Connecting…', syncing: 'Syncing…', synced: 'Synced to your account', error: 'Sync paused' }[s];
    el.title = d || { local: 'Designs live in this browser. Open CHT Canvas inside Claude to sync across devices.', synced: 'Designs, photos and the planner open on any device where you are signed in to Claude.' }[s] || '';
  }

  // Always later than the version being replaced, even when another device's clock runs fast.
  const stamp = (...prev) => Math.max(Date.now(), ...prev.map((t) => (Number(t) || 0) + 1));
  // Deletes are remembered until the cloud has them, so a lost connection cannot bring something back.
  const tombs = new Map();
  const tombSet = (path, updatedAt) => { const t = { id: path, updatedAt }; tombs.set(path, t); PS.db.put('items', { id: 'tomb:' + path, coll: 'tomb', data: t }).catch(console.warn); };
  const tombClear = (path) => { if (tombs.delete(path)) PS.db.del('items', 'tomb:' + path).catch(console.warn); };

  const ready = (async () => {
    try { for (const r of (await PS.db.all('items')) || []) if (r.coll === 'tomb') tombs.set(r.data.id, r.data); else if (cache[r.coll]) cache[r.coll].set(r.data.id, r.data); } catch (e) { console.warn(e); }
  })();

  const local = {
    put: (coll, o) => { cache[coll].set(o.id, o); return PS.db.put('items', { id: coll + ':' + o.id, coll, data: o }).catch(console.warn); },
    del: (coll, id) => { cache[coll].delete(id); return PS.db.del('items', coll + ':' + id).catch(console.warn); },
  };

  /* ---- one-at-a-time write queue to the cloud ---- */
  const queue = new Map(), failed = new Set();
  const PERMANENT = /^(too_large|quota_exceeded|invalid_argument)$/;
  let tries = 0;
  let running = false;
  function push(path, body) { if (!db) return; queue.set(path, body); drain(); }
  async function drain() {
    if (running) return;
    running = true;
    if (queue.size) setState('syncing');
    while (queue.size && db) {
      const [path, body] = queue.entries().next().value;
      queue.delete(path);
      try {
        const v = typeof body === 'function' ? await body() : body;
        if (v) await db.doc(path).set(JSON.parse(JSON.stringify(v)));
        tries = 0; failed.delete(path);
        if (v && v.deleted && tombs.has(path) && tombs.get(path).updatedAt <= v.updatedAt) tombClear(path);
      } catch (e) {
        const code = e && e.code;
        console.warn('sync', path, code, e && e.message);
        if (code === 'revoked' || code === 'not_granted' || code === 'capability_disabled') { db = null; setState('local'); break; }
        if (PERMANENT.test(code || '')) { failed.add(path); setState('error', code === 'quota_exceeded' ? 'Cloud storage is full. New work stays in this browser.' : 'Some changes are saved only in this browser.'); continue; }
        // Anything else is treated as a bad connection: keep the change and try again, more slowly each time.
        if (!queue.has(path)) queue.set(path, body);
        setState('error', 'The cloud copy is catching up. Your work is saved in this browser.');
        await new Promise((r) => { wake = r; setTimeout(r, Math.min(60000, 2000 * 2 ** Math.min(tries++, 5))); });
      }
    }
    running = false;
    if (db && !queue.size) { if (failed.size) setState('error', 'Some changes are saved only in this browser.'); else if (synced.size === COLLS.length + 1) setState('synced'); }
  }
  let wake = () => {};
  addEventListener('online', () => { tries = 0; wake(); });

  /* ---- photos ---- */
  const okId = (id) => /^[\w-]{6,80}$/.test(String(id || ''));
  async function dataUrlToBlob(u) {
    const [head, b64] = u.split(',');
    const bin = atob(b64), out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return new Blob([out], { type: (head.match(/data:([^;]+)/) || [])[1] || 'image/jpeg' });
  }
  async function pushPhoto(id) {
    const u = PS.uploads.get(id);
    if (!u || !db || !assets) return;
    const meta = cache.photos.get(id) || {};
    if (meta.asset || !u.src.startsWith('data:')) return;
    try {
      const a = await assets.upload(await dataUrlToBlob(u.src));
      const rec = { ...meta, id, asset: a.id, name: u.name, w: u.w, h: u.h, created: u.created, updatedAt: Date.now() };
      await local.put('photos', rec);
      push('photos/' + id, rec);
    } catch (e) { console.warn('photo upload', e && e.code, e && e.message); }
  }
  const usedUploads = (d) => {
    const out = new Set();
    for (const pg of d.pages || []) {
      if (pg.background && String(pg.background.image || '').startsWith('upload:')) out.add(pg.background.image.slice(7));
      for (const e of pg.elements) if (String(e.src || '').startsWith('upload:')) out.add(e.src.slice(7));
    }
    return [...out];
  };

  /* ---- designs live in their own local store; the cloud copy carries a small thumbnail ---- */
  const dirty = new Map();
  function designChanged(d, thumb) {
    tombClear('designs/' + d.id);
    if (!db) return;
    clearTimeout(dirty.get(d.id));
    dirty.set(d.id, setTimeout(() => { dirty.delete(d.id); pushDesign(d.id); }, 4000));
    void thumb;
  }
  function pushDesign(id) {
    push('designs/' + id, async () => {
      const d = await PS.db.get('designs', id);
      if (!d) return null;
      for (const u of usedUploads(d)) await pushPhoto(u);
      if (JSON.stringify(d).length > 240000) delete d.thumb;
      if (JSON.stringify(d).length > 250000) { A.toast('This design is too large to sync. It stays in this browser.'); return null; }
      return d;
    });
  }
  function designDeleted(id, prev) { const updatedAt = stamp(prev); clearTimeout(dirty.get(id)); held.delete(id); tombSet('designs/' + id, updatedAt); push('designs/' + id, { id, deleted: true, updatedAt }); }
  // A newer copy that arrived while the design was open here waits until the editor closes.
  const held = new Map();
  async function editorClosed(id) {
    const c = held.get(id); if (!c) return; held.delete(id);
    const mine = await PS.db.get('designs', id);
    if (mine && mine.updatedAt >= c.updatedAt) return; // edited here afterwards: this copy wins, the other is in Version history
    if (mine) await keepVersion(mine, true);
    await PS.db.put('designs', c); emit('designs');
  }

  async function mergeDesigns(docs, first) {
    let changed = false;
    const seen = new Set();
    for (const s of docs) {
      const r = s.data();
      if (!r || !r.id) continue;
      seen.add(r.id);
      const tomb = tombs.get('designs/' + r.id);
      if (tomb) { if (tomb.updatedAt >= (r.updatedAt || 0)) { if (first && !r.deleted) push('designs/' + r.id, { id: r.id, deleted: true, updatedAt: tomb.updatedAt }); else if (r.deleted) tombClear('designs/' + r.id); continue; } tombClear('designs/' + r.id); }
      const mine = await PS.db.get('designs', r.id);
      if (r.deleted) { if (mine && mine.updatedAt <= r.updatedAt) { await keepVersion(mine, true); await PS.db.del('designs', r.id); changed = true; } continue; }
      if (!Array.isArray(r.pages) && !r.story) continue;
      if (mine && mine.updatedAt >= r.updatedAt) { if (first && mine.updatedAt > r.updatedAt) pushDesign(r.id); continue; }
      const c = PS.clone(r);
      // Claude can drop off a finished story as plain content; it is laid out here.
      if (c.story && !Array.isArray(c.pages)) {
        const f = PS.formatById(c.story.format) || PS.formatById('ig_portrait');
        await PS.loadFonts();
        const made = PS.story.toDesign(c.story.slides || [], { look: c.story.look, w: f.w, h: f.h, name: c.name });
        Object.assign(made, { id: c.id, post: c.post, updatedAt: c.updatedAt || Date.now(), fromClaude: true });
        made.thumb = await PS.thumbnail(PS.pageDesign(made, 0), 440);
        await PS.db.put('designs', made);
        pushDesign(c.id);
      } else if (A.S.design && A.S.design.id === c.id) {
        PS.normalizeDesign(c); held.set(c.id, c); await keepVersion(c, true);
        A.toast('This design also changed on another device. That copy is in Version history.', 6000); continue;
      } else { if (mine) await keepVersion(mine, dirty.has(c.id) || queue.has('designs/' + c.id)); await PS.db.put('designs', c); }
      changed = true;
    }
    if (first) for (const d of (await PS.db.all('designs')) || []) if (!seen.has(d.id)) pushDesign(d.id);
    if (changed && !A.$('#home').hidden && !A.$('#home-main').hidden) A.renderMyDesigns();
    if (changed) emit('designs');
  }

  async function mergeColl(coll, docs, first) {
    let changed = false;
    const seen = new Set();
    for (const s of docs) {
      const r = s.data();
      if (!r || !r.id) continue;
      seen.add(r.id);
      const path = coll + '/' + r.id, tomb = tombs.get(path);
      if (tomb) { if (tomb.updatedAt >= (r.updatedAt || 0)) { if (first && !r.deleted) push(path, { id: r.id, deleted: true, updatedAt: tomb.updatedAt }); else if (r.deleted) tombClear(path); continue; } tombClear(path); }
      const mine = cache[coll].get(r.id);
      if (r.deleted) { if (mine && (mine.updatedAt || 0) <= r.updatedAt) { await local.del(coll, r.id); changed = true; } continue; }
      if (mine && (mine.updatedAt || 0) >= (r.updatedAt || 0)) { if (first && (mine.updatedAt || 0) > (r.updatedAt || 0)) push(coll + '/' + r.id, mine); continue; }
      await local.put(coll, PS.clone(r));
      changed = true;
      if (coll === 'photos' && okId(r.asset) && !PS.uploads.has(r.id) && !(await PS.db.get('uploads', r.id))) {
        const u = { id: r.id, src: '/_blob/' + r.asset, w: r.w, h: r.h, name: r.name || 'Photo', created: r.created || Date.now() };
        PS.uploads.set(r.id, u);
        PS.db.put('uploads', u).catch(() => {});
      }
    }
    if (first) for (const [id, o] of cache[coll]) if (!seen.has(id)) push(coll + '/' + id, o);
    if (first && coll === 'photos' && assets) (async () => { for (const u of (await PS.db.all('uploads')) || []) if (!cache.photos.has(u.id)) { if (!PS.uploads.has(u.id)) PS.uploads.set(u.id, u); await pushPhoto(u.id); } })().catch(console.warn);
    if (changed) emit(coll);
  }

  async function connect() {
    if (!(window.claude && window.claude.use)) { setState('local'); return; }
    setState('connecting');
    const [d, a] = await Promise.all([window.claude.use('db').catch(() => null), window.claude.use('assets').catch(() => null)]);
    if (!d) { setState('local'); return; }
    await ready;
    db = d; assets = a;
    const chain = {};
    for (const coll of [...COLLS, 'designs']) {
      chain[coll] = Promise.resolve();
      db.collection(coll).onSnapshot((snap) => {
        if (snap.metadata.hasPendingWrites) return;
        const docs = snap.docs, live = !snap.metadata.fromCache;
        chain[coll] = chain[coll].then(async () => {
          const first = live && !synced.has(coll);
          if (first) synced.add(coll);
          await (coll === 'designs' ? mergeDesigns(docs, first) : mergeColl(coll, docs, first));
          if (synced.size === COLLS.length + 1 && !queue.size && !running && !failed.size) setState('synced');
        }).catch((e) => console.warn('merge', coll, e));
      }, (e) => { console.warn('listen', coll, e && e.code); setState('error', 'Changes are saved in this browser.'); });
    }
    setTimeout(() => { if (synced.size === 0 && state === 'connecting') setState('error', 'The cloud copy cannot be reached yet. Your work is saved in this browser.'); }, 12000);
  }

  // New photos go to the shared library as soon as they are added.
  const saveUpload = PS.saveUpload;
  PS.saveUpload = async (file) => { const r = await saveUpload(file); if (r) pushPhoto(r.id); return r; };

  PS.store = {
    ready,
    list: (coll) => [...cache[coll].values()],
    get: (coll, id) => cache[coll].get(id),
    async put(coll, o) {
      const id = o.id || PS.uid(), prev = cache[coll].get(id) || {}, tomb = tombs.get(coll + '/' + id) || {};
      const rec = { ...o, id, updatedAt: stamp(prev.updatedAt, tomb.updatedAt) };
      tombClear(coll + '/' + id);
      await local.put(coll, rec);
      push(coll + '/' + rec.id, rec);
      emit(coll);
      return rec;
    },
    // Change only the given fields on the newest copy. Captions are merged one platform at a time.
    patch(coll, id, fields) {
      const cur = cache[coll].get(id); if (!cur) return Promise.resolve(null);
      return PS.store.put(coll, { ...cur, ...fields, ...(fields.captions ? { captions: { ...(cur.captions || {}), ...fields.captions } } : {}) });
    },
    async del(coll, id) { const updatedAt = stamp((cache[coll].get(id) || {}).updatedAt); tombSet(coll + '/' + id, updatedAt); await local.del(coll, id); push(coll + '/' + id, { id, deleted: true, updatedAt }); emit(coll); },
    setting: (id, dflt) => { const s = cache.settings.get(id); return s ? s.value : dflt; },
    setSetting(id, value) { return PS.store.put('settings', { id, value }); },
    on: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    designChanged, designDeleted, pushPhoto, stamp, editorClosed, keepVersion: (d) => keepVersion(d, true),
    get state() { return state; },
  };

  /* ---- version history: a snapshot when a design is opened and every few minutes of work ---- */
  const lastVersion = new Map();
  async function keepVersion(d, force) {
    const now = Date.now();
    if (!force && now - (lastVersion.get(d.id) || 0) < 5 * 60e3) return;
    lastVersion.set(d.id, now);
    const all = ((await PS.db.all('versions')) || []).filter((v) => v.designId === d.id).sort((a, b) => b.ts - a.ts);
    const pages = PS.clone(d.pages);
    if (all[0] && JSON.stringify(all[0].pages) === JSON.stringify(pages)) return;
    await PS.db.put('versions', { id: d.id + ':' + now, designId: d.id, ts: now, name: d.name, width: d.width, height: d.height, pages });
    for (const v of all.slice(14)) await PS.db.del('versions', v.id);
  }
  A.HOOKS.saved.push((d, thumb) => { designChanged(d, thumb); keepVersion(d).catch(console.warn); });
  A.HOOKS.open.push((d) => keepVersion(d, true).catch(console.warn));
  A.HOOKS.more.push((item) => item('clock', 'Version history', async () => {
    await keepVersion(A.S.design, true);
    const list = ((await PS.db.all('versions')) || []).filter((v) => v.designId === A.S.design.id).sort((a, b) => b.ts - a.ts);
    const box = A.h('div', { class: 'ver-grid' });
    for (const v of list) {
      const img = A.h('img', { alt: '' });
      PS.thumbnail(PS.pageDesign(v, 0), 200).then((u) => (img.src = u));
      box.append(A.h('button', { class: 'ver', onclick: () => {
        const D = A.S.design;
        D.width = v.width; D.height = v.height; D.pages = PS.clone(v.pages);
        A.S.page = 0; A.S.sel = [];
        A.applyZoom(); A.renderAll(); A.renderPageStrip(); A.commit(); A.renderPanel();
        A.$('.modal-back').dispatchEvent(new PointerEvent('pointerdown'));
        A.toast('Restored. Undo brings the newer version back.');
      } }, img, A.h('b', {}, new Date(v.ts).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })), A.h('small', {}, v.pages.length + (v.pages.length === 1 ? ' slide' : ' slides'))));
    }
    A.modal({ title: 'Version history', body: box, wide: true, actions: [{ label: 'Close', value: null }] });
  }));

  connect();
})();
