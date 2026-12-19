# System Design

How the portfolio is put together as a system: what it must do, how its parts fit, and why each choice was made. For file-level structure see `Architecture.md`. For visual rules and tokens see `DesignSystem.md`.

## 1. Goals and constraints

**Purpose.** A fast, accessible, editorial portfolio for a senior software engineer. It presents experience and projects, and lets visitors try interactive prototypes of the work.

| Type | Requirement |
|---|---|
| Functional | Single page with sections: Hero, About, Experience, Work, Contact |
| Functional | Project accordion with one call to action per project; each project has a case-study page that embeds its interactive prototype |
| Functional | Light/dark theme: follows the OS, remembers an explicit choice, animated switch |
| Functional | Live IST clock, copy-email, scroll progress, scroll-reveal |
| Quality | First load stays small; heavy UI code (Radix/shadcn) loads only on demand |
| Quality | WCAG-minded: landmarks, skip link, focus ring, reduced-motion support |
| Quality | Theming changes no component code; only token values change |
| Constraint | No backend, database, auth, or analytics. Fully static hosting |
| Constraint | Content comes only from `src/data/profile.js`. Never invent facts or metrics |
| Constraint | Prototype data is clearly sample/illustrative, with no real client names or policy |

**Non-goals.** CMS, blog, i18n, server rendering, user accounts, persistence of prototype state.

## 2. High-level architecture

The system is a static single-page app. There is no server component at runtime.

```
                    build time                                   run time
┌───────────────────────────────────────┐        ┌────────────────────────────────────────────┐
│ src/ ──▶ Vite 8 (+ React, Tailwind v4)│        │ Browser                                    │
│          └─▶ dist/ (HTML, JS, CSS)    │ ─────▶ │  index.html ─▶ pre-paint theme script      │
│ npm run build                         │ static │            ─▶ main bundle (React + page)   │
└───────────────────────────────────────┘ host   │            ─▶ lazy chunk per prototype     │
                                                 │  Google Fonts (CSS + woff2), cross-origin  │
                                                 └────────────────────────────────────────────┘
```

External dependencies at runtime: **Google Fonts only** (Inter Tight, Instrument Serif, JetBrains Mono, `display=swap`, `preconnect`). The first paint is not blocked on it, and system fallbacks render until the fonts arrive.

### Layers

```
┌────────────────────────────────────────────────────────────┐
│ Content        data/profile.js        (static, the CV)     │
├────────────────────────────────────────────────────────────┤
│ Presentation   components/*, index.css                     │
│                Nav · Hero · About · Experience · Work ·    │
│                Contact · Reveal · ThemeToggle              │
├────────────────────────────────────────────────────────────┤
│ Behaviour      hooks/* (reveal, scroll progress, clock)    │
├────────────────────────────────────────────────────────────┤
│ Prototypes     projects/*  (lazy, self-contained "mini     │
│                apps": index.jsx UI + logic.js pure rules)  │
├────────────────────────────────────────────────────────────┤
│ Design system  styles/primitives → semantic → components   │
│                + tokens.css (type/space/motion) + shadcn   │
└────────────────────────────────────────────────────────────┘
```

Dependencies point downward only. Content knows nothing about UI. Prototype logic knows nothing about React. Components never reference raw colors.

## 3. Components and responsibilities

```
<App>
 ├─ skip-link
 ├─ <Nav/>        fixed header · live clock · section links · mobile sheet · progress bar · <ThemeToggle/>
 ├─ <main>
 │   ├─ <Hero/>        masked line-by-line headline
 │   ├─ <About/>       statement + stats
 │   ├─ <Experience/>  timeline of roles
 │   └─ <Work/>        accordion of projects ──▶ #/work/<slug> ──▶ <CaseStudy/> ──▶ lazy prototype
 └─ <Contact/>    CTA · copy-email · wordmark (always-dark "ink" section)
```

| Unit | Responsibility | State owned |
|---|---|---|
| `Nav` | Navigation, clock, progress | `open` (mobile menu) |
| `ThemeToggle` | Theme switch and persistence | `theme` |
| `Work` | Project accordion | `openId` (first project open by default) |
| `CaseStudy` | PRD-style project page that hosts a lazy prototype | none (route comes from `useRoute`) |
| `Contact` | Copy-email feedback | `copyStatus` (`idle` / `copied`) |
| `Reveal` | Polymorphic wrapper that applies `useReveal` | none (`visible` comes from the hook) |

There is no global store, context, or router. State is local and tiny, and nothing is shared across sections. Adding a state library would add cost with no benefit.

## 4. Data model and flow

```
data/profile.js ──import──▶ component ──render──▶ DOM
 (static JS module)         (reads only its own slice)
```

