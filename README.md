# clearcut-site

Static site for clearcutweb.co.za, served by GitHub Pages.

## Styles
The page uses Tailwind CSS classes, pre-built into `assets/css/site.css`, so the live site doesn't
depend on the Tailwind Play CDN script (which ad blockers can stop, leaving the page unstyled).

Editing text or reusing classes already on the page needs no rebuild. If you add **new** Tailwind
classes to `index.html`, rebuild the stylesheet:

```
npm i -D tailwindcss@3 @tailwindcss/forms
npx tailwindcss -i assets/css/input.css -o assets/css/site.css --minify
```

Brand colours and fonts live in `tailwind.config.js`; custom CSS (base styles, WhatsApp button
animation) lives in `assets/css/input.css`.

## Brand
Emerald Structure: emerald `#10B981`, deep `#064E3B`, charcoal `#1A1A1A`, off-white `#FCFCFC`;
Playfair Display + Inter; corner-bracket mark (`favicon.svg`).
