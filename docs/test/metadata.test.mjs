import assert from 'node:assert/strict'
import { glob, readFile } from 'node:fs/promises'
import { test } from 'node:test'

const buildDir = new URL('../dist/client/', import.meta.url)
const characterCount = html => Array.from(html.trim().replace(/&(?:#x[\da-f]+|#\d+|[a-z]+);/gi, ' ')).length

test('prerendered pages have unique titles and descriptions within the SEO audit length limits', async () => {
  const pages = await Array.fromAsync(glob('**/index.html', { cwd: buildDir }))
  assert.ok(pages.includes('index.html'), 'Missing prerendered homepage')

  const titles = new Set()
  const descriptions = new Set()

  for (const page of pages) {
    const html = await readFile(new URL(page, buildDir), 'utf8')
    const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/)?.[1]
    assert.ok(head, `Missing HTML head in ${page}`)

    const titleTags = [...head.matchAll(/<title>([^<]*)<\/title>/g)]
    assert.equal(titleTags.length, 1, `Expected one title in ${page}`)
    const title = titleTags[0][1].trim()
    assert.ok(title && characterCount(title) <= 60, `Invalid title length in ${page}: ${title}`)
    assert.ok(!titles.has(title), `Duplicate title in ${page}: ${title}`)
    titles.add(title)

    const descriptionTags = [...head.matchAll(/<meta\b[^>]*\bname="description"[^>]*>/g)]
    assert.equal(descriptionTags.length, 1, `Expected one meta description in ${page}`)
    const description = descriptionTags[0][0].match(/\bcontent="([^"]*)"/)?.[1]?.trim()
    assert.ok(description && characterCount(description) >= 70, `Invalid meta description length in ${page}: ${description}`)
    assert.ok(!descriptions.has(description), `Duplicate meta description in ${page}: ${description}`)
    descriptions.add(description)
  }
})
