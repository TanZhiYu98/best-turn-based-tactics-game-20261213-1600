import test from 'node:test'
import assert from 'node:assert/strict'
import { createBattle, stateHash } from '../game/src/battle-state.js'
import { runBattle } from '../game/src/policies.js'
import { applyCommand } from '../game/src/battle-rules.js'

test('seeded replay equality, including RNG cursor, stats and event log', () => {
  const hashes = new Set()
  for (let seed = 1; seed <= 20; seed++) {
    const a = runBattle(seed), b = runBattle(seed)
    const replay = createBattle(seed)
    for (const c of a.state.commandLog) assert.ok(applyCommand(replay, c).ok)
    assert.equal(stateHash(a.state), stateHash(b.state))
    assert.equal(JSON.stringify(a.log), JSON.stringify(b.log))
    assert.equal(stateHash(replay), stateHash(a.state))
    hashes.add(stateHash(replay))
  }
  assert.ok(hashes.size >= 2)
})
