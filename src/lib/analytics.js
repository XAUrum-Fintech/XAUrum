import { reactive } from 'vue'

// Google Analytics, only with the visitor's consent. With no measurement ID nothing loads and no banner shows.
// With one, gtag.js loads only after the visitor accepts; the choice is kept in this browser and can be changed from the footer.
export const measurementId = (import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim()

const storageKey = 'xaurum-analytics-consent'

function readChoice() {
  try {
    return window.localStorage.getItem(storageKey) || ''
  } catch {
    return ''
  }
}

function storeChoice(choice) {
  try {
    window.localStorage.setItem(storageKey, choice)
  } catch {
    // Storage blocked: the choice holds for this page view only.
  }
}

const initialChoice = measurementId ? readChoice() : ''

export const consent = reactive({
  choice: initialChoice,
  bannerOpen: Boolean(measurementId) && !initialChoice,
})

let scriptAdded = false
let active = false

function gtag() {
  window.dataLayer.push(arguments)
}

function loadAnalytics() {
  if (active || !measurementId) return
  active = true
  if (scriptAdded) {
    window[`ga-disable-${measurementId}`] = false
    gtag('consent', 'update', { analytics_storage: 'granted' })
    return
  }
  scriptAdded = true
  window.dataLayer = window.dataLayer || []
  window.gtag = gtag
  window[`ga-disable-${measurementId}`] = false
  gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
  gtag('js', new Date())
  gtag('config', measurementId)
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
  document.head.appendChild(script)
}

function clearAnalyticsCookies() {
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0].trim()
    if (name === '_ga' || name.startsWith('_ga_')) {
      for (const domain of ['', `; domain=${window.location.hostname}`, `; domain=.${window.location.hostname.replace(/^www\./, '')}`]) {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`
      }
    }
  }
}

// Called once at start-up: picks up a consent given on an earlier visit.
export function startAnalytics() {
  if (consent.choice === 'granted') loadAnalytics()
}

export function acceptAnalytics() {
  storeChoice('granted')
  consent.choice = 'granted'
  consent.bannerOpen = false
  loadAnalytics()
}

export function declineAnalytics() {
  storeChoice('denied')
  consent.choice = 'denied'
  consent.bannerOpen = false
  if (active) {
    window[`ga-disable-${measurementId}`] = true
    gtag('consent', 'update', { analytics_storage: 'denied' })
    active = false
  }
  clearAnalyticsCookies()
}

export function openConsentChoice() {
  if (measurementId) consent.bannerOpen = true
}

// Sends one event, only once the visitor has accepted analytics.
export function trackEvent(name, params = {}) {
  if (active) gtag('event', name, params)
}
