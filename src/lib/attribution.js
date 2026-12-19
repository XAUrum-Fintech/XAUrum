// Where this visit started: the first page opened, the site that linked here and any campaign tags in that first address.
// Kept for the browser tab's session, so an enquiry sent later from the homepage form still says what brought the visitor.
const storageKey = 'xaurum-visit'
const campaignParams = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid']

function sessionStore() {
  try {
    return window.sessionStorage
  } catch {
    return null
  }
}

function externalReferrer(referrer, origin) {
  if (!referrer) return ''
  try {
    return new URL(referrer).origin === origin ? '' : referrer
  } catch {
    return ''
  }
}

export function recordVisit({ location = window.location, referrer = document.referrer, storage = sessionStore() } = {}) {
  if (!storage || storage.getItem(storageKey)) return
  const params = new URLSearchParams(location.search)
  const campaign = campaignParams.filter((name) => params.get(name)).map((name) => `${name}=${params.get(name)}`).join(', ')
  const visit = {
    landingPage: location.pathname,
    referrer: externalReferrer(referrer, location.origin),
    campaign,
  }
  try {
    storage.setItem(storageKey, JSON.stringify(visit))
  } catch {
    // Storage can be full or blocked; the enquiry is still sent, just without these details.
  }
}

export function visitDetails(storage = sessionStore()) {
  try {
    return JSON.parse(storage?.getItem(storageKey) || '{}')
  } catch {
    return {}
  }
}
