import { runBattle, greedyPlayerCommand, randomPlayerCommand } from '../game/src/policies.js'
import { livingUnits, stateHash } from '../game/src/battle-state.js'
import { UNIT_CLASSES } from '../game/src/config.js'

const arg = process.argv.indexOf('--seeds')
const [lo, hi] = (arg < 0 ? '1-200' : process.argv[arg + 1]).split('-').map(Number)
const n = hi - lo + 1
if (!Number.isInteger(n) || n < 1) throw Error('Expected --seeds 1-200')
const wins = [], damage = {}, uses = {}, comboTypes = {}
let lucky = 0, easy = 0, flat = 0, combos = 0, matches = 0, victorySeed = null
let low = 100, high = 0, hits = 0, attempts = 0, sum = 0, ranged = 0, terrain = 0
function collect(into, counts) {
  for (const [k, v] of Object.entries(counts)) into[k] = (into[k] || 0) + v
}
for (let seed = lo; seed <= hi; seed++) {
  const battle = runBattle(seed)
  if (battle.outcome === 'victory') {
    wins.push(battle.rounds)
    if (livingUnits(battle.state, 'player').length >= 3) victorySeed ??= seed
  }
  if (stateHash(battle.state) === stateHash(runBattle(seed).state)) matches++
  lucky += Number(runBattle(seed, randomPlayerCommand).outcome === 'victory')
  easy += Number(runBattle(seed, greedyPlayerCommand, { enemyPolicy: randomPlayerCommand }).outcome === 'victory')
  flat += Number(runBattle(seed, greedyPlayerCommand, { plain: true }).outcome === 'victory')
  collect(damage, battle.stats.damage)
  collect(uses, battle.stats.uses)
  combos += battle.stats.combos
  for (const e of battle.log) {
    if (e.kind === 'bump' || (e.kind === 'burn' && e.attackerId === 'P1')) collect(comboTypes, { [e.kind]: 1 })
    if (e.kind !== 'miss' && e.kind !== 'hit') continue
    if (e.kind === 'hit') {
      hits++
      for (const m of e.mods) if (['exposed','pincer'].includes(m.id)) collect(comboTypes, { [m.id]: 1 })
    }
    if (e.distance > 1) {
      ranged++
      if (e.terrainBonus) terrain++
    }
    low = Math.min(low, e.hit)
    high = Math.max(high, e.hit)
    sum += e.hit
    attempts++
  }
}
const normalize = (counts, total) => Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, v / total]))
const shares = normalize(damage, Object.values(damage).reduce((a, b) => a + b))
const abilities = normalize(uses, n)
const classes = Object.values(UNIT_CLASSES)
const safe = classes.every(a => classes.every(t => Math.max(1, a.atk - t.def) < t.hp))
wins.sort((a, b) => a - b)
const median = (wins[Math.floor((wins.length - 1) / 2)] + wins[Math.floor(wins.length / 2)]) / 2
const rate = wins.length / n, gap = (wins.length - lucky) / n, mean = sum / attempts, actual = 100 * hits / attempts
const delta = Math.abs(wins.length - flat) / n
const results = {
  P1: { wins: wins.length, rate, pass: rate >= 0.55 && rate <= 0.85 },
  P2: { random: lucky / n, gap, pass: lucky / n <= 0.10 && gap >= 0.45 },
  P3: { median, max: wins.at(-1), pass: median >= 6 && median <= 10 && wins.at(-1) <= 12 },
  P4: { shares, pass: Object.values(shares).every(v => v >= 0.12 && v <= 0.40) },
  P5: { abilities, combos: combos / n, comboTypes,
    pass: Object.values(abilities).every(v => v >= 0.8) && combos / n >= 2 },
  P6: { low, high, mean, actual, attempts, pass: low >= 5 && high <= 95 && mean >= 65 && mean <= 85 && Math.abs(mean - actual) <= 4 },
  P7: { pairs: classes.length ** 2, pass: safe },
  P8: { randomEnemy: easy / n, pass: easy / n >= 0.95 && (easy - wins.length) / n >= 0.10 },
  P9: { plain: flat / n, delta, terrainShare: terrain / ranged, pass: delta >= 0.05 && terrain / ranged >= 0.10 },
  P10: { matches, pass: matches === n }
}
console.log(JSON.stringify({ lo, hi, victorySeed, ...results }, null, 2))
if (Object.values(results).some(r => !r.pass)) process.exitCode = 1
