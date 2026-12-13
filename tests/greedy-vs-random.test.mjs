import test from 'node:test'
import assert from 'node:assert/strict'
import { runBattle, randomPlayerCommand, greedyPlayerCommand } from '../game/src/policies.js'

test('greedy wins at least half and random at most 15% on seeds 1–40', () => {
  const rate = policy => Array.from({ length: 40 }, (_, i) => runBattle(i + 1, policy))
    .filter(b => b.outcome === 'victory').length / 40
  assert.ok(rate(greedyPlayerCommand) >= 0.50)
  assert.ok(rate(randomPlayerCommand) <= 0.15)
})
