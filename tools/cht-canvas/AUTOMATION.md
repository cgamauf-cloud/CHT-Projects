# Putting drafts into the planner from Claude

The CHT Canvas artifact keeps posts in its own small database. Claude can write there with the artifact tools (`db_write`). The next time the page is open it lays the slides out in the chosen look and the post waits under **Planner, Review**. Nothing reaches a social account until a person approves and posts it.

Write two documents for each post, with the same made up id style (letters and digits only).

`designs/<designId>`

```json
{
  "id": "auto20270104a",
  "name": "Before the walls close",
  "updatedAt": 1767225600000,
  "post": "autopost20270104a",
  "story": {
    "look": "studio",
    "format": "ig_portrait",
    "slides": [
      { "kind": "cover", "kicker": "For builders", "headline": "Before the walls close" },
      { "kind": "split", "kicker": "The plan", "headline": "One walk, every wire", "body": "An hour on site now saves a week later." },
      { "kind": "list", "headline": "What we mark", "items": ["Speakers.", "Screens.", "The equipment closet."] },
      { "kind": "close", "headline": "Have plans on your desk?", "body": "Send them over." }
    ]
  }
}
```

`posts/<postId>`

```json
{
  "id": "autopost20270104a",
  "title": "Before the walls close",
  "designId": "auto20270104a",
  "status": "review",
  "date": "2027-01-05",
  "time": "11:00",
  "pillar": "trade",
  "audience": "builders",
  "platforms": ["linkedin", "instagram"],
  "captions": { "linkedin": "…", "instagram": "…" },
  "alt": ["…"],
  "updatedAt": 1767225600000
}
```

- `look`: `cinema`, `gallery` or `studio`. `format`: `ig_portrait`, `ig_post` (square), `story` and the other ids in `PS.FORMATS`.
- `kind`: `cover`, `photo`, `split`, `pair`, `statement`, `quote`, `list`, `plan`, `close`.
- `pillar`: an id from `PS.PILLARS` in `js/recipes.js`.
- `updatedAt` is the time of writing in milliseconds. Use the real current time (the number above is only an example), never a future one. The newest copy wins, so never reuse an id that is already there.
- Leave photo slides without a photo. Review points out the empty spaces and the person fills them from the library.
- Copy follows the house rules: no dashes, no emoji, no hard selling, no specs in the first line, always "Chicagoland Home + Theatre".

## A weekly job

A scheduled Claude session can do this every week. A prompt to start from:

> Read `posts` in the CHT Canvas artifact. List the open posting days for the next two weeks and the themes used in the last 30 days. Write up to three new posts that fill the biggest gaps, following AUTOMATION.md and the platform rules in js/claude.js. Use only facts found in the `facts` setting or in earlier posts. Save them with status `review`. Do not change or delete anything that is already there, and do not post anywhere.

### Writing posts for a repeating series

Series live in `settings` under ids that start with `series-`. The app fills the dates itself, so do not add dates for a series. Look for `posts` that have a `series` and no `designId`, take the topic from `brief`, write a design as above, then update that same post: read it first, keep every field, add `designId` and `captions`, set `status` to `review` and use the current time for `updatedAt`.
