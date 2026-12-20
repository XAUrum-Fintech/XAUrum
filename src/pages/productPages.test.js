import { describe, expect, it } from 'vitest'
import OrobDeskPage from '@/pages/OrobDeskPage.vue'
import OrobPage from '@/pages/OrobPage.vue'
import OrobSyncPage from '@/pages/OrobSyncPage.vue'
import { mountWithRouter } from '@/testing/mountWithRouter'

const pages = [
  { name: 'orob', component: OrobPage, path: '/orob', headline: 'Know the best rate first.', others: ['/orob-desk', '/orob-sync'] },
  { name: 'orob Desk', component: OrobDeskPage, path: '/orob-desk', headline: 'Your rates. Your brand. Your desk.', others: ['/orob', '/orob-sync'] },
  { name: 'orob Sync', component: OrobSyncPage, path: '/orob-sync', headline: 'Your Tally, in the cloud.', others: ['/orob', '/orob-desk'] },
]

describe.each(pages)('$name page', ({ name, component, path, headline, others }) => {
  it('shows its headline without a launch date or coming-soon wording', async () => {
    const { wrapper } = await mountWithRouter(component, { path })
    expect(wrapper.find('h1').text()).toBe(headline)
    expect(wrapper.text()).not.toMatch(/October 2026|November 2026|coming soon|launches in/i)
  })

  it('marks itself as the current product in the switcher', async () => {
    const { wrapper } = await mountWithRouter(component, { path })
    const current = wrapper.find('nav[aria-label="orob products"] [aria-current="page"]')
    expect(current.text()).toBe(name)
  })

  it('links to the other two products in the family band', async () => {
    const { wrapper } = await mountWithRouter(component, { path })
    const family = wrapper.find('section[aria-labelledby="family-heading"]')
    expect(family.findAll('a').map((link) => link.attributes('href'))).toEqual(others)
  })

  it('ends with the right action for its product', async () => {
    const { wrapper } = await mountWithRouter(component, { path })
    if (path === '/orob') {
      expect(wrapper.find('section[aria-labelledby="orob-download-heading"] [data-testid="app-store-badges"]').exists()).toBe(true)
    } else {
      const band = wrapper.find('section#contact')
      expect(band.find('a[href="/#contact"]').exists()).toBe(true)
      expect(band.find('a[href="mailto:contact@xaurum.in"]').exists()).toBe(true)
    }
  })

  it('labels its illustrative product visual for screen readers and captions it on screen', async () => {
    const { wrapper } = await mountWithRouter(component, { path })
    const visual = wrapper.find('header [role="img"]')
    expect(visual.attributes('aria-label')).toMatch(/illustrative/i)
    expect(wrapper.find('header figcaption').text()).toBe('Sample screen. Prices are illustrative.')
  })
})

it('links orob store badges from its product page', async () => {
  const { wrapper } = await mountWithRouter(OrobPage, { path: '/orob' })
  expect(wrapper.findAll('[data-testid="app-store-badges"]')).toHaveLength(2)
  expect(wrapper.find('a[href="https://apps.apple.com/app/id6768894477"] img').exists()).toBe(true)
  expect(wrapper.find('a[href="https://play.google.com/store/apps/details?id=com.orob.mobile"] img').exists()).toBe(true)
})

it.each([
  [OrobDeskPage, '/orob-desk', 'See it with your rates'],
  [OrobSyncPage, '/orob-sync', 'See it on your Tally'],
])('says pricing is on request on %#, next to its own demo button', async (component, path, cta) => {
  const { wrapper } = await mountWithRouter(component, { path })
  expect(wrapper.find('header a.btn-light').text()).toBe(cta)
  expect(wrapper.find('[data-testid="product-note"]').text()).toBe('Pricing on request.')
  expect(wrapper.text()).not.toMatch(/per month|\/mo\b|₹\s?\d[\d,]*\s?(per|\/)/i)
  expect(wrapper.find('section#contact a.btn-light').text()).toBe('Book a demo')
})

it('leaves the pricing line off the free orob app', async () => {
  const { wrapper } = await mountWithRouter(OrobPage, { path: '/orob' })
  expect(wrapper.find('[data-testid="product-note"]').exists()).toBe(false)
})

describe('product tiles', () => {
  it('shows orob Desk with its own sparkle mark on the Desk tile, and no corner badge', async () => {
    const { wrapper } = await mountWithRouter(OrobDeskPage, { path: '/orob-desk' })
    const tile = wrapper.find('header [data-mark]')
    expect(tile.attributes('data-mark')).toBe('desk')
    expect(tile.classes()).toContain('bg-orob-desk')
    expect(tile.find('[data-testid="desk-sparkle"]').exists()).toBe(true)
    expect(tile.find('.bg-orob-badge').exists()).toBe(false)
  })

  it('keeps the plain orob mark for orob, and the orob mark with a badge for orob Sync', async () => {
    const { wrapper: orob } = await mountWithRouter(OrobPage, { path: '/orob' })
    const orobTile = orob.find('header .container-x [data-mark]')
    expect(orobTile.attributes('data-mark')).toBe('orob')
    expect(orobTile.find('[data-testid="desk-sparkle"]').exists()).toBe(false)
    const { wrapper: sync } = await mountWithRouter(OrobSyncPage, { path: '/orob-sync' })
    const syncTile = sync.find('header .container-x [data-mark]')
    expect(syncTile.attributes('data-mark')).toBe('orob')
    expect(syncTile.find('.bg-orob-badge').exists()).toBe(true)
  })
})

it('presents orob as a free app for jewellers and traders, with market rates and news', async () => {
  const { wrapper } = await mountWithRouter(OrobPage, { path: '/orob' })
  expect(wrapper.find('header').text()).toContain('FOR JEWELLERS & TRADERS')
  expect(wrapper.text()).toContain('Market rates and news')
  expect(wrapper.text()).toContain('Free on Android and iPhone')
})

it('lists hedging at a counterparty and the orob Desk app among Desk features', async () => {
  const { wrapper } = await mountWithRouter(OrobDeskPage, { path: '/orob-desk' })
  const features = wrapper.find('section[aria-labelledby="desk-features-heading"]').text()
  expect(features).toContain('Hedge at your counterparty')
  expect(features).toContain('The orob Desk app')
})
