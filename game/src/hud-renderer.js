import { PALETTE as P, TERRAIN, UNIT_CLASSES, ROUND_LIMIT } from './config.js'
import { MAP_NAME } from './map-data.js'
import { livingUnits, unitById, unitAt } from './battle-state.js'
import { maxRange } from './combat-forecast.js'
import { ABILITIES } from './abilities.js'
import { terrainAt } from './terrain-rules.js'
import { tileKey } from './grid.js'
import { controls, controlX } from './screen-layout.js'
import { drawSilhouette } from './unit-renderer.js'
import { terrainGlyph } from './board-renderer.js'
import { logTail } from './combat-log.js'
import { diamond, glow, label, oval, rect, shape, wash } from './drawing.js'

const names = u => UNIT_CLASSES[u.cls].name
const signed = n => n < 0 ? '−' + -n : '+' + n

function divider(c, y) {
  rect(c, 787, y, 450, 1, P.trim)
  diamond(c, 1012, y, 5, P.brass, P.ink)
}

function turnStrip(c, s, ui) {
  const remaining = livingUnits(s, 'enemy').length
  if (s.outcome !== 'ongoing') {
    const win = s.outcome === 'victory'
    glow(c, 260, 50, 380, (win ? P.lantern : P.reaver) + '36')
    label(c, win ? 'VICTORY' : 'DEFEAT', 22, 52, 96, win ? P.gold : P.rose, 'title', 'left', 590)
    label(c, MAP_NAME, 1248, 46, 44, P.ivory, 'title', 'right')
    return
  }
  label(c, 'Round', 26, 23, 20, P.fog, 'bold')
  label(c, s.round, 24, 60, 46, P.gold, 'title')
  label(c, '/ ' + ROUND_LIMIT, s.round > 9 ? 80 : 58, 62, 26, P.ivory, 'bold')
  rect(c, 145, 17, 1, 56, P.trim)
  label(c, 'Turn', 164, 33, 21, P.ivory, 'bold')
  label(c, 'order', 164, 57, 21, P.ivory, 'bold')
  const units = s.order.map(id => unitById(s, id)).filter(u => u.alive)
  let x = 243
  for (const u of units) {
    const current = !ui.briefing && s.activeId === u.id, ally = u.team === 'player'
    const size = current ? 72 : 56
    const color = ally ? P.gold : P.rose
    c.save()
    c.translate(x + size / 2, 45)
    if (s.order.indexOf(u.id) < s.orderIndex) c.globalAlpha = 0.58
    if (current) glow(c, 0, 0, 65, P.lantern + '74')
    const edge = size / 2
    rect(c, -edge, -edge, size, size, ally ? P.shadow : P.reaverDark, current ? P.gold : color + '70', current ? 3 : 1)
    if (ally) oval(c, 0, -1, edge - 5, edge - 5, P.ink + '70', P.lantern + '99', 2)
    else diamond(c, 0, 0, edge - 2, P.wine, P.coral)
    drawSilhouette(c, u.cls, 0, 0, size * 0.88)
    rect(c, -edge, edge - 3, size * u.hp / u.maxHp, 3, color)
    if (current) diamond(c, 0, edge, 6, P.gold, P.ink)
    c.restore()
    x += size + 8
  }
  rect(c, 928, 17, 1, 56, P.trim)
  shape(c, 'M958 66V22M960 24Q977 15 994 24L987 35 994 46Q976 38 960 47Z', P.reaver, P.rose, 2)
  label(c, 'Rout the Bog Reavers', 1008, 31, 22, P.ivory, 'bold', 'left', 246)
  label(c, remaining + ' left', 1008, 61, 28, P.rose, 'title')
}

function statsLine(s, u) {
  const spec = UNIT_CLASSES[u.cls], max = maxRange(s, u)
  return 'Move ' + (u.status.pinned ? 0 : spec.mov) + '     Attack ' + spec.atk +
    '     Guard ' + (spec.def + u.status.brace) + '     Range ' + (max === spec.min ? max : spec.min + '–' + max)
}

