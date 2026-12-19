import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { defaultSiteUrl, sitePages } from '../src/seo/pages.js'
import { robotsTxt, sitemapXml, withPageHead } from '../src/seo/pageHead.js'

// Gives every page its own HTML file with its own head, so each address answers 200 with the right title and preview:
// /orob-desk is served from orob-desk.html on Cloudflare Pages (and on GitHub Pages). Unknown addresses get 404.html,
// which both hosts serve with a real 404 status; the app then shows its Not found page. Also writes sitemap.xml and robots.txt.
export function sitePagesPlugin(env) {
  const siteUrl = (env.VITE_SITE_URL || defaultSiteUrl).trim()
  const showConsumerApp = (env.VITE_SHOW_CONSUMER_APP || 'true').trim().toLowerCase() !== 'false'
  const pages = sitePages({ showConsumerApp })
  const home = pages.find((page) => page.path === '/')
  let outDir = 'dist'

  return {
    name: 'xaurum-site-pages',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    transformIndexHtml(html) {
      return withPageHead(html, home, siteUrl, { keepMarkers: true })
    },
    closeBundle() {
      const template = readFileSync(join(outDir, 'index.html'), 'utf-8')
      for (const page of pages) {
        const file = page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`
        writeFileSync(join(outDir, file), withPageHead(template, page, siteUrl))
      }
      writeFileSync(join(outDir, '404.html'), withPageHead(template, null, siteUrl))
      writeFileSync(join(outDir, 'sitemap.xml'), sitemapXml(pages, siteUrl))
      writeFileSync(join(outDir, 'robots.txt'), robotsTxt(siteUrl))
    },
  }
}
