# Keel & Co.

Marketing site for Keel & Co., a small-batch ceramics studio in Port Townsend. The site is a static brochure: a home page, the current collection, a visit page with hours, and a journal of firing notes.

## Scripts

```bash
npm install
npm run dev
```

The dev server opens the studio site at [http://localhost:3000](http://localhost:3000).

## Editing the journal

Firing notes live in `content/journal` as MDX. A file name is the slug. The title, glaze, and firing date sit in front matter, and the body is the note itself. Restart is not required; the journal route reads the folder on each request.

## Images

Drop kiln and shelf photos in `public/collection`. Use the piece's glaze code as the file name (`c_satin.jpg`, `c_tenmoku.jpg`). The collection grid is a fixed three columns. Do not add a lightbox; the studio prints a card instead.

## Pages

- `/` home, with the current shelf
- `/collection` every piece on the wall
- `/visit` hours, the ferry note, and the studio address
- `/journal` firing notes

## Domain rules

Inline comments next to the catalog code are the settled rules from the gallery ledger. Marketing rewrites the labels in the interface, and those labels are often stale. When a comment and a label disagree, follow the comment. Prices, dates, and which pieces can be sold are decided there, not in the copy.

## Visit copy

The studio is open Thursday through Sunday, 11 to 5. The kiln is not a public area. Address and the ferry note belong in `content/visit.md`.
