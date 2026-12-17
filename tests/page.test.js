import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import config from '../site.config.js'
import { render } from '../src/template.js'

const template = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
const build = overrides => render(template, { ...config, ...overrides })
const links = html => Array.from(html.matchAll(/<a [^>]*href="([^"]+)"/g), m => m[1])

test('the static HTML contains all enquiry destinations and encodes the draft once', () => {
  const message = 'Hi! Table 5 & 6? 50% + RM10. I’m interested.'
  const page = build({ whatsapp: '60123456789', message })
  const chat = links(page).filter(link => link.startsWith('https://wa.me/'))
  assert.equal(chat.length, 4) // Two responsive mastheads, the hero and the closing CTA.
  for (const link of chat) assert.equal(link, 'https://wa.me/60123456789?text=' + encodeURIComponent(message))
  assert.deepEqual(links(page).filter(link => link.startsWith('mailto:')),
    Array(3).fill('mailto:' + config.email + '?subject=' + encodeURIComponent(config.subject)))
})

test('removing the number gives every responsive placement a primary email action', () => {
  const page = build({ whatsapp: '' })
  assert.doesNotMatch(page, /wa\.me|whatsapp|in chat/i)
  assert.equal(page.match(/class="action primary" href="mailto:/g).length, 4)
  assert.equal(links(page).filter(link => link.startsWith('mailto:')).length, 5)
  assert.throws(() => build({ whatsapp: '+60 1234' }), /digits only/)
})

test('the offline link points into the answer instead of the disclosure itself', () => {
  const page = build()
  assert.ok(links(page).includes('#offline'))
  assert.match(page, /<details>\s*<summary>[^<]*<\/summary>\s*<p id="offline" tabindex="-1">/)
})

test('five static scenes, three receipts and matching totals are present before JS runs', () => {
  const page = build()
  assert.doesNotMatch(page, /{{/)
  assert.equal(page.match(/class="step"/g).length, 5)
  const amounts = [...page.matchAll(/class="slip".*?<strong>RM([\d.]+)<\/strong>/g)].map(m => Number(m[1]))
  assert.deepEqual(amounts, [60, 15, 10])
  const total = amounts.reduce((a, b) => a + b)
  assert.equal(page.split('Total due<strong>RM' + total + '.00').length - 1, 1)
  assert.match(page, /alt="Mad Krapow POS table board\. Demo Table 5 has three unpaid orders totalling RM85\."/)
  for (const link of links(page).filter(link => link.startsWith('#'))) {
    assert.ok(page.includes('id="' + link.slice(1) + '"'))
  }
})
