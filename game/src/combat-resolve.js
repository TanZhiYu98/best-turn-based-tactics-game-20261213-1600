import { point } from './grid.js'
import { unitById } from './battle-state.js'
import { igniteTile, takeDamage } from './terrain-rules.js'

export function resolveAttack(s, forecast, rng) {
  const { attackerId, targetId, kind, hit, dmg, counter, mods, isCounter, distance, terrainBonus } = forecast
  const t = unitById(s, targetId)
  const roll = rng.int(100)
  const event = {
    kind: roll < hit ? 'hit' : 'miss', attack: kind, isCounter, attackerId, targetId,
    roll, hit, dmg, mods, distance, terrainBonus, ...point(t)
  }
  const events = []
  if (roll < hit) {
    t.status.exposed = false
    events.push(...takeDamage(t, dmg, event))
    if (kind === 'pinShot' && t.alive) {
      t.status.pinned = true
      events.push({ kind: 'status', status: 'pinned', unitId: targetId })
    }
    if (forecast.igniteTile && igniteTile(s, t.x, t.y)) events.push({ kind: 'ignite', ...point(t) })
  } else {
    const worst = mods.filter(m => m.hit < 0).sort((a, b) => a.hit - b.hit)[0]
    event.reason = worst ? worst.label + ' −' + Math.abs(worst.hit) : 'Bad luck'
    events.push(event)
  }
  if (counter && t.alive) {
    t.counterUsed = true
    events.push({ kind: 'counter', unitId: targetId }, ...resolveAttack(s, counter, rng))
  }
  return events
}
