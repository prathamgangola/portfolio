import { useState } from 'react'
import { Check } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { LabSection, SampleNotice, Status } from '../shared/ui'
import { COUNTRIES, DOC_TYPES, EMPTY_FORM, SAMPLE_FORM, buildInsert, validateBackOffice, validateDetails, validateIdentity } from './logic'

const STEPS = ['Details', 'Identity', 'Review']

function FieldError({ id, children }) {
  return children ? <p id={id} role="alert" className="text-sm text-destructive">{children}</p> : null
}

function Labelled({ id, label, error, children }) {
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="mono text-muted-foreground">{label}</label>
      {children}
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  )
}

/** Prototype: Global Customer Onboarding Portal (Newgen Software). */
export default function OnboardingPortal() {
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [step, setStep] = useState(0)
  const [queue, setQueue] = useState([])
  const [log, setLog] = useState([])
  const [rejection, setRejection] = useState([])
  const [tab, setTab] = useState('portal')

  const set = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }
  const text = (key) => (e) => set(key)(e.target.value)
  const invalid = (key) => (errors[key] ? { 'aria-invalid': true, 'aria-describedby': `${key}-error` } : {})

  const next = () => {
    const e = step === 0 ? validateDetails(form) : validateIdentity(form)
    setErrors(e)
    if (Object.keys(e).length === 0) setStep((s) => s + 1)
  }

  const submit = () => {
    const problems = validateBackOffice(form, queue)
    setRejection(problems)
    if (problems.length) return
    const { record, sql, params } = buildInsert(form)
    const id = queue.length + 1
    setQueue((q) => [...q, { id, ...record, status: 'Pending' }])
    setLog((l) => [...l, { id, sql, params }])
    setForm(EMPTY_FORM)
    setStep(0)
    setTab('office')
  }

  const decide = (id, status) => setQueue((q) => q.map((r) => (r.id === id ? { ...r, status } : r)))
  const pending = queue.filter((r) => r.status === 'Pending').length

  return (
    <div className="grid gap-6">
      <SampleNotice />
      <Tabs value={tab} onValueChange={setTab} className="gap-6">
        <TabsList className="h-auto w-full flex-wrap justify-start">
          <TabsTrigger value="portal">Portal widget</TabsTrigger>
          <TabsTrigger value="office">Back office {pending > 0 && <Badge variant="secondary" data-testid="pending-count">{pending}</Badge>}</TabsTrigger>
          <TabsTrigger value="pipeline">SQL pipeline</TabsTrigger>
        </TabsList>

        <TabsContent value="portal">
          <div className="mx-auto grid max-w-xl gap-6">
            <ol className="flex items-center gap-3" aria-label="Progress">
              {STEPS.map((s, i) => (
                <li key={s} className={`mono flex items-center gap-2 ${i === step ? 'text-foreground' : 'text-muted-foreground'}`} aria-current={i === step ? 'step' : undefined}>
                  {i < step ? <Check className="size-3" /> : <span>{i + 1}</span>} {s}
                  {i < STEPS.length - 1 && <span className="ml-1 h-px w-6 bg-border" aria-hidden="true" />}
                </li>
              ))}
            </ol>

            {step === 0 && (
              <div className="grid gap-5">
                <Labelled id="fullName" label="Full name" error={errors.fullName}>
                  <Input id="fullName" value={form.fullName} onChange={text('fullName')} autoComplete="off" {...invalid('fullName')} />
                </Labelled>
                <Labelled id="email" label="Email" error={errors.email}>
                  <Input id="email" type="email" value={form.email} onChange={text('email')} autoComplete="off" {...invalid('email')} />
                </Labelled>
                <Labelled id="country" label="Country" error={errors.country}>
                  <Select value={form.country} onValueChange={set('country')}>
                    <SelectTrigger id="country" className="w-full" {...invalid('country')}><SelectValue placeholder="Select a country" /></SelectTrigger>
                    <SelectContent>{COUNTRIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                </Labelled>
                <Labelled id="phone" label="Phone" error={errors.phone}>
                  <Input id="phone" type="tel" value={form.phone} onChange={text('phone')} autoComplete="off" {...invalid('phone')} />
                </Labelled>
              </div>
            )}

            {step === 1 && (
              <div className="grid gap-5">
                <Labelled id="docType" label="Document type" error={errors.docType}>
                  <Select value={form.docType} onValueChange={set('docType')}>
                    <SelectTrigger id="docType" className="w-full" {...invalid('docType')}><SelectValue placeholder="Select a document" /></SelectTrigger>
                    <SelectContent>{Object.entries(DOC_TYPES).map(([k, d]) => <SelectItem key={k} value={k}>{d.label}</SelectItem>)}</SelectContent>
                  </Select>
                </Labelled>
                <Labelled id="docNumber" label="Document number" error={errors.docNumber}>
                  <Input id="docNumber" value={form.docNumber} onChange={text('docNumber')} autoComplete="off" {...invalid('docNumber')} />
                  {form.docType && !errors.docNumber && <p className="text-xs text-muted-foreground">{DOC_TYPES[form.docType].hint}</p>}
                </Labelled>
                <div className="grid gap-2">
                  <label className="flex items-start gap-3 text-sm">
                    <Checkbox checked={form.consent} onCheckedChange={(v) => set('consent')(v === true)} aria-label="Consent" className="mt-0.5" />
                    I agree to my details being stored and shared with the bank’s onboarding team.
                  </label>
                  <FieldError id="consent-error">{errors.consent}</FieldError>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="grid gap-4">
                <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                  {[['Name', form.fullName], ['Email', form.email], ['Country', form.country], ['Phone', form.phone], ['Document', `${DOC_TYPES[form.docType]?.label} · ${form.docNumber}`]].map(([k, v]) => (
                    <div key={k} className="contents"><dt className="mono text-muted-foreground">{k}</dt><dd>{v}</dd></div>
                  ))}
                </dl>
                {rejection.length > 0 && (
                  <ul role="alert" className="grid gap-1 border border-destructive p-3 text-sm" data-testid="rejection">
                    <li className="mono">Rejected by back-office validation</li>
                    {rejection.map((r) => <li key={r}>{r}</li>)}
                  </ul>
                )}
              </div>
            )}

            <div className="lab-actions flex flex-wrap items-center gap-2">
              {step > 0 && <Button variant="outline" onClick={() => { setRejection([]); setStep((s) => s - 1) }}>Back</Button>}
              {step < 2 ? <Button onClick={next}>Continue</Button> : <Button onClick={submit}>Submit to back office</Button>}
              <Button variant="ghost" className="sm:ml-auto" onClick={() => { setForm(SAMPLE_FORM); setErrors({}) }}>Fill sample data</Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="office">
          <LabSection title="Onboarding queue" hint="What staff receive after the portal hands off. Approve or return a request.">
            {queue.length === 0 ? (
              <p className="border border-dashed p-8 text-center text-sm text-muted-foreground">Nothing here yet - submit a request from the portal.</p>
            ) : (
              <Table>
                <TableHeader><TableRow><TableHead>#</TableHead><TableHead>Customer</TableHead><TableHead>Document</TableHead><TableHead>Status</TableHead><TableHead /></TableRow></TableHeader>
                <TableBody>
                  {queue.map((r) => (
                    <TableRow key={r.id} data-testid="queue-row">
                      <TableCell className="mono">{r.id}</TableCell>
                      <TableCell><div className="font-medium">{r.fullName}</div><div className="text-xs text-muted-foreground">{r.email} · {r.country}</div></TableCell>
                      <TableCell className="font-mono text-xs">{r.docType} · {r.docNumber}</TableCell>
                      <TableCell><Status tone={r.status === 'Approved' ? 'ok' : r.status === 'Returned' ? 'bad' : 'neutral'}>{r.status}</Status></TableCell>
                      <TableCell>
                        {r.status === 'Pending' && (
                          <div className="lab-actions flex gap-2">
                            <Button size="xs" onClick={() => decide(r.id, 'Approved')}>Approve</Button>
                            <Button size="xs" variant="outline" onClick={() => decide(r.id, 'Returned')}>Return</Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </LabSection>
        </TabsContent>

        <TabsContent value="pipeline">
          <LabSection title="Generated statements" hint="Portal input is normalised, then written with a parameterised statement - values are bound separately, never concatenated into the SQL.">
            {log.length === 0 ? (
              <p className="border border-dashed p-8 text-center text-sm text-muted-foreground">No statements yet.</p>
            ) : (
              <ol className="grid gap-6">
                {log.map((l) => (
                  <li key={l.id} className="grid gap-2" data-testid="sql-entry">
                    <span className="mono text-muted-foreground">Request #{l.id}</span>
                    <pre className="overflow-x-auto border p-3 font-mono text-xs">{l.sql}</pre>
                    <pre className="overflow-x-auto border p-3 font-mono text-xs text-muted-foreground">{JSON.stringify(l.params, null, 2)}</pre>
                  </li>
                ))}
              </ol>
            )}
          </LabSection>
        </TabsContent>
      </Tabs>
    </div>
  )
}
