import test from 'node:test'
import assert from 'node:assert/strict'
import { runBattle } from '../game/src/policies.js'
import { createBattle } from '../game/src/battle-state.js'

test('legal activation count and order include every living slot exactly once', () => {
  const order = ['E5','E6','P4','P2','E3','E4','P3','P1','E1','E2']
  assert.deepEqual(createBattle().order, order)
  for (let seed = 1; seed <= 50; seed++) {
    const dead = new Set()
    let due = [], round = 0
    for (const e of runBattle(seed).log) {
      if (e.kind === 'round') {
        assert.deepEqual(due, [])
        due = order.filter(id => !dead.has(id))
        assert.equal(e.round, ++round)
      }
      if (e.kind === 'activate') {
        assert.equal(e.round, round)
        assert.equal(e.unitId, due.shift())
      }
      if (e.kind === 'defeated') {
        dead.add(e.unitId)
        due = due.filter(id => id !== e.unitId)
      }
      if (e.kind === 'outcome' && due.length) {
        assert.ok(['P','E'].some(team => order.filter(id => id.startsWith(team)).every(id => dead.has(id))))
      }
    }
  }
})