function activeCard(c, s, u) {
  const spec = UNIT_CLASSES[u.cls], skill = ABILITIES[spec.ability]
  const color = u.team === 'player' ? P.gold : P.rose
  glow(c, 825, 152, 66, color + '40')
  oval(c, 824, 150, 36, 36, P.ink, color, 2)
  drawSilhouette(c, u.cls, 824, 150, 75)
  label(c, spec.name, 875, 132, 34, color, 'title', 'left', 222)
  label(c, u.hp + '/' + u.maxHp + ' HP', 876, 169, 18, P.ivory, 'bold', 'left', 90)
  rect(c, 970, 163, 114, 11, P.ink)
  rect(c, 970, 163, 114 * u.hp / u.maxHp, 11, P.green)
  for (let i = 0; i < 2; i++) diamond(c, 1126 + i * 34, 149, 15, i < u.ap ? color : P.ink, color)
  label(c, u.ap + ' AP', 1238, 149, 24, color, 'bold', 'right')
  label(c, statsLine(s, u), 790, 201, 20, P.ivory, 'bold', 'left', 444)
  const cd = u.cooldowns[spec.ability]
  const text = skill ? skill.name + '  ·  ' + skill.ap + ' AP' + (cd ? '  ·  Rest ' + (cd - Number(u.abilityUsed)) + ' turns' : '  ·  Ready')
    : 'Bog Reavers move automatically'
  label(c, text, 790, 230, 19, P.fog)
}

function attackCard(c, s, ui, f) {
  const t = unitById(s, f.targetId), a = unitById(s, f.attackerId)
  label(c, names(a) + '  →  ' + names(t), 791, 271, 25, P.ivory, 'title', 'left', 314)
  label(c, ui.lock ? 'Locked' : 'Forecast', 1234, 271, 18, P.gold, 'bold', 'right')
  rect(c, 788, 293, 446, 66, P.ink + 'a0')
  label(c, 'Hit', 801, 328, 23, P.fog, 'bold')
  label(c, f.hit + '%', 853, 328, 48, P.move, 'bold')
  rect(c, 997, 303, 1, 46, P.trim)
  label(c, 'Damage', 1017, 328, 23, P.fog, 'bold')
  label(c, f.dmg, 1219, 328, 48, P.rose, 'bold', 'right')
  label(c, names(t) + '   ' + t.hp + ' → ' + f.targetHpAfter + ' HP', 791, 380, 21, P.ivory, 'bold')
  label(c, f.kills ? 'Lethal' : f.kind === 'pinShot' ? 'Pins on hit' : f.igniteTile ? 'Ignites reeds' : 'On hit',
    1233, 380, 18, P.rose, 'bold', 'right')
  const mods = f.mods.length ? f.mods : [{ label: 'Base chance', hit: f.base, dmg: 0 }]
  mods.forEach((m, i) => {
    const columns = mods.length > 2
    const x = 791 + (columns ? i % 2 * 226 : 0)
    const y = 410 + (columns ? Math.floor(i / 2) * 24 : i * 24)
    const color = m.hit < 0 ? P.rose : P.green
    label(c, signed(m.hit) + (columns ? '  ' : ' hit    ') + m.label, x, y, 20, color, 'bold', 'left', columns ? 218 : 296)
    if (m.dmg && !columns) label(c, '+' + m.dmg + ' damage', 1232, y, 19, color, 'bold', 'right')
  })
  const reason = f.kills ? 'lethal hit' : t.counterUsed ? 'already used' : 'out of range'
  const reply = f.counter ? 'Counter   ' + f.counter.hit + '% hit   ·   ' + f.counter.dmg + ' damage' : 'No counter — ' + reason
  label(c, reply, 792, 470, 21, P.gold, 'bold')
  label(c, ui.lock ? 'Enter to commit     Esc to cancel' : 'Select the target to lock your forecast', 792, 497, 18, P.fog)
}

