import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { JSDOM } from 'jsdom'
import { describe, expect, it } from 'vitest'
import { siteDetails } from '@/data/siteDetails'
import { legalName, sitePages } from '@/seo/pages'
import { robotsTxt, sitemapXml, withPageHead } from '@/seo/pageHead'

const indexHtml = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../../index.html'), 'utf-8')
const siteUrl = 'https://xaurum.in'
const pages = sitePages()
const page = (path) => pages.find((candidate) => candidate.path === path)
const headOf = (html) => new JSDOM(html).window.document

describe('per-page HTML head', () => {
  it('gives the home page a descriptive title, canonical address, share image and company data', () => {
    const doc = headOf(withPageHead(indexHtml, page('/'), siteUrl))
    expect(doc.title).toBe("Software for India's gold and silver trade | Xaurum Fintech")
    expect(doc.querySelector('link[rel="canonical"]').href).toBe('https://xaurum.in/')
    expect(doc.querySelector('meta[property="og:url"]').content).toBe('https://xaurum.in/')
    expect(doc.querySelector('meta[property="og:image"]').content).toBe('https://xaurum.in/og-image.png')
    expect(doc.querySelector('meta[name="twitter:image"]').content).toBe('https://xaurum.in/og-image.png')
    const data = JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent)
    const organization = data['@graph'].find((item) => item['@type'] === 'Organization')
    expect(organization).toMatchObject({ name: 'Xaurum Fintech', legalName: siteDetails.legalName, url: 'https://xaurum.in/' })
    expect(data['@graph'].some((item) => item['@type'] === 'MobileApplication')).toBe(false)
    expect(doc.documentElement.innerHTML).not.toContain('page-head')
  })

  it("gives each page its own title, description and address", () => {
    for (const { path, title, description } of pages) {
      const doc = headOf(withPageHead(indexHtml, page(path), siteUrl))
      expect(doc.title, path).toBe(title)
      expect(doc.querySelector('meta[name="description"]').content, path).toBe(description)
      expect(doc.querySelector('meta[property="og:title"]').content, path).toBe(title)
      expect(doc.querySelector('link[rel="canonical"]').href, path).toBe(`https://xaurum.in${path}`)
      expect(doc.querySelectorAll('title'), path).toHaveLength(1)
    }
  })

  it('describes the orob app as a free mobile app on its page', () => {
    const doc = headOf(withPageHead(indexHtml, page('/orob'), siteUrl))
    const data = JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent)
    expect(data['@graph'].find((item) => item['@type'] === 'MobileApplication')).toMatchObject({
      name: 'orob',
      operatingSystem: 'Android, iOS',
      offers: { price: '0', priceCurrency: 'INR' },
      sameAs: ['https://apps.apple.com/app/id6768894477', 'https://play.google.com/store/apps/details?id=com.orob.mobile'],
    })
  })

  it('marks the 404 page noindex, without a canonical address', () => {
    const doc = headOf(withPageHead(indexHtml, null, siteUrl))
    expect(doc.title).toBe('Page not found | Xaurum Fintech')
    expect(doc.querySelector('meta[name="robots"]').content).toBe('noindex')
    expect(doc.querySelector('link[rel="canonical"]')).toBeNull()
  })

  it('uses one title separator everywhere', () => {
    for (const { title } of pages) {
      expect(title).toMatch(/^[^|·]+ \| Xaurum Fintech$/)
    }
  })

  it('keeps the legal name in step with the site details', () => {
    expect(legalName).toBe(siteDetails.legalName)
  })
})

describe('sitemap and robots file', () => {
  it('lists every page, and only those', () => {
    const xml = sitemapXml(pages, siteUrl)
    expect([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1])).toEqual([
      'https://xaurum.in/',
      'https://xaurum.in/orob',
      'https://xaurum.in/orob-desk',
      'https://xaurum.in/orob-sync',
      'https://xaurum.in/company',
      'https://xaurum.in/support',
    ])
  })

  it('drops the orob page when the consumer app is hidden', () => {
    expect(sitemapXml(sitePages({ showConsumerApp: false }), siteUrl)).not.toContain('https://xaurum.in/orob<')
  })

  it('points crawlers at the sitemap', () => {
    expect(robotsTxt('https://xaurum.in/')).toContain('Sitemap: https://xaurum.in/sitemap.xml')
  })
})
