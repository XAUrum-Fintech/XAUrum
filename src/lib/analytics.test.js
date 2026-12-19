import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const gtagScript = () => document.head.querySelector('script[src^="https://www.googletagmanager.com/gtag/js"]')

async function loadAnalytics(id) {
  vi.stubEnv('VITE_GA_MEASUREMENT_ID', id)
  vi.resetModules()
  return import('@/lib/analytics')
}

// A fresh browser store per test (newer Node versions shadow jsdom's own localStorage).
function memoryStorage() {
  const values = new Map()
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), clear: () => values.clear() }
}

describe('Google Analytics consent', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', memoryStorage())
    gtagScript()?.remove()
    delete window.dataLayer
    delete window.gtag
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('loads nothing and asks nothing without a measurement ID', async () => {
    const analytics = await loadAnalytics('')
    analytics.startAnalytics()
    analytics.openConsentChoice()
    analytics.trackEvent('book_demo_click')
    expect(analytics.consent.bannerOpen).toBe(false)
    expect(gtagScript()).toBeNull()
    expect(window.dataLayer).toBeUndefined()
  })

  it('asks first, and loads Google Analytics only after the visitor accepts', async () => {
    const analytics = await loadAnalytics('G-TEST123')
    analytics.startAnalytics()
    analytics.trackEvent('book_demo_click', { link_location: 'nav' })
    expect(analytics.consent.bannerOpen).toBe(true)
    expect(gtagScript()).toBeNull()
    expect(window.dataLayer).toBeUndefined()

    analytics.acceptAnalytics()
    expect(analytics.consent.bannerOpen).toBe(false)
    expect(gtagScript().src).toBe('https://www.googletagmanager.com/gtag/js?id=G-TEST123')
    expect(window.localStorage.getItem('xaurum-analytics-consent')).toBe('granted')

    analytics.trackEvent('book_demo_click', { link_location: 'nav' })
    const calls = window.dataLayer.map((args) => [...args])
    expect(calls).toContainEqual(['consent', 'default', expect.objectContaining({ analytics_storage: 'granted', ad_storage: 'denied' })])
    expect(calls).toContainEqual(['config', 'G-TEST123'])
    expect(calls).toContainEqual(['event', 'book_demo_click', { link_location: 'nav' }])
  })

  it('remembers a consent given on an earlier visit', async () => {
    window.localStorage.setItem('xaurum-analytics-consent', 'granted')
    const analytics = await loadAnalytics('G-TEST123')
    expect(analytics.consent.bannerOpen).toBe(false)
    analytics.startAnalytics()
    expect(gtagScript()).not.toBeNull()
  })

  it('loads nothing after a decline, and lets the visitor change their mind', async () => {
    const analytics = await loadAnalytics('G-TEST123')
    analytics.declineAnalytics()
    analytics.startAnalytics()
    expect(analytics.consent.bannerOpen).toBe(false)
    expect(gtagScript()).toBeNull()
    expect(window.localStorage.getItem('xaurum-analytics-consent')).toBe('denied')

    analytics.openConsentChoice()
    expect(analytics.consent.bannerOpen).toBe(true)
  })

  it('turns analytics back on without loading it twice when the visitor accepts, declines, then accepts again', async () => {
    const analytics = await loadAnalytics('G-TEST123')
    analytics.acceptAnalytics()
    analytics.declineAnalytics()
    expect(window['ga-disable-G-TEST123']).toBe(true)
    analytics.trackEvent('book_demo_click', { link_location: 'nav' })

    analytics.acceptAnalytics()
    expect(document.head.querySelectorAll('script[src^="https://www.googletagmanager.com/gtag/js"]')).toHaveLength(1)
    expect(window['ga-disable-G-TEST123']).toBe(false)
    analytics.trackEvent('form_sent')

    const calls = window.dataLayer.map((args) => [...args])
    expect(calls.filter(([command]) => command === 'config')).toHaveLength(1)
    expect(calls.filter(([command]) => command === 'consent').at(-1)).toEqual(['consent', 'update', { analytics_storage: 'granted' }])
    expect(calls.filter(([command]) => command === 'event')).toEqual([['event', 'form_sent', {}]])
  })

  it('shows the banner with working buttons', async () => {
    const analytics = await loadAnalytics('G-TEST123')
    const { default: ConsentBanner } = await import('@/components/ConsentBanner.vue')
    const wrapper = mount(ConsentBanner)
    expect(wrapper.text()).toContain('Nothing is collected unless you accept.')
    await wrapper.find('[data-testid="consent-accept"]').trigger('click')
    expect(analytics.consent.choice).toBe('granted')
    expect(wrapper.find('[data-testid="consent-banner"]').exists()).toBe(false)
  })

  it('offers cookie settings in the footer only when analytics is configured', async () => {
    await loadAnalytics('')
    let { mountWithRouter } = await import('@/testing/mountWithRouter')
    let { default: Footer } = await import('@/components/Footer.vue')
    expect((await mountWithRouter(Footer)).wrapper.find('[data-testid="consent-settings"]').exists()).toBe(false)

    const analytics = await loadAnalytics('G-TEST123')
    analytics.declineAnalytics()
    ;({ mountWithRouter } = await import('@/testing/mountWithRouter'))
    ;({ default: Footer } = await import('@/components/Footer.vue'))
    const { wrapper } = await mountWithRouter(Footer)
    await wrapper.find('[data-testid="consent-settings"]').trigger('click')
    expect(analytics.consent.bannerOpen).toBe(true)
  })
})
