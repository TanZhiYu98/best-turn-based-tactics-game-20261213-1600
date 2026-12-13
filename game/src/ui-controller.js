import { UNIT_CLASSES } from './config.js'
import { legalCommands } from './battle-rules.js'
import { unitById, unitAt, livingUnits } from './battle-state.js'
import { canReach, previewAttack } from './combat-forecast.js'
import { findReachable, pathTo } from './pathfinding.js'
import { point, tileKey, inBounds } from './grid.js'
import { ABILITIES } from './abilities.js'
import { controls, controlX, tileAtPoint } from './screen-layout.js'

export function createUi(s, briefing = false) {
  const ui = { threats: false, guide: false, briefing, hoverControl: -1 }
  refreshUi(ui, s)
  return ui
}

export function refreshUi(ui, s) {
  const u = unitById(s, s.activeId)
  ui.mode = ui.briefing ? 'briefing' : u?.team ?? s.outcome
  ui.commands = ui.mode === 'player' ? legalCommands(s) : []
  ui.reach = ui.mode === 'player' ? findReachable(s, u.id) : new Map()
  ui.danger = new Set()
  const enemies = livingUnits(s, 'enemy')
  if (ui.threats && u && !ui.briefing) s.terrain.forEach((row, y) => row.forEach((_, x) => {
    if (enemies.some(t => canReach(s, t, { x, y }))) ui.danger.add(tileKey(x, y))
  }))
  ui.action = 'move'
  ui.cursor = u ? point(u) : null
  ui.aim = ui.lock = ui.forecast = ui.hover = null
  ui.path = []
}

export function targetOf(s, c) {
  return c.to || (c.ability === 'vault' ? c.target : unitById(s, c.targetId ?? c.target))
}

export function targeting(ui) {
  return ui.commands.filter(c => c.type === (ui.action === 'ability' ? 'ability' : 'attack'))
}

function aimAt(ui, s, tile, click) {
  if (ui.mode !== 'player') return null
  if (tile) ui.cursor = tile
  ui.hover = tile
  if (ui.lock && !click) return null
  ui.path = []
  ui.forecast = ui.aim = null
  if (!tile) return null
  const { x, y } = tile
  const cmd = targeting(ui).find(c => {
    const t = targetOf(s, c)
    return t.x === x && t.y === y
  })
  if (cmd) {
    ui.aim = cmd
    ui.forecast = cmd.ability ? ABILITIES[cmd.ability].preview(s, s.activeId, cmd.target)
      : previewAttack(s, s.activeId, cmd.targetId)
    if (click) {
      if (ui.lock === cmd) return cmd
      ui.lock = cmd
    }
  } else if (click && ui.lock) {
    ui.lock = null
  } else if (ui.action === 'move' && !unitAt(s, x, y) && ui.reach.has(tileKey(x, y))) {
    ui.path = pathTo(ui.reach, x, y)
    if (click) return { type: 'move', unitId: s.activeId, to: { x, y } }
  }
  return null
}

export function handleKey(ui, s, key) {
  key = key.toLowerCase()
  if (key === 'h' || (key === 'escape' && ui.guide)) {
    ui.guide = !ui.guide
    return null
  }
  if (ui.guide) return null
  if (ui.briefing && ['enter', ' '].includes(key)) {
    ui.briefing = false
    refreshUi(ui, s)
    return null
  }
  if (ui.mode !== 'player') return null
  if (key === 'w') return { type: 'wait', unitId: s.activeId }
  if (key === 't') {
    ui.threats = !ui.threats
    const { action, lock, cursor } = ui
    refreshUi(ui, s)
    ui.action = action
    if (lock) aimAt(ui, s, point(targetOf(s, lock)), true)
    else ui.cursor = cursor
  }
  if (['escape', '1', '2', '3'].includes(key)) {
    ui.action = key === '3' ? 'ability' : key === '2' ? 'attack' : 'move'
    ui.lock = ui.forecast = ui.aim = ui.hover = null
    ui.path = []
  }
  if (key === 'enter') return ui.lock || aimAt(ui, s, ui.cursor, true)
  const shift = { arrowup: [0,-1], arrowdown: [0,1], arrowleft: [-1,0], arrowright: [1,0] }[key]
  if (shift) {
    const x = ui.cursor.x + shift[0], y = ui.cursor.y + shift[1]
    if (inBounds(x, y)) {
      ui.lock = null
      aimAt(ui, s, { x, y }, false)
    }
  }
  return null
}

export function handlePointer(ui, s, x, y, type) {
  const click = type === 'click'
  ui.hoverControl = y >= 656 && y <= 708 ? controls.findIndex((_, i) =>
    x >= controlX(i) && x <= controlX(i) + 142) : -1
  if (ui.guide) return click ? handleKey(ui, s, 'h') : null
  if (ui.briefing) return click ? handleKey(ui, s, x < 230 && y > 650 ? 'h' : 'enter') : null
  if (ui.hoverControl >= 0 && click) return handleKey(ui, s, controls[ui.hoverControl][0])
  if (click && ui.lock && x >= 768 && y >= 252 && y < 510) return ui.lock
  return aimAt(ui, s, tileAtPoint(x, y), click)
}
