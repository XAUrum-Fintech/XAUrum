import { legalName, notFoundPage, pageUrl, shareImage, siteName } from './pages.js'

// Builds the <head> tags each built HTML file carries, so link previews and crawlers that do not run scripts
// still see the right title, description, canonical address, share image and structured data for that page.
// Runs in Node at build time (vite.config.js) and in tests.
export const headStart = '<!-- page-head -->'
export const headEnd = '<!-- /page-head -->'

function escape(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export function structuredData(page, siteUrl) {
  const organization = {
    '@type': 'Organization',
    '@id': `${pageUrl(siteUrl, '/')}#organization`,
    name: siteName,
    legalName,
    url: pageUrl(siteUrl, '/'),
    logo: pageUrl(siteUrl, '/icon-512.png'),
    email: 'contact@xaurum.in',
  }
  const graph = [organization, { '@type': 'WebSite', name: siteName, url: pageUrl(siteUrl, '/'), publisher: { '@id': organization['@id'] } }]
  if (page.app) {
    graph.push({
      '@type': 'MobileApplication',
      name: page.app.name,
      url: pageUrl(siteUrl, page.path),
      description: page.description,
      operatingSystem: 'Android, iOS',
      applicationCategory: 'FinanceApplication',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
      sameAs: page.app.stores,
      publisher: { '@id': organization['@id'] },
    })
  }
  return { '@context': 'https://schema.org', '@graph': graph }
}

// `page` is one of sitePages(), or null for the 404 page.
export function renderPageHead(page, siteUrl) {
  const { title, description } = page || notFoundPage
  const image = pageUrl(siteUrl, shareImage.path)
  const lines = [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}">`,
    page ? `<link rel="canonical" href="${escape(pageUrl(siteUrl, page.path))}">` : '<meta name="robots" content="noindex">',
    '<meta property="og:type" content="website">',
    `<meta property="og:site_name" content="${siteName}">`,
    '<meta property="og:locale" content="en_IN">',
    `<meta property="og:title" content="${escape(title)}">`,
    `<meta property="og:description" content="${escape(description)}">`,
    ...(page ? [`<meta property="og:url" content="${escape(pageUrl(siteUrl, page.path))}">`] : []),
    `<meta property="og:image" content="${escape(image)}">`,
    `<meta property="og:image:width" content="${shareImage.width}">`,
    `<meta property="og:image:height" content="${shareImage.height}">`,
    `<meta property="og:image:alt" content="${escape(shareImage.alt)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${escape(title)}">`,
    `<meta name="twitter:description" content="${escape(description)}">`,
    `<meta name="twitter:image" content="${escape(image)}">`,
    ...(page ? [`<script type="application/ld+json">${JSON.stringify(structuredData(page, siteUrl)).replace(/</g, '\\u003c')}</script>`] : []),
  ]
  return lines.join('\n    ')
}

// Swaps the marked block in index.html for this page's head. keepMarkers leaves the markers in place, so the built
// index.html can be used again as the template for the other pages.
export function withPageHead(html, page, siteUrl, { keepMarkers = false } = {}) {
  const start = html.indexOf(headStart)
  const end = html.indexOf(headEnd)
  if (start === -1 || end === -1) {
    throw new Error('index.html is missing the <!-- page-head --> block')
  }
  const head = renderPageHead(page, siteUrl)
  const block = keepMarkers ? `${headStart}\n    ${head}\n    ${headEnd}` : head
  return `${html.slice(0, start)}${block}${html.slice(end + headEnd.length)}`
}

export function sitemapXml(pages, siteUrl) {
  const urls = pages.map((page) => `  <url><loc>${escape(pageUrl(siteUrl, page.path))}</loc></url>`)
  return ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...urls, '</urlset>', ''].join('\n')
}

export function robotsTxt(siteUrl) {
  return ['User-agent: *', 'Allow: /', '', `Sitemap: ${pageUrl(siteUrl, '/sitemap.xml')}`, ''].join('\n')
}
