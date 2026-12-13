import { BURN_DAMAGE, BURN_ROUNDS, TERRAIN } from './config.js'
import { tileKey, keyToTile, point } from './grid.js'

export const terrainAt = (s, x, y) => s.terrain[y]?.[x]
export const moveCost = (s, x, y) => TERRAIN[terrainAt(s, x, y)]?.cost ?? Infinity
export const blocksMove = (s, x, y) => moveCost(s, x, y) === Infinity
export const blocksSight = (s, x, y) => !!TERRAIN[terrainAt(s, x, y)]?.opaque

export function igniteTile(s, x, y) {
  if (terrainAt(s, x, y) !== 'reeds') return false
  s.terrain[y][x] = 'burning'
  s.burn[tileKey(x, y)] = BURN_ROUNDS
  return true
}

export function tickFires(s) {
  const events = []
  for (const key of Object.keys(s.burn)) {
    if (--s.burn[key]) continue
    const { x, y } = keyToTile(Number(key))
    s.terrain[y][x] = 'ash'
    delete s.burn[key]
    events.push({ kind: 'ash', x, y })
  }
  return events
}

export function takeDamage(target, amount, event) {
  event.loss = Math.min(amount, target.hp)
  target.hp -= event.loss
  if (target.hp > 0) return [event]
  target.alive = false
  target.ap = 0
  return [event, { kind: 'defeated', unitId: target.id, ...point(target) }]
}

export function burnOnContact(s, u, source = 'P3') {
  if (terrainAt(s, u.x, u.y) !== 'burning') return []
  return takeDamage(u, BURN_DAMAGE, {
    kind: 'burn', attackerId: source, targetId: u.id, dmg: BURN_DAMAGE, ...point(u)
  })
}
