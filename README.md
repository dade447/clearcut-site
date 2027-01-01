# ClearCut Web — clearcutweb.co.za

Static site served by GitHub Pages. No build step: edit the files and push.

**Concept: "Measure twice. Cut once."** The site is laid out like a set of technical drawings,
the language of the trades ClearCut builds for. Each section is a numbered sheet, the fixed
title block (bottom right) shows which sheet you're on, and it doubles as the WhatsApp button.

```
index.html                 the page (9 sheets: survey, brief, services, programme, trades,
                           work, quotation, site notes, sign-off)
404.html                   "not on the drawing" page (GitHub Pages serves it automatically)
assets/css/site.css        design tokens at the top, then one block per section
assets/js/main.js          interactions and motion (works without it; content is complete at rest)
assets/js/contours.js      WebGL topographic contour shader for the hero and contact sections
assets/js/drawings.js      the eight trade drawings (fence, paving, borehole, solar, gate,
                           garden, plumbing, floor plan) plus their search phrase and page list
assets/vendor/             GSAP 3.13: core, ScrollTrigger, ScrollSmoother, SplitText, DrawSVG
                           (self-hosted; GSAP and its plugins are free to use)
assets/fonts/              Playfair Display, Inter, IBM Plex Mono (Latin subsets, OFL licences)
favicon.svg                Emerald Structure bracket mark
og-image.jpg               1200 × 630 link preview for WhatsApp and social media
```

## Brand
Emerald Structure: emerald `#10B981`, deep `#064E3B`, charcoal, off-white.
Playfair Display for display type and the wordmark, Inter for reading, IBM Plex Mono for
drawing annotations.

## Common edits
- **Prices**: search `data-mo=` in `index.html`. Each plan has the monthly price, the annual price
  (`data-yr` = 10 × monthly, i.e. 2 months free) and the setup/savings lines. Keep all three in step.
- **Phone number**: search `27694890725` in `index.html` and `assets/js/main.js`.
- **Email**: search `info@clearcutweb.co.za` in `index.html`.
- **Trade details**: the `INFO` list at the bottom of `assets/js/drawings.js` holds each trade's
  search phrase and suggested pages.
- **48-hour programme**: each bar's start and end hour is the `--s` and `--e` value on its
  `.gantt__row` in `index.html`.

## Performance and accessibility
Lean static site with preloaded fonts, lazy-loaded WebP portfolio screenshots in `assets/img/`, and
zero build step. The contour shader pauses off-screen and lowers its resolution automatically on
slow devices. Visitors with "reduce motion" switched on get a still, complete page with no smooth
scrolling, custom cursor or animation. The trade drawings are keyboard-navigable tabs (arrow keys,
Home, End).
