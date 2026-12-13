import test from 'node:test'
import assert from 'node:assert/strict'
import { stageShot } from '../game/src/shot-scenes.js'
import { livingUnits, createBattle, unitById, stateHash } from '../game/src/battle-state.js'
import { applyCommand } from '../game/src/battle-rules.js'
import { chooseEnemyCommand } from '../game/src/enemy-ai.js'
import { terrainAt } from '../game/src/terrain-rules.js'
import { runBattle } from '../game/src/policies.js'
import shots from '../shots.json' with { type: 'json' }

function scene(i) {
  const q = new URLSearchParams(shots[i].query)
  const seed = Number(q.get('seed'))
  const frame = stageShot(q.get('shot'), seed)
  const replay = createBattle(seed)
  for (const cmd of frame.state.commandLog) {
    if (cmd.unitId.startsWith('E')) assert.deepEqual(cmd, chooseEnemyCommand(replay))
    assert.ok(applyCommand(replay, cmd).ok)
  }
  assert.equal(stateHash(replay), stateHash(frame.state))
  return frame
}

test('cover has a locked reciprocal shot from high ground into cover', () => {
  const { state: s, ui } = scene(0)
  const a = unitById(s, s.activeId), t = unitById(s, ui.forecast.targetId)
  assert.equal(ui.mode, 'player')
  assert.ok([2, 3].includes(s.round))
  assert.equal(a.cls, 'reedbow')
  assert.equal(a.ap, 2)
  assert.equal(terrainAt(s, a.x, a.y), 'ridge')
  assert.equal(t.cls, 'slinger')
  assert.equal(terrainAt(s, t.x, t.y), 'reeds')
  assert.ok(ui.lock && ui.forecast.counter)
  assert.ok(ui.action === 'move' && ui.reach.size >= 8 && ui.danger.size > 0)
  assert.ok(livingUnits(s).length >= 8 && livingUnits(s).some(u => u.hp < u.maxHp))
  assert.deepEqual(ui.forecast.mods.map(m => m.id).sort(), ['cover','ridge'])
})

test('briefing shows ten units before any command', () => {
  const { state: s, ui } = scene(1)
  assert.equal(s.round, 1)
  assert.equal(s.commandLog.length, 0)
  assert.equal(ui.mode, 'briefing')
  assert.equal(livingUnits(s).length, 10)
})

test('clash captures a reasoned miss during two fires after a shove collision', () => {
  const { state: s, last, ui } = scene(2)
  assert.ok(['player','enemy'].includes(ui.mode))
  assert.ok(s.round >= 4 && s.round <= 6)
  assert.ok(Object.keys(s.burn).length >= 2)
  assert.ok(s.log.some(e => e.kind === 'bump' || (e.kind === 'shove' && e.burn)))
  assert.ok(last.some(e => e.kind === 'miss' && e.reason))
  assert.ok(livingUnits(s, 'enemy').length < 6)
  assert.ok(livingUnits(s).some(u => u.status.exposed || u.status.pinned))
})

test('results show the first greedy win with three or more wardens left', () => {
  const { state: s } = scene(3)
  assert.equal(s.outcome, 'victory')
  assert.ok(livingUnits(s, 'player').length >= 3 && s.seed <= 200)
  assert.equal(stateHash(s), stateHash(runBattle(s.seed).state))
  for (let i = 1; i < s.seed; i++) {
    const b = runBattle(i)
    assert.ok(b.outcome !== 'victory' || livingUnits(b.state, 'player').length < 3)
  }
})
