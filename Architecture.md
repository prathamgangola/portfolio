# Architecture

A single-page React portfolio for **Pratham Singh Gangola**, built with Vite. It has no backend and no router. Its runtime dependencies are React, plus Radix/shadcn and Tailwind, which are used only inside the lazy-loaded prototypes. Every word on the site comes from one data file.

## Stack

| Layer | Choice | Why |
|---|---|---|
| Build | Vite 8 | Instant dev server, static `dist/` output that deploys anywhere |
| UI | React 19 (function components + hooks) | Component model, no extra state library needed |
| Styling | Plain CSS + CSS custom properties | Tokens live in one file; no build-time CSS tooling to maintain |
| Motion | CSS transitions/keyframes + `IntersectionObserver` | Editorial motion without shipping GSAP / Framer Motion |
| Fonts | Google Fonts: Inter Tight, Instrument Serif, JetBrains Mono | See `DesignSystem.md` |
| Prototypes | shadcn/ui (Radix) + Tailwind v4 | Interactive project demos, code-split and lazy-loaded; bridged to the token system in `styles/shadcn.css` |
| Lint | oxlint (from the Vite template) | Fast, zero-config |
| Dev tooling | LocatorJS (React, data-id mode) | Alt/Option+click any element in the browser to open its source. Dev server only |

## Folder structure

```
portfolio/
├── index.html                # <head>: meta, fonts, title
├── vite.config.js            # React plugin + LocatorJS Babel plugin (dev only)
├── public/favicon.svg        # "pg" monogram
├── public/Pratham_Gangola_Resume.pdf  # CV served by the Download CV buttons (Hero + footer); source in ../resume/
├── src/
│   ├── main.jsx              # Entry: imports primitives → semantic → components → tokens → index.css → <App/>
│   ├── App.jsx               # Page composition (section order)
│   ├── index.css             # All component + layout styles, grouped by section
│   ├── styles/
│   │   ├── primitives.css    # L0 raw color palette
│   │   ├── semantic.css      # L1 roles (surface-1, text-secondary…), light/dark
│   │   ├── components.css    # L2 component color tokens → L1
│   │   ├── shadcn.css        # Tailwind v4 theme: shadcn colour names → L2 --ui-* tokens
│   │   └── tokens.css        # Non-color tokens (type, spacing, motion)
│   ├── data/
│   │   └── profile.js        # ⭐ Content source of truth (from the CV)
│   ├── hooks/
│   │   ├── useRoute.js           # Dependency-free hash router: #/work/<slug> → case study, else home
│   │   ├── useReveal.js          # Reveals content once on scroll (IntersectionObserver)
│   │   ├── useLocalTime.js       # Live IST clock (Intl.DateTimeFormat)
│   │   └── useScrollProgress.js  # rAF-throttled scroll progress + "scrolled" flag
│   ├── lib/utils.js          # shadcn `cn()` helper
│   ├── projects/             # ⭐ One folder per project prototype (lazy-loaded)
│   │   ├── index.js          # Registry: profile.projects[].prototype → lazy component
│   │   ├── shared/ui.jsx     # LabSection, Field, Status, Meter, SampleNotice
│   │   ├── cybersecurity-platform/  # Licenses · Dashboard builder + assistant · Access control
│   │   ├── coe-loan-scoring/        # Dynamic scoring, bureau reallocation, STLA, stage templates
│   │   ├── onboarding-portal/       # Stepper widget, 2-layer validation, SQL pipeline, queue
│   │   ├── credit-scoring/          # Loan-type weights, risk grade, batch grading
│   │   ├── copy-data/               # Copy Data: lookup by a full identifier combination, copied fields + documents (explicit reducer)
│   │   └── lending/                 # Tabs wrapper: credit scoring + COE 2.0 in one lab
│   └── components/
│       ├── ui/               # shadcn components (button, dialog, tabs, select…), tuned to the design system
│       ├── CaseStudy.jsx     # One page per project: role, team, approach, outcome + inline prototype
│       ├── Nav.jsx           # Fixed header, live clock, roll-links, mobile sheet, progress bar
│       ├── ThemeToggle.jsx   # Light/dark switch; circle-mask reveal via View Transitions (instant fallback)
│       ├── Hero.jsx          # Masked line-by-line headline, Download CV button, scroll cue
│       ├── About.jsx         # Statement copy + label column (role, education, stack, certifications)
│       ├── Experience.jsx    # Role list (HCLTech, Newgen)
│       ├── Work.jsx          # Indexed project accordion (5 projects)
│       ├── Contact.jsx       # CTA, copy-email, meta grid, giant wordmark, legal
│       └── Reveal.jsx        # Polymorphic wrapper that applies useReveal
├── Architecture.md
├── DesignSystem.md
└── SystemDesign.md           # System-level view: goals, flows, decisions, trade-offs, risks
```

