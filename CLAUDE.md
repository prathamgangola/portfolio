# Portfolio — Claude instructions

React + Vite single-page portfolio. Full docs: `DesignSystem.md` (design) and `Architecture.md` (structure). Content comes only from `src/data/profile.js` (the CV); never invent facts or metrics.

## Design system rules

### Color tokens: three layers, no skipping

```
L0 src/styles/primitives.css  →  L1 src/styles/semantic.css  →  L2 src/styles/components.css  →  index.css / JSX
```

1. **L0 primitives** (`--color-neutral-500`, `--color-orange-500`…) hold raw hex/rgba values. They are named by hue + step, never by purpose. **Only `semantic.css` may reference them.**
2. **L1 semantic** (`--surface-1/2/3`, `--text-primary/secondary/tertiary`, `--border-subtle/strong`, `--status-success`…) are role names whose values are L0 tokens. Theming (`:root[data-theme='dark']`) and the always-dark `.section--ink` scope change **only** L1 values.
3. **L2 component** (`--button-primary-default-background`, `--work-row-hover-background`…) are named `--{component}-{part}-{state}-{property}` and point at L1 tokens.
4. `index.css` and JSX use **L2 tokens only** (L1 only for generic page-level roles with no component). **Never** reference `--color-*` primitives, hex, `rgb()`/`rgba()` or named colors outside `primitives.css`.

When a style needs a color:
- An L2 token exists → use it.
- Otherwise add an L2 token to `components.css` pointing at an existing L1 token.
- No suitable L1 role → add the role to `semantic.css` (with its dark-theme value) first, from an L0 token.
- No suitable primitive → add it to `primitives.css`.

`components.css` declares tokens on `:root, .section--ink` so they re-resolve inside the ink scope; keep new tokens in that block.

Leak check (must return nothing):
`grep -rnE "color-(neutral|orange|green)|#[0-9a-fA-F]{3,8}\b|rgba?\(" src | grep -v "styles/primitives.css" | grep -v "styles/semantic.css"`

Only exception: the pre-paint script in `index.html` sets `<meta name="theme-color">` with literal hexes; keep them in sync with `--chrome-theme-color`.

### Spacing tokens
Spacing tokens (`--space-*`) are defined in **L0** (`primitives.css`) itself. They are used directly by components; there is no semantic/component alias layer for spacing.

### Buttons on phones
In phone view (≤560px) buttons are **always stacked vertically and set to fill** the available width. Apply this to every new button or button group (`.pill`, shadcn `Button` rows, dialog actions).

### Other tokens
- Type, spacing, layout, radius and motion tokens live in `src/styles/tokens.css`. Use them (`--space-*`, `--fs-*`, `--dur-*`, `--ease-*`) instead of magic numbers where a token fits.
- One accent color (orange), used once per screen. Don't add a second accent.
- No cards, shadows or rounded panels; separate with hairlines and whitespace. Labels are mono uppercase; headlines mix grotesk with *Instrument Serif italic*.
- Animate only `transform` and `opacity` (plus the accordion's `grid-template-rows`); respect `prefers-reduced-motion`.

### Keep docs in sync
Whenever you add or change anything (feature, component, prototype, file, token, rule), **check both `Architecture.md` and `DesignSystem.md` and update them accordingly** in the same change.

Any token added, renamed or removed must be updated in `DesignSystem.md` (L0/L1/L2 tables) in the same change.

## Testing
Playwright tests live in `e2e/` (`npm test`, `npm run test:ui`). They run against the production build on port 4173. Run them after style or component changes, and add a test when changing theme or token behavior.
