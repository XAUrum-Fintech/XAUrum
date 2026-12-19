import { defaultSiteUrl, pageUrl } from '@/seo/pages'

export const siteUrl = (import.meta.env.VITE_SITE_URL || defaultSiteUrl).trim()

function setContent(doc, selector, value) {
  doc.querySelector(selector)?.setAttribute('content', value)
}

// Keeps the head in step as the visitor moves between pages, matching what the build wrote into each page's HTML file.
// Pages outside the site's list (the Not found page) get no canonical address.
export function applyPageHead({ title, description }, path, { indexable = true, doc = document } = {}) {
  doc.title = title
  setContent(doc, 'meta[name="description"]', description)
  setContent(doc, 'meta[property="og:title"]', title)
  setContent(doc, 'meta[name="twitter:title"]', title)
  setContent(doc, 'meta[property="og:description"]', description)
  setContent(doc, 'meta[name="twitter:description"]', description)

  let canonical = doc.querySelector('link[rel="canonical"]')
  if (!indexable) {
    canonical?.remove()
    return
  }
  if (!canonical) {
    canonical = doc.createElement('link')
    canonical.setAttribute('rel', 'canonical')
    doc.head.appendChild(canonical)
  }
  canonical.setAttribute('href', pageUrl(siteUrl, path))
  setContent(doc, 'meta[property="og:url"]', pageUrl(siteUrl, path))
}
