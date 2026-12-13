import test from 'node:test'
import assert from 'node:assert/strict'
import { duel } from './fixture.mjs'
import { applyCommand, isLegal, legalCommands } from '../game/src/battle-rules.js'
import { previewAttack } from '../game/src/combat-forecast.js'
import { ABILITIES } from '../game/src/abilities.js'
import { igniteTile } from '../game/src/terrain-rules.js'

test('Shove previews the actual impact against ruins, edge, occupied tiles, water and fire', () => {
  for (const [x, y, tx, ty, kind] of [
    [3,3,2,3,'ruin'], [1,1,0,1,'edge'], [2,2,3,2,'unit'], [4,4,5,4,'deep'], [1,2,2,2,'fire']
  ]) {
    const { s, t, use } = duel('P1', x, y, tx, ty)
    if (kind === 'unit') Object.assign(s.units[1], { alive: true, x: 4, y: 2 })
    if (kind === 'fire') igniteTile(s, 3, 2)
    const f = ABILITIES.shove.preview(s, 'P1', t.id)
    assert.ok(applyCommand(s, use('shove')).ok)
    assert.equal(f.dmg, kind === 'fire' ? 2 : 3)
    assert.equal(t.maxHp - t.hp, f.dmg)
    assert.deepEqual({ x: t.x, y: t.y }, f.to)
    assert.equal(t.x, kind === 'fire' ? 3 : tx)
  }
})

test('Vault crosses deep water but cannot clear a ruin or the edge', () => {
  const { s, a, use } = duel('P4', 5, 4, 8, 4)
  assert.ok(applyCommand(s, use('vault', { x: 7, y: 4 })).ok)
  assert.equal(a.x, 7)
  const other = duel('P4', 0, 3, 5, 3)
  for (const x of [2, -2]) assert.ok(!isLegal(other.s, other.use('vault', { x, y: 3 })))
})

test('Flare bypasses cover until a hit consumes the mark', () => {
  const { s, a, t, use, attack } = duel('P3', 3, 0, 3, 2)
  const first = previewAttack(s, a.id, t.id)
  assert.ok(applyCommand(s, use('flare')).ok)
  const second = previewAttack(s, a.id, t.id)
  assert.equal(second.dmg, first.dmg + 2)
  assert.equal(second.hit, first.hit + 35)
  assert.deepEqual(second.mods.map(m => m.id), ['exposed'])
  assert.ok(applyCommand(s, attack).ok)
  assert.ok(!t.status.exposed)
})

test('Pin shot immobilises for one activation', () => {
  const { s, t, use } = duel('P2', 2, 1, 4, 1)
  assert.ok(applyCommand(s, use('pinShot')).ok)
  assert.ok(t.status.pinned)
  assert.equal(s.activeId, t.id)
  assert.ok(!legalCommands(s).some(c => c.type === 'move'))
  applyCommand(s, { type: 'wait', unitId: t.id })
  assert.ok(!t.status.pinned)
})
