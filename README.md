# Crowd website

Home v3 of thisiscrowd.com. Vanilla HTML, CSS and JS. No build step.

- `index.html` is the home page. `site.css` holds its styles. `a/` holds fonts, logos, images, video.
- `components/` holds the reusable pieces. Load order on every page:

```html
<link rel="stylesheet" href="site.css">
<link rel="stylesheet" href="components/components.css">
<script src="components/site-data.js"></script>
<script src="components/crowd-nav.js"></script>
<script src="components/crowd-footer.js"></script>
<script src="components/crowd-logo-wall.js"></script>
```

| Element | Use |
|---|---|
| `<crowd-nav home="#hero">` | Navbar: letter-roll links, frosted strip on scroll, mobile pill and sheet |
| `<crowd-footer>` | The one global footer (office globe included). Loads `components/footer-world.js`; the page needs the three.js importmap |
| `<crowd-next>` | "Keep going" closing section: small centred title, centred rows. Optional `heading` and `items` attributes |
| `<crowd-logo-wall heading="Brands … <b>impact</b>" columns="5">` | Marquee headline and client logo tiles with pointer glow |

Links, tagline, legal text, socials and logos live in `components/site-data.js`. See `components/index.html` for a demo.

Home keeps its own tile-mosaic logo wall (driven by the page's WebGL mosaic). `<crowd-logo-wall>` is the standalone version for inner pages.

## Pages
- `/` Home v3
- `/our-crowd/` Our Crowd (first draft). Uses the shared `<crowd-nav>`; uses the shared footer and `<crowd-next>`.
- `/team/` Team. Roster lives in `team/team-data.js` (sample names, roles and bios are placeholders: replace before publishing). Filter, search, hover and flip bio in `team/team.js`; GSAP, ScrollTrigger and Lenis load from the CDN and the page works without them.

## Page rules (every page)
- Home is the brand guideline. Titles use the `.d` class from `site.css`. No per-page caps, spacing or weight overrides.
- Never restyle `<crowd-nav>`, `<crowd-footer>`, `<crowd-next>` or `<crowd-logo-wall>` from a page. Change them in `components/` only.
- Page CSS uses a unique class prefix (e.g. `.tr-`, `.th-`). Never reuse a name from `site.css` or `components/` (a page `.oc` once broke the footer popup).
- No eyebrows. Aeonik only.


## Type system
Source of truth: `components/type.css` (tokens and `.t-*` classes). One family, Aeonik only.

| Style | Size | Line | Case / tracking | Use |
|---|---|---|---|---|
| H1 hero | `clamp(41px, calc(10.4vw - 8px), 118px)`; `clamp(48px,17vw,72px)` at <=991px | .9 | `.d`: UPPERCASE, -.05em | one per page; 2-3 short lines, one accent line |
| H1 long | `clamp(41px, calc(8.6vw - 4px), 118px)` | .9 | `.d` | only when the sentence is long (Team) |
| H2 section | `clamp(34px, min(4.8vw, 8.5vh), 72px)` | .9 | `.d`, max-width 8em | every section title |
| H3 | `clamp(40px, 4.6vw, 76px)` | .9 | `.d` | steps, cards |
| H3 row | `clamp(30px, min(4.6vw, 8vh), 76px)` | .9 | `.d` | list rows |
| H4 | `clamp(28px, min(3.4vw, 5.4vh), 54px)` | 1.02 | `.d` | stats, small titles |
| Lead | `clamp(20px, min(1.9vw, 3.4vh), 32px)` | 1.22 | sentence case, -.01em, white | under a title |
| Body large | `clamp(17px, 1.5vw, 24px)` | 1.4 | sentence case, `#c9c9c9` | intros |
| Body | `clamp(15px, 1.2vw, 18px)` | 1.5 | sentence case, `#c9c9c9`, max 44ch | paragraphs |
| UI / small | 15px / 14px | 1.2 | sentence case | pills, tabs, labels, numbers |

Rules: weight 300 for text, 400 for display (`AeonikReg` for a true regular); no eyebrows; one accent per title (orange; green on Sustainability only); no second display family.

## Text reveal (house rule)
- Titles (`h1.d`, `h2.d`): masked character rise, the same as Home. Never the scramble.
- Body and sub text (`<p>`): the Cursor Scramble loading effect (`components/type-scramble.js`). Never on titles.
- Inner pages get both from `components/reveal.js` (one script tag). Opt out per element with `data-reveal="off"` (title) or `data-scramble="off"` (body).
- Hero titles: `--t-hero` on desktop, `--t-hero-page-m` on phones (fits the longest hero word).
