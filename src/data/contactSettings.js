// Where Contact us enquiries go. contactEmail is the one recipient address: it is shown on the page and used by the mailto fallback.
// enquiryEndpoint is the CRM's Lead Capture address (https://<crm>/api/v1/LeadCapture/<key>; the key is a public form key, not a secret).
// While it is empty, the form opens a pre-filled email instead of sending directly.
export const contactEmail = (import.meta.env.VITE_CONTACT_EMAIL || 'contact@xaurum.in').trim()
export const enquiryEndpoint = (import.meta.env.VITE_ENQUIRY_ENDPOINT || '').trim()
export const supportEmail = 'support@xaurum.in'
