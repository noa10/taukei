import test from 'node:test'
import assert from 'node:assert/strict'
import { chapterProgress, beatProgress } from '../src/scene-reveals.js'

test('each Tauke chapter is position driven, bounded, and reversible', () => {
  const chapters = ['register','rounds','pickup','dockets','checklist','sales','inclusions','tear']
  for (const height of [390, 844, 900]) {
    for (const kind of chapters) {
      const at = y => chapterProgress(kind, 400-y, 325, height, y)
      assert.equal(at(-2000), 0)
      assert.equal(at(2000), 1)
      const positions = [0,60,110,180,240,290,390,480,600,720]
      const passes = positions.map(at)
      assert(passes.some(n => n > 0 && n < 1), kind)
      assert.deepEqual([...positions].reverse().map(at), [...passes].reverse())
      assert(passes.every((n,i) => i===0 || n >= passes[i-1]))
    }
  }
})

test('sitewide cues hold their value at a given position and stagger by card order', () => {
  for (const vh of [390, 900]) {
    const at = (y, order = 0) => beatProgress(370 - y, 220, vh, order)
    assert.equal(at(-2000), 0)
    assert.equal(at(2000), 1)
    const middle = 370 + 220 * .18 - vh * .94 + Math.max(100, vh * .46) * .5
    assert(at(middle, 0) > at(middle, 1))
    assert(at(middle, 1) > at(middle, 2))
    assert.equal(at(middle, 3), at(middle, 7))
    const inputs = [-1000, middle-20, middle, middle+20, 2000]
    assert.deepEqual([...inputs].reverse().map(y=>at(y)), inputs.map(y=>at(y)).reverse())
  }
})
