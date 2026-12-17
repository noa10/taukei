import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import config from '../site.config.js'
import { pages, productRoutes } from '../src/pages.js'
import { render } from '../src/template.js'

const site = new Map(Object.entries(pages).map(([route, page]) => [
  route,
  render(readFileSync(new URL('../' + page.file, import.meta.url), 'utf8'), config, route),
]))

test('all six static entry pages have unique titles, descriptions and canonical URLs', () => {
  assert.equal(site.size, 6)
  const titles = new Set(), descriptions = new Set()
  for (const [route, html] of site) {
    assert.doesNotMatch(html, /{{/)
    assert.match(html, /<main id="main" tabindex="-1">/)
    assert.equal((html.match(/<h1\b/g) || []).length, 1)
    titles.add(html.match(/<title>([^<]*)<\/title>/)?.[1])
    descriptions.add(html.match(/name="description" content="([^"]*)"/)?.[1])
    assert.ok(html.includes('<link rel="canonical" href="' + new URL(route, config.canonical).href + '">'))
  }
  assert.equal(titles.size, 6)
  assert.equal(descriptions.size, 6)
  assert(!titles.has(undefined) && !descriptions.has(undefined))
})

test('every internal link, including nested and cross-page fragments, resolves before JavaScript', () => {
  let linkCount = 0
  for (const [route, html] of site) {
    for (const m of html.matchAll(/<a [^>]*href="([^"]+)"/g)) {
      const url = new URL(m[1], new URL(route, config.canonical))
      if (url.origin !== new URL(config.canonical).origin) continue
      if (url.pathname === '/tauke-pos.css') {
        assert.equal(route, '/design-language/')
        assert.equal(url.hash, '')
        const css = readFileSync(new URL('../public' + url.pathname, import.meta.url), 'utf8')
        assert.match(css, /\.pos-ticket \{/)
        continue
      }
      if (url.pathname === '/mad-krapow-pos-table-board.webp') {
        assert.equal(route, '/counter-table/')
        assert.equal(url.hash, '')
        const screenshot = readFileSync(new URL('../public' + url.pathname, import.meta.url))
        assert.equal(screenshot.toString('ascii', 8, 16), 'WEBPVP8L')
        continue
      }
      const destination = site.get(url.pathname)
      assert.ok(destination, route + ' links to a missing route: ' + url.pathname)
      if (url.hash) assert.ok(destination.includes('id="' + url.hash.slice(1) + '"'), route + ' links to a missing fragment: ' + url.hash)
      linkCount++
    }
  }
  assert(linkCount >= 50)
})

test('all pages retain a usable native product disclosure and current-place indication', () => {
  for (const [route, html] of site) {
    assert.match(html, /<nav[^>]+aria-label="Main"/)
    assert.match(html, /<nav[^>]+aria-label="Explore Tauke"/)
    assert.match(html, /<details class="compact-nav" id="menu-compact">\s*<summary class="menu-toggle"/)
    for (const id of ['product-wide', 'product-compact']) {
      assert.ok(html.includes('<details id="' + id + '" class="product-nav'))
      assert.ok(html.includes('<summary aria-controls="' + id + '-links">Product</summary>'))
      assert.ok(html.includes('id="' + id + '-links"'))
    }
    for (const product of productRoutes) assert.ok(html.includes('href="' + product + '"'))
    assert.ok(html.includes('href="' + route + '"') && html.includes('aria-current="page"'))
    assert.doesNotMatch(html, /\.env\b|worktree|<form\b/i)
    if (!['/','/counter-table/'].includes(route)) assert.doesNotMatch(html, /\bMad Krapow\b/i)
    assert.ok(html.includes(config.email))
  }
})

test('all nested review pages support an email-only contact configuration', () => {
  for (const [route, page] of Object.entries(pages).filter(([r]) => r !== '/')) {
    const html = render(readFileSync(new URL('../' + page.file, import.meta.url), 'utf8'), { ...config, whatsapp: '' }, route)
    assert.doesNotMatch(html, /https:\/\/wa\.me\/|Chat on WhatsApp/)
    assert.equal((html.match(/href="mailto:/g) || []).length, 4)
  }
})
