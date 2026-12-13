import { applyCommand, legalCommands } from './battle-rules.js'
import { createBattle, livingUnits, unitById } from './battle-state.js'
import { previewAttack, canReach } from './combat-forecast.js'
import { chooseEnemyCommand, attackValue, pursuitCosts } from './enemy-ai.js'
import { ABILITIES } from './abilities.js'
import { findReachable } from './pathfinding.js'
import { keyToTile, manhattan, tileKey } from './grid.js'
import { createRng } from './seeded-rng.js'

export function randomPlayerCommand(s, rng) {
  const choices = legalCommands(s)
  return choices[rng.int(choices.length)]
}

function canExploitFlare(s, target) {
  return s.order.slice(s.orderIndex + 1).some(id => {
    const u = unitById(s, id)
    return u.team === 'player' && u.alive && (canReach(s, u, target) ||
      [...findReachable(s, id).keys()].some(k => canReach(s, u, target, keyToTile(k))))
  })
}

export function greedyPlayerCommand(s) {
  const u = unitById(s, s.activeId)
  const enemies = livingUnits(s, 'enemy')
  const costs = pursuitCosts(s, enemies)
  const remaining = p => costs.get(tileKey(p.x, p.y))
  function score(c) {
    if (c.type === 'wait') return 0.2 * u.ap
    if (c.type === 'attack' || c.ability === 'pinShot') {
      const id = c.targetId ?? c.target
      const f = previewAttack(s, u.id, id, { kind: c.ability || 'attack' })
      return attackValue(f) + (c.ability ? (['brute', 'hound'].includes(unitById(s, id).cls) ? 2.2 : 1.5) : 0)
    }
    if (c.ability === 'flare') {
      const t = unitById(s, c.target)
      if (u.ap === 2 && canReach(s, u, t)) return 11 + (t.hp >= 4 ? 1 : 0)
      return canExploitFlare(s, t) ? 5 : 3.8
    }
    if (c.ability === 'shove') {
      const p = ABILITIES.shove.preview(s, u.id, c.target)
      const t = unitById(s, c.target)
      const pack = enemies.some(e => e !== t && (e.cls === 'hound' || t.cls === 'hound') &&
        manhattan(e, t) === 1 && manhattan(e, p.to) > 1)
      return p.dmg * 2 + (pack ? 2 : 0) + 1.2
    }
    const from = c.to || c.target
    let follow = 0, threats = 0
    for (const t of enemies) {
      if (canReach(s, t, from)) threats++
      if (u.attacked || u.ap < 2) continue
      const f = previewAttack(s, u.id, t.id, { from })
      if (f) follow = Math.max(follow, attackValue(f))
    }
    const advance = remaining(u) - remaining(from)
    const leap = c.ability === 'vault' && advance > 0 ? 1.9 : 0
    const fragile = ['lamplighter', 'reedbow'].includes(u.cls)
    const pursuit = fragile ? (u.ap === 2 ? 0.25 : 0) : 0.55
    const hazard = u.cls === 'lamplighter' ? enemies.filter(t => manhattan(from, t) <= 2).length * 1.6 : 0
    const escort = u.cls === 'warden' && unitById(s, 'P4').alive ?
      0.42 * (manhattan(u, unitById(s, 'P4')) - manhattan(from, unitById(s, 'P4'))) : 0
    return Math.max(follow, advance * pursuit) + leap + escort - hazard - threats * (fragile ? 1.2 : 0.6)
  }
  let best = -Infinity, choice
  for (const c of legalCommands(s)) {
    const value = score(c)
    if (value > best) {
      best = value
      choice = c
    }
  }
  return choice
}

export function runBattle(seed, playerPolicy = greedyPlayerCommand, options = {}) {
  const { enemyPolicy = chooseEnemyCommand, maxCommands = 2000, plain = false } = options
  const state = createBattle(seed)
  if (plain) state.terrain = state.terrain.map(row => row.map(t => ['reeds', 'ridge'].includes(t) ? 'mud' : t))
  const rng = createRng(seed ^ 0x9e3779b9)
  for (let i = 0; i < maxCommands && state.outcome === 'ongoing'; i++) {
    const policy = state.activeId[0] === 'P' ? playerPolicy : enemyPolicy
    const cmd = policy(state, rng)
    if (!applyCommand(state, cmd).ok) throw Error('Policy chose illegal command ' + JSON.stringify(cmd))
  }
  if (state.outcome === 'ongoing') throw Error('Command limit reached')
  return { state, log: state.log, outcome: state.outcome, rounds: state.round, stats: state.stats }
}
