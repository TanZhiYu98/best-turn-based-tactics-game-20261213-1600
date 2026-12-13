import { blocksSight } from './terrain-rules.js'

function clearRay(s, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y
  const steps = 8 * Math.max(Math.abs(dx), Math.abs(dy))
  for (let i = 1; i < steps; i++) {
    const x = Math.round(a.x + i * dx / steps), y = Math.round(a.y + i * dy / steps)
    if ((x === a.x && y === a.y) || (x === b.x && y === b.y)) continue
    if (blocksSight(s, x, y)) return false
  }
  return true
}

export const hasLineOfSight = (s, a, b) => clearRay(s, a, b) && clearRay(s, b, a)
