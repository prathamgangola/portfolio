# Design System

> **Editorial minimalism for an engineer.** Paper and ink, oversized grotesk type broken up by italic serif, mono index labels and hairline rules. Motion is slow and confident, and there is exactly one loud color.

## Direction & references

The look draws on the shared sensibility of the four references: **indisea.com**, **product.inc**, **wassimnasr.com** and **pesselev-collective.com**. These are design studio and designer portfolios that let typography carry the page:

| Reference trait | How it shows up here |
|---|---|
| Type-as-hero, huge tight display headlines | `--fs-hero` up to 10.5rem, `letter-spacing: -0.045em`, staggered line indents |
| Mixing a neutral grotesk with an expressive serif | Inter Tight + *Instrument Serif italic* on alternating words and lines |
| Catalogue / index feel | `(01)` section numbers, mono uppercase meta, `01 - 06` project index |
| Hairline grids and quiet structure | 1px rules at 14% / 60% ink (`--border-subtle` / `--border-strong`); 12-column grid |
| Restrained, warm palette | Off-white paper, near-black ink, a single orange accent |
| Studio details | Live local-time clock, "open to conversations" status dot, giant footer wordmark |
| Smooth, editorial motion | Masked line reveals, fade-up on scroll, roll-over links |

**Principles**
1. **Type does the work.** No stock imagery and no icons beyond arrows. Hierarchy comes from scale contrast.
2. **One accent, used sparingly.** Orange marks the single most important thing in view: the hero's last line, the open project, the primary CTA.
3. **Structure is visible but quiet.** Hairlines and mono labels give a sense of a system without boxes or cards.
4. **Motion has a purpose.** Things enter once, slowly, and then stay still. Nothing loops except the status dot.

---

## Color & token architecture

Color is built in three layers. Each layer may only reference the one directly below it.

```
L0 primitives.css  ──►  L1 semantic.css  ──►  L2 components.css  ──►  index.css / JSX
 raw palette values      roles (surface-1…)    button-primary-…        screens & components
```

| Layer | File | Names describe | Value is | Who may read it |
|---|---|---|---|---|
| **L0 Primitive** | `src/styles/primitives.css` | What it *is* (`--color-neutral-500`) | A raw hex / rgba | Only `semantic.css` |
| **L1 Semantic** | `src/styles/semantic.css` | What it's *for* (`--surface-2`, `--text-secondary`) | An L0 token | `components.css`, and generic page-level CSS |
| **L2 Component** | `src/styles/components.css` | Which part, which state (`--button-primary-hover-background`) | An L1 token | `index.css` and components |

**Rule:** no component or screen references a primitive or a raw color. If a style needs a color, use an L2 token; if none exists, add one in `components.css` pointing at an L1 token; if no suitable role exists, add the role in `semantic.css` first. Never skip a layer.

Check for leaks: `grep -rnE "color-(neutral|orange|green)|#[0-9a-f]{3,8}\b|rgba?\(" src | grep -v primitives.css` should return only `semantic.css` lines for the primitive pattern, and nothing else.

### L0 - Primitives (`primitives.css`)

Named hue + step. Lower = lighter. Never named by purpose.

| Family | Token | Value |
|---|---|---|
| Neutral (warm grey) | `--color-neutral-0` | `#ffffff` |
| | `--color-neutral-50` | `#f1eee8` |
| | `--color-neutral-100` | `#e8e4dc` |
| | `--color-neutral-150` | `#e6e2da` |
| | `--color-neutral-200` | `#ddd8ce` |
| | `--color-neutral-300` | `#bdb9b1` |
| | `--color-neutral-350` | `#b3afa7` |
| | `--color-neutral-500` | `#8a867f` |
| | `--color-neutral-700` | `#57544f` |
| | `--color-neutral-850` | `#1d1d1b` |
| | `--color-neutral-900` | `#1b1a18` |
| | `--color-neutral-950` | `#141414` |
| | `--color-neutral-1000` | `#121211` |
| Neutral alpha | `--color-neutral-950-a14` / `-a60` | `rgba(20,20,20,.14 / .6)` |
| | `--color-neutral-50-a14` / `-a50` | `rgba(241,238,232,.14 / .5)` |
| Orange | `--color-orange-500` | `#ff4f1a` |
| Green | `--color-green-500` | `#2bb673` |
| Red | `--color-red-500` | `#e5484d` (status: errors, destructive) |
| Blue | *reserved* | Add steps here when a feature needs an info color |
| Spacing | `--space-1` … `--space-10` | 4px base scale (see Spacing & layout) |

### L1 - Semantic (`semantic.css`)

Light is the default, always: the OS colour scheme is ignored, and dark applies only after the visitor uses the nav toggle. `:root[data-theme='dark']` re-points the same names, so **theming only ever edits this file.**

