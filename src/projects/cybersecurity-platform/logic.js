// Pure logic for the Enterprise Cybersecurity Management Platform prototype.
// Mirrors the CV bullets: unique key generation, validation on expiry / active
// status / max users, widgets + personas, and owner / assigned / permitted access.

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no 0/O/1/I

/** Unique, client-specific key such as `K7QF-2MXA-9TDW-HR4P`. Uses the Web Crypto RNG. */
export function generateLicenseKey(groups = 4, size = 4) {
  const bytes = crypto.getRandomValues(new Uint8Array(groups * size))
  const chars = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length])
  return Array.from({ length: groups }, (_, g) => chars.slice(g * size, (g + 1) * size).join('')).join('-')
}

/** Generate a key that doesn't collide with any already issued. */
export function uniqueKey(existingKeys) {
  let key
  do key = generateLicenseKey()
  while (existingKeys.includes(key))
  return key
}

/**
 * Validate a license on a given simulated day.
 * Returns each rule's result so the UI can show *why* a license is rejected.
 */
export function validateLicense(license, today) {
  const expiresOn = license.issuedDay + license.durationDays
  const daysLeft = expiresOn - today
  const checks = [
    { id: 'active', label: 'License is active', ok: license.active },
    {
      id: 'expiry',
      label: daysLeft > 0 ? `Within validity - ${daysLeft} day${daysLeft === 1 ? '' : 's'} left` : `Expired ${-daysLeft} day${daysLeft === -1 ? '' : 's'} ago`,
      ok: daysLeft > 0,
    },
    {
      id: 'users',
      label: `Users within limit - ${license.users} of ${license.maxUsers}`,
      ok: license.users <= license.maxUsers,
    },
  ]
  return { valid: checks.every((c) => c.ok), checks, daysLeft }
}

/** Dashboard access: a user sees what they own, are assigned, or whose role is permitted. */
export function accessFor(user, dashboard) {
  if (dashboard.owner === user.id) return { allowed: true, reason: 'Owner' }
  if (dashboard.assignedTo.includes(user.id)) return { allowed: true, reason: 'Assigned' }
  if (dashboard.permittedRoles.includes(user.role)) return { allowed: true, reason: `Role · ${user.role}` }
  return { allowed: false, reason: 'No access' }
}

/**
 * A tiny rule-based stand-in for the in-builder AI assistant. It is NOT a model:
 * it recognises a handful of intents so the interaction can be explored offline.
 */
export function assistantReply(text, { widgets, catalog, personas }) {
  const q = text.trim().toLowerCase()
  const find = (list, key = 'label') =>
    list.find((i) => q.includes(i[key].toLowerCase())) ??
    list.find((i) => i[key].toLowerCase().split(' ').some((w) => w.length > 3 && q.includes(w)))

  if (!q) return { reply: 'Ask me to add or remove a widget, or switch persona.' }
  if (/\b(help|what can you)\b/.test(q))
    return { reply: 'I can add or remove widgets (“add endpoint health”), switch persona (“switch to executive”) or clear the canvas.' }
  if (/\b(clear|reset|empty)\b/.test(q)) return { reply: 'Cleared the canvas.', action: { type: 'clear' } }
  if (/\b(persona|switch|view as)\b/.test(q)) {
    const p = find(personas, 'name')
    return p
      ? { reply: `Switched to the ${p.name} persona and loaded its widgets.`, action: { type: 'persona', id: p.id } }
      : { reply: `Which persona? Try: ${personas.map((p) => p.name).join(', ')}.` }
  }
  if (/\b(remove|hide|delete|drop)\b/.test(q)) {
    const w = find(widgets.map((id) => catalog.find((c) => c.id === id)))
    return w
      ? { reply: `Removed “${w.label}”.`, action: { type: 'remove', id: w.id } }
      : { reply: 'I couldn’t find that widget on the canvas.' }
  }
  if (/\b(add|show|include|create|put)\b/.test(q)) {
    const w = find(catalog)
    if (!w) return { reply: `I know these widgets: ${catalog.map((c) => c.label).join(', ')}.` }
    if (widgets.includes(w.id)) return { reply: `“${w.label}” is already on the canvas.` }
    return { reply: `Added “${w.label}”.`, action: { type: 'add', id: w.id } }
  }
  return { reply: 'I didn’t catch that. Try “add endpoint health” or type “help”.' }
}

/**
 * Dashboard builder state as one reducer: persona, canvas widgets and chat change together.
 * Actions: persona, add, remove, turn (a user message plus the assistant's reply and action).
 */
export function builderReducer(state, action, personas) {
  switch (action.type) {
    case 'persona':
      return { ...state, persona: action.id, widgets: personas.find((p) => p.id === action.id).widgets }
    case 'add':
      return { ...state, widgets: [...state.widgets, action.id] }
    case 'remove':
      return { ...state, widgets: state.widgets.filter((id) => id !== action.id) }
    case 'clear':
      return { ...state, widgets: [] }
    case 'turn': {
      const next = action.effect ? builderReducer(state, action.effect, personas) : state
      return { ...next, chat: [...state.chat, { from: 'user', text: action.text }, { from: 'bot', text: action.reply }] }
    }
    default:
      return state
  }
}
