import { contactEmail, enquiryEndpoint } from '@/data/contactSettings'
import { visitDetails } from '@/lib/attribution'

export const interestOptions = ['orob Desk', 'orob Sync', 'Both']

// A mobile number in international form (+919876543210), or '' if it is not one.
// Ten-digit Indian numbers, with or without a leading 0 or 91, get +91; anything else must already start with +.
export function normalisePhone(value) {
  const typed = (value || '').trim()
  if (!typed || /[^\d\s+\-().]/.test(typed) || typed.lastIndexOf('+') > 0) return ''
  const digits = typed.replace(/\D/g, '')
  if (typed.startsWith('+')) {
    return digits.length >= 8 && digits.length <= 15 ? `+${digits}` : ''
  }
  const local = digits.replace(/^(0|91)(?=\d{10}$)/, '')
  return /^[6-9]\d{9}$/.test(local) ? `+91${local}` : ''
}

function subjectFor(enquiry) {
  return `Website enquiry: ${enquiry.business || enquiry.name}`
}

function visitLines(visit) {
  return [
    visit.landingPage && `Landing page: ${visit.landingPage}`,
    visit.referrer && `Referrer: ${visit.referrer}`,
    visit.campaign && `Campaign: ${visit.campaign}`,
  ].filter(Boolean)
}

function bodyLines(enquiry) {
  return [
    `Name: ${enquiry.name}`,
    `Business: ${enquiry.business}`,
    `Email: ${enquiry.email}`,
    `Mobile: ${enquiry.phone}`,
    `City: ${enquiry.city}`,
    `Interested in: ${enquiry.interests.join(', ')}`,
    '',
    'How we trade today:',
    enquiry.message,
  ]
}

export function mailtoUrl(enquiry, to = contactEmail) {
  const subject = encodeURIComponent(subjectFor(enquiry))
  const body = encodeURIComponent(bodyLines(enquiry).join('\n'))
  return `mailto:${to}?subject=${subject}&body=${body}`
}

// The Lead fields EspoCRM's Lead Capture accepts. The whole name goes in lastName, which is how the CRM shows a single-field name;
// interests, the visitor's own words and where the visit came from go in the description. Empty fields are left out.
export function leadPayload(enquiry, visit = {}) {
  const description = [
    `Interested in: ${enquiry.interests.join(', ')}`,
    enquiry.message && `How they trade today:\n${enquiry.message}`,
    visitLines(visit).join('\n'),
  ].filter(Boolean).join('\n\n')
  const payload = {
    lastName: enquiry.name,
    accountName: enquiry.business,
    emailAddress: enquiry.email,
    phoneNumber: normalisePhone(enquiry.phone),
    addressCity: enquiry.city,
    description,
  }
  return Object.fromEntries(Object.entries(payload).filter(([, value]) => value))
}

// Delivers a Contact us enquiry.
// With a CRM endpoint it posts the enquiry to the CRM's Lead Capture, which creates a Lead for the sales team;
// without one it opens the visitor's mail app with the enquiry pre-filled.
export async function sendEnquiry(enquiry, { endpoint = enquiryEndpoint, fetchImpl = globalThis.fetch, openUrl = (url) => window.location.assign(url), visit = visitDetails() } = {}) {
  if (!endpoint) {
    openUrl(mailtoUrl(enquiry))
    return { delivery: 'mailto' }
  }

  const response = await fetchImpl(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(leadPayload(enquiry, visit)),
  })
  if (!response.ok) {
    throw new Error(`Enquiry was not delivered (HTTP ${response.status})`)
  }
  return { delivery: 'crm' }
}
