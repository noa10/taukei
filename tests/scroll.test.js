import test from 'node:test'
import assert from 'node:assert/strict'
import { glideStep } from '../src/wheel-glide.js'

test('Tauke matches the reference 120px wheel response in both directions', () => {
  const n = 1000 / 60
  assert.equal(Math.round(glideStep(0, 120, n)), 11)
  assert.equal(Math.round(glideStep(120, 0, n)), 109)
  let i = 0, position = 0
  while (Math.round(position) !== 120 && i < 70) {
    position = glideStep(position, 120, n)
    i++
  }
  assert.equal(Math.round(position), 120)
  assert.ok(i * n >= 900 && i * n <= 930)
})

test('wheel easing is invariant to frame splitting and reverses a moving destination', () => {
  assert.ok(Math.abs(glideStep(41, 170, 75) - glideStep(glideStep(41, 170, 25), 170, 50)) < 1e-12)
  assert.ok(glideStep(41, 0, 16) < 41)
  assert.equal(glideStep(41, 0, 0), 41)
})
