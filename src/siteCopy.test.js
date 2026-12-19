import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..')

// Every file whose text can reach a visitor: page and component sources, the data and head modules, index.html and the static pages.
function siteFiles(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      siteFiles(full, files)
    } else if (/\.(vue|html|js)$/.test(entry) && !entry.endsWith('.test.js') && !full.includes('/testing/')) {
      files.push(full)
    }
  }
  return files
}

const files = [...siteFiles(join(repoRoot, 'src')), ...siteFiles(join(repoRoot, 'public')), join(repoRoot, 'index.html')]

describe('site copy', () => {
  it('never says "dealer" or "dealing desk"', () => {
    for (const file of files) {
      expect(readFileSync(file, 'utf-8'), file).not.toMatch(/dealer|dealing desk/i)
    }
  })

  it('never uses an em dash', () => {
    for (const file of files) {
      expect(readFileSync(file, 'utf-8'), file).not.toContain('\u2014')
    }
  })
})
