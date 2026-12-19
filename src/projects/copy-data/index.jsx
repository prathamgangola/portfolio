import { useReducer } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Field, LabSection, SampleNotice, Status } from '../shared/ui'
import { SOURCE_APPLICATIONS } from './data'
import { FORM_FIELDS, INITIAL_COPY, LOOKUP_FIELDS, copyReducer, documentChecklist } from './logic'

const STATUS_TEXT = {
  idle: 'Enter the earlier application’s details, then press Copy data.',
  invalid: 'Check the highlighted details. Nothing was fetched.',
  not_found: 'No related information was found for this customer. Nothing was copied.',
}

/** Prototype: Copy Data (Newgen Software). Pre-populate a new application from an earlier one. */
export default function CopyData() {
  const [state, dispatch] = useReducer((s, a) => copyReducer(s, a), INITIAL_COPY)
  const { status, query, errors, source, notice, searchedLoanNo, form, copied, documents } = state
  const checklist = documentChecklist(documents)
  const carried = checklist.filter((d) => d.carried).length

  const statusText =
    status === 'matched'
      ? `Copied ${copied.length} fields and ${carried} of ${checklist.length} documents from ${source.loanNo} (${source.unit}).`
      : STATUS_TEXT[status]
  const tone = status === 'matched' ? 'ok' : status === 'idle' ? 'neutral' : 'bad'

  return (
    <div className="grid gap-6">
      <SampleNotice>Illustrative prototype · sample customers and records · not a bank’s system</SampleNotice>

      <Dialog open={notice} onOpenChange={(open) => !open && dispatch({ type: 'dismiss' })}>
        <DialogContent className="lab max-w-md">
          <DialogTitle>No related information found</DialogTitle>
          <DialogDescription>
            No related information was found for this customer with loan number {searchedLoanNo}. Check the details and try again.
          </DialogDescription>
          <div className="lab-actions flex justify-end">
            <Button onClick={() => dispatch({ type: 'dismiss' })}>OK</Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-8">
          <LabSection title="Collections · find the earlier application" hint="All six details must match one earlier application. Change any one and nothing is found.">
            <form
              className="grid gap-5"
              onSubmit={(e) => { e.preventDefault(); dispatch({ type: 'copy' }) }}
              noValidate
            >
              <div className="grid gap-5 sm:grid-cols-2">
                {LOOKUP_FIELDS.map((f) => (
                  <Field key={f.key} label={f.label} htmlFor={`cd-${f.key}`}>
                    <Input
                      id={`cd-${f.key}`}
                      value={query[f.key]}
                      placeholder={f.placeholder}
                      autoComplete="off"
                      aria-invalid={errors[f.key] ? true : undefined}
                      aria-describedby={errors[f.key] ? `cd-${f.key}-error` : undefined}
                      onChange={(e) => dispatch({ type: 'query', key: f.key, value: e.target.value })}
                    />
                    {errors[f.key] && <p id={`cd-${f.key}-error`} className="text-xs text-destructive">{errors[f.key]}</p>}
                  </Field>
                ))}
              </div>
              <div className="lab-actions flex flex-wrap gap-2">
                <Button type="submit">Copy data</Button>
                <Button type="button" variant="outline" onClick={() => dispatch({ type: 'reset' })}>Reset</Button>
              </div>
              <p role="status" aria-live="polite" data-testid="copy-status"><Status tone={tone}>{statusText}</Status></p>
            </form>
          </LabSection>

          <LabSection title="Collections · new application" hint="Copied values are tagged. Edit any of them, and the tag goes. Collection case notes are never copied.">
            <div className="grid gap-5 sm:grid-cols-2">
              {FORM_FIELDS.map((f) => (
                <Field key={f.key} label={f.label} htmlFor={`app-${f.key}`} className={f.key === 'caseNotes' || f.key === 'address' ? 'sm:col-span-2' : undefined}>
                  <div className="flex items-center gap-2">
                    <Input
                      id={`app-${f.key}`}
                      value={form[f.key]}
                      onChange={(e) => dispatch({ type: 'field', key: f.key, value: e.target.value })}
                    />
                    {copied.includes(f.key) && <Badge variant="secondary" data-testid={`copied-${f.key}`}>copied</Badge>}
                  </div>
                </Field>
              ))}
            </div>
          </LabSection>

          <LabSection title="Documents" hint="Documents filed with the earlier application are carried over. Anything missing is still to collect.">
            <ul className="grid gap-2" data-testid="documents">
              {checklist.map((d) => (
                <li key={d.name} className="flex items-center justify-between border-b py-2 text-sm" data-testid="doc-row" data-carried={status === 'matched' && d.carried}>
                  <span>{d.name}</span>
                  {status !== 'matched'
                    ? <span className="mono text-muted-foreground">not fetched</span>
                    : <Status tone={d.carried ? 'ok' : 'bad'}>{d.carried ? `carried over from ${source.applicationNo}` : 'still to collect'}</Status>}
                </li>
              ))}
            </ul>
          </LabSection>
        </div>

        <div className="grid content-start gap-8">
          <LabSection title="Retail Loans · sample records" hint="The earlier applications held by the other unit. Use one to fill the lookup.">
            <ul className="grid gap-3">
              {SOURCE_APPLICATIONS.map((r) => (
                <li key={r.loanNo} className="grid gap-2 border p-3 text-sm" data-testid="source-record">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="mono">{r.loanNo} · {r.applicationNo}</span>
                    <Button size="xs" variant="outline" onClick={() => dispatch({ type: 'useRecord', record: r })} aria-label={`Use ${r.loanNo} for the lookup`}>Use for lookup</Button>
                  </div>
                  <p className="text-muted-foreground">{r.data.firstName} {r.data.lastName}, {r.data.age} · {r.uniqueId}</p>
                  <p className="text-muted-foreground">{r.documents.length} of 3 documents on file</p>
                </li>
              ))}
            </ul>
          </LabSection>

          <LabSection title="What runs" hint="Illustrative. Pressing Copy data calls one stored procedure with these parameters, bound and never joined into a query string.">
            <pre className="mono overflow-x-auto border p-3 text-xs leading-relaxed" style={{ textTransform: 'none' }} data-testid="procedure">
{`EXEC sp_copy_application
  @loan_no        = '${query.loanNo}',
  @application_no = '${query.applicationNo}',
  @first_name     = '${query.firstName}',
  @last_name      = '${query.lastName}',
  @age            = ${query.age || 'NULL'},
  @unique_id      = '${query.uniqueId}'

-- reads: customers, applications, documents`}
            </pre>
          </LabSection>
        </div>
      </div>
    </div>
  )
}
