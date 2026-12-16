// Sample data for the prototype. Names are generic placeholders, not real clients or users.

export const SEED_LICENSES = [
  { id: 1, client: 'Sample Client A', key: 'K7QF-2MXA-9TDW-HR4P', durationDays: 30, maxUsers: 5, users: 3, active: true, issuedDay: 0 },
  { id: 2, client: 'Sample Client B', key: 'W3NB-8JCE-4YRZ-D6LV', durationDays: 365, maxUsers: 25, users: 25, active: true, issuedDay: 0 },
]

export const WIDGET_CATALOG = [
  { id: 'threats', label: 'Threat alerts', kind: 'bars' },
  { id: 'endpoints', label: 'Endpoint health', kind: 'line' },
  { id: 'compliance', label: 'Compliance posture', kind: 'gauge' },
  { id: 'incidents', label: 'Open incidents', kind: 'list' },
  { id: 'licenses', label: 'License usage', kind: 'gauge' },
  { id: 'activity', label: 'User activity', kind: 'line' },
]

// Client-specific personas — in the real product these come from API docs,
// business requirements and customer use cases. Here they are generic examples.
export const PERSONAS = [
  { id: 'soc', name: 'SOC analyst', widgets: ['threats', 'incidents', 'endpoints'] },
  { id: 'compliance', name: 'Compliance officer', widgets: ['compliance', 'licenses', 'activity'] },
  { id: 'executive', name: 'Executive', widgets: ['compliance', 'threats'] },
]

export const USERS = [
  { id: 'u1', name: 'Asha (admin)', role: 'admin', kind: 'user' },
  { id: 'u2', name: 'Ravi (analyst)', role: 'analyst', kind: 'user' },
  { id: 'u3', name: 'Meera (viewer)', role: 'viewer', kind: 'user' },
  { id: 'a1', name: 'Report agent', role: 'viewer', kind: 'agent' },
]

export const SEED_DASHBOARDS = [
  { id: 'd1', name: 'Threat overview', owner: 'u2', assignedTo: ['u3'], permittedRoles: ['admin'] },
  { id: 'd2', name: 'Compliance report', owner: 'u1', assignedTo: ['a1'], permittedRoles: ['admin', 'analyst'] },
  { id: 'd3', name: 'Executive summary', owner: 'u1', assignedTo: [], permittedRoles: ['admin', 'viewer'] },
]

export const ROLES = ['admin', 'analyst', 'viewer']
