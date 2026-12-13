import test from 'node:test'
import assert from 'node:assert/strict'
import { createBattle } from '../game/src/battle-state.js'
import { keyToTile, manhattan } from '../game/src/grid.js'
import { hasLineOfSight } from '../game/src/line-of-sight.js'

test('sight is reciprocal on all 108² pairs and ruins interrupt a ray', () => {
  const s = createBattle()
  const tiles = Array.from({ length: 108 }, (_, k) => keyToTile(k))
  for (const a of tiles) for (const b of tiles) {
    const visible = hasLineOfSight(s, a, b)
    assert.equal(visible, hasLineOfSight(s, b, a))
    if (manhattan(a, b) <= 1) assert.ok(visible)
  }
  assert.equal(hasLineOfSight(s, { x: 0, y: 3 }, { x: 3, y: 3 }), false)
})
