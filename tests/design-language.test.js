import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import config from '../site.config.js'
import { render } from '../src/template.js'

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
const html = render(read('design-language/index.html'), config, '/design-language/')

test('the visual palette and design.md match shared tokens', () => {
  const swatches = [...html.matchAll(/var\(--color-(\w+)\)" aria-hidden="true"><\/div><h3>[^<]+<\/h3><code>(#[\da-f]+)<\/code>/gi)]
  assert.equal(swatches.length, 6)
  for (const [, token, hex] of swatches) {
    assert.match(read('src/style.css'), new RegExp('--color-' + token + ': ' + hex + ';', 'i'))
    assert.ok(read('design.md').includes('--color-' + token) && read('design.md').includes(hex))
  }
})

test('the design guide has an index, status examples and shared footer link', () => {
  assert.match(html, /aria-label="On this page"/)
  for (const id of ['foundations','color','typography','components','motion','content']) {
    assert.ok(html.includes('href="#' + id + '"') && html.includes('id="' + id + '"'))
  }
  assert.match(html, /href="\/design-language\/" aria-current="page">Design language/)
  assert.match(html, /<summary>What does planned mean\?<\/summary>/)
  assert.match(html, /foodpanda and ShopeeFood are planned/)
})
