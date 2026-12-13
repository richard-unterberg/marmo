import assert from 'node:assert/strict'
import { glob, readFile } from 'node:fs/promises'
import { test } from 'node:test'

const buildDir = new URL('../dist/client/', import.meta.url)
const siteUrl = new URL('https://richard-unterberg.github.io/marmo/')

const readCanonicalLinks = async page => {
  const html = await readFile(new URL(page, buildDir), 'utf8')
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/)?.[1]
  assert.ok(head, `Missing HTML head in ${page}`)

  return [...head.matchAll(/<link\b[^>]*\brel="canonical"[^>]*>/g)].map(([link]) =>
    link.match(/\bhref="([^"]*)"/)?.[1],
  )
}

test('prerendered docs pages have exactly one canonical URL in the head', async () => {
  const pages = await Array.fromAsync(glob('**/index.html', { cwd: buildDir }))
  assert.ok(pages.includes('index.html'), 'Missing prerendered homepage')

  for (const page of pages) {
    const expectedUrl = new URL(page.replace(/index\.html$/, ''), siteUrl).href
    assert.deepEqual(await readCanonicalLinks(page), [expectedUrl], page)
  }
})

test('the 404 page has no canonical URL', async () => {
  assert.deepEqual(await readCanonicalLinks('404.html'), [])
})
