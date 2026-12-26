# Brookline Weekender

What's on in Brookline, MA: a weekly events page and Thursday email.

Live at https://lilp444.github.io/brookline-weekender/

## The look
Boston asked Brookline to join in 1873. The town voted no, 707 to 299. So every picture is the town's real outline, filled edge to edge with one word.

## Weekly refresh
Edit `events.json` only. The picks, the calendar and the pictures all come from it.
Each pick's word and colors are chosen from its title. To choose them yourself, add to the listing:
- `"word": "CRUMBS"`: 10 letters or fewer, or two short words. A dry joke about the event, not its category.
- `"look": "ginger"`: one of `ice ginger gold curtain stage sauce loud oil baize neon paper`

## Email
1. Copy the last `email/issue-NN.json` and edit it. `cover.word` is the cover (`"STAY IN|TOWN"` makes two lines).
2. `node design/pictures.js` makes the pictures (needs Playwright).
3. `python3 design/newsletter.py NN` builds the email and lists picks to re-check. Pictures load from the live site, so push before sending.

## Files
- `index.html`, `site.css`, `site.js`: the site. `free.html` and `february.html` share the stylesheet.
- `town.js`: draws the pictures, in the browser and in the scripts. Made by `design/town.py` from `design/town-core.js`; words, colors and matching rules are in `town-core.js`.
- `design/brookline-boundary.json`: the boundary, from the US Census Bureau (public domain). Letters are Archivo Black and Anton (SIL Open Font License).

## Going back
The illustrated design that came before this one is commit `697de15`. To restore it: `git restore --source=697de15 . && git add -A && git commit -m "Restore illustrated design" && git push`, then put the current `events.json` back.
