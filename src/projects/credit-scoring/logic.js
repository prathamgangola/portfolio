// Pure logic for the Credit Scoring Module prototype: creditworthiness factors
// (age, education, income) weighted by loan type, then a risk grade.
// Weights and bands are adjustable samples - illustrative, not a lender's policy.

export const LOAN_TYPES = {
  personal: { label: 'Personal loan', weights: { age: 20, education: 25, income: 55 } },
  home: { label: 'Home loan', weights: { age: 30, education: 15, income: 55 } },
  education: { label: 'Education loan', weights: { age: 10, education: 50, income: 40 } },
}

export const EDUCATION = [
  { value: 'secondary', label: 'Secondary', score: 40 },
  { value: 'graduate', label: 'Graduate', score: 70 },
  { value: 'postgraduate', label: 'Postgraduate', score: 85 },
  { value: 'professional', label: 'Professional / doctorate', score: 100 },
]

const clamp = (n) => Math.min(100, Math.max(0, n))

/** Stability curve: peaks in mid-career, lower at the edges of the working life. */
export function ageScore(age) {
  if (age < 21) return 30
  if (age <= 35) return 30 + ((age - 21) / 14) * 55 // 30 → 85
  if (age <= 45) return 85 + ((age - 35) / 10) * 15 // 85 → 100
  if (age <= 55) return 100 - ((age - 45) / 10) * 15 // 100 → 85
  return clamp(85 - (age - 55) * 4)
}

/** Annual income, in lakh (₹100,000): 0 → 0, 20 lakh+ → 100. */
export function incomeScore(lakh) {
  return clamp((lakh / 20) * 100)
}

export function educationScore(level) {
  return EDUCATION.find((e) => e.value === level)?.score ?? 0
}

export const GRADES = [
  { grade: 'A', min: 80, label: 'Very low risk' },
  { grade: 'B', min: 65, label: 'Low risk' },
  { grade: 'C', min: 50, label: 'Moderate risk' },
  { grade: 'D', min: 35, label: 'High risk' },
  { grade: 'E', min: 0, label: 'Very high risk' },
]

export const gradeFor = (score) => GRADES.find((g) => score >= g.min)

/** Score one applicant against a weight set. Contributions sum to the total. */
export function scoreApplicant(applicant, weights) {
  const raw = {
    age: ageScore(applicant.age),
    education: educationScore(applicant.education),
    income: incomeScore(applicant.income),
  }
  const total = weights.age + weights.education + weights.income
  const contributions = Object.fromEntries(
    Object.keys(raw).map((k) => [k, total > 0 ? (raw[k] * weights[k]) / total : 0]),
  )
  const score = Object.values(contributions).reduce((a, b) => a + b, 0)
  return { raw, contributions, score, ...gradeFor(score) }
}

export const SEED_APPLICANTS = [
  { id: 1, name: 'Applicant 1', age: 29, education: 'graduate', income: 9, loanType: 'personal' },
  { id: 2, name: 'Applicant 2', age: 42, education: 'postgraduate', income: 18, loanType: 'home' },
  { id: 3, name: 'Applicant 3', age: 22, education: 'secondary', income: 3, loanType: 'personal' },
  { id: 4, name: 'Applicant 4', age: 24, education: 'graduate', income: 4, loanType: 'education' },
  { id: 5, name: 'Applicant 5', age: 58, education: 'professional', income: 14, loanType: 'home' },
]
