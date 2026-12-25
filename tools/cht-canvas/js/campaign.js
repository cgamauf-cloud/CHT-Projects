/* CHT Canvas: one project becomes a month of posts, each with its own angle, photos, captions and date. */
(function () {
  'use strict';
  const PS = window.PS, A = PS.app, { h, icon, toast } = A, ST = PS.store;
  const SET = [ // order that keeps a single project interesting
    { recipe: 'reveal', angle: 'The finished space and how it feels to be in it.', audience: 'homeowners' },
    { recipe: 'detail', angle: 'One hidden or beautiful decision, up close.', audience: 'designers' },
    { recipe: 'process', angle: 'How it was made, from open walls to first evening.', audience: 'homeowners' },
    { recipe: 'single', angle: 'One photo, one line. The strongest image that has not been a cover yet.', audience: 'homeowners' },
    { recipe: 'builder', angle: 'What the builder and trades can learn from this job.', audience: 'builders' },
    { recipe: 'storyset', angle: 'A quick Story set that asks people a question.', audience: 'homeowners' },
    { recipe: 'howitworks', angle: 'One button or one evening in this space, step by step.', audience: 'homeowners' },
    { recipe: 'beforeafter', angle: 'Then and now.', audience: 'homeowners' },
  ];
  function tool(root) {
    const name = h('input', { class: 'w-input', placeholder: 'For example: Lake Forest lower level' }), facts = h('textarea', { class: 'w-input', rows: 5, placeholder: 'What did they want? What did we do? What surprised us? Names you are allowed to use, the town, the builder or designer to thank.' });
    const photos = PS.create.photoPicker({ max: 24, label: 'Add the project photos' });
    let count = 6, gap = 3; const start = h('input', { type: 'date', class: 'w-input', value: PS.planner.iso(PS.planner.addDays(new Date(), 2)) });
    const n = PS.create.chipRow([[3, '3 posts'], [4, '4'], [6, '6'], [8, '8']], (i) => i === count, (i) => (count = i)), g = PS.create.chipRow([[2, 'Every 2 days'], [3, 'Every 3 days'], [4, 'Every 4 days'], [7, 'Weekly']], (i) => i === gap, (i) => (gap = i));
    const status = h('div', { class: 'camp-status', role: 'status' }), go = h('button', { class: 'btn primary', html: icon('sparkle', 16) + 'Write the whole series' }), plain = h('button', { class: 'btn' }, 'Build with starter copy'), stop = h('button', { class: 'btn', hidden: true }, 'Stop after this one');
    let halt = false; stop.addEventListener('click', () => { halt = true; stop.disabled = true; });
    const dates = () => Array.from({ length: count }, (_, i) => { const [y, m, d] = start.value.split('-').map(Number); return PS.planner.iso(new Date(y, m - 1, d + i * gap)); });
    const row = (t) => { const s = h('span', {}, 'Waiting'), b = h('div', { class: 'camp-row' }, h('b', {}, t), s); status.append(b); return (x, done) => { s.textContent = x; b.classList.toggle('done', !!done); }; };
    // Deal photos out so every post gets a different lead image.
    const deal = (all, i, need) => (all.length ? Array.from({ length: Math.min(need, all.length) }, (_, k) => all[(i * 2 + k) % all.length]) : []);
    const needs = (r) => PS.recipeById(r).slides.reduce((a, s) => a + (['statement', 'list', 'close', 'quote'].includes(s.kind) ? 0 : s.kind === 'pair' ? 2 : 1), 0);
    async function run(ai) {
      if (!name.value.trim()) { name.focus(); toast('Give the project a name first.'); return; }
      if (!start.value) { toast('Pick a start date.'); return; }
      if (ai && !(await PS.ai.sampler())) { toast('Writing works when this page is open inside Claude. Starter copy works anywhere.', 5000); return; }
      go.disabled = plain.disabled = true; stop.hidden = !ai; stop.disabled = halt = false; status.innerHTML = '';
      const all = photos.get(), D = dates(), campaign = name.value.trim(); let plan = SET.slice(0, count).map((s, i) => ({ ...s, title: `${campaign}: ${PS.recipeById(s.recipe).name.toLowerCase()}`, photos: deal(all, i, needs(s.recipe)) }));
      try {
        if (ai) {
          const say = row('Planning the series'); say('Claude is studying the project…');
          const lim = await PS.ai.limits(), blobs = lim.images ? (await Promise.all(all.slice(0, lim.images.maxCount).map((p) => PS.ai.photoBlob(p, 700)))).filter(Boolean) : [];
          const j = await PS.ai.askJson(`One finished project should become ${count} different social posts that each stand on their own.\nProject: ${campaign}\nWhat the team told us:\n"""\n${facts.value.trim() || 'Nothing extra. Stay general and true.'}\n"""\n${all.length ? `There are ${all.length} photos, numbered 1 to ${all.length}.${blobs.length ? ` The first ${blobs.length} are attached in order.` : ''}` : 'There are no photos yet.'}\nStory types: ${PS.RECIPES.map((r) => `${r.id} (${r.about})`).join('; ')}\nGive each post a different story type where possible, a different audience over the series, and a different lead photo. Only pick beforeafter if the photos show both. Only pick client if a real quote was given.\nReply with only a JSON array of ${count} objects: {"title": "3 to 7 words", "recipe": "id", "audience": "homeowners, builders, designers or business", "angle": "two sentences: the one idea of this post and which facts to use", "photos": [photo numbers in order, best first, up to 8]}`, blobs.length ? { images: blobs } : {});
          const p2 = (Array.isArray(j) ? j : []).slice(0, count).map((x, i) => ({ title: PS.copy.clean(String(x.title || campaign)).slice(0, 90), recipe: PS.recipeById(x.recipe) ? x.recipe : SET[i].recipe, audience: x.audience in PS.ai.AUDIENCE ? x.audience : 'homeowners', angle: String(x.angle || ''), photos: [...new Set((Array.isArray(x.photos) ? x.photos : []).map((k) => all[Number(k) - 1]).filter(Boolean))] }));
          if (p2.length) plan = p2; say(`${plan.length} posts planned`, true);
        }
        const rows = plan.map((p) => row(p.title)); let made = 0;
        for (const [i, p] of plan.entries()) {
          if (halt) { rows[i]('Skipped'); continue; }
          rows[i](ai ? 'Writing…' : 'Building…'); const R = PS.recipeById(p.recipe), platforms = p.audience === 'homeowners' ? ['instagram', 'facebook'] : ['linkedin', 'instagram'];
          try {
            const r = ai ? await PS.ai.writeStory({ brief: `Project: ${campaign}. ${facts.value.trim()}\nThis post is one of a series. Its one idea: ${p.angle}`, recipe: p.recipe, audience: p.audience, photos: p.photos, platforms }) : { look: R.look, recipe: R.id, slides: PS.create.fromRecipe(R.id, p.photos), captions: {}, alt: [] };
            r.name = p.title; await PS.create.savePost(r, { format: R.format || 'ig_portrait', audience: p.audience, platforms, brief: facts.value.trim(), open: false, post: { date: D[i], time: '11:00', campaign, notes: p.angle } });
            made++; rows[i](new Date(D[i] + 'T12:00').toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }), true);
          } catch (e) { console.warn(e); rows[i](PS.ai.why(e)); if (e.code === 'rate_limited' || e.code === 'not_granted') halt = true; }
        }
        if (made) status.append(h('p', {}, `${made} posts are on the calendar as drafts. `, h('button', { class: 'btn', onclick: () => A.go('#planner') }, 'Open the planner')));
      } catch (e) { console.warn(e); toast(PS.ai.why(e), 6000); }
      go.disabled = plain.disabled = false; stop.hidden = true;
    }
    go.addEventListener('click', () => run(true)); plain.addEventListener('click', () => run(false));
    const f = (l, x) => h('label', {}, l, x);
    root.append(h('p', {}, 'You did the project once. Post about it for a month. Each post gets its own idea, photos, captions and date, and waits in the planner as a draft for you to check.'), h('div', { class: 'm-fields' }, f('Project', name), f('The story in your own words', facts), h('div', {}, h('span', { class: 'c-label' }, 'Photos'), photos.el), h('div', { class: 'two' }, h('div', {}, h('span', { class: 'c-label' }, 'How many'), n), h('div', {}, h('span', { class: 'c-label' }, 'How often'), g)), f('First post', start)), h('div', { class: 'cap-tools', style: 'margin-top:16px' }, go, plain, stop), status);
  }
  PS.TOOLS.unshift(['campaign', 'One project, a month of posts', 'calendar', tool]);
})();
