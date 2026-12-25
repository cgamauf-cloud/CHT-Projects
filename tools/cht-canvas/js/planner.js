/* CHT Canvas: the planner. Calendar, ideas, profile grid, content mix, results and exports. */
(function () {
  'use strict';
  const PS = window.PS, A = PS.app, { h, icon, toast } = A, ST = PS.store;
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const pillar = (id) => PS.PILLARS.find((p) => p.id === id) || PS.PILLARS[0];
  const statusName = (id) => (PS.STATUSES.find((s) => s.id === id) || { name: 'Draft' }).name;
  const niceTime = (t) => { if (!t) return ''; const [hh, m] = t.split(':').map(Number); return `${hh % 12 || 12}${m ? ':' + pad(m) : ''}${hh < 12 ? 'am' : 'pm'}`; };
  const live = () => ST.list('posts').filter((p) => p.status !== 'idea');
  const byDate = (a, b) => (a.date + a.time).localeCompare(b.date + b.time);
  // Weekday slots. Starting points only: the Results tab shows what works for this audience.
  const DEFAULT_SLOTS = [{ day: 2, time: '11:00' }, { day: 4, time: '11:00' }, { day: 6, time: '10:00' }];
  const slots = () => ST.setting('slots', DEFAULT_SLOTS);
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  /* ---------------- Idea bank ---------------- */
  const SEASON = { winter: 'Winter', spring: 'Spring', summer: 'Summer', fall: 'Fall' };
  const seasonOf = (d) => ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'fall', 'fall', 'fall', 'winter'][d.getMonth()];
  const IDEAS = [
    ['showcase', 'reveal', '', 'The finished room, one evening', 'Open on the finished space at dusk. Tell what the family does there now.', 'homeowners'],
    ['showcase', 'beforeafter', '', 'Same room, before and after', 'Pair the bare room with the finished one from the same corner.', 'homeowners'],
    ['showcase', 'tour', '', 'A walk through one home', 'One slide per room, from morning to movie night.', 'homeowners'],
    ['showcase', 'room', '', 'Room of the month', 'A repeating series people start to look for.', 'homeowners'],
    ['craft', 'detail', '', 'There are speakers in this photo', 'Show the room first. Reveal what is hidden on the third slide.', 'designers'],
    ['craft', 'detail', '', 'A keypad matched to the wall', 'Close up on finish and engraving. Say why it was chosen.', 'designers'],
    ['craft', 'process', '', 'The rack nobody sees', 'Clean wiring, labeled and lit. Pride in the hidden work.', 'homeowners'],
    ['process', 'process', '', 'Day one on site', 'Open walls, a long list and a plan.', 'homeowners'],
    ['process', 'storyset', '', 'Guess what this room becomes', 'Three Story frames with a poll.', 'homeowners'],
    ['process', 'process', '', 'Tuning a theater by ear', 'What happens after the install is done and before the keys are handed over.', 'homeowners'],
    ['education', 'howitworks', '', 'What Good Night does', 'One button, told step by step.', 'homeowners'],
    ['education', 'tips', '', 'Four things to decide early', 'The questions every homeowner asks too late.', 'homeowners'],
    ['education', 'howitworks', '', 'Media room or theater', 'Two ways to live with a big screen, and who each one suits.', 'homeowners'],
    ['education', 'tips', '', 'Light that follows the day', 'How a home can feel different at breakfast and at bedtime.', 'homeowners'],
    ['product', 'product', '', 'The quietest upgrade in the house', 'Shades in a real living room. The name goes in the caption.', 'homeowners'],
    ['product', 'collection', '', 'Three pieces we keep coming back to', 'A small edit for designers.', 'designers'],
    ['client', 'client', '', 'What changed once we moved in', 'A real client line with permission. Their room, their words.', 'homeowners'],
    ['trade', 'builder', '', 'Before the drywall', 'Where every wire goes and when to call.', 'builders'],
    ['trade', 'markup', '', 'Send us a floor plan', 'Offer a marked up plan for builders and architects.', 'builders'],
    ['trade', 'tips', '', 'Three things buyers ask for at the walkthrough', 'What builders hear at the end that could be planned at the start.', 'builders'],
    ['trade', 'detail', '', 'Working with a designer’s ceiling', 'How placement protected the design intent.', 'designers'],
    ['community', 'event', '', 'An evening at the showroom', 'One date, one place, one reason to come.', 'homeowners'],
    ['community', 'single', '', 'The people behind the rooms', 'A portrait of someone on the team and what they love about the work.', 'homeowners'],
    ['showcase', 'reveal', 'winter', 'The room everyone moved to', 'Cold outside, a film inside.', 'homeowners'],
    ['education', 'tips', 'winter', 'A new year list for your home', 'Small upgrades that change how evenings feel.', 'homeowners'],
    ['showcase', 'single', 'winter', 'The big game, at home', 'Everyone has a good seat.', 'homeowners'],
    ['education', 'howitworks', 'winter', 'A house that welcomes you in the dark', 'Lights that meet you at the door on short days.', 'homeowners'],
    ['showcase', 'reveal', 'spring', 'Get the patio ready before the first warm night', 'Outdoor music and light planned in March, enjoyed in May.', 'homeowners'],
    ['trade', 'builder', 'spring', 'Breaking ground this spring', 'Why the low voltage plan belongs next to the electrical plan.', 'builders'],
    ['education', 'tips', 'spring', 'Longer days, softer glare', 'Shades that handle the spring sun.', 'homeowners'],
    ['showcase', 'reveal', 'summer', 'Movie night under the stars', 'The yard as a second living room.', 'homeowners'],
    ['showcase', 'single', 'summer', 'Golden hour, with a soundtrack', 'One photo at sunset.', 'homeowners'],
    ['product', 'product', 'summer', 'Music that stays in your yard', 'Even sound across the patio, quiet at the fence.', 'homeowners'],
    ['showcase', 'reveal', 'fall', 'Theater season', 'The nights are longer. The seats are ready.', 'homeowners'],
    ['education', 'tips', 'fall', 'Ready before the guests arrive', 'Planning now for the holidays.', 'homeowners'],
    ['showcase', 'beforeafter', 'fall', 'The basement that became the favorite room', 'A fall project, done before the holidays.', 'homeowners'],
  ].map(([p, recipe, season, title, notes, audience]) => ({ pillar: p, recipe, season, title, notes, audience }));

  /* ---------------- Making a post from an idea ---------------- */
  async function build(p, { ai = true, photos = [] } = {}) {
    const R = PS.recipeById(p.recipe) || PS.recipeById('reveal');
    let r;
    if (ai && (await PS.ai.sampler())) {
      r = await PS.ai.writeStory({ brief: `${p.title}. ${p.brief || p.notes || ''}`, recipe: R.id, audience: p.audience || R.audience, photos, platforms: p.platforms && p.platforms.length ? p.platforms : ['instagram', 'facebook'] });
    } else r = { name: p.title, look: R.look, recipe: R.id, slides: PS.create.fromRecipe(R.id, photos), captions: p.captions || {}, alt: [] };
    r.name = p.title;
    return PS.create.savePost(r, { format: R.format || 'ig_portrait', audience: p.audience || R.audience, platforms: p.platforms, brief: p.brief || p.notes, open: false, post: { ...p, status: 'draft', captions: { ...(p.captions || {}), ...r.captions }, alt: r.alt } });
  }

  /* ---------------- Post editor ---------------- */
  async function editPost(p, done = () => {}) {
    p = { title: '', status: 'draft', pillar: 'showcase', platforms: ['instagram', 'facebook'], captions: {}, date: '', time: '', audience: 'homeowners', notes: '', ...p };
    const design = p.designId ? await PS.db.get('designs', p.designId) : null;
    const F = {};
    const field = (label, el) => h('label', {}, label, el);
    const sel = (opts, v) => h('select', { class: 'w-input' }, opts.map(([id, n]) => h('option', { value: id, selected: id === v }, n)));
    const plats = new Set(p.platforms);
    F.title = h('input', { class: 'w-input', value: p.title, placeholder: 'What is this post?' });
    F.date = h('input', { class: 'w-input', type: 'date', value: p.date || '' });
    F.time = h('input', { class: 'w-input', type: 'time', value: p.time || '' });
    F.status = sel(PS.STATUSES.map((s) => [s.id, s.name]), p.status);
    F.pillar = sel(PS.PILLARS.map((x) => [x.id, x.name]), p.pillar);
    F.recipe = sel([['', 'Not chosen'], ...PS.RECIPES.map((r) => [r.id, r.name])], p.recipe || '');
    F.notes = h('textarea', { class: 'w-input', rows: 3, placeholder: 'Facts, names you may use, the photo you have in mind' }); F.notes.value = p.notes || p.brief || '';
    const caps = h('div', {});
    for (const P of PS.PLATFORMS) if (p.captions[P.id]) caps.append(h('details', { class: 'fold' }, h('summary', {}, P.name + ' caption'), h('pre', { class: 'cap-pre' }, p.captions[P.id]), h('button', { class: 'btn', onclick: () => PS.post.copyText(p.captions[P.id], P.name + ' caption copied') }, 'Copy')));
    const res = {};
    const results = p.status === 'posted' ? h('div', { class: 'res-row' }, ['reach', 'likes', 'comments', 'saves', 'shares'].map((k) => field(k[0].toUpperCase() + k.slice(1), (res[k] = h('input', { class: 'w-input', type: 'number', min: 0, value: (p.results || {})[k] ?? '' }))))) : null;
    const left = h('div', { class: 'pe-side' }, design && design.thumb ? h('img', { src: design.thumb, alt: '' }) : h('div', { class: 'pe-none' }, 'No design yet'));
    const body = h('div', { class: 'pe' }, left, h('div', { class: 'pe-form m-fields' }, field('Title', F.title), h('div', { class: 'two' }, field('Date', F.date), field('Time', F.time)), h('div', { class: 'two' }, field('Status', F.status), field('Theme', F.pillar)), field('Story type', F.recipe), h('div', {}, h('span', { class: 'c-label' }, 'Platforms'), PS.create.chipRow(PS.SOCIAL.map((x) => [x.id, x.name]), (i) => plats.has(i), (i) => (plats.has(i) ? plats.delete(i) : plats.add(i)))), field('Notes', F.notes), results, caps));
    const r = await A.modal({ title: p.id ? 'Edit post' : 'New post', body, wide: true, actions: [...(p.id ? [{ label: 'Remove', value: 'del', danger: true }] : []), { label: 'Cancel', value: null }, ...(design && p.id && p.status !== 'posted' ? [{ label: 'Post it now', value: 'now' }] : []), { label: 'Save', value: 'save', enter: true }, { label: design ? 'Open design' : 'Make the design', value: 'open', primary: true }] });
    if (!r) return;
    if (r === 'del') { if (await A.confirmModal('Remove this post?', design ? 'It leaves the planner. The design stays in Your designs.' : 'It leaves the planner.', 'Remove', true)) { await ST.del('posts', p.id); done(); } return; }
    const results2 = results ? Object.fromEntries(Object.entries(res).filter(([, i]) => i.value !== '').map(([k, i]) => [k, +i.value])) : p.results;
    const form = { title: F.title.value.trim() || 'Untitled post', date: F.date.value, time: F.time.value || (F.date.value ? '11:00' : ''), status: F.status.value, pillar: F.pillar.value, recipe: F.recipe.value, notes: F.notes.value.trim(), platforms: [...plats], ...(results2 ? { results: results2 } : {}) };
    // An existing post only gets the fields that were really changed here.
    const was = { ...p, notes: p.notes || p.brief || '', recipe: p.recipe || '' }, fresh = p.id && ST.get('posts', p.id);
    const rec = fresh ? await ST.patch('posts', p.id, Object.fromEntries(Object.entries(form).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(was[k] ?? (k === 'results' ? {} : ''))))) : await ST.put('posts', { ...p, ...form });
    if (r === 'now') { await postNow(rec, done); return; }
    if (r === 'open') {
      if (design) { A.go('#design-' + design.id); return; }
      await makeNow(rec);
      return;
    }
    done();
  }
  async function makeNow(rec) {
    const picker = PS.create.photoPicker({ max: 12, label: 'Add photos' });
    const hasAi = !!(await PS.ai.sampler());
    const r = await A.modal({ title: rec.title, body: h('div', {}, h('p', {}, 'Add the photos you have. You can also fill them in later.'), picker.el), wide: true, actions: [{ label: 'Cancel', value: null }, { label: 'Starter copy', value: 'plain', primary: !hasAi }, ...(hasAi ? [{ label: 'Write it with Claude', value: 'ai', primary: true }] : [])] });
    if (!r) return;
    toast(r === 'ai' ? 'Claude is writing your post. This takes about a minute…' : 'Building…', 120000);
    try { const { design } = await build(rec, { ai: r === 'ai', photos: picker.get() }); toast('Ready', 1000); A.go('#design-' + design.id); } catch (e) { toast(PS.ai.why(e), 6000); }
  }

  /* ---------------- Post it now ---------------- */
  // A step by step sheet that works from a phone: save the slides, copy the words, open the app, mark it done.
  async function postNow(p, done = () => {}) {
    const d = p.designId && (await PS.db.get('designs', p.designId));
    if (!d) { toast('This post needs a design first.'); return; }
    PS.normalizeDesign(d);
    const LINKS = { instagram: 'https://www.instagram.com/', facebook: 'https://www.facebook.com/', linkedin: 'https://www.linkedin.com/feed/', google: 'https://business.google.com/', pinterest: 'https://www.pinterest.com/pin-creation-tool/', x: 'https://x.com/compose/post', tiktok: 'https://www.tiktok.com/upload' };
    const files = [], strip = h('div', { class: 'pn-strip' }, 'Preparing the slides…');
    const ready = (async () => { for (let i = 0; i < d.pages.length; i++) { const c = await PS.renderToCanvas(PS.pageDesign(d, i), 1, { opaque: true }); files.push(new File([await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.93))], `${A.safeName(p.title)}-${pad(i + 1)}.jpg`, { type: 'image/jpeg' })); } strip.innerHTML = ''; files.forEach((f, i) => strip.append(h('button', { title: 'Save slide ' + (i + 1), onclick: () => A.downloadBlob(f, f.name) }, h('img', { src: URL.createObjectURL(f), alt: 'Slide ' + (i + 1) })))); })();
    const share = h('button', { class: 'btn primary', hidden: true, onclick: async () => { await ready; try { await navigator.share({ files }); } catch (e) { if (e.name !== 'AbortError') toast('Sharing is blocked here. Save the slides instead.'); } } }, 'Share the slides to an app');
    ready.then(() => { try { share.hidden = !(navigator.canShare && navigator.canShare({ files })); } catch (e) { /* stays hidden */ } });
    const all = h('button', { class: 'btn', onclick: async () => { await ready; const z = PS.makeZip(await Promise.all(files.map(async (f) => ({ name: f.name, data: await PS.post.bytes(f) })))); if (await A.downloadBlob(z, A.safeName(p.title) + '.zip')) toast('Saved'); } }, 'Save all (.zip)');
    const caps = h('div', {});
    for (const id of p.platforms || []) { const P = PS.platform(id), t = (p.captions || {})[id]; caps.append(h('div', { class: 'pn-cap' }, h('b', {}, P.name), t ? h('button', { class: 'btn', onclick: () => PS.post.copyText(t, P.name + ' caption copied') }, 'Copy caption') : h('span', { class: 'hint' }, 'No caption yet'), LINKS[id] ? h('a', { class: 'btn', href: LINKS[id], target: '_blank', rel: 'noopener noreferrer' }, 'Open ' + P.name) : null)); }
    const alt = (p.alt || []).map((a, i) => (a ? `Slide ${i + 1}: ${a}` : '')).filter(Boolean).join('\n');
    const r = await A.modal({ title: 'Post it now', wide: true, body: h('div', { class: 'pn' }, h('h4', {}, '1. Get the slides'), h('p', { class: 'hint' }, 'Tap a slide to save it on its own.'), strip, h('div', { class: 'cap-tools' }, share, all), h('h4', {}, '2. Copy the words and open the app'), caps, alt ? h('button', { class: 'linkbtn', onclick: () => PS.post.copyText(alt, 'Alt text copied') }, 'Copy the alt text') : null), actions: [{ label: 'Close', value: null }, { label: 'I posted it', value: 'ok', primary: true }] });
    if (r === 'ok') { const now = new Date(); await ST.put('posts', { ...ST.get('posts', p.id), status: 'posted', date: p.date && p.date <= iso(now) ? p.date : iso(now), time: p.time || `${pad(now.getHours())}:${pad(now.getMinutes())}` }); toast('Marked as posted. Add its numbers in Results next week.', 4000); done(); }
  }

  /* ---------------- Exports ---------------- */
  const icsEsc = (t) => String(t || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
  function ics(posts) {
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CHT Canvas//Planner//EN', 'CALSCALE:GREGORIAN'];
    const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '');
    for (const p of posts) {
      const s = p.date.replace(/-/g, '') + 'T' + (p.time || '11:00').replace(':', '') + '00';
      const e = new Date(+parse(p.date) + 0); const [hh, mm] = (p.time || '11:00').split(':').map(Number); e.setHours(hh, mm + 15);
      L.push('BEGIN:VEVENT', 'UID:' + p.id + '@cht-canvas', 'DTSTAMP:' + stamp, 'DTSTART:' + s, 'DTEND:' + iso(e).replace(/-/g, '') + 'T' + pad(e.getHours()) + pad(e.getMinutes()) + '00', 'SUMMARY:' + icsEsc('Post: ' + p.title), 'DESCRIPTION:' + icsEsc([(p.platforms || []).map((i) => PS.platform(i).name).join(', '), statusName(p.status), Object.values(p.captions || {})[0] || ''].join('\n')), 'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', 'DESCRIPTION:Time to post', 'END:VALARM', 'END:VEVENT');
    }
    L.push('END:VCALENDAR');
    // Lines longer than 75 bytes are folded, as calendar apps expect.
    return L.flatMap((l) => { const out = []; let cur = '', n = 0; for (const ch of l) { const b = new TextEncoder().encode(ch).length; if (n + b > 74) { out.push(cur); cur = ' '; n = 1; } cur += ch; n += b; } out.push(cur); return out; }).join('\r\n');
  }
  const cell = (v) => { let s = String(v ?? ''); if (/^[=+@\t]/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const csv = (rows) => '\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n');
  const postRows = (posts) => [['Date', 'Time', 'Platform', 'Title', 'Caption', 'Status', 'Theme', 'Image folder'], ...posts.flatMap((p) => (p.platforms || []).map((id) => [p.date, p.time, PS.platform(id).name, p.title, (p.captions || {})[id] || '', statusName(p.status), pillar(p.pillar).name, folderOf(p)]))];
  const folderOf = (p) => `${p.date || 'undated'}-${A.safeName(p.title)}`;
  async function exportRange(posts) {
    const files = [{ name: 'schedule.csv', data: PS.post.text(csv(postRows(posts))) }, { name: 'calendar.ics', data: PS.post.text(ics(posts.filter((p) => p.date))) }];
    let i = 0;
    for (const p of posts) {
      toast(`Preparing ${++i} of ${posts.length}…`, 60000);
      const d = p.designId && (await PS.db.get('designs', p.designId));
      if (!d) { files.push({ name: folderOf(p) + '/captions.txt', data: PS.post.text(PS.post.captionFile({ name: p.title }, p)) }); continue; }
      PS.normalizeDesign(d);
      const wants = [['', { w: d.width, h: d.height }]];
      if (d.width <= d.height && (p.platforms || []).includes('google')) wants.push(['google/', PS.formatById('gbp')]);
      for (const [sub, f] of wants) files.push(...await PS.post.renderFiles(PS.post.variant(d, f), folderOf(p) + '/' + sub));
      files.push({ name: folderOf(p) + '/captions.txt', data: PS.post.text(PS.post.captionFile(d, p)) });
    }
    return PS.makeZip(files);
  }

  /* ---------------- Shot list ---------------- */
  const SHOTS = {
    cover: 'The strongest view of the finished room. Lights at evening level, lamps on, nobody in frame.',
    photo: 'A wide or a mood shot that can fill the whole screen. Leave calm space near the bottom for words.',
    split: 'One clear detail, straight on. Shoot it upright and a little wider than you need.',
    pair: 'Two photos from exactly the same spot, before and after. Mark the floor so the corner matches.',
    quote: 'A quiet shot of the room, slightly out of focus works well.', plan: 'The floor plan or drawing, flat and evenly lit, no shadows.',
  };
  function shotList(posts) {
    const L = ['PHOTO SHOT LIST', 'Shoot upright (portrait). Clean the lens. Level the horizon. Take three of each.', ''];
    for (const p of posts) {
      const R = PS.recipeById(p.recipe);
      L.push(`${p.date ? parse(p.date).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }) : 'No date'}: ${p.title}`, ...(p.notes || p.brief ? ['  ' + (p.notes || p.brief)] : []));
      const kinds = R ? R.slides.filter((s) => SHOTS[s.kind]) : [{ kind: 'cover' }, { kind: 'split' }];
      kinds.forEach((s, i) => L.push(`  [ ] ${i + 1}. ${SHOTS[s.kind]}${s.headline && R ? ` (Slide says: "${s.headline}")` : ''}`));
      L.push('');
    }
    return L.join('\r\n');
  }

  /* ---------------- Plan ahead ---------------- */
  function openSlots(from, weeks) {
    const taken = new Set(live().filter((p) => p.date).map((p) => p.date)), out = [];
    for (let i = 0; i < weeks * 7; i++) { const d = addDays(from, i), k = iso(d); for (const s of slots()) if (s.day === d.getDay() && !taken.has(k)) out.push({ date: k, time: s.time }); }
    return out;
  }
  // Fill open slots so the mix moves toward the targets, preferring this season and avoiding repeats.
  function autoPlan(weeks) {
    const sl = openSlots(addDays(new Date(), 1), weeks), posts = live();
    const count = Object.fromEntries(PS.PILLARS.map((p) => [p.id, 0]));
    for (const p of posts) if (p.date && p.date > iso(addDays(new Date(), -30))) count[p.pillar] = (count[p.pillar] || 0) + 1;
    const used = new Set(ST.list('posts').map((p) => p.title)), out = [];
    let last = '';
    for (const s of sl) {
      const total = Object.values(count).reduce((a, b) => a + b, 0) + 1;
      const season = seasonOf(parse(s.date));
      const order = PS.PILLARS.filter((p) => p.target).sort((a, b) => (b.target / 100 * total - count[b.id]) - (a.target / 100 * total - count[a.id]) || b.target - a.target);
      let pick = null;
      for (const pl of [...order.filter((p) => p.id !== last), ...order]) { const c = IDEAS.filter((i) => i.pillar === pl.id && !used.has(i.title) && (!i.season || i.season === season)); pick = c.find((i) => i.season === season) || c[0]; if (pick) break; }
      if (!pick) break;
      used.add(pick.title); count[pick.pillar]++; last = pick.pillar;
      out.push({ ...pick, ...s, status: 'draft', captions: {}, platforms: pick.audience === 'builders' || pick.audience === 'designers' ? ['linkedin', 'instagram'] : ['instagram', 'facebook'] });
    }
    return out;
  }
  async function aiPlan(weeks, focus, onStep) {
    const sl = openSlots(addDays(new Date(), 1), weeks).slice(0, 24);
    if (!sl.length) return [];
    const recent = live().slice(-30).map((p) => p.title).join('; ');
    const top = insights().best;
    const j = await PS.ai.askJson(`Plan social posts for these open dates:\n${sl.map((s, i) => `${i + 1}. ${s.date} (${DAYS[parse(s.date).getDay()]})`).join('\n')}\n
Themes and their share of the mix:\n${PS.PILLARS.filter((p) => p.target).map((p) => `- ${p.id}: ${p.name}, ${p.target}%`).join('\n')}
Story types: ${PS.RECIPES.map((r) => `${r.id} (${r.name}: ${r.about})`).join('; ')}
Seasonal angles in Chicago: winter is holiday scenes and new year upgrades, spring is outdoor and new builds, summer is patios and outdoor movies, fall is theater season and holiday prep.
Audiences: homeowners, builders, designers, business. Builder and designer posts go to linkedin and instagram. Homeowner posts go to instagram and facebook. Local posts may add google.
${focus ? `The team wants to focus on: ${focus}` : ''}
${recent ? `Already used, do not repeat: ${recent}` : ''}
${top ? `What has done best so far: ${top}` : ''}
Every idea must be something a real integrator can shoot or already has photos of. Do not invent client names or finished projects. notes says what to show and which photos to take.
Reply with only a JSON array, one object per date in order: {"n": 1, "title": "3 to 8 words", "pillar": "id", "recipe": "id", "audience": "id", "platforms": ["instagram"], "notes": "one or two sentences"}`, { onText: onStep });
    return (Array.isArray(j) ? j : []).map((x, i) => { const s = sl[(Number(x.n) || i + 1) - 1]; if (!s || !x.title) return null; return { ...s, title: PS.copy.clean(String(x.title)).slice(0, 90), pillar: PS.PILLARS.some((p) => p.id === x.pillar) ? x.pillar : 'showcase', recipe: PS.recipeById(x.recipe) ? x.recipe : 'reveal', audience: x.audience in PS.ai.AUDIENCE ? x.audience : 'homeowners', platforms: (Array.isArray(x.platforms) ? x.platforms : []).filter((i2) => PS.PLATFORMS.some((p) => p.id === i2)), notes: PS.copy.clean(String(x.notes || '')).slice(0, 400), status: 'draft', captions: {} }; }).filter(Boolean);
  }
  async function planDialog(done) {
    const hasAi = !!(await PS.ai.sampler());
    const weeks = h('select', { class: 'w-input' }, [1, 2, 4, 6].map((n) => h('option', { value: n, selected: n === 2 }, n === 1 ? '1 week' : n + ' weeks')));
    const focus = h('input', { class: 'w-input', placeholder: 'For example: outdoor season, a theater we just finished' });
    let cur = slots().map((s) => ({ ...s }));
    const sbox = h('div', { class: 'slot-box' });
    const drawS = () => { sbox.innerHTML = ''; DAYS.forEach((n, i) => { const s = cur.find((x) => x.day === i); const t = h('input', { type: 'time', class: 'w-input', value: s ? s.time : '11:00', hidden: !s, 'aria-label': n + ' time' }); t.addEventListener('change', () => (s.time = t.value)); sbox.append(h('div', { class: 'pslot' }, h('button', { class: 'chip' + (s ? ' on' : ''), 'aria-pressed': String(!!s), onclick: () => { cur = s ? cur.filter((x) => x.day !== i) : [...cur, { day: i, time: '11:00' }]; drawS(); } }, n), t)); }); };
    drawS();
    const r = await A.modal({ title: 'Plan ahead', wide: true, body: h('div', { class: 'm-fields' }, h('p', {}, 'Fills your open posting days with ideas that keep the mix balanced. You can change every one.'), h('label', {}, 'How far ahead', weeks), h('div', {}, h('span', { class: 'c-label' }, 'Posting days'), sbox), hasAi ? h('label', {}, 'Focus (optional)', focus) : null), actions: [{ label: 'Cancel', value: null }, { label: 'From the idea bank', value: 'bank', primary: !hasAi }, ...(hasAi ? [{ label: 'Plan with Claude', value: 'ai', primary: true }] : [])] });
    if (!r) return;
    await ST.setSetting('slots', cur);
    let list = [];
    try { if (r === 'ai') { toast('Claude is planning…', 120000); list = await aiPlan(+weeks.value, focus.value.trim()); } else list = autoPlan(+weeks.value); } catch (e) { toast(PS.ai.why(e), 6000); return; }
    if (!list.length) { toast('No open posting days in that range.'); return; }
    for (const p of list) await ST.put('posts', p);
    toast(`${list.length} posts added to the calendar`);
    done();
  }

  /* ---------------- Results ---------------- */
  // One post on two platforms has two rows of numbers. They are kept apart and added up.
  const total = (sources) => { const t = {}; for (const r of Object.values(sources)) for (const [k, v] of Object.entries(r)) t[k] = (t[k] || 0) + v; return t; };
  // Reads the content export from Meta Business Suite (and similar sheets) and matches rows to planned posts.
  async function importResults(text) {
    const { rows, cols } = PS.tools.parseCsv(text), low = cols.map((c) => c.toLowerCase());
    const find = (...n) => { for (const x of n) { const c = low.find((k) => k === x) || low.find((k) => k.includes(x)); if (c) return c; } return null; };
    const K = { reach: find('reach', 'views', 'impressions'), likes: find('likes', 'reactions'), comments: find('comments'), saves: find('saves', 'saved'), shares: find('shares', 'reposts') }, when = find('publish time', 'created date', 'date', 'posted'), desc = find('description', 'caption', 'post title', 'title', 'message'), id = find('post id', 'permalink', 'post link', 'link');
    if (!rows.length || (!K.likes && !K.reach)) throw new Error('No likes or reach column was found in that file.');
    const num = (v) => { const n = parseFloat(String(v || '').replace(/[, ]/g, '')); return isFinite(n) ? n : undefined; }, norm = (t) => String(t || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().slice(0, 70);
    let hit = 0, made = 0;
    for (const r of rows) {
      const res = Object.fromEntries(Object.entries(K).filter(([, c]) => c && num(r[c]) !== undefined).map(([k, c]) => [k, num(r[c])])); if (!Object.keys(res).length) continue;
      const raw = when ? String(r[when] || '').trim() : '', dayOnly = /^\d{4}-\d{2}-\d{2}$/.test(raw), dt = raw ? new Date(dayOnly ? raw + 'T12:00' : raw) : null, date = dt && !isNaN(dt) ? iso(dt) : '', d = norm(r[desc]), ext = id ? String(r[id]) : '';
      const all = live(), key = (ext || [date, d.slice(0, 30)].join(' ')).replace(/[.\/]/g, '_'), m = all.find((p) => (p.sources || {})[key] || (ext && p.ext === ext)) || (d.length > 12 && all.find((p) => Object.values(p.captions || {}).some((c) => norm(c).slice(0, 40) === d.slice(0, 40)))) || null;
      if (m) { const sources = { ...(m.sources || {}), [key]: res }; await ST.patch('posts', m.id, { status: 'posted', date: m.date && m.status === 'posted' ? m.date : date || m.date, results: total(sources), sources, ...(m.ext ? {} : { ext }) }); hit++; } else if (d || date) { const first = String(r[desc] || '').trim().split('\n')[0].slice(0, 80); await ST.put('posts', { title: first || 'Post on ' + date, date, time: dt && !isNaN(dt) && !dayOnly ? `${pad(dt.getHours())}:${pad(dt.getMinutes())}` : '', status: 'posted', pillar: guessPillar(r[desc]), platforms: ['instagram'], captions: { instagram: String(r[desc] || '') }, results: res, sources: { [key]: res }, ext, imported: true }); made++; }
    }
    return { hit, made };
  }
  const guessPillar = (t) => { const s = String(t || '').toLowerCase(); return /builder|drywall|prewire|architect|designer/.test(s) ? 'trade' : /behind|framing|wiring|install|on site/.test(s) ? 'process' : /tip|how |did you know|question|guide/.test(s) ? 'education' : /showroom|event|team|hiring|holiday/.test(s) ? 'community' : /client|review|testimonial/.test(s) ? 'client' : 'showcase'; };
  const score = (r) => (r.likes || 0) + 2 * (r.comments || 0) + 3 * (r.saves || 0) + 3 * (r.shares || 0);
  function insights() {
    // Compare like with like: engagement per 1,000 reached when most posts have reach, plain totals when they do not.
    const any = live().filter((p) => p.results && Object.keys(p.results).length), withReach = any.filter((p) => p.results.reach > 0), rate = withReach.length >= any.length / 2, done = rate ? withReach : any;
    const group = (fn) => { const g = {}; for (const p of done) { const k = fn(p); if (!k) continue; (g[k] ??= []).push(rate ? score(p.results) / p.results.reach * 1000 : score(p.results)); } return Object.entries(g).map(([k, v]) => ({ k, n: v.length, avg: v.reduce((a, b) => a + b, 0) / v.length })).sort((a, b) => b.avg - a.avg); };
    const themes = group((p) => pillar(p.pillar).name), types = group((p) => p.recipe && PS.recipeById(p.recipe) && PS.recipeById(p.recipe).name), days = group((p) => p.date && DAYS[parse(p.date).getDay()]);
    return { done, themes, types, days, best: done.length >= 4 && themes[0] ? `${themes[0].k}${types[0] ? ', told as ' + types[0].k : ''}` : '' };
  }

  /* ---------------- The view ---------------- */
  let busy = false; // Claude is changing a post under review
  let mode = innerWidth < 700 ? 'list' : 'month', month = new Date(new Date().getFullYear(), new Date().getMonth(), 1), ideaFilter = 'now', aiIdeas = [];
  A.NAV.push(['planner', 'Planner', 'calendar']);
  A.VIEWS.planner = (root) => {
    const thumbs = new Map();
    const refresh = async () => { thumbs.clear(); for (const d of (await PS.db.all('designs')) || []) thumbs.set(d.id, d.thumb); draw(); };
    const head = h('div', { class: 'pl-head' }), area = h('div', {});
    root.append(head, area);
    const again = () => refresh();
    root._refresh = again;

    const card = (p) => {
      const t = thumbs.get(p.designId);
      const c = h('button', { class: 'pc ' + p.status, draggable: 'true', style: `--pc:${pillar(p.pillar).color}`, title: `${p.title} · ${statusName(p.status)}`, onclick: () => editPost(p, again) }, t ? h('img', { src: t, alt: '' }) : null, h('span', { class: 'pc-t' }, h('b', {}, p.title), h('small', {}, [niceTime(p.time), statusName(p.status)].filter(Boolean).join(' · '))));
      c.addEventListener('dragstart', (ev) => ev.dataTransfer.setData('text/x-post', p.id));
      return c;
    };

    function drawMonth() {
      const first = addDays(month, -month.getDay()), today = iso(new Date());
      const posts = live().filter((p) => p.date), grid = h('div', { class: 'cal' });
      DAYS.forEach((n) => grid.append(h('div', { class: 'cal-dow' }, n)));
      const weeks = Math.ceil((month.getDay() + new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()) / 7);
      for (let i = 0; i < weeks * 7; i++) {
        const d = addDays(first, i), k = iso(d);
        const slot = slots().some((s) => s.day === d.getDay()) && k >= today;
        const c = h('div', { class: 'cal-day' + (d.getMonth() !== month.getMonth() ? ' out' : '') + (k === today ? ' today' : '') + (slot ? ' slot' : ''), 'data-date': k }, h('div', { class: 'cal-n' }, h('span', {}, String(d.getDate())), h('button', { class: 'cal-add', 'aria-label': 'Add a post on ' + k, onclick: () => editPost({ date: k, time: (slots().find((s) => s.day === d.getDay()) || { time: '11:00' }).time }, again) }, '+')), ...(PS.desk ? PS.desk.dayMarks(k, again) : []), ...posts.filter((p) => p.date === k).sort(byDate).map(card));
        c.addEventListener('dragover', (ev) => { ev.preventDefault(); c.classList.add('over'); });
        c.addEventListener('dragleave', () => c.classList.remove('over'));
        c.addEventListener('drop', async (ev) => { ev.preventDefault(); c.classList.remove('over'); const p = ST.get('posts', ev.dataTransfer.getData('text/x-post')); if (p) { await ST.patch('posts', p.id, { date: k, time: p.time || '11:00', status: p.status === 'idea' ? 'draft' : p.status }); again(); } });
        grid.append(c);
      }
      const undated = live().filter((p) => !p.date && p.status !== 'posted');
      area.append(h('div', { class: 'cal-bar' }, h('button', { class: 'btn', 'aria-label': 'Previous month', onclick: () => { month = new Date(month.getFullYear(), month.getMonth() - 1, 1); draw(); } }, '‹'), h('h2', {}, month.toLocaleDateString([], { month: 'long', year: 'numeric' })), h('button', { class: 'btn', 'aria-label': 'Next month', onclick: () => { month = new Date(month.getFullYear(), month.getMonth() + 1, 1); draw(); } }, '›'), h('button', { class: 'linkbtn', onclick: () => { month = new Date(new Date().getFullYear(), new Date().getMonth(), 1); draw(); } }, 'Today')), h('div', { class: 'cal-wrap' }, grid));
      if (undated.length) area.append(h('h3', { class: 'pl-sub' }, 'Not scheduled yet'), h('p', { class: 'hint' }, 'Drag one onto a day.'), h('div', { class: 'undated' }, undated.map(card)));
      area.append(mix());
    }
    function mix() {
      const a = iso(addDays(new Date(), -30)), b = iso(addDays(new Date(), 30)), inR = live().filter((p) => p.date >= a && p.date <= b), box = h('div', { class: 'mix' });
      if (!inR.length) return box;
      box.append(h('h3', { class: 'pl-sub' }, 'Mix, 30 days back and 30 ahead'));
      for (const p of PS.PILLARS) { const n = inR.filter((x) => x.pillar === p.id).length, pct = Math.round(n / inR.length * 100); if (!n && !p.target) continue; box.append(h('div', { class: 'mix-row' }, h('span', {}, p.name), h('div', { class: 'mix-bar' }, h('i', { style: `width:${pct}%;background:${p.color}` }), p.target ? h('u', { style: `left:${p.target}%` }) : null), h('small', {}, `${n} · ${pct}%${p.target ? ` of ${p.target}%` : ''}`))); }
      return box;
    }
    function drawList() {
      const today = iso(new Date()), all = live().sort((x, y) => (x.date || '9999').localeCompare(y.date || '9999') || byDate(x, y));
      if (!all.length) { area.append(empty()); return; }
      const sel = new Set();
      const bar = h('div', { class: 'bulk-bar' });
      const drawBar = () => { bar.innerHTML = ''; bar.append(h('span', {}, sel.size ? `${sel.size} selected` : 'Select posts to change several at once')); if (!sel.size) return; const st = h('select', { class: 'w-input', 'aria-label': 'Set status' }, h('option', { value: '' }, 'Set status…'), PS.STATUSES.map((s) => h('option', { value: s.id }, s.name))); st.addEventListener('change', async () => { for (const id of sel) await ST.patch('posts', id, { status: st.value }); again(); }); bar.append(st, h('button', { class: 'btn', onclick: async () => { const z = await exportRange([...sel].map((i) => ST.get('posts', i))); if (await A.downloadBlob(z, 'cht-posts.zip')) toast('Saved'); } }, 'Download these')); };
      const groups = [['Needs attention', (p) => p.date && p.date < today && p.status !== 'posted'], ['Coming up', (p) => p.date >= today && p.status !== 'posted'], ['Not scheduled', (p) => !p.date && p.status !== 'posted'], ['Posted', (p) => p.status === 'posted']];
      area.append(bar);
      for (const [n, fn] of groups) {
        const l = all.filter(fn); if (!l.length) continue; if (n === 'Posted') l.reverse();
        area.append(h('h3', { class: 'pl-sub' }, n));
        for (const p of l) {
          const ck = h('input', { type: 'checkbox', 'aria-label': 'Select ' + p.title }); ck.addEventListener('change', () => { ck.checked ? sel.add(p.id) : sel.delete(p.id); drawBar(); });
          const st = h('select', { class: 'st ' + p.status, 'aria-label': 'Status of ' + p.title }, PS.STATUSES.map((s) => h('option', { value: s.id, selected: s.id === p.status }, s.name))); st.addEventListener('change', async () => { await ST.patch('posts', p.id, { status: st.value }); again(); });
          const missing = (p.platforms || []).filter((i) => !(p.captions || {})[i]).map((i) => PS.platform(i).name);
          area.append(h('div', { class: 'li' }, ck, thumbs.get(p.designId) ? h('img', { src: thumbs.get(p.designId), alt: '' }) : h('span', { class: 'li-x', style: `background:${pillar(p.pillar).color}` }), h('button', { class: 'li-t', onclick: () => editPost(p, again) }, h('b', {}, p.title), h('small', {}, [p.date && parse(p.date).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }), niceTime(p.time), (p.platforms || []).map((i) => PS.platform(i).name).join(', ')].filter(Boolean).join(' · ')), p.status !== 'posted' && (missing.length || !p.designId) ? h('small', { class: 'miss' }, [!p.designId ? 'Needs a design' : '', missing.length ? 'No caption: ' + missing.join(', ') : ''].filter(Boolean).join(' · ')) : null), h('button', { class: 'btn', onclick: () => (p.designId && thumbs.has(p.designId) ? A.go('#design-' + p.designId) : makeNow(p)) }, p.designId && thumbs.has(p.designId) ? 'Open' : 'Make it'), st));
        }
      }
      drawBar();
    }
    const empty = () => h('div', { class: 'empty' }, h('b', {}, 'Nothing planned yet.'), h('p', {}, 'Let the planner fill the next two weeks, then change what you like.'), h('button', { class: 'btn primary', onclick: () => planDialog(again) }, 'Plan ahead'));

    function drawIdeas() {
      const season = seasonOf(new Date());
      const opts = [['now', 'Good right now'], ['saved', 'Saved'], ['builders', 'Builders'], ['designers', 'Designers'], ...PS.PILLARS.map((p) => [p.id, p.name])];
      const row = PS.create.chipRow(opts, (i) => ideaFilter === i, (i) => { ideaFilter = i; setTimeout(draw, 0); });
      const used = new Set(ST.list('posts').map((p) => p.title));
      const saved = ST.list('posts').filter((p) => p.status === 'idea');
      const list = ideaFilter === 'saved' ? saved : ideaFilter === 'now' ? [...aiIdeas, ...IDEAS.filter((i) => i.season === season), ...IDEAS.filter((i) => !i.season && !used.has(i.title)).slice(0, 8)] : IDEAS.filter((i) => i.pillar === ideaFilter || i.audience === ideaFilter);
      const grid = h('div', { class: 'ideas' });
      for (const i of list) grid.append(h('div', { class: 'idea', style: `--pc:${pillar(i.pillar).color}` }, h('small', {}, pillar(i.pillar).name + (i.season ? ' · ' + SEASON[i.season] : '') + (i.fresh ? ' · New' : '')), h('b', {}, i.title), h('p', {}, i.notes), i.source ? h('a', { href: i.source, target: '_blank', rel: 'noopener noreferrer' }, 'Where this comes from') : null, h('div', { class: 'idea-a' }, h('button', { class: 'btn', onclick: () => makeNow({ ...i, id: i.id, status: 'draft', captions: {}, platforms: i.audience === 'homeowners' ? ['instagram', 'facebook'] : ['linkedin', 'instagram'] }) }, 'Make it'), h('button', { class: 'linkbtn', onclick: () => editPost({ ...i, status: 'draft', date: (openSlots(addDays(new Date(), 1), 8)[0] || {}).date || '', time: (openSlots(addDays(new Date(), 1), 8)[0] || {}).time || '' }, again) }, 'Schedule'), i.id ? h('button', { class: 'linkbtn', onclick: async () => { await ST.del('posts', i.id); again(); } }, 'Remove') : h('button', { class: 'linkbtn', onclick: async () => { await ST.put('posts', { ...i, fresh: undefined, status: 'idea', captions: {}, platforms: ['instagram', 'facebook'] }); toast('Saved to your ideas'); } }, 'Save'))));
      if (!list.length) grid.append(h('div', { class: 'empty' }, 'No saved ideas yet.'));
      const jot = h('input', { class: 'w-input', placeholder: 'Jot down an idea and press Enter' });
      jot.addEventListener('keydown', async (ev) => { if (ev.key === 'Enter' && jot.value.trim()) { await ST.put('posts', { title: jot.value.trim(), status: 'idea', pillar: 'showcase', captions: {}, platforms: ['instagram', 'facebook'], notes: '' }); jot.value = ''; ideaFilter = 'saved'; again(); } });
      const more = h('button', { class: 'btn', html: icon('sparkle', 16) + 'Find fresh ideas' });
      more.addEventListener('click', async () => {
        const lim = await PS.ai.limits();
        if (!(await PS.ai.sampler())) { toast('Fresh ideas work when this page is open inside Claude.', 5000); return; }
        more.disabled = true; more.textContent = 'Looking around…';
        try {
          const j = await PS.ai.askJson(`Today is ${new Date().toDateString()}. ${lim.webSearch ? 'Search the web for what people in luxury home technology, interior design and custom building are talking about this month (home theaters, lighting control, shades, outdoor living, whole home audio, builder trends). Then suggest' : 'Suggest'} 8 post ideas for this company that would earn saves and shares from luxury homeowners, builders or designers. Fresh angles, not generic tips.${used.size ? ' Do not repeat: ' + [...used].slice(-40).join('; ') : ''}\nThemes: ${PS.PILLARS.map((p) => p.id).join(', ')}. Story types: ${PS.RECIPES.map((r) => r.id).join(', ')}.\nReply with only a JSON array of {"title": "3 to 8 words", "pillar": "id", "recipe": "id", "audience": "homeowners, builders or designers", "notes": "why now and what to show, one or two sentences"${lim.webSearch ? ', "source": "https link you found it in, or empty"' : ''}}.`, lim.webSearch ? { webSearch: true } : {});
          aiIdeas = (Array.isArray(j) ? j : []).filter((x) => x && x.title).slice(0, 10).map((x) => ({ title: PS.copy.clean(String(x.title)).slice(0, 90), notes: PS.copy.clean(String(x.notes || '')).slice(0, 400), pillar: PS.PILLARS.some((p) => p.id === x.pillar) ? x.pillar : 'showcase', recipe: PS.recipeById(x.recipe) ? x.recipe : 'reveal', audience: x.audience in PS.ai.AUDIENCE ? x.audience : 'homeowners', source: /^https:\/\//.test(x.source || '') ? String(x.source) : '', season: '', fresh: true }));
          ideaFilter = 'now'; draw();
        } catch (e) { toast(PS.ai.why(e), 5000); more.disabled = false; more.innerHTML = icon('sparkle', 16) + 'Find fresh ideas'; }
      });
      area.append(h('div', { class: 'idea-top' }, jot, more), row, grid);
    }

    function drawGrid() {
      const seq = live().filter((p) => (p.platforms || []).includes('instagram') && (p.date || p.status === 'posted')).sort((x, y) => byDate(y, x));
      area.append(h('p', { class: 'hint' }, 'How the Instagram profile will look once everything is posted. Newest first. Drag one post onto another to swap their dates.'));
      const g = h('div', { class: 'ig-grid' });
      for (const p of seq) { const c = h('button', { class: 'ig-cell', draggable: 'true', style: `--pc:${pillar(p.pillar).color}`, onclick: () => editPost(p, again) }, thumbs.get(p.designId) ? h('img', { src: thumbs.get(p.designId), alt: p.title }) : h('b', {}, p.title), h('small', {}, p.date ? parse(p.date).toLocaleDateString([], { month: 'short', day: 'numeric' }) : '')); c.addEventListener('dragstart', (ev) => ev.dataTransfer.setData('text/x-post', p.id)); c.addEventListener('dragover', (ev) => ev.preventDefault()); c.addEventListener('drop', async (ev) => { ev.preventDefault(); const q = ST.get('posts', ev.dataTransfer.getData('text/x-post')); if (q && q.id !== p.id) { const a = { date: p.date, time: p.time }, b = { date: q.date, time: q.time }; await ST.patch('posts', p.id, b); await ST.patch('posts', q.id, a); again(); } }); g.append(c); }
      area.append(seq.length ? g : empty());
    }

    function drawResults() {
      const I = insights(), file = h('input', { type: 'file', accept: '.csv', hidden: true });
      file.addEventListener('change', async () => { try { const x = await importResults(await file.files[0].text()); toast(`${x.hit} matched, ${x.made} older posts added`, 5000); again(); } catch (e) { toast(e.message, 6000); } });
      area.append(h('div', { class: 'cap-tools' }, h('button', { class: 'btn', onclick: () => file.click() }, 'Import numbers from Meta (.csv)'), h('button', { class: 'btn', onclick: () => PS.desk.reportDialog() }, 'Monthly report'), file, h('span', { class: 'hint' }, 'In Meta Business Suite: Insights, Content, Export.')));
      area.append(h('p', { class: 'hint' }, 'Type in the numbers from Instagram a week after posting. Saves and shares count most, because that is how posts reach new people.'));
      const posted = live().filter((p) => p.status === 'posted').sort((x, y) => byDate(y, x));
      if (!posted.length) { area.append(h('div', { class: 'empty' }, 'Mark a post as Posted and it shows up here.')); return; }
      const bars = (title, l) => { const m = Math.max(...l.map((x) => x.avg), 1); return h('div', { class: 'ins' }, h('h3', { class: 'pl-sub' }, title), l.map((x) => h('div', { class: 'mix-row' }, h('span', {}, x.k), h('div', { class: 'mix-bar' }, h('i', { style: `width:${x.avg / m * 100}%;background:#00AEEF` })), h('small', {}, `${Math.round(x.avg)} · ${x.n} post${x.n > 1 ? 's' : ''}`)))); };
      if (I.done.length >= 2) area.append(h('div', { class: 'ins-row' }, bars('By theme', I.themes), bars('By story type', I.types), bars('By day', I.days)), I.done.length < 8 ? h('p', { class: 'hint' }, `Based on ${I.done.length} posts. Treat it as a hint until there are more.`) : null);
      const old = iso(addDays(new Date(), -90)), best = posted.filter((p) => p.date && p.date <= old && thumbs.has(p.designId) && p.results && !live().some((x) => x.title === p.title && x.date > p.date)).sort((a, b) => score(b.results) - score(a.results)).slice(0, 4);
      if (best.length) area.append(h('h3', { class: 'pl-sub' }, 'Worth posting again'), h('div', { class: 'up-row' }, best.map((p) => h('button', { class: 'up', onclick: () => postAgain(p) }, h('img', { src: thumbs.get(p.designId), alt: '' }), h('span', {}, h('small', {}, `${p.results.saves || 0} saves, ${p.results.shares || 0} shares`), h('b', {}, p.title), h('small', {}, 'Make a fresh draft'))))));
      const tb = h('table', { class: 'res' }, h('tr', {}, ['Post', 'Reach', 'Likes', 'Comments', 'Saves', 'Shares'].map((x) => h('th', {}, x))));
      for (const p of posted) tb.append(h('tr', {}, h('td', {}, h('button', { class: 'linkbtn', onclick: () => editPost(p, again) }, p.title)), ['reach', 'likes', 'comments', 'saves', 'shares'].map((k) => { const i = h('input', { type: 'number', min: 0, value: (p.results || {})[k] ?? '', 'aria-label': `${k} for ${p.title}` }); i.addEventListener('change', async () => { const cur = ST.get('posts', p.id); const rs = { ...(cur.results || {}) }; if (i.value === '') delete rs[k]; else rs[k] = +i.value; await ST.put('posts', { ...cur, results: rs }); }); return h('td', {}, i); })));
      area.append(h('div', { style: 'overflow-x:auto' }, tb));
    }

    const waiting = () => live().filter((p) => p.designId && thumbs.has(p.designId) && (p.status === 'review' || p.status === 'draft')).sort((a, b) => (a.status === b.status ? (a.date || '9999').localeCompare(b.date || '9999') : a.status === 'review' ? -1 : 1));
    // One post at a time, the way a follower sees it: slides, then words, then a yes or a note.
    let at = '', undo = null, editTimer = null;
    // Caption edits are kept by post until they are stored, so changing tabs never drops them.
    const edits = {};
    const flush = async (id) => { const e = edits[id]; if (!e) return; delete edits[id]; await ST.patch('posts', id, { captions: e }); };
    const lab = (l, x) => h('label', {}, l, x);
    async function drawReview() {
      const q = waiting(), i = Math.max(0, q.findIndex((p) => p.id === at)), p = q[i];
      if (!p) { area.append(h('div', { class: 'empty' }, h('b', {}, 'All caught up.'), h('p', {}, 'Drafts with a design wait here until you say yes.'))); return; }
      at = p.id; const box = h('div', { class: 'rq' }); area.append(box);
      const d = await PS.db.get('designs', p.designId); if (!d || !box.isConnected) return; PS.normalizeDesign(d);
      const strip = h('div', { class: 'rq-strip' }), next = () => { at = (q[i + 1] || q[0]).id; again(); };
      d.pages.forEach((_, n) => { const c = h('div', { class: 'rq-s', style: `aspect-ratio:${d.width}/${d.height}` }); strip.append(c); PS.renderToCanvas(PS.pageDesign(d, n), 640 / d.width, { opaque: true }).then((k) => { k.setAttribute('role', 'img'); k.setAttribute('aria-label', (p.alt || [])[n] || 'Slide ' + (n + 1)); c.append(k); }); });
      const caps = {}, cbox = h('div', { class: 'm-fields' }), flags = h('div', {});
      const empty = d.pages.map((pg, n) => (pg.elements.some((e) => e.type === 'image' && !e.src && !e.hidden) ? n + 1 : 0)).filter(Boolean);
      const check = () => { flags.innerHTML = ''; if (empty.length) flags.append(h('div', { class: 'note fix' }, `Slide${empty.length > 1 ? 's' : ''} ${empty.join(', ')} still need${empty.length > 1 ? '' : 's'} a photo.`)); for (const id of p.platforms || []) { const t = caps[id] ? caps[id].value : ''; if (!t) flags.append(h('div', { class: 'note warn' }, `No ${PS.platform(id).name} caption yet.`)); else for (const l of PS.copy.lint(t, id)) if (l.level !== 'note') flags.append(h('div', { class: 'note ' + l.level }, `${PS.platform(id).name}: ${l.msg}`)); } };
      for (const [id, v] of Object.entries(p.captions || {})) if (v) { const t = h('textarea', { class: 'w-input', rows: 7 }); t.value = v; if ((edits[p.id] || {})[id] !== undefined) t.value = edits[p.id][id];
        t.addEventListener('input', () => { check(); (edits[p.id] ??= {})[id] = t.value; clearTimeout(editTimer); editTimer = setTimeout(() => flush(p.id), 700); }); t.addEventListener('blur', () => flush(p.id)); caps[id] = t; cbox.append(lab(PS.platform(id).name, t)); }
      check();
      const date = h('input', { type: 'date', class: 'w-input', value: p.date || (openSlots(addDays(new Date(), 1), 8)[0] || {}).date || '' }), time = h('input', { type: 'time', class: 'w-input', value: p.time || '11:00' }), note = h('input', { class: 'w-input', placeholder: 'What should change?', value: p.feedback || '' });
      const save = async (x) => { await flush(p.id); return Object.keys(x).length ? ST.patch('posts', p.id, x) : ST.get('posts', p.id); };
      const when = () => ({ date: date.value, time: date.value ? time.value : '' });
      const fix = h('button', { class: 'btn', html: icon('sparkle', 16) + 'Let Claude change it' });
      fix.addEventListener('click', async () => {
        if (!note.value.trim()) { note.focus(); return; } if (!(await PS.ai.sampler())) { toast('This works when the page is open inside Claude.', 5000); return; }
        fix.disabled = true; fix.textContent = 'Changing it…'; busy = true; for (const t of Object.values(caps)) t.disabled = true;
        const reset = () => { busy = false; for (const t of Object.values(caps)) t.disabled = false; fix.disabled = false; fix.innerHTML = icon('sparkle', 16) + 'Let Claude change it'; };
        try {
          const cur = await save({ ...when(), feedback: note.value.trim() }), work = PS.normalizeDesign(await PS.db.get('designs', p.designId)), was = PS.clone(work), wasCaps = cur.captions, r = await PS.ai.revise(work, cur, note.value.trim());
          const now = await PS.db.get('designs', p.designId), post = ST.get('posts', p.id), open = A.S.design && A.S.design.id === work.id;
          if (!now || !post || open || now.updatedAt !== was.updatedAt || post.updatedAt !== cur.updatedAt) { toast('This post was edited while Claude was working, so nothing was replaced. Ask again when you are done.', 7000); reset(); if (root.isConnected && location.hash === '#planner') again(); return; }
          if (r.n) { work.updatedAt = ST.stamp(work.updatedAt); work.thumb = await PS.thumbnail(PS.pageDesign(work, 0), 440); await ST.keepVersion(was); await PS.db.put('designs', work); ST.designChanged(work); undo = { id: p.id, was, wasCaps, at: work.updatedAt }; }
          await ST.patch('posts', p.id, { captions: r.captions, feedback: r.left || '' });
          busy = false;
          toast(r.n ? `${r.n} change${r.n > 1 ? 's' : ''} made.${r.left ? ' ' + r.left : ''}` : r.left || 'Nothing needed to change.', 6000); again();
        } catch (e) { toast(PS.ai.why(e), 5000); reset(); }
      });
      if (undo && undo.id === p.id) flags.prepend(h('div', { class: 'note' }, h('span', {}, 'Claude changed this one.'), h('button', { class: 'linkbtn', onclick: async () => { const u = undo, cur = await PS.db.get('designs', u.was.id); undo = null; if (cur && cur.updatedAt === u.at) { u.was.updatedAt = ST.stamp(u.at); u.was.thumb = await PS.thumbnail(PS.pageDesign(u.was, 0), 440); await PS.db.put('designs', u.was); ST.designChanged(u.was); } else if (cur && cur.updatedAt > u.at) toast('The slides were edited since. The earlier version is in Version history.', 6000); await ST.patch('posts', p.id, { captions: u.wasCaps }); again(); } }, 'Put it back')));
      box.append(h('div', { class: 'rq-top' }, h('h2', {}, p.title), h('small', {}, `${i + 1} of ${q.length} · ${statusName(p.status)}`)), strip,
        h('div', { class: 'rq-b' }, cbox, h('div', { class: 'm-fields' }, flags, h('div', { class: 'two' }, lab('Date', date), lab('Time', time)), h('button', { class: 'btn primary', onclick: async () => { if (empty.length && !(await A.confirmModal('Approve without a photo?', `Slide ${empty.join(', ')} has an empty photo space.`, 'Approve anyway'))) return; await save({ ...when(), status: 'approved', feedback: '' }); toast('Approved'); next(); } }, 'Approve'), lab('Or ask for a change', note),
          h('div', { class: 'cap-tools' }, fix, h('button', { class: 'btn', onclick: async () => { if (!note.value.trim()) { note.focus(); return; } await save({ ...when(), status: 'draft', feedback: note.value.trim() }); toast('Note saved on the draft'); next(); } }, 'Save the note'), h('button', { class: 'btn', onclick: async () => { await save({}); A.go('#design-' + d.id); } }, 'Open design'), h('button', { class: 'btn ghost', onclick: async () => { await save({}); next(); } }, 'Skip')))));
    }
    // A proven post comes back as a fresh draft in the next open slot.
    async function postAgain(p) {
      const d = await PS.db.get('designs', p.designId); if (!d) { toast('The design for this post is gone.'); return; }
      const s = openSlots(addDays(new Date(), 1), 12)[0] || {}, copy = { ...PS.clone(d), id: PS.uid(), createdAt: Date.now(), updatedAt: Date.now() };
      const q = await ST.put('posts', { title: p.title, designId: copy.id, status: 'draft', pillar: p.pillar, recipe: p.recipe, audience: p.audience, platforms: p.platforms, captions: p.captions, alt: p.alt, campaign: p.campaign, date: s.date || '', time: s.time || '', feedback: `Posted before${p.date ? ' on ' + p.date : ''}. Give it a new first line and a new cover.` });
      copy.post = q.id; await PS.db.put('designs', copy); ST.designChanged(copy); toast('Back as a draft. Find it under Review.', 5000); again();
    }

    const VIEWS = [['month', 'Month', drawMonth], ['review', 'Review', drawReview], ['list', 'List', drawList], ['ideas', 'Ideas', drawIdeas], ['grid', 'Profile grid', drawGrid], ['results', 'Results', drawResults]];
    function draw() {
      head.innerHTML = ''; area.innerHTML = '';
      head.append(h('div', { class: 'tabs big' }, VIEWS.map(([id, n]) => h('button', { class: id === mode ? 'on' : '', onclick: () => { mode = id; draw(); } }, id === 'review' && waiting().length ? `${n} (${waiting().length})` : n))), h('div', { class: 'grow' }),
        h('button', { class: 'btn', onclick: (ev) => A.openPopover(ev.currentTarget, exportMenu()) }, 'Export'), h('button', { class: 'btn', onclick: () => editPost({}, again) }, 'Add post'), h('button', { class: 'btn primary', html: icon('sparkle', 16) + 'Plan ahead', onclick: () => planDialog(again) }));
      const on = head.querySelector('.tabs .on'); if (on) on.parentNode.scrollLeft = on.offsetLeft - on.parentNode.offsetLeft - 40;
      VIEWS.find(([id]) => id === mode)[2]();
    }
    const exportMenu = () => {
      const up = live().filter((p) => p.date >= iso(new Date()) && p.status !== 'posted').sort(byDate);
      const it = (ic, label, fn) => h('button', { html: icon(ic, 18) + `<span>${label}</span>`, onclick: async () => { A.closePopover(); if (!up.length) { toast('Nothing is scheduled yet.'); return; } if (await A.downloadBlob(...await fn())) toast('Saved'); } });
      return h('div', {}, it('download', 'Everything coming up (.zip)', async () => [await exportRange(up), 'cht-content-plan.zip']), it('file', 'Schedule sheet (.csv)', async () => [new Blob([csv(postRows(up))], { type: 'text/csv' }), 'cht-schedule.csv']), it('image', 'Photo shot list for the crew', async () => [new Blob([shotList(up)], { type: 'text/plain' }), 'cht-shot-list.txt']), it('calendar', 'Calendar reminders (.ics)', async () => [new Blob([ics(up)], { type: 'text/calendar' }), 'cht-posting-calendar.ics']));
    };
    refresh();
  };
  // Keep the open planner fresh when another device changes something.
  let t = null;
  ST.on((coll) => { if (!/posts|designs|settings/.test(coll)) return; clearTimeout(t); t = setTimeout(() => { const r = A.$('#view-main'); if (!r.hidden && r._refresh && location.hash === '#planner' && !busy && !A.$('.modal-back') && !r.contains(document.activeElement)) r._refresh(); }, 400); });

  /* ---------------- Coming up, on the home screen ---------------- */
  A.HOOKS.home.push(async () => {
    await ST.ready;
    const el = A.$('#next-up'), today = iso(new Date()), up = live().filter((p) => p.date && p.status !== 'posted' && p.date <= iso(addDays(new Date(), 10))).sort(byDate).slice(0, 5);
    el.hidden = !up.length; el.innerHTML = '';
    if (!up.length) return;
    const thumbs = new Map(((await PS.db.all('designs')) || []).map((d) => [d.id, d.thumb]));
    el.append(h('div', { class: 'section-head' }, h('h2', {}, 'Coming up'), h('div', { class: 'grow' }), h('button', { class: 'btn ghost', onclick: () => A.go('#planner') }, 'Open planner')), h('div', { class: 'up-row' }, up.map((p) => h('button', { class: 'up', onclick: () => (thumbs.has(p.designId) ? A.go('#design-' + p.designId) : editPost(p, () => A.route())) }, thumbs.get(p.designId) ? h('img', { src: thumbs.get(p.designId), alt: '' }) : h('span', { class: 'up-x', style: `background:${pillar(p.pillar).color}` }), h('span', {}, h('small', { class: p.date < today ? 'late' : '' }, p.date < today ? 'Was due ' + parse(p.date).toLocaleDateString([], { month: 'short', day: 'numeric' }) : p.date === today ? 'Today' : parse(p.date).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })), h('b', {}, p.title), h('small', {}, thumbs.has(p.designId) ? statusName(p.status) : 'Needs a design'))))));
    const t0 = up.find((p) => p.date <= today && thumbs.has(p.designId)); if (t0) el.querySelector('.section-head').append(h('button', { class: 'btn primary', onclick: () => postNow(t0, () => A.route()) }, 'Post today’s now'));
  });

  PS.planner = { show: (m) => { mode = m; A.go('#planner'); }, iso, addDays, postNow, importResults, shotList, editPost, build, autoPlan, openSlots, ics, csv, exportRange, IDEAS, insights };
})();
