import { beforeEach, describe, expect, it } from 'vitest'
import { applyPageHead } from '@/seo/clientHead'

describe('applyPageHead', () => {
  beforeEach(() => {
    document.head.innerHTML = '<meta name="description" content=""><meta property="og:url" content=""><meta property="og:title" content="">'
  })

  it('sets the title, description and canonical address of a page', () => {
    applyPageHead({ title: 'orob Desk | Xaurum Fintech', description: 'Desk' }, '/orob-desk')
    expect(document.title).toBe('orob Desk | Xaurum Fintech')
    expect(document.querySelector('meta[name="description"]').content).toBe('Desk')
    expect(document.querySelector('meta[property="og:title"]').content).toBe('orob Desk | Xaurum Fintech')
    expect(document.querySelector('link[rel="canonical"]').href).toBe('https://xaurum.in/orob-desk')
    expect(document.querySelector('meta[property="og:url"]').content).toBe('https://xaurum.in/orob-desk')
  })

  it('drops the canonical address on the Not found page', () => {
    applyPageHead({ title: 'Home', description: 'Home' }, '/')
    applyPageHead({ title: 'Page not found | Xaurum Fintech', description: 'Missing' }, '/nope', { indexable: false })
    expect(document.querySelector('link[rel="canonical"]')).toBeNull()
  })
})
