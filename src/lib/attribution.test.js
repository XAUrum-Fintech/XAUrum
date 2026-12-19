import { describe, expect, it } from 'vitest'
import { recordVisit, visitDetails } from '@/lib/attribution'

function memoryStorage() {
  const values = new Map()
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)) }
}

const at = (href) => {
  const url = new URL(href)
  return { pathname: url.pathname, search: url.search, origin: url.origin }
}

describe('recordVisit', () => {
  it('keeps the landing page, an outside referrer and the campaign tags', () => {
    const storage = memoryStorage()
    recordVisit({ location: at('https://xaurum.in/orob-desk?utm_source=linkedin&utm_campaign=launch&x=1'), referrer: 'https://www.linkedin.com/', storage })
    expect(visitDetails(storage)).toEqual({ landingPage: '/orob-desk', referrer: 'https://www.linkedin.com/', campaign: 'utm_source=linkedin, utm_campaign=launch' })
  })

  it('keeps the first page of the session, not later ones', () => {
    const storage = memoryStorage()
    recordVisit({ location: at('https://xaurum.in/orob-sync'), referrer: '', storage })
    recordVisit({ location: at('https://xaurum.in/'), referrer: 'https://xaurum.in/orob-sync', storage })
    expect(visitDetails(storage).landingPage).toBe('/orob-sync')
  })

  it('ignores links from the site itself', () => {
    const storage = memoryStorage()
    recordVisit({ location: at('https://xaurum.in/'), referrer: 'https://xaurum.in/company', storage })
    expect(visitDetails(storage).referrer).toBe('')
  })
})
