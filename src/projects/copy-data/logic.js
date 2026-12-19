// Copy Data: pure logic, no React. The lookup runs the way a stored procedure would: it needs the whole
// combination of identifiers to match one earlier application, and returns its data and documents.
import { REQUIRED_DOCS, SOURCE_APPLICATIONS } from './data'

export { REQUIRED_DOCS }

/** The identifiers that must all match. Each has a format so bad input is caught before any lookup. */
export const LOOKUP_FIELDS = [
  { key: 'loanNo', label: 'Retail loan number', placeholder: 'RL-300218', hint: 'RL- then 6 digits', test: (v) => /^RL-\d{6}$/i.test(v) },
  { key: 'applicationNo', label: 'Earlier application number', placeholder: 'APP-1042', hint: 'APP- then 4 digits', test: (v) => /^APP-\d{4}$/i.test(v) },
  { key: 'firstName', label: 'First name', placeholder: 'Sample', hint: 'Letters only', test: (v) => /^[A-Za-z][A-Za-z' -]*$/.test(v) },
  { key: 'lastName', label: 'Last name', placeholder: 'Customer A', hint: 'Letters and numbers', test: (v) => /^[A-Za-z][A-Za-z0-9' -]*$/.test(v) },
  { key: 'age', label: 'Age', placeholder: '34', hint: 'A number from 18 to 100', test: (v) => /^\d{2,3}$/.test(v) && Number(v) >= 18 && Number(v) <= 100 },
  { key: 'uniqueId', label: 'Unique ID', placeholder: 'UID-4821-0097', hint: 'UID-0000-0000', test: (v) => /^UID-\d{4}-\d{4}$/i.test(v) },
]

export const EMPTY_QUERY = Object.fromEntries(LOOKUP_FIELDS.map((f) => [f.key, '']))

/** The new (collection) application: copied fields, plus one the collection unit fills itself. */
export const FORM_FIELDS = [
  { key: 'firstName', label: 'First name', copied: true },
  { key: 'lastName', label: 'Last name', copied: true },
  { key: 'age', label: 'Age', copied: true },
  { key: 'address', label: 'Address', copied: true },
  { key: 'phone', label: 'Phone', copied: true },
  { key: 'employer', label: 'Employer', copied: true },
  { key: 'monthlyIncome', label: 'Monthly income', copied: true },
  { key: 'originalLoanAmount', label: 'Original loan amount', copied: true },
  { key: 'caseNotes', label: 'Collection case notes', copied: false },
]

export const EMPTY_FORM = Object.fromEntries(FORM_FIELDS.map((f) => [f.key, '']))

const norm = (v) => String(v ?? '').trim().replace(/\s+/g, ' ').toUpperCase()

export function validateLookup(query) {
  const errors = {}
  for (const f of LOOKUP_FIELDS) {
    const value = String(query[f.key] ?? '').trim()
    if (!value) errors[f.key] = 'Required'
    else if (!f.test(value)) errors[f.key] = f.hint
  }
  return errors
}

/** An earlier application matches only if every identifier matches, not just one. */
export function findApplication(query, records = SOURCE_APPLICATIONS) {
  return records.find(
    (r) =>
      norm(r.loanNo) === norm(query.loanNo) &&
      norm(r.applicationNo) === norm(query.applicationNo) &&
      norm(r.uniqueId) === norm(query.uniqueId) &&
      norm(r.data.firstName) === norm(query.firstName) &&
      norm(r.data.lastName) === norm(query.lastName) &&
      r.data.age === Number(query.age),
  )
}

/** Which required documents the earlier application can supply, and which are still to collect. */
export function documentChecklist(carried) {
  return REQUIRED_DOCS.map((name) => ({ name, carried: carried.includes(name) }))
}

/**
 * Copy flow as an explicit state machine.
 *   idle | invalid | not_found | matched  --copy-->  invalid | not_found | matched
 * A not_found result also opens a notice (the pop-up), which `dismiss` closes. One identifier
 * combination can only ever match one earlier application, so there is no "several matches" state.
 * `copied` lists the fields still holding copied values; editing a field removes it.
 */
export const INITIAL_COPY = {
  status: 'idle',
  query: EMPTY_QUERY,
  errors: {},
  source: null,
  notice: false,
  searchedLoanNo: '',
  form: EMPTY_FORM,
  copied: [],
  documents: [],
}

export function copyReducer(state, action, records = SOURCE_APPLICATIONS) {
  switch (action.type) {
    case 'query':
      return { ...state, query: { ...state.query, [action.key]: action.value }, errors: { ...state.errors, [action.key]: undefined } }
    case 'useRecord': {
      const r = action.record
      const query = { loanNo: r.loanNo, applicationNo: r.applicationNo, uniqueId: r.uniqueId, firstName: r.data.firstName, lastName: r.data.lastName, age: String(r.data.age) }
      return { ...state, query, errors: {} }
    }
    case 'copy': {
      const errors = validateLookup(state.query)
      if (Object.keys(errors).length) return { ...state, status: 'invalid', errors, notice: false }
      const hit = findApplication(state.query, records)
      if (!hit) return { ...state, status: 'not_found', errors: {}, source: null, notice: true, searchedLoanNo: state.query.loanNo.trim(), form: EMPTY_FORM, copied: [], documents: [] }
      return {
        ...state,
        status: 'matched',
        errors: {},
        notice: false,
        source: { unit: hit.unit, loanNo: hit.loanNo, applicationNo: hit.applicationNo },
        form: { ...EMPTY_FORM, ...hit.data },
        copied: Object.keys(hit.data),
        documents: hit.documents,
      }
    }
    case 'field':
      return { ...state, form: { ...state.form, [action.key]: action.value }, copied: state.copied.filter((k) => k !== action.key) }
    case 'dismiss':
      return { ...state, notice: false }
    case 'reset':
      return INITIAL_COPY
    default:
      return state
  }
}