function fieldCard(c, s, u, ui) {
  const f = ui.forecast, skill = ABILITIES[UNIT_CLASSES[u.cls].ability]
  if (f?.hit) return attackCard(c, s, ui, f)
  const activeSkill = ui.action === 'ability'
  const p = ui.hover || u
  const terrain = terrainAt(s, p.x, p.y)
  const other = unitAt(s, p.x, p.y)
  const detail = {
    mud: 'Open ground', reeds: 'Ranged attacks suffer −25 hit', ridge: 'Ranged +15 hit, +1 damage and range',
    deep: 'Impassable except by Vault', ruin: 'Blocks movement and sight', ash: 'Burnt ground has no cover',
    shallows: 'Attackers gain +10 hit against waders', burning: '2 damage on entry and activation'
  }
  label(c, activeSkill ? skill.name : other && other !== u ? names(other) + '  ·  ' + other.hp + ' HP' : TERRAIN[terrain].name,
    790, 277, 28, P.ivory, 'title')
  label(c, activeSkill ? skill.hint : other && other !== u ? statsLine(s, other) : detail[terrain],
    790, 311, 20, P.fog, '', 'left', 442)
  if (ui.path.length) {
    const cost = ui.reach.get(tileKey(p.x, p.y)).cost
    label(c, 'Path cost ' + cost + '   ·   1 AP', 790, 353, 24, P.move, 'bold')
    const danger = ui.path.filter(q => terrainAt(s, q.x, q.y) === 'burning').length
    label(c, danger ? 'Crossing fire costs ' + 2 * danger + ' HP' : 'Click or press Enter to move', 790, 388, 19, danger ? P.rose : P.ivory)
  } else if (f) {
    const info = f.kind === 'shove' ? f.bump ? 'Collision — 3 damage' : f.burn ? 'Into fire — 2 damage' : 'Push back 1 tile'
      : f.kind === 'flare' ? 'Expose until the next hit' : f.burn ? 'Land in fire — lose 2 HP' : 'Leap across the gap'
    label(c, info, 790, 356, 24, P.gold, 'bold')
    label(c, ui.lock ? 'Enter to commit     Esc to cancel' : 'Select to lock the action', 790, 389, 19, P.ivory)
  } else if (ui.mode === 'player') {
    const count = ui.commands.filter(cmd => cmd.type === (activeSkill ? 'ability' : 'attack')).length
    let advice = count ? 'Select a marked target to preview' : 'No target in range'
    if (activeSkill && !count && (u.cooldowns[UNIT_CLASSES[u.cls].ability] || u.ap < skill.ap)) advice = 'Ability unavailable this turn'
    label(c, advice, 790, 354, 22, P.gold, 'bold')
    label(c, activeSkill ? 'Esc returns to movement' : 'Move on cyan tiles or brace for +' + u.ap + ' guard', 790, 387, 20, P.fog)
  } else label(c, 'Reaver turn    ·    Space to skip', 790, 364, 22, P.rose, 'bold')
  const fire = Object.keys(s.burn).length
  const impact = s.log.findLast(e => e.kind === 'bump' || e.kind === 'shove' && e.burn)
  if (fire && !activeSkill) {
    label(c, 'Burning reeds   ·   ' + fire + (fire === 1 ? ' tile' : ' tiles'), 790, 440, 26, P.threat, 'title')
    const note = impact ? 'Last shove hit ' + names(unitById(s, impact.targetId)) + ' for ' + impact.dmg :
      'Entry and activation cost 2 HP'
    label(c, note, 790, 477, 20, P.ivory)
  } else if (skill && !activeSkill) {
    label(c, skill.name, 790, 443, 24, P.gold, 'title')
    label(c, skill.hint, 790, 478, 20, P.ivory)
  } else {
    label(c, 'Saltreach Ford', 790, 444, 24, P.gold, 'title')
    label(c, 'Rout all Reavers by round 12', 790, 478, 20, P.ivory)
  }
}

function briefing(c, s) {
  glow(c, 1012, 164, 240, P.lantern + '24')
  label(c, 'Fenward', 1012, 155, 96, P.gold, 'title', 'center', 442)
  label(c, MAP_NAME, 1012, 221, 30, P.ivory, 'title', 'center')
  label(c, 'Rout 6 Bog Reavers before the tide closes', 1012, 259, 20, P.fog, '', 'center')
  label(c, 'the ford at the end of round 12.', 1012, 283, 20, P.fog, '', 'center')
  divider(c, 306)
  const roles = ['Shove into walls', 'Pin a foe in place', 'Expose and ignite', 'Vault over water']
  livingUnits(s, 'player').forEach((u, i) => {
    const y = 337 + i * 47
    drawSilhouette(c, u.cls, 812, y, 46)
    label(c, names(u), 849, y, 22, P.ivory, 'title')
    label(c, roles[i], 1232, y, 19, P.gold, '', 'right')
  })
  divider(c, 506)
  const legend = ['reeds','shallows','ridge','deep','ruin','mud']
  const tips = ['Cover', 'Exposed', 'Range', 'Blocked', 'No sight', 'Open']
  legend.forEach((t, i) => {
    const x = 790 + i % 3 * 151, y = 543 + Math.floor(i / 3) * 56
    rect(c, x, y - 20, 40, 40, P[t], P.trim)
    c.save()
    c.translate(x + 20, y)
    c.scale(0.78, 0.78)
    terrainGlyph(c, t)
    c.restore()
    label(c, TERRAIN[t].name, x + 48, y - 9, 16, P.ivory, 'bold', 'left', 98)
    label(c, tips[i], x + 48, y + 11, 16, P.fog)
  })
}

