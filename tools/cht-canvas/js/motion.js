/* CHT Canvas: turns a design into a short video. Photos drift slowly, words rise in, slides dissolve.
   Frames are drawn on a canvas and recorded by the browser in real time. */
(function () {
  'use strict';
  const PS = window.PS, A = PS.app, { h, icon, toast } = A;
  const UNDER = /^(paper|grid)$/, OVER = /^(shade|shadetop|border)$/;
  const ease = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
  const isLogo = (e) => /^(brand:(primary|white|blue|black)|logo)/.test(String(e.src || ''));

  // Split a slide into what stays still, what drifts and what rises in.
  async function layersOf(pg, w, hh, scale) {
    const els = pg.elements.filter((e) => !e.hidden);
    const canvas = (elements, background = { color: null }) => PS.renderToCanvas({ width: w, height: hh, background, elements }, scale);
    if (!els.some((e) => e.role)) return { flat: await canvas(els, pg.background) };
    const photos = els.filter((e) => e.type === 'image' && /^photo2?$/.test(e.role || '') && !e.rotation);
    const under = els.filter((e) => UNDER.test(e.role || '')), over = els.filter((e) => OVER.test(e.role || ''));
    const words = els.filter((e) => !photos.includes(e) && !under.includes(e) && !over.includes(e));
    const P = [];
    for (const e of photos) P.push({ x: e.x * scale, y: e.y * scale, w: e.w * scale, h: e.h * scale, c: await PS.renderToCanvas({ width: e.w, height: e.h, background: { color: null }, elements: [{ ...e, x: 0, y: 0 }] }, scale) });
    return { base: await canvas(under, pg.background), photos: P, over: over.length ? await canvas(over) : null, words: await canvas(words), still: words.filter(isLogo).length === words.length };
  }

  const secondsFor = (pg, pace) => {
    const n = pg.elements.filter((e) => e.type === 'text' && !/^(num|n\d|dotn\d)$/.test(e.role || '')).reduce((a, e) => a + e.text.split(/\s+/).length, 0);
    return Math.max(2.2, Math.min(7, 1.6 + n / 3.2)) * pace;
  };

  async function prepare(d, { scale, pace }) {
    const L = [];
    for (let i = 0; i < d.pages.length; i++) L.push({ ...(await layersOf(d.pages[i], d.width, d.height, scale)), secs: secondsFor(d.pages[i], pace), dir: i % 2 ? -1 : 1 });
    let t = 0; for (const l of L) { l.start = t; t += l.secs; }
    return { L, total: t, w: Math.round(d.width * scale), h: Math.round(d.height * scale) };
  }
  function drawSlide(ctx, l, t, W, H, move) {
    const k = Math.max(0, Math.min(1.15, t / l.secs));
    const zoom = move ? (l.dir > 0 ? 1.02 + 0.07 * k : 1.09 - 0.07 * k) : 1;
    if (l.flat) { ctx.drawImage(l.flat, 0, 0, W, H); return; }
    ctx.drawImage(l.base, 0, 0);
    for (const p of l.photos) { ctx.save(); ctx.beginPath(); ctx.rect(p.x, p.y, p.w, p.h); ctx.clip(); const w = p.w * zoom, h2 = p.h * zoom; ctx.drawImage(p.c, p.x - (w - p.w) / 2, p.y - (h2 - p.h) / 2, w, h2); ctx.restore(); }
    if (l.over) ctx.drawImage(l.over, 0, 0);
    const a = ease((t - 0.25) / 0.7), g = ctx.globalAlpha;
    ctx.globalAlpha = g * a; ctx.drawImage(l.words, 0, move ? (1 - a) * H * 0.018 : 0); ctx.globalAlpha = g;
  }
  const FADE = 0.5;
  function frame(ctx, M, t, move) {
    const { L, w, h: H } = M;
    let i = L.findIndex((l) => t < l.start + l.secs); if (i < 0) i = L.length - 1;
    const l = L[i], lt = t - l.start;
    ctx.globalAlpha = 1;
    if (i && lt < FADE) { drawSlide(ctx, L[i - 1], L[i - 1].secs + lt, w, H, move); ctx.globalAlpha = lt / FADE; }
    // The incoming slide is composed on its own so its layers fade as one picture.
    if (ctx.globalAlpha < 1) { M.tmp ??= Object.assign(document.createElement('canvas'), { width: w, height: H }); const x = M.tmp.getContext('2d'); x.globalAlpha = 1; x.clearRect(0, 0, w, H); drawSlide(x, l, lt, w, H, move); ctx.drawImage(M.tmp, 0, 0); ctx.globalAlpha = 1; } else drawSlide(ctx, l, lt, w, H, move);
  }

  const mime = () => ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m));

  async function record(canvas, M, { move, music, onProgress, signal, draw = (ctx, t) => frame(ctx, M, t, move), sounds = null, voice = null }) {
    const type = mime();
    if (!type || !canvas.captureStream) throw new Error('This browser cannot record video. Chrome or Safari can.');
    const ctx = canvas.getContext('2d'), stream = canvas.captureStream(30);
    let ac = null, src = null;
    if (music || sounds || voice) { ac = new AudioContext(); await ac.resume(); }
    const out = ac && ac.createMediaStreamDestination();
    if (sounds) sounds(ac, out);
    let say = null;
    if (voice) {
      say = ac.createBufferSource(); say.buffer = await ac.decodeAudioData(await voice.arrayBuffer());
      const v = ac.createGain(); v.gain.value = 1.2; say.connect(v); v.connect(out);
    }
    if (music) {
      const buf = await ac.decodeAudioData(await music.arrayBuffer());
      const g = ac.createGain(), loud = voice ? 0.18 : sounds ? 0.35 : 0.9;
      src = ac.createBufferSource(); src.buffer = buf; src.loop = buf.duration < M.total; src.connect(g); g.connect(out);
      g.gain.setValueAtTime(0.0001, ac.currentTime); g.gain.linearRampToValueAtTime(loud, ac.currentTime + 0.4);
      g.gain.setValueAtTime(loud, ac.currentTime + Math.max(0.5, M.total - 1.5)); g.gain.linearRampToValueAtTime(0.0001, ac.currentTime + M.total);
    }
    if (out) stream.addTrack(out.stream.getAudioTracks()[0]);
    const chunks = [], rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 12e6, audioBitsPerSecond: 160e3 });
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const ended = new Promise((r) => (rec.onstop = r));
    try {
    await draw(ctx, 0);
    rec.start(500); if (src) src.start(); if (say) say.start(ac.currentTime + 0.3);
    const t0 = performance.now();
    await new Promise((res, rej) => {
      const tick = () => {
        try {
          const t = (performance.now() - t0) / 1000;
          if (t >= M.total || signal.aborted) { res(); return; }
          draw(ctx, t); onProgress(t / M.total);
        } catch (e) { rej(e); return; }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    rec.stop(); await ended;
    } finally {
      if (rec.state !== 'inactive') rec.stop();
      if (src) { try { src.stop(); } catch (e) { /* already over */ } }
      if (say) { try { say.stop(); } catch (e) { /* already over */ } }
      if (ac) ac.close().catch(() => {});
      stream.getTracks().forEach((t) => t.stop());
    }
    if (signal.aborted) return null;
    return new Blob(chunks, { type: type.split(';')[0] });
  }

  async function dialog(d) {
    A.stopEditing();
    const story = PS.formatById('story');
    const st = { size: d.height / d.width > 1.6 ? 'same' : 'story', pace: 1, move: true, music: null };
    const canvas = h('canvas', { class: 'mv-canvas' }), info = h('p', { class: 'hint' }, 'Preparing…'), bar = h('div', { class: 'mv-bar' }, h('i', {}));
    let M = null, raf = 0, t0 = 0, alive = true, busy = false, seq = 0;
    const loop = () => { if (!alive || busy) return; if (M) { const t = ((performance.now() - t0) / 1000) % (M.total + 0.6); frame(canvas.getContext('2d'), M, Math.min(t, M.total - 0.01), st.move); bar.firstChild.style.width = Math.min(100, t / M.total * 100) + '%'; } raf = requestAnimationFrame(loop); };
    const load = async () => {
      const my = ++seq; M = null; info.textContent = 'Preparing…';
      const v = st.size === 'story' ? PS.post.variant(d, story) : d;
      const m = await prepare(v, { scale: Math.min(1, 1080 / Math.min(v.width, v.height)), pace: st.pace });
      if (my !== seq) return;
      canvas.width = m.w - (m.w % 2); canvas.height = m.h - (m.h % 2); M = m; t0 = performance.now();
      const mp4 = (mime() || '').startsWith('video/mp4;codecs=avc1');
      info.textContent = `${Math.round(m.total)} seconds, ${canvas.width} × ${canvas.height}. ${mp4 ? 'Saves as MP4, ready for Reels.' : 'This browser cannot make the kind of MP4 Instagram needs. Open the page in a current Chrome, Edge or Safari for that.'}`;
    };
    const radio = (label, opts, get, set) => h('div', {}, h('span', { class: 'c-label' }, label), PS.create.chipRow(opts, (i) => get() === i, (i) => { set(i); load(); }));
    const file = h('input', { type: 'file', accept: 'audio/*', hidden: true }), mname = h('span', { class: 'hint' }, 'No music. You can also add a sound inside Instagram.');
    file.addEventListener('change', () => { st.music = file.files[0] || null; mname.textContent = st.music ? st.music.name : 'No music'; });
    const go = h('button', { class: 'btn primary block', html: icon('play', 16) + 'Record the video' }), stop = h('button', { class: 'btn block', hidden: true }, 'Stop');
    let ctl = null;
    go.addEventListener('click', async () => {
      if (!M) return;
      busy = true; cancelAnimationFrame(raf); go.hidden = true; stop.hidden = false; ctl = new AbortController();
      info.textContent = 'Recording. Keep this tab in front until it finishes.';
      try {
        const blob = await record(canvas, M, { move: st.move, music: st.music, signal: ctl.signal, onProgress: (x) => (bar.firstChild.style.width = x * 100 + '%') });
        if (blob) { const ok = await A.downloadBlob(blob, A.safeName(d.name) + (blob.type.includes('mp4') ? '.mp4' : '.webm')); info.textContent = ok ? 'Saved.' : 'Not saved.'; } else info.textContent = 'Stopped.';
      } catch (e) { console.error(e); info.textContent = 'Could not record: ' + e.message; }
      busy = false; go.hidden = false; stop.hidden = true; t0 = performance.now(); loop();
    });
    stop.addEventListener('click', () => ctl.abort());
    const body = h('div', { class: 'mv' }, h('div', { class: 'mv-l' }, canvas, bar), h('div', { class: 'mv-r m-fields' },
      radio('Shape', [['story', 'Reel, 9:16'], ['same', 'Same as the design']], () => st.size, (v) => (st.size = v)),
      radio('Pace', [[0.75, 'Quick'], [1, 'Natural'], [1.35, 'Slow']], () => st.pace, (v) => (st.pace = v)),
      radio('Movement', [[true, 'Gentle drift'], [false, 'Still']], () => st.move, (v) => (st.move = v)),
      h('div', {}, h('span', { class: 'c-label' }, 'Music'), h('button', { class: 'btn', onclick: () => file.click() }, 'Choose an audio file'), file, ' ', mname, h('p', { class: 'hint' }, 'Use only music you have the rights to.')), info, go, stop));
    load().catch((e) => { console.error(e); info.textContent = 'Could not prepare the video.'; }); loop();
    await A.modal({ title: 'Make a video', body, wide: true, actions: [{ label: 'Close', value: null }] });
    alive = false; cancelAnimationFrame(raf); if (ctl) ctl.abort();
  }
  A.HOOKS.more.push((item) => item('play', 'Make a video or Reel', () => dialog(A.S.design)));
  A.HOOKS.download.push((close) => h('button', { class: 'btn block', style: 'margin-top:8px', html: icon('play', 16) + 'Make a video or Reel', onclick: () => { close(); dialog(A.S.design); } }));
  A.HOOKS.download.push((close) => h('button', { class: 'btn block', style: 'margin-top:8px', html: icon('layers', 16) + 'Post package, all sizes', onclick: () => { close(); PS.post.packageDialog(A.S.design, PS.post.postOf(A.S.design)); } }));
  PS.motion = { prepare, frame, record, dialog, mime };
})();
