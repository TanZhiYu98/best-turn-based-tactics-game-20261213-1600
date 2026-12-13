import { UNIT_CLASSES } from './config.js'
import { neighbors4, tileKey, keyToTile } from './grid.js'
import { unitAt, unitById } from './battle-state.js'
import { moveCost } from './terrain-rules.js'

export function findReachable(s, unitId, budget) {
  const u = unitById(s, unitId)
  const reach = new Map()
  if (u.status.pinned || !u.alive) return reach
  budget ??= UNIT_CLASSES[u.cls].mov
  const start = tileKey(u.x, u.y)
  const best = new Map([[start, 0]])
  const open = [{ key: start, cost: 0, prev: null }]
  while (open.length) {
    open.sort((a, b) => b.cost - a.cost)
    const node = open.pop()
    if (best.get(node.key) < node.cost) continue
    const p = keyToTile(node.key)
    for (const { x, y } of neighbors4(p.x, p.y)) {
      const key = tileKey(x, y)
      const cost = node.cost + moveCost(s, x, y)
      if (!Number.isFinite(cost) || cost > budget || best.get(key) <= cost) continue
      const occupant = unitAt(s, x, y)
      if (occupant && occupant.team !== u.team) continue
      const next = { key, cost, prev: node }
      best.set(key, cost)
      open.push(next)
      if (!occupant) reach.set(key, next)
    }
  }
  return reach
}

export function pathTo(reach, x, y) {
  const path = []
  for (let n = reach.get(tileKey(x, y)); n; n = n.prev) path.push(keyToTile(n.key))
  return path.reverse()
}