function results(c, s) {
  const st = s.stats, won = s.outcome === 'victory'
  const standing = livingUnits(s, 'player').length
  const mvp = Object.keys(st.damage).sort((a, b) => st.damage[b] - st.damage[a])[0]
  label(c, won ? 'The ford holds' : standing ? 'The tide closes the ford' : 'The wardens fell',
    1012, 151, 38, P.gold, 'title', 'center', 438)
  divider(c, 193)
  const rows = [
    ['Rounds', s.round + ' / ' + ROUND_LIMIT], ['Wardens standing', standing + ' / 4'],
    ['Damage dealt', st.dealt], ['Damage taken', st.taken],
    ['Hits / misses', st.hits + ' / ' + st.misses], ['Combos', st.combos]
  ]
  rows.forEach(([k, v], i) => {
    label(c, k, 805, 232 + i * 46, 22, P.fog)
    label(c, v, 1217, 232 + i * 46, 26, P.ivory, 'bold', 'right')
  })
  divider(c, 507)
  glow(c, 865, 572, 77, P.lantern + '66')
  drawSilhouette(c, mvp, 865, 573, 109)
  label(c, 'MVP   ' + UNIT_CLASSES[mvp].name, 946, 554, 29, P.gold, 'title', 'left', 280)
  label(c, st.damage[mvp] + ' damage dealt', 946, 595, 22, P.ivory)
}

function footer(c, ui, u) {
  if (ui.briefing || !u) {
    label(c, ui.briefing ? 'H    Field guide' : 'N    New battle', 27, 683, 22, P.gold, 'bold')
    label(c, ui.briefing ? 'Four wardens. Two crossings. Twelve rounds.' : 'Fenward', 474, 684, 23, P.fog, 'title', 'center', 478)
    rect(c, 768, 657, 488, 50, P.lantern, P.gold, 2)
    label(c, ui.briefing ? 'Enter battle' : 'Play again', 1012, 683, 25, P.ink, 'bold', 'center')
    return
  }
  controls.forEach(([key, name], i) => {
    const x = controlX(i)
    const selected = ui.mode === 'player' && (['move','attack','ability'][i] === ui.action || (i === 4 && ui.threats))
    const color = [P.move, P.rose, P.gold, P.ivory, P.threat, P.ivory][i]
    const lit = ui.hoverControl === i || selected
    const title = i === 2 ? ABILITIES[UNIT_CLASSES[u.cls].ability]?.name ?? name : name
    rect(c, x, 658, 142, 49, lit ? color + '24' : P.panel, lit ? color : P.slate, lit ? 2 : 1)
    rect(c, x + 9, 668, 29, 29, P.ink, color + '90')
    label(c, key.toUpperCase(), x + 23, 684, 18, color, 'bold', 'center')
    label(c, title, x + 47, 684, 20, lit ? color : P.ivory, 'bold', 'left', 89)
  })
  const tip = ui.mode === 'enemy' ? 'Space   Skip enemy turn' : ui.lock ? 'Enter   Confirm attack' :
    ui.threats ? 'Stripes show enemy range' : 'Arrows   Aim     Enter   Select'
  label(c, tip, 1250, 684, 20, ui.lock ? P.gold : P.fog, 'bold', 'right', 312)
}

export function drawHud(c, s, ui) {
  rect(c, 0, 0, 1280, 90, wash(c, 0, 90, P.panel, P.ink))
  rect(c, 0, 89, 1280, 1, P.trim)
  turnStrip(c, s, ui)
  rect(c, 768, 96, 488, 548, wash(c, 96, 548, P.panel, P.dusk), P.trim, 2)
  for (const x of [769,1255]) for (const y of [97,643]) diamond(c, x, y, 5, P.lantern, P.ink)
  const u = unitById(s, s.activeId)
  if (ui.briefing) briefing(c, s)
  else if (!u) results(c, s)
  else {
    activeCard(c, s, u)
    divider(c, 248)
    fieldCard(c, s, u, ui)
    divider(c, 517)
    label(c, 'Battle log', 790, 538, 20, P.gold, 'title')
    logTail(s).forEach((line, i) => label(c, line, 790, 562 + i * 21, 16,
      line.includes('missed') ? P.rose : i ? P.fog : P.ivory, '', 'left', 444))
  }
  footer(c, ui, u)
}
