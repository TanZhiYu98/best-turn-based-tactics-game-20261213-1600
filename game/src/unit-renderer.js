import { PALETTE as P } from './config.js'
import { center } from './screen-layout.js'
import { rect, shape, oval, glow, wash, diamond } from './drawing.js'

function hood(c, cloth, trim, foe = false) {
  shape(c, 'M-12 -6Q-9 -20 -1 -22L5 -21Q14 -16 12 -2L3 3 -10 0Z', cloth, P.ink, 2)
  shape(c, 'M-11 -7L-4 -18 2 -20 9 -14 2 -16Z', trim)
  shape(c, 'M-7 -7L3 -15 10 -10 10 -4 2 1Z', P.ink)
  shape(c, 'M-2 -8L2 -7 1 -5 -2 -6Z M6 -8L9 -9 8 -6 6 -6Z', foe ? P.rose : P.gold)
  shape(c, 'M-11 -3L0 0 9 -3 5 3 -3 5 -11 2Z', trim, P.ink, 1)
}

function figure(c, cloak, trim) {
  shape(c, 'M-9 -6L8 -5 14 13 5 12 0 18 -5 13 -20 15Z', cloak, P.ink, 2)
  shape(c, 'M-10 -1L-18 12 -8 8 -5 2 -4 12 0 14 7 5 7 -1Z', P.ink + '86')
  shape(c, 'M-11 3L-6 -2 -4 5 9 2 10 6 -5 8Z', trim, P.ink, 1)
  shape(c, 'M-9 11l6 1 -1 6h-10l1 -4Z M3 11l6 -2 6 6v3H4Z', P.ink)
  shape(c, 'M-12 14l5 -2M8 12l4 2', null, trim, 2)
}

function warden(c) {
  figure(c, P.cape, P.gold)
  shape(c, 'M-15 -7C-15 -22 6 -28 11 -9L9 2 -12 0Z', P.steel, P.ink, 2)
  shape(c, 'M-11 -13Q-5 -21 2 -18L-5 -14 -7 -9H-13Z', P.light)
  shape(c, 'M-12 -10H12L9 -4 0 0 -10 -3Z', P.ink)
  shape(c, 'M-5 -7H7', null, P.lantern, 2)
  shape(c, 'M-15 -11L-2 -13V-20L2 -19 3 -12 12 -12V-9L3 -8 2 -1H-1L-2 -8H-15Z', P.gold, P.loam, 1)
  shape(c, 'M-2 0L11 -6 23 -1 20 15 10 22 -1 15Z', P.lantern, P.ink, 2)
  shape(c, 'M1 2L11 -3 20 1 18 13 10 18 2 13Z', P.cape, P.silk, 1.5)
  shape(c, 'M11 -3L18 1 17 12 10 18Z', P.dusk)
  diamond(c, 10, 7, 5, P.gold, P.ink)
}

function reedbow(c) {
  shape(c, 'M-10 8L-20 -12 -12 -15 -3 5Z', P.loam, P.ink, 2)
  shape(c, 'M-15 -8L-22 -19M-11 -9L-16 -22', null, P.gold, 2)
  shape(c, 'M-18 -11L-24 -15 -24 -21 -20 -19Z M-13 -13L-18 -17 -17 -24 -13 -20Z', P.silk, P.ink, 1)
  figure(c, P.cape, P.gold)
  hood(c, P.ivory, P.lantern)
  shape(c, 'M-5 0L11 4 18 0 21 5 10 9 -3 6Z', P.ivory, P.ink, 1.8)
  shape(c, 'M10 -21Q34 0 12 20', null, P.ink, 5)
  shape(c, 'M10 -21Q34 0 12 20', null, P.gold, 2.8)
  shape(c, 'M10 -21L5 0 12 20M-1 0H25', null, P.light, 1.2)
  shape(c, 'M20 -4L28 0 20 4Z', P.gold, P.ink, 1)
}