## Page composition

```
<App>
 ├─ skip-link
 ├─ <Nav/>                fixed, z-50
 ├─ <main>
 │   ├─ <Hero/>           #top          paper
 │   ├─ <About/>          #about        paper
 │   ├─ <Experience/>     #experience
 │   └─ <Work/>           #work
 └─ <Contact/>            #contact      ink, <footer>
```

Navigation uses native anchor links. `scroll-behavior: smooth` and `scroll-padding-top: var(--nav-h)` handle smooth scrolling and the fixed-header offset, so no router or JS scroll library is needed.

## Data flow

```
data/profile.js  ──import──▶  components  ──render──▶  DOM
     (static)                (no props drilling beyond 1 level)
```

- `profile.js` exports `YEAR`, `profile`, `stack`, `experience`, `projects`, `education`, `certifications`.
- Components import exactly the slice they render. To change any copy, edit only this file.
- No global state. Local UI state:
  - `Nav`: `open` (mobile menu)
  - `Work`: `openId` (which project row is expanded; the first is open by default)
  - `Contact`: `copied` (clipboard feedback)

## Key behaviours

| Behaviour | Implementation |
|---|---|
| Scroll reveal | `useReveal` → `IntersectionObserver` (fires once, then disconnects) → `.reveal.is-visible`. Stagger comes from the `--reveal-delay` CSS var set by `<Reveal delay>`. |
| Hero headline | Each line sits in an `overflow:hidden` mask; a CSS `rise` keyframe uses `--i` to stagger. The `<h1>` has a full `aria-label`, and the line spans are `aria-hidden`. |
| Accordion | `grid-template-rows: 0fr → 1fr` transition (animates to auto height, no JS measuring). The button has `aria-expanded`/`aria-controls`, and the panel has `role="region"`. |
| Scroll progress | rAF-throttled passive scroll listener → `transform: scaleX()` on a 1px bar (compositor-only). |
| Live clock | `Intl.DateTimeFormat` with `timeZone: 'Asia/Kolkata'`, ticking every 15s. |
| Copy email | `navigator.clipboard.writeText`, falling back to `mailto:` if the clipboard API fails. |

## Accessibility

- Skip link, visible `:focus-visible` ring (accent), semantic landmarks (`header`, `nav`, `main`, `section`, `footer`, `dl`, `ol`).
- `prefers-reduced-motion`: reveals render visible immediately, and animations and transitions are reduced to ~0ms.
- Text contrast: ink `#141414` on paper `#f1eee8` ≈ 16:1. Muted `#8a867f` is used only for small meta labels, never for body copy.

## Performance

- Main bundle: about 101 kB gzipped JS and about 12 kB gzipped CSS, with no images (measured from `npm run build`, 2026-12-17). Each prototype is a separate lazy chunk, plus a shared `ui` chunk of about 21 kB gzipped for Radix/shadcn.
- Animations touch only `transform`/`opacity`, except the accordion's `grid-template-rows`.
- Fonts load with `display=swap` and `preconnect`.

## Dev tooling: LocatorJS

