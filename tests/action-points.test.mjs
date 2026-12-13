import test from 'node:test'
import assert from 'node:assert/strict'
import { duel } from './fixture.mjs'
import { stateHash } from '../game/src/battle-state.js'
import { applyCommand } from '../game/src/battle-rules.js'

test('AP shortfall, cooldown, second strike and pinned movement are atomic refusals', () => {
  const { s, a, attack, use } = duel('P2', 2, 1, 4, 1)
  function reject(cmd) {
    const before = stateHash(s)
    assert.equal(applyCommand(s, cmd).ok, false)
    assert.equal(stateHash(s), before)
  }
  a.cooldowns.pinShot = 1
  reject(use('pinShot'))
  a.cooldowns.pinShot = 0
  assert.ok(applyCommand(s, attack).ok)
  reject(use('pinShot'))
  reject(attack)
  a.status.pinned = true
  reject({ type: 'move', unitId: a.id, to: { x: 3, y: 1 } })
})
