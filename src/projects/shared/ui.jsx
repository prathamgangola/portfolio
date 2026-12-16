import { cn } from '@/lib/utils'

/** Hairline-topped block with a mono uppercase label — the lab's basic grouping. */
export function LabSection({ title, hint, aside, className, children }) {
  return (
    <section className={cn('border-t pt-4', className)}>
      <header className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="mono">{title}</h3>
        {aside}
      </header>
      {hint && <p className="mb-4 max-w-prose text-sm text-muted-foreground">{hint}</p>}
      {children}
    </section>
  )
}

/** Label + control stacked, with an optional live value on the right. */
export function Field({ label, value, htmlFor, children, className }) {
  return (
    <div className={cn('grid gap-2', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={htmlFor} className="mono text-muted-foreground">{label}</label>
        {value !== undefined && <span className="mono tabular-nums">{value}</span>}
      </div>
      {children}
    </div>
  )
}

/** Dot + text status. Colour is carried by the dot only, so text stays readable on both themes. */
export function Status({ tone = 'neutral', children, className }) {
  const dot = { ok: 'bg-success', bad: 'bg-destructive', neutral: 'bg-muted-foreground' }[tone]
  return (
    <span className={cn('inline-flex items-center gap-2 text-sm', className)}>
      <span className={cn('size-2 shrink-0 rounded-full', dot)} aria-hidden="true" />
      {children}
    </span>
  )
}

/** Horizontal bar. Uses transform only so it can animate cheaply. */
export function Meter({ value, max = 100, label, className }) {
  const pct = Math.max(0, Math.min(1, value / max))
  return (
    <div
      className={cn('h-1.5 w-full bg-muted', className)}
      role="meter"
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <div
        className="h-full origin-left bg-foreground transition-transform duration-500"
        style={{ transform: `scaleX(${pct})` }}
      />
    </div>
  )
}

/** Notice that every prototype carries: these are illustrative, not the shipped systems. */
export function SampleNotice({ children }) {
  return (
    <p className="mono border-l-2 border-highlight pl-3 text-muted-foreground">
      {children ?? 'Illustrative prototype · sample data · not the production system'}
    </p>
  )
}
