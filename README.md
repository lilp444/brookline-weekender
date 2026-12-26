# Brookline Weekender

What's on in Brookline, MA: a weekly events page and Thursday email.

Live at https://lilp444.github.io/brookline-weekender/

## Weekly refresh
Edit `events.json` only. The page, the marquee in the street scene, the five picks and the calendar all read from it.
Each listing gets a picture automatically from its title, venue and category. To choose one yourself, add `"art"` to the listing:
`puppet gingerbread tower movie book snow craft game magic music car skate town ticket post`

## Files
- `index.html`, `site.css`, `site.js`: the site. `free.html` and `february.html` are guide pages that share `site.css`.
- `art/`: the drawings, made by `design/art.py`. Do not edit the SVGs or the block between the scene markers in `index.html` by hand.
- `email/issue-NN.json`: what an issue says. `python3 design/newsletter.py NN [site-url]` builds the email and the Kit template, and lists picks to re-check.
- `design/render.js`: makes the PNGs for email, link previews and icons (`node design/render.js`, needs Playwright).
