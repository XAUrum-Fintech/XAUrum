import { afterEach, describe, expect, it, vi } from 'vitest'
import SectionLink from '@/components/SectionLink.vue'
import { mountWithRouter } from '@/testing/mountWithRouter'

// A section 500px down the page, as the browser would measure it.
function addSection(id) {
  const section = document.createElement('section')
  section.id = id
  section.getBoundingClientRect = () => ({ top: 500 })
  document.body.appendChild(section)
  return section
}

function viewport({ phone, reducedMotion = false }) {
  vi.stubGlobal('matchMedia', (query) => ({
    matches: (query === '(max-width: 899px)' && phone) || (query === '(prefers-reduced-motion: reduce)' && reducedMotion),
  }))
}

describe('SectionLink on the page it points to, with the URL already on that section', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
  })

  async function clickAgain() {
    const scrollTo = vi.fn()
    vi.stubGlobal('scrollTo', scrollTo)
    addSection('contact')
    const { wrapper, router } = await mountWithRouter(SectionLink, { path: '/#contact', props: { to: '/#contact' }, slots: { default: 'Book a demo' } })
    const push = vi.spyOn(router, 'push')
    await wrapper.find('a').trigger('click', { button: 0 })
    expect(push).not.toHaveBeenCalled()
    return scrollTo
  }

  it('scrolls again and stops the section below the 72px navigation pinned to the top on phones', async () => {
    viewport({ phone: true })
    expect(await clickAgain()).toHaveBeenCalledWith({ top: 428, behavior: 'smooth' })
  })

  it('scrolls the section to the very top on wider screens, where the navigation is not pinned', async () => {
    viewport({ phone: false })
    expect(await clickAgain()).toHaveBeenCalledWith({ top: 500, behavior: 'smooth' })
  })

  it('jumps without animation when the visitor prefers reduced motion', async () => {
    viewport({ phone: true, reducedMotion: true })
    expect(await clickAgain()).toHaveBeenCalledWith({ top: 428, behavior: 'auto' })
  })
})
