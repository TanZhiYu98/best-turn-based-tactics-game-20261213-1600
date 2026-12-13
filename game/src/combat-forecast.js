import { HIT_BASE, HIT_CLAMP, MODS, UNIT_CLASSES } from './config.js'
import { unitById } from './battle-state.js'
import { manhattan } from './grid.js'
import { terrainAt } from './terrain-rules.js'
import { hasLineOfSight } from './line-of-sight.js'

export function maxRange(s, u, from = u) {
  const { max } = UNIT_CLASSES[u.cls]
  return max + Number(max > 1 && terrainAt(s, from.x, from.y) === 'ridge')
}

export function canReach(s, u, target, from = u) {
  const d = manhattan(from, target)
  return d >= UNIT_CLASSES[u.cls].min && d <= maxRange(s, u, from) &&
    (d === 1 || hasLineOfSight(s, from, target))
}

export function previewAttack(s, attackerId, targetId, options = {}) {
  const a = unitById(s, attackerId), t = unitById(s, targetId)
  if (!a?.alive || !t?.alive || a.team === t.team) return null
  const { kind = 'attack', isCounter = false, from = a, to = t } = options
  if (!canReach(s, a, to, from)) return null
  const distance = manhattan(from, to)
  const ground = terrainAt(s, to.x, to.y)
  const base = distance > 1 ? HIT_BASE.ranged : HIT_BASE.melee
  const mods = []
  function add(id) {
    const [label, hit, dmg] = MODS[id]
    mods.push({ id, label, hit, dmg })
  }
  if (t.status.exposed) add('exposed')
  else if (distance > 1 && ground === 'reeds') add('cover')
  if (ground === 'shallows') add('wading')
  if (distance > 1 && terrainAt(s, from.x, from.y) === 'ridge') add('ridge')
  if (distance > 2 && distance === maxRange(s, a, from)) add('distant')
  if ((a.cls === 'ferryhand' || a.cls === 'hound') &&
    s.units.some(u => u.alive && u !== a && u.team === a.team && manhattan(u, to) === 1)) {
    add(a.cls === 'hound' ? 'pack' : 'pincer')
  }
  if (kind === 'pinShot') add('pinShot')
  if (isCounter) add('counter')
  const defense = UNIT_CLASSES[t.cls].def + t.status.brace
  const accuracy = mods.reduce((n, m) => n + m.hit, base)
  const hit = Math.max(HIT_CLAMP[0], Math.min(HIT_CLAMP[1], accuracy))
  const dmg = Math.max(1, mods.reduce((n, m) => n + m.dmg, UNIT_CLASSES[a.cls].atk) - defense)
  const kills = dmg >= t.hp
  const counter = isCounter || kills || t.counterUsed ? null :
    previewAttack(s, targetId, attackerId, { isCounter: true, from: to, to: from })
  return {
    attackerId, targetId, kind, isCounter, distance, base, defense, hit, dmg, kills, mods, counter,
    targetHpAfter: Math.max(0, t.hp - dmg), igniteTile: a.cls === 'lamplighter' && ground === 'reeds',
    terrainBonus: ground === 'reeds' || terrainAt(s, from.x, from.y) === 'ridge'
  }
}
