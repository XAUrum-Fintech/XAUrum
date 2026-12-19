import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import App from '@/App.vue'
import { routes } from '@/router'

async function mountApp(path) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  router.push(path)
  await router.isReady()
  const wrapper = mount(App, { global: { plugins: [router] }, attachTo: document.body })
  await flushPromises()
  return wrapper
}

describe('App shell', () => {
  it('starts with a skip link that moves focus past the navigation', async () => {
    const wrapper = await mountApp('/')
    const skip = wrapper.find('a[data-testid="skip-link"]')
    expect(wrapper.element.parentElement.querySelector('a').textContent).toBe('Skip to content')
    await skip.trigger('click')
    expect(document.activeElement.id).toBe('content')
    wrapper.unmount()
  })

  it('keeps one navigation bar, pinned to the top on phones', async () => {
    const wrapper = await mountApp('/')
    const navs = wrapper.findAll('nav[aria-label="Main"]')
    expect(navs).toHaveLength(1)
    expect(navs[0].classes()).toEqual(expect.arrayContaining(['sticky', 'top-0', 'min-[900px]:static']))
    expect(wrapper.find('[data-testid="nav-contact"]').text()).toBe('Book a demo')
    wrapper.unmount()
  })

  it('points the navigation at the product page\'s own contact band, and highlights Products', async () => {
    const wrapper = await mountApp('/orob-desk')
    expect(wrapper.find('[data-testid="nav-contact"]').attributes('href')).toBe('/orob-desk#contact')
    expect(wrapper.find('nav[aria-label="Main"] [aria-current="page"]').text()).toBe('Products')
    wrapper.unmount()

    const home = await mountApp('/company')
    expect(home.find('[data-testid="nav-contact"]').attributes('href')).toBe('/#contact')
    home.unmount()
  })

  // A "Book a demo" button must land on an enquiry section: the page's own, or the home page's form.
  it('sends Book a demo to a contact section that exists on every page', async () => {
    for (const route of routes.filter((r) => r.name !== 'not-found')) {
      const wrapper = await mountApp(route.path)
      const href = wrapper.find('[data-testid="nav-contact"]').attributes('href')
      const [path, hash] = href.split('#')
      expect(hash, route.path).toBe('contact')
      const target = path === route.path ? wrapper : await mountApp(path)
      expect(target.find('#contact').exists(), `${route.path} -> ${href}`).toBe(true)
      if (target !== wrapper) target.unmount()
      wrapper.unmount()
    }
  })
})
