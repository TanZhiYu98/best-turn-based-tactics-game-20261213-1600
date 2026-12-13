import { PALETTE as P } from './config.js'
import { rect, label } from './drawing.js'
import { center } from './screen-layout.js'

export function createAnimator(reduced = false) {
  let age = 0, motion, texts = []
  function push(events) {
    age = 0
    const e = events.find(e => e.kind === 'move' || e.kind === 'shove')
    motion = e && !reduced ? { id: e.unitId ?? e.targetId, vault: e.vault, path: (e.path || [e.from, e.to]).map(center) } : null
    texts = events.filter(e => e.kind === 'miss' || e.loss).map(e => ({ ...e, ...center(e) }))
  }
  function position(u) {
    if (motion?.id !== u.id || age >= 250) return null
    const t = age / 250
    const f = t * (motion.path.length - 1)
    const i = Math.floor(f)
    const a = motion.path[i], b = motion.path[i + 1]
    return {
      x: a.x + (b.x - a.x) * (f - i),
      y: a.y + (b.y - a.y) * (f - i) - (motion.vault ? 35 * Math.sin(t * Math.PI) : 0)
    }
  }
  function draw(c) {
    if (age > 1200) return
    c.save()
    c.globalAlpha = Math.min(1, (1200 - age) / 240)
    for (const e of texts) {
      const miss = e.kind === 'miss'
      const x = Math.max(106, Math.min(663, e.x))
      const y = Math.max(121, e.y - (miss ? 72 : 48) - (reduced ? 0 : age / 40))
      const w = miss ? 158 : 48
      rect(c, x - w / 2, y - 18, w, miss ? 57 : 34, P.ink, miss ? P.gold : P.rose, 2)
      label(c, miss ? 'MISS' : '−' + e.loss, x, y, 26, miss ? P.gold : P.rose, 'bold', 'center')
      if (miss) label(c, e.reason, x, y + 25, 17, P.ivory, 'bold', 'center', 150)
    }
    c.restore()
  }
  return {
    push, position, draw, advance: ms => { age += ms },
    busy: () => age < 250 && !!(motion || texts.length),
    visible: () => age <= 1200 && !!(motion || texts.length)
  }
}
