import { UNIT_CLASSES, AP_PER_ACTIVATION, ROUND_LIMIT } from './config.js'
import { unitById, livingUnits } from './battle-state.js'
import { tickFires, burnOnContact } from './terrain-rules.js'

export function buildRoundOrder(s) {
  return livingUnits(s).sort((a, b) =>
    UNIT_CLASSES[b.cls].speed - UNIT_CLASSES[a.cls].speed ||
    (a.team !== b.team ? (a.team === 'player' ? -1 : 1) : a.id < b.id ? -1 : 1)
  ).map(u => u.id)
}

export function startRound(s) {
  s.round++
  s.order = buildRoundOrder(s)
  s.orderIndex = 0
  for (const u of s.units) u.counterUsed = false
  return [{ kind: 'round', round: s.round }, ...tickFires(s)]
}

export function checkOutcome(s) {
  if (!livingUnits(s, 'enemy').length) return 'victory'
  if (!livingUnits(s, 'player').length || (s.round >= ROUND_LIMIT && s.orderIndex >= s.order.length)) return 'defeat'
  return 'ongoing'
}

export function beginActivation(s) {
  const events = []
  while (checkOutcome(s) === 'ongoing') {
    if (s.orderIndex === s.order.length) events.push(...startRound(s))
    const u = unitById(s, s.order[s.orderIndex])
    if (u.alive) {
      s.activeId = u.id
      Object.assign(u, { ap: AP_PER_ACTIVATION, movesUsed: 0, attacked: false, abilityUsed: false })
      u.status.brace = 0
      for (const key of Object.keys(u.cooldowns)) if (u.cooldowns[key]) u.cooldowns[key]--
      events.push({ kind: 'activate', unitId: u.id, round: s.round }, ...burnOnContact(s, u))
      if (u.alive) break
    }
    s.orderIndex++
  }
  s.outcome = checkOutcome(s)
  if (s.outcome !== 'ongoing') {
    s.activeId = null
    events.push({ kind: 'outcome', outcome: s.outcome })
  }
  return events
}

export function endActivation(s) {
  const u = unitById(s, s.activeId)
  u.ap = 0
  u.status.pinned = false
  s.orderIndex++
  return beginActivation(s)
}
