# CHT Canvas

Chicagoland Home + Theatre's studio for social content: write, design, check, plan, record and post. It runs in the browser with no build step. Opened as a file or from a local server it keeps everything in that browser. Opened as the Claude artifact it also writes with Claude and syncs between devices.

## The three pages

**Studio** starts a post from a sentence and a few photos, or from a template or blank size. Three house looks (Cinema, Gallery, Studio Plan) share one layout engine, so any post can switch look or size and be laid out again.

**Planner**
- Month, List, Ideas, Profile grid and Results.
- **Review** shows one draft at a time with its slides, captions and checks. Approve it, leave a note, or let Claude make the change. Client quotes are never rewritten.
- Plan ahead fills open slots from the idea bank or with Claude and keeps the mix near its targets.
- **Post it now** saves the slides, copies each caption and opens each site. You press post.
- Results can be typed in or imported from a Meta Business Suite content export. Old posts that did well can come back as fresh drafts.
- Exports: everything as a ZIP, a schedule sheet, calendar reminders, a photo shot list for the crew.

**Tools**
- One project, a month of posts
- What needs you: a daily list on the home page (due posts, reviews, missing photos, key dates, results to enter)
- Dates worth a post: holidays and seasons worked out for any year, plus your own, shown in the month view
- Turn an article into posts, proof image for client approval, monthly report image, tag book, outreach drafts, ad copy
- Repeating series (a rhythm and a topic list; tops the planner up six weeks ahead each time the page opens)
- Reel from phone clips (titles, words on clips, clip sound, a voice memo, music)
- Before and after video
- Reviews into posts
- Posts from a sheet
- Brand a batch of photos
- Tracked links and QR codes
- Answer a comment or message
- Teach the writer (facts and favorite captions Claude should use)
- Hashtags and calls to action
- Backup and restore

In the editor, the **Look**, **Post** and **Check** panels hold the look switcher, cover options, captions for every platform, previews, video recording, and the brand and copy checks. Select any text for **Rewrite**.

## Files

| File | Holds |
|---|---|
| `js/core.js` | Drawing, text layout, storage, export |
| `js/app.js` | The editor and home screen; shares helpers as `PS.app` |
| `js/story.js` | Looks and slide layouts |
| `js/recipes.js` | Story types, content themes and their targets |
| `js/store.js` | Synced posts and settings, version history |
| `js/claude.js` | Platform rules, copy checks, everything that asks Claude |
| `js/create.js`, `post.js`, `planner.js`, `motion.js` | Create box, publishing panels, planner, video |
| `js/tools.js`, `clips.js`, `campaign.js`, `writer.js`, `extras.js` | The Tools page |
| `js/cht.js`, `cht-assets.js` | Brand kit and logos |
| `build.py` | `python3 build.py out.html` packs one file for the artifact |

See [AUTOMATION.md](AUTOMATION.md) for how Claude can put finished drafts into the planner.

## Limits worth knowing

- Nothing is posted for you. Direct scheduling through HubSpot needs a HubSpot admin to grant the `social.read` permission first.
- Video is recorded in real time, so keep the tab in front. Safari and most Chrome installs save MP4. Some browsers can only save WebM, which Instagram does not accept.
- `js/project-weber-assets.js` holds client photos and is not in the repository. The app works without it.

## Run it

Open `index.html` in Chrome, Edge, Firefox or Safari. To serve it locally instead:

```bash
cd tools/cht-canvas
python3 -m http.server 8000   # then open http://localhost:8000
```

Fonts load from Google Fonts. If you're offline, the editor still works with system fonts.

## CHT brand kit

- **Carousel templates** (1080×1080, multi-slide; use Resize for 4:5). All follow the CHT brand rules: Montserrat Bold caps headlines, Open Sans body, the five brand colors, rectangular buttons, sharp photos, and the real logo with a slide counter in the footer. Sample copy is placeholder text; fact-check product specs before posting.
  - **Project spotlights:** Project Showcase (6), Before + After (5), Whole-Home Tour (7), Client Story (6), Behind the Build (6, for builders and the trade), Panorama (4: one wide photo flows across every slide), Photo Gallery (5).
  - **Product spotlights:** Product Spotlight (7), Product Feature (5), Product Callouts (5, numbered callouts on a photo), This or That (5, comparison), Partner Spotlight (5).
  - **Education:** Technology Explained (5).
  - **Client project:** Weber Grill · Behind the Build (9 slides, 4:5), built from the real project photos (`js/project-weber*.js`). Finished slides and captions are in `projects/weber-grill/social/`.
- **CHT Brand panel**:
  - **Logos:** upload your logo files once and reuse them in every design.
  - **Palette:** click a color to apply it to the selection.
  - **Text styles:** headline, eyebrow, subhead and body.
  - **Brand elements:** wordmarks, eyebrow + rule, slide counter, swipe tag, CTA buttons, spec list, stat, quote, caption card, location tag, before/after labels, rules, corner frame, photo fades and photo frames.
  - **Technology icons:** 18 line icons.
