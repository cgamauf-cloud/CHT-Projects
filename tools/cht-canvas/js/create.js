/* CHT Canvas: the Create box on the home screen. Photos and a sentence in, a finished post out. */
(function () {
  'use strict';
  const PS = window.PS, A = PS.app, { h, icon, toast } = A;

  /* ---------------- Shared photo picker ---------------- */
  function photoPicker({ max = 12, onChange = () => {}, label = 'Add photos' } = {}) {
    let picked = [];
    const row = h('div', { class: 'pp-row' });
    const input = h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true });
    const add = async (files) => {
      const imgs = [...files].filter((f) => f.type.startsWith('image/'));
      if (!imgs.length) return;
      row.classList.add('busy');
      for (const f of imgs.slice(0, max - picked.length)) { try { const r = await PS.saveUpload(f); if (r) picked.push('upload:' + r.id); } catch (e) { toast('Could not read ' + f.name); } draw(); }
      row.classList.remove('busy');
      onChange(picked);
    };
    input.addEventListener('change', () => { add(input.files); input.value = ''; });
    function draw() {
      row.innerHTML = '';
      picked.forEach((src, i) => {
        const t = h('div', { class: 'pp-item', draggable: 'true', title: i ? 'Click to make this the cover' : 'Cover photo' }, h('img', { src: PS.resolveSrc(src), alt: 'Photo ' + (i + 1) }), i === 0 ? h('span', { class: 'pp-cover' }, 'Cover') : null,
          h('button', { class: 'pp-x', 'aria-label': 'Remove photo ' + (i + 1), onclick: (ev) => { ev.stopPropagation(); picked.splice(i, 1); draw(); onChange(picked); } }, '✕'));
        t.addEventListener('click', () => { picked.unshift(...picked.splice(i, 1)); draw(); onChange(picked); });
        t.addEventListener('dragstart', (ev) => ev.dataTransfer.setData('text/x-pp', String(i)));
        t.addEventListener('dragover', (ev) => ev.preventDefault());
        t.addEventListener('drop', (ev) => { const f = ev.dataTransfer.getData('text/x-pp'); if (f === '') return; ev.preventDefault(); ev.stopPropagation(); const [m] = picked.splice(+f, 1); picked.splice(i, 0, m); draw(); onChange(picked); });
        row.append(t);
      });
      if (picked.length < max) row.append(h('button', { class: 'pp-add', type: 'button', html: icon('upload', 20) + `<span>${picked.length ? 'Add more' : label}</span>`, onclick: () => input.click() }));
      if (PS.uploads.size) row.append(h('button', { class: 'pp-add alt', type: 'button', html: icon('image', 20) + '<span>From library</span>', onclick: library }));
    }
    async function library() {
      const chosen = new Set(picked);
      const grid = h('div', { class: 'lib-grid' });
      const ups = [...PS.uploads.values()].sort((a, b) => (b.created || 0) - (a.created || 0));
      for (const u of ups) {
        const src = 'upload:' + u.id;
        const b = h('button', { class: 'lib-item' + (chosen.has(src) ? ' on' : ''), title: u.name }, h('img', { src: u.src, alt: u.name, loading: 'lazy' }));
        b.addEventListener('click', () => { if (chosen.has(src)) chosen.delete(src); else if (chosen.size < max) chosen.add(src); b.classList.toggle('on', chosen.has(src)); });
        grid.append(b);
      }
      const ok = await A.modal({ title: 'Choose from your photos', body: grid, wide: true, actions: [{ label: 'Cancel', value: null }, { label: 'Use these', value: true, primary: true }] });
      if (ok) { picked = [...chosen]; draw(); onChange(picked); }
    }
    const el = h('div', { class: 'pp' }, row, input);
    el.addEventListener('dragover', (ev) => { ev.preventDefault(); el.classList.add('over'); });
    el.addEventListener('dragleave', () => el.classList.remove('over'));
    el.addEventListener('drop', (ev) => { ev.preventDefault(); el.classList.remove('over'); if (ev.dataTransfer.files.length) add(ev.dataTransfer.files); });
    draw();
    return { el, get: () => [...picked], set: (v) => { picked = [...v]; draw(); }, add };
  }

  /* ---------------- Building a post ---------------- */
  // Recipe copy with photos slotted in. Without enough photos the empty frames stay ready to fill.
  function fromRecipe(id, photos) {
    const slides = PS.clone(PS.recipeById(id).slides);
    return PS.ai.fillPhotos(slides, photos);
  }

  /** Save a design plus its planner entry, and open it. */
  async function savePost(r, { format = 'ig_portrait', audience, platforms, brief, open = true, post = {} } = {}) {
    const f = PS.formatById(format) || PS.formatById('ig_portrait');
    await PS.loadFonts();
    const d = PS.story.toDesign(r.slides, { look: r.look, w: f.w, h: f.h, name: r.name });
    const R = r.recipe && PS.recipeById(r.recipe);
    const p = await PS.store.put('posts', { status: 'draft', title: r.name, pillar: (R && R.pillar) || 'showcase', recipe: r.recipe || '', audience, platforms: platforms || ['instagram', 'facebook'], captions: r.captions || {}, alt: r.alt || [], brief, date: '', time: '', ...post, designId: d.id });
    d.post = p.id;
    d.thumb = await PS.thumbnail(PS.pageDesign(d, 0), 440);
    if (open) await A.createAndOpen(d); else await PS.db.put('designs', d);
    PS.store.designChanged(d);
    return { design: d, post: p };
  }

  const AUD = [['homeowners', 'Homeowners'], ['builders', 'Builders'], ['designers', 'Designers and architects'], ['business', 'Restaurants and business']];
  const chipRow = (items, isOn, toggle) => {
    const row = h('div', { class: 'chips' });
    const draw = () => { row.innerHTML = ''; for (const [id, label] of items) row.append(h('button', { type: 'button', class: 'chip' + (isOn(id) ? ' on' : ''), 'aria-pressed': String(isOn(id)), onclick: () => { toggle(id); draw(); } }, label)); };
    draw();
    return row;
  };

  let box = null;
  function createBox() {
    const st = { recipe: '', look: '', audience: 'homeowners', platforms: new Set(['instagram', 'facebook', 'linkedin']), format: 'ig_portrait' };
    const brief = h('textarea', { rows: 3, id: 'create-brief', placeholder: 'Describe it in a sentence or two. For example: Finished lower level theater in Hinsdale. Dark walls, star ceiling, two rows of seats. The kids asked for it.' });
    const photos = photoPicker({ max: 12, label: 'Drop photos here' });
    const recipe = h('select', { 'aria-label': 'Story type' }, h('option', { value: '' }, 'Pick the best story for me'), PS.RECIPES.map((r) => h('option', { value: r.id }, r.name)));
    recipe.addEventListener('change', () => { st.recipe = recipe.value; const R = PS.recipeById(st.recipe); if (R) { if (!st.look) drawLook(R.look); st.audience = R.audience in PS.ai.AUDIENCE ? R.audience : st.audience; aud.replaceWith(aud = mkAud()); if (R.format) { size.value = R.format; st.format = R.format; } note.textContent = R.about; } else note.textContent = ''; });
    const size = h('select', { 'aria-label': 'Size' }, PS.FORMATS.filter((f) => !f.dpi).map((f) => h('option', { value: f.id, selected: f.id === 'ig_portrait' }, f.name)));
    size.addEventListener('change', () => (st.format = size.value));
    const looks = h('div', { class: 'look-row' });
    const drawLook = (hint) => {
      looks.innerHTML = '';
      const all = [{ id: '', name: 'Match the story', note: 'Chosen from the story and photos' }, ...Object.values(PS.LOOKS)];
      for (const L of all) looks.append(h('button', { type: 'button', class: 'look-chip' + (st.look === L.id ? ' on' : '') + (!st.look && hint === L.id ? ' sug' : ''), title: L.note, 'aria-pressed': String(st.look === L.id), onclick: () => { st.look = L.id; drawLook(); } },
        L.id ? h('span', { class: 'sw', style: `background:${L.bg};color:${L.ink};font-family:'${L.head.fontFamily}';font-weight:${L.head.fontWeight}` }, 'Aa') : h('span', { class: 'sw auto' }), L.name));
    };
    drawLook();
    const mkAud = () => chipRow(AUD, (id) => st.audience === id, (id) => (st.audience = id));
    let aud = mkAud();
    const plats = chipRow(PS.SOCIAL.map((p) => [p.id, p.name]), (id) => st.platforms.has(id), (id) => (st.platforms.has(id) ? st.platforms.delete(id) : st.platforms.add(id)));
    const note = h('p', { class: 'hint', style: 'margin:0' });
    const go = h('button', { class: 'btn primary big', html: icon('sparkle', 18) + 'Write and build it' });
    const plain = h('button', { class: 'btn big', html: icon('template', 18) + 'Build with starter copy' });
    const status = h('div', { class: 'create-status', role: 'status' });
    const stop = h('button', { class: 'linkbtn', hidden: true }, 'Stop');
    let ctl = null;
    stop.addEventListener('click', () => ctl && ctl.abort());
    const opts = () => ({ format: st.format, audience: st.audience, platforms: [...st.platforms], brief: brief.value.trim() });

    go.addEventListener('click', async () => {
      if (!brief.value.trim() && !photos.get().length && !st.recipe) { brief.focus(); toast('Add a sentence, some photos or a story type first.'); return; }
      if (!(await PS.ai.sampler())) { toast('Writing with Claude works when this page is open inside Claude. Use starter copy here.', 6000); return; }
      go.disabled = plain.disabled = true; stop.hidden = false;
      ctl = new AbortController();
      const t0 = Date.now();
      status.textContent = 'Claude is planning your post…';
      const tick = setInterval(() => { status.textContent = `${chars ? 'Writing slides and captions' : photos.get().length ? 'Claude is looking at your photos' : 'Claude is planning your post'}… ${Math.round((Date.now() - t0) / 1000)}s`; }, 1000);
      let chars = 0;
      try {
        const r = await PS.ai.writeStory({ brief: brief.value.trim(), recipe: st.recipe || undefined, look: st.look || undefined, audience: st.audience, photos: photos.get(), platforms: [...st.platforms] }, { signal: ctl.signal, onText: ({ text }) => (chars = text.length) });
        status.textContent = '';
        await savePost(r, opts());
        reset();
        toast('Your post is ready. Captions are in the Post panel.', 5000);
        A.S.panel = 'write'; A.S.panelOpen = true; A.renderRail(); A.renderPanel();
      } catch (e) {
        console.warn(e);
        status.textContent = PS.ai.why(e);
      }
      clearInterval(tick);
      go.disabled = plain.disabled = false; stop.hidden = true;
    });
    plain.addEventListener('click', async () => {
      const id = st.recipe || (photos.get().length === 1 ? 'single' : 'reveal'), R = PS.recipeById(id);
      await savePost({ name: R.name, look: st.look || R.look, recipe: id, slides: fromRecipe(id, photos.get()) }, opts());
      reset();
    });
    const reset = () => { brief.value = ''; photos.set([]); status.textContent = ''; };
    const f = (label, ...kids) => h('div', { class: 'c-field' }, h('span', { class: 'c-label' }, label), ...kids);
    const more = h('details', { class: 'c-more' }, h('summary', {}, 'Story, look, audience and captions'),
      h('div', { class: 'c-grid' }, f('Story', recipe, note), f('Size', size)), f('Look', looks), f('Who it is for', aud), f('Write captions for', plats));
    return h('div', { class: 'create' }, h('label', { class: 'sr', for: 'create-brief' }, 'What is this post about?'), brief, photos.el, more, h('div', { class: 'create-go' }, go, plain, status, stop));
  }
  A.HOOKS.home.push(() => { if (!box) { box = createBox(); A.$('#create-box').append(box); } });

  PS.create = { photoPicker, savePost, fromRecipe, chipRow };
})();
