/* CHT Canvas: phone clips and photos into one branded Reel. Opening title, words on each clip, closing card. */
(function () {
  'use strict';
  const PS = window.PS, A = PS.app, { h, icon, toast } = A;
  const W = 1080, H = 1920, FADE = 0.35;
  const cover = (ctx, m, w, hh, z = 1) => { const s = Math.max(W / w, H / hh) * z; ctx.drawImage(m, (W - w * s) / 2, (H - hh * s) / 2, w * s, hh * s); };

  // The words of a slide on a clear canvas, laid out by the same engine as the carousels.
  async function wordsLayer(slide, i, n, look) {
    const pg = PS.story.render(Array.from({ length: n }, (_, j) => (j === i ? slide : { kind: 'photo' })), { look, w: W, h: H, numbers: false })[i];
    return PS.renderToCanvas({ width: W, height: H, background: slide.kind === 'close' ? pg.background : { color: null }, elements: PS.prepareElements(pg.elements.filter((e) => e.role !== 'photo')) }, 1);
  }

  function tool(root) {
    let clips = [], busy = false, playing = null, ctl = null;
    const st = { sound: true, music: null, voice: null, voiceLen: 0 }; let vname;
    const file = h('input', { type: 'file', accept: 'video/*,image/*', multiple: true, hidden: true }), mfile = h('input', { type: 'file', accept: 'audio/*', hidden: true });
    const title = h('input', { class: 'w-input', placeholder: 'For example: The room before the room' }), kick = h('input', { class: 'w-input', placeholder: 'For example: On site today' });
    const end = h('input', { class: 'w-input', value: 'Thinking about your own space?' }), end2 = h('input', { class: 'w-input', value: 'Send us a message.' });
    const list = h('div', { class: 'clip-list' }), canvas = h('canvas', { width: W, height: H, class: 'mv-canvas' }), bar = h('div', { class: 'mv-bar' }, h('i', {})), info = h('p', { class: 'hint' }), mname = h('span', { class: 'hint' }, 'No music');
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0B0B0C'; ctx.fillRect(0, 0, W, H);

    async function openClip(url) {
      const v = Object.assign(document.createElement('video'), { src: url, playsInline: true, preload: 'auto', muted: true });
      const ok = await new Promise((r) => { v.onloadeddata = () => r(true); v.onerror = () => r(false); setTimeout(() => r(v.readyState >= 2), 9000); });
      return ok ? v : null;
    }
    async function add(files) {
      for (const f of files) {
        const url = URL.createObjectURL(f), c = { name: f.name, url, words: '', start: 0, secs: 3, sound: true };
        if (f.type.startsWith('image/')) { c.img = await PS.loadImage(url); if (!c.img) { toast('Could not read ' + f.name); continue; } } else {
          const v = await openClip(url);
          if (!v) { toast(`${f.name} uses a video format this browser cannot play. On iPhone, set Camera to Most Compatible.`, 6000); continue; }
          c.v = v; c.len = isFinite(v.duration) ? v.duration : 60; c.secs = Math.min(3.5, Math.round(c.len * 10) / 10);
        }
        clips.push(c); draw();
      }
      show(0);
    }
    file.addEventListener('change', () => { add([...file.files]); file.value = ''; }); mfile.addEventListener('change', () => { st.music = mfile.files[0] || null; mname.textContent = st.music ? st.music.name : 'No music'; });
    const total = () => clips.reduce((a, c) => a + c.secs, 0) + (end.value.trim() ? 2.8 : 0);
    function draw() {
      list.innerHTML = '';
      clips.forEach((c, i) => {
        const num = (k, label, max) => { const inp = h('input', { type: 'number', class: 'w-input', min: k === 'secs' ? 0.8 : 0, max, step: 0.5, value: c[k], 'aria-label': `${label} for ${c.name}` }); inp.addEventListener('change', () => { c[k] = Math.max(k === 'secs' ? 0.8 : 0, Math.min(+inp.value || 0, max)); if (c.v) { c.start = Math.min(c.start, Math.max(0, c.len - 0.8)); c.secs = Math.min(c.secs, Math.round((c.len - c.start) * 10) / 10); } inp.value = c[k]; sums(); show(i); }); return h('label', {}, label, inp); };
        const words = h('input', { class: 'w-input', value: c.words, placeholder: i ? 'Words on this clip (optional)' : 'Uses the opening title', disabled: !i && !!title.value.trim(), 'aria-label': 'Words for ' + c.name }); words.addEventListener('change', () => { c.words = words.value; show(i); });
        const mv = (d) => { const [x] = clips.splice(i, 1); clips.splice(i + d, 0, x); draw(); show(i + d); };
        list.append(h('div', { class: 'clip' }, h('button', { class: 'clip-n', title: 'Show this one', onclick: () => show(i) }, String(i + 1)), h('div', { class: 'clip-m' }, h('b', {}, c.name), words, h('div', { class: 'clip-t' }, c.v ? num('start', 'Start at', Math.max(0, c.len - 0.8)) : null, num('secs', 'Seconds', c.v ? c.len : 12))), h('div', { class: 'clip-a' }, h('button', { class: 'linkbtn', disabled: !i, 'aria-label': 'Move up', onclick: () => mv(-1) }, '↑'), h('button', { class: 'linkbtn', disabled: i === clips.length - 1, 'aria-label': 'Move down', onclick: () => mv(1) }, '↓'), h('button', { class: 'linkbtn', 'aria-label': 'Remove', onclick: () => { URL.revokeObjectURL(c.url); clips.splice(i, 1); draw(); } }, '✕'))));
      });
      sums();
    }
    const sums = () => {
      const first = list.querySelector('.clip-m .w-input'); if (first) first.disabled = !!title.value.trim();
      info.textContent = clips.length ? `${total().toFixed(1)} seconds in all.${total() > 90 ? ' Instagram recommends Reels under 90 seconds.' : ''}${st.voice && st.voiceLen + 0.3 > total() ? ` The voice is ${st.voiceLen.toFixed(1)} seconds, so its end would be cut off. Give the clips more time.` : ''}` : '';
      go.disabled = play.disabled = !clips.length;
    };
    async function layers() {
      const out = [], n = clips.length + 1;
      for (const [i, c] of clips.entries()) {
        const s = i === 0 && title.value.trim() ? { kind: 'cover', kicker: kick.value.trim() || undefined, scale: 1.2, headline: title.value.trim() } : c.words.trim() ? { kind: 'photo', scale: 1.45, headline: c.words.trim() } : null;
        out.push(s ? await wordsLayer(s, i, n, 'cinema') : null);
      }
      out.push(end.value.trim() ? await wordsLayer({ kind: 'close', headline: end.value.trim(), body: end2.value.trim() || undefined }, n - 1, n, 'cinema') : null);
      return out;
    }
    const seek = (v, t) => new Promise((r) => { if (Math.abs(v.currentTime - t) < 0.02) return r(); v.onseeked = r; v.currentTime = t; setTimeout(r, 2500); });
    const paint = (c, t) => { ctx.fillStyle = '#0B0B0C'; ctx.fillRect(0, 0, W, H); if (c.v) cover(ctx, c.v, c.v.videoWidth, c.v.videoHeight); else cover(ctx, c.img, c.img.naturalWidth, c.img.naturalHeight, 1.02 + 0.06 * (t / c.secs)); };
    async function show(i) { if (busy || playing || !clips[i]) return; const c = clips[i]; if (c.v) await seek(c.v, c.start); paint(c, 0); const L = await layers(); if (L[i]) ctx.drawImage(L[i], 0, 0); }
    async function player() {
      const C = [...clips], L = await layers(), E = L[C.length], T = [];
      let t = 0; for (const c of C) { T.push(t); t += c.secs; }
      for (const c of C) if (c.v) { c.v.pause(); await seek(c.v, c.start); }
      let cur = -1;
      const draw2 = (x, time) => {
        let i = T.length - 1; while (i > 0 && time < T[i]) i--;
        const over = time >= t;
        if (i !== cur && !over) { if (C[cur] && C[cur].v) { const old = C[cur].v; setTimeout(() => old.pause(), FADE * 1000); } cur = i; if (C[i].v) C[i].v.play().catch(() => {}); }
        const c = C[i], lt = time - T[i];
        if (!over || time - t < FADE) { paint(c, Math.min(lt, c.secs)); if (L[i]) { x.globalAlpha = Math.min(1, Math.max(0, (lt - 0.15) / 0.45)) * (over ? 1 : 1); x.drawImage(L[i], 0, 0); x.globalAlpha = 1; } }
        if (over) { if (c.v && !c.v.paused) c.v.pause(); if (E) { x.globalAlpha = Math.min(1, (time - t) / FADE); x.drawImage(E, 0, 0); x.globalAlpha = 1; } }
      };
      return { draw: draw2, total: t + (E ? 2.8 : 0) };
    }
    const lock = (on) => { for (const x of root.querySelectorAll('.m-fields > :not(.cap-tools:last-child)')) x.inert = on; };
    const stopAll = () => clips.forEach((c) => c.v && c.v.pause());
    const play = h('button', { class: 'btn', disabled: true }, 'Play'), go = h('button', { class: 'btn primary', disabled: true, html: icon('play', 16) + 'Record the Reel' }), stop = h('button', { class: 'btn', hidden: true }, 'Stop');
    play.addEventListener('click', async () => {
      if (playing) { playing.on = false; return; }
      const me = (playing = { on: true }); play.textContent = 'Stop'; let P; const end = () => { stopAll(); playing = null; play.textContent = 'Play'; };
      try { P = await player(); } catch (e) { console.warn(e); end(); toast('One of these clips would not play. Remove it and try again.', 5000); return; }
      const t0 = performance.now();
      const tick = () => { const t = (performance.now() - t0) / 1000; if (!me.on || t > P.total || !canvas.isConnected) { end(); return; } try { P.draw(ctx, t); } catch (e) { console.warn(e); end(); return; } bar.firstChild.style.width = t / P.total * 100 + '%'; requestAnimationFrame(tick); }; tick();
    });
    go.addEventListener('click', async () => {
      if (playing) { playing.on = false; await new Promise((r) => setTimeout(r, 100)); }
      busy = true; lock(true); go.hidden = play.hidden = true; stop.hidden = false; ctl = new AbortController(); info.textContent = 'Recording. Keep this tab in front until it finishes.';
      try {
        // A clip's sound can be tapped once per player, so each recording starts with fresh players.
        for (const c of clips) if (c.v) c.v = (await openClip(c.url)) || c.v;
        const P = await player();
        const useSound = st.sound && clips.some((c) => c.v);
        const blob = await PS.motion.record(canvas, { total: P.total }, { draw: P.draw, music: st.music, voice: st.voice, signal: ctl.signal, onProgress: (x) => (bar.firstChild.style.width = x * 100 + '%'),
          // Clip sound goes into the recording only, so the page itself stays quiet.
          sounds: useSound ? (ac, out) => { for (const c of clips) if (c.v) { try { ac.createMediaElementSource(c.v).connect(out); c.v.muted = false; } catch (e) { console.warn('clip sound', e); } } } : null });
        if (blob) info.textContent = (await A.downloadBlob(blob, `${A.safeName(title.value || 'cht-reel')}.${blob.type.includes('mp4') ? 'mp4' : 'webm'}`)) ? 'Saved.' : 'Not saved.'; else info.textContent = 'Stopped.';
      } catch (e) { console.error(e); info.textContent = 'Could not record: ' + e.message; }
      stopAll(); clips.forEach((c) => c.v && (c.v.muted = true)); busy = false; lock(false); go.hidden = play.hidden = false; stop.hidden = true;
    });
    stop.addEventListener('click', () => ctl.abort());
    for (const i of [title, kick, end, end2]) i.addEventListener('change', () => { sums(); show(0); });
    const ideas = h('button', { class: 'btn', html: icon('sparkle', 16) + 'Suggest the words' });
    ideas.addEventListener('click', async () => {
      if (!clips.length) { toast('Add some clips first.'); return; }
      const lim = await PS.ai.limits(); if (!(await PS.ai.sampler())) { toast('Suggestions work when this page is open inside Claude.', 5000); return; }
      ideas.disabled = true; ideas.textContent = 'Watching the clips…';
      try {
        const imgs = [];
        if (lim.images) for (const c of clips.slice(0, lim.images.maxCount)) { if (c.v) await seek(c.v, c.start + Math.min(1, c.secs / 2)); const k = document.createElement('canvas'), w = c.v ? c.v.videoWidth : c.img.naturalWidth, hh = c.v ? c.v.videoHeight : c.img.naturalHeight, s = Math.min(1, 700 / Math.max(w, hh)); k.width = w * s; k.height = hh * s; k.getContext('2d').drawImage(c.v || c.img, 0, 0, k.width, k.height); imgs.push(await new Promise((r) => k.toBlob(r, 'image/jpeg', 0.8))); }
        const j = await PS.ai.askJson(`Write the on screen words for a short Reel made of ${clips.length} clips, in order.${imgs.length ? ' One frame from each clip is attached.' : ''} The words tell one small story across the clips. Title: 3 to 7 words. Kicker: 1 to 3 words. Each clip: 3 to 8 words, or an empty string if the picture speaks for itself.${title.value ? ` The team's idea: ${title.value}` : ''}\nReply with only {"kicker": "", "title": "", "clips": ["", "..."], "end": "3 to 7 words", "end2": "one calm invitation"}`, imgs.length ? { images: imgs } : {});
        const cl = (x) => PS.copy.clean(String(x || '')).slice(0, 120); kick.value = cl(j.kicker); title.value = cl(j.title); if (j.end) end.value = cl(j.end); if (j.end2) end2.value = cl(j.end2); clips.forEach((c, i) => { if (i) c.words = cl((j.clips || [])[i]); }); draw(); show(0);
      } catch (e) { toast(PS.ai.why(e), 5000); }
      ideas.disabled = false; ideas.innerHTML = icon('sparkle', 16) + 'Suggest the words';
    });
    vname = h('span', { class: 'hint' }, 'No voice');
    const vfile = h('input', { type: 'file', accept: 'audio/*,.m4a', hidden: true });
    vfile.addEventListener('change', async () => {
      const x = vfile.files[0]; vfile.value = ''; if (!x) return;
      const ac = new AudioContext();
      try { st.voiceLen = (await ac.decodeAudioData(await x.arrayBuffer())).duration; st.voice = x; vname.textContent = `${x.name}, ${st.voiceLen.toFixed(1)} seconds`; st.sound = false; snd.querySelectorAll('button')[1].click(); } catch (e) { toast('This browser cannot read that recording. Try an M4A, MP3 or WAV file.', 5000); }
      ac.close(); sums();
    });
    const f = (l, x) => h('label', {}, l, x);
    const snd = PS.create.chipRow([['on', 'Keep clip sound'], ['off', 'Mute clips']], (i) => (i === 'on') === st.sound, (i) => (st.sound = i === 'on'));
    root.append(h('p', {}, 'Phone clips from a job site in, a branded Reel out. Clips stay on this device and are not saved, so finish and download before you leave the page.'),
      h('div', { class: 'mv' }, h('div', {}, canvas, bar), h('div', { class: 'm-fields' }, h('div', { class: 'cap-tools' }, h('button', { class: 'btn primary', onclick: () => file.click() }, 'Add clips or photos'), ideas), h('div', { class: 'two' }, f('Small line above the title', kick), f('Opening title', title)), list, h('div', { class: 'two' }, f('Closing line', end), f('Invitation', end2)), snd, h('div', {}, h('button', { class: 'btn', onclick: () => vfile.click() }, 'Add a voice memo'), ' ', vname), h('div', {}, h('button', { class: 'btn', onclick: () => mfile.click() }, 'Add music'), ' ', mname, h('p', { class: 'hint' }, 'Use only music you have the rights to. Trending sounds are best added inside Instagram.')), info, h('div', { class: 'cap-tools' }, play, go, stop))), file, mfile, vfile);
    draw();
  }
  PS.TOOLS.unshift(['clips', 'Reel from phone clips', 'play', tool]);
})();
