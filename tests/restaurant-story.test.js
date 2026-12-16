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
  assert.match(home, /Illustrative restaurant scene &amp; register/)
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

test('counter worked example labels simulated UI and preserves manual payment verification', () => {
  const [, demo] = counter.match(/<figure class="product-art counter-art table-workspace">([\s\S]+?)<\/figure>/)
  assert.match(demo, /Illustrative Tauke POS · Table 5/)
  assert.deepEqual([...demo.matchAll(/<li>.*?<b>RM(\d+)\.00<\/b><\/li>/g)].map(m => +m[1]), [60,15,10])
  assert.match(demo, /Total to collect<\/span><strong>RM85\.00/)
  assert.match(counter, /merchant account before treating the bill as settled/)
})
