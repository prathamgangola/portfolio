import { useState } from 'react'
import { Lock, LockOpen } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Field, LabSection, Status } from '../shared/ui'
import { ROLES, SEED_DASHBOARDS, USERS } from './data'
import { accessFor } from './logic'

/** Role- and user/agent-based dashboard access - switch identity and edit the rules live. */
export default function AccessControl() {
  const [dashboards, setDashboards] = useState(SEED_DASHBOARDS)
  const [userId, setUserId] = useState(USERS[2].id)
  const user = USERS.find((u) => u.id === userId)

  const toggle = (dashId, key, value) =>
    setDashboards((ds) =>
      ds.map((d) =>
        d.id !== dashId ? d : { ...d, [key]: d[key].includes(value) ? d[key].filter((v) => v !== value) : [...d[key], value] },
      ),
    )

  return (
    <div className="grid gap-8">
      <LabSection title="Viewing as" hint="A user sees a dashboard only if they own it, are assigned to it, or their role is permitted.">
        <div className="max-w-xs">
          <Field label="Identity" htmlFor="viewing-as">
            <Select value={userId} onValueChange={setUserId}>
              <SelectTrigger id="viewing-as" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {USERS.map((u) => <SelectItem key={u.id} value={u.id}>{u.name} · {u.kind}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
        </div>
      </LabSection>

      <LabSection title={`What ${user.name} can open`}>
        <ul className="grid gap-4 sm:grid-cols-3" data-testid="dashboards">
          {dashboards.map((d) => {
            const a = accessFor(user, d)
            return (
              <li key={d.id} className="flex min-h-24 flex-col justify-between gap-3 border p-4" data-allowed={a.allowed}>
                <div className="flex items-start justify-between gap-3">
                  <span className={a.allowed ? 'font-medium' : 'text-muted-foreground line-through'}>{d.name}</span>
                  {a.allowed ? <LockOpen className="size-4" aria-hidden="true" /> : <Lock className="size-4 text-muted-foreground" aria-hidden="true" />}
                </div>
                <Status tone={a.allowed ? 'ok' : 'bad'}>{a.allowed ? 'Open' : 'Locked'} · {a.reason}</Status>
              </li>
            )
          })}
        </ul>
      </LabSection>

      <LabSection title="Rules" hint="Change who may open each dashboard and watch the view above update.">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="mono text-left text-muted-foreground">
                <th className="py-2 pr-4 font-normal">Dashboard</th>
                <th className="py-2 pr-4 font-normal">Owner</th>
                <th className="py-2 pr-4 font-normal">Assigned</th>
                <th className="py-2 font-normal">Permitted roles</th>
              </tr>
            </thead>
            <tbody>
              {dashboards.map((d) => (
                <tr key={d.id} className="border-t align-top">
                  <td className="py-3 pr-4 font-medium">{d.name}</td>
                  <td className="py-3 pr-4">{USERS.find((u) => u.id === d.owner).name}</td>
                  <td className="py-3 pr-4">
                    <div className="grid gap-2">
                      {USERS.filter((u) => u.id !== d.owner).map((u) => (
                        <label key={u.id} className="flex items-center gap-2">
                          <Checkbox checked={d.assignedTo.includes(u.id)} onCheckedChange={() => toggle(d.id, 'assignedTo', u.id)} aria-label={`Assign ${d.name} to ${u.name}`} />
                          {u.name}
                        </label>
                      ))}
                    </div>
                  </td>
                  <td className="py-3">
                    <div className="grid gap-2">
                      {ROLES.map((r) => (
                        <label key={r} className="flex items-center gap-2 capitalize">
                          <Checkbox checked={d.permittedRoles.includes(r)} onCheckedChange={() => toggle(d.id, 'permittedRoles', r)} aria-label={`Permit ${r} on ${d.name}`} />
                          {r}
                        </label>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </LabSection>
    </div>
  )
}
