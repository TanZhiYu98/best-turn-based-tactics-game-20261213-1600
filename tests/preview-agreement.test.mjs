import test from 'node:test'
import assert from 'node:assert/strict'
import { runBattle, randomPlayerCommand, greedyPlayerCommand } from '../game/src/policies.js'
import { createBattle, unitById, cloneState } from '../game/src/battle-state.js'
import { previewAttack } from '../game/src/combat-forecast.js'
import { applyCommand } from '../game/src/battle-rules.js'
import { UNIT_CLASSES } from '../game/src/config.js'
import { ABILITIES } from '../game/src/abilities.js'

test('basic attack cannot defeat any full-health class in one unmodified hit', () => {
  for (const a of Object.values(UNIT_CLASSES)) for (const t of Object.values(UNIT_CLASSES)) {
    assert.ok(Math.max(1, a.atk - t.def) < t.hp)
  }
})

test('forecast and resolution agree on odds, actual damage and counters', () => {
  let attacks = 0, counters = 0, pins = 0
  for (let seed = 1; seed <= 30; seed++) for (const policy of [randomPlayerCommand, greedyPlayerCommand]) {
    const s = createBattle(seed)
    for (const cmd of runBattle(seed, policy).state.commandLog) {
      const { unitId, ability, targetId, target } = cmd
      const strike = cmd.type === 'attack' || ability === 'pinShot'
      const before = strike || ability === 'shove' ? cloneState(s) : null
      const f = strike ? previewAttack(before, unitId, targetId ?? target, { kind: ability ?? 'attack' }) : null
      const { ok, events } = applyCommand(s, cmd)
      assert.ok(ok)
      if (ability === 'shove') {
        const p = ABILITIES.shove.preview(before, unitId, target)
        assert.equal(events.find(e => ['bump', 'shove'].includes(e.kind)).dmg, p.dmg)
      }
      if (!strike) continue
      attacks++
      if (ability) pins++
      const rolls = events.filter(e => ['hit', 'miss'].includes(e.kind))
      assert.equal(rolls.length, f.counter ? 2 : 1)
      for (const [i, e] of rolls.entries()) {
        const predicted = i ? f.counter : f
        if (i) counters++
        assert.equal(e.isCounter, !!i)
        assert.equal(e.hit, predicted.hit)
        assert.equal(e.dmg, predicted.dmg)
        assert.equal(e.kind, e.roll < predicted.hit ? 'hit' : 'miss')
        const hp = unitById(before, predicted.targetId).hp
        const damage = e.kind === 'hit' ? Math.min(hp, predicted.dmg) : 0
        assert.equal(e.loss ?? 0, damage)
        const burn = events.find(b => b.kind === 'burn' && b.targetId === predicted.targetId)
        assert.equal(hp - unitById(s, predicted.targetId).hp, damage + (burn?.loss ?? 0))
      }
    }
  }
  assert.ok(attacks && counters && pins)
})
