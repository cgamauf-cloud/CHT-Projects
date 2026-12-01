/* CHT Canvas — Chicagoland Home + Theatre brand kit: carousel templates, brand elements, text styles.
   Brand rules: CHT Blue #00AEEF, Black, White, Charcoal #333333, Taupe #B8B0A1.
   Headlines Montserrat Bold ALL CAPS with wide tracking; body Open Sans Light/Regular.
   Minimal, editorial, generous whitespace. Photo frames are placeholders for real project photos. */
(function () {
  'use strict';
  const PS = window.PS;
  const C = { blue: '#00AEEF', black: '#000000', white: '#FFFFFF', char: '#333333', taupe: '#B8B0A1' };
  PS.CHT_COLORS = [C.blue, C.black, C.white, C.char, C.taupe];

  const T = PS.makeText, S = PS.makeShape, I = PS.makeImage;
  const pad = (n) => String(n).padStart(2, '0');

  // Brand type helpers (sizes in px on a 1080 canvas)
  const head = (text, x, y, w, fs, color, o = {}) => T(text, x, y, w, { fontFamily: 'Montserrat', fontSize: fs, fontWeight: 700, uppercase: true, letterSpacing: Math.round(fs * 0.08), lineHeight: 1.14, color, ...o });
  const eyebrow = (text, x, y, w, color = C.blue, o = {}) => T(text, x, y, w, { fontFamily: 'Montserrat', fontSize: 24, fontWeight: 700, uppercase: true, letterSpacing: 6, color, ...o });
  const body = (text, x, y, w, fs, color, o = {}) => T(text, x, y, w, { fontFamily: 'Open Sans', fontSize: fs, fontWeight: 300, lineHeight: 1.5, color, ...o });
  const mark = (x, y, color, o = {}) => T('CHICAGOLAND HOME + THEATRE', x, y, 560, { fontFamily: 'Montserrat', fontSize: 18, fontWeight: 700, letterSpacing: 4, color, ...o });
  // Real CHT logo (built in from the CHT Design System). Dark backgrounds get the white logo.
  const LOGO_AR = 1400 / 828;
  const logo = (x, y, hh, dark, o = {}) => I(x, y, Math.round(hh * LOGO_AR), hh, { src: dark ? 'brand:white' : 'brand:primary', placeholderColor: 'transparent', ...o });
  const isDark = (color) => color === C.white;
  const counter = (n, total, color, o = {}) => T(`${pad(n)} / ${pad(total)}`, 800, 976, 200, { fontFamily: 'Montserrat', fontSize: 20, fontWeight: 700, letterSpacing: 3, color, align: 'right', ...o });
  const swipe = (color = C.blue, o = {}) => T('SWIPE →', 800, 976, 200, { fontFamily: 'Montserrat', fontSize: 20, fontWeight: 700, letterSpacing: 3, color, align: 'right', ...o });
  // Footer: logo bottom-left (white on dark slides), counter or swipe cue bottom-right.
  const footer = (n, total, color, o = {}) => [logo(80, 916, 84, isDark(color), o.shadow ? { shadow: true } : {}), n === 1 ? swipe(C.blue, o) : counter(n, total, color, o)];
  const rule = (x, y, w = 80, color = C.blue, hh = 4) => S('rect', x, y, w, hh, { fill: color });
  const pill = (label, x, y, w, fill, color, o = {}) => [
    S('rect', x, y, w, 88, { fill, radius: 2, ...(o.stroke ? { fill: 'transparent', stroke: o.stroke, strokeWidth: 3 } : {}) }),
    T(label, x, y + 31, w, { fontFamily: 'Montserrat', fontSize: 22, fontWeight: 700, uppercase: true, letterSpacing: 3, color, align: 'center' }),
  ];
  const fade = (y, hh, to = 'rgba(0,0,0,0.85)', angle = 180) => S('rect', 0, y, 1080, hh, { fill: 'transparent', fillGradient: { from: 'rgba(0,0,0,0)', to, angle } });
  const photo = (x, y, w, hh, o = {}) => I(x, y, w, hh, { placeholderColor: '#2b2b2b', ...o });
  const photoLight = (x, y, w, hh, o = {}) => I(x, y, w, hh, { placeholderColor: '#e6e2dc', ...o });
  const page = (color, elements) => ({ background: { color, gradient: null, image: null }, elements });
  const carousel = (id, name, category, pages) => ({ id, name, format: 'ig_post', category, brand: 'cht', design: { width: 1080, height: 1080, pages } });

  /* ---------------- Option A: Project Showcase (Black + CHT Blue, cinematic) ---------------- */
  const A = 6;
  const projectShowcase = carousel('cht-project', 'CHT · Project Showcase', 'CHT carousel', [
    page(C.black, [
      photo(0, 0, 1080, 1080),
      fade(420, 660),
      eyebrow('Project spotlight', 80, 640, 900),
      head('The Lakeview Theater', 80, 685, 920, 72, C.white),
      body('Hinsdale, Illinois', 80, 870, 900, 28, C.white, { fontWeight: 400 }),
      ...footer(1, A, C.white),
    ]),
    page(C.black, [
      eyebrow('The brief', 80, 200, 900),
      head('A dedicated room for movie nights and game day', 80, 250, 920, 56, C.white),
      rule(80, 490),
      body('The family wanted a true cinema in an unfinished basement: reference-level sound, a bright 4K image, and controls simple enough for the kids.', 80, 530, 860, 32, C.white, { opacity: 0.82 }),
      ...footer(2, A, C.white),
    ]),
    page(C.white, [
      photoLight(0, 0, 1080, 730),
      eyebrow('The room', 80, 765, 900),
      body('14 seats, acoustically treated walls and a 150-inch acoustically transparent screen.', 80, 808, 920, 30, C.black, { fontWeight: 400 }),
      ...footer(3, A, C.black),
    ]),
    page(C.white, [
      photoLight(0, 0, 538, 800),
      photoLight(542, 0, 538, 800, { placeholderColor: '#dcd7cf' }),
      eyebrow('Fiber-optic star ceiling', 80, 835, 440, C.black, { fontSize: 18, letterSpacing: 4 }),
      eyebrow('Equipment rack', 622, 835, 400, C.black, { fontSize: 18, letterSpacing: 4 }),
      ...footer(4, A, C.black),
    ]),
    page(C.black, [
      eyebrow('What we installed', 80, 150, 900),
      ...[
        ['JBL Synthesis 7.2.4 audio', 'Dolby Atmos with dual subwoofers'],
        ['Sony 4K laser projection', '150" acoustically transparent screen'],
        ['Savant control', 'One remote for the whole room'],
        ['Lutron lighting + shades', 'Scenes for movie, game and party'],
        ['Acoustic treatment', 'Tuned panels and bass management'],
      ].flatMap(([t, sub], i) => {
        const y = 240 + i * 128;
        return [
          S('rect', 80, y + 12, 14, 14, { fill: C.blue }),
          head(t, 124, y, 880, 32, C.white),
          body(sub, 124, y + 48, 880, 24, C.white, { opacity: 0.7, fontWeight: 400 }),
        ];
      }),
      ...footer(5, A, C.white),
    ]),
    page(C.blue, [
      head('Ready for your own theater?', 80, 330, 920, 64, C.white),
      body('Book a design consultation with our team.', 80, 560, 900, 32, C.white, { fontWeight: 400 }),
      ...pill('Book a consultation', 80, 680, 440, C.black, C.white),
      ...footer(6, A, C.white),
    ]),
  ]);

  /* ---------------- Option B: Product Feature (White + CHT Blue, clean) ---------------- */
  const B = 5;
  const productFeature = carousel('cht-product', 'CHT · Product Feature', 'CHT carousel', [
    page(C.white, [
      photoLight(140, 90, 800, 580),
      eyebrow('Installed by CHT', 0, 712, 1080, C.blue, { align: 'center' }),
      head('Lutron Palladiom keypads', 90, 755, 900, 52, C.black, { align: 'center' }),
      ...footer(1, B, C.black),
    ]),
    page(C.white, [
      eyebrow('Why we spec it', 80, 140, 900),
      ...[
        ['Engraved, backlit buttons', 'Every button says exactly what it does, day or night.'],
        ['Architectural finishes', 'Metal and glass finishes that match your hardware.'],
        ['One-touch scenes', 'Set the lights, shades and music for any moment.'],
      ].flatMap(([t, sub], i) => {
        const y = 240 + i * 230;
        return [rule(80, y, 60), head(t, 80, y + 30, 920, 34, C.black), body(sub, 80, y + 82, 880, 28, C.char, { fontWeight: 400 })];
      }),
      ...footer(2, B, C.black),
    ]),
    page(C.black, [
      photo(0, 0, 1080, 1080),
      S('rect', 80, 700, 640, 150, { fill: C.white }),
      eyebrow('In the room', 120, 732, 560, C.blue, { fontSize: 20, letterSpacing: 5 }),
      body('Kitchen keypad in satin nickel, Glen Ellyn.', 120, 772, 560, 26, C.black, { fontWeight: 400 }),
      ...footer(3, B, C.white, { shadow: true }),
    ]),
    page(C.taupe, [
      eyebrow('At a glance', 80, 150, 900, C.black),
      ...[
        ['Controls', 'Lights, shades and scenes'],
        ['Finishes', '20+ metal and glass options'],
        ['Works with', 'Lutron HomeWorks, Savant'],
        ['Best for', 'Kitchens, entries, primary suites'],
        ['Installed in', 'Glen Ellyn, IL'],
      ].flatMap(([k, v], i) => {
        const y = 250 + i * 116;
        return [
          eyebrow(k, 80, y + 8, 280, C.black, { fontSize: 18, letterSpacing: 4 }),
          body(v, 380, y, 620, 30, C.black, { fontWeight: 400 }),
          S('rect', 80, y + 76, 920, 2, { fill: C.black, opacity: 0.25 }),
        ];
      }),
      ...footer(4, B, C.black),
    ]),
    page(C.white, [
      head('Want this in your home?', 90, 360, 900, 58, C.black, { align: 'center' }),
      body('Ask us about Palladiom keypads for your project.', 90, 520, 900, 30, C.char, { align: 'center', fontWeight: 400 }),
      ...pill('Ask our team', 330, 640, 420, C.blue, C.white),
      ...footer(5, B, C.black),
    ]),
  ]);

  /* ---------------- Option C: Technology Explained (Charcoal + CHT Blue, educational) ---------------- */
  const Cn = 5;
  const techExplained = carousel('cht-tech', 'CHT · Technology Explained', 'CHT carousel', [
    page(C.char, [
      { type: 'icon', icon: 'bulb', x: 840, y: 110, w: 150, h: 150, color: C.blue, strokeWidth: 1.2 },
      eyebrow('Tech talk', 80, 300, 900),
      head('What is circadian lighting?', 80, 350, 920, 76, C.white),
      rule(80, 660, 100, C.blue, 6),
      body('A 60-second guide', 80, 700, 900, 32, C.white, { opacity: 0.8, fontWeight: 400 }),
      ...footer(1, Cn, C.white),
    ]),
    page(C.white, [
      T('01', 80, 130, 400, { fontFamily: 'Montserrat', fontSize: 150, fontWeight: 700, color: C.blue, lineHeight: 1 }),
      head('Light that follows the sun', 80, 340, 920, 46, C.black),
      body('Color temperature shifts through the day: cool and bright in the morning, warm and dim at night.', 80, 470, 860, 32, C.char, { fontWeight: 400 }),
      rule(80, 880, 920, C.taupe, 2),
      ...footer(2, Cn, C.black),
    ]),
    page(C.white, [
      photoLight(0, 0, 1080, 520),
      T('02', 80, 560, 300, { fontFamily: 'Montserrat', fontSize: 100, fontWeight: 700, color: C.blue, lineHeight: 1 }),
      head('Better sleep, more energy', 80, 700, 920, 42, C.black),
      body('Warmer evening light helps your body wind down naturally.', 80, 790, 900, 30, C.char, { fontWeight: 400 }),
      ...footer(3, Cn, C.black),
    ]),
    page(C.white, [
      { type: 'icon', icon: 'sun', x: 860, y: 130, w: 140, h: 140, color: C.taupe, strokeWidth: 1.2 },
      T('03', 80, 130, 400, { fontFamily: 'Montserrat', fontSize: 150, fontWeight: 700, color: C.blue, lineHeight: 1 }),
      head('Completely automatic', 80, 340, 920, 46, C.black),
      body('Your system adjusts every room on its own. No apps to open, no buttons to press.', 80, 470, 860, 32, C.char, { fontWeight: 400 }),
      rule(80, 880, 920, C.taupe, 2),
      ...footer(4, Cn, C.black),
    ]),
    page(C.black, [
      head('See it in person', 80, 360, 920, 64, C.white),
      body('Book a consultation to see what’s possible in your home.', 80, 470, 860, 32, C.white, { opacity: 0.8, fontWeight: 400 }),
      ...pill('Book a consultation', 80, 640, 440, C.blue, C.white),
      ...footer(5, Cn, C.white),
    ]),
  ]);

  /* ---------------- Option D: Photo Gallery (photo-led, minimal text) ---------------- */
  const D = 5;
  const caption = (text, n) => [
    photo(0, 0, 1080, 1080),
    fade(700, 380, 'rgba(0,0,0,0.65)'),
    body(text, 80, 850, 700, 28, C.white, { fontWeight: 400 }),
    ...footer(n, D, C.white),
  ];
  const gallery = carousel('cht-gallery', 'CHT · Photo Gallery', 'CHT carousel', [
    page(C.white, [
      photoLight(0, 0, 1080, 860),
      head('Modern lakefront retreat', 80, 900, 760, 34, C.black),
      body('Lake Forest, IL · Whole-home automation', 80, 948, 760, 24, C.char, { fontWeight: 400 }),
      swipe(C.blue, { y: 910 }),
    ]),
    page(C.black, caption('Outdoor audio at golden hour', 2)),
    page(C.black, caption('Great room with hidden speakers', 3)),
    page(C.black, caption('Motorized shades, one-touch scenes', 4)),
    page(C.white, [
      logo(290, 250, 296, false),
      rule(490, 610, 100, C.taupe, 3),
      eyebrow('Where design meets desire', 0, 650, 1080, C.black, { align: 'center', fontSize: 22 }),
      body('Designed, installed and supported by our team.', 90, 700, 900, 28, C.char, { align: 'center', fontWeight: 400 }),
      counter(5, D, C.black),
    ]),
  ]);

  PS.TEMPLATES.unshift(projectShowcase, productFeature, techExplained, gallery);

  /* ---------------- Brand elements (Brand panel). Coordinates on a 1080 canvas; scaled on insert. ---------------- */
  const icon = (name, color = C.blue) => ({ type: 'icon', icon: name, x: 0, y: 0, w: 120, h: 120, color, strokeWidth: 1.4 });
  PS.BRAND_ELEMENTS = [
    { name: 'Tagline', bg: '#ffffff', els: [eyebrow('Where design meets desire', 0, 0, 800, C.black, { fontSize: 28, letterSpacing: 8 })] },
    { name: 'Logo + tagline', bg: '#ffffff', els: [logo(181, 0, 200, false), rule(310, 236, 80, C.taupe, 3), eyebrow('Where design meets desire', 0, 266, 700, C.black, { align: 'center', fontSize: 20 })] },
    { name: 'Wordmark line', bg: '#ffffff', els: [mark(0, 0, C.black, { fontSize: 26, letterSpacing: 6, w: 760 })] },
    { name: 'Showroom address', bg: '#ffffff', els: [
      eyebrow('Visit our showroom', 0, 0, 700, C.blue, { fontSize: 20, letterSpacing: 5 }),
      body('3100 N Tripp Ave, Chicago, IL 60641', 0, 40, 700, 30, C.black, { fontWeight: 400 }),
    ] },
    { name: 'Eyebrow + rule', bg: '#ffffff', els: [eyebrow('Project spotlight', 0, 0, 600), rule(0, 50, 80)] },
    { name: 'Headline', bg: '#ffffff', els: [head('Your headline here', 0, 0, 900, 64, C.black)] },
    { name: 'Slide counter', bg: '#000000', els: [counter(1, 6, C.white, { x: 0, y: 0, align: 'left' })] },
    { name: 'Swipe tag', bg: '#000000', els: [swipe(C.blue, { x: 0, y: 0, align: 'left' })] },
    { name: 'CTA button', bg: '#ffffff', els: pill('Book a consultation', 0, 0, 440, C.blue, C.white) },
    { name: 'CTA dark', bg: '#ffffff', els: pill('Learn more', 0, 0, 340, C.black, C.white) },
    { name: 'CTA outline', bg: '#ffffff', els: pill('View the project', 0, 0, 400, C.black, C.black, { stroke: C.black }) },
    { name: 'Spec list', bg: '#000000', els: ['Savant control', 'JBL Synthesis audio', 'Lutron lighting'].flatMap((t, i) => [
      S('rect', 0, i * 70 + 10, 14, 14, { fill: C.blue }), head(t, 40, i * 70, 700, 30, C.white)]) },
    { name: 'Stat', bg: '#ffffff', els: [
      T('7.2.4', 0, 0, 500, { fontFamily: 'Montserrat', fontSize: 120, fontWeight: 700, color: C.blue, lineHeight: 1 }),
      eyebrow('Dolby Atmos channels', 0, 135, 600, C.black, { fontSize: 20, letterSpacing: 5 }),
    ] },
    { name: 'Quote', bg: '#ffffff', els: [
      T('“', 0, 0, 200, { fontFamily: 'Montserrat', fontSize: 160, fontWeight: 700, color: C.taupe, lineHeight: 1 }),
      body('Our family uses the theater every single night. It just works.', 0, 120, 760, 40, C.black, { fontWeight: 400, lineHeight: 1.4 }),
      eyebrow('Homeowner, Naperville', 0, 270, 760, C.blue, { fontSize: 20, letterSpacing: 5 }),
    ] },
    { name: 'Caption card', bg: '#b8b0a1', els: [
      S('rect', 0, 0, 640, 150, { fill: C.white }),
      eyebrow('In the room', 40, 32, 560, C.blue, { fontSize: 20, letterSpacing: 5 }),
      body('Add a short caption about the photo.', 40, 72, 560, 26, C.black, { fontWeight: 400 }),
    ] },
    { name: 'Location tag', bg: '#ffffff', els: [
      { type: 'icon', icon: 'pin', x: 0, y: 0, w: 44, h: 44, color: C.blue, strokeWidth: 1.8 },
      eyebrow('Hinsdale, IL', 58, 8, 500, C.black, { fontSize: 22, letterSpacing: 5 }),
    ] },
    { name: 'Before / after labels', bg: '#b8b0a1', els: [
      S('rect', 0, 0, 200, 60, { fill: C.black }), eyebrow('Before', 0, 18, 200, C.white, { fontSize: 20, letterSpacing: 5, align: 'center' }),
      S('rect', 560, 0, 200, 60, { fill: C.blue }), eyebrow('After', 560, 18, 200, C.white, { fontSize: 20, letterSpacing: 5, align: 'center' }),
    ] },
    { name: 'Blue rule', bg: '#ffffff', els: [rule(0, 0, 120, C.blue, 6)] },
    { name: 'Taupe divider', bg: '#ffffff', els: [rule(0, 0, 920, C.taupe, 2)] },
    { name: 'Corner frame', bg: '#000000', els: [
      [0, 0, 1, 1], [800, 0, -1, 1], [0, 600, 1, -1], [800, 600, -1, -1],
    ].flatMap(([x, y, dx, dy]) => [S('rect', dx > 0 ? x : x - 80, dy > 0 ? y : y - 4, 80, 4, { fill: C.white }), S('rect', dx > 0 ? x : x - 4, dy > 0 ? y : y - 80, 4, 80, { fill: C.white })]) },
    { name: 'Photo shade (bottom)', bg: '#b8b0a1', els: [fade(0, 600)], full: 'bottom' },
    { name: 'Photo shade (top)', bg: '#b8b0a1', els: [S('rect', 0, 0, 1080, 480, { fill: 'transparent', fillGradient: { from: 'rgba(0,0,0,0.75)', to: 'rgba(0,0,0,0)', angle: 180 } })], full: 'top' },
    { name: 'Full-bleed photo', bg: '#ffffff', els: [photoLight(0, 0, 1080, 1080)], full: 'all' },
    { name: 'Half photo', bg: '#ffffff', els: [photoLight(0, 0, 1080, 600)], full: 'top' },
  ];
  PS.BRAND_LOGOS = [
    { key: 'primary', name: 'Primary logo', bg: '#ffffff', note: 'White and light backgrounds' },
    { key: 'white', name: 'White logo', bg: '#000000', note: 'Black, charcoal, CHT Blue and photos' },
  ];
  PS.BRAND_ICONS = ['display', 'film', 'speaker', 'music', 'bulb', 'shades', 'home', 'keypad', 'wifi', 'shield', 'camera', 'climate', 'sun', 'pin', 'power', 'check', 'arrow', 'phone'];
  PS.makeIcon = icon;

  PS.BRAND_TEXT = [
    { name: 'Headline', style: 'font-family:Montserrat;font-weight:700;letter-spacing:.08em;font-size:20px', el: head('Add a headline', 0, 0, 900, 72, C.black) },
    { name: 'Eyebrow', style: 'font-family:Montserrat;font-weight:700;letter-spacing:.2em;font-size:12px;color:#00AEEF', el: eyebrow('Eyebrow label', 0, 0, 700) },
    { name: 'Subhead', style: 'font-family:Montserrat;font-weight:700;letter-spacing:.06em;font-size:15px', el: head('Add a subhead', 0, 0, 800, 38, C.char) },
    { name: 'Body', style: 'font-family:"Open Sans";font-weight:300;font-size:14px', el: body('Add body text in Open Sans. Keep it short and calm.', 0, 0, 800, 32, C.black) },
  ];
})();
