---
name: run-digital-resume
description: Run, preview, check and screenshot the digital-resume static site (draganmaric.github.io). Use when asked to start or serve the site, verify a change to data.js / script.js / styles.css, test the app bar or scroll highlighting, take a screenshot (desktop, mobile, full page, print view), or confirm a new project/job renders.
---

A static site (`index.html` + `data.js` + `script.js` + `styles.css`, no build). Drive it with
`.claude/skills/run-digital-resume/driver.mjs`: it serves the repo with `python3 -m http.server`,
opens it in Playwright's headless Chromium, and runs checks, takes screenshots or evaluates JS,
then stops the server. Paths below are relative to the repo root.

## Prerequisites

Node (24 used here), python3, and Playwright's Chromium revision 1260 (matches `playwright-core` 1.66.1).

```bash
npm ci --prefix .claude/skills/run-digital-resume
npx --prefix .claude/skills/run-digital-resume playwright-core install chromium   # no-op if ~/.cache/ms-playwright/chromium-1260 exists
```

## Run (agent path)

```bash
node .claude/skills/run-digital-resume/driver.mjs check
```

Prints a PASS/FAIL line per check and exits 1 on any failure (38 checks today). It verifies:
- each `data.js` list (experience, projects, skills, education) renders the same number of items;
- each project `url`/`repo` in `data.js` appears as a link on its card;
- the download button's PDF is served as `application/pdf`;
- the app bar has no name at the top of the page and shows it after scrolling past the hero;
- scroll highlighting: scrolling to each section, to the very bottom, and clicking each nav link
  highlights exactly the right link, at both 1280x800 and 1920x1400;
- no console errors.

Screenshots (written to `.claude/skills/run-digital-resume/shots/<name>.png`, path printed):

```bash
D=.claude/skills/run-digital-resume/driver.mjs
node $D shot top --hover 900,300                           # hero, cursor spotlight + parallax
node $D shot projects --scroll projects                    # app bar scrolled state, Projects highlighted
node $D shot mobile --width 390 --height 844 --scroll projects
node $D shot full --full                                   # whole page
node $D shot print --print                                 # print stylesheet (Ctrl+P view)
```

`--scroll` takes a section id (`about`, `experience`, `projects`, `skills`, `education`, `contact`)
or a pixel offset. Read the PNG after taking it.

Evaluate JS in the page (`RESUME` is the `data.js` object):

```bash
node $D eval 'document.querySelector("#projects-list").firstElementChild.innerText'
```

Env: `RESUME_PORT` (default 8123), `RESUME_ROOT` (serve another folder, e.g. a modified copy).

## Run (human path)

```bash
python3 -m http.server 8000   # open http://localhost:8000, Ctrl-C to stop
```

## Gotchas

- **Sections fade in on scroll** (`.reveal` -> `.is-visible` via IntersectionObserver, 0.6s CSS
  transition). A full-page screenshot shows blank or half-faded sections unless they're revealed
  *and* the transition is waited out; `--full`/`--print` do both. `eval` without `--scroll`
  sees off-screen cards at `opacity: 0`, which is correct.
- **At 1280x800 the bottom-of-page scroll rule never fires**: every section can reach the 45%
  line. A broken "at bottom -> last link" rule only shows at a tall viewport, which is why `check`
  also runs 1920x1400.
- **Unsafe project URLs don't break the page**: `script.js` turns them into `href="#"`. Check
  rendered links against `data.js` values, not just "looks like a URL".
- **Mobile width hides the nav links**; only the brand and download button remain in the app bar.
- **The driver reuses anything already listening on `RESUME_PORT`.** If a server for another folder
  is there, you'll test the wrong site; pick another port.
- Fonts come from Google Fonts; offline, the page falls back to system fonts (checks still pass).
- `.claude/` isn't published: GitHub Pages runs Jekyll, which skips dot-folders (no `.nojekyll`).
  Adding a `.nojekyll` would publish this skill and `node_modules`.

## Troubleshooting

- **`URL is not a constructor`**: a driver global shadowed `URL`. The site address is `SITE`;
  keep it that way.
- **Checks all pass after you broke something**: confirm the check can fail. Copy the site to a
  scratch dir, break it, and run
  `RESUME_ROOT=<copy> RESUME_PORT=8124 node .claude/skills/run-digital-resume/driver.mjs check`.
