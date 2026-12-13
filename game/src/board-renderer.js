import { PALETTE as P, TILE } from './config.js'
import { createRng } from './seeded-rng.js'
import { tileKey } from './grid.js'
import { center } from './screen-layout.js'
import { targeting, targetOf } from './ui-controller.js'
import { rect, shape, oval, label, glow, wash, diamond } from './drawing.js'

function ground(c, t, rng) {
  const water = t === 'deep' || t === 'shallows'
  const light = water ? P.wave : t === 'reeds' ? P.grass : P.sand
  const dark = water ? P.pool : P.loam
  const base = t === 'ruin' ? P.slate : P[t]
  rect(c, -30, -30, 60, 60, base)
  rect(c, -30, -30, 60, 60, wash(c, -30, 60, light + '48', P.ink + '30'))
  for (let i = 0; i < 36; i++) {
    const w = 1 + rng.int(water ? 14 : 7)
    const x = rng.int(55 - w) - 27, y = rng.int(52) - 26
    rect(c, x, y, w, i % 3 ? 1 : 2, (i % 2 ? light : dark) + '48')
  }
  if (water) {
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      if (t === 'deep') {
        shape(c, 'M-30 -30L-19 -30 -24 -17 -20 -10 -26 3 -22 9 -25 22 -18 30H-30Z', P.ink + '60')
        shape(c, 'M-17 -22l-3 6 3 3M-21 15l3 5', null, P.wave + '99', 1)
      }
      c.restore()
    }
  }
  rect(c, -29.5, -29.5, 59, 59, null, P.ink + '9a')
  rect(c, -28, -28, 56, 1, light + '68')
}

export function terrainGlyph(c, t, variant = 0) {
  c.save()
  if (variant % 2) c.scale(-1, 1)
  if (t === 'mud' || t === 'ash') {
    c.translate(variant % 3 * 8 - 12, variant % 5 * 5 - 11)
    oval(c, -5, 5, 9, 2, P.loam + 'aa')
    shape(c, 'M-10 4l2 -4 6 -2 4 6Z M4 6l4 -5 5 4Z', P.sand + '99', P.loam, 1)
    shape(c, 'M-8 1l5 -2M7 3l2 -1', null, P.stone + '88', 1)
    if (variant % 3 === 1) shape(c, 'M1 0l-3 -9 5 6 1 -13 2 14 6 -5 -4 7Z', P.grass + 'a8')
  } else if (t === 'reeds') {
    oval(c, 0, 15, 23, 6, P.peat + '70')
    shape(c, 'M-16 13Q-20 2 -25 -4L-15 4 -17 -13 -9 5 -6 -4 -4 4 5 -14 4 3 16 -12 13 6 23 0 15 15 0 18Z', P.turf, P.shadow, 1)
    shape(c, 'M-13 13L-16 -11M-4 15L-3 -17M7 15L12 -12M14 13L19 -5', null, P.grass, 2)
    shape(c, 'M-16 -8l-1 -6M-3 -14v-7M11 -9l2 -6M19 -5l1 -4', null, P.loam, 4)
    shape(c, 'M-17 -12v-3M-4 -18v-4M12 -13l1 -3M20 -10v-1', null, P.gold, 2)
    shape(c, 'M-12 15l-7 -13 10 9 -1 -17 7 18 8 -13 -2 12 10 -7 -4 10Z', P.grass)
    shape(c, 'M-16 18h12M4 20h8', null, P.grass, 1)
  } else if (t === 'ridge') {
    shape(c, 'M-24 11L-11 -9 -4 -6 3 -18 24 12 10 17 -2 14 -14 18Z', P.slate, P.loam)
    shape(c, 'M-24 11L-11 -9 -11 1 -4 -6 3 -18 4 -3 2 -5 -8 9 -12 8Z', P.stone)
    shape(c, 'M-16 9L0 -1 16 9M-11 15L0 8 11 15', null, P.ink, 5)
    shape(c, 'M-16 8L0 -2 16 8M-11 14L0 7 11 14', null, P.silk, 3)
  } else if (t === 'ruin') {
    oval(c, 0, 14, 26, 9, P.ink + '90')
    shape(c, 'M-20 12V-5L-15 -8V-18L-7 -22 0 -19V-9L7 -6 14 -11 20 -8V13L0 20Z', P.ruin, P.ink, 2)
    shape(c, 'M-18 -3l10 3V8l-10 -3Z M-14 -16l10 3V-4l-10 -3Z M-6 1l11 3v11l-11 -4Z M7 4l11 -5v10l-11 5Z', P.slate)
    shape(c, 'M-15 -18l8 -4 8 3 -5 6Z M-20 -5l6 -3 12 3 -6 5Z M-6 0L2 -4 12 0 5 4Z M8 -7l6 -4 7 3 -6 4Z', P.stone)
    shape(c, 'M-19 11l7 2 4 -2 4 6 -11 -1Z M12 -8l5 1 2 10 -4 -4Z', P.reeds)
  } else if (t === 'deep' || t === 'shallows') {
    shape(c, 'M-21 -6q6 -5 12 0t12 0t12 0M-14 4q6 -5 12 0t12 0t12 0M-18 14q6 -5 12 0t12 0',
      null, t === 'deep' ? P.move + '66' : P.wave, t === 'deep' ? 1.3 : 2.5)
    if (t === 'shallows') {
      oval(c, -16, -15, 6, 3, P.stone)
      oval(c, 15, 15, 7, 4, P.sand)
    }
  } else if (t === 'burning') {
    glow(c, 0, 0, 76, P.burning)
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      shape(c, 'M13 21Q38 22 30 -6L26 3Q30 -12 23 -28L16 -12 10 -31 3 -14Z', P.burning, P.lantern, 2)
      shape(c, 'M21 17Q32 15 27 2L24 7 22 -14 16 3Z', P.gold)
      shape(c, 'M22 16L25 6 27 12 25 17Z', P.light)
      diamond(c, 27, -21, 3, P.gold)
      diamond(c, 18, -34, 2, P.lantern)
      c.restore()
    }
    shape(c, 'M-22 19Q-30 5 -23 -17L-16 -1Q-17 -17 -6 -29L2 -10 11 -25 13 -2 23 -16Q32 27 4 24Z', P.gold, P.burning, 3)
    shape(c, 'M-10 19Q-21 10 -8 -8L-6 5 6 -15 7 5 16 -1 12 20Z', P.light)
  }
  c.restore()
}

