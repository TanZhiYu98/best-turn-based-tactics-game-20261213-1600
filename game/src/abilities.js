import { unitAt, unitById, livingUnits } from './battle-state.js'
import { manhattan, point, neighbors4 } from './grid.js'
import { hasLineOfSight } from './line-of-sight.js'
import { previewAttack } from './combat-forecast.js'
import { resolveAttack } from './combat-resolve.js'
import { blocksMove, terrainAt, takeDamage, burnOnContact } from './terrain-rules.js'
import { BUMP_DAMAGE, BURN_DAMAGE } from './config.js'

function targetsWhere(test) {
  return (s, id) => {
    const a = unitById(s, id)
    return livingUnits(s).filter(t => t.team !== a.team && test(s, a, t)).map(t => t.id)
  }
}

function shovePreview(s, id, targetId) {
  const a = unitById(s, id), t = unitById(s, targetId)
  const x = 2 * t.x - a.x, y = 2 * t.y - a.y
  const bump = blocksMove(s, x, y) || !!unitAt(s, x, y)
  const burn = !bump && terrainAt(s, x, y) === 'burning'
  return { kind: 'shove', targetId, bump, burn, to: bump ? point(t) : { x, y },
    dmg: bump ? BUMP_DAMAGE : burn ? BURN_DAMAGE : 0 }
}

export const ABILITIES = {
  shove: {
    name: 'Shove', ap: 1, cooldown: 1, hint: 'Push 1 tile or deal 3 on collision',
    targets: targetsWhere((s, a, t) => manhattan(a, t) === 1),
    preview: shovePreview,
    resolve(s, id, targetId) {
      const p = shovePreview(s, id, targetId)
      const t = unitById(s, targetId)
      const e = { ...p, attackerId: id, from: point(t), ...p.to }
      if (p.bump) return takeDamage(t, p.dmg, { ...e, kind: 'bump' })
      Object.assign(t, p.to)
      return [e, ...burnOnContact(s, t, id)]
    }
  },
  pinShot: {
    name: 'Pin shot', ap: 2, cooldown: 2, hint: 'Stop movement next turn on hit',
    targets: targetsWhere((s, a, t) => previewAttack(s, a.id, t.id)),
    preview: (s, id, target) => previewAttack(s, id, target, { kind: 'pinShot' }),
    resolve(s, id, target, rng) {
      return resolveAttack(s, this.preview(s, id, target), rng)
    }
  },
  flare: {
    name: 'Flare', ap: 1, cooldown: 1, hint: 'Ignore cover, +10 hit and +2 damage',
    targets: targetsWhere((s, a, t) => !t.status.exposed && manhattan(a, t) <= 4 && hasLineOfSight(s, a, t)),
    preview: (s, id, targetId) => ({ kind: 'flare', targetId }),
    resolve(s, id, target) {
      unitById(s, target).status.exposed = true
      return [{ kind: 'status', status: 'exposed', unitId: target }]
    }
  },
  vault: {
    name: 'Vault', ap: 1, cooldown: 1, hint: 'Leap 2 tiles over water or units',
    targets(s, id) {
      const u = unitById(s, id)
      if (u.status.pinned) return []
      return neighbors4(u.x, u.y).filter(p => terrainAt(s, p.x, p.y) !== 'ruin')
        .map(p => ({ x: 2 * p.x - u.x, y: 2 * p.y - u.y }))
        .filter(p => !blocksMove(s, p.x, p.y) && !unitAt(s, p.x, p.y))
    },
    preview: (s, id, to) => ({ kind: 'vault', to, burn: terrainAt(s, to.x, to.y) === 'burning' }),
    resolve(s, id, to) {
      const u = unitById(s, id)
      const from = point(u)
      Object.assign(u, to)
      return [{ kind: 'move', vault: true, unitId: id, path: [from, to] }, ...burnOnContact(s, u)]
    }
  }
}
