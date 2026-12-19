// Pure logic for the COE 2.0 prototype: a dynamic loan-scoring engine that
// re-weights on the bureau score (and reallocates when it is zero), plus
// STLA — Straight Through Loan Application — classification.
// Weights, scales and thresholds are adjustable samples, not the bank's rules.

export const DEFAULT_WEIGHTS = { bureau: 50, banking: 30, affordability: 20 }
export const DEFAULT_RULES = { minScore: 65, amountCeiling: 500000 }

const clamp = (n, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, n))

/** Bureau 300–900 → 0–100. A score of 0 means “no bureau data” and yields null. */
export function bureauScore(bureau) {
  if (!bureau || bureau <= 0) return null
  return clamp(((bureau - 300) / 600) * 100)
}

/** New banking-history fields: balance cushion, bounced payments and account age. */
export function bankingScore({ avgBalance, monthlyIncome, bounces, vintageMonths }) {
  const cushion = monthlyIncome > 0 ? clamp((avgBalance / monthlyIncome) * 50) : 0 // 2× income = full marks
  const bounceScore = clamp(100 - bounces * 25)
  const vintage = clamp((vintageMonths / 60) * 100) // 5 years = full marks
  return cushion * 0.5 + bounceScore * 0.3 + vintage * 0.2
}

/** EMI burden against income: 0% → 100, 50%+ → 0. Simple interest-free EMI for illustration. */
export function affordabilityScore({ amount, tenureMonths, monthlyIncome }) {
  if (monthlyIncome <= 0) return 0
  const emiRatio = amount / tenureMonths / monthlyIncome
  return clamp(100 - emiRatio * 200)
}

/**
 * Re-weight: if the bureau score is missing (zero), its weight is reallocated
 * to the remaining components in proportion to their own weights.
 */
export function effectiveWeights(weights, hasBureau) {
  const active = hasBureau ? ['bureau', 'banking', 'affordability'] : ['banking', 'affordability']
  const total = active.reduce((sum, k) => sum + weights[k], 0)
  return {
    bureau: hasBureau && total > 0 ? weights.bureau / total : 0,
    banking: total > 0 ? weights.banking / total : 0,
    affordability: total > 0 ? weights.affordability / total : 0,
  }
}

export function scoreApplication(app, weights = DEFAULT_WEIGHTS) {
  const bureau = bureauScore(app.bureau)
  const parts = {
    bureau: bureau ?? 0,
    banking: bankingScore(app),
    affordability: affordabilityScore(app),
  }
  const eff = effectiveWeights(weights, bureau !== null)
  const score = parts.bureau * eff.bureau + parts.banking * eff.banking + parts.affordability * eff.affordability
  return { parts, eff, score, reallocated: bureau === null }
}

/** STLA = every rule passes. Each rule is returned so the UI can show what blocked it. */
export function classify(app, score, rules = DEFAULT_RULES) {
  const checks = [
    { id: 'score', label: `Credit score ≥ ${rules.minScore}`, ok: score >= rules.minScore },
    { id: 'amount', label: `Amount ≤ ${rules.amountCeiling.toLocaleString('en-IN')}`, ok: app.amount <= rules.amountCeiling },
    { id: 'adverse', label: 'No adverse checks', ok: !app.adverse },
    { id: 'deviations', label: 'No deviations', ok: app.deviations === 0 },
  ]
  return { stla: checks.every((c) => c.ok), checks }
}

export const STAGES = ['Initiation', 'Submission', 'Decision']

/** Template auto-dispatched at each stage. The decision template depends on STLA. */
export function templateFor(stage, stla) {
  if (stage === 0) return 'Application received — acknowledgement sent to the applicant'
  if (stage === 1) return 'Submission confirmed — document checklist sent to the applicant'
  return stla
    ? 'Straight-through — pre-approved offer issued without manual review'
    : 'Referred — case routed to a credit officer with the failed rules attached'
}

/**
 * Stage-template run as an explicit state machine.
 *   idle --ADVANCE--> running --ADVANCE--> ... --ADVANCE--> complete
 *   any state --RESET--> idle
 * The dispatch log is the single source of truth: the current stage is log.length - 1.
 */
export const IDLE_RUN = { status: 'idle', log: [] }

export function runReducer(state, action) {
  switch (action.type) {
    case 'ADVANCE': {
      if (state.status === 'complete') return state
      const log = [...state.log, { stage: STAGES[state.log.length], text: action.text }]
      return { status: log.length === STAGES.length ? 'complete' : 'running', log }
    }
    case 'RESET':
      return IDLE_RUN
    default:
      return state
  }
}
