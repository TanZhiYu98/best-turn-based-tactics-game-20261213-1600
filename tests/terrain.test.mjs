import test from 'node:test'
import assert from 'node:assert/strict'
import { duel } from './fixture.mjs'
import { applyCommand } from '../game/src/battle-rules.js'
import { terrainAt, tickFires } from '../game/src/terrain-rules.js'
import { tileKey } from '../game/src/grid.js'

test('Ember ignites reeds for two ticks and burns on activation', () => {
  const { s, t, attack } = duel('P3', 3, 0, 3, 2)
  assert.ok(applyCommand(s, attack).ok)
  assert.equal(s.burn[tileKey(3, 2)], 2)
  const hp = t.hp
  applyCommand(s, { type: 'wait', unitId: 'P3' })
  assert.equal(t.hp, hp - 2)
  tickFires(s)
  assert.equal(terrainAt(s, 3, 2), 'burning')
  tickFires(s)
  assert.equal(terrainAt(s, 3, 2), 'ash')
})
