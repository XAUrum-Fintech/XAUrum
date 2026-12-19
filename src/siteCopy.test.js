import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { flushPromises, mount } from '@vue/test-utils'
import { JSDOM } from 'jsdom'
import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import App from '@/App.vue'
import { routes } from '@/router'
import { withPageHead } from '@/seo/pageHead'
import { sitePages } from '@/seo/pages'

// The review board's banned wording: no "dealer" or "dealing desk", and no em dash, anywhere a visitor can read.
const bannedWording = /dealer|dealing desk|\u2014/i

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
const indexHtml = readFileSync(join(repoRoot, 'index.html'), 'utf-8')
const siteUrl = 'https://xaurum.in'
const notFoundPath = '/no-such-page'
const paths = [...sitePages().map((page) => page.path), notFoundPath]

// Everything a visitor or a link preview can read from a rendered page: its text, plus the attribute text read aloud or shown on hover.
function readableText(root) {
  const attributes = [...root.querySelectorAll('[alt], [aria-label], [title], [placeholder], meta[content]')].flatMap((element) =>
    ['alt', 'aria-label', 'title', 'placeholder', 'content'].map((name) => element.getAttribute(name) || ''),
  )
  return [root.textContent, ...attributes].join('\n')
}

async function renderedPage(path) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  router.push(path)
  await router.isReady()
  const wrapper = mount(App, { global: { plugins: [router] }, attachTo: document.body })
  await flushPromises()
  const text = readableText(document.body)
  wrapper.unmount()
  return text
}

// The static pages under public/orob are copied verbatim into the build and served as they are, so the files are the output.
function staticPages(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) staticPages(full, files)
    else if (entry.endsWith('.html')) files.push(full)
  }
  return files
}

describe('site copy', () => {
  it.each(paths)('never says "dealer", "dealing desk" or uses an em dash on %s', async (path) => {
    const text = await renderedPage(path)
    expect(text.length).toBeGreaterThan(0)
    expect(text).not.toMatch(bannedWording)
  })

  it.each(paths)('keeps the banned wording out of the HTML head built for %s', (path) => {
    const page = sitePages().find((candidate) => candidate.path === path) || null
    const doc = new JSDOM(withPageHead(indexHtml, page, siteUrl)).window.document
    expect(readableText(doc.documentElement)).not.toMatch(bannedWording)
  })

  it.each(staticPages(join(repoRoot, 'public/orob')))('keeps the banned wording out of the static page %s', (file) => {
    const doc = new JSDOM(readFileSync(file, 'utf-8')).window.document
    expect(readableText(doc.documentElement)).not.toMatch(bannedWording)
  })
})
