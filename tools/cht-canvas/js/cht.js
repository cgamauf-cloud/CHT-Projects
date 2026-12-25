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
  const carousel = (id, name, category, pages, series = 'project') => ({ id, name, format: 'ig_post', category, series, brand: 'cht', design: { width: 1080, height: 1080, pages } });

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
    page(C.white, [
      eyebrow('At a glance', 80, 150, 900, C.blue),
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
          S('rect', 80, y + 76, 920, 2, { fill: C.taupe }),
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


  /* ======================= More product + project spotlights ======================= */
  const ic = (name, x, y, size, color = C.blue, sw = 1.5) => ({ type: 'icon', icon: name, x, y, w: size, h: size, color, strokeWidth: sw });
  const marker = (n, x, y, size = 64, fill = C.blue) => [
    S('ellipse', x, y, size, size, { fill }),
    T(String(n), x, y + (size - size * 0.36 * 1.2) / 2, size, { fontFamily: 'Montserrat', fontSize: Math.round(size * 0.36), fontWeight: 700, color: C.white, align: 'center' }),
  ];
  const label = (text, x, y, w, color = C.white, fill = C.black) => [
    S('rect', x, y, w, 56, { fill, radius: 2 }),
    eyebrow(text, x, y + 17, w, color, { fontSize: 18, letterSpacing: 5, align: 'center' }),
  ];
  const ctaSlide = (bg, n, total, title, sub, button, btnFill = C.black) => page(bg, [
    head(title, 80, 330, 920, 64, bg === C.white ? C.black : C.white),
    body(sub, 80, 540, 860, 30, bg === C.white ? C.char : C.white, { fontWeight: 400 }),
    ...pill(button, 80, 660, Math.max(320, button.length * 22 + 80), btnFill, C.white),
    ...footer(n, total, bg === C.white ? C.black : C.white),
  ]);
  const specRows = (rows, y0 = 250, step = 110, labelColor = C.black, valueColor = C.black) => rows.flatMap(([k, v], i) => {
    const y = y0 + i * step;
    return [
      eyebrow(k, 80, y + 8, 280, labelColor, { fontSize: 18, letterSpacing: 4 }),
      body(v, 380, y, 620, 30, valueColor, { fontWeight: 400 }),
      S('rect', 80, y + 76, 920, 2, { fill: C.taupe }),
    ];
  });
  const statRows = (stats, color) => stats.flatMap(([big, small], i) => {
    const y = 230 + i * 210;
    return [head(big, 80, y, 920, 76, C.blue, { letterSpacing: 4 }), body(small, 80, y + 98, 900, 30, color, { fontWeight: 400, opacity: 0.85 })];
  });
  const iconGrid = (items, color) => items.flatMap(([icn, text], i) => {
    const x = 80 + (i % 3) * 320, y = 230 + Math.floor(i / 3) * 300;
    return [ic(icn, x, y, 96), head(text, x, y + 130, 280, 24, color)];
  });
  const photoCaption = (n, total, eyebrowText, caption) => page(C.black, [
    photo(0, 0, 1080, 1080),
    S('rect', 80, 700, 640, 150, { fill: C.white }),
    eyebrow(eyebrowText, 120, 732, 560, C.blue, { fontSize: 20, letterSpacing: 5 }),
    body(caption, 120, 772, 560, 26, C.black, { fontWeight: 400 }),
    ...footer(n, total, C.white, { shadow: true }),
  ]);

  /* ---- Product: Hero spotlight (7) ---- */
  const PH = 7;
  const productHero = carousel('cht-prod-hero', 'CHT · Product Spotlight', 'Product spotlight', [
    page(C.black, [
      photo(140, 90, 800, 560),
      eyebrow('Product spotlight', 0, 700, 1080, C.blue, { align: 'center' }),
      head('Savant Pro Remote', 90, 745, 900, 60, C.white, { align: 'center' }),
      body('Your whole home, in one hand', 90, 832, 900, 28, C.white, { align: 'center', opacity: 0.8, fontWeight: 400 }),
      ...footer(1, PH, C.white),
    ]),
    page(C.white, [
      eyebrow('Why it matters', 80, 200, 900),
      head('One remote for every room and every scene', 80, 250, 920, 54, C.black),
      rule(80, 500),
      body('Lights, shades, music, TV and climate live on one simple screen. The drawer full of remotes is gone.', 80, 540, 860, 32, C.char, { fontWeight: 400 }),
      ...footer(2, PH, C.black),
    ]),
    page(C.black, [
      eyebrow('Key features', 80, 140, 900),
      ...[['keypad', 'Tactile buttons', 'Real buttons for volume and play, plus a bright touchscreen.'],
        ['home', 'Every room', 'Jump between rooms and control them in a tap.'],
        ['bulb', 'One-touch scenes', 'Movie night, dinner, goodnight. Set it once, enjoy it daily.']]
        .flatMap(([icn, t, sub], i) => { const y = 230 + i * 200; return [ic(icn, 80, y, 64), head(t, 180, y + 2, 820, 32, C.white), body(sub, 180, y + 50, 820, 26, C.white, { opacity: 0.75, fontWeight: 400 })]; }),
      ...footer(3, PH, C.white),
    ]),
    page(C.white, [
      eyebrow('At a glance', 80, 150, 900),
      ...specRows([['Controls', 'Lights, shades, AV, climate'], ['Screen', 'Touchscreen plus hard buttons'], ['Works with', 'Savant whole-home systems'], ['Charging', 'Docking station'], ['Best for', 'Family rooms and theaters']]),
      ...footer(4, PH, C.black),
    ]),
    page(C.white, [
      photoLight(0, 0, 538, 700), photoLight(542, 0, 538, 700, { placeholderColor: '#dcd7cf' }),
      eyebrow('Family room', 80, 740, 440, C.blue, { fontSize: 20, letterSpacing: 5 }),
      body('Movie night in one tap', 80, 780, 440, 26, C.black, { fontWeight: 400 }),
      eyebrow('Home theater', 622, 740, 400, C.blue, { fontSize: 20, letterSpacing: 5 }),
      body('Lights dim as the film starts', 622, 780, 400, 26, C.black, { fontWeight: 400 }),
      ...footer(5, PH, C.black),
    ]),
    page(C.black, [
      eyebrow('Pairs well with', 80, 140, 900),
      ...[['Motorized shades', 'Quiet, on schedule'], ['Whole-home audio', 'Music in every room'], ['Smart lighting', 'Scenes at a touch']]
        .flatMap(([t, sub], i) => { const x = 80 + i * 315; return [photo(x, 220, 290, 290, { placeholderColor: '#333333' }), head(t, x, 540, 290, 22, C.white), body(sub, x, 582, 290, 22, C.white, { opacity: 0.7, fontWeight: 400 })]; }),
      ...footer(6, PH, C.white),
    ]),
    ctaSlide(C.blue, 7, PH, 'Try it in our showroom', '3100 N Tripp Ave, Chicago. Book a visit and see it in person.', 'Book a visit'),
  ], 'product');

  /* ---- Product: Feature callouts (5) ---- */
  const PC = 5;
  const productCallouts = carousel('cht-prod-callouts', 'CHT · Product Callouts', 'Product spotlight', [
    page(C.white, [
      photoLight(540, 0, 540, 1080),
      eyebrow('Product spotlight', 80, 330, 420),
      head('Lutron Palladiom Shades', 80, 380, 420, 52, C.black),
      rule(80, 600),
      body('Quiet, precise and made to disappear.', 80, 640, 400, 28, C.char, { fontWeight: 400 }),
      logo(80, 916, 84, false), swipe(C.white, { shadow: true }),
    ]),
    page(C.white, [
      photoLight(0, 0, 1080, 690),
      ...marker(1, 280, 180), ...marker(2, 700, 300), ...marker(3, 500, 540),
      ...[['1', 'Fabrics from sheer to blackout'], ['2', 'Near-silent motor'], ['3', 'Hidden brackets, clean lines']]
        .flatMap(([n, t], i) => { const y = 725 + i * 58; return [...marker(n, 80, y, 42), body(t, 140, y + 2, 860, 26, C.black, { fontWeight: 400 })]; }),
      ...footer(2, PC, C.black),
    ]),
    page(C.black, [
      eyebrow('By the numbers', 80, 140, 900),
      ...statRows([['One tap', 'opens every shade in the room'], ['Zero', 'visible cords or wires'], ['Sunrise', 'shades rise on your schedule']], C.white),
      ...footer(3, PC, C.white),
    ]),
    page(C.white, [
      eyebrow('Fabrics + finishes', 80, 140, 900),
      ...['Sheer', 'Linen', 'Charcoal', 'Blackout'].flatMap((t, i) => { const x = 80 + i * 235; return [photoLight(x, 230, 215, 215, { placeholderColor: i % 2 ? '#dcd7cf' : '#e6e2dc' }), eyebrow(t, x, 470, 215, C.black, { fontSize: 16, letterSpacing: 4 })]; }),
      rule(80, 560, 920, C.taupe, 2),
      body('Ask us for fabric samples to see in your own light.', 80, 600, 860, 30, C.char, { fontWeight: 400 }),
      ...footer(4, PC, C.black),
    ]),
    ctaSlide(C.white, 5, PC, 'Shades that move with your day', 'Book a consultation and see fabrics in person.', 'Book a consultation', C.blue),
  ], 'product');

  /* ---- Product: This or that (5) ---- */
  const PT = 5;
  const compareCol = (x, title, sub, items, dark) => [
    eyebrow(title, x, 150, 400, C.blue),
    head(sub, x, 200, 400, 40, dark ? C.white : C.black),
    ...items.flatMap((t, i) => { const y = 360 + i * 110; return [S('rect', x, y + 12, 12, 12, { fill: C.blue }), body(t, x + 30, y, 370, 26, dark ? C.white : C.black, { fontWeight: 400 })]; }),
  ];
  const productCompare = carousel('cht-prod-compare', 'CHT · This or That', 'Product spotlight', [
    page(C.char, [
      ic('film', 330, 160, 120), ic('display', 630, 160, 120),
      eyebrow('This or that', 0, 340, 1080, C.blue, { align: 'center' }),
      head('Projector or TV?', 90, 390, 900, 84, C.white, { align: 'center' }),
      body('How we help clients choose the right screen', 90, 600, 900, 30, C.white, { align: 'center', opacity: 0.8, fontWeight: 400 }),
      ...footer(1, PT, C.white),
    ]),
    page(C.black, [
      S('rect', 540, 0, 540, 1080, { fill: C.white }),
      ...compareCol(80, 'Projector', 'The cinema experience', ['Image 120 inches and up', 'Best in a light-controlled room', 'Screen can hide away'], true),
      ...compareCol(620, 'Television', 'Bright and simple', ['Great in bright rooms', 'Sizes up to about 100 inches', 'Mounts flush on the wall'], false),
      logo(80, 916, 84, true), counter(2, PT, C.black),
    ]),
    page(C.white, [
      photo(0, 0, 538, 800), photoLight(542, 0, 538, 800),
      eyebrow('Projector · basement theater', 80, 835, 440, C.black, { fontSize: 16, letterSpacing: 4 }),
      eyebrow('TV · family room', 622, 835, 400, C.black, { fontSize: 16, letterSpacing: 4 }),
      ...footer(3, PT, C.black),
    ]),
    page(C.white, [
      eyebrow('Our take', 80, 200, 900),
      head('Choose for the room, not the spec sheet', 80, 250, 920, 54, C.black),
      rule(80, 500),
      body('Light, seating distance and how you watch matter more than any single number. We design around how you live.', 80, 540, 860, 32, C.char, { fontWeight: 400 }),
      ...footer(4, PT, C.black),
    ]),
    ctaSlide(C.black, 5, PT, 'Not sure which is right?', 'Book a consultation. We will walk your space and show you both.', 'Book a consultation', C.blue),
  ], 'product');

  /* ---- Product: Partner spotlight (5) ---- */
  const PP = 5;
  const partnerSpot = carousel('cht-partner', 'CHT · Partner Spotlight', 'Product spotlight', [
    page(C.white, [
      eyebrow('Partner spotlight', 0, 240, 1080, C.blue, { align: 'center' }),
      photoLight(290, 300, 500, 280),
      head('Savant', 90, 640, 900, 64, C.black, { align: 'center' }),
      body('Our platform of choice for whole-home control', 90, 735, 900, 28, C.char, { align: 'center', fontWeight: 400 }),
      ...footer(1, PP, C.black),
    ]),
    page(C.black, [
      eyebrow('Why we partner', 80, 140, 900),
      ...[['Built to last', 'Reliable hardware we trust in every home.'], ['Beautifully simple', 'An app and remote the whole family uses.'], ['Grows with you', 'Add rooms and features over time.']]
        .flatMap(([t, sub], i) => { const y = 240 + i * 220; return [rule(80, y, 60), head(t, 80, y + 30, 920, 34, C.white), body(sub, 80, y + 82, 880, 28, C.white, { opacity: 0.8, fontWeight: 400 })]; }),
      ...footer(2, PP, C.white),
    ]),
    page(C.white, [
      eyebrow('What it runs in your home', 80, 140, 900),
      ...iconGrid([['bulb', 'Lighting'], ['shades', 'Shades'], ['music', 'Music'], ['display', 'Video'], ['climate', 'Climate'], ['shield', 'Security']], C.black),
      ...footer(3, PP, C.black),
    ]),
    photoCaption(4, PP, 'In the home', 'Savant control in a Hinsdale great room.'),
    ctaSlide(C.blue, 5, PP, 'Ready to simplify your home?', 'Book a consultation to see Savant in action.', 'Book a consultation'),
  ], 'product');

  /* ---- Project: Before + after (5) ---- */
  const BA = 5;
  const beforeAfter = carousel('cht-before-after', 'CHT · Before + After', 'Project spotlight', [
    page(C.black, [
      photo(0, 0, 538, 1080), photo(542, 0, 538, 1080, { placeholderColor: '#3a3a3a' }),
      ...label('Before', 40, 40, 180), ...label('After', 582, 40, 180, C.white, C.blue),
      fade(520, 560),
      head('From empty basement to private cinema', 80, 730, 920, 46, C.white),
      ...footer(1, BA, C.white),
    ]),
    page(C.black, [photo(0, 0, 1080, 1080), ...label('Before', 80, 80, 180), fade(700, 380, 'rgba(0,0,0,0.65)'),
      body('An unfinished basement with no wiring and one small window.', 80, 790, 760, 28, C.white, { fontWeight: 400 }), ...footer(2, BA, C.white)]),
    page(C.black, [photo(0, 0, 1080, 1080), ...label('After', 80, 80, 180, C.white, C.blue), fade(700, 380, 'rgba(0,0,0,0.65)'),
      body('A 12-seat theater with Dolby Atmos sound and a 4K laser image.', 80, 790, 760, 28, C.white, { fontWeight: 400 }), ...footer(3, BA, C.white)]),
    page(C.white, [
      eyebrow('What changed', 80, 150, 900),
      ...['Full room design and acoustics', 'Dolby Atmos 7.2.4 sound', '4K laser projection', 'Lighting scenes and one remote', 'Clean, hidden wiring throughout']
        .flatMap((t, i) => { const y = 240 + i * 110; return [ic('check', 80, y - 4, 44), head(t, 150, y, 850, 28, C.black)]; }),
      ...footer(4, BA, C.black),
    ]),
    ctaSlide(C.blue, 5, BA, 'Your before starts here', 'Book a consultation and let us plan your space.', 'Book a consultation'),
  ]);

  /* ---- Project: Whole-home tour (7) ---- */
  const HT = 7;
  const room = (n, name, title, line) => page(C.white, [
    photoLight(0, 0, 1080, 700),
    T(pad(n - 1), 80, 735, 120, { fontFamily: 'Montserrat', fontSize: 28, fontWeight: 700, color: C.taupe, letterSpacing: 2 }),
    eyebrow(name, 150, 740, 700, C.blue),
    head(title, 80, 785, 920, 34, C.black),
    body(line, 80, 836, 920, 26, C.char, { fontWeight: 400 }),
    logo(80, 916, 84, false), counter(n, HT, C.black),
  ]);
  const homeTour = carousel('cht-home-tour', 'CHT · Whole-Home Tour', 'Project spotlight', [
    page(C.black, [
      photo(0, 0, 1080, 1080), fade(400, 680),
      eyebrow('Whole-home tour', 80, 625, 900),
      head('Inside a smart lake house', 80, 670, 920, 64, C.white),
      body('Lake Forest, Illinois', 80, 845, 900, 28, C.white, { fontWeight: 400 }),
      ...footer(1, HT, C.white),
    ]),
    room(2, 'Great room', 'Hidden speakers, one-touch scenes', 'Music and light with no visible equipment.'),
    room(3, 'Kitchen', 'Keypads that match the hardware', 'Lights, shades and music by the island.'),
    room(4, 'Primary suite', 'Wake up with the sun', 'Shades rise and lights warm on schedule.'),
    room(5, 'Outdoor', 'Sound for the whole yard', 'Landscape speakers tuned for every zone.'),
    room(6, 'Theater', 'The best seat in the house', 'Atmos sound and a 4K laser image.'),
    page(C.black, [
      eyebrow('Systems in this home', 80, 120, 900),
      ...iconGrid([['bulb', 'Lighting'], ['shades', 'Shades'], ['speaker', 'Audio'], ['display', 'Video'], ['climate', 'Climate'], ['wifi', 'Network']], C.white).map((e) => ({ ...e, y: e.y - 40 })),
      ...pill('Plan your home', 80, 760, 380, C.blue, C.white).map((e) => ({ ...e, y: e.y - 20 })),
      logo(80, 916, 84, true), counter(7, HT, C.white),
    ]),
  ]);

  /* ---- Project: Client story (6) ---- */
  const CS = 6;
  const clientStory = carousel('cht-client-story', 'CHT · Client Story', 'Project spotlight', [
    page(C.white, [
      T('“', 80, 120, 200, { fontFamily: 'Montserrat', fontSize: 200, fontWeight: 700, color: C.taupe, lineHeight: 1 }),
      body('We use the theater every night. It just works, and it looks incredible.', 80, 330, 900, 50, C.black, { fontWeight: 300, lineHeight: 1.35 }),
      eyebrow('Client name · City', 80, 600, 900, C.blue, { fontSize: 20, letterSpacing: 5 }),
      ...footer(1, CS, C.black),
    ]),
    page(C.black, [
      eyebrow('The challenge', 80, 200, 900),
      head('A great room full of boxes and remotes', 80, 250, 920, 52, C.white),
      rule(80, 500),
      body('Five remotes, visible speakers and a TV that took over the room.', 80, 540, 860, 32, C.white, { opacity: 0.82, fontWeight: 400 }),
      ...footer(2, CS, C.white),
    ]),
    page(C.white, [
      photoLight(0, 0, 1080, 560),
      eyebrow('Our solution', 80, 600, 900),
      head('Hidden tech, one remote', 80, 645, 920, 40, C.black),
      body('In-ceiling speakers, a frame-style TV and Savant control tie the room together.', 80, 710, 900, 28, C.char, { fontWeight: 400 }),
      ...footer(3, CS, C.black),
    ]),
    page(C.black, [
      eyebrow('The result', 80, 140, 900),
      ...statRows([['One remote', 'for the whole room'], ['Zero', 'visible speakers'], ['Every night', 'the family uses it'] ], C.white),
      ...footer(4, CS, C.white),
    ]),
    page(C.black, [photo(0, 0, 1080, 1080), fade(700, 380, 'rgba(0,0,0,0.65)'),
      body('The finished great room.', 80, 850, 760, 28, C.white, { fontWeight: 400 }), ...footer(5, CS, C.white)]),
    ctaSlide(C.blue, 6, CS, 'Let us write your story', 'Book a consultation with our design team.', 'Book a consultation'),
  ]);

  /* ---- Project: Behind the build (6), builder + trade audience ---- */
  const BB = 6;
  const step = (n, title, line) => page(C.white, [
    T(pad(n - 1), 80, 110, 300, { fontFamily: 'Montserrat', fontSize: 120, fontWeight: 700, color: C.blue, lineHeight: 1 }),
    head(title, 80, 270, 920, 46, C.black),
    body(line, 80, 345, 860, 30, C.char, { fontWeight: 400 }),
    photoLight(80, 470, 920, 400),
    logo(80, 916, 84, false), counter(n, BB, C.black),
  ]);
  const behindBuild = carousel('cht-build', 'CHT · Behind the Build', 'Project spotlight', [
    page(C.black, [
      photo(0, 0, 1080, 1080), fade(400, 680),
      eyebrow('Behind the build', 80, 600, 900),
      head('Anatomy of a theater install', 80, 645, 920, 64, C.white),
      body('How we build systems that last', 80, 815, 900, 28, C.white, { fontWeight: 400 }),
      ...footer(1, BB, C.white),
    ]),
    step(2, 'Prewire', 'Every cable planned and labeled before the drywall goes up.'),
    step(3, 'Rack build', 'Equipment built, tested and documented in our shop first.'),
    step(4, 'Calibration', 'Sound and picture tuned to the room, not the factory.'),
    step(5, 'Handoff', 'We walk your family through everything, then stay on call.'),
    page(C.black, [
      eyebrow('For builders + designers', 80, 290, 900),
      head('Partner with CHT on your next project', 80, 340, 920, 60, C.white),
      body('From prewire to handoff, matched to your craftsmanship.', 80, 560, 860, 30, C.white, { opacity: 0.85, fontWeight: 400 }),
      ...pill('Start a conversation', 80, 670, 440, C.blue, C.white),
      ...footer(6, BB, C.white),
    ]),
  ]);

  /* ---- Project: Seamless panorama (4). One wide photo flows across all slides. ---- */
  const PA = 4;
  const pano = (i) => photo(0, 0, 1080, 1080, { panoGroup: 'pano1', panoIndex: i, panoCount: PA });
  const panorama = carousel('cht-panorama', 'CHT · Panorama', 'Project spotlight', [
    page(C.black, [pano(0), fade(500, 580),
      eyebrow('Project spotlight', 80, 690, 900),
      head('Golden hour on the lake', 80, 735, 920, 56, C.white),
      logo(80, 916, 84, true), swipe(C.white, { shadow: true })]),
    page(C.black, [pano(1), fade(700, 380, 'rgba(0,0,0,0.55)'),
      body('Landscape audio tuned for every zone of the yard.', 80, 850, 760, 28, C.white, { fontWeight: 400 }), logo(80, 916, 84, true), counter(2, PA, C.white, { shadow: true })]),
    page(C.black, [pano(2), fade(700, 380, 'rgba(0,0,0,0.55)'),
      body('Lighting scenes that follow the sunset.', 80, 850, 760, 28, C.white, { fontWeight: 400 }), logo(80, 916, 84, true), counter(3, PA, C.white, { shadow: true })]),
    page(C.black, [pano(3), fade(420, 660),
      head('Turn your outdoor space into an oasis', 80, 620, 920, 48, C.white),
      ...pill('Book a consultation', 80, 780, 440, C.blue, C.white).map((e) => ({ ...e, y: e.y - 20 })),
      logo(80, 916, 84, true), counter(4, PA, C.white, { shadow: true })]),
  ]);
  panorama.note = 'Drop one wide photo on any slide and it flows across all four.';

  productFeature.series = 'product';
  techExplained.series = 'education';
  PS.TEMPLATES.unshift(
    projectShowcase, beforeAfter, homeTour, clientStory, behindBuild, panorama, gallery,
    productHero, productFeature, productCallouts, productCompare, partnerSpot,
    techExplained,
  );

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
    { name: 'Photo callout, right', bg: '#333333', els: [
      S('ellipse', 0, 21, 22, 22, { fill: C.blue }), rule(22, 30, 150, C.white, 3),
      head('Hidden speaker', 192, 8, 420, 32, C.white), body('A few words about it.', 192, 54, 420, 24, C.white, { fontWeight: 400 }),
    ] },
    { name: 'Photo callout, left', bg: '#333333', els: [
      head('Hidden speaker', 0, 8, 420, 32, C.white, { align: 'right' }), body('A few words about it.', 0, 54, 420, 24, C.white, { fontWeight: 400, align: 'right' }),
      rule(440, 30, 150, C.white, 3), S('ellipse', 590, 21, 22, 22, { fill: C.blue }),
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

  // Shared building blocks for project-specific carousels (js/project-*.js).
  PS.CHT_KIT = { C, T, S, I, head, eyebrow, body, mark, logo, counter, swipe, rule, pill, fade, photo, photoLight, page, carousel, ic: (name, x, y, size, color = C.blue, sw = 1.5) => ({ type: 'icon', icon: name, x, y, w: size, h: size, color, strokeWidth: sw }) };

  PS.BRAND_TEXT = [
    { name: 'Headline', style: 'font-family:Montserrat;font-weight:700;letter-spacing:.08em;font-size:20px', el: head('Add a headline', 0, 0, 900, 72, C.black) },
    { name: 'Eyebrow', style: 'font-family:Montserrat;font-weight:700;letter-spacing:.2em;font-size:12px;color:#00AEEF', el: eyebrow('Eyebrow label', 0, 0, 700) },
    { name: 'Subhead', style: 'font-family:Montserrat;font-weight:700;letter-spacing:.06em;font-size:15px', el: head('Add a subhead', 0, 0, 800, 38, C.char) },
    { name: 'Body', style: 'font-family:"Open Sans";font-weight:300;font-size:14px', el: body('Add body text in Open Sans. Keep it short and calm.', 0, 0, 800, 32, C.black) },
  ];
})();
