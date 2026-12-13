import { UNIT_CLASSES } from './config.js'
import { unitById } from './battle-state.js'

export function logTail(s) {
  const name = id => UNIT_CLASSES[unitById(s, id).cls].name
  const lines = []
  for (let i = s.log.length - 1; i >= 0 && lines.length < 4; i--) {
    const e = s.log[i]
    if (e.kind === 'miss') lines.push(name(e.attackerId) + ' missed ' + name(e.targetId) +
      ' — rolled ' + e.roll + ' vs ' + e.hit + '% (' + e.reason + ')')
    if (e.kind === 'hit') lines.push(name(e.attackerId) + (e.isCounter ? ' countered ' : ' hit ') +
      name(e.targetId) + ' for ' + e.loss + (e.mods.some(m => m.id === 'exposed') ? ' with Flare' : ''))
    if (e.kind === 'defeated') lines.push(name(e.unitId) + ' fell')
    if (e.kind === 'shove' || e.kind === 'bump') lines.push('Warden shoved ' + name(e.targetId) +
      (e.bump ? ' into an obstacle for 3' : e.burn ? ' into fire' : ' back'))
    if (e.kind === 'ignite') lines.push('Ember set the reeds alight')
    if (e.kind === 'burn') lines.push(name(e.targetId) + ' took ' + e.loss + ' fire damage')
    if (e.kind === 'status') lines.push(name(e.unitId) + ' is ' + e.status)
  }
  return lines
}
