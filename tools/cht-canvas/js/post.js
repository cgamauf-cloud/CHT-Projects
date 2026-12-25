/* CHT Canvas: the publishing side of a design. Look switcher, captions, checks, previews and the post package. */
(function () {
  'use strict';
  const PS = window.PS, A = PS.app, { S, h, icon, toast } = A;

  /* ---------------- The planner entry that belongs to a design ---------------- */
  const postOf = (d) => PS.store.list('posts').find((p) => p.designId === d.id) || [d.post && PS.store.get('posts', d.post)].find((p) => p && (!p.designId || p.designId === d.id)) || null;
  async function ensurePost(d) {
    const p = postOf(d);
    if (p) return p;
    const R = d.recipe && PS.recipeById(d.recipe);
    const n = await PS.store.put('posts', { status: 'draft', title: d.name, designId: d.id, pillar: (R && R.pillar) || 'showcase', audience: 'homeowners', platforms: ['instagram', 'facebook'], captions: {}, alt: [], date: '', time: '' });
    d.post = n.id;
    A.scheduleSave();
    return n;
  }
  const copyText = async (t, msg = 'Copied') => {
    try { await navigator.clipboard.writeText(t); toast(msg); return true; } catch (e) {
      const ta = h('textarea', { style: 'position:fixed;opacity:0' }); ta.value = t; document.body.append(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (x) { /* not available */ }
      ta.remove(); toast(ok ? msg : 'Copying is blocked here. Select the text and copy it.'); return ok;
    }
  };

  /* ---------------- Cover options ---------------- */
  // Four first slides to choose from, drawn on the real cover, each opening the story a different way.
  const covers = new Map();
  function coverIdeas(d) {
    const out = h('div', { class: 'cover-grid' }), b = h('button', { class: 'btn', html: icon('sparkle', 16) + 'Try other covers' });
    const base = PS.story.extract(d)[0].sl, look = PS.story.lookOf(d);
    const photos = [...new Set(d.pages.flatMap((pg) => pg.elements).filter((e) => e.type === 'image' && e.src && /^photo/.test(e.role || '')).map((e) => e.src))];
    const page = (c) => PS.story.render(d.pages.map((_, i) => (i ? { kind: 'photo' } : { ...base, kicker: c.kicker || undefined, headline: c.headline, ...(c.photo && c.photo !== (base.photo || {}).src ? { photo: { src: c.photo } } : {}) })), { look, w: d.width, h: d.height })[0];
    const draw = (l) => {
      out.innerHTML = '';
      for (const c of l) {
        const pg = page(c), img = h('img', { alt: c.headline }); PS.thumbnail({ width: d.width, height: d.height, background: pg.background, elements: PS.prepareElements(pg.elements) }, 260).then((u) => (img.src = u));
        out.append(h('button', { title: c.why || c.headline, onclick: () => {
          const extra = PS.story.extract(d)[0].extras; A.stopEditing();
          d.pages[0] = { id: d.pages[0].id, slide: pg.slide, background: pg.background, elements: [...PS.prepareElements(pg.elements), ...extra] }; S.page = 0; S.sel = [];
          A.renderAll(); A.commit(); A.renderPageStrip(); toast('Cover changed. Undo brings the old one back.');
        } }, img, h('small', {}, c.why || '')));
      }
    };
    b.addEventListener('click', async () => {
      if (!(await PS.ai.sampler())) { toast('This works when the page is open inside Claude.', 5000); return; }
      b.disabled = true; b.textContent = 'Thinking of openings…';
      try {
        const lim = await PS.ai.limits(), imgs = lim.images ? (await Promise.all(photos.slice(0, Math.min(6, lim.images.maxCount)).map((x) => PS.ai.photoBlob(x, 700)))) : [], use = imgs.map((x, i) => (x ? photos[i] : null)).filter(Boolean);
        const j = await PS.ai.askJson(`Write four different covers for this carousel. The cover decides whether anyone swipes.\n${PS.ai.designText(d)}\n\nOpen each a different way: a feeling, a question, a surprising truth, and a scene. Every one must be true to the slides. Headline 3 to 9 words, sentence case. Kicker 1 to 3 words.${use.length > 1 ? ` The ${use.length} photos in the post are attached in order. Choose the best one for each cover by number and use at least two different photos.` : ''}\nReply with only a JSON array of 4 objects: {"kicker": "", "headline": "", "photo": 1, "why": "the approach in 1 to 3 words"}`, use.length > 1 ? { images: imgs.filter(Boolean) } : {});
        const l = (Array.isArray(j) ? j : []).filter((x) => x && x.headline).slice(0, 4).map((x) => ({ kicker: PS.copy.clean(String(x.kicker || '')).slice(0, 40), headline: PS.copy.clean(String(x.headline)).slice(0, 110), photo: use[Number(x.photo) - 1] || null, why: PS.copy.clean(String(x.why || '')).slice(0, 30) }));
        if (!l.length) throw new Error('No covers came back. Try again.'); covers.set(d.id, l); draw(l);
      } catch (e) { toast(PS.ai.why(e), 5000); }
      b.disabled = false; b.innerHTML = icon('sparkle', 16) + 'Try other covers';
    });
    if (covers.has(d.id)) draw(covers.get(d.id));
    return h('div', {}, h('h4', {}, 'Cover'), h('p', { class: 'hint' }, 'Most people only see the first slide. Compare a few before you post.'), b, out);
  }

  /* ---------------- Look panel ---------------- */
  A.PANELS.look = (p) => {
    const d = S.design, cur = PS.story.lookOf(d);
    p.append(h('h3', {}, 'Look'), h('p', { class: 'hint' }, cur ? 'Switch the whole post in one click. Words, photos and your own additions stay.' : 'This design was not built from a CHT look. Pick one and its words and photos are laid out again. Undo brings it back.'));
    const apply = async (o, msg) => {
      A.stopEditing();
      const pages = PS.story.relayout(d, o);
      if (o.w) { d.width = o.w; d.height = o.h; S.fit = true; }
      d.pages = pages; S.page = Math.min(S.page, pages.length - 1); S.sel = [];
      A.applyZoom(); A.renderAll(); A.renderPageStrip(); A.commit(); A.renderPanel(); toast(msg);
    };
    for (const L of Object.values(PS.LOOKS)) {
      const img = h('img', { alt: '' });
      const pg = PS.story.relayout({ ...d, pages: [d.pages[S.page]] }, { look: L.id })[0];
      PS.thumbnail({ width: d.width, height: d.height, background: pg.background, elements: pg.elements }, 220).then((u) => (img.src = u));
      p.append(h('button', { class: 'look-card' + (cur === L.id ? ' on' : ''), 'aria-pressed': String(cur === L.id), onclick: () => apply({ look: L.id }, `${L.name} look applied`) }, img, h('span', {}, h('b', {}, L.name), h('small', {}, L.note))));
    }
    if (cur) {
      if (d.pages[0].slide && d.pages[0].slide.kind === 'cover') p.append(coverIdeas(d));
      p.append(h('h4', {}, 'Refit to another size'), h('p', { class: 'hint' }, 'Lays the slides out again for the new shape instead of stretching them.'));
      const row = h('div', { class: 'chips' });
      for (const id of ['ig_portrait', 'ig_post', 'story', 'fb_post', 'li_post', 'pin', 'gbp']) { const f = PS.formatById(id); row.append(h('button', { class: 'chip' + (f.w === d.width && f.h === d.height ? ' on' : ''), onclick: () => apply({ w: f.w, h: f.h }, `Refitted to ${f.name}`) }, f.name)); }
      p.append(row);
      p.append(h('h4', {}, 'Add a slide'));
      const add = h('div', { class: 'chips' });
      const kinds = { photo: 'Full photo', split: 'Photo and words', pair: 'Two photos', statement: 'Statement', quote: 'Quote', list: 'List', plan: 'Plan with callouts', close: 'Closing slide' };
      const demo = { photo: { headline: 'One line about this photo.' }, split: { kicker: 'The detail', headline: 'Say what it changes', body: 'One sentence about how the room feels now.' }, pair: { labels: ['Before', 'After'], headline: 'One line about both' }, statement: { headline: 'One idea worth a whole slide.' }, quote: { kicker: 'In their words', headline: 'Add a real client quote here.', body: 'Client name, town' }, list: { kicker: 'Good to know', headline: 'Three things', items: ['First point.', 'Second point.', 'Third point.'] }, plan: { kicker: 'The plan', headline: 'What goes where', body: '1. First  2. Second  3. Third' }, close: { headline: 'Thinking about your own space?', body: 'Send us a message.' } };
      for (const [k, label] of Object.entries(kinds)) add.append(h('button', { class: 'chip', onclick: () => {
        const at = S.page + 1, n = d.pages.length + 1;
        const slides = Array.from({ length: n }, () => ({ kind: 'statement', headline: '' })); slides[at] = { kind: k, ...demo[k] };
        const pg = PS.story.render(slides, { look: cur, w: d.width, h: d.height })[at];
        d.pages.splice(at, 0, { id: PS.uid(), slide: pg.slide, background: pg.background, elements: PS.prepareElements(pg.elements) });
        PS.story.renumber(d); S.page = at; S.sel = [];
        A.renderAll(); A.commit(); A.renderPageStrip();
      } }, label));
      p.append(add);
    }
  };

  /* ---------------- Post panel ---------------- */
  let tab = 'instagram';
  A.PANELS.write = (p) => {
    const d = S.design;
    let post = postOf(d) || { captions: {}, platforms: ['instagram', 'facebook'], alt: [], status: '', date: '', time: '' };
    const save = async (patch) => { const base = await ensurePost(d); post = await PS.store.patch('posts', base.id, patch); return post; };
    p.append(h('h3', {}, 'Post'));

    // plan
    const date = h('input', { type: 'date', class: 'w-input', value: post.date || '', 'aria-label': 'Date' });
    const time = h('input', { type: 'time', class: 'w-input', value: post.time || '', 'aria-label': 'Time' });
    const status = h('select', { class: 'w-input', 'aria-label': 'Status' }, PS.STATUSES.filter((x) => x.id !== 'idea').map((x) => h('option', { value: x.id, selected: x.id === (post.status || 'draft') }, x.name)));
    date.addEventListener('change', () => save({ date: date.value, ...(date.value && !time.value ? { time: '11:00' } : {}) }).then((x) => { time.value = x.time || ''; toast(date.value ? 'On the calendar' : 'Removed from the calendar'); }));
    time.addEventListener('change', () => save({ time: time.value }));
    status.addEventListener('change', () => save({ status: status.value }));
    p.append(h('div', { class: 'plan-row' }, date, time, status));

    // captions
    const tabs = h('div', { class: 'tabs', role: 'tablist' });
    const area = h('div', {});
    const drawTabs = () => { tabs.innerHTML = ''; for (const P of PS.PLATFORMS) tabs.append(h('button', { role: 'tab', 'aria-selected': String(P.id === tab), class: P.id === tab ? 'on' : '', onclick: () => { tab = P.id; drawTabs(); drawArea(); } }, P.name, post.captions && post.captions[P.id] ? h('i', { class: 'has' }) : null)); };
    const drawArea = () => {
      area.innerHTML = '';
      const P = PS.platform(tab);
      const ta = h('textarea', { class: 'w-input cap', rows: 11, 'aria-label': P.name + ' caption', placeholder: `Write the ${P.name} caption here, or let Claude draft it from the slides.` });
      ta.value = (post.captions && post.captions[tab]) || '';
      ta.addEventListener('keydown', (ev) => ev.stopPropagation());
      const meta = h('div', { class: 'cap-meta' }), notes = h('div', { class: 'cap-notes' });
      const check = () => {
        const n = [...ta.value].length, t = PS.copy.tagsOf(ta.value).length;
        meta.textContent = `${n} of ${P.limit} characters · ${PS.copy.wordsOf(ta.value)} words · ${t} hashtags`;
        meta.classList.toggle('over', n > P.limit);
        notes.innerHTML = '';
        for (const i of PS.copy.lint(ta.value, P.id)) notes.append(h('div', { class: 'note ' + i.level }, h('span', {}, i.msg), i.fix ? h('button', { class: 'linkbtn', onclick: () => { ta.value = PS.copy.clean(ta.value); change(); } }, 'Fix') : null));
      };
      let t = null;
      const change = () => { check(); clearTimeout(t); const v = ta.value, id = P.id; t = setTimeout(() => save({ captions: { [id]: v } }).then(drawTabs), 500); };
      ta.addEventListener('input', change);
      check();
      const insert = (x) => { const a = ta.selectionStart ?? ta.value.length; ta.value = ta.value.slice(0, a) + x + ta.value.slice(ta.selectionEnd ?? a); change(); };
      const write = h('button', { class: 'btn primary', html: icon('sparkle', 16) + (ta.value ? 'Rewrite' : 'Write it') });
      const ask = h('input', { class: 'w-input', placeholder: 'Anything to add or change? (optional)', 'aria-label': 'Direction for the writer' });
      ask.addEventListener('keydown', (ev) => ev.stopPropagation());
      write.addEventListener('click', async () => {
        const before = ta.value;
        write.disabled = true; write.textContent = 'Writing…';
        try {
          const others = PS.PLATFORMS.filter((x) => x.id !== P.id && post.captions && post.captions[x.id]).map((x) => post.captions[x.id])[0];
          const r = await PS.ai.ask(`Write one caption.\nRule for this platform: ${P.rule}\n\nWhat the slides say:\n${PS.ai.designText(d) || '(photos only)'}\n${post.brief ? `\nBackground from the team: ${post.brief}` : ''}${others ? `\n\nThe same post on another platform, for facts only. Write this one fresh:\n${others}` : ''}${before ? `\n\nCurrent draft:\n${before}` : ''}${ask.value.trim() ? `\n\nThe team asks: ${ask.value.trim()}` : ''}\n\nReply with the caption only.`, { onText: ({ text }) => { ta.value = PS.copy.clean(text); ta.scrollTop = 1e6; } });
          ta.value = r.text; await save({ captions: { [P.id]: r.text } }); drawTabs(); drawArea();
        } catch (e) { ta.value = before; toast(e.code === 'offline' ? 'Writing with Claude works when this page is open inside Claude.' : PS.ai.why(e), 6000); write.disabled = false; write.innerHTML = icon('sparkle', 16) + 'Write it'; }
      });
      area.append(ask, h('div', { class: 'cap-tools' }, write,
        h('button', { class: 'btn', onclick: () => ta.value && copyText(ta.value, `${P.name} caption copied`) }, 'Copy'),
        h('button', { class: 'btn', onclick: (ev) => A.openPopover(ev.currentTarget, snippetMenu(insert, P.id)) }, 'Insert')), ta, meta, notes);
    };
    drawTabs(); drawArea();
    p.append(h('h4', {}, 'Captions'), tabs, area);

    // alt text
    const altBox = h('div', { class: 'alt-box' });
    const drawAlt = () => { altBox.innerHTML = ''; d.pages.forEach((pg, i) => { if (!pg.elements.some((e) => e.type === 'image' && e.src && !/^brand:(primary|white)$/.test(e.src))) return; const inp = h('textarea', { class: 'w-input', rows: 2, 'aria-label': `Alt text for slide ${i + 1}`, placeholder: `Slide ${i + 1}: what is in the photo` }); inp.value = (post.alt || [])[i] || ''; inp.addEventListener('keydown', (ev) => ev.stopPropagation()); inp.addEventListener('change', () => { const a = [...(post.alt || [])]; a[i] = inp.value; save({ alt: Array.from(a, (x) => x || '') }); }); altBox.append(h('label', {}, `Slide ${i + 1}`, inp)); }); };
    const altBtn = h('button', { class: 'btn block', html: icon('sparkle', 16) + 'Describe the photos for me' });
    altBtn.addEventListener('click', async () => {
      const lim = await PS.ai.limits();
      if (!lim.images) { toast('Photo descriptions work when this page is open inside Claude.', 5000); return; }
      altBtn.disabled = true; altBtn.textContent = 'Looking at the slides…';
      try {
        const idx = d.pages.map((_, i) => i).slice(0, lim.images.maxCount), blobs = [];
        for (const i of idx) { const c = await PS.renderToCanvas(PS.pageDesign(d, i), 700 / d.width, { opaque: true }); blobs.push(await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.8))); }
        const a = await PS.ai.askJson(`These ${idx.length} images are the slides of one post, in order. Write alt text for each slide: what a blind reader needs to know about the photo, plain and factual, under 25 words, no "image of". Reply with only a JSON array of ${idx.length} strings.`, { images: blobs });
        await save({ alt: (Array.isArray(a) ? a : []).map((x) => PS.copy.clean(String(x || '')).slice(0, 300)) }); drawAlt();
      } catch (e) { toast(PS.ai.why(e), 5000); }
      altBtn.disabled = false; altBtn.innerHTML = icon('sparkle', 16) + 'Describe the photos for me';
    });
    drawAlt();
    p.append(h('details', { class: 'fold' }, h('summary', {}, 'Alt text for each slide'), altBtn, altBox));

    p.append(h('div', { class: 'post-actions' },
      h('button', { class: 'btn block', html: icon('phone', 17) + 'Preview on the platforms', onclick: () => preview(d, post) }),
      h('button', { class: 'btn primary block', html: icon('download', 17) + 'Download post package', onclick: () => packageDialog(d, post) })));
  };

  /* ---------------- Snippets: hashtags, calls to action, links ---------------- */
  const DEFAULT_TAGS = [
    { name: 'Core', text: '#ChicagolandHomeTheatre #WhereDesignMeetsDesire' },
    { name: 'Home theater', text: '#HomeTheater #MediaRoom #PrivateCinema #HomeCinema #LuxuryHomes' },
    { name: 'Smart home', text: '#SmartHome #HomeAutomation #LuxuryHomes #InteriorDesign #ModernLiving' },
    { name: 'Lighting and shades', text: '#LightingDesign #MotorizedShades #InteriorDesign #LuxuryInteriors' },
    { name: 'Outdoor', text: '#OutdoorLiving #OutdoorEntertainment #BackyardDesign #PatioDesign' },
    { name: 'Builders', text: '#CustomHomeBuilder #HomeBuilding #AVIntegration #Architecture #NewConstruction' },
    { name: 'Local', text: '#ChicagoHomes #ChicagoDesign #NorthShore #ChicagoSuburbs' },
  ];
  const DEFAULT_CTAS = ['Send us a message to start planning yours.', 'Save this for your next project.', 'Come and experience it in our Chicago showroom.', 'Tag someone who is building right now.', 'Have plans on your desk? Send them over and we will mark them up with you.'];
  const tagSets = () => PS.store.setting('hashtags', DEFAULT_TAGS), ctas = () => PS.store.setting('ctas', DEFAULT_CTAS);
  function snippetMenu(insert, platform) {
    const box = h('div', { class: 'snips' });
    const it = (label, sub, fn) => h('button', { onclick: () => { A.closePopover(); fn(); } }, h('b', {}, label), h('small', {}, sub));
    box.append(h('h5', {}, 'Hashtag sets'), ...tagSets().map((t) => it(t.name, t.text, () => insert(t.text))), h('h5', {}, 'Calls to action'), ...ctas().map((t) => it(t, '', () => insert(t))),
      ...((tags) => (tags.length ? [h('h5', {}, 'Tag someone'), ...tags.map(([r, t]) => it(r.name, t, () => insert(' ' + t)))] : []))(PS.desk ? PS.desk.book().map((r) => [r, PS.desk.tagFor(r, platform)]).filter((x) => x[1]) : []),
      h('h5', {}, 'Links'), it('Tracked link', 'Shows which post brought the visit', () => linkDialog(insert)));
    return box;
  }
  function utm(url, { source, medium = 'social', campaign, content }) {
    let u; try { u = new URL(/^https?:/i.test(url) ? url : 'https://' + url); } catch (e) { return ''; }
    const slug = (x) => String(x || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    for (const [k, v] of Object.entries({ utm_source: source, utm_medium: medium, utm_campaign: campaign, utm_content: content })) if (slug(v)) u.searchParams.set(k, slug(v));
    return u.toString();
  }
  async function linkDialog(done) {
    const r = await A.modal({ title: 'Tracked link', body: 'Adds tags that show up in Google Analytics and HubSpot, so you can see which post brought someone to the website.', fields: [{ name: 'url', label: 'Page address', value: PS.store.setting('site', '') }, { name: 'source', label: 'Platform', value: tab }, { name: 'campaign', label: 'Campaign', value: S.design ? S.design.name : '' }], actions: [{ label: 'Cancel', value: null }, { label: 'Create link', value: 'ok', primary: true }] });
    if (!r) return;
    const u = utm(r.url, r);
    if (!u) { toast('That does not look like a web address.'); return; }
    PS.store.setSetting('site', r.url);
    done(u);
  }

  /* ---------------- Check panel ---------------- */
  const lum = (hex) => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return null; const n = parseInt(m[1], 16); const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(n >> 16) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255); };
  const OK_FONTS = new Set(['Montserrat', 'Open Sans', 'Cormorant Garamond']);
  async function audit(d) {
    const out = [], add = (page, level, msg, id, fix) => out.push({ page, level, msg, id, fix });
    const portrait = d.height > d.width && d.height / d.width < 1.4, story = d.height / d.width > 1.6;
    for (let i = 0; i < d.pages.length; i++) {
      const pg = d.pages[i], els = pg.elements.filter((e) => !e.hidden), texts = els.filter((e) => e.type === 'text' && e.text.trim());
      const words = texts.filter((e) => !/^(num|n\d|dotn\d)$/.test(e.role || '')).reduce((a, e) => a + e.text.split(/\s+/).filter(Boolean).length, 0);
      if (words > 40) add(i, 'fix', `${words} words. People stop reading past 25.`); else if (words > 28) add(i, 'warn', `${words} words. Aim for 25 or fewer.`);
      for (const e of els) if (e.type === 'image' && !e.src && e.w * e.h > 20000) add(i, 'fix', 'An empty photo frame.', e.id);
      let canvas = null;
      for (const e of texts) {
        const short = `“${e.text.replace(/\s+/g, ' ').slice(0, 34)}${e.text.length > 34 ? '…' : ''}”`;
        if (e.x < -2 || e.y < -2 || e.x + e.w > d.width + 2 || e.y + e.h > d.height + 2) add(i, 'fix', `${short} runs off the slide.`, e.id);
        else if (story && (e.y < d.height * 0.13 || e.y + e.h > d.height * 0.82)) add(i, 'warn', `${short} sits under the Story buttons.`, e.id);
        else if (i === 0 && portrait && !['num'].includes(e.role) && (e.y < (d.height - d.width) / 2 - 4 || e.y + e.h > d.height - (d.height - d.width) / 2 + 4)) add(i, 'note', `${short} may be cut on the profile grid.`, e.id);
        if (!OK_FONTS.has(e.fontFamily)) add(i, 'warn', `${short} uses ${e.fontFamily}, which is not a CHT font.`, e.id, { label: 'Use Montserrat', run: () => { e.fontFamily = 'Montserrat'; PS.fitText(e); } });
        if (/^(num|kicker|tag|label|dotn|n\d)/.test(e.role || '') === false && e.fontSize < d.width * 0.02) add(i, 'warn', `${short} is too small to read on a phone.`, e.id);
        for (const l of PS.copy.lint(e.text)) if (!/hashtag|Starts with/.test(l.msg)) add(i, l.level, `${short} ${l.msg.charAt(0).toLowerCase() + l.msg.slice(1)}`, e.id, l.fix ? { label: 'Fix', run: () => { e.text = PS.copy.clean(e.text); PS.fitText(e); } } : null);
        if (/^(Add (a|the|your)\b|Say what it does|Lorem|One idea worth|One line about|Your headline|Client name)/i.test(e.text.trim())) add(i, 'fix', `${short} is still starter text.`, e.id);
        // contrast against what is really behind the text
        const L1 = lum(e.color);
        if (L1 != null && !e.shadow && (e.opacity ?? 1) > 0.4) {
          canvas ??= await PS.renderToCanvas({ ...PS.pageDesign(d, i), elements: els.filter((x) => x.type !== 'text') }, 200 / d.width, { opaque: true });
          const k = 200 / d.width, x = Math.max(0, e.x * k | 0), y = Math.max(0, e.y * k | 0), w = Math.min(200 - x, Math.max(1, e.w * k | 0)), hh = Math.min(canvas.height - y, Math.max(1, e.h * k | 0));
          if (w > 0 && hh > 0) {
            let px; try { px = canvas.getContext('2d').getImageData(x, y, w, hh).data; } catch (err) { px = null; }
            if (px) {
              const vals = []; for (let j = 0; j < px.length; j += 16) { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; vals.push(0.2126 * f(px[j]) + 0.7152 * f(px[j + 1]) + 0.0722 * f(px[j + 2])); }
              vals.sort((a, b) => a - b); const L2 = L1 > 0.5 ? vals[vals.length * 0.9 | 0] : vals[vals.length * 0.1 | 0];
              const c = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05), need = e.fontSize > d.width * 0.035 ? 2.6 : 3.4;
              if (c < need && e.role !== 'num') add(i, c < need * 0.7 ? 'fix' : 'warn', `${short} is hard to read against what is behind it.`, e.id, { label: 'Add shadow', run: () => { e.shadow = true; } });
            }
          }
        }
      }
      const sizes = new Set(texts.filter((e) => !/^(num|kicker|label\d|n\d|dotn\d|item\d)$/.test(e.role || '')).map((e) => Math.round(e.fontSize / 4)));
      if (sizes.size > 3) add(i, 'note', `${sizes.size} text sizes on one slide. Two is calmer.`);
    }
    if (d.pages.length > 1) {
      const last = d.pages[d.pages.length - 1];
      if (!last.elements.some((e) => String(e.src || '').startsWith('brand:') || String(e.src || '').startsWith('logo'))) add(d.pages.length - 1, 'note', 'No logo on the last slide.');
    }
    if (d.pages.length > 20) add(19, 'fix', 'Instagram allows 20 slides at most.');
    return out;
  }
  A.PANELS.check = (p) => {
    const d = S.design;
    p.append(h('h3', {}, 'Check'), h('p', { class: 'hint' }, 'Looks for the things that are easy to miss before posting.'));
    const box = h('div', { class: 'checks' }, h('p', { class: 'hint' }, 'Checking…'));
    p.append(box);
    (async () => {
      const list = await audit(d), post = postOf(d);
      if (S.panel !== 'check') return;
      box.innerHTML = '';
      const caps = [];
      if (post) for (const id of post.platforms || []) { const t = (post.captions || {})[id]; if (!t) caps.push({ level: 'warn', msg: `No ${PS.platform(id).name} caption yet.`, go: id }); else for (const l of PS.copy.lint(t, id)) if (l.level !== 'note') caps.push({ level: l.level, msg: `${PS.platform(id).name}: ${l.msg}`, go: id }); } else caps.push({ level: 'warn', msg: 'No captions yet.', go: 'instagram' });
      const all = [...list, ...caps], fixes = all.filter((x) => x.level === 'fix').length, warns = all.filter((x) => x.level === 'warn').length;
      box.append(h('div', { class: 'score ' + (fixes ? 'bad' : warns ? 'mid' : 'good') }, h('b', {}, fixes ? `${fixes} to fix` : warns ? 'Nearly there' : 'Ready to post'), h('span', {}, fixes || warns ? `${warns} worth a look` : 'Nothing stands out.')));
      const auto = list.filter((x) => x.fix);
      if (auto.length) box.append(h('button', { class: 'btn block', onclick: () => { auto.forEach((x) => x.fix.run()); A.renderAll(); A.commit(); A.renderPageStrip(); A.renderPanel(); } }, `Fix ${auto.length} automatically`));
      const row = (x, label, fn) => h('div', { class: 'note ' + x.level }, h('button', { class: 'note-go', onclick: fn }, h('small', {}, label), x.msg), x.fix ? h('button', { class: 'linkbtn', onclick: () => { x.fix.run(); A.renderAll(); A.commit(); A.renderPageStrip(); A.renderPanel(); } }, x.fix.label) : null);
      const order = { fix: 0, warn: 1, note: 2 };
      list.sort((a, b) => order[a.level] - order[b.level] || a.page - b.page);
      for (const x of list) box.append(row(x, `Slide ${x.page + 1}`, () => { A.gotoPage(x.page); if (x.id) { S.sel = [x.id]; A.renderSelectionUI(); } }));
      if (caps.length) box.append(h('h4', {}, 'Captions'), ...caps.map((x) => row(x, 'Post panel', () => { tab = x.go; S.panel = 'write'; A.renderRail(); A.renderPanel(); })));
      box.append(h('button', { class: 'btn block', style: 'margin-top:14px', onclick: () => A.renderPanel() }, 'Check again'));
    })();
  };

  /* ---------------- Platform previews ---------------- */
  const slideImages = async (d, w = 420) => { const out = []; for (let i = 0; i < d.pages.length; i++) out.push(await PS.thumbnail(PS.pageDesign(d, i), w)); return out; };
  async function preview(d, post) {
    A.stopEditing();
    const imgs = await slideImages(d, 600);
    const caps = (post && post.captions) || {}, ratio = d.width / d.height;
    const views = h('div', { class: 'pv-tabs tabs' }), stage = h('div', { class: 'pv-stage' });
    const avatar = () => h('span', { class: 'pv-av' }, h('img', { src: PS.resolveSrc('brand:white'), alt: '' }));
    const carousel = (cls = '') => {
      const track = h('div', { class: 'pv-track' }, imgs.map((s, i) => h('img', { src: s, alt: `Slide ${i + 1}` })));
      const dots = h('div', { class: 'pv-dots' }, imgs.length > 1 ? imgs.map((_, i) => h('i', { class: i ? '' : 'on' })) : null);
      const count = imgs.length > 1 ? h('span', { class: 'pv-count' }, `1/${imgs.length}`) : null;
      const step = (n) => track.scrollBy({ left: n * track.clientWidth, behavior: 'smooth' });
      track.addEventListener('scroll', () => { const i = Math.round(track.scrollLeft / track.clientWidth); [...dots.children].forEach((x, j) => x.classList.toggle('on', i === j)); if (count) count.textContent = `${i + 1}/${imgs.length}`; });
      return [h('div', { class: 'pv-media ' + cls, style: `aspect-ratio:${Math.max(0.75, Math.min(1.91, ratio))}` }, track, count, imgs.length > 1 ? h('button', { class: 'pv-nav l', 'aria-label': 'Previous slide', onclick: () => step(-1) }, '‹') : null, imgs.length > 1 ? h('button', { class: 'pv-nav r', 'aria-label': 'Next slide', onclick: () => step(1) }, '›') : null), dots];
    };
    const folded = (t, n) => { const box = h('span', {}); if (!t) { box.append(h('em', {}, 'No caption yet.')); return box; } const flat = t.length > n || t.indexOf('\n') > 0 ? (t.split('\n')[0].slice(0, n)) : t; if (flat === t) box.textContent = t; else { box.append(flat + '… ', h('button', { class: 'pv-more', onclick: () => (box.textContent = t) }, 'more')); } return box; };
    const V = {
      Feed: () => h('div', { class: 'phone' }, h('div', { class: 'pv-head' }, avatar(), h('b', {}, 'chicagolandhometheatre'), h('span', { class: 'grow' }), '•••'), ...carousel(), h('div', { class: 'pv-acts' }, '♡  💬︎  ➤'), h('div', { class: 'pv-cap' }, h('b', {}, 'chicagolandhometheatre '), folded(caps.instagram, 125))),
      'Profile grid': () => { const g = h('div', { class: 'pv-grid' }, h('span', { class: 'cell now' }, h('img', { src: imgs[0], alt: 'This post' }))); (async () => { const others = ((await PS.db.all('designs')) || []).filter((x) => x.id !== d.id && x.thumb).sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 8); for (const o of others) g.append(h('span', { class: 'cell' }, h('img', { src: o.thumb, alt: o.name }))); for (let i = others.length; i < 8; i++) g.append(h('span', { class: 'cell' })); })(); return h('div', { class: 'phone' }, h('div', { class: 'pv-head' }, avatar(), h('b', {}, 'chicagolandhometheatre')), g); },
      Story: () => h('div', { class: 'phone story' }, h('div', { class: 'st-bar' }, imgs.map(() => h('i', {}))), h('div', { class: 'st-head' }, avatar(), h('b', {}, 'chicagolandhometheatre')), h('img', { class: 'st-img', src: imgs[Math.min(S.page, imgs.length - 1)], alt: '' }), h('div', { class: 'st-foot' }, 'Send message')),
      Facebook: () => h('div', { class: 'phone wide' }, h('div', { class: 'pv-head' }, avatar(), h('span', {}, h('b', {}, 'Chicagoland Home + Theatre'), h('small', {}, 'Just now')), h('span', { class: 'grow' }), '•••'), h('div', { class: 'pv-cap top' }, folded(caps.facebook, 250)), ...carousel('pm-fb'), h('div', { class: 'pv-bar' }, 'Like', ' ', 'Comment', ' ', 'Share')),
      LinkedIn: () => h('div', { class: 'phone wide' }, h('div', { class: 'pv-head' }, avatar(), h('span', {}, h('b', {}, 'Chicagoland Home + Theatre'), h('small', {}, 'Luxury AV and smart home integration')), h('span', { class: 'grow' }), '•••'), h('div', { class: 'pv-cap top' }, folded(caps.linkedin, 210)), ...carousel('pm-li'), h('div', { class: 'pv-bar' }, 'Like', ' ', 'Comment', ' ', 'Repost', ' ', 'Send')),
    };
    let cur = ratio < 0.65 ? 'Story' : 'Feed';
    const draw = () => { views.innerHTML = ''; for (const k of Object.keys(V)) views.append(h('button', { class: k === cur ? 'on' : '', onclick: () => { cur = k; draw(); } }, k)); stage.innerHTML = ''; stage.append(V[cur]()); };
    draw();
    A.modal({ title: 'Preview', body: h('div', {}, views, stage), wide: true, actions: [{ label: 'Close', value: null }] });
  }

  /* ---------------- Post package ---------------- */
  const bytes = async (b) => new Uint8Array(await b.arrayBuffer());
  const text = (t) => new TextEncoder().encode(t);
  async function renderFiles(d, folder, type = 'jpg') {
    const out = [];
    for (let i = 0; i < d.pages.length; i++) { const c = await PS.renderToCanvas(PS.pageDesign(d, i), 1, { opaque: type === 'jpg' }); out.push({ name: `${folder}${String(i + 1).padStart(2, '0')}.${type}`, data: await bytes(await new Promise((r) => c.toBlob(r, type === 'jpg' ? 'image/jpeg' : 'image/png', 0.93))) }); }
    return out;
  }
  const captionFile = (d, post) => {
    const L = [d.name, ''];
    if (post && post.date) L.push(`Planned: ${post.date} ${post.time || ''}`.trim(), '');
    for (const P of PS.PLATFORMS) { const t = post && post.captions && post.captions[P.id]; if (t) L.push('==== ' + P.name.toUpperCase() + ' ====', '', t, ''); }
    const alt = ((post && post.alt) || []).map((a, i) => (a ? `Slide ${i + 1}: ${a}` : '')).filter(Boolean);
    if (alt.length) L.push('==== ALT TEXT ====', '', ...alt, '');
    return L.join('\r\n');
  };
  function variant(d, f) {
    if (f.w === d.width && f.h === d.height) return d;
    const c = PS.normalizeDesign(PS.clone({ ...d, thumb: undefined }));
    if (PS.story.lookOf(c)) { c.pages = PS.story.relayout(c, { w: f.w, h: f.h }); c.width = f.w; c.height = f.h; } else PS.resizeDesign(c, f.w, f.h);
    return c;
  }
  async function buildPackage(d, post, ids, onStep = () => {}) {
    const files = [], root = A.safeName(d.name) + '/';
    for (const id of ids) {
      const f = id === 'current' ? { w: d.width, h: d.height, name: (PS.formatOf(d.width, d.height) || { name: 'Original' }).name } : PS.formatById(id);
      onStep(f.name);
      files.push(...await renderFiles(variant(d, f), `${root}${A.safeName(f.name)}/`));
    }
    files.push({ name: root + 'captions.txt', data: text(captionFile(d, post)) });
    return files;
  }
  async function packageDialog(d, post) {
    A.stopEditing();
    const pick = new Set(['current']);
    const opts = [['current', (PS.formatOf(d.width, d.height) || { name: 'This size' }).name], ...['ig_portrait', 'ig_post', 'story', 'fb_post', 'li_post', 'pin', 'gbp'].map((i) => PS.formatById(i)).filter((f) => f.w !== d.width || f.h !== d.height).map((f) => [f.id, f.name])];
    const body = h('div', {}, h('p', {}, 'One folder with every slide, ready to upload, plus a text file with captions and alt text. Pick more sizes to have the post refitted for them.'), PS.create.chipRow(opts, (i) => pick.has(i), (i) => (pick.has(i) ? pick.delete(i) : pick.add(i))));
    const ok = await A.modal({ title: 'Post package', body, actions: [{ label: 'Cancel', value: null }, { label: 'Download', value: true, primary: true }] });
    if (!ok || !pick.size) return;
    toast('Preparing your files…', 60000);
    try {
      const zip = PS.makeZip(await buildPackage(d, post, [...pick], (n) => toast(`Preparing ${n}…`, 60000)));
      if (await A.downloadBlob(zip, A.safeName(d.name) + '-package.zip')) toast('Package saved'); else toast('Not saved', 1200);
    } catch (e) { console.error(e); toast('Could not build the package: ' + e.message); }
  }

  A.HOOKS.more.push((item) => item('phone', 'Preview on the platforms', () => preview(S.design, postOf(S.design))));
  A.HOOKS.more.push((item) => item('layers', 'Download post package', () => packageDialog(S.design, postOf(S.design))));
  A.HOOKS.more.push((item) => item('search', 'Find and replace text', async () => {
    const d = S.design;
    const r = await A.modal({ title: 'Find and replace', body: 'Changes the words on every slide.', fields: [{ name: 'a', label: 'Find' }, { name: 'b', label: 'Replace with' }], actions: [{ label: 'Cancel', value: null }, { label: 'Replace all', value: 'ok', primary: true }] });
    if (!r || !r.a) return;
    let n = 0;
    for (const pg of d.pages) for (const e of pg.elements) if (e.type === 'text' && e.text.includes(r.a)) { n += e.text.split(r.a).length - 1; e.text = e.text.split(r.a).join(r.b); PS.fitText(e); }
    A.renderAll(); if (n) { A.commit(); A.renderPageStrip(); }
    toast(n ? `Replaced ${n}` : 'Not found');
  }));

  PS.STATUSES = [{ id: 'idea', name: 'Idea' }, { id: 'draft', name: 'Draft' }, { id: 'review', name: 'In review' }, { id: 'approved', name: 'Approved' }, { id: 'scheduled', name: 'Scheduled' }, { id: 'posted', name: 'Posted' }];
  PS.post = { postOf, ensurePost, copyText, audit, preview, packageDialog, buildPackage, captionFile, tagSets, ctas, DEFAULT_TAGS, DEFAULT_CTAS, utm, variant, renderFiles, slideImages, bytes, text };
})();
