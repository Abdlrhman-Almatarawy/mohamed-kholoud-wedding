# دعوة زفاف محمد وخلود

Live: https://abdlrhman-almatarawy.github.io/mohamed-kholoud-wedding/

## Editing

Everything that may change is in the `EVENT` block at the top of `app.js`:

- **time**: set it (24h, e.g. `"19:00"`) and it appears on the page, in the countdown and in the calendar link.
- **date**, **map**, **place**: same block. If the date changes, `assets/sky.js` (star map and moon phases) must be recalculated, and the date in `index.html` (link preview, calendar heading) updated.
