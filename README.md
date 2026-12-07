# Czech it out — jegorka2021.github.io

Static site for private day trips from Prague, served by GitHub Pages. No build step.

- `index.html` — home page: hero, tour cards, about, reviews.
- `prague-*.html` — one page per tour with a booking form.
- `thank-you.html` — shown after a booking is sent.
- `static/styles.css` — all styles (Bootstrap 5 + site theme).
- `static/site.js` — all scripts: tour picker, card galleries, scroll reveal, booking forms.

## Booking forms

Forms post to Formspree. Prices are set on the `<form>` with data attributes, so changing a price
means editing only the HTML of that tour page:

- `data-prices="a,b,…"` — price per person (€) for 1, 2, … guests.
- `data-prices-lunch="a,b,…"` — prices when "With Lunch" is chosen (Pilsen).
- `data-senior-discount="n"` — € off per guest aged 65+ (Kutná Hora).

Also update the "From … € / person" label on the matching card in `index.html`.

## Local preview

```
python -m http.server 8000
```

then open http://localhost:8000.
