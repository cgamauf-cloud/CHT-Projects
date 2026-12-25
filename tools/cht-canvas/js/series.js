/* CHT Canvas: repeating series. A topic list and a rhythm keep the calendar filled several weeks ahead. */
(function () {
  'use strict';
  const PS = window.PS, A = PS.app, { h, icon, toast } = A, ST = PS.store, P = PS.planner;
  const AHEAD = 6, DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const all = () => ST.list('settings').filter((s) => /^series-/.test(s.id) && s.value && s.value.name).map((s) => ({ id: s.id, ...s.value })).sort((a, b) => a.name.localeCompare(b.name));
  const save = (s) => { const { id, ...value } = s; return ST.setSetting(id, value); };
  const day = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const today = () => P.iso(new Date());

  // Every date the series lands on from tomorrow to the horizon.
  function datesOf(s, weeks = AHEAD) {
    const out = [], from = day(s.from), t = day(today());
    for (let i = 1; i <= weeks * 7; i++) {
      const d = P.addDays(t, i); if (d.getDay() !== +s.day || d < from) continue;
      if (s.every === 'month') { if (d.getDate() > 7) continue; } else {
        const first = P.addDays(from, (+s.day - from.getDay() + 7) % 7), wk = Math.round((d - first) / 6048e5);
        if (wk % +s.every) continue;
      }
      out.push(P.iso(d));
    }
    return out;
  }
  const left = (s) => { const used = new Set(Object.values(s.made || {})); return (s.topics || []).filter((t) => !used.has(t)); };
  // A post nobody has worked on yet can move when the series changes. Anything else stays put.
  const idle = (p) => !p.designId && p.status === 'draft' && !p.notes && !Object.values(p.captions || {}).some((c) => c && c.trim()) && p.title === p.auto;
  const postsOf = (id) => ST.list('posts').filter((p) => p.series === id);

  // Same series and date always give the same post id, so two devices never make it twice. `made` remembers
  // each date that was filled, so a post you delete does not come back.
  async function fill(s) {
    if (s.paused) return 0;
    const made = { ...(s.made || {}) }, topics = left(s); let n = 0;
    for (const date of datesOf(s)) {
      if (made[date] || !topics.length) continue;
      const topic = topics.shift(), R = PS.recipeById(s.recipe) || PS.recipeById('tips'), title = `${s.name}: ${topic}`;
      made[date] = topic; n++;
      await ST.put('posts', { id: `${s.id}-${date}`, series: s.id, title, auto: title, date, time: s.time || '11:00', status: 'draft', recipe: R.id, pillar: R.pillar, audience: s.audience, platforms: [...s.platforms], captions: {}, brief: `This is one post in our repeating series "${s.name}". The topic this time: ${topic}` });
    }
    if (n) await save({ ...s, made });
    return n;
  }
  async function clearIdle(s) {
    const made = { ...(s.made || {}) };
    for (const p of postsOf(s.id)) if (p.date > today() && idle(p)) { await ST.del('posts', p.id); for (const [d, t] of Object.entries(made)) if (p.title === `${s.name}: ${t}`) delete made[d]; }
    return { ...s, made };
  }

  async function edit(s, done) {
    const isNew = !s; s = s ? PS.clone(s) : { id: 'series-' + PS.uid(), name: '', recipe: 'tips', every: 1, day: 2, time: '11:00', audience: 'homeowners', platforms: ['instagram', 'facebook'], topics: [], from: today(), made: {} };
    const sel = (o, v) => h('select', { class: 'w-input' }, o.map(([id, n]) => h('option', { value: id, selected: String(id) === String(v) }, n)));
    const name = h('input', { class: 'w-input', value: s.name, placeholder: 'For example: Tuesday tip' }), recipe = sel(PS.RECIPES.map((r) => [r.id, r.name]), s.recipe);
    const every = sel([[1, 'Every week'], [2, 'Every two weeks'], ['month', 'Once a month']], s.every), wd = sel(DAYS.map((d, i) => [i, d]), s.day), time = h('input', { type: 'time', class: 'w-input', value: s.time });
    const aud = sel(Object.keys(PS.ai.AUDIENCE).map((k) => [k, k[0].toUpperCase() + k.slice(1)]), s.audience);
    const plats = new Set(s.platforms), topics = h('textarea', { class: 'w-input', rows: 8, placeholder: 'One topic on each line' }); topics.value = s.topics.join('\n');
    const lines = () => [...new Set(topics.value.split('\n').map((x) => x.trim()).filter(Boolean))];
    const add = (list) => { const have = new Set(lines().map((x) => x.toLowerCase())), fresh = list.filter((x) => !have.has(x.toLowerCase())); topics.value = [...lines(), ...fresh].join('\n'); if (!fresh.length) toast('Nothing new to add for this kind of post.'); };
    const bank = h('button', { class: 'btn', onclick: () => { const R = PS.recipeById(recipe.value); add(P.IDEAS.filter((i) => i.recipe === R.id || i.pillar === R.pillar).map((i) => i.title).slice(0, 8)); } }, 'Add from the idea bank');
    const ask = h('button', { class: 'btn', html: icon('sparkle', 15) + 'Suggest topics', onclick: async () => {
      if (!(await PS.ai.sampler())) { toast('Writing works when this page is open inside Claude.', 5000); return; }
      ask.disabled = true;
      try {
        const R = PS.recipeById(recipe.value), j = await PS.ai.askJson(`Suggest 8 topics for a repeating social media series called "${name.value.trim() || R.name}".\nEach post follows this format: ${R.name}. ${R.about}\nReaders: ${aud.value}.\nAlready on the list, do not repeat:\n${lines().join('\n') || '(none)'}\n\nEach topic is one plain phrase of 3 to 10 words that a home theater and smart home company can speak to honestly. No made up projects, numbers or clients. Reply with only a JSON array of 8 strings.`);
        add((Array.isArray(j) ? j : []).map((x) => PS.copy.clean(String(x)).slice(0, 110)).filter(Boolean));
      } catch (e) { toast(PS.ai.why(e), 6000); }
      ask.disabled = false;
    } });
    const pl = h('div', { class: 'chips' }, PS.SOCIAL.map((x) => { const c = h('button', { class: 'chip' + (plats.has(x.id) ? ' on' : ''), 'aria-pressed': plats.has(x.id), onclick: () => { plats.has(x.id) ? plats.delete(x.id) : plats.add(x.id); c.classList.toggle('on'); c.setAttribute('aria-pressed', plats.has(x.id)); } }, x.name); return c; }));
    const f = (l, x) => h('label', {}, l, x);
    const r = await A.modal({ title: isNew ? 'New series' : 'Change this series', wide: true, body: h('div', { class: 'm-fields' }, f('Name', name), h('div', { class: 'two' }, f('Kind of post', recipe), f('Who it is for', aud)), h('div', { class: 'two' }, f('How often', every), f('Day', wd)), f('Time', time), h('div', {}, h('b', { class: 'lbl' }, 'Where it goes'), pl), f('Topics, in order', topics), h('div', { class: 'cap-tools' }, ask, bank)), actions: [{ label: 'Cancel', value: null }, { label: isNew ? 'Start the series' : 'Save', value: 'ok', primary: true }] });
    if (r !== 'ok') return;
    if (!name.value.trim()) { toast('The series needs a name.'); return; }
    if (!plats.size) { toast('Pick at least one place to post.'); return; }
    s = isNew ? s : await clearIdle({ ...s, ...(ST.setting(s.id, {})) });
    Object.assign(s, { name: name.value.trim(), recipe: recipe.value, every: every.value === 'month' ? 'month' : +every.value, day: +wd.value, time: time.value || '11:00', audience: aud.value, platforms: [...plats], topics: lines() });
    await save(s); const n = await fill(s);
    toast(n ? `${n} posts added to the calendar` : s.topics.length ? 'Saved' : 'Saved. Add topics and the calendar fills itself.'); done();
  }

  function tool(root) {
    const list = h('div', { class: 'series' });
    const draw = () => {
      list.innerHTML = ''; const L = all();
      if (!L.length) list.append(h('div', { class: 'empty' }, h('b', {}, 'No series yet.'), h('p', {}, 'Try a weekly tip for homeowners or a monthly post for builders.')));
      for (const s of L) {
        const n = left(s).length, up = postsOf(s.id).filter((p) => p.date >= today()).sort((a, b) => a.date.localeCompare(b.date)), todo = up.filter((p) => !p.designId).slice(0, 2);
        const st = h('span', { class: 'hint', role: 'status' });
        const write = h('button', { class: 'btn', html: icon('sparkle', 15) + 'Write the next ' + (todo.length === 1 ? 'one' : 'two'), hidden: !todo.length, onclick: async () => {
          if (!(await PS.ai.sampler())) { toast('Writing works when this page is open inside Claude.', 5000); return; }
          write.disabled = true; let k = 0;
          for (const p of todo) { st.textContent = `Writing ${p.title}…`; try { await P.build(ST.get('posts', p.id) || p); k++; } catch (e) { toast(PS.ai.why(e), 6000); break; } }
          if (k) toast(`${k} written. They are drafts in the planner.`); draw();
        } });
        list.append(h('div', { class: 'srow' + (s.paused ? ' off' : '') }, h('div', {}, h('b', {}, s.name), h('p', {}, `${s.every === 'month' ? `First ${DAYS[s.day]} of the month` : `${+s.every === 2 ? 'Every other' : 'Every'} ${DAYS[s.day]}`} · ${(PS.recipeById(s.recipe) || {}).name || ''}`), h('p', { class: n < 3 && !s.paused ? 'low' : 'hint' }, s.paused ? 'Paused' : `${up.length} on the calendar, ${n} ${n === 1 ? 'topic' : 'topics'} waiting${n < 3 ? '. Add more to keep it going.' : ''}`), st),
          h('div', { class: 'cap-tools' }, write, h('button', { class: 'btn', onclick: () => edit(s, draw) }, 'Change'), h('button', { class: 'btn', onclick: async () => { const x = { ...s, paused: !s.paused }; await save(x); await fill(x); draw(); } }, s.paused ? 'Resume' : 'Pause'),
            h('button', { class: 'btn', onclick: async () => { const r = await A.modal({ title: `End ${s.name}?`, body: h('p', {}, 'Posts you have written stay in the planner. Empty ones that are still waiting are removed.'), actions: [{ label: 'Keep it', value: null }, { label: 'End the series', value: 'ok', primary: true }] }); if (r !== 'ok') return; await clearIdle(s); await ST.del('settings', s.id); draw(); } }, 'End'))));
      }
    };
    root.append(h('p', {}, `Set a rhythm once and list your topics. Whenever you open CHT Canvas, the calendar fills ${AHEAD} weeks ahead, and each post waits as a draft for you.`), h('div', { class: 'cap-tools' }, h('button', { class: 'btn primary', onclick: () => edit(null, draw) }, 'New series')), list); draw();
  }
  const at = PS.TOOLS.findIndex((t) => t[0] === 'campaign'); PS.TOOLS.splice(at + 1, 0, ['series', 'Repeating series', 'calendar', tool]);

  // Top up once per visit, after the cloud copy has arrived so nothing is planned from an old list.
  let ran = false;
  async function topUp() { if (ran) return; ran = true; let n = 0; for (const s of all()) n += await fill(s); if (n) toast(`Your series added ${n} ${n === 1 ? 'post' : 'posts'} to the calendar`); }
  const wait = setInterval(() => { if (ST.state === 'synced' || (ST.state === 'local' && !(window.claude && window.claude.use))) { clearInterval(wait); ST.ready.then(topUp).catch(console.warn); } }, 1500);
  PS.series = { all, fill, datesOf, left, clearIdle, save };
})();
