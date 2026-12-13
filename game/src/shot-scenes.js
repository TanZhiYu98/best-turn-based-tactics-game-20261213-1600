import { createBattle } from './battle-state.js'
import { applyCommand } from './battle-rules.js'
import { chooseEnemyCommand } from './enemy-ai.js'
import { runBattle } from './policies.js'
import { createUi, handleKey, handlePointer } from './ui-controller.js'
import { center } from './screen-layout.js'

/* These routes contain only player choices. Reavers decide at playback time. */
const routes = {
  decision: [[5,6], 'E5', [5,1], [5,2], [4,6], 'E5', [4,2], '-', '-'],
  clash: [
    '-', [2,4], [4,6], '-', [3,4], [3,5], '-', ['pinShot','E2'], 'E6',
    [4,4], [5,4], ['shove','E6'], 'E5', [6,6], 'E6', ['flare','E3'],
    [5,2], 'E1', [5,5], 'E4'
  ]
}

function decode(unitId, input) {
  if (input === '-') return { type: 'wait', unitId }
  if (typeof input === 'string') return { type: 'attack', unitId, targetId: input }
  const [x, y] = input
  return typeof x === 'number' ? { type: 'move', unitId, to: { x, y } }
    : { type: 'ability', unitId, ability: x, target: y }
}

export function stageShot(name, seed) {
  const state = name === 'victory' ? runBattle(seed).state : createBattle(seed)
  const route = routes[name] ?? []
  let last = []
  for (let i = 0; i < route.length;) {
    const cmd = state.activeId?.startsWith('E') ? chooseEnemyCommand(state) : decode(state.activeId, route[i++])
    const result = applyCommand(state, cmd)
    if (!result.ok) throw Error('Invalid scene input at step ' + i)
    last = result.events
  }
  const ui = createUi(state, name === 'briefing')
  if (name === 'decision') {
    handleKey(ui, state, 't')
    const p = center({ x: 9, y: 2 })
    handlePointer(ui, state, p.x, p.y, 'click')
  }
  return { state, ui, last }
}
