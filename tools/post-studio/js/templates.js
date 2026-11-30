/* Post Studio — built-in templates. Coordinates are in the template's native pixel size.
   Image elements with src:null are placeholder frames: drop or upload a photo to fill them. */
(function () {
  'use strict';
  const PS = window.PS;

  const T = (text, x, y, w, o = {}) => ({
    type: 'text', text, x, y, w, h: 0,
    fontFamily: 'Inter', fontSize: 48, fontWeight: 400, italic: false, uppercase: false,
    color: '#111111', align: 'left', lineHeight: 1.2, letterSpacing: 0, ...o,
  });
  const S = (shape, x, y, w, h, o = {}) => ({ type: 'shape', shape, x, y, w, h, fill: '#000000', stroke: null, strokeWidth: 0, radius: 0, ...o });
  const I = (x, y, w, h, o = {}) => ({ type: 'image', src: null, x, y, w, h, radius: 0, placeholderColor: '#e5e7eb', ...o });
  const bg = (color, gradient = null) => ({ color, gradient, image: null });
  const G = (from, to, angle = 135) => ({ from, to, angle });
  const tpl = (id, name, format, category, background, elements) => {
    const f = PS.formatById(format);
    return { id, name, format, category, design: { width: f.w, height: f.h, background, elements } };
  };

  PS.TEMPLATES = [
    tpl('quote-bold', 'Bold Quote', 'ig_post', 'Quote', bg('#ff5f6d', G('#ff7a59', '#ff3d77', 135)), [
      S('rect', 70, 70, 940, 940, { fill: 'transparent', stroke: '#ffffff', strokeWidth: 4, radius: 32 }),
      T('“', 130, 100, 300, { fontFamily: 'Playfair Display', fontSize: 280, fontWeight: 700, color: '#ffffff', lineHeight: 1 }),
      T('Small steps every day add up to big results.', 140, 380, 800, { fontFamily: 'Playfair Display', fontSize: 84, fontWeight: 700, color: '#ffffff', lineHeight: 1.15 }),
      S('rect', 140, 830, 80, 6, { fill: '#ffffff' }),
      T('YOUR NAME', 140, 860, 700, { fontFamily: 'Montserrat', fontSize: 32, fontWeight: 700, color: '#ffffff', letterSpacing: 6 }),
    ]),

    tpl('flash-sale', 'Flash Sale', 'ig_post', 'Sale', bg('#111827'), [
      S('ellipse', 700, -200, 640, 640, { fill: '#facc15' }),
      S('ellipse', -200, 760, 520, 520, { fill: '#f43f5e' }),
      T('LIMITED TIME', 90, 120, 600, { fontFamily: 'Montserrat', fontSize: 30, fontWeight: 700, color: '#f43f5e', letterSpacing: 8 }),
      T('FLASH', 90, 190, 900, { fontFamily: 'Bebas Neue', fontSize: 260, color: '#ffffff', lineHeight: 0.9 }),
      T('SALE', 90, 420, 900, { fontFamily: 'Bebas Neue', fontSize: 260, color: '#facc15', lineHeight: 0.9 }),
      T('Up to 50% off everything — this weekend only.', 90, 680, 640, { fontFamily: 'Poppins', fontSize: 40, color: '#e5e7eb', lineHeight: 1.35 }),
      S('rect', 90, 860, 340, 90, { fill: '#facc15', radius: 45 }),
      T('SHOP NOW', 90, 884, 340, { fontFamily: 'Poppins', fontSize: 34, fontWeight: 700, color: '#111827', align: 'center', letterSpacing: 3 }),
    ]),

    tpl('product-launch', 'Product Launch', 'ig_portrait', 'Promotion', bg('#f5f1ea'), [
      I(0, 0, 1080, 760, { placeholderColor: '#d6cfc4' }),
      S('rect', 60, 700, 260, 64, { fill: '#1f2937', radius: 32 }),
      T('NEW ARRIVAL', 60, 718, 260, { fontFamily: 'Montserrat', fontSize: 24, fontWeight: 700, color: '#ffffff', align: 'center', letterSpacing: 4 }),
      T('Meet the Everyday Tote', 60, 820, 960, { fontFamily: 'DM Serif Display', fontSize: 96, color: '#1f2937', lineHeight: 1.05 }),
      T('Handmade, durable and ready for anything. Available online and in store.', 60, 1050, 900, { fontFamily: 'Inter', fontSize: 34, color: '#4b5563', lineHeight: 1.4 }),
      T('shop.yourbrand.com  →', 60, 1220, 900, { fontFamily: 'Inter', fontSize: 32, fontWeight: 700, color: '#1f2937' }),
    ]),

    tpl('tip-of-day', 'Tip of the Day', 'ig_post', 'Education', bg('#e0f2fe'), [
      S('rect', 60, 60, 960, 960, { fill: '#ffffff', radius: 48, shadow: true }),
      S('ellipse', 120, 130, 150, 150, { fill: '#0ea5e9' }),
      T('#1', 120, 171, 150, { fontFamily: 'Poppins', fontSize: 56, fontWeight: 800, color: '#ffffff', align: 'center' }),
      T('TIP OF THE DAY', 300, 183, 600, { fontFamily: 'Poppins', fontSize: 36, fontWeight: 700, color: '#0ea5e9', letterSpacing: 4 }),
      T('Batch your content: plan a whole week of posts in one sitting.', 120, 360, 840, { fontFamily: 'Poppins', fontSize: 68, fontWeight: 700, color: '#0f172a', lineHeight: 1.2 }),
      S('rect', 120, 840, 120, 6, { fill: '#0ea5e9', radius: 3 }),
      T('Save this post for later', 120, 880, 840, { fontFamily: 'Inter', fontSize: 32, color: '#64748b' }),
    ]),

    tpl('testimonial', 'Testimonial', 'ig_post', 'Testimonial', bg('#fef3c7'), [
      I(390, 110, 300, 300, { radius: 150, placeholderColor: '#fcd34d' }),
      ...[0, 1, 2, 3, 4].map((k) => S('star', 358 + k * 76, 450, 60, 60, { fill: '#f59e0b' })),
      T('“Absolutely love working with this team. Fast, friendly, and the results speak for themselves.”', 120, 560, 840, { fontFamily: 'Lora', fontSize: 50, italic: true, color: '#451a03', align: 'center', lineHeight: 1.35 }),
      T('JORDAN LEE', 0, 890, 1080, { fontFamily: 'Montserrat', fontSize: 32, fontWeight: 800, color: '#92400e', align: 'center', letterSpacing: 6 }),
      T('Happy customer', 0, 940, 1080, { fontFamily: 'Inter', fontSize: 28, color: '#b45309', align: 'center' }),
    ]),

    tpl('holiday', 'Holiday Greetings', 'ig_post', 'Seasonal', bg('#064e3b', G('#065f46', '#022c22', 180)), [
      S('star', 140, 140, 60, 60, { fill: '#fcd34d' }),
      S('star', 520, 120, 44, 44, { fill: '#fde68a' }),
      S('star', 880, 200, 40, 40, { fill: '#fcd34d' }),
      S('star', 820, 820, 70, 70, { fill: '#fde68a' }),
      S('star', 180, 860, 36, 36, { fill: '#fcd34d' }),
      T('Happy', 0, 320, 1080, { fontFamily: 'Pacifico', fontSize: 150, color: '#fef3c7', align: 'center', lineHeight: 1.1 }),
      T('HOLIDAYS', 0, 500, 1080, { fontFamily: 'Montserrat', fontSize: 120, fontWeight: 800, color: '#fcd34d', align: 'center', letterSpacing: 12 }),
      T('Wishing you joy, peace and a wonderful new year.', 190, 690, 700, { fontFamily: 'Lora', fontSize: 40, italic: true, color: '#d1fae5', align: 'center', lineHeight: 1.4 }),
      T('— From all of us at Your Brand', 0, 900, 1080, { fontFamily: 'Inter', fontSize: 28, color: '#a7f3d0', align: 'center' }),
    ]),

    tpl('carousel-cover', 'Carousel Cover', 'ig_portrait', 'Education', bg('#1e293b'), [
      S('rect', 80, 300, 140, 12, { fill: '#fbbf24', radius: 6 }),
      T('5 MISTAKES', 80, 380, 920, { fontFamily: 'Bebas Neue', fontSize: 200, color: '#f8fafc', lineHeight: 0.95 }),
      T('to avoid when starting a small business', 80, 580, 860, { fontFamily: 'Inter', fontSize: 64, fontWeight: 700, color: '#fbbf24', lineHeight: 1.15 }),
      T('@yourhandle', 80, 1180, 500, { fontFamily: 'Inter', fontSize: 32, color: '#94a3b8' }),
      T('Swipe →', 600, 1176, 400, { fontFamily: 'Inter', fontSize: 36, fontWeight: 700, color: '#f8fafc', align: 'right' }),
    ]),

    tpl('event-story', 'Event Invite', 'story', 'Event', bg('#4f46e5', G('#4f46e5', '#db2777', 160)), [
      S('ellipse', 640, -200, 700, 700, { fill: 'rgba(255,255,255,0.12)' }),
      S('ellipse', -300, 1400, 800, 800, { fill: 'rgba(255,255,255,0.10)' }),
      T("YOU'RE INVITED", 100, 300, 880, { fontFamily: 'Montserrat', fontSize: 40, fontWeight: 700, color: '#fde68a', letterSpacing: 10 }),
      T('Summer Rooftop Party', 100, 380, 880, { fontFamily: 'Playfair Display', fontSize: 150, fontWeight: 700, color: '#ffffff', lineHeight: 1.0 }),
      S('rect', 100, 980, 880, 300, { fill: 'rgba(255,255,255,0.15)', radius: 36 }),
      T('SATURDAY · JULY 12', 160, 1040, 760, { fontFamily: 'Montserrat', fontSize: 44, fontWeight: 700, color: '#ffffff', letterSpacing: 3 }),
      T('7:00 PM — Late', 160, 1110, 760, { fontFamily: 'Inter', fontSize: 40, color: '#f5f3ff' }),
      T('The Grand Terrace, Downtown', 160, 1170, 760, { fontFamily: 'Inter', fontSize: 40, color: '#f5f3ff' }),
      S('rect', 100, 1560, 880, 130, { fill: '#ffffff', radius: 65 }),
      T('RSVP — LINK IN BIO', 100, 1600, 880, { fontFamily: 'Montserrat', fontSize: 42, fontWeight: 800, color: '#4f46e5', align: 'center', letterSpacing: 4 }),
    ]),

    tpl('countdown-story', 'Countdown', 'story', 'Event', bg('#111111'), [
      S('rect', 80, 80, 920, 1760, { fill: 'transparent', stroke: '#f97316', strokeWidth: 6, radius: 40 }),
      T('ONLY', 0, 520, 1080, { fontFamily: 'Anton', fontSize: 110, color: '#ffffff', align: 'center', letterSpacing: 6 }),
      T('3', 0, 640, 1080, { fontFamily: 'Anton', fontSize: 520, color: '#f97316', align: 'center', lineHeight: 1 }),
      T('DAYS TO GO', 0, 1180, 1080, { fontFamily: 'Anton', fontSize: 110, color: '#ffffff', align: 'center', letterSpacing: 6 }),
      T('Grand opening · Main Street', 0, 1360, 1080, { fontFamily: 'Inter', fontSize: 44, color: '#d4d4d4', align: 'center' }),
    ]),

    tpl('photo-story', 'Photo Story', 'story', 'Promotion', bg('#0f172a'), [
      I(0, 0, 1080, 1920, { placeholderColor: '#334155' }),
      S('rect', 0, 1180, 1080, 740, { fill: 'rgba(15,23,42,0.72)' }),
      T('BEHIND THE SCENES', 90, 1280, 900, { fontFamily: 'Space Grotesk', fontSize: 40, fontWeight: 700, color: '#5eead4', letterSpacing: 8 }),
      T('How we make every order by hand', 90, 1350, 900, { fontFamily: 'Space Grotesk', fontSize: 96, fontWeight: 700, color: '#ffffff', lineHeight: 1.05 }),
      T('Tap the link to see the full story', 90, 1700, 900, { fontFamily: 'Inter', fontSize: 40, color: '#cbd5e1' }),
    ]),

    tpl('hiring', "We're Hiring", 'li_post', 'Business', bg('#0f172a'), [
      S('rect', 760, 0, 440, 627, { fill: '#22c55e' }),
      I(800, 60, 360, 507, { radius: 24, placeholderColor: '#16a34a' }),
      T("WE'RE HIRING", 70, 80, 640, { fontFamily: 'Space Grotesk', fontSize: 30, fontWeight: 700, color: '#22c55e', letterSpacing: 6 }),
      T('Senior Product Designer', 70, 130, 660, { fontFamily: 'Space Grotesk', fontSize: 72, fontWeight: 700, color: '#ffffff', lineHeight: 1.05 }),
      T('Remote · Full-time · Competitive salary', 70, 320, 640, { fontFamily: 'Inter', fontSize: 28, color: '#cbd5e1' }),
      S('rect', 70, 470, 260, 72, { fill: '#22c55e', radius: 12 }),
      T('Apply today', 70, 489, 260, { fontFamily: 'Inter', fontSize: 28, fontWeight: 700, color: '#0f172a', align: 'center' }),
    ]),

    tpl('webinar', 'Webinar', 'li_post', 'Event', bg('#0b1e3f', G('#0b1e3f', '#1d4ed8', 120)), [
      S('rect', 0, 0, 16, 627, { fill: '#38bdf8' }),
      T('FREE WEBINAR', 80, 70, 700, { fontFamily: 'Montserrat', fontSize: 26, fontWeight: 700, color: '#38bdf8', letterSpacing: 6 }),
      T('Growing Your Business with Social Media', 80, 115, 700, { fontFamily: 'Montserrat', fontSize: 56, fontWeight: 800, color: '#ffffff', lineHeight: 1.1 }),
      T('Thursday, Jan 15 · 12:00 PM ET', 80, 400, 700, { fontFamily: 'Inter', fontSize: 28, color: '#e0f2fe' }),
      S('rect', 80, 480, 230, 64, { fill: '#38bdf8', radius: 32 }),
      T('Register', 80, 496, 230, { fontFamily: 'Inter', fontSize: 26, fontWeight: 700, color: '#0b1e3f', align: 'center' }),
      S('ellipse', 858, 108, 284, 284, { fill: '#38bdf8' }),
      I(870, 120, 260, 260, { radius: 130, placeholderColor: '#1e40af' }),
      T('Alex Morgan', 820, 420, 360, { fontFamily: 'Inter', fontSize: 28, fontWeight: 700, color: '#ffffff', align: 'center' }),
      T('Head of Marketing', 820, 460, 360, { fontFamily: 'Inter', fontSize: 22, color: '#bfdbfe', align: 'center' }),
    ]),

    tpl('blog-promo', 'Blog Promo', 'fb_post', 'Promotion', bg('#ffffff'), [
      I(0, 0, 560, 630, { placeholderColor: '#e2e8f0' }),
      T('NEW ON THE BLOG', 620, 90, 520, { fontFamily: 'Inter', fontSize: 24, fontWeight: 700, color: '#e11d48', letterSpacing: 5 }),
      T('7 Simple Ways to Boost Your Engagement', 620, 140, 520, { fontFamily: 'Playfair Display', fontSize: 56, fontWeight: 700, color: '#111827', lineHeight: 1.1 }),
      T('Practical ideas you can use today.', 620, 390, 520, { fontFamily: 'Inter', fontSize: 26, color: '#4b5563' }),
      T('Read more →', 620, 500, 520, { fontFamily: 'Inter', fontSize: 28, fontWeight: 700, color: '#e11d48' }),
    ]),

    tpl('announcement-x', 'Big Announcement', 'x_post', 'Business', bg('#f8fafc'), [
      S('ellipse', 1150, -250, 700, 700, { fill: '#c7d2fe' }),
      S('rect', 110, 160, 90, 90, { fill: '#6366f1', radius: 20 }),
      T('Big news is coming.', 110, 330, 1200, { fontFamily: 'Poppins', fontSize: 140, fontWeight: 800, color: '#1e1b4b', lineHeight: 1.05 }),
      T('Stay tuned — we’ll share the details on Monday.', 110, 690, 1200, { fontFamily: 'Inter', fontSize: 44, color: '#475569' }),
    ]),

    tpl('yt-thumb', 'Video Thumbnail', 'yt_thumb', 'YouTube', bg('#fde047'), [
      I(700, 0, 580, 720, { placeholderColor: '#facc15' }),
      S('rect', 60, 90, 300, 70, { fill: '#dc2626', radius: 10, rotation: -3 }),
      T('NEW VIDEO', 60, 101, 300, { fontFamily: 'Anton', fontSize: 40, color: '#ffffff', align: 'center', letterSpacing: 4, rotation: -3 }),
      T('I TRIED IT FOR 30 DAYS', 60, 200, 640, { fontFamily: 'Anton', fontSize: 120, color: '#111111', lineHeight: 1.0 }),
      T('(here’s what happened)', 60, 600, 640, { fontFamily: 'Caveat', fontSize: 60, fontWeight: 700, color: '#111111' }),
    ]),

    tpl('pin-guide', 'Pinterest Guide', 'pin', 'Education', bg('#fdf2f8'), [
      I(0, 0, 1000, 700, { placeholderColor: '#fbcfe8' }),
      S('rect', 80, 600, 840, 820, { fill: '#ffffff', radius: 32, shadow: true }),
      T('10 COZY', 120, 660, 760, { fontFamily: 'Bebas Neue', fontSize: 120, color: '#be185d', align: 'center', lineHeight: 1 }),
      T('Winter Home Ideas', 120, 790, 760, { fontFamily: 'Playfair Display', fontSize: 84, italic: true, color: '#831843', align: 'center', lineHeight: 1.1 }),
      S('rect', 440, 930, 120, 6, { fill: '#be185d', radius: 3 }),
      T('Simple, budget-friendly ways to make your space feel warm and inviting.', 160, 980, 680, { fontFamily: 'Lora', fontSize: 38, color: '#6b7280', align: 'center', lineHeight: 1.4 }),
      T('YOURBLOG.COM', 120, 1300, 760, { fontFamily: 'Montserrat', fontSize: 30, fontWeight: 700, color: '#be185d', align: 'center', letterSpacing: 6 }),
    ]),
  ];

  /* Text presets for the Text panel (sizes relative to a 1080px canvas; scaled on insert). */
  PS.TEXT_COMBOS = [
    { name: 'Big sale', els: [
      T('BIG SALE', 0, 0, 800, { fontFamily: 'Bebas Neue', fontSize: 200, color: '#111111', align: 'center', lineHeight: 0.95 }),
      T('UP TO 50% OFF', 0, 200, 800, { fontFamily: 'Poppins', fontSize: 48, fontWeight: 700, color: '#e11d48', align: 'center', letterSpacing: 6 }),
    ] },
    { name: 'Thank you', els: [
      T('Thank you', 0, 0, 800, { fontFamily: 'Playfair Display', fontSize: 140, italic: true, color: '#111111', align: 'center', lineHeight: 1.1 }),
      T('FOR YOUR SUPPORT', 0, 170, 800, { fontFamily: 'Montserrat', fontSize: 36, fontWeight: 700, color: '#555555', align: 'center', letterSpacing: 8 }),
    ] },
    { name: 'Hello', els: [
      T('Hello!', 0, 0, 800, { fontFamily: 'Pacifico', fontSize: 160, color: '#7c3aed', align: 'center', lineHeight: 1.2 }),
      T('Welcome to our page', 0, 210, 800, { fontFamily: 'Inter', fontSize: 44, color: '#333333', align: 'center' }),
    ] },
    { name: 'Coming soon', els: [
      T('COMING SOON', 0, 0, 800, { fontFamily: 'Anton', fontSize: 130, color: '#111111', align: 'center', lineHeight: 1 }),
      T('Stay tuned', 0, 150, 800, { fontFamily: 'Caveat', fontSize: 64, fontWeight: 700, color: '#f97316', align: 'center' }),
    ] },
  ];

  PS.makeText = T;
  PS.makeShape = S;
  PS.makeImage = I;
})();
