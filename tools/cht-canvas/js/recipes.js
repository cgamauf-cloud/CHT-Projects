/* CHT Canvas: story recipes. Each one is a proven slide order with starter copy in the CHT voice.
   They power the CHT templates, the Create screen and the AI writer.
   House rules: experience first, one idea per slide, 25 words or fewer, sentence case, no dashes, no specs in headlines. */
(function () {
  'use strict';
  const PS = window.PS;
  const s = (kind, o) => ({ kind, ...o });

  PS.RECIPES = [
    { id: 'reveal', name: 'Project reveal', look: 'cinema', series: 'project', pillar: 'showcase', audience: 'homeowners', about: 'Open with the finished room, then tell the short story of how it got there.',
      slides: [
        s('cover', { kicker: 'Project reveal', headline: 'A room that sets its own mood' }),
        s('photo', { headline: 'It started with one wish. Make movie night feel like an event.' }),
        s('split', { kicker: 'The challenge', headline: 'Big sound, no visible gear', body: 'The family wanted a true theater without giving up the room they loved.' }),
        s('split', { kicker: 'The idea', headline: 'Hide everything but the picture', body: 'Every speaker sits behind fabric. The screen is the only thing you see.' }),
        s('photo', { headline: 'The detail you never notice is the one we spent the longest on.' }),
        s('photo', { headline: 'One button. Lights fall, shades close, the film begins.' }),
        s('quote', { kicker: 'In their words', headline: 'Add a short line from your client here, with their permission.', body: 'Client name, town' }),
        s('close', { headline: 'Thinking about your own space?', body: 'Details in the caption.' }),
      ] },
    { id: 'beforeafter', name: 'Before and after', look: 'cinema', series: 'project', pillar: 'showcase', audience: 'homeowners', about: 'Show the change first. Explain it second.',
      slides: [
        s('cover', { kicker: 'Before and after', headline: 'Same room. New life.' }),
        s('pair', { labels: ['Before', 'After'], headline: 'From spare basement to favorite room' }),
        s('split', { kicker: 'What changed', headline: 'We started with the light', body: 'Layers of light replaced one bright fixture, so the room can shift with the evening.' }),
        s('photo', { headline: 'Wires, boxes and remotes are gone. The room is what is left.' }),
        s('photo', { headline: 'Now it is where everyone ends up.' }),
        s('close', { headline: 'Have a room that could be more?', body: 'Send us a message. We would love to see it.' }),
      ] },
    { id: 'tour', name: 'Whole home tour', look: 'gallery', series: 'project', pillar: 'showcase', audience: 'homeowners', about: 'A magazine style walk through the house, one room per slide.',
      slides: [
        s('cover', { kicker: 'Home tour', headline: 'A home that knows the time of day', body: 'Add the town or neighborhood' }),
        s('photo', { headline: 'Morning begins with soft light in the kitchen.' }),
        s('split', { kicker: 'Living room', headline: 'Music with nowhere to look', body: 'Sound fills the space. The speakers stay out of the conversation.' }),
        s('split', { kicker: 'Primary suite', headline: 'Shades that rise with you', body: 'No alarm. Just daylight, at your pace.' }),
        s('photo', { headline: 'Outside, the evening carries on.' }),
        s('split', { kicker: 'Lower level', headline: 'The room everyone asks about', body: 'A private cinema, a few steps from the kitchen.' }),
        s('statement', { headline: 'Good technology does not ask for your attention.' }),
        s('close', { headline: 'See how your home could feel', body: 'Book a visit to our Chicago showroom.' }),
      ] },
    { id: 'detail', name: 'The detail you never notice', look: 'cinema', series: 'project', pillar: 'craft', audience: 'designers', about: 'Close ups of one beautiful, hidden decision.',
      slides: [
        s('cover', { kicker: 'The details', headline: 'Look closely. That is the point.' }),
        s('photo', { headline: 'There are speakers in this photo.' }),
        s('split', { kicker: 'Why it matters', headline: 'Nothing competes with the design', body: 'Finishes are matched to the wall, so the room keeps its lines.' }),
        s('photo', { headline: 'Planned with the designer before a single wall closed.' }),
        s('close', { headline: 'Designing a space right now?', body: 'Bring us in early. We make technology disappear.' }),
      ] },
    { id: 'product', name: 'Product spotlight', look: 'gallery', series: 'product', pillar: 'product', audience: 'homeowners', about: 'A product living in a real room. The feeling leads, the gear name goes in the caption.',
      slides: [
        s('cover', { kicker: 'In the room', headline: 'The quietest upgrade in the house' }),
        s('photo', { headline: 'You see the view. You do not see the shade.' }),
        s('split', { kicker: 'What it feels like', headline: 'The glare is gone, the light stays', body: 'The room keeps its glow through the brightest part of the afternoon.' }),
        s('split', { kicker: 'How you use it', headline: 'One touch, or none at all', body: 'It follows the sun, or your schedule, or a word from the sofa.' }),
        s('photo', { headline: 'Made to belong here, not to be noticed.' }),
        s('close', { headline: 'Come and feel the difference', body: 'It is on display in our Chicago showroom.' }),
      ] },
    { id: 'collection', name: 'Product collection', look: 'gallery', series: 'product', pillar: 'product', audience: 'designers', about: 'A small edit of pieces that belong together.',
      slides: [
        s('cover', { kicker: 'The edit', headline: 'Three pieces we keep coming back to' }),
        s('split', { kicker: 'One', headline: 'For the wall', body: 'Say what it does for the room, not what it is made of.' }),
        s('split', { kicker: 'Two', headline: 'For the ceiling', body: 'Say what it does for the room, not what it is made of.' }),
        s('split', { kicker: 'Three', headline: 'For the garden', body: 'Say what it does for the room, not what it is made of.' }),
        s('close', { headline: 'Want to see them together?', body: 'Visit the showroom and bring your floor plan.' }),
      ] },
    { id: 'client', name: 'Client story', look: 'gallery', series: 'project', pillar: 'client', audience: 'homeowners', about: 'Their words carry it. Use only with permission.',
      slides: [
        s('cover', { kicker: 'Client story', headline: 'What changed once we moved in' }),
        s('quote', { headline: 'Add a real line from your client here.', body: 'Client name, town' }),
        s('split', { kicker: 'What they asked for', headline: 'Less to think about', body: 'One home, one simple way to run it.' }),
        s('photo', { headline: 'A year later, this is still the favorite seat.' }),
        s('close', { headline: 'What would you change first?', body: 'Tell us in the comments.' }),
      ] },
    { id: 'process', name: 'Behind the build', look: 'cinema', series: 'project', pillar: 'process', audience: 'homeowners', about: 'The making of a project, from framing to first evening.',
      slides: [
        s('cover', { kicker: 'Behind the build', headline: 'Before the room, there was the plan' }),
        s('photo', { headline: 'Day one. Open walls and a long list of ideas.' }),
        s('split', { kicker: 'Planning', headline: 'Every cable has a reason', body: 'We map each run with the builder before the walls close.' }),
        s('split', { kicker: 'Craft', headline: 'Clean behind the scenes too', body: 'You will never see it. We build it as if you will.' }),
        s('split', { kicker: 'Tuning', headline: 'Then we listen', body: 'The last step is done by ear, in your room, with your furniture in place.' }),
        s('photo', { headline: 'And then the lights go down.' }),
        s('close', { headline: 'Building something this year?', body: 'The best results start before the drywall.' }),
      ] },
    { id: 'builder', name: 'Before the drywall', look: 'studio', series: 'education', pillar: 'trade', audience: 'builders', about: 'A builder post: what to plan for while the walls are open.',
      slides: [
        s('cover', { kicker: 'For builders', headline: 'Where every wire goes, before the drywall' }),
        s('plan', { kicker: 'The plan', headline: 'Three decisions to make while walls are open', body: '1. Speakers  2. Screens  3. Equipment closet' }),
        s('list', { kicker: 'On your schedule', headline: 'When to bring us in', items: ['Design. We mark up your drawings.', 'After electrical. We run every cable.', 'Before insulation. We photograph each wall.', 'After paint. We finish and tune.'] }),
        s('split', { kicker: 'Why it matters', headline: 'No change orders over a missing cable', body: 'A labeled, documented prewire keeps your schedule and your walls intact.' }),
        s('photo', { headline: 'Your buyer sees a finished room. You know what is behind it.' }),
        s('close', { headline: 'Have plans on your desk?', body: 'Send them over. We will mark them up with you.' }),
      ] },
    { id: 'howitworks', name: 'How it works', look: 'studio', series: 'education', pillar: 'education', audience: 'homeowners', about: 'One question, answered simply.',
      slides: [
        s('cover', { kicker: 'How it works', headline: 'What happens when you press Good Night' }),
        s('list', { kicker: 'One button', headline: 'The house takes it from there', items: ['Lights fade, room by room.', 'Doors lock.', 'Shades lower.', 'Music fades out last.'] }),
        s('plan', { kicker: 'Where it lives', headline: 'The parts you never see', body: '1. Keypad  2. Lighting  3. Equipment closet' }),
        s('statement', { headline: 'It takes one second. It took us weeks to make it feel that simple.' }),
        s('close', { headline: 'What would your button do?', body: 'Tell us in the comments.' }),
      ] },
    { id: 'markup', name: 'Blueprint markup offer', look: 'studio', series: 'education', pillar: 'trade', audience: 'builders', about: 'Invites builders and architects to send a plan for a markup.',
      slides: [
        s('cover', { kicker: 'For builders and architects', headline: 'Send us a floor plan. Get it back marked up.' }),
        s('plan', { kicker: 'What you get', headline: 'Every location, on your drawing', body: '1. Speaker locations  2. Screen walls  3. Equipment space' }),
        s('list', { kicker: 'How it goes', headline: 'Three easy steps', items: ['Send the plan as a PDF.', 'We call with a few questions.', 'You get a clean markup your team can build from.'] }),
        s('close', { headline: 'Have a project coming up?', body: 'Message us with the word PLANS.' }),
      ] },
    { id: 'tips', name: 'Things to know', look: 'gallery', series: 'education', pillar: 'education', audience: 'homeowners', about: 'A save worthy list. Works well for questions you hear every week.',
      slides: [
        s('cover', { kicker: 'Before you build', headline: 'Four things to decide early' }),
        s('split', { kicker: 'One', headline: 'Where people will sit', body: 'The seats come first. The screen follows.' }),
        s('split', { kicker: 'Two', headline: 'What you want to hide', body: 'Everything can disappear if we know before the walls close.' }),
        s('split', { kicker: 'Three', headline: 'How the light should feel', body: 'Plan for evenings, not just for bright afternoons.' }),
        s('split', { kicker: 'Four', headline: 'Who will use it', body: 'If a guest can run it, we got it right.' }),
        s('close', { headline: 'Save this for your next project', body: 'Send it to someone who is building.' }),
      ] },
    { id: 'room', name: 'Room of the month', look: 'cinema', series: 'project', pillar: 'showcase', audience: 'homeowners', about: 'A repeating series. Keep the cover the same every month and change the photo.',
      slides: [
        s('cover', { kicker: 'Room of the month', headline: 'The listening room' }),
        s('photo', { headline: 'Two chairs, one record, no distractions.' }),
        s('split', { kicker: 'The feeling', headline: 'Built for an hour alone', body: 'Quiet walls, warm light, and sound that sits right in front of you.' }),
        s('photo', { headline: 'Which room would you save for yourself?' }),
        s('close', { headline: 'See you next month', body: 'Follow along for the next room.' }),
      ] },
    { id: 'single', name: 'One photo, one line', look: 'cinema', series: 'project', pillar: 'showcase', audience: 'homeowners', about: 'A single post. Let the photo do the work.',
      slides: [s('cover', { kicker: 'Evening scene', headline: 'The best seat in the house' })] },
    { id: 'storyset', name: 'Story set', look: 'cinema', series: 'project', pillar: 'process', audience: 'homeowners', format: 'story', about: 'Three Story frames: hook, moment, question.',
      slides: [
        s('cover', { kicker: 'On site today', headline: 'Guess what this room becomes' }),
        s('photo', { headline: 'Halfway there.' }),
        s('close', { headline: 'Would you sit front row or back row?', body: 'Add a poll sticker here.' }),
      ] },
    { id: 'event', name: 'Showroom invitation', look: 'gallery', series: 'event', pillar: 'community', audience: 'homeowners', about: 'Invite people in. One clear date, one clear place.',
      slides: [
        s('cover', { kicker: 'You are invited', headline: 'An evening at the showroom', body: 'Add the date and time' }),
        s('photo', { headline: 'See it, hear it, sit in it.' }),
        s('close', { headline: 'Save your seat', body: '3100 N Tripp Ave, Chicago. Reply to reserve.' }),
      ] },
    { id: 'faq', name: 'Questions we hear every week', look: 'studio', series: 'education', pillar: 'education', audience: 'homeowners', about: 'Real questions, answered in one breath each.',
      slides: [
        s('cover', { kicker: 'You asked', headline: 'Three questions we hear every week' }),
        s('statement', { kicker: 'Question one', headline: 'When should we call you?', body: 'Before the walls close. The earlier we see the plans, the less you see of us later.' }),
        s('statement', { kicker: 'Question two', headline: 'Will my parents be able to use it?', body: 'Yes. If a guest needs a lesson, we have not finished.' }),
        s('statement', { kicker: 'Question three', headline: 'Can you work with our designer?', body: 'We hope so. It is how the best rooms happen.' }),
        s('close', { headline: 'What would you ask?', body: 'Leave it in the comments.' }),
      ] },
    { id: 'myth', name: 'What people get wrong', look: 'cinema', series: 'education', pillar: 'education', audience: 'homeowners', about: 'Turns a common belief around. Good for saves and comments.',
      slides: [
        s('cover', { kicker: 'Worth knowing', headline: 'What people get wrong about home theaters' }),
        s('statement', { kicker: 'They think', headline: 'You need a basement.' }),
        s('split', { kicker: 'In truth', headline: 'You need a plan', body: 'A bonus room or a quiet corner can carry a film beautifully.' }),
        s('statement', { kicker: 'They think', headline: 'It has to look like a cinema.' }),
        s('split', { kicker: 'In truth', headline: 'It can look like your home', body: 'The screen appears when you want it. The rest of the time, it is a living room.' }),
        s('close', { headline: 'What did you believe?', body: 'Tell us in the comments.' }),
      ] },
    { id: 'partner', name: 'Thank a partner', look: 'gallery', series: 'project', pillar: 'trade', audience: 'designers', about: 'Give the credit away. Tag the builder, designer or architect.',
      slides: [
        s('cover', { kicker: 'Made together', headline: 'The people who made this room possible' }),
        s('photo', { headline: 'The designer who chose every line.' }),
        s('photo', { headline: 'The builder who held the schedule.' }),
        s('split', { kicker: 'Our part', headline: 'Making sure you never notice ours', body: 'Good partners make quiet technology possible.' }),
        s('close', { headline: 'Thank you', body: 'Tag the team in the caption.' }),
      ] },
    { id: 'hiring', name: 'We are hiring', look: 'studio', series: 'event', pillar: 'community', audience: 'business', about: 'Shows the craft first, the job second.',
      slides: [
        s('cover', { kicker: 'Join the team', headline: 'Come build rooms people remember' }),
        s('list', { kicker: 'You might fit here', headline: 'If this sounds like you', items: ['You label the cable nobody will see.', 'You leave a home cleaner than you found it.', 'You like getting it right.'] }),
        s('photo', { headline: 'This is what a good day looks like.' }),
        s('close', { headline: 'Send us a note', body: 'Tell us what you are proud of building.' }),
      ] },
    { id: 'greeting', name: 'Season greeting', look: 'cinema', series: 'event', pillar: 'community', audience: 'homeowners', about: 'One warm photo, one kind line. No selling.',
      slides: [s('cover', { kicker: 'From all of us', headline: 'Wishing you a warm room and good company' })] },
    { id: 'thisorthat', name: 'This or that', look: 'cinema', series: 'education', pillar: 'community', audience: 'homeowners', format: 'story', about: 'Story frames made for a poll sticker.',
      slides: [
        s('cover', { kicker: 'Quick question', headline: 'Which one is yours?' }),
        s('pair', { labels: ['This', 'That'], headline: 'Add a poll here' }),
        s('pair', { labels: ['This', 'That'], headline: 'And this one?' }),
        s('close', { headline: 'We will share the winner tomorrow', body: 'Come back and see.' }),
      ] },
  ];
  PS.recipeById = (id) => PS.RECIPES.find((r) => r.id === id);

  // Templates are laid out on first use, after the fonts have loaded, so text is measured correctly.
  const lazy = (r) => {
    const f = PS.formatById(r.format || 'ig_portrait');
    let d;
    return { id: 'story-' + r.id, name: r.name, format: f.id, category: PS.LOOKS[r.look].name + ' look', series: r.series, brand: 'cht', gen: 2, recipe: r.id, about: r.about,
      get design() { return (d ??= { width: f.w, height: f.h, pages: PS.story.render(r.slides, { look: r.look, w: f.w, h: f.h }) }); } };
  };
  PS.TEMPLATES.unshift(...PS.RECIPES.map(lazy));

  // Instagram highlight covers: one icon per Story-size slide, centered where Instagram crops the circle.
  const HL = [['film', 'Theaters'], ['home', 'Smart home'], ['bulb', 'Lighting'], ['shades', 'Shades'], ['music', 'Music'], ['sun', 'Outdoor'], ['wifi', 'Networks'], ['shield', 'Security'], ['pin', 'Showroom'], ['check', 'Reviews']];
  const covers = (id, name, bg, ink, look) => ({ id, name, format: 'story', category: look, series: 'event', brand: 'cht', gen: 2, about: 'Instagram highlight covers icons',
    design: { width: 1080, height: 1920, pages: HL.map(([ic]) => ({ background: { color: bg, gradient: null, image: null }, elements: [{ type: 'icon', icon: ic, x: 415, y: 835, w: 250, h: 250, color: ink, strokeWidth: 1.1 }] })) } });
  PS.TEMPLATES.push(covers('hl-dark', 'Highlight covers, dark', '#0B0B0C', '#FFFFFF', 'Highlights'), covers('hl-blue', 'Highlight covers, blue', '#00AEEF', '#FFFFFF', 'Highlights'), covers('hl-warm', 'Highlight covers, warm', '#F7F4EF', '#1E1D1B', 'Highlights'));

  PS.PILLARS = [
    { id: 'showcase', name: 'Finished rooms', color: '#00AEEF', target: 35 },
    { id: 'craft', name: 'Craft and detail', color: '#333333', target: 15 },
    { id: 'process', name: 'Behind the build', color: '#8A8172', target: 15 },
    { id: 'education', name: 'Education', color: '#0079A8', target: 10 },
    { id: 'product', name: 'Product in the room', color: '#B8B0A1', target: 10 },
    { id: 'client', name: 'Client stories', color: '#6C6C6C', target: 5 },
    { id: 'trade', name: 'Builders and designers', color: '#000000', target: 10 },
    { id: 'community', name: 'Showroom and community', color: '#7FD6F7', target: 0 },
  ];
})();