function lamplighter(c) {
  shape(c, 'M-8 -9L7 -9 14 15Q2 23 -16 15Z', P.ivory, P.ink, 2)
  shape(c, 'M-6 -4L-11 13 -6 10 -4 16 1 15 0 1 5 12 12 15 7 -2Z', P.cape)
  hood(c, P.cape, P.gold)
  shape(c, 'M-5 -18Q0 -29 6 -18L1 -19Z', P.lantern)
  shape(c, 'M12 18V-19H22V-12', null, P.ink, 4)
  shape(c, 'M12 18V-19H22V-12', null, P.gold, 1.8)
  glow(c, 21, -6, 19, P.lantern)
  shape(c, 'M15 -11L21 -15 27 -10 25 1H17Z', P.lantern, P.ink, 1.5)
  oval(c, 21, -6, 4, 5, P.light)
  diamond(c, 0, 7, 3, P.lantern)
}

function ferryhand(c) {
  c.translate(-2, 3)
  shape(c, 'M-11 -5L-24 -9 -17 -2 -24 5 -6 2Z', P.lantern, P.ink)
  figure(c, P.cape, P.ivory)
  shape(c, 'M-10 -12Q-5 -20 7 -15L11 -6 6 0 -6 -1Z', P.ink, P.ink, 2)
  shape(c, 'M-15 -12L-4 -21 3 -21 16 -12 2 -10Z', P.gold, P.ink, 2)
  shape(c, 'M-10 -3L9 -4 3 4 -6 2Z', P.lantern)
  shape(c, 'M0 -8h3M7 -8h2', null, P.gold, 1.8)
  shape(c, 'M-14 18L23 -21Q29 -20 24 -12', null, P.ink, 5)
  shape(c, 'M-14 18L23 -21Q29 -20 24 -12', null, P.ivory, 2.5)
  oval(c, 9, -6, 3, 3, P.lantern, P.ink)
}

function brute(c) {
  shape(c, 'M-18 17L-15 8 -24 6 -23 -5 -11 -13 14 -10 23 -2 24 10 16 11 17 18 6 17 2 10 -5 17Z', P.wine, P.ink, 2.4)
  shape(c, 'M-22 -4L-14 -10 -6 -4 -9 6 -19 8Z M10 -7L20 -3 21 4 12 2Z', P.reaver, P.ink, 1.5)
  shape(c, 'M-14 -12L0 -18 11 -11 8 1 -3 6 -12 1Z', P.plum, P.ink, 2)
  shape(c, 'M-10 -8L-19 -12 -23 -24 -13 -17 -6 -18Z M5 -13L17 -23 15 -11 9 -7Z', P.silk, P.ink, 2)
  shape(c, 'M-11 -10L-3 -7 -5 -4 -10 -6Z M1 -7L6 -10 5 -5 1 -4Z', P.coral)
  shape(c, 'M-13 -2L-6 1 -4 -2 -2 1 7 -2 4 5 -5 7 -10 5Z', P.stone, P.ink)
  shape(c, 'M-24 4L-15 7 -17 12 -25 10Z M12 5L23 2 25 9 14 10Z', P.steel, P.ink)
}

function slinger(c) {
  shape(c, 'M3 -2Q-27 -4 -24 -17Q-20 -29 3 -19Q22 -12 11 -4', null, P.ink, 4)
  shape(c, 'M3 -2Q-27 -4 -24 -17Q-20 -29 3 -19Q22 -12 11 -4', null, P.rose, 2)
  oval(c, -22, -19, 4, 4, P.ivory, P.ink, 2)
  figure(c, P.wine, P.stone)
  shape(c, 'M12 0L22 -7 14 -7 19 -12 -4 -5Z', P.coral, P.ink)
  c.scale(-1, 1)
  hood(c, P.reaver, P.rose, true)
  shape(c, 'M-6 1L1 11 6 4 13 -2 9 -6 2 2Z', P.reaver, P.ink, 1.6)
  oval(c, 12, -6, 3, 3, P.stone, P.ink)
}

