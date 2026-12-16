import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import config from '../site.config.js'
import { pages } from '../src/pages.js'
import { render } from '../src/template.js'

const read = path => readFileSync(new URL('../' + path, import.meta.url))

test('the two SVGs retain the selected artwork bytes and contain no active content', () => {
  const sources = [
    ['src/media/tauke-receipt-logo.svg', 'feb415f5bf34fed91033ca215ec611674cf3c3a9f3e54c5900bd0ab8bc5a78c5'],
    ['public/tauke-receipt-icon.svg', 'c3a813233e2619e87759aa1e652ad9369a48d755db70aaf1198a924e7eb898e4'],
  ]
  for (const [path, expected] of sources) {
    const bytes = read(path)
    assert.equal(createHash('sha256').update(bytes).digest('hex'), expected)
    const svg = bytes.toString('utf8')
    assert.doesNotMatch(svg, /<\?|<!|<(?:script|style|foreignObject|image|use|a|animate)\b|\b(?:on[a-z]+|href|src|style)\s*=|url\s*\(/i)
    assert.match(svg, /<title id="Tauke-Receipt-(Logo|Icon)-title">Tauke<\/title>/)
  }
})

test('every page shows both accessible home links, the selected favicon and the new share card', () => {
  for (const [route, info] of Object.entries(pages)) {
    const html = render(read(info.file).toString('utf8'), config, route)
    assert.equal((html.match(/aria-label="Tauke home"/g) || []).length, 2)
    assert.equal((html.match(/src="\/src\/media\/tauke-receipt-logo\.svg"/g) || []).length, 2)
    assert.match(html, /rel="icon" href="\/tauke-receipt-icon\.svg" type="image\/svg\+xml"/)
    assert.ok(html.includes('property="og:image" content="' + new URL('tauke-receipt-social.jpg', config.canonical).href + '"'))
    assert.doesNotMatch(html, /favicon\.svg|wordmark\.svg|tauke-counter\.jpg/)
    if (route === '/') assert.match(html, /class="rail">\s*<img src="\/tauke-receipt-icon\.svg"/)
  }
  const photo = read('public/tauke-receipt-social.jpg')
  assert.equal(photo.readUInt16BE(0), 0xffd8)
  assert.equal(photo.readUInt16BE(photo.length - 2), 0xffd9)
})
