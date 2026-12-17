import test from 'node:test'
import assert from 'node:assert/strict'
import { chapterProgress } from '../src/scene-reveals.js'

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