function hound(c) {
  shape(c, 'M-26 1L-21 -9 -21 -18 -12 -11 -5 -15 -7 -9 9 -7 16 -2Q22 -3 24 -15Q30 1 17 6L20 15 13 15 7 6 -4 8 -9 16 -17 15 -11 6 -21 6Z', P.plum, P.ink, 2)
  shape(c, 'M-20 -10L-15 -6 -9 -14 -10 -6 3 -12 0 -5 12 -4 15 3 6 0 -2 3 -7 8 -7 0Z', P.reaver)
  shape(c, 'M-20 -5L-14 -3 -18 -1Z M-24 3L-21 8 -20 4 -17 7 -16 3Z', P.light)
  shape(c, 'M-9 -8L-12 4', null, P.coral, 3)
  shape(c, 'M-5 1L-1 -3M0 1L4 -3', null, P.rose, 1.6)
}

const figures = { warden, reedbow, lamplighter, ferryhand, brute, slinger, hound }

export function drawSilhouette(c, cls, cx, cy, size) {
  c.save()
  c.translate(cx, cy)
  c.scale(size / 54, size / 54)
  figures[cls](c)
  c.restore()
}

function statusGlyphs(c, u) {
  let i = 0
  for (const [status, on] of Object.entries(u.status)) {
    if (!on) continue
    c.save()
    c.translate(21, -20 + 17 * i++)
    oval(c, 0, 0, 9, 9, P.ink, P.silk)
    if (status === 'brace') shape(c, 'M-5 -5L0 -6 5 -5 4 2 0 6 -4 2Z', P.steel, P.light, 1)
    if (status === 'exposed') {
      shape(c, 'M-8 0Q0 -11 8 0Q0 11 -8 0Z', P.lantern)
      oval(c, 0, 0, 3, 3, P.ink)
    }
    if (status === 'pinned') shape(c, 'M0 -6V6M-5 1L0 6 5 1M-5 -5H5', null, P.move, 2)
    c.restore()
  }
}

export function drawUnits(c, s, ui, animator) {
  for (const u of s.units.filter(u => !u.alive)) {
    const { x, y } = center(u)
    c.save()
    c.translate(x - 17, y + 10)
    shape(c, 'M-9 6L0 -9 10 6Z', P.ruin, P.steel)
    shape(c, 'M-3 -2L3 4M-3 4L3 -2', null, P.stone, 2)
    c.restore()
  }
  for (const u of s.units.filter(u => u.alive)) {
    const { x, y } = animator.position(u) ?? center(u)
    const active = s.activeId === u.id && !ui.briefing
    const ally = u.team === 'player', color = ally ? P.lantern : P.coral
    c.save()
    c.translate(x, y)
    glow(c, 0, 0, active ? 53 : 35, color + (active ? 'e8' : '94'))
    if (active) {
      rect(c, -28, -28, 56, 56, color + '30', P.light, 3)
      shape(c, 'M-11 -41H11L0 -28Z', P.gold, P.ink, 2)
    }
    oval(c, 0, 13, 25, 11, P.ink + 'a0')
    if (ally) oval(c, 0, 2, 23, 21, wash(c, -20, 42, P.loam, P.ink), active ? P.light : P.lantern, 3)
    else shape(c, 'M0 -23L26 1 0 25 -26 1Z', P.reaverDark, P.coral, 3)
    drawSilhouette(c, u.cls, 0, -2, 54)
    rect(c, -23, 20, 46, 8, P.ink)
    const tick = 44 / u.maxHp
    for (let i = 0; i < u.maxHp; i++) rect(c, -22 + tick * i, 21, tick - 0.7, 5.5,
      i < u.hp ? ally ? P.gold : P.coral : P.slate)
    statusGlyphs(c, u)
    c.restore()
  }
}
