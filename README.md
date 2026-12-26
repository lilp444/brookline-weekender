# Brookline Weekender

What's on in Brookline, MA: a weekly events page and Thursday email.

Live at https://lilp444.github.io/brookline-weekender/

## The look
Boston asked Brookline to join in 1873. The town voted no, 707 to 299. So the picture is always the town's real outline, filled with one word. Two printing inks and paper: wine stays, the second ink changes. One big picture at a time; everything else is well-set text.

## Weekly refresh
Edit `events.json` only. The picks, the calendar and the pictures all come from it. Optional:
- on a listing, `"word": "CRUMBS"`: six letters or fewer reads best. A dry joke about the event, not its category.
- at the top level, `"ink": "ice"`: one of `blush ice butter moss`. Then run `node design/pictures.js`.

## Email
1. Copy the last `email/issue-NN.json` and edit it. `cover.word` is the one picture (`"STAY IN|TOWN"` makes two lines; most weeks, use the first pick's word). `ink` is its color.
2. `node design/pictures.js` makes the picture (needs Playwright).
3. `python3 design/newsletter.py NN` builds the email and lists picks to re-check. The picture loads from the live site, so push before sending.

## Files
- `index.html`, `site.css`, `site.js`: the site. `free.html` and `february.html` share the stylesheet.
- `town.js`: draws the pictures, in the browser and in the scripts. Made by `design/town.py` from `design/town-core.js`; words, inks and matching rules are in `town-core.js`.
- `design/brookline-boundary.json`: the boundary, from the US Census Bureau (public domain). The outline is tidied by hand in `design/town.py`. Letters are Archivo and Anton (SIL Open Font License).

## Going back
The many-colored version before this one is commit `4ade3ae`; the same command works with that number.
The illustrated design that came before this one is commit `697de15`. To restore it: `git restore --source=697de15 . && git add -A && git commit -m "Restore illustrated design" && git push`, then put the current `events.json` back.
