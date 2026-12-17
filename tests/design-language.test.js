import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import config from '../site.config.js'
import { render } from '../src/template.js'

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
const html = render(read('design-language/index.html'), config, '/design-language/')

test('the visual palette and design.md match shared tokens', () => {
  assert.match(read('src/style.css'), /@import "\.\.\/public\/tauke-pos\.css";/)
  const shared = read('public/tauke-pos.css')
  const swatches = [...html.matchAll(/var\(--color-(\w+)\)" aria-hidden="true"><\/div><h3>[^<]+<\/h3><code>(#[\da-f]+)<\/code>/gi)]
  assert.equal(swatches.length, 6)
  for (const [, token, hex] of swatches) {
    assert.match(shared, new RegExp('--color-' + token + ': ' + hex + ';', 'i'))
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

test('the downloadable CSS includes every register class and token used in the examples', () => {
  const css = read('public/tauke-pos.css')
  assert.match(html, /href="\/tauke-pos\.css" download/)
  assert.doesNotMatch(css, /@import|url\(/)
  const classes = new Set([...html.matchAll(/class="([^"]+)"/g)]
    .flatMap(match => match[1].split(/\s+/)).filter(name => name.startsWith('pos-')))
  for (const name of classes) assert.ok(css.includes('.' + name), name)
  const consumers = [css, read('src/style.css'), read('src/design-language.css'), html]
  for (const source of consumers) {
    for (const [, token] of source.matchAll(/var\((--pos-[\w-]+)/g)) {
      assert.ok(css.includes(token + ':'), token)
    }
  }
})

test('ticket views are readable before enhancement and share Table 5 amounts', () => {
  for (const id of ['bill', 'kitchen', 'receipt']) {
    assert.ok(html.includes('aria-controls="view-' + id + '"'))
    assert.ok(html.includes('id="view-' + id + '" class="pos-ticket">'))
  }
  for (const id of [104,105,106]) assert.ok(html.includes('#' + id + ' · '))
  const amounts = [...html.matchAll(/<span class="pos-amount">RM(\d+)\.00<\/span>/g)]
    .map(match => Number(match[1]))
  assert.deepEqual(amounts, [60,15,10,85, 60,15,10,85, 85, 60,15,10,85])
  assert.ok(html.includes('&gt;RM85.00&lt;/span&gt;'))
})

test('published contrast figures follow the actual palette', () => {
  const palette = Object.fromEntries([...read('public/tauke-pos.css').matchAll(/--([\w-]+): #([\da-f]{6});/g)]
    .map(([, name, hex]) => [name, hex]))
  palette.white = 'ffffff'
  function luminance(name) {
    const channels = palette[name].match(/../g).map(channel => parseInt(channel, 16) / 255)
    const [r,g,b] = channels.map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
    return .2126 * r + .7152 * g + .0722 * b
  }
  const pairs = [
    ['color-ink', 'color-cream'], ['muted-ink', 'color-paper'], ['white', 'color-pandan'],
    ['color-ink', 'color-mint'], ['pos-pending', 'pos-pending-bg'], ['pos-error', 'pos-error-bg'],
  ]
  const ratios = pairs.map(pair => {
    const [low, high] = pair.map(luminance).sort((a,b) => a - b)
    const ratio = (high + .05) / (low + .05)
    assert.ok(ratio >= 4.5, pair.join(' on '))
    return ratio.toFixed(1)
  })
  assert.deepEqual([...html.matchAll(/<td>([\d.]+):1<\/td>/g)].map(match => match[1]), ratios)
})
