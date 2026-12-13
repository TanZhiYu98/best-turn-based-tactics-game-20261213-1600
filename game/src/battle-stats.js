import { DEPLOYMENT } from './map-data.js'
const classes = Object.fromEntries(DEPLOYMENT.map(u => [u.id, u.cls]))

export function createStats() {
  return {
    dealt: 0, taken: 0, hits: 0, misses: 0, combos: 0,
    uses: { shove: 0, pinShot: 0, flare: 0, vault: 0 },
    damage: { warden: 0, reedbow: 0, lamplighter: 0, ferryhand: 0 }
  }
}

export function recordEvents(stats, events) {
  for (const e of events) {
    if (e.kind === 'ability') stats.uses[e.ability]++
    if (e.loss) {
      if (e.targetId[0] === 'P') stats.taken += e.loss
      else {
        stats.dealt += e.loss
        stats.damage[classes[e.attackerId]] += e.loss
      }
    }
    if (e.attackerId?.[0] !== 'P') continue
    if (e.kind === 'miss') stats.misses++
    if (e.kind === 'hit') {
      stats.hits++
      stats.combos += e.mods.filter(m => ['exposed', 'pincer'].includes(m.id)).length
    }
    if (e.kind === 'bump' || (e.kind === 'burn' && e.attackerId === 'P1')) stats.combos++
  }
}
