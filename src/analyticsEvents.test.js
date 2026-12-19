import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ContactBand from '@/components/ContactBand.vue'
import ContactSection from '@/components/ContactSection.vue'
import Navigation from '@/components/Navigation.vue'
import HomePage from '@/pages/HomePage.vue'
import OrobDeskPage from '@/pages/OrobDeskPage.vue'
import OrobPage from '@/pages/OrobPage.vue'
import OrobSyncPage from '@/pages/OrobSyncPage.vue'
import { mountWithRouter } from '@/testing/mountWithRouter'

const { trackEvent, sendEnquiry } = vi.hoisted(() => ({ trackEvent: vi.fn(), sendEnquiry: vi.fn() }))
vi.mock('@/lib/analytics', async (importOriginal) => ({ ...(await importOriginal()), trackEvent }))
vi.mock('@/lib/enquiry', async (importOriginal) => ({ ...(await importOriginal()), sendEnquiry }))

describe('analytics events', () => {
  beforeEach(() => {
    trackEvent.mockReset()
    sendEnquiry.mockReset()
  })

  it.each([
    ['the navigation', Navigation, '/', '[data-testid="nav-contact"]', 'nav'],
    ['the home hero', HomePage, '/', 'header a.btn-light', 'home_hero'],
    ['the orob Desk hero', OrobDeskPage, '/orob-desk', 'header a.btn-light', 'desk_hero'],
    ['the orob Sync hero', OrobSyncPage, '/orob-sync', 'header a.btn-light', 'sync_hero'],
  ])('counts a demo click from %s', async (_where, component, path, selector, location) => {
    const { wrapper } = await mountWithRouter(component, { path })
    await wrapper.find(selector).trigger('click')
    expect(trackEvent).toHaveBeenCalledWith('book_demo_click', { link_location: location })
  })

  it('counts a demo click from the closing band of a product page', async () => {
    const { wrapper } = await mountWithRouter(ContactBand, { props: { heading: 'H', description: 'D' } })
    await wrapper.find('a.btn-light').trigger('click')
    expect(trackEvent).toHaveBeenCalledWith('book_demo_click', { link_location: 'contact_band' })
  })

  it('counts App Store and Google Play clicks separately', async () => {
    const { wrapper } = await mountWithRouter(OrobPage, { path: '/orob' })
    const hero = wrapper.find('header [data-testid="app-store-badges"]')
    await hero.find('a[href^="https://apps.apple.com"]').trigger('click')
    await hero.find('a[href^="https://play.google.com"]').trigger('click')
    expect(trackEvent).toHaveBeenCalledWith('app_store_click', { link_location: 'orob_hero' })
    expect(trackEvent).toHaveBeenCalledWith('google_play_click', { link_location: 'orob_hero' })
  })

  it('counts a sent enquiry, but not one caught by the spam trap', async () => {
    sendEnquiry.mockResolvedValue({ delivery: 'crm' })
    const wrapper = mount(ContactSection, { attachTo: document.body })
    for (const [field, value] of Object.entries({ name: 'A Buyer', business: 'Example Bullion', email: 'buyer@example.com' })) {
      await wrapper.find(`input[name="${field}"]`).setValue(value)
    }
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(trackEvent).toHaveBeenCalledWith('generate_lead', { method: 'crm' })
    wrapper.unmount()

    trackEvent.mockReset()
    const trapped = mount(ContactSection, { attachTo: document.body })
    for (const [field, value] of Object.entries({ name: 'Bot', business: 'Bot', email: 'bot@example.com', website: 'http://spam.example' })) {
      await trapped.find(`input[name="${field}"]`).setValue(value)
    }
    await trapped.find('form').trigger('submit')
    await flushPromises()
    expect(trackEvent).not.toHaveBeenCalled()
    trapped.unmount()
  })
})