`profile.js` exports `profile`, `stack`, `experience`, `projects`, `education` and `YEAR`.

```
Project {
  id, title, org, period,   // row header
  lede, tags[], points[],   // accordion detail
  prototype                 // slug → src/projects/<slug>/  (optional)
}
```

- **Single source of truth:** changing copy means editing one file. No fetching, loading states or error states exist.
- **Link between content and code:** `project.prototype` is a key into the registry in `projects/index.js`. A project with no `prototype` simply has no prototype section on its case-study page.

## 5. Key design decisions

| Decision | Alternatives considered | Rationale |
|---|---|---|
| Static SPA, no backend | Next.js/SSR, CMS | One page of fixed content. Static output is cheap, fast, and deploys anywhere. SEO needs only `<head>` meta, which is in `index.html` |
| No router; anchor links + CSS smooth scroll | React Router | One page. `scroll-padding-top: var(--nav-h)` handles the fixed header |
| Plain CSS + custom properties for the site; Tailwind v4 only inside prototypes | Tailwind everywhere, CSS-in-JS | Tokens are readable at runtime, so theming is a pure value swap. Tailwind and shadcn serve the dense prototype UIs, bridged by `styles/shadcn.css` |
| Three-layer color tokens (L0 → L1 → L2) | Flat variables | Theme and ink-section changes touch only L1. Components stay unaware of hex values. The grep leak check enforces this |
| Prototypes lazy-loaded per project | Eager import | Main bundle stays at React plus page code (about 101 kB gzipped JS). Radix/shadcn load when a visitor opens a demo |
| Pure `logic.js` separated from UI | Logic inside components | Scoring, validation and access rules are deterministic, so they are easy to read and test |
| CSS/IntersectionObserver motion | GSAP/Framer Motion | Smaller bundle. Only `transform`/`opacity` animate (plus the accordion's `grid-template-rows`), so animation stays on the compositor |
| Accordion via `grid-template-rows: 0fr → 1fr` | JS height measurement | Animates to `auto` height with no layout reads |

## 6. Key flows

### 6.1 First load and theme (no flash)

```
HTML parsed
  └─ inline script in <head> (blocking, tiny)
       ├─ read localStorage.theme  (dark only if explicitly chosen; otherwise light)
       ├─ set <html data-theme>
       └─ set <meta name="theme-color"> literal hex
  └─ CSS loads: primitives → semantic → components → tokens → shadcn → index.css
  └─ React mounts; ThemeToggle reads data-theme as its initial state
```

The theme is set before first paint, so there is no flash of the wrong theme. `ThemeToggle` then keeps `<meta name="theme-color">` in sync using `--chrome-theme-color`.

### 6.2 Theme switch

```
click ─▶ localStorage.theme = next
       ├─ View Transitions available and motion allowed?
       │     yes ─▶ startViewTransition(set data-theme + flushSync(setTheme))
       │            animate clip-path circle from the button, 1100 ms
       │     no  ─▶ set theme immediately
OS scheme changes ─▶ follow it only while localStorage.theme is unset
```

The page recolors because only L1 token values change under `:root[data-theme='dark']`. The always-dark `.section--ink` scope uses the same mechanism.

### 6.3 Opening a prototype

```
open a case study (#/work/<slug>)
  └─ <CaseStudy/> renders the narrative
       └─ <Suspense fallback="Loading prototype…">
            └─ dynamic import('./projects/<slug>')   ← network fetch of a chunk, once
                 └─ prototype renders; all state is local and in memory
```

Leaving the page discards prototype state. Nothing is persisted.

### 6.4 Scroll reveal

`Reveal` → `useReveal` → one `IntersectionObserver` per element. It fires once, sets `is-visible`, then disconnects. With `prefers-reduced-motion` or no `IntersectionObserver`, content starts visible. `--reveal-delay` gives the stagger.

## 7. Prototype subsystem

Each project demo is a small self-contained app that follows one contract.

```
src/projects/<slug>/
├── index.jsx   default export, the UI (shadcn components + shared/ui.jsx)
├── logic.js    pure functions: scoring, validation, access rules (no React)
└── data.js     sample data, only when needed
```

| Prototype | Demonstrates |
|---|---|
| `cybersecurity-platform` | License validation, dashboard builder, role-based access (3 tabs) |
| `coe-loan-scoring` | Dynamic scoring, bureau reallocation, stage templates |
| `onboarding-portal` | Stepper, two-layer validation, SQL pipeline, review queue |
| `credit-scoring` | Loan-type weights, risk grade, batch grading |

Rules: all data is labelled sample (`SampleNotice`); colors go through tokens; logic is pure so it stays testable; the registry in `projects/index.js` is the only place that knows about all prototypes.

**Adding one:** create the folder → register a `lazy()` entry in `projects/index.js` → set `prototype` on the project in `profile.js` → add an e2e test.

## 8. Quality attributes

### Performance
- Main bundle is about 101 kB gzipped JS and about 12 kB gzipped CSS (measured from `npm run build` on 2026-12-17; re-measure after significant changes). Prototype code is split into separate chunks.
- No images on the main page. Fonts use `display=swap`.
- Animation touches only `transform`/`opacity`. The scroll listener is passive and rAF-throttled. The progress bar uses `scaleX`.

### Accessibility
- Skip link, landmarks, visible `:focus-visible` ring, `aria-expanded`/`aria-controls` on the accordion.
- The hero `<h1>` carries a full `aria-label`, and the decorative line spans are `aria-hidden`.
- `prefers-reduced-motion`: reveals are immediate, transitions are about 0 ms, and the theme switch skips View Transitions.
- Radix primitives provide keyboard handling for the prototype controls.
- Muted text color is used only for small meta labels, never body copy.

### Responsiveness
- Phone view (≤ 560px): buttons are always stacked and full width (project rule).

### Reliability and failure modes

| Failure | Behaviour |
|---|---|
| Google Fonts blocked/slow | System fallback fonts render; layout stays usable |
| `localStorage` unavailable | Pre-paint script catches the error; theme falls back to light |
| View Transitions unsupported | Theme switches instantly |
| Clipboard API fails | Copy-email falls back to `mailto:` |
| Prototype chunk fails to load | The dialog stays on the loading status. There is no error boundary yet (see §11) |
| JS disabled | Page is blank (client-rendered SPA); only `<head>` meta is available |

### Security and privacy
- No user input leaves the browser. There are no cookies, no network calls beyond static assets and fonts, and no secrets.
- Prototype inputs are processed in memory and never sent anywhere.
- `localStorage` holds a single key (`theme`).
- LocatorJS is dev-server only. It is not included in production builds.

## 9. Build, test and deploy

```
npm run dev      Vite dev server (:5173), LocatorJS enabled (Babel plugin only when command === 'serve')
npm run build    dist/ (static)
npm run preview  serve dist/ (:4173)
npm run lint     oxlint
npm test         Playwright against the production build
```

**Testing strategy.** Playwright runs on the *production build* (`npm run build && npm run preview --port 4173`), in two projects: Desktop Chrome and Pixel 7.

| Spec | Covers |
|---|---|
| `e2e/theme.spec.js` | No console errors; tokens resolve through the layers in light and dark |
| `e2e/prototypes.spec.js` | Each prototype opens from the Work accordion and its logic reacts to input |

**Guardrails run as checks:**
- Color-leak grep (no hex/rgb/`--color-*` outside `primitives.css` and `semantic.css`); see `CLAUDE.md`.
- Docs-in-sync rule: any feature, file or token change updates `Architecture.md` and `DesignSystem.md` in the same change.

**Deploy.** `dist/` is plain static files, so it works on Vercel, Netlify, Cloudflare Pages or GitHub Pages. For a sub-path deploy, set `base` in `vite.config.js`. No environment variables or server config are needed.

## 10. Scaling and evolution

The system is built for one page of content, so "scale" means growth in content and prototypes, not traffic. A CDN absorbs traffic.

| Growth | Approach |
|---|---|
| More projects | Add to `profile.js`; the accordion and index numbering follow |
| More prototypes | Follow the §7 contract. Each is its own chunk, so there is no bundle cost on first load |
| More sections | Add data, a component using `Reveal`, mount in `App.jsx`, add a `Nav` link |
| Project images | Add `image` to the project and render it inside `.work__lede` |
| Many pages / blog | Introduce a router or an SSG (e.g. Astro/Next export) at that point. Not before |
| Content editing by non-devs | Move `profile.js` behind a headless CMS fetched at build time. The components' contract does not change |

## 11. Risks and open items

- **Docs drift.** Keep `Architecture.md` and `DesignSystem.md` in step with the code. The Marquee and Recognition entries were removed on 2026-12-17.
- **No error boundary** around lazy prototypes, so a failed chunk load leaves the dialog on "Loading prototype…". Add an error boundary with a retry.
- **Client-only rendering.** Crawlers and link previews that don't run JS see only `<head>` meta. Add Open Graph tags, or prerender, if sharing previews matters.
- **Third-party font dependency.** Self-hosting the three fonts would remove the cross-origin request.
- **Unit coverage.** Pure `logic.js` modules are covered only through e2e. Direct unit tests would be faster and more precise.
