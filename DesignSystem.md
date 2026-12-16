# Design System

> **Editorial minimalism for an engineer.** Paper and ink, oversized grotesk type broken up by italic serif, mono index labels and hairline rules. Motion is slow and confident, and there is exactly one loud color.

## Direction & references

The look draws on the shared sensibility of the four references: **indisea.com**, **product.inc**, **wassimnasr.com** and **pesselev-collective.com**. These are design studio and designer portfolios that let typography carry the page:

| Reference trait | How it shows up here |
|---|---|
| Type-as-hero, huge tight display headlines | `--fs-hero` up to 10.5rem, `letter-spacing: -0.045em`, staggered line indents |
| Mixing a neutral grotesk with an expressive serif | Inter Tight + *Instrument Serif italic* on alternating words and lines |
| Catalogue / index feel | `(01)` section numbers, mono uppercase meta, `01 — 06` project index |
| Hairline grids and quiet structure | 1px rules at 14% / 60% ink; 12-column grid |
| Restrained, warm palette | Off-white paper, near-black ink, a single orange accent |
| Studio details | Live local-time clock, "open to conversations" status dot, giant footer wordmark |
| Smooth, editorial motion | Masked line reveals, fade-up on scroll, marquee, roll-over links |

**Principles**
1. **Type does the work.** No stock imagery and no icons beyond arrows. Hierarchy comes from scale contrast.
2. **One accent, used sparingly.** Orange marks the single most important thing in view: the hero's last line, the open project, the primary CTA.
3. **Structure is visible but quiet.** Hairlines and mono labels give a sense of a system without boxes or cards.
4. **Motion has a purpose.** Things enter once, slowly, and then stay still. Nothing loops except the marquee and the status dot.

---

## Color

| Token | Value | Use |
|---|---|---|
| `--paper` | `#f1eee8` | Default page background |
| `--paper-2` | `#e8e4dc` | Hover fill (project rows) |
| `--ink` | `#141414` | Text on paper; background of ink sections |
| `--ink-soft` | `#57544f` | Secondary body copy |
| `--ink-faint` | `#8a867f` | Meta labels only (small mono) |
| `--line` | `rgba(20,20,20,.14)` | Default hairline |
| `--line-strong` | `rgba(20,20,20,.6)` | Section-header rule, list dividers |
| `--accent` | `#ff4f1a` | One highlight per viewport, plus selection and focus ring |
| `--accent-ink` | `#ffffff` | Text on accent |
| `--signal` | `#2bb673` | "Available" status dot only |

**Ink sections** (`.section--ink`) invert the scheme by re-declaring `--line`, `--line-strong`, `--ink-soft` and `--ink-faint` locally, so the same component CSS works on both grounds.

Contrast: ink/paper ≈ 16:1, ink-soft/paper ≈ 7:1, paper/ink ≈ 16:1. A paper-grain SVG noise overlay sits at 5% opacity.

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

- **Base unit:** 4px. Tokens run from `--space-1` (4px) to `--space-9` (96px). `--space-10` is the fluid section padding (96 → 176px).
- **Gutter:** `--gutter` (20 → 40px), used for both page padding and column gap.
- **Grid:** `.grid` is 12 columns. Typical splits:
  - About: label `1/3` · body `5/12`
  - Experience: dates `1/3` · company `4/7` · details `8/12`
  - Work detail: lede `1/6` · points `8/12`
- **Max width:** 1600px.
- **Breakpoints:** 1024px (grids stack), 860px (mobile nav, 2-col stats, compact rows), 560px (single column hero).

---

## Components

### Section header
```
───────────────────────────────────────────────────────────  (1px --line-strong)
(02)   EXPERIENCE                                2023 — NOW
```
Every section opens with this. It is all mono, the index is in parentheses, and the aside is right-aligned. The aside hides below 560px.

### Nav
Fixed, 64px tall, transparent at the top. After 40px of scroll it becomes a translucent blurred paper (`backdrop-filter`). It has three zones: logo (`pg` italic + mono name), centred location and live clock, and right-aligned links. Links use **link-roll**: on hover the mono label slides up and an italic serif copy rolls in. A 1px ink progress bar runs along the bottom edge. On mobile, a "Menu" button opens a sheet of large numbered links.

### Hero
A mono meta bar with a hairline, then a four-line headline. Each line is masked and rises in with a stagger. Lines alternate grotesk and italic serif with offset indents. The final line is right-aligned and set in the accent. The foot holds a lede on the left and a circular ↓ scroll cue on the right.

### Marquee
Hairline top and bottom, a 48s linear loop, and a `✳` accent separator. Every third item is in italic serif. It pauses on hover.

### Stat
Mono label on top, huge display figure at the bottom, vertical hairline dividers.

### Project row (accordion)
Grid: `id · title · org · period · (+)`. On hover, a paper-2 fill wipes up from the bottom and the title nudges right. When open, the title turns accent, the icon fills ink and the + becomes −. The panel animates with `grid-template-rows`.

### Tick list
Each item has a mono `→` bullet in the accent and soft-ink text.

### Tag
Pill, 1px `--line-strong` border, 11px mono.

### Table row (Recognition)
Grid: `year · title · org · note`. On hover the row indents by 12px and the year turns accent.

### Pill button
Primary: accent background, white text, lifts 2px on hover. Ghost: hairline border, fills with paper on hover.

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
- `prefers-reduced-motion` removes all of it.

---

## Voice & content

- Concise, first-person and confident without hype. Lead with what was built and why it mattered.
- Mono labels are nouns in uppercase ("CURRENTLY", "LOCAL TIME").
- Dates use an em dash with spaces: `Oct 2025 — Present`.
- Facts come only from the CV. Don't invent metrics.

## Do / Don't

| Do | Don't |
|---|---|
| Use the accent once per screen | Add a second accent color |
| Let headlines run huge with negative tracking | Center-align long body copy |
| Separate with hairlines and whitespace | Use cards, shadows or rounded panels |
| Mix grotesk and italic serif inside a headline | Italicise whole paragraphs |
| Keep labels in mono uppercase | Use mono for body text |
