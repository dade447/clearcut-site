/** Tailwind v3 config for clearcutweb.co.za — used to rebuild assets/css/site.css */
module.exports = {
  content: ['./index.html'],
  plugins: [require('@tailwindcss/forms')],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "emerald-brand": "#10b981",
        "emerald-deep": "#064e3b",
        "charcoal": "#1a1a1a",
        "off-white": "#fcfcfc",
      },
      fontFamily: {
        "serif": ["Playfair Display", "serif"],
        "sans": ["Inter", "sans-serif"]
      },
    },
  },
};
