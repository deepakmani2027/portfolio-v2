# Deepak Mani — portfolio

A hand-written, single-page portfolio. No framework, no build step: open
`index.html` and it works.

**Live:** https://deepakmani2027.github.io/portfolio-v2/

## What's inside

| File | What it is |
| --- | --- |
| `index.html` | All the content and markup |
| `styles.css` | The whole design system: colours, type, layout, motion |
| `main.js` | Scroll reveals, the tilting card, copy-email button (~8 KB, no dependencies) |
| `assets/` | Portrait, avatar and project screenshots |
| `fonts/` | Inter Tight and Instrument Serif (self-hosted, no third-party requests) |

## Editing

- **Text** lives in `index.html`. Sections are marked with comments.
- **Colours and spacing** are CSS custom properties at the top of `styles.css`.
- **Projects** are `<article class="project">` blocks. Each one links to a live
  site and its GitHub repo.
- **Screenshots** for a project go in `assets/shots/` at 1100 × 626.

## Notes

- Mobile-first layout, tested down to 360 px wide.
- Respects `prefers-reduced-motion`: reveals and the card tilt switch off, and
  the card still flips.
- No tracking, no analytics, no external requests at runtime.
- Served by GitHub Pages from the `main` branch root.
