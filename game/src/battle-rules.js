import { UNIT_CLASSES } from './config.js'
import { unitById, livingUnits } from './battle-state.js'
import { keyToTile } from './grid.js'
import { findReachable, pathTo } from './pathfinding.js'
import { previewAttack } from './combat-forecast.js'
import { resolveAttack } from './combat-resolve.js'
import { burnOnContact } from './terrain-rules.js'
import { ABILITIES } from './abilities.js'
import { endActivation, checkOutcome } from './turn-order.js'
import { recordEvents } from './battle-stats.js'

export { checkOutcome }

export function legalCommands(s) {
  if (s.outcome !== 'ongoing') return []
  const unitId = s.activeId, u = unitById(s, unitId)
  const commands = []
  if (!u.attacked && u.ap) {
    for (const t of livingUnits(s)) {
      if (previewAttack(s, unitId, t.id)) commands.push({ type: 'attack', unitId, targetId: t.id })
    }
  }
  const ability = UNIT_CLASSES[u.cls].ability, skill = ABILITIES[ability]
  if (skill && !u.abilityUsed && !u.cooldowns[ability] && u.ap >= skill.ap) {
    for (const target of skill.targets(s, unitId)) commands.push({ type: 'ability', unitId, ability, target })
  }
  if (u.ap && u.movesUsed < 2) {
    for (const key of findReachable(s, unitId).keys()) commands.push({ type: 'move', unitId, to: keyToTile(key) })
  }
  commands.push({ type: 'wait', unitId })
  return commands
}

function matchCommand(s, input) {
  return legalCommands(s).find(c => c.type === input?.type && c.unitId === input.unitId &&
    c.targetId === input.targetId && c.ability === input.ability &&
    (c.ability === 'vault' ? c.target.x === input.target?.x && c.target.y === input.target?.y :
      c.target === input.target) && c.to?.x === input.to?.x && c.to?.y === input.to?.y)
}
export const isLegal = (s, cmd) => !!matchCommand(s, cmd)

export function applyCommand(s, input) {
  const cmd = matchCommand(s, input)
  if (!cmd) return { ok: false, reason: 'Illegal command', events: [] }
  const { unitId, type, ability, target, targetId, to } = cmd
  const u = unitById(s, unitId)
  const events = []
  if (type === 'wait') {
    u.status.brace = u.ap
    events.push({ kind: 'brace', unitId, defense: u.ap })
    u.ap = 0
  } else if (type === 'move') {
    const path = pathTo(findReachable(s, unitId), to.x, to.y)
    u.movesUsed++
    u.ap--
    const steps = [path[0]]
    events.push({ kind: 'move', unitId, path: steps })
    for (const p of path.slice(1)) {
      Object.assign(u, p)
      steps.push(p)
      events.push(...burnOnContact(s, u))
      if (!u.alive) break
    }
  } else if (type === 'ability') {
    const skill = ABILITIES[ability]
    u.ap -= skill.ap
    u.cooldowns[ability] = skill.cooldown + 1
    u.abilityUsed = true
    events.push({ kind: 'ability', unitId, ability, target }, ...skill.resolve(s, unitId, target, s.rng))
  } else {
    const forecast = previewAttack(s, unitId, targetId)
    u.ap--
    u.attacked = true
    events.push(...resolveAttack(s, forecast, s.rng))
  }
  if (!u.ap || checkOutcome(s) !== 'ongoing') events.push(...endActivation(s))
  s.commandLog.push(cmd)
  s.log.push(...events)
  recordEvents(s.stats, events)
  return { ok: true, events }
}