| Group | Token | Light → | Dark → | Use |
|---|---|---|---|---|
| Surface | `--surface-1` | neutral-50 | neutral-1000 | Page background |
| | `--surface-2` | neutral-100 | neutral-900 | Raised / hover fill |
| | `--surface-3` | neutral-200 | neutral-850 | Pressed / strongest fill |
| | `--surface-inverse` | neutral-950 | neutral-50 | Opposite of the ground: filled hover states |
| | `--surface-dark` | neutral-950 | neutral-850 | Always-dark sections |
| | `--surface-accent` | orange-500 | orange-500 | Accent fills |
| | `--surface-overlay` | neutral-950-a60 | neutral-950-a60 | Modal scrim |
| Text | `--text-primary` | neutral-950 | neutral-50 | Body and headings |
| | `--text-secondary` | neutral-700 | neutral-350 | Supporting copy |
| | `--text-tertiary` | neutral-500 | neutral-500 | Meta labels only |
| | `--text-inverse` | neutral-50 | neutral-950 | Text on `--surface-inverse` |
| | `--text-accent` | orange-500 | orange-500 | Accent text |
| | `--text-on-accent` | neutral-0 | neutral-0 | Text on `--surface-accent` |
| Border | `--border-subtle` | neutral-950-a14 | neutral-50-a14 | Hairline |
| | `--border-strong` | neutral-950-a60 | neutral-50-a50 | Section rules, dividers |
| | `--border-focus` | orange-500 | orange-500 | Focus ring |
| Status | `--status-success` | green-500 | green-500 | "Available" dot, valid / passed states |
| | `--status-danger` | red-500 | red-500 | Errors, rejected / failed states |
| Chrome | `--chrome-theme-color` | neutral-50 | neutral-1000 | Mobile browser bar (`<meta theme-color>`) |

**Ink sections** (`.section--ink`) stay dark in both themes. They remap `--surface-1`, `--surface-inverse`, `--text-*` and `--border-*` to the on-dark values, so the same component CSS reads correctly on either ground. This is why `components.css` declares its tokens on `:root, .section--ink`: they must re-resolve inside the remapped scope.

### L2 - Component tokens (`components.css`)

Naming: `--{component}-{part}-{state}-{property}`, with the state omitted when there is only one.

| Component | Tokens (→ L1) |
|---|---|
| Page | `--page-background` → surface-1 · `--page-text` → text-primary · `--selection-background` → surface-accent · `--selection-text` → text-on-accent · `--focus-ring-color` → border-focus |
| Skip link | `--skip-link-background` → surface-inverse · `--skip-link-text` → text-inverse |
| Nav | `--nav-scrolled-background` → surface-1 · `--nav-progress-background` → surface-inverse · `--nav-sheet-divider` → border-subtle |
| Theme toggle | `--theme-toggle-default-border` → border-strong · `--theme-toggle-hover-background` → surface-inverse · `--theme-toggle-hover-text` → text-inverse |
| Button primary | `--button-primary-default-background` / `-hover-background` → surface-accent · `--button-primary-default-text` / `-hover-text` → text-on-accent |
| Button ghost | `--button-ghost-default-background` → transparent · `-default-text` → text-primary · `-default-border` → border-strong · `-hover-background` → surface-inverse · `-hover-text` → text-inverse |
| Hero | `--hero-meta-border` · `--hero-meta-text` · `--hero-status-text` · `--hero-status-dot` → status-success · `--hero-intro-text` · `--hero-title-accent` → text-accent · `--hero-arrow-default-border` · `--hero-arrow-hover-background` · `--hero-arrow-hover-text` |
| Timeline | `--timeline-rail` · `--timeline-dot` → surface-accent · `--timeline-role-text` · `--timeline-summary-text` · `--timeline-divider` · `--timeline-link-id-text` · `--timeline-link-hover-text` · `--timeline-note-text` |
| Tick list | `--tick-text` → text-secondary · `--tick-bullet` → text-accent |
| Tag | `--tag-default-border` → border-strong |
| Work row | `--work-row-border` · `--work-row-hover-background` → surface-2 · `--work-row-id-text` · `--work-row-open-title-text` → text-accent · `--work-icon-default-border` · `--work-icon-open-background` → surface-inverse · `--work-icon-open-text` → text-inverse |
| Ink section / Contact | `--section-ink-background` → surface-dark · `--section-ink-text` · `--contact-border` → border-subtle |
| UI kit (shadcn) | `--ui-background` → surface-1 · `--ui-foreground` → text-primary · `--ui-muted-background` → surface-2 · `--ui-muted-text` → text-secondary · `--ui-border` → border-subtle · `--ui-input-border` → border-strong · `--ui-primary-background` → surface-inverse · `--ui-primary-text` → text-inverse · `--ui-accent-background` → surface-2 · `--ui-accent-text` → text-primary · `--ui-ring` → border-focus · `--ui-overlay` → surface-overlay · `--ui-success` → status-success · `--ui-destructive` → status-danger · `--ui-destructive-text` → text-on-accent |
| Prototype lab | `--lab-highlight` → text-accent |
| Utilities | `--text-muted-color` → text-tertiary · `--text-muted-strong-color` → text-secondary |

