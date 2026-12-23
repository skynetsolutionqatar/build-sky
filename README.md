# Build Sky Building Materials W.L.L. — website

A one-page B2B site: glass surfaces, photography, background video and scroll animation.
It is plain HTML, CSS and JavaScript, so there is no build step.

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000   # then visit http://localhost:8000
```

An internet connection is needed for Tailwind, Motion and Google Fonts (loaded from CDNs).
The photos and videos are local.

## Files

| Path | What it holds |
| --- | --- |
| `index.html` | Page markup and the Tailwind theme |
| `assets/css/styles.css` | Design tokens, glass, shadows, cards, graphics |
| `assets/js/main.js` | Animations, menu, section highlighting, video controls |
| `assets/js/shop.js` | BOQ list, product search and filters, enquiry form |
| `assets/img/`, `assets/video/` | Photos, video posters, MP4 clips |
| `DESIGN.md` | Design system: colours, type, radius, shadows, motion |
| `CREDITS.md` | Source and licence of every photo and video |
| `backup/index.original.html` | The page as it was before the redesign |

## Common edits

- **Change a photo:** replace the file in `assets/img/`, keeping its name.
- **Change a video:** replace `assets/video/<name>.mp4` and `assets/img/poster-<name>.jpg`.
- **Change colours:** edit `tailwind.config` in `index.html` and `:root` in `styles.css`.
- **Change text:** edit `index.html` directly.

## Before going live

- [ ] **Replace the dummy contacts.** `+974 0000 0000` and `tenders@example.com` are placeholders.
      Change them in `index.html`, and set `WHATSAPP` in `assets/js/shop.js`. Until then, calls and
      WhatsApp enquiries go nowhere.
- [ ] Confirm the street address and P.O. Box.
- [ ] Add the Arabic version. The `العربية` switch is visual only.
- [ ] Add a catalogue PDF if you want a direct download ("Request Full Catalogue" fills in the form).
- [ ] Replace the representative photos with your own products, yard and fleet.
- [ ] Confirm you may name the brands shown (Knauf, Qatar Steel, QNCC, Bosch, Jotun, Hepworth).
      The drill photo shows a DeWalt tool on the Bosch card, so replace it first.
- [ ] Confirm the claims: QCS/BS/EN/ASTM compliance, manufacturer partnerships, 4-hour response.
- [ ] Compile Tailwind instead of using the Play CDN, which is meant for development.
- [ ] Compress the videos (about 20 MB in total).
