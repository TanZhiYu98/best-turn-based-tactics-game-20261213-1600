import { livingUnits, unitById } from './battle-state.js'
import { point, manhattan, neighbors4, keyToTile, tileKey } from './grid.js'
import { findReachable } from './pathfinding.js'
import { terrainAt, moveCost } from './terrain-rules.js'
import { previewAttack } from './combat-forecast.js'

export function attackValue(f) {
  const risk = f.counter ? f.counter.dmg * f.counter.hit / 100 : 0
  return (f.dmg + (f.kills ? 6 : 0)) * f.hit / 100 - 0.8 * risk
}

// Flood outward from all opponents at once so a unit approaches a ford even
// when that means walking away from its nearest opponent for a few tiles.
export function pursuitCosts(s, targets) {
  const costs = new Map()
  const queue = targets.map(p => ({ ...point(p), cost: 0 }))
  while (queue.length) {
    queue.sort((a, b) => b.cost - a.cost)
    const p = queue.pop(), k = tileKey(p.x, p.y)
    if (costs.has(k)) continue
    costs.set(k, p.cost)
    const cost = p.cost + moveCost(s, p.x, p.y)
    for (const q of neighbors4(p.x, p.y)) {
      if (!costs.has(tileKey(q.x, q.y)) && Number.isFinite(moveCost(s, q.x, q.y))) queue.push({ ...q, cost })
    }
  }
  return costs
}

export function chooseEnemyCommand(s) {
  const unitId = s.activeId, u = unitById(s, unitId)
  const wait = { type: 'wait', unitId }
  if (u.attacked) return wait
  const targets = livingUnits(s, 'player')
  const here = tileKey(u.x, u.y)
  const reach = u.ap > 1 || u.cls === 'hound' ? findReachable(s, unitId) : new Map()
  const options = [here, ...reach.keys()].sort((a, b) => a - b)
  let best = -Infinity, command
  for (const k of options) {
    if (k !== here && u.ap < 2) continue
    const to = keyToTile(k)
    let adjustment = -0.3 * (reach.get(k)?.cost ?? 0)
    if (u.cls === 'slinger') {
      if (targets.every(t => manhattan(t, to) >= 2)) adjustment++
      if (['reeds', 'ridge'].includes(terrainAt(s, to.x, to.y))) adjustment += 0.5
    }
    for (const t of targets) {
      const f = previewAttack(s, unitId, t.id, { from: to })
      if (!f) continue
      const score = attackValue(f) + adjustment + (['lamplighter', 'reedbow'].includes(t.cls) ? 0.5 : 0)
      if (score > best) {
        best = score
        command = k === here ? { type: 'attack', unitId, targetId: t.id } : { type: 'move', unitId, to }
      }
    }
  }
  if (command) return command
  if (!reach.size) return wait
  const costs = pursuitCosts(s, targets)
  const next = options.reduce((a, b) => costs.get(b) < costs.get(a) ? b : a)
  return next === here ? wait : { type: 'move', unitId, to: keyToTile(next) }
}