[LocatorJS](https://www.locatorjs.com/install/react-data-id) is set up in **React data-id mode**. While `npm run dev` is running, hold **Alt** (**Option** on macOS) and click any element on the page. Your editor opens at the component that rendered it.

| Piece | Where | What it does |
|---|---|---|
| `@locator/babel-jsx` | `vite.config.js`, through `@rolldown/plugin-babel` | Adds `data-locatorjs-id` to every JSX element and records source locations in `window.__LOCATOR_DATA__` |
| `@locator/runtime` | `src/main.jsx`, dynamic import inside `if (import.meta.env.DEV)` | Draws the Alt+hover overlay and opens the editor on click |

- **Why `@rolldown/plugin-babel`:** `@vitejs/plugin-react` v6 (Vite 8) no longer runs Babel itself. Babel plugins are added as a separate Vite plugin.
- **Development only:** the Babel plugin is added only when `command === 'serve'`, and the runtime import is removed from production builds. `npm run build` output, and therefore Vercel, has no LocatorJS code or attributes.
- **Choosing the editor:** click **Settings** on the LocatorJS panel (bottom-left while Alt is held). VS Code is the default.

## Scripts

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # → dist/
npm run preview   # serve dist/ locally
```

## Deploying

`dist/` is plain static files. Drop it on Vercel, Netlify, Cloudflare Pages or GitHub Pages. For GitHub Pages under a sub-path, set `base: '/<repo>/'` in `vite.config.js`.

## Extending

- **New section:** add data to `profile.js`, create `components/X.jsx` using a `<Reveal as="h2" className="section-title display">` title (one serif-italic word) + `<Reveal>`, mount it in `App.jsx`, and add a link in `Nav.jsx`'s `links` array.
- **Project images:** add `image` to a project in `profile.js`, put the file in `public/work/`, and render it inside `.work__lede`.
- **Dark mode:** implemented, and off by default: the site is always light unless the visitor picks dark with the nav toggle (stored in `localStorage`). The OS colour scheme is deliberately ignored. The `[data-theme="dark"]` block in `semantic.css` re-points the L1 roles; see DesignSystem.md → Color & token architecture.


## Project prototypes

Each project in `profile.js` has a `prototype` slug that matches a folder in `src/projects/`. The prototype renders inline on the project's case-study page (`CaseStudy.jsx`), lazy-loaded from that folder's `index.jsx`, so Radix/shadcn never touch the main bundle until a case study is opened. The Work list has a single call to action per project: **View case study**.

Folder convention:

```
src/projects/<slug>/
├── index.jsx     # default export: the prototype UI
├── logic.js      # pure functions (scoring, validation, access rules) - no React
└── data.js       # sample data (only when needed)
```

Rules: logic stays pure and separate from UI; all data is clearly sample/illustrative (no invented client names, metrics or policy); the UI is built from `src/components/ui/*` and `projects/shared/ui.jsx`; colours go through the token layers (see `DesignSystem.md`). To add a prototype: create the folder, register it in `projects/index.js`, and set `prototype` on the project in `profile.js`.

## Case-study pages

Each project has a page at `#/work/<prototype-slug>` (hash routing via `hooks/useRoute.js`, so it works on any static host). `App.jsx` swaps the home sections for `CaseStudy` when the route matches; Nav and Contact stay. The page reads the optional `caseStudy` object on the project in `profile.js`:

```
slug?, tab?, caseStudy: { role, team, duration?, stack[], problem, ownership[], approach: [{ title, text }], decisions[], outcome }
```

`slug` (optional) is the URL slug and defaults to `prototype`; `prototype` itself is optional (a project with no demo simply has no prototype section); `links` (optional, `[{ label, href }]`) renders ghost pills for a repo or live URL on the card and the case-study page; `tab` (optional) is passed to the prototype as a prop, so two projects can share one prototype (HCLTech: the licensing page shows only *Licenses*, the Dashboard Builder Agent only *Dashboard builder*, RBAC only *Access control*; with no `tab` the prototype shows all of them). Every case-study field is optional and a section with no content is not rendered, so nothing is shown until it is written. The page reads like a short PRD: problem statement, my role, the prototype, how I solved it, trade-offs, outcome. Plain `#about`-style anchors still work: `useRoute` scrolls to them after returning home.

## Archived projects

`archivedProjects` in `profile.js` holds the Licensing Service (a personal project with no prototype) and Newgen's Onboarding Portal. They are not rendered. The Onboarding Portal's prototype folder stays in `src/projects/` and in the registry, and the e2e tests for both are `test.skip`. To bring one back, move its entry into `projects` and un-skip its tests. COE 2.0 and Credit Scoring were merged into one project (`lending` prototype, two tabs).

## State modelling

State that moves through stages is modelled explicitly, not as scattered flags or sentinel values:

- **COE stage run** (`coe-loan-scoring/logic.js`): `runReducer` with states `idle → running → complete` and actions `ADVANCE`/`RESET`. The dispatch log is the single source of truth; the current stage is derived from it.
- **Dashboard builder** (`cybersecurity-platform/logic.js`): `builderReducer` updates persona, canvas widgets and chat together in one action.
- **Contact copy feedback**: a `'idle' | 'copied'` status whose only way back is a cancellable timer effect.
- **Theme**: only `'light' | 'dark'`. There is no "follow the OS until chosen" mode.

Reducers live in `logic.js` (no React) so they can be tested directly. Simple independent toggles (`Nav` open, `Work` openId) stay as plain `useState`. Not yet converted: the archived `onboarding-portal` prototype (step, errors, rejection and tab state), since nothing renders or tests it.
