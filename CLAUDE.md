# horizonalh.net

Static site for Horizon Assisted Living Home. Plain HTML, no build step.

## Live site rules

- **A push to `main` is live at once.** GitHub Pages serves `main` at www.horizonalh.net (`CNAME`). Never push `main` without Filip's yes in that turn. Work on a branch: one merge and one push at the end, after he has seen the result.
- **This repo is public and Pages builds it with Jekyll.** Any `.md` file not listed in `_config.yml` `exclude` gets published as a page. Add every new working doc or folder to that list.
- **Never write the state licence number in any file here**: copy, schema, docs, tickets, checks, commit messages. The site may say the home is licensed. See `docs/adr/0003-licensed-without-the-number.md`.
- **No price anywhere, shown or hidden**: no dollar amount or range in the page, business data, alt text, docs or commit messages. See `docs/adr/0004-no-price-on-the-site.md`.
- Do not change anything on Yelp, Apple Maps, BBB, A Place for Mom or ADHS, and do not build the phone layout ideas: offered to Filip, wait for his yes.

## Checks

    node C:/dev/HorizonALH.net/checks/site-check.mjs
    node C:/dev/HorizonALH.net/checks/care-pages-check.mjs

The first reads the home page, the second the care pages. Run the one that matches before every commit; add a URL to check the live site. A ticket adds its own checks first and sees them fail. A check is never weakened or deleted to get a pass (the 950-word floor included); it changes only when Filip changes the decision behind it.

## Copy

- Do not invent care facts. Use what the site already says, `GLOSSARY.md` and the spec. Anything else is a question for Filip. The grill's mock pictures (`build-mocks.mjs`) used draft wording that was never approved.
- Do not change the page title or description, the six card names or their text, or the existing "24 hours" / "24/7" lines. No "night staff / overnight / awake" wording, no visiting hours. Never "Medicaid" alone for ALTCS.
- Reviews: do not invent, shorten or polish one, no reviewer's surname in the repo, and none in the page before Filip has seen it. No FAQ, rating or review markup (ADR 0002).
- Visible copy never has em-dashes.

## Traps

- **Never `Read` the `svg class="svc-ic"` lines of `index.html` (inside `.cards`; find them with `grep -n svc-ic index.html | cut -c1-40`).** They hold inline SVG icons, about 25k tokens. Use `grep -o` or a Node string swap.
- Phone links are `href="#call"` on purpose. `/assets/site.js` fills in the number. Not a bug.
- CSP meta tag: **no new inline scripts**, no accordion script. JSON-LD data blocks are fine. New hosts need a CSP change.
- Home page CSS is inline in `index.html`. Every other page uses `/assets/pages.css`.
- `.hero p` sets the font size of `.eyebrow` and `.hero-note` inside the hero. Leave it.
- The cost block checks read it as plain text, split on question marks, with attribute text at the end. So: no question mark in its eyebrow or heading, every answer ends with a full stop, no `aria-label` inside the block.
- A picture script of our own page must not reach the ad or analytics hosts. Never overwrite a `before-*` or `after-*` picture.
- The `code-review` skill skips untracked files. Run `git add -N <file>` on new files first.

Tickets: markdown under `.scratch/<feature>/` (`docs/agents/issue-tracker.md`). Words: `GLOSSARY.md`. Decisions: `docs/adr/` (`docs/agents/domain.md`).
