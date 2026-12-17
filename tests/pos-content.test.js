import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import config from '../site.config.js'
import { pages } from '../src/pages.js'
import { render } from '../src/template.js'

const read = route => render(readFileSync(new URL('../' + pages[route].file, import.meta.url), 'utf8'), config, route)
const body = page => page.slice(page.indexOf('<main'), page.indexOf('</main>'))

test('table ordering and a screen status are not treated as proof of QR payment', () => {
  for (const route of ['/', '/counter-table/']) {
    const page = body(read(route))
    assert.match(page, /proof the money arrived/)
    assert.match(page, /check the amount in your restaurant’s merchant account before treating the bill as settled/i)
    assert.doesNotMatch(page, /guest’s confirmation can mark an order paid|automatically verifies.*(?:bank|QR)/i)
  }
})

test('the counter copy covers opening, unpaid rounds, reopening and QR replacement', () => {
  const page = body(read('/counter-table/'))
  for (const text of ['Open a table', 'unpaid rounds', 'reopen it', 'the old code no longer works']) {
    assert.ok(page.includes(text), text)
  }
})

test('direct ordering keeps channel pauses and promotions scoped to the example', () => {
  const page = body(read('/direct-ordering/'))
  assert.match(page, /pause an enabled direct ordering channel without stopping dine-in/)
  assert.match(page, /see their order history/)
  assert.match(page, /Example promotion:[^]*?RM5 off a pickup order with a RM40 minimum spend[^]*?not a live offer/)
  assert.match(page, /Scheduled orders:[^]*?only for the ordering options your setup supports/)
})

test('the closing example reconciles the same illustrative amounts, with human checks', () => {
  const page = body(read('/kitchen-reports/'))
  const sales = [...page.matchAll(/<dd>RM(\d+\.\d{2})<\/dd>/g)].map(m => Number(m[1]))
  assert.deepEqual(sales, [85, 15])
  assert.ok(page.includes('<strong>RM' + sales.reduce((a,b) => a + b, 0).toFixed(2) + '</strong>'))
  assert.match(page, /RM85 cash[^]*?matched a QR transfer of RM15 in the restaurant’s merchant account/)
  assert.match(page, /check the job status[^]*?look for the ticket before reprinting/)
  assert.match(page, /optional merchant app[^]*?verified the setup[^]*?order queue[^]*?Preparing or Ready/)
})

test('setup separates the core, optional work and gated providers', () => {
  const page = body(read('/setup/'))
  const scope = page.slice(page.indexOf('class="inclusion-grid setup-scope"'), page.indexOf('</section>', page.indexOf('class="inclusion-grid setup-scope"')))
  const cards = [...scope.matchAll(/<article[^>]*><h3>([^<]*)<\/h3>(.*?)<\/article>/gs)]
  assert.deepEqual(cards.map(m => m[1]), ['The core', 'Optional add-ons', 'Needs approval'])
  for (const [, title, content] of cards) {
    if (title === 'Needs approval') assert.match(content, /Online cards or FPX[^]*?Lalamove[^]*?GrabFood/)
    else assert.doesNotMatch(content, /\b(?:FPX|Lalamove|GrabFood)\b/)
  }
  assert.match(page, /sample orders on the tills and phones your team will use/)
  assert.deepEqual(Object.keys(pages).sort(), ['/','/counter-table/','/design-language/','/direct-ordering/','/kitchen-reports/','/setup/'])
})

test('direct ordering separates restaurant-owned checkout from courier delivery and fees', () => {
  const home = body(read('/'))
  const direct = body(read('/direct-ordering/'))
  const setup = body(read('/setup/'))
  assert.match(home, /Your restaurant\. Your domain\. Your orders\./)
  assert.match(home, /href="\/direct-ordering\/#own-delivery"/)
  assert.match(direct, /id="own-delivery"/)
  assert.match(direct, /GrabFood, foodpanda or ShopeeFood/)
  assert.match(direct, /No marketplace commission on direct orders[^]*?Lalamove delivery charges and any online payment processing fees still apply/)
  assert.match(setup, /ordering website on your restaurant's own domain/)
  assert.match(setup, /Optional courier for orders placed on your website/)
})
test('delivery logos distinguish active marketplace, courier and roadmap', () => {
  for (const route of ['/', '/direct-ordering/']) {
    const page = body(read(route))
    const section = page.slice(page.indexOf('id="delivery-platforms"'), page.indexOf('</section>', page.indexOf('id="delivery-platforms"')))
    const cards = [...section.matchAll(/<h3>([^<]+)<\/h3>\s*<p class="delivery-status" data-status="([^"]+)">([^<]+)/g)]
    assert.deepEqual(cards.map(([,name,state]) => [name,state]), [
      ['GrabFood','supported'], ['Lalamove','courier'], ['foodpanda','planned'], ['ShopeeFood','planned'],
    ])
    assert.equal([...section.matchAll(/src="\/delivery-platforms\//g)].length, 4)
    assert.equal([...section.matchAll(/Not available today/g)].length, 2)
  }
  assert.match(body(read('/setup/')), /foodpanda and ShopeeFood integrations are planned and not available today/)
})
