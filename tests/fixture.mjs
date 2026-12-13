import { createBattle, unitById } from '../game/src/battle-state.js'

export function duel(id, x, y, tx, ty) {
  const s = createBattle(7)
  s.activeId = id
  s.orderIndex = s.order.indexOf(id)
  const a = unitById(s, id), t = unitById(s, 'E1')
  for (const u of s.units) {
    u.ap = 0
    u.alive = u === a || u === t
  }
  Object.assign(a, { x, y, ap: 2 })
  Object.assign(t, { x: tx, y: ty })
  return { s, a, t, attack: { type: 'attack', unitId: id, targetId: t.id },
    use: (ability, target = t.id) => ({ type: 'ability', unitId: id, ability, target }) }
}
