import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Field, LabSection, Meter, SampleNotice } from '../shared/ui'
import { EDUCATION, GRADES, LOAN_TYPES, SEED_APPLICANTS, scoreApplicant } from './logic'

function SortHead({ k, sort, onSort, children }) {
  return (
    <TableHead aria-sort={sort.key === k ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
      <button className="mono inline-flex items-center gap-1" onClick={() => onSort(k)}>
        {children}{sort.key === k && (sort.dir === 'asc' ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />)}
      </button>
    </TableHead>
  )
}

const FACTORS = [['age', 'Age'], ['education', 'Education'], ['income', 'Income']]

/** Prototype: Credit Scoring Module (Newgen Software). */
export default function CreditScoring() {
  const [loanType, setLoanType] = useState('personal')
  const [weightSets, setWeightSets] = useState(() =>
    Object.fromEntries(Object.entries(LOAN_TYPES).map(([k, v]) => [k, v.weights])),
  )
  const [applicant, setApplicant] = useState({ name: '', age: 32, education: 'graduate', income: 8 })
  const [batch, setBatch] = useState(SEED_APPLICANTS)
  const [sort, setSort] = useState({ key: 'score', dir: 'desc' })

  const weights = weightSets[loanType]
  const result = scoreApplicant(applicant, weights)

  const rows = useMemo(() => {
    const scored = batch.map((b) => ({ ...b, ...scoreApplicant(b, weightSets[b.loanType]) }))
    const dir = sort.dir === 'asc' ? 1 : -1
    return scored.sort((a, b) => (a[sort.key] > b[sort.key] ? dir : a[sort.key] < b[sort.key] ? -dir : 0))
  }, [batch, weightSets, sort])

  const sortBy = (key) => setSort((s) => ({ key, dir: s.key === key && s.dir === 'desc' ? 'asc' : 'desc' }))

  const addToBatch = () =>
    setBatch((b) => [...b, { ...applicant, id: Math.max(0, ...b.map((x) => x.id)) + 1, name: applicant.name.trim() || `Applicant ${b.length + 1}`, loanType }])
  const load = (row) => { setLoanType(row.loanType); setApplicant({ name: row.name, age: row.age, education: row.education, income: row.income }) }

  return (
    <div className="grid gap-6">
      <SampleNotice>Illustrative prototype · factor weights and grade bands are adjustable samples, not a lender’s policy</SampleNotice>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="grid content-start gap-8">
          <LabSection title="Applicant">
            <div className="grid gap-5">
              <Field label="Loan type">
                <Select value={loanType} onValueChange={setLoanType}>
                  <SelectTrigger className="w-full" aria-label="Loan type"><SelectValue /></SelectTrigger>
                  <SelectContent>{Object.entries(LOAN_TYPES).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Name (optional)" htmlFor="cs-name">
                <Input id="cs-name" value={applicant.name} onChange={(e) => setApplicant((a) => ({ ...a, name: e.target.value }))} placeholder="Applicant" />
              </Field>
              <Field label="Age" value={applicant.age}>
                <Slider aria-label="Age" min={18} max={70} step={1} value={[applicant.age]} onValueChange={([v]) => setApplicant((a) => ({ ...a, age: v }))} />
              </Field>
              <Field label="Education">
                <Select value={applicant.education} onValueChange={(v) => setApplicant((a) => ({ ...a, education: v }))}>
                  <SelectTrigger className="w-full" aria-label="Education"><SelectValue /></SelectTrigger>
                  <SelectContent>{EDUCATION.map((e) => <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Annual income" value={`₹${applicant.income} lakh`}>
                <Slider aria-label="Annual income in lakh" min={0} max={30} step={1} value={[applicant.income]} onValueChange={([v]) => setApplicant((a) => ({ ...a, income: v }))} />
              </Field>
              <div className="lab-actions flex"><Button variant="outline" onClick={addToBatch}>Add to batch</Button></div>
            </div>
          </LabSection>

          <LabSection title={`Weights — ${LOAN_TYPES[loanType].label}`} hint="Each loan type weighs the same factors differently. Edit them and every graded row below updates.">
            <div className="grid gap-4">
              {FACTORS.map(([k, label]) => (
                <Field key={k} label={label} value={weights[k]}>
                  <Slider aria-label={`${label} weight`} min={0} max={100} step={5} value={[weights[k]]}
                    onValueChange={([v]) => setWeightSets((w) => ({ ...w, [loanType]: { ...w[loanType], [k]: v } }))} />
                </Field>
              ))}
            </div>
          </LabSection>
        </div>

        <div className="grid content-start gap-8">
          <LabSection title="Risk grade">
            <div className="flex items-end gap-6">
              <p className="serif-italic text-9xl leading-[0.8]" data-testid="grade">{result.grade}</p>
              <div className="pb-1">
                <p className="text-lg">{result.label}</p>
                <p className="mono tabular-nums text-muted-foreground" data-testid="risk-score">score {result.score.toFixed(1)} / 100</p>
              </div>
            </div>
            <div className="mt-6 grid gap-4">
              {FACTORS.map(([k, label]) => (
                <div key={k} className="grid gap-1.5">
                  <div className="flex justify-between text-sm">
                    <span>{label}</span>
                    <span className="mono tabular-nums text-muted-foreground">+{result.contributions[k].toFixed(1)}</span>
                  </div>
                  <Meter value={result.contributions[k]} max={100} label={`${label} contribution`} />
                </div>
              ))}
            </div>
            <ul className="mono mt-5 flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
              {GRADES.map((g) => <li key={g.grade}>{g.grade} ≥ {g.min}</li>)}
            </ul>
          </LabSection>
        </div>
      </div>

      <LabSection title="Batch grading" hint="The same engine grading a queue of applications — sort, then click a row to load it into the form." aside={<span className="mono text-muted-foreground">{batch.length} applicants</span>}>
        <Table>
          <TableHeader>
            <TableRow>
              <SortHead k="name" sort={sort} onSort={sortBy}>Applicant</SortHead>
              <TableHead>Loan</TableHead>
              <SortHead k="score" sort={sort} onSort={sortBy}>Score</SortHead>
              <TableHead>Grade</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id} data-testid="batch-row" className="cursor-pointer" tabIndex={0}
                onClick={() => load(r)} onKeyDown={(e) => e.key === 'Enter' && load(r)}>
                <TableCell className="font-medium">{r.name}</TableCell>
                <TableCell>{LOAN_TYPES[r.loanType].label}</TableCell>
                <TableCell className="mono tabular-nums">{r.score.toFixed(1)}</TableCell>
                <TableCell className="mono">{r.grade}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </LabSection>
    </div>
  )
}