### shadcn/ui bridge (`shadcn.css`)

The prototypes use shadcn/ui (Tailwind v4). `shadcn.css` maps shadcn's colour names (`bg-background`, `text-muted-foreground`, `border-input`, `bg-primary`…) to the **L2 `--ui-*` tokens** via `@theme inline`, so shadcn components re-theme with light/dark automatically.

- Tailwind **preflight is not loaded** (the site keeps its own reset), and it is imported **without cascade layers** so utilities beat `index.css` element rules like `button { background: none }`.
- Generated components in `src/components/ui/` are edited to fit the system: no shadows, no rounded panels (circular controls only), no `dark:` variants (tokens already swap), and no literal `white`/`black`.
- Primary buttons inside the lab are **ink**, not orange; the single orange accent is `--lab-highlight` (`bg-highlight`, `border-highlight`).
- Never use Tailwind palette colours (`bg-red-500`…). Add an L2 token and a `--color-*` mapping in `shadcn.css` instead.

### Adding or changing color

- **Re-skin or add a theme:** edit `semantic.css` only.
- **Change the brand orange:** edit `--color-orange-500` only.
- **New component:** add `--{component}-…` tokens to `components.css`, then use them in `index.css`.
- **One exception:** the pre-paint script in `index.html` sets `<meta name="theme-color">` with literal hexes, because it runs before CSS loads. Keep them in sync with `--chrome-theme-color`; after load, `ThemeToggle` reads the token.

Contrast: text-primary/surface-1 ≈ 16:1 and text-secondary/surface-1 ≈ 7:1 in light. Dark mirrors these. A paper-grain SVG noise overlay sits at 5% opacity.

---

## Typography

| Role | Family | Weight | Notes |
|---|---|---|---|
| Display / UI | **Inter Tight** | 300–600 (500 for display) | Tight tracking at large sizes |
| Expressive accent | **Instrument Serif** *italic* | 400 | Alternating words and lines, roles, wordmark |
| Meta / labels | **JetBrains Mono** | 400–500 | 12px, uppercase, `+0.02em` |

### Scale (fluid with `clamp`)

| Token | Range | Used for |
|---|---|---|
| `--fs-mono` | 0.75rem | Labels, nav, tags, dates |
| `--fs-body` | 1rem | Body |
| `--fs-body-l` | 1.06 → 1.25rem | Lede, long paragraphs |
| `--fs-statement` | 1.5 → 2.5rem | About statement |
| `--fs-h3` | 1.75 → 3rem | Company names |
| `--fs-h2` | 2.75 → 6.5rem | Section titles, contact title |
| `--fs-hero` | 3 → 10.5rem | Hero headline |
| `--fs-wordmark` | `min(12.2vw, 15.5rem)` | Footer name, fills the full width |

### Utility classes

- `.display`: Inter Tight 500, `letter-spacing: -0.045em`, `line-height: .92`
- `.serif-italic`: Instrument Serif italic
- `.mono`: JetBrains Mono, uppercase, 12px
- `.statement`, `.statement-s`, `.lede`, `.body-l`
- `.muted` (faint), `.muted-strong` (soft)

**Pattern:** within a heading, set one or two words in `.serif-italic` ("Things I've *built*", "A record of *showing up*"). Don't italicise more than half a headline.

---

## Spacing & layout

- **Where they live:** spacing tokens (`--space-*`) are defined in **L0** (`primitives.css`) itself - there is no semantic/component alias layer for spacing. Components use `--space-*` directly.
- **Base unit:** 4px. Tokens run from `--space-1` (4px) to `--space-9` (96px). `--space-10` is the fluid section padding (96 → 176px).
- **Gutter:** `--gutter` (20 → 40px), used for both page padding and column gap.
- **Grid:** `.grid-12` is 12 columns (named to avoid clashing with Tailwind’s `grid` utility). Typical splits:
  - About: label `1/3` · body `5/12`
  - Experience: dates `1/3` · company `4/7` · details `8/12`
  - Work detail: lede `1/6` · points `8/12`
- **Max width:** 1600px.
- **Phone buttons:** at ≤560px every button is stacked vertically and fills the width (`width: 100%`, centred content). Applies to `.pill`, shadcn `Button` action rows and any new button group.
- **Breakpoints:** 1024px (grids stack), 860px (mobile nav, 2-col stats, compact rows), 560px (single column hero).

