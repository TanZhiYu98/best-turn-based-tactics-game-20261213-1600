import test from 'node:test'
import assert from 'node:assert/strict'
import { createBattle } from '../game/src/battle-state.js'
import { applyCommand, checkOutcome, legalCommands } from '../game/src/battle-rules.js'

test('elimination and the closing tide end play', () => {
  for (const team of ['player', 'enemy']) {
    const s = createBattle()
    for (const u of s.units) if (u.team === team) u.alive = false
    assert.equal(checkOutcome(s), team === 'enemy' ? 'victory' : 'defeat')
  }
  const s = createBattle()
  for (let i = 0; i < 120; i++) assert.ok(applyCommand(s, { type: 'wait', unitId: s.activeId }).ok)
  assert.equal(s.round, 12)
  assert.equal(s.outcome, 'defeat')
  assert.deepEqual(legalCommands(s), [])
})
