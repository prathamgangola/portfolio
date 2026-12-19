// Pure logic for the Global Customer Onboarding Portal prototype.
// Two validation layers (portal, then back office) and a parameterised SQL
// "pipeline" that moves the captured input to back-office staff.

export const COUNTRIES = ['India', 'United Kingdom', 'United States', 'Germany', 'Singapore']

export const DOC_TYPES = {
  passport: { label: 'Passport', pattern: /^[A-Z]\d{7}$/, hint: 'One letter + 7 digits, e.g. K1234567' },
  national: { label: 'National ID', pattern: /^\d{12}$/, hint: '12 digits, e.g. 123456789012' },
  tax: { label: 'Tax ID', pattern: /^[A-Z]{5}\d{4}[A-Z]$/, hint: '5 letters + 4 digits + 1 letter, e.g. ABCDE1234F' },
}

export const EMPTY_FORM = { fullName: '', email: '', country: '', phone: '', docType: '', docNumber: '', consent: false }

export const SAMPLE_FORM = {
  fullName: 'Sample Customer',
  email: 'sample.customer@example.com',
  country: 'India',
  phone: '+91 98765 43210',
  docType: 'passport',
  docNumber: 'K1234567',
  consent: true,
}

const normaliseDoc = (s) => s.replace(/\s+/g, '').toUpperCase()

/** Step 1 fields - customer details. Returns `{ field: message }`. */
export function validateDetails(f) {
  const e = {}
  if (f.fullName.trim().length < 2) e.fullName = 'Enter the customer’s full name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = 'Enter a valid email address.'
  if (!f.country) e.country = 'Choose a country.'
  const digits = f.phone.replace(/\D/g, '')
  if (digits.length < 8 || digits.length > 15) e.phone = 'Phone must have 8–15 digits.'
  return e
}

/** Step 2 fields - identity document and consent. */
export function validateIdentity(f) {
  const e = {}
  const type = DOC_TYPES[f.docType]
  if (!type) e.docType = 'Choose a document type.'
  else if (!type.pattern.test(normaliseDoc(f.docNumber))) e.docNumber = `Doesn’t match the ${type.label} format. ${type.hint}`
  if (!f.consent) e.consent = 'Consent is required to continue.'
  return e
}

/** Back-office layer: runs again on the server side of the pipeline, with data the portal can’t see. */
export function validateBackOffice(f, queue) {
  const e = []
  if (!/^[\p{L} .'-]+$/u.test(f.fullName.trim())) e.push('Name contains characters that are not allowed.')
  const doc = normaliseDoc(f.docNumber)
  if (queue.some((r) => r.docNumber === doc && r.status !== 'Returned')) e.push('A request with this document number is already in the queue.')
  return e
}

/** Normalise, then build a parameterised INSERT - values are bound, never concatenated. */
export function buildInsert(f, now = new Date()) {
  const record = {
    fullName: f.fullName.trim().replace(/\s+/g, ' '),
    email: f.email.trim().toLowerCase(),
    country: f.country,
    phone: f.phone.replace(/[^\d+]/g, ''),
    docType: DOC_TYPES[f.docType].label,
    docNumber: normaliseDoc(f.docNumber),
    consentAt: now.toISOString(),
  }
  return {
    record,
    sql:
      'INSERT INTO onboarding_requests\n  (full_name, email, country, phone, doc_type, doc_number, consent_at, status)\nVALUES (?, ?, ?, ?, ?, ?, ?, \'PENDING\');',
    params: [record.fullName, record.email, record.country, record.phone, record.docType, record.docNumber, record.consentAt],
  }
}