---

## Components

### Section titles
Each section opens with an `h2.section-title.display` in the form "Things I’ve *built*": grotesk with one *Instrument Serif italic* word. There are no mono index rows.

### Nav
Fixed, 64px tall, transparent at the top. After 40px of scroll it becomes a translucent blurred paper (`backdrop-filter`). It has three zones: logo (`pg` italic + mono name), centred location and live clock, and right-aligned links. Links use **link-roll**: on hover the mono label slides up and an italic serif copy rolls in. A 1px ink progress bar runs along the bottom edge. On mobile, a "Menu" button opens a sheet of large numbered links.

### Hero
A mono meta bar with a hairline, then a four-line headline. Each line is masked and rises in with a stagger. Lines alternate grotesk and italic serif with offset indents. The final line is right-aligned and set in the accent. The foot holds a ghost **Download CV ↓** pill on the left (ghost, so the accent stays used once per screen), and a circular ↓ scroll cue on the right. The same ghost pill sits in the footer next to the email actions; on phones both stack and fill the width.

### Stat
Mono label on top, huge display figure at the bottom, vertical hairline dividers.

### Project row (accordion)
Grid: `id · title · org · period · (+)`. On hover, a paper-2 fill wipes up from the bottom and the title nudges right. When open, the title turns accent, the icon fills ink and the + becomes −. The panel animates with `grid-template-rows`.

### Tick list
Each item has a mono `→` bullet in the accent and soft-ink text.

### Tag
Pill, 1px `--tag-default-border` border, 11px mono.

### Pill button
Primary: accent background, white text, lifts 2px on hover. Ghost: hairline border, fills with paper on hover.

### Prototype lab (inline)
The prototype sits inline on the case-study page, under a mono "Prototype · try it" label, inside `.lab case__lab`. Inside, groups are `LabSection`s: a hairline top rule, a mono uppercase label, then content. Panels are hairline-bordered rectangles - no cards or shadows. Status is a dot + text (`Status`), never coloured text. Every prototype shows a `SampleNotice` stating the data is illustrative.

### Case study page
`.case` page at `#/work/<slug>`: mono back link, mono meta line, `h1.display` title, lede and tags, then a hairline-bordered facts strip (role, team, duration, stack; `dl`). Order reads like a short PRD: problem statement, my role, the prototype, how I solved it, trade-offs, outcome. Narrative blocks use the 12-col grid: a mono label (cols 1-3) and body (cols 4-10), separated by hairlines; approach steps are numbered with an accent mono counter. The prototype sits under a mono "Try it" label inside `.lab`. Optional `links` render as ghost pills under the tags. Ends with a "Next project" link. Colours reuse `--work-row-*` tokens; no new tokens. On ≤1024px label and body stack.

### Footer wordmark
The full name at viewport width, set at `-0.06em` tracking, with the surname in italic serif.

---

## Motion

| Token | Value |
|---|---|
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` (expo-out, default for everything) |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` |
| `--dur-fast` | 200ms (color and background changes) |
| `--dur-base` | 450ms (hover transforms, link roll) |
| `--dur-slow` | 900ms (reveals, accordion) |

**Choreography**
- Hero lines rise at a 120ms base delay plus 110ms per line. The hero foot fades in at 800ms.
- Scroll reveals translate up 28px and fade in, once, with 50–80ms stagger between siblings.
- Only `transform` and `opacity` are animated, except the accordion's `grid-template-rows`.
- Theme switch: the new theme is revealed through a circle mask (`clip-path: circle()`) growing from the toggle button over 1100ms with `--ease-out`, using the View Transitions API. This is the one other exception to the transform/opacity rule. Browsers without the API switch instantly.
- `prefers-reduced-motion` removes all of it (the theme switches instantly).

---

## Voice & content

**Dates.** Always months: `Mon YYYY - Mon YYYY` (for example `Nov 2023 - Jan 2024`), and `Mon YYYY - Present` for current work. Never a bare year or `Now`. Use a hyphen, not a dash.

- Concise, first-person and confident without hype. Lead with what was built and why it mattered.
- Mono labels are nouns in uppercase ("CURRENTLY", "LOCAL TIME").
- Dates use an em dash with spaces: `Oct 2025 - Present`.
- Facts come only from the CV. Don't invent metrics.

## Do / Don't

| Do | Don't |
|---|---|
| Use the accent once per screen | Add a second accent color |
| Reference L2 (or L1) tokens in styles | Reference `--color-*` primitives or raw hex outside `semantic.css` |
| Let headlines run huge with negative tracking | Center-align long body copy |
| Separate with hairlines and whitespace | Use cards, shadows or rounded panels |
| Mix grotesk and italic serif inside a headline | Italicise whole paragraphs |
| Keep labels in mono uppercase | Use mono for body text |
