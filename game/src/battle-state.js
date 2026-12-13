import { UNIT_CLASSES } from './config.js'
import { DEPLOYMENT, parseMap } from './map-data.js'
import { createRng } from './seeded-rng.js'
import { startRound, beginActivation } from './turn-order.js'
import { createStats } from './battle-stats.js'

/** @typedef {{id:string, cls:string, team:'player'|'enemy', x:number, y:number,
 * hp:number, maxHp:number, ap:number, alive:boolean, cooldowns:Object,
 * status:{pinned:boolean, exposed:boolean, brace:number}, counterUsed:boolean,
 * movesUsed:number, attacked:boolean, abilityUsed:boolean}} Unit
 * @typedef {{type:string,unitId:string,to?:object,targetId?:string,ability?:string,target?:string|object}} Command
 * @typedef {{kind:string, unitId?:string, targetId?:string, attackerId?:string}} BattleEvent
 * @typedef {{seed:number, rng:object, units:Unit[], terrain:string[][], burn:object, round:number,
 * order:string[], orderIndex:number, activeId:string, outcome:string, log:BattleEvent[], commandLog:Command[]}} State
 */
export function createBattle(seed = 1) {
  const units = DEPLOYMENT.map(spec => {
    const { hp } = UNIT_CLASSES[spec.cls]
    return {
      ...spec, hp, maxHp: hp, ap: 0, alive: true, cooldowns: {},
      status: { pinned: false, exposed: false, brace: 0 },
      counterUsed: false, movesUsed: 0, attacked: false, abilityUsed: false
    }
  })
  const s = {
    seed, rng: createRng(seed), terrain: parseMap(), burn: {}, units, round: 0,
    stats: createStats(), outcome: 'ongoing', log: [], commandLog: []
  }
  s.log.push(...startRound(s), ...beginActivation(s))
  return s
}

export const unitById = (s, id) => s.units.find(u => u.id === id)
export const unitAt = (s, x, y) => s.units.find(u => u.alive && u.x === x && u.y === y)
export const livingUnits = (s, team) => s.units.filter(u => u.alive && (!team || u.team === team))

export function cloneState(s) {
  return { ...structuredClone({ ...s, rng: null }), rng: createRng(s.rng.getState()) }
}

export function stateHash(s) {
  const bytes = JSON.stringify({ ...s, rng: s.rng.getState() })
  let hash = 2166136261
  for (let i = 0; i < bytes.length; i++) hash = Math.imul(hash ^ bytes.charCodeAt(i), 16777619)
  return (hash >>> 0).toString(16)
}
