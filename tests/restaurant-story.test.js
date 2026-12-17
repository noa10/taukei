import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import config from '../site.config.js'
import { render } from '../src/template.js'

const read = name => readFileSync(new URL('../' + name, import.meta.url))
const page = (name, route = '/') => render(read(name).toString('utf8'), config, route)
const home = page('index.html')
const counter = page('counter-table/index.html', '/counter-table/')

test('restaurant art is decorative and uses local responsive WebP assets only', () => {
  const [, art] = home.match(/<picture class="restaurant-photo">([\s\S]+?)<\/picture>/)
  assert.match(art, /media="\(max-width: 859px\)"/)
  assert.match(art, /alt="" width="1536" height="1024"/)
  assert.match(art, /fetchpriority="high"/)
  const urls = new Set([...art.matchAll(/\/src\/media\/tauke-restaurant-[\w-]+\.webp/g)].map(m => m[0]))
  assert.equal(urls.size, 5)
  for (const file of urls) {
    const bytes = read(file.slice(1))
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF')
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
    assert(bytes.length < 175_000, file + ' is too large')
  }
  assert.match(home, /Illustrative restaurant scene/)
})

test('the browser hands the same unpaid order #104 to the kitchen', () => {
  const map = [...home.matchAll(/<article class="step">([\s\S]*?)<\/article>/g)].map(m => m[1])
  assert.equal(map.length, 5)
  assert.match(map[0], /Order sent <b>RM60\.00<\/b>/)
  assert.match(map[0], /Order #104<\/b><small>Table 5 · Unpaid/)
  assert.match(map[1], /#104 · Table 5<\/b><span class="unpaid">Unpaid/)
  assert.match(map[3], /pays RM85 in cash/)
})

test('home retains three measurable feature links, setup and the offline FAQ', () => {
  const [, cards] = home.match(/<div class="offer-grid feature-grid">([\s\S]+?)<div class="home-practical">/)
  assert.deepEqual([...cards.matchAll(/class="feature-link" href="([^"]+)"/g)].map(m => m[1]),
    ['/counter-table/', '/direct-ordering/', '/kitchen-reports/'])
  assert.match(home, /class="home-practical">[\s\S]*?href="\/setup\/"[\s\S]*?href="#offline"/)
})

function assertWebP(path, lossless = false) {
  const bytes = read(path)
  assert.equal(bytes.toString('ascii', 0, 4), 'RIFF')
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
  assert.equal(bytes.readUInt32LE(4) + 8, bytes.length)
  assert(bytes.length < 80_000, path + ' is too large')
  const chunks = []
  for (let position = 12; position + 8 <= bytes.length;) {
    chunks.push(bytes.toString('ascii', position, position + 4))
    const size = bytes.readUInt32LE(position + 4)
    position += 8 + size + size % 2
    assert(position <= bytes.length)
  }
  assert.deepEqual(chunks, [lossless ? 'VP8L' : 'VP8 '], 'single untagged image: ' + path)
}

test('home and counter show the actual captured interface, clearly identified as demo data', () => {
  assert.match(home, /<img src="\/src\/media\/mad-krapow-pos-overlay\.webp" width="1040" height="770"/)
  assert.match(home, /Mad Krapow POS · Demo data/)
  assert.doesNotMatch(home, /<div class="register"/)
  const [, demo] = counter.match(/<figure class="product-art counter-art table-workspace">([\s\S]+?)<\/figure>/)
  assert.match(demo, /Mad Krapow POS · Demo data/)
  assert.match(demo, /Table 5: RM60 \+ RM15 \+ RM10\. <b>RM85 to collect\.<\/b>/)
  assert.match(demo, /alt="Actual Mad Krapow POS table board with three unpaid orders open on demo Table 5\."/)
  assert.match(demo, /<source media="\(max-width: 540px\)" srcset="\/src\/media\/mad-krapow-pos-phone\.webp" width="780" height="1360"/)
  assert.match(demo, /href="\/mad-krapow-pos-table-board\.webp" target="_blank" rel="noopener"/)
  assert.match(counter, /merchant account before treating the bill as settled/)
  for (const path of ['src/media/mad-krapow-pos-overlay.webp','src/media/mad-krapow-pos-phone.webp','public/mad-krapow-pos-table-board.webp']) assertWebP(path, true)
})

test('pickup and kitchen use responsive illustrative restaurant photos without changing their example workflows', () => {
  for (const [route, kind, example] of [
    ['direct-ordering', 'direct', /pickup-composition[\s\S]+?12:30\u201312:45/],
    ['kitchen-reports', 'kitchen', /kitchen-examples[\s\S]+?Sambal on the side/],
  ]) {
    const html = page(route + '/index.html', '/' + route + '/')
    const [, figure] = html.match(/<figure class="product-art [^"]+ photo-product-art">([\s\S]+?)<\/figure>/)
    assert.match(figure, /alt="" width="1080" height="720"/)
    assert.match(figure, /<figcaption>Illustrative restaurant scene<\/figcaption>/)
    assert.match(figure, example)
    for (const [width, descriptor] of [[600,'600w'],[1080,'1080w']]) {
      const path = 'src/media/tauke-' + kind + '-scene-' + width + '.webp'
      assert(figure.includes('/' + path + ' ' + descriptor))
      assertWebP(path)
    }
  }
})
