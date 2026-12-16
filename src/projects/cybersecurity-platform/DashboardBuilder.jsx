import { useState } from 'react'
import { Send, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { LabSection } from '../shared/ui'
import { PERSONAS, WIDGET_CATALOG } from './data'
import { assistantReply } from './logic'

const SUGGESTIONS = ['Add endpoint health', 'Remove threat alerts', 'Switch to executive', 'Help']

/** Decorative placeholder visuals — no data values, just the shape of each widget type. */
function WidgetPreview({ kind }) {
  if (kind === 'bars')
    return (
      <div className="flex h-16 items-end gap-1" aria-hidden="true">
        {[40, 70, 35, 90, 55, 80, 45].map((h, i) => <span key={i} className="w-full bg-foreground/80" style={{ height: `${h}%` }} />)}
      </div>
    )
  if (kind === 'line')
    return (
      <svg viewBox="0 0 100 32" className="h-16 w-full" preserveAspectRatio="none" aria-hidden="true">
        <polyline points="0,24 14,18 28,22 42,10 57,14 71,6 85,12 100,4" fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
    )
  if (kind === 'gauge')
    return (
      <div className="flex h-16 items-center" aria-hidden="true">
        <div className="h-2 w-full bg-muted"><div className="h-full w-2/3 bg-foreground" /></div>
      </div>
    )
  return (
    <ul className="grid h-16 content-center gap-2" aria-hidden="true">
      {[90, 70, 80].map((w, i) => <li key={i} className="h-1.5 bg-foreground/70" style={{ width: `${w}%` }} />)}
    </ul>
  )
}

/** Compose a dashboard from widgets and personas, steered by a scripted assistant. */
export default function DashboardBuilder() {
  const [persona, setPersona] = useState(PERSONAS[0].id)
  const [widgets, setWidgets] = useState(PERSONAS[0].widgets)
  const [draft, setDraft] = useState('')
  const [chat, setChat] = useState([
    { from: 'bot', text: 'Hi — I can help build this dashboard. Try “add compliance posture”.' },
  ])

  const choosePersona = (id) => {
    setPersona(id)
    setWidgets(PERSONAS.find((p) => p.id === id).widgets)
  }

  const send = (text) => {
    if (!text.trim()) return
    const { reply, action } = assistantReply(text, { widgets, catalog: WIDGET_CATALOG, personas: PERSONAS })
    if (action?.type === 'add') setWidgets((w) => [...w, action.id])
    if (action?.type === 'remove') setWidgets((w) => w.filter((id) => id !== action.id))
    if (action?.type === 'clear') setWidgets([])
    if (action?.type === 'persona') choosePersona(action.id)
    setChat((c) => [...c, { from: 'user', text }, { from: 'bot', text: reply }])
    setDraft('')
  }

  const available = WIDGET_CATALOG.filter((w) => !widgets.includes(w.id))

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="grid content-start gap-6">
        <LabSection title="Canvas" aside={
          <div className="w-52">
            <Select value={persona} onValueChange={choosePersona}>
              <SelectTrigger className="w-full" aria-label="Persona"><SelectValue /></SelectTrigger>
              <SelectContent>{PERSONAS.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        }>
          {widgets.length === 0 ? (
            <p className="border border-dashed p-8 text-center text-sm text-muted-foreground">Empty canvas — add a widget below or ask the assistant.</p>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2" data-testid="canvas">
              {widgets.map((id) => {
                const w = WIDGET_CATALOG.find((c) => c.id === id)
                return (
                  <li key={id} className="border p-4" data-testid="widget">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="mono">{w.label}</span>
                      <Button size="icon-xs" variant="ghost" aria-label={`Remove ${w.label}`} onClick={() => setWidgets((ws) => ws.filter((x) => x !== id))}><X /></Button>
                    </div>
                    <WidgetPreview kind={w.kind} />
                  </li>
                )
              })}
            </ul>
          )}
        </LabSection>

        <LabSection title="Widget library">
          <div className="flex flex-wrap gap-2">
            {available.length === 0 && <span className="text-sm text-muted-foreground">Every widget is on the canvas.</span>}
            {available.map((w) => (
              <Button key={w.id} size="sm" variant="outline" onClick={() => setWidgets((ws) => [...ws, w.id])}>+ {w.label}</Button>
            ))}
          </div>
        </LabSection>
      </div>

      <LabSection title="Assistant" hint="A scripted stand-in for the AI chatbot — it recognises a few intents and acts on the canvas. It is not a language model.">
        <div className="grid gap-4">
          <ol className="grid max-h-64 gap-3 overflow-y-auto pr-1 text-sm" aria-live="polite" data-testid="chat-log">
            {chat.map((m, i) => (
              <li key={i} className={m.from === 'user' ? 'justify-self-end border bg-muted px-3 py-2' : 'border-l-2 border-highlight pl-3'}>
                {m.text}
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => <Button key={s} size="xs" variant="outline" onClick={() => send(s)}>{s}</Button>)}
          </div>
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); send(draft) }}>
            <label htmlFor="chat-input" className="sr-only">Message</label>
            <Input id="chat-input" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ask the assistant…" />
            <Button type="submit" size="icon" aria-label="Send"><Send /></Button>
          </form>
        </div>
      </LabSection>
    </div>
  )
}
