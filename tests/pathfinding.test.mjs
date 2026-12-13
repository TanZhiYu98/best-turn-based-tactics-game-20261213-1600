import test from 'node:test'
import assert from 'node:assert/strict'
import { createBattle, unitAt } from '../game/src/battle-state.js'
import { keyToTile, manhattan } from '../game/src/grid.js'
import { moveCost } from '../game/src/terrain-rules.js'
import { findReachable, pathTo } from '../game/src/pathfinding.js'
import { UNIT_CLASSES } from '../game/src/config.js'

test('paths pay terrain cost, respect occupants and cross the channel only at fords', () => {
  const s = createBattle()
  assert.equal(s.terrain.length, 9)
  for (const row of s.terrain) assert.equal(row.length, 12)
  for (const u of s.units) {
    assert.ok(Number.isFinite(moveCost(s, u.x, u.y)))
    assert.equal(unitAt(s, u.x, u.y), u)
    const reach = findReachable(s, u.id)
    for (const [k, n] of reach) {
      const { x, y } = keyToTile(k)
      assert.ok(!unitAt(s, x, y))
      const path = pathTo(reach, x, y)
      let cost = 0
      for (const [i, p] of path.entries()) {
        if (!i) continue
        assert.equal(manhattan(path[i - 1], p), 1)
        assert.equal(unitAt(s, p.x, p.y)?.team ?? u.team, u.team)
        cost += moveCost(s, p.x, p.y)
      }
      assert.equal(cost, n.cost)
      assert.ok(cost <= UNIT_CLASSES[u.cls].mov)
    }
  }
  for (const k of findReachable(s, 'P1', Infinity).keys()) {
    const p = keyToTile(k)
    if (p.x === 6) assert.ok([2, 6].includes(p.y))
  }
})
