# Post Studio

A lightweight, Canva-style editor for making social media posts from templates. It runs entirely in the browser with no build step, no server and no account. Designs, uploads and your own templates are saved in the browser (IndexedDB).

## Run it

Open `index.html` in Chrome, Edge, Firefox or Safari. To serve it locally instead:

```bash
cd tools/post-studio
python3 -m http.server 8000   # then open http://localhost:8000
```

Fonts load from Google Fonts. If you're offline, the editor still works with system fonts.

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