- **Real CHT logos** (primary and white), pulled from the CHT Design System in Claude Design, built in (`js/cht-assets.js`). Buttons are rectangular (2px corners) and photos are sharp-cornered, per the design system.
- **Studio tools:** crop and reposition photos inside frames (double-click a photo), photo looks (B&W, Warm, Cool, Vivid, Soft, Cinema, Golden), flip, group and ungroup (Ctrl+G), multi-select and group scaling, distribute spacing, copy and paste style, photo grid layouts, layout guides (brand margins, center, thirds) and platform safe zones (Story UI, Instagram 3:4 grid crop).
- **More sizes:** LinkedIn and Facebook covers, YouTube banner, Google Business post, email header, presentation, and print (flyer, postcard, business card, one-pager at 300 dpi). Export as PNG, JPG, ZIP of slides, or PDF sized for print.
- **Slides:** add, duplicate, reorder and delete slides from the strip under the canvas (PageUp/PageDown to move between them). Resize applies to every slide, and Download can save all slides as a ZIP of numbered images.

Brand content lives in `js/cht.js`.

## What it does

**Home screen**
- Start a blank design in a social size: Instagram post (1080×1080), Instagram portrait (1080×1350), Story/Reel (1080×1920), Facebook, LinkedIn, X/Twitter, YouTube thumbnail and Pinterest pin. You can also enter a custom size.
- A gallery of 16 templates you can filter by size and search.
- "Your designs" shows thumbnails of everything you've made, with duplicate and delete.
- "My templates" lists any design you've saved as a reusable template.

**Editor**
- **Templates panel:** applies any template to the current design. Templates made for a different size are fitted to it automatically.
- **Elements panel:** shapes (rectangle, rounded, circle, triangle, star, burst, diamond, hexagon, arrow, heart, speech bubble, lines and outlines), photo frames and emoji stickers.
- **Text panel:** heading, subheading and body presets, plus styled font combinations.
- **Uploads panel:** upload, drag and drop, or paste images. Click one to add it, or drop it on a photo frame to fill the frame. Double-clicking a frame also uploads into it.
- **Background panel:** solid colors, gradients (with adjustable colors and angle), a transparent background, or a background photo.
- **Layers panel:** reorder, hide, show, lock and unlock elements.
- **Direct manipulation:** drag to move with snapping guides (to page center, page edges and other elements), resize from the handles, rotate (snaps every 45°, or every 15° with Shift), marquee-select or Shift-click to select several elements, and double-click text to edit it in place.
- **Text toolbar:** font (14 Google Fonts), size, color, bold, italic, uppercase, alignment, letter spacing, line height and shadow.
- **Shape and image tools:** fill, border, corner radius, image brightness, contrast and saturation, "set as background", transparency, and arrange and align.
- **Brand colors:** the color picker keeps your saved brand swatches alongside the colors already used in the document.
- **Undo and redo, plus autosave.**
- **Resize:** changes the current design to another format, or makes a resized copy (for example, square post → story).
- **Download:** PNG or JPG at 0.5×, 1×, 2× or 3×. You can also copy the image to the clipboard and paste it straight into a post.
- **Design files:** export or import a `.post.json` file, with uploaded images embedded, to share designs or move them between browsers.

## Keyboard shortcuts

| Action | Keys |
|---|---|
| Undo / redo | Ctrl/⌘ Z, Ctrl/⌘ Shift Z |
| Duplicate | Ctrl/⌘ D |
| Copy / cut / paste | Ctrl/⌘ C / X / V |
| Select all | Ctrl/⌘ A |
| Delete | Del / Backspace |
| Nudge | Arrow keys (Shift = 10px) |
| Edit selected text | Enter |
| Bold / italic | Ctrl/⌘ B / I |
| Add text | T |
| Zoom / fit | Ctrl/⌘ scroll, Ctrl/⌘ 0 |
| Move without snapping | Alt + drag |

## Code layout

| File | Purpose |
|---|---|
| `index.html` | App shell |
| `css/app.css` | Styles |
| `js/core.js` | Formats, fonts, text layout, shape paths, canvas renderer (export and thumbnails) and IndexedDB storage |
| `js/cht.js` | CHT brand kit: carousel templates, brand elements, text styles, icons |
| `js/templates.js` | Built-in templates and text combinations. Add your own here, or use "Save as my template" in the app |
| `js/app.js` | Home screen and editor UI |

The editor and the PNG/JPG export both use the same text layout (`PS.layoutText`) and the same shape paths, so a download matches what you see on screen.

## Adding a built-in template

Templates live in `js/templates.js`. Each one is a list of elements in the template's native pixel size:

```js
tpl('my-id', 'My Template', 'ig_post', 'Sale', bg('#111827'), [
  T('HELLO', 90, 200, 900, { fontFamily: 'Bebas Neue', fontSize: 200, color: '#fff' }),
  S('rect', 90, 860, 340, 90, { fill: '#facc15', radius: 45 }),
  I(0, 0, 1080, 600),   // photo frame placeholder
]),
```
