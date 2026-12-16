import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Field, LabSection, Meter, SampleNotice, Status } from '../shared/ui'
import { DEFAULT_RULES, DEFAULT_WEIGHTS, STAGES, classify, scoreApplication, templateFor } from './logic'

const inr = (n) => n.toLocaleString('en-IN')
const num = (v) => (v === '' ? 0 : Number(v))

const START = {
  bureau: 742,
  amount: 300000,
  tenureMonths: 36,
  monthlyIncome: 80000,
  avgBalance: 120000,
  bounces: 0,
  vintageMonths: 48,
  adverse: false,
  deviations: 0,
}

/** Prototype: COE 2.0 — dynamic loan scoring and STLA classification (Newgen Software). */
export default function CoeLoanScoring() {
  const [app, setApp] = useState(START)
  const [weights, setWeights] = useState(DEFAULT_WEIGHTS)
  const [rules, setRules] = useState(DEFAULT_RULES)
  const [stage, setStage] = useState(-1)
  const [dispatched, setDispatched] = useState([])

  const set = (key) => (value) => setApp((a) => ({ ...a, [key]: value }))
  const { parts, eff, score, reallocated } = scoreApplication(app, weights)
  const { stla, checks } = classify(app, score, rules)

  const advance = () => {
    const next = stage + 1
    if (next >= STAGES.length) return
    setStage(next)
    setDispatched((d) => [...d, { stage: STAGES[next], text: templateFor(next, stla) }])
  }
  const reset = () => { setStage(-1); setDispatched([]) }

  return (
    <div className="grid gap-6">
      <SampleNotice>Illustrative prototype · weights and thresholds are adjustable samples, not a bank’s policy</SampleNotice>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-8">
          <LabSection title="Application">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Bureau score" value={app.bureau === 0 ? 'none' : app.bureau} className="sm:col-span-2">
                <Slider aria-label="Bureau score" min={0} max={900} step={1} value={[app.bureau]} onValueChange={([v]) => set('bureau')(v)} />
                <p className="text-xs text-muted-foreground">Drag to 0 to simulate no bureau record — its weight is reallocated.</p>
              </Field>
              <Field label="Loan amount (₹)" htmlFor="coe-amount">
                <Input id="coe-amount" type="number" min={0} step={10000} value={app.amount} onChange={(e) => set('amount')(num(e.target.value))} />
              </Field>
              <Field label="Tenure">
                <Select value={String(app.tenureMonths)} onValueChange={(v) => set('tenureMonths')(Number(v))}>
                  <SelectTrigger className="w-full" aria-label="Tenure"><SelectValue /></SelectTrigger>
                  <SelectContent>{[12, 24, 36, 60].map((m) => <SelectItem key={m} value={String(m)}>{m} months</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Monthly income (₹)" htmlFor="coe-income">
                <Input id="coe-income" type="number" min={0} step={5000} value={app.monthlyIncome} onChange={(e) => set('monthlyIncome')(num(e.target.value))} />
              </Field>
            </div>
          </LabSection>

          <LabSection title="Banking history" hint="Fields feeding the enhanced credit-scoring model.">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Avg. monthly balance (₹)" htmlFor="coe-balance">
                <Input id="coe-balance" type="number" min={0} step={5000} value={app.avgBalance} onChange={(e) => set('avgBalance')(num(e.target.value))} />
              </Field>
              <Field label="Account age" value={`${app.vintageMonths} mo`}>
                <Slider aria-label="Account age in months" min={0} max={120} step={1} value={[app.vintageMonths]} onValueChange={([v]) => set('vintageMonths')(v)} />
              </Field>
              <Field label="Bounced payments" value={app.bounces}>
                <Slider aria-label="Bounced payments" min={0} max={4} step={1} value={[app.bounces]} onValueChange={([v]) => set('bounces')(v)} />
              </Field>
              <Field label="Deviations" value={app.deviations}>
                <Slider aria-label="Deviations" min={0} max={3} step={1} value={[app.deviations]} onValueChange={([v]) => set('deviations')(v)} />
              </Field>
              <label className="flex items-center justify-between gap-3 sm:col-span-2">
                <span className="mono text-muted-foreground">Adverse checks found</span>
                <Switch checked={app.adverse} onCheckedChange={set('adverse')} aria-label="Adverse checks found" />
              </label>
            </div>
          </LabSection>
        </div>

        <div className="grid content-start gap-8">
          <LabSection title="Credit score" aside={reallocated && <Status tone="neutral">Bureau weight reallocated</Status>}>
            <p className="serif-italic text-7xl leading-none" data-testid="score">{score.toFixed(1)}</p>
            <div className="mt-5 grid gap-4">
              {[['bureau', 'Bureau'], ['banking', 'Banking history'], ['affordability', 'Affordability']].map(([k, label]) => (
                <div key={k} className="grid gap-1.5">
                  <div className="flex justify-between text-sm">
                    <span>{label}</span>
                    <span className="mono tabular-nums text-muted-foreground" data-testid={`weight-${k}`}>
                      weight {Math.round(eff[k] * 100)}% · score {parts[k].toFixed(0)}
                    </span>
                  </div>
                  <Meter value={eff[k] * 100} label={`${label} effective weight`} />
                </div>
              ))}
            </div>
            <details className="mt-5">
              <summary className="mono cursor-pointer text-muted-foreground">Tune base weights</summary>
              <div className="mt-4 grid gap-4">
                {[['bureau', 'Bureau'], ['banking', 'Banking'], ['affordability', 'Affordability']].map(([k, label]) => (
                  <Field key={k} label={label} value={weights[k]}>
                    <Slider aria-label={`${label} weight`} min={0} max={100} step={5} value={[weights[k]]} onValueChange={([v]) => setWeights((w) => ({ ...w, [k]: v }))} />
                  </Field>
                ))}
              </div>
            </details>
          </LabSection>

          <LabSection title="STLA classification">
            <p className="serif-italic text-4xl leading-none" data-testid="stla-verdict">{stla ? 'Straight through' : 'Manual review'}</p>
            <ul className="mt-4 grid gap-2">
              {checks.map((c) => (
                <li key={c.id}><Status tone={c.ok ? 'ok' : 'bad'}>{c.label}</Status></li>
              ))}
            </ul>
            <details className="mt-5">
              <summary className="mono cursor-pointer text-muted-foreground">Tune thresholds</summary>
              <div className="mt-4 grid gap-4">
                <Field label="Minimum score" value={rules.minScore}>
                  <Slider aria-label="Minimum score" min={0} max={100} step={1} value={[rules.minScore]} onValueChange={([v]) => setRules((r) => ({ ...r, minScore: v }))} />
                </Field>
                <Field label="Amount ceiling" value={`₹${inr(rules.amountCeiling)}`}>
                  <Slider aria-label="Amount ceiling" min={50000} max={2000000} step={50000} value={[rules.amountCeiling]} onValueChange={([v]) => setRules((r) => ({ ...r, amountCeiling: v }))} />
                </Field>
              </div>
            </details>
          </LabSection>

          <LabSection title="Stage templates" hint="Templates are dispatched automatically as the application moves through key stages.">
            <ol className="mb-4 flex gap-4">
              {STAGES.map((s, i) => (
                <li key={s} className={`mono ${i <= stage ? 'text-foreground' : 'text-muted-foreground'}`}>
                  {i <= stage ? '●' : '○'} {s}
                </li>
              ))}
            </ol>
            <div className="lab-actions flex gap-2">
              <Button size="sm" onClick={advance} disabled={stage >= STAGES.length - 1}>
                {stage < 0 ? 'Start application' : 'Advance stage'}
              </Button>
              <Button size="sm" variant="outline" onClick={reset} disabled={stage < 0}>Reset</Button>
            </div>
            <ul className="mt-4 grid gap-2 text-sm" data-testid="dispatch-log">
              {dispatched.map((d) => (
                <li key={d.stage} className="border-l-2 border-highlight pl-3"><span className="mono">{d.stage}</span> — {d.text}</li>
              ))}
            </ul>
          </LabSection>
        </div>
      </div>
    </div>
  )
}
