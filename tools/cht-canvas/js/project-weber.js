/* Weber Grill Orland Park: "Behind the Build" reveal carousel (Instagram portrait 1080×1350).
   Copy follows the campaign brief (Drive: 2026-Commercial-WeberGrill/CAMPAIGN.md):
   no dashes in copy, no client logo, CHT logo only, lead with craft and experience, DM-style CTA. */
(function () {
  'use strict';
  const PS = window.PS;
  const K = PS.CHT_KIT;
  const { C, T, S, I, head, eyebrow, body, logo, counter, swipe, rule, pill, fade, ic } = K;
  const N = 9, Hh = 1350;
  const img = (key, x, y, w, h, o = {}) => I(x, y, w, h, { src: 'brand:weber-' + key, placeholderColor: '#2b2b2b', ...o });
  const foot = (n, dark, o = {}) => [
    logo(80, Hh - 164, 84, dark, o.shadow ? { shadow: true } : {}),
    n === 1 ? swipe(C.blue, { y: Hh - 104, ...o }) : counter(n, N, dark ? C.white : C.black, { y: Hh - 104, ...o }),
  ];
  const page = (color, elements) => ({ background: { color, gradient: null, image: null }, elements });

  const weber = {
    id: 'cht-weber-reveal', name: 'Weber Grill · Behind the Build', format: 'ig_portrait', category: 'Project spotlight', series: 'project', brand: 'cht',
    design: { width: 1080, height: Hh, pages: [
      // 1 Cover
      page(C.black, [
        img('dining', 0, 0, 1080, 700),
        eyebrow('Behind the build', 80, 760, 900),
        head('Weber Grill Orland Park', 80, 805, 920, 64, C.white),
        body('Commercial AV across three zones, from open framing to opening night.', 80, 985, 880, 30, C.white, { opacity: 0.82, fontWeight: 400 }),
        ...foot(1, true),
      ]),
      // 2 Where it started
      page(C.black, [
        img('raw', 0, 0, 1080, 880, { cropY: 0.35 }),
        eyebrow('Where it started', 80, 930, 900),
        body('Raw framing. Open ceilings. Every cable run, speaker and screen mapped before the walls closed.', 80, 975, 900, 32, C.white, { fontWeight: 400 }),
        ...foot(2, true),
      ]),
      // 3 The plan: three zones
      page(C.black, [
        eyebrow('The plan', 80, 170, 900),
        head('Three zones. One system.', 80, 220, 920, 60, C.white),
        ...[['display', 'The bar', 'Pendant and in-ceiling audio, with a screen in view from every seat.'],
          ['speaker', 'Private dining room', 'Intimate, controlled sound and one intentional display.'],
          ['sun', 'Outdoor cooking school', 'Extreme weather speakers built for full exposure.']]
          .flatMap(([icn, t, sub], i) => { const y = 440 + i * 200; return [ic(icn, 80, y, 72), head(t, 190, y + 4, 810, 32, C.white), body(sub, 190, y + 54, 810, 26, C.white, { opacity: 0.75, fontWeight: 400 })]; }),
        ...foot(3, true),
      ]),
      // 4 The craft
      page(C.white, [
        img('crew', 0, 0, 1080, 890),
        eyebrow('The craft', 80, 930, 900),
        head('Done right inside the walls', 80, 975, 920, 40, C.black),
        body('Pre-wire, terminations and rack work, planned long before the drywall.', 80, 1035, 900, 28, C.char, { fontWeight: 400 }),
        ...foot(4, false),
      ]),
      // 5 The speakers
      page(C.white, [
        img('pendant', 80, 140, 450, 580),
        img('ceiling', 550, 140, 450, 580),
        eyebrow('Pendant', 80, 750, 450, C.black, { fontSize: 18, letterSpacing: 5 }),
        eyebrow('In-ceiling', 550, 750, 450, C.black, { fontSize: 18, letterSpacing: 5 }),
        rule(80, 815, 920, C.taupe, 2),
        head('Sonance in every zone', 80, 850, 920, 44, C.black),
        body('In-ceiling, pendant and extreme weather outdoor speakers, each matched to what its space demands.', 80, 920, 900, 28, C.char, { fontWeight: 400 }),
        ...foot(5, false),
      ]),
      // 6 The displays
      page(C.black, [
        img('tv', 80, 120, 920, 530),
        eyebrow('The displays', 80, 710, 900),
        head('Every seat gets a sightline', 80, 755, 920, 46, C.white),
        body('Screens placed from the seating plan out. At the bar, custom mounts tie into the gold pipe structure and a fabricated bar plate.', 80, 880, 900, 28, C.white, { opacity: 0.82, fontWeight: 400 }),
        ...foot(6, true),
      ]),
      // 7 The reveal
      page(C.black, [
        img('dining-pendants', 0, 0, 1080, 700),
        eyebrow('The reveal', 80, 750, 900),
        head('From studs to service', 80, 795, 920, 56, C.white),
        body('Every zone finished, tuned and ready for guests. The technology disappears and the experience takes over.', 80, 890, 900, 28, C.white, { opacity: 0.82, fontWeight: 400 }),
        ...foot(7, true),
      ]),
      // 8 Now open
      page(C.white, [
        img('exterior', 0, 0, 1080, 700),
        eyebrow('Now open', 80, 750, 900),
        head('Orland Park, Illinois', 80, 795, 920, 56, C.black),
        body('Stop in for a seat at the bar, a private dinner or a class at the outdoor cooking school.', 80, 890, 900, 28, C.char, { fontWeight: 400 }),
        ...foot(8, false),
      ]),
      // 9 CTA (DM style, per campaign guardrails)
      page(C.blue, [
        eyebrow('Hospitality + commercial', 80, 330, 900, C.white),
        head('Building a restaurant or hospitality space?', 80, 380, 920, 56, C.white),
        body('Bring us in before the walls close. Send us a DM and let us talk through your project.', 80, 620, 860, 30, C.white, { fontWeight: 400 }),
        ...pill('Send us a DM', 80, 760, 360, C.black, C.white),
        ...foot(9, true),
      ]),
    ] },
  };
  PS.TEMPLATES.unshift(weber);
})();
