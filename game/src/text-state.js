import { UNIT_CLASSES, ROUND_LIMIT } from './config.js'
import { unitById } from './battle-state.js'
import { maxRange } from './combat-forecast.js'
import { keyToTile } from './grid.js'
import { logTail } from './combat-log.js'

export function renderGameToText(s, ui) {
  const a = unitById(s, s.activeId)
  return JSON.stringify({
    mode: ui.mode, guide: ui.guide, seed: s.seed, round: s.round, roundLimit: ROUND_LIMIT,
    coordinates: 'Top left (0,0), x right, y down', terrain: s.terrain,
    activeUnit: ui.briefing || !a ? null : { id: a.id, cls: a.cls, ap: a.ap, x: a.x, y: a.y },
    turnOrder: s.order, orderIndex: s.orderIndex, action: ui.action, cursor: ui.cursor,
    locked: !!ui.lock, commands: ui.commands,
    units: s.units.map(u => ({ ...u, mov: u.status.pinned ? 0 : UNIT_CLASSES[u.cls].mov,
      range: [UNIT_CLASSES[u.cls].min, maxRange(s, u)] })),
    reachableCount: ui.reach.size, forecast: ui.forecast, threatTilesShown: ui.danger.size,
    burningTiles: Object.entries(s.burn).map(([k, rounds]) => ({ ...keyToTile(+k), rounds })),
    logTail: logTail(s), outcome: s.outcome, stats: s.stats
  })
}
