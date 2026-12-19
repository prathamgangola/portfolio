import { useState } from 'react'
import { KeyRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Field, LabSection, Status } from '../shared/ui'
import { SEED_LICENSES } from './data'
import { uniqueKey, validateLicense } from './logic'

/** Issue client-specific keys and watch validation react to expiry, status and user limits. */
export default function LicenseManager() {
  const [licenses, setLicenses] = useState(SEED_LICENSES)
  const [today, setToday] = useState(0)
  const [client, setClient] = useState('')
  const [duration, setDuration] = useState(90)
  const [maxUsers, setMaxUsers] = useState(10)

  const patch = (id, change) =>
    setLicenses((ls) => ls.map((l) => (l.id === id ? { ...l, ...change } : l)))

  const issue = (e) => {
    e.preventDefault()
    const name = client.trim() || `Sample Client ${String.fromCharCode(65 + licenses.length)}`
    setLicenses((ls) => [
      ...ls,
      {
        id: Math.max(0, ...ls.map((l) => l.id)) + 1,
        client: name,
        key: uniqueKey(ls.map((l) => l.key)),
        durationDays: duration,
        maxUsers,
        users: 0,
        active: true,
        issuedDay: today,
      },
    ])
    setClient('')
  }

  return (
    <div className="grid gap-8">
      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <LabSection title="Issue a license" hint="Each key is generated from the browser’s secure random source and checked for uniqueness before it is issued.">
          <form onSubmit={issue} className="grid gap-5">
            <Field label="Client" htmlFor="lic-client">
              <Input id="lic-client" value={client} onChange={(e) => setClient(e.target.value)} placeholder="Sample Client C" />
            </Field>
            <Field label="Duration" value={`${duration} days`}>
              <Slider aria-label="Duration in days" min={7} max={365} step={1} value={[duration]} onValueChange={([v]) => setDuration(v)} />
            </Field>
            <Field label="Max users" value={maxUsers}>
              <Slider aria-label="Maximum users" min={1} max={50} step={1} value={[maxUsers]} onValueChange={([v]) => setMaxUsers(v)} />
            </Field>
            <div className="lab-actions flex"><Button type="submit"><KeyRound /> Generate key</Button></div>
          </form>
        </LabSection>

        <LabSection
          title="Simulated clock"
          hint="Move time forward to watch licenses expire. Validation re-runs on every change."
          aside={<span className="mono">Day {today}</span>}
        >
          <Slider aria-label="Simulated day" min={0} max={730} step={1} value={[today]} onValueChange={([v]) => setToday(v)} />
        </LabSection>
      </div>

      <LabSection title="Issued licenses" aside={<span className="mono text-muted-foreground">{licenses.length} total</span>}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client</TableHead>
              <TableHead>Key</TableHead>
              <TableHead>Active</TableHead>
              <TableHead>Users</TableHead>
              <TableHead>Validation</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {licenses.map((l) => {
              const result = validateLicense(l, today)
              return (
                <TableRow key={l.id} data-testid="license-row">
                  <TableCell className="font-medium">{l.client}</TableCell>
                  <TableCell className="font-mono text-xs">{l.key}</TableCell>
                  <TableCell>
                    <Switch checked={l.active} onCheckedChange={(v) => patch(l.id, { active: v })} aria-label={`Active - ${l.client}`} />
                  </TableCell>
                  <TableCell>
                    <div className="flex shrink-0 items-center gap-2">
                      <Button size="icon-xs" variant="outline" aria-label={`Remove a user from ${l.client}`} onClick={() => patch(l.id, { users: Math.max(0, l.users - 1) })}>−</Button>
                      <span className="mono min-w-12 shrink-0 whitespace-nowrap px-1 text-center tabular-nums">{l.users}/{l.maxUsers}</span>
                      <Button size="icon-xs" variant="outline" aria-label={`Add a user to ${l.client}`} onClick={() => patch(l.id, { users: l.users + 1 })}>+</Button>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Status tone={result.valid ? 'ok' : 'bad'}>
                      <span data-testid="license-verdict">{result.valid ? 'Valid' : 'Rejected'}</span>
                    </Status>
                    {!result.valid && (
                      <ul className="mt-1 text-xs text-muted-foreground">
                        {result.checks.filter((c) => !c.ok).map((c) => <li key={c.id}>{c.label}</li>)}
                      </ul>
                    )}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </LabSection>
    </div>
  )
}