function drawCell(c, ui, t, x, y) {
  const k = tileKey(x, y), p = center({ x, y })
  c.save()
  c.translate(p.x, p.y)
  ground(c, t, createRng(720 + k))
  if (ui.danger.has(k)) {
    c.save()
    c.beginPath()
    c.rect(-29, -29, 58, 58)
    c.clip()
    for (let i = -60; i <= 60; i += 12) {
      shape(c, 'M' + (i - 30) + ' 30l60 -60', null, P.threat + '60', 3)
    }
    c.restore()
  }
  if (ui.action === 'move' && ui.reach.has(k)) {
    rect(c, -28, -28, 56, 56, P.move + '48', P.move, 2)
    diamond(c, -20, -20, 3, P.move)
  }
  terrainGlyph(c, t, k)
  c.restore()
}

export function drawBoard(c, s, ui) {
  rect(c, 18, 94, 732, 552, P.ink, P.trim, 2)
  s.terrain.forEach((row, y) => row.forEach((t, x) => drawCell(c, ui, t, x, y)))
  for (const x of [19, 749]) for (const y of [95,645]) diamond(c, x, y, 5, P.lantern, P.ink)
  for (const cmd of targeting(ui)) {
    const { x, y } = center(targetOf(s, cmd))
    rect(c, x - 27, y - 27, 54, 54, null, cmd.ability ? P.gold : P.attack, 3)
  }
  if (ui.hover && !ui.lock) {
    const { x, y } = center(ui.hover)
    rect(c, x - 26, y - 26, 52, 52, null, P.light, 2)
  }
  if (ui.path.length) {
    const line = ui.path.map((p, i) => (i ? 'L' : 'M') + center(p).x + ' ' + center(p).y).join('')
    shape(c, line, null, P.ink, 7)
    shape(c, line, null, P.move, 4)
    for (const p of ui.path.slice(1)) {
      const { x, y } = center(p)
      oval(c, x, y, 11, 11, P.ink, P.move, 2)
      label(c, ui.reach.get(tileKey(p.x, p.y))?.cost ?? '·', x, y, 15, P.light, 'bold', 'center')
    }
  }
  if (ui.aim) {
    const a = center(targetOf(s, ui.aim))
    const b = center(s.units.find(u => u.id === s.activeId))
    c.save()
    c.setLineDash([5, 7])
    shape(c, 'M' + b.x + ' ' + b.y + 'L' + a.x + ' ' + a.y, null, P.light, 2)
    c.restore()
    for (let i = 0; i < 4; i++) {
      c.save()
      c.translate(a.x, a.y)
      c.rotate(i * Math.PI / 2)
      shape(c, 'M-31 -16V-31H-16', null, P.ink, 7)
      shape(c, 'M-31 -16V-31H-16', null, P.light, 4)
      c.restore()
    }
  }
}
