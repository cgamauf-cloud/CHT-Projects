/* CHT Canvas: the writing side. Platform rules, CHT voice, copy checks and every request to Claude. */
(function () {
  'use strict';
  const PS = window.PS;

  PS.PLATFORMS = [
    { id: 'instagram', name: 'Instagram', limit: 2200, fold: 125, tags: [8, 12], words: [80, 150],
      rule: 'Instagram caption. 80 to 150 words. First line is a hook that works alone: a feeling, a scene or a question. Never start with the company name or a hashtag. Then 2 to 4 short sentences that sell the transformation. Then one clear call to action (save, share, DM or visit). Blank line, then 8 to 12 hashtags including #ChicagolandHomeTheatre and #WhereDesignMeetsDesire plus category tags and 2 or 3 local tags.' },
    { id: 'facebook', name: 'Facebook', limit: 5000, fold: 250, tags: [3, 5], words: [100, 200],
      rule: 'Facebook post. 100 to 200 words. Audience is established homeowners aged 40 to 65. Warm, conversational, still polished. Open with a relatable scene or question, tell the small story, end with one call to action that invites a comment, a share or a message. 3 to 5 hashtags including #ChicagolandHomeTheatre.' },
    { id: 'linkedin', name: 'LinkedIn', limit: 3000, fold: 210, tags: [4, 7], words: [150, 250],
      rule: "LinkedIn post in the owner's first person voice (I, we), peer to peer. 150 to 250 words. Audience is custom home builders, developers, architects, landscape architects and interior designers, not homeowners. Hook with a specific observation from the field, share the insight, say why it matters to a builder or designer, end with a partnership minded call to action. One blank line between short paragraphs. 4 to 7 hashtags including #ChicagolandHomeTheatre and #AVIntegration." },
    { id: 'google', name: 'Google Business', limit: 1500, fold: 100, tags: [0, 0], words: [50, 100],
      rule: 'Google Business Profile update. 50 to 100 words. Local and useful. Mention the Chicago showroom or the suburb if given. One call to action such as call or visit. No hashtags. No phone numbers.' },
    { id: 'pinterest', name: 'Pinterest', limit: 500, fold: 60, tags: [2, 5], words: [30, 70],
      rule: 'Pinterest pin description. 30 to 70 words. Use natural phrases people search for when planning a room. 2 to 5 hashtags.' },
    { id: 'x', name: 'X', limit: 280, fold: 280, tags: [0, 2], words: [10, 45],
      rule: 'Post for X. Under 270 characters in total. One sharp thought. At most 2 hashtags.' },
  ];
  // Written alongside a post but not a place it is posted.
  PS.PLATFORMS.push(
    { id: 'tiktok', name: 'TikTok and Shorts', limit: 2200, fold: 90, tags: [3, 5], words: [15, 60],
      rule: 'Caption for a short vertical video on TikTok and YouTube Shorts. First line is a plain title under 60 characters that says what the viewer will see. Then one or two short sentences. 3 to 5 hashtags.' },
    { id: 'reel', name: 'Reel script', extra: true, limit: 4000, fold: 4000, tags: [0, 0], words: [60, 220],
      rule: 'A 20 to 30 second Reel script the team can film on a phone. Number 5 to 7 shots. For each: what to film, how long in seconds, the on screen words (6 words or fewer) and one line of voiceover. Start on the most beautiful finished moment. End on a quiet invitation. No hashtags.' },
    { id: 'email', name: 'Email', extra: true, limit: 5000, fold: 5000, tags: [0, 0], words: [70, 160],
      rule: 'A short email to past clients and partners. First line is "Subject: " and a subject under 45 characters, written like a person would. Second line is "Preview: " and one short line. Then 80 to 140 words, one story, one link placeholder written as (link). Sign off as the Chicagoland Home + Theatre team. No hashtags.' },
    { id: 'blog', name: 'Blog outline', extra: true, limit: 8000, fold: 8000, tags: [0, 0], words: [120, 500],
      rule: 'A blog post outline for the website. A title people would search for, a one sentence description under 155 characters, an opening paragraph, then 4 or 5 section headings with one or two sentences each, and three questions homeowners ask with short answers. No hashtags.' },
  );
  PS.PLATFORMS.push({ id: 'ad', name: 'Ad copy', extra: true, limit: 3000, fold: 3000, tags: [0, 0], words: [40, 170],
    rule: 'Copy for a paid ad on Facebook and Instagram. Give 3 options, numbered. Each option has three labelled lines: "Primary text:" (under 125 characters, the hook), "Headline:" (under 40 characters) and "Description:" (under 30 characters). After the options add one line that starts "Button:" and names the best fit of Learn more, Book now, Contact us or Get quote. No hashtags. No prices, discounts, deadlines or claims that cannot be proven.' });
  PS.SOCIAL = PS.PLATFORMS.filter((p) => !p.extra);
  PS.platform = (id) => PS.PLATFORMS.find((p) => p.id === id) || PS.PLATFORMS[0];

  const VOICE = `You write for Chicagoland Home + Theatre (CHT), a boutique luxury AV and smart home integration firm in Chicagoland (showroom: 3100 N Tripp Ave, Chicago). Tagline: "Where Design Meets Desire".
Voice: confident, knowledgeable, inspiring. Architectural Digest meets Wired. Short, powerful sentences. Story and experience first. Highlight ease, beauty and innovation.
Rules you never break:
- Lead with the transformation or the feeling, never with features, specs, channel counts or model numbers. Product names may appear late in a caption, never in a slide headline.
- No em dashes, en dashes, double hyphens or hyphens used as dashes. Write a new sentence instead.
- Nothing salesy or superlative: no "don't miss out", "limited time", "act now", "best in". Nothing weak: no "try to", "hopefully", "affordable".
- No emoji. No jargon up front.
- Always write the name as "Chicagoland Home + Theatre".
- Never invent facts. No made up client names, quotes, towns, prices, dates, awards, product models or results. If something is missing, write around it.`;

  // What the team has taught the writer on the Tools page.
  const voice = () => {
    const f = PS.store ? PS.store.setting('facts', '') : '', ex = PS.store ? PS.store.setting('examples', '') : '';
    return VOICE + (f ? `\n\nTrue facts about the company you may use when they fit:\n${f.slice(0, 6000)}` : '') + (ex ? `\n\nCaptions the team loves. Match their rhythm and warmth, never copy them:\n${ex.slice(0, 6000)}` : '');
  };

  /* ---------------- Copy tools ---------------- */
  // Turn dashes into full stops, the way the CHT writing rule asks.
  function clean(t) {
    if (!t) return t;
    let s = String(t);
    s = s.replace(/(\d)\s*[–—]\s*(\d)/g, '$1 to $2');
    s = s.replace(/^[ \t]*[-–—][ \t]+/gm, '• ');
    s = s.replace(/[ \t]*(?:—|–|--|(?<=\S) - (?=\S))[ \t]*(\S?)/g, (m, c) => (c ? '. ' + c.toUpperCase() : '.'));
    s = s.replace(/([.!?,:;])\. /g, '$1 ').replace(/\.\.(?!\.)/g, '.');
    return s.replace(/Chicagoland Home (?:and|&|\+)?\s*Theat(?:er|re)\b/gi, 'Chicagoland Home + Theatre');
  }
  const SALES = ["don't miss", 'dont miss', 'limited time', 'act now', 'hurry', 'best in', 'number one', '#1 ', 'world class', 'cutting edge', 'state of the art', 'state-of-the-art', 'game changer', 'special offer', 'discount', 'cheap', 'unbeatable', 'one stop shop', 'one-stop'];
  const WEAK = ['hopefully', 'try to', 'attempt to', 'affordable', 'we think', 'kind of', 'sort of', 'just want to'];
  const tagsOf = (t) => (t.match(/#[\p{L}\p{N}_]+/gu) || []);
  const wordsOf = (t) => t.replace(/#[\p{L}\p{N}_]+/gu, '').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

  // level: 'fix' must change, 'warn' worth a look, 'note' small
  function lint(text, platformId) {
    const out = [], t = text || '';
    if (!t.trim()) return out;
    const low = t.toLowerCase();
    if (/[—–]|--|\S - \S/.test(t)) out.push({ level: 'fix', msg: 'Contains a dash. CHT copy never uses dashes.', fix: 'dash' });
    const sale = SALES.filter((w) => low.includes(w));
    if (sale.length) out.push({ level: 'fix', msg: `Sounds salesy: “${sale[0].trim()}”.` });
    const weak = WEAK.filter((w) => new RegExp('\\b' + w + '\\b').test(low));
    if (weak.length) out.push({ level: 'warn', msg: `Weak phrase: “${weak[0]}”. Say it with confidence.` });
    if (/chicagoland home (?!\+)(and |& )?theat/i.test(t)) out.push({ level: 'fix', msg: 'Write the name as Chicagoland Home + Theatre.', fix: 'dash' });
    if (/\[[^\]]+\]/.test(t)) out.push({ level: 'fix', msg: `Still has a blank to fill in: ${t.match(/\[[^\]]+\]/)[0]}` });
    if (/\p{Extended_Pictographic}/u.test(t.replace(/[#*0-9©®™]/g, ''))) out.push({ level: 'warn', msg: 'Has an emoji. CHT posts go without.' });
    if (/^(at cht|we are proud|we're proud|chicagoland home)/i.test(t.trim())) out.push({ level: 'warn', msg: 'Starts with us, not with them. Open on a feeling or a scene.' });
    if (/^\s*#/.test(t)) out.push({ level: 'warn', msg: 'Starts with a hashtag.' });
    if (/\b\d+\.\d+(\.\d+)?\b(?!%)|\b\d+ (integrations|channels|watts|zones of)\b/i.test(t.split('\n')[0])) out.push({ level: 'warn', msg: 'The first line leads with a spec. Lead with the experience.' });
    if (platformId) {
      const P = PS.platform(platformId), n = tagsOf(t).length, w = wordsOf(t);
      if ([...t].length > P.limit) out.push({ level: 'fix', msg: `${[...t].length - P.limit} characters over the ${P.name} limit.` });
      if (n > P.tags[1]) out.push({ level: 'warn', msg: P.tags[1] ? `${n} hashtags. Aim for ${P.tags[0]} to ${P.tags[1]} on ${P.name}.` : `${P.name} posts do not use hashtags.` });
      else if (n < P.tags[0]) out.push({ level: 'note', msg: `${n} hashtags. Aim for ${P.tags[0]} to ${P.tags[1]}.` });
      if (w > P.words[1] * 1.25) out.push({ level: 'note', msg: `${w} words. ${P.name} reads best at ${P.words[0]} to ${P.words[1]}.` });
      const first = t.trim().split('\n')[0];
      if (platformId === 'instagram' && [...first].length > P.fold) out.push({ level: 'note', msg: 'The first line is longer than what shows before “more”.' });
    }
    return out;
  }
  PS.copy = { clean, lint, tagsOf, wordsOf };

  /* ---------------- Claude ---------------- */
  let samplerP, limitsP;
  const sampler = () => (samplerP ??= window.claude && window.claude.use ? window.claude.use('sample').catch(() => null) : Promise.resolve(null));
  const limits = async () => { const s = await sampler(); if (!s || !s.limits) return {}; return (limitsP ??= s.limits().catch(() => ({}))); };
  const why = (e) => ({
    not_granted: 'Claude was not allowed for this page. Reload to be asked again.',
    rate_limited: e && e.reason === 'usage_limit' ? 'You have reached your Claude usage limit for now.' : 'Claude is busy. Wait a moment and try again.',
    sampling_disabled: 'Claude is not available on this account.', invalid_json: 'The answer came back incomplete. Try again.', session_expired: 'Sign in to Claude again.',
    refused: 'Claude declined that request. Try different wording.', image_rejected: 'One of the photos could not be read.', cancelled: '',
  }[e && e.code] ?? 'Claude could not answer right now. Try again.');

  async function ask(prompt, opts = {}) {
    const s = await sampler();
    if (!s) throw { code: 'offline' };
    const r = await s(`${voice()}\n\n${prompt}`, { cache: false, ...opts });
    return { ...r, text: clean(r.text.trim()) };
  }
  async function askJson(prompt, opts = {}) {
    const s = await sampler();
    if (!s) throw { code: 'offline' };
    return s.json(`${voice()}\n\n${prompt}`, { cache: false, ...opts });
  }

  async function photoBlob(src, max = 900) {
    const im = await PS.loadImage(PS.resolveSrc(src));
    if (!im) return null;
    const s = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    return new Promise((r) => c.toBlob(r, 'image/jpeg', 0.82));
  }

  const KINDS = { cover: 1, photo: 1, split: 1, pair: 1, statement: 1, quote: 1, list: 1, plan: 1, close: 1 };
  const SLIDE_SPEC = `Slide kinds:
- cover: first slide. kicker (1 to 4 words), headline (3 to 9 words). Needs a photo.
- photo: full photo with one line. headline only (5 to 14 words). Needs a photo.
- split: photo plus words. kicker, headline (3 to 8 words), body (one sentence, under 20 words). Needs a photo.
- pair: two photos. labels (two, one or two words each), headline (3 to 8 words). Use photo and photo2.
- statement: words only. headline (6 to 16 words).
- quote: a real client quote you were given, never invented. headline is the quote, body is the attribution.
- list: words only. kicker, headline, items (3 or 4 short sentences).
- plan: a floor plan or drawing with numbered dots. kicker, headline, body like "1. Speakers  2. Screens  3. Closet".
- close: last slide. headline (3 to 8 words) and body (one calm invitation, under 12 words).
Rules: sentence case, one idea per slide, 25 words or fewer on any slide, slide 2 is a strong photo slide, never a text setup. Kickers have no punctuation.`;

  // Accept only what the layout engine understands.
  function toSlides(raw, photos = []) {
    const used = new Set();
    const pick = (v) => { const i = Number(v) - 1; if (Number.isInteger(i) && photos[i]) { used.add(i); return { src: photos[i] }; } return undefined; };
    const str = (v, n) => (typeof v === 'string' && v.trim() ? clean(v.trim()).slice(0, n) : undefined);
    const slides = (Array.isArray(raw) ? raw : []).filter((s) => s && typeof s === 'object').slice(0, 20).map((s) => ({
      kind: KINDS[s.kind] ? s.kind : 'split', kicker: str(s.kicker, 60), headline: str(s.headline, 220), body: str(s.body, 320),
      items: Array.isArray(s.items) ? s.items.map((x) => str(x, 200)).filter(Boolean).slice(0, 5) : undefined,
      labels: Array.isArray(s.labels) ? s.labels.map((x) => str(x, 24)).slice(0, 2) : undefined,
      photo: pick(s.photo), photo2: pick(s.photo2),
    }));
    return fillPhotos(slides, photos, used);
  }
  const wants = (s) => !['statement', 'list', 'close', 'quote'].includes(s.kind);
  function fillPhotos(slides, photos, used = new Set()) {
    const left = photos.map((_, i) => i).filter((i) => !used.has(i));
    for (const s of slides) {
      if (wants(s) && !(s.photo && s.photo.src) && left.length) s.photo = { src: photos[left.shift()] };
      if (s.kind === 'pair' && !(s.photo2 && s.photo2.src) && left.length) s.photo2 = { src: photos[left.shift()] };
    }
    return slides;
  }

  const AUDIENCE = { homeowners: 'Luxury homeowners planning or living in a high end home.', builders: 'Custom home builders and developers.', designers: 'Interior designers and architects.', business: 'Restaurant, hospitality and commercial owners.' };

  async function writeStory({ brief, recipe, look, audience = 'homeowners', slides: count, photos = [], platforms = ['instagram', 'facebook', 'linkedin'] }, opts = {}) {
    const R = recipe && PS.recipeById(recipe);
    const lim = await limits();
    const blobs = lim.images && photos.length ? (await Promise.all(photos.slice(0, lim.images.maxCount).map((p) => photoBlob(p)))).filter(Boolean) : [];
    const names = photos.map((p, i) => { const u = p.startsWith('upload:') && PS.uploads.get(p.slice(7)); return `${i + 1}. ${u ? u.name : 'photo'}`; }).join('\n');
    const prompt = `Write a complete social media post as slides plus captions.

The brief from the CHT team:
"""
${brief || 'No extra detail given. Keep the copy general and true.'}
"""
Audience: ${AUDIENCE[audience] || AUDIENCE.homeowners}
${R ? `Story type: ${R.name}. ${R.about}\nFollow this slide order as a guide: ${R.slides.map((s) => s.kind).join(', ')}.\nExample of the tone (do not copy it): ${R.slides.map((s) => s.headline).join(' / ')}` : `Choose the story type that fits best. Options: ${PS.RECIPES.filter((r) => !r.format).map((r) => `${r.id} (${r.about})`).join('; ')}.`}
Number of slides: ${count || (R ? R.slides.length : '6 to 8')}.
${photos.length ? `There are ${photos.length} photos, numbered in this order:\n${names}\n${blobs.length ? `The first ${blobs.length} are attached in that order. Look at them. Put the strongest finished room on the cover and match every slide's words to what its photo really shows.` : ''}\nRefer to photos by number. Use each photo at most once.` : 'No photos were given. Leave photo out. The team will add them.'}

${SLIDE_SPEC}

Captions to write, each following its own rule:
${platforms.map((p) => `- ${p}: ${PS.platform(p).rule}`).join('\n')}

Reply with only one JSON object in this shape:
{"name": "short working title", "recipe": "story type id", "look": "cinema, gallery or studio", "slides": [{"kind": "cover", "kicker": "...", "headline": "...", "body": "...", "items": ["..."], "labels": ["..."], "photo": 1, "photo2": 2, "alt": "plain description of the photo for blind readers, under 20 words"}], "captions": {${platforms.map((p) => `"${p}": "..."`).join(', ')}}}
Leave out fields a slide does not use. look: ${look ? `use "${look}"` : 'cinema for evening scenes, theaters and reveals; gallery for bright homes, products and client stories; studio for builder and education posts'}.`;
    const j = await askJson(prompt, { ...(blobs.length ? { images: blobs } : {}), ...opts });
    const slides = toSlides(j && j.slides, photos);
    if (!slides.length) throw { code: 'invalid_json' };
    const captions = {};
    for (const p of platforms) if (j.captions && typeof j.captions[p] === 'string') captions[p] = clean(j.captions[p].trim());
    return { name: clean(String(j.name || 'New post')).slice(0, 80), look: look || (PS.LOOKS[j.look] ? j.look : 'cinema'), recipe: PS.recipeById(j.recipe) ? j.recipe : recipe, slides, captions, alt: (j.slides || []).map((s) => (s && typeof s.alt === 'string' ? clean(s.alt).slice(0, 240) : '')) };
  }

  const designText = (d) => d.pages.map((pg, i) => {
    const t = pg.elements.filter((e) => e.type === 'text' && !e.hidden && !/^(num|n\d|dotn\d)$/.test(e.role || '')).sort((a, b) => a.y - b.y || a.x - b.x).map((e) => e.text.replace(/\s+/g, ' ').trim()).filter(Boolean);
    return t.length ? `Slide ${i + 1}: ${t.join(' | ')}` : '';
  }).filter(Boolean).join('\n');

  // Apply a reviewer's note: only words change, only where the note asks. Changes d in place, returns new captions.
  async function revise(d, post, note) {
    const T = []; d.pages.forEach((pg, i) => pg.elements.forEach((e) => { if (e.type === 'text' && !e.hidden && !(pg.slide && pg.slide.kind === 'quote' && e.role === 'headline') && !/^(num|n\d|dotn\d)$/.test(e.role || '')) T.push({ i, e }); }));
    const caps = Object.fromEntries(Object.entries((post && post.captions) || {}).filter(([, v]) => v));
    const j = await askJson(`A reviewer looked at a finished post and asked for a change. Make that change and leave everything else exactly as it is. Never invent facts. Never change a client's quoted words.\n\nText on the slides:\n${JSON.stringify(T.map((t, k) => ({ id: k, slide: t.i + 1, part: (t.e.role || 'text').replace(/\d/, ''), text: t.e.text })))}\n\nCaptions:\n${JSON.stringify(caps)}\nRules: ${Object.keys(caps).map((k) => PS.platform(k).name + ': ' + PS.platform(k).rule).join(' ')}\n\nThe reviewer's note: "${note}"\n\nIf the note asks for something words cannot do, such as a different photo, leave the words alone and say so in "left". Keep slide text about as long as it is now.\nReply with only {"slides": [{"id": 0, "text": "new text"}], "captions": {"platform": "full new caption"}, "left": "one short sentence, or empty"}. List only what changed.`);
    const clean = d.pages.map((_, i) => PS.story.untouched(d, i)), hit = new Set(); let n = 0;
    for (const x of Array.isArray(j.slides) ? j.slides : []) { const t = T[Number(x.id)], v = PS.copy.clean(String(x.text || '')).trim(); if (t && v && v !== t.e.text) { t.e.text = v; PS.fitText(t.e); hit.add(t.i); n++; } }
    if (hit.size && clean.some(Boolean)) { const L = PS.story.relayout(d); for (const i of hit) if (clean[i]) d.pages[i] = L[i]; }
    const out = {};
    for (const [k, v] of Object.entries(j.captions || {})) if (caps[k] && v && PS.copy.clean(String(v)) !== caps[k]) { out[k] = PS.copy.clean(String(v)); n++; }
    return { captions: out, n, left: String(j.left || '').slice(0, 200) };
  }

  PS.ai = { revise, sampler, limits, why, ask, askJson, writeStory, toSlides, fillPhotos, photoBlob, designText, AUDIENCE, SLIDE_SPEC, VOICE };
})();
