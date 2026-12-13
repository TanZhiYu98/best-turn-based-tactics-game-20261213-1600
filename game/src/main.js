import { createBattle, unitById } from './battle-state.js'
import { applyCommand } from './battle-rules.js'
import { chooseEnemyCommand } from './enemy-ai.js'
import { drawBoard } from './board-renderer.js'
import { drawUnits } from './unit-renderer.js'
import { drawHud } from './hud-renderer.js'
import { PALETTE, UNIT_CLASSES } from './config.js'
import { fitCanvas, toLogical } from './screen-layout.js'
import { createUi, refreshUi, handlePointer, handleKey } from './ui-controller.js'
import { createAnimator } from './animation-queue.js'
import { createSound } from './sound.js'
import { stageShot } from './shot-scenes.js'
import { renderGameToText } from './text-state.js'
import { logTail } from './combat-log.js'

const canvas = document.querySelector('#board')
const guide = document.querySelector('#how-to-play')
const status = document.querySelector('#status')
const c = canvas.getContext('2d')
const query = new URLSearchParams(location.search)
const inputSeed = Number(query.get('seed') ?? 1)
const seed = Number.isSafeInteger(inputSeed) ? inputSeed : 1
const shot = query.get('shot')
const sound = createSound()
const animator = createAnimator(matchMedia('(prefers-reduced-motion: reduce)').matches)
let state, ui, frozen = false, enemyDelay = 0

function start(n) {
  state = createBattle(n)
  ui = createUi(state, true)
  animator.push([])
  enemyDelay = 0
}

if (['decision','clash','briefing','victory'].includes(shot)) {
  const scene = stageShot(shot, seed)
  state = scene.state
  ui = scene.ui
  frozen = true
  if (shot === 'clash') {
    animator.push(scene.last)
    animator.advance(340)
  }
} else start(seed)

function paint() {
  c.fillStyle = PALETTE.peat
  c.fillRect(0, 0, 1280, 720)
  drawBoard(c, state, ui)
  drawUnits(c, state, ui, animator)
  drawHud(c, state, ui)
  animator.draw(c)
  if (guide.hidden === ui.guide) {
    guide.hidden = !ui.guide
    if (ui.guide) guide.focus()
    else canvas.focus()
  }
}

function announce() {
  const u = unitById(state, state.activeId)
  const turn = ui.briefing ? 'Enter battle' : u ? UNIT_CLASSES[u.cls].name + ', ' + u.ap + ' AP' : state.outcome
  const f = ui.forecast
  status.textContent = turn + '. ' + (f?.hit ? f.hit + '% hit, ' + f.dmg + ' damage.' : logTail(state)[0] || '')
}

function commit(command) {
  const result = applyCommand(state, command)
  if (!result.ok) return
  animator.push(result.events)
  for (const e of result.events) sound.play(e.outcome || e.kind)
  refreshUi(ui, state)
  enemyDelay = 0
  announce()
}

function skip() {
  while (ui.mode === 'enemy') commit(chooseEnemyCommand(state))
  animator.push([])
}

function input(key, pointer) {
  const click = pointer?.type === 'click'
  if (frozen && !key && !click) return
  if (key || click) {
    frozen = false
    if (!shot) sound.unlock()
  }
  if (key === 'f') {
    if (document.fullscreenElement) document.exitFullscreen()
    else document.documentElement.requestFullscreen()
    return
  }
  if (ui.guide && !key && !click) return
  if (ui.guide || key === 'h' || (click && pointer.x >= 774 && pointer.x <= 916 && pointer.y >= 658 && ui.mode === 'enemy')) {
    handleKey(ui, state, key || 'h')
  } else if (state.outcome !== 'ongoing') {
    if (key === 'n' || (click && pointer.y >= 650)) start(state.seed + 1)
  } else if (ui.mode === 'enemy') {
    if (key === ' ') skip()
  } else if (!animator.busy()) {
    const command = key ? handleKey(ui, state, key) : handlePointer(ui, state, pointer.x, pointer.y, pointer.type)
    if (command) commit(command)
  }
  announce()
  paint()
}

function advance(ms) {
  const step = 1000 / 60
  const steps = Math.round(ms / step)
  if (frozen || ui.guide) return
  let redraw = animator.visible()
  for (let i = 0; i < steps; i++) {
    animator.advance(step)
    if (ui.mode === 'enemy' && ++enemyDelay >= 27) {
      commit(chooseEnemyCommand(state))
      redraw = true
    }
  }
  if (redraw) paint()
}

function loop() {
  advance(1000 / 60)
  requestAnimationFrame(loop)
}

window.render_game_to_text = () => renderGameToText(state, ui)
window.advanceTime = ms => {
  if (Number.isFinite(ms) && ms >= 0) advance(ms)
  paint()
}
window.addEventListener('keydown', e => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.target.tagName === 'BUTTON' && e.key === 'Enter') return
  if (ui.guide && !['Escape','h','H'].includes(e.key)) return
  if (e.key.startsWith('Arrow') || e.key === ' ') e.preventDefault()
  if (!e.repeat || e.key.startsWith('Arrow')) input(e.key.toLowerCase())
})
for (const type of ['pointermove','click','pointerleave']) {
  canvas.addEventListener(type, e => input(null, { type, ...toLogical(e) }))
}
guide.querySelector('button').addEventListener('click', () => input('h'))
window.addEventListener('resize', () => { fitCanvas(canvas); paint() })
fitCanvas(canvas)
paint()
announce()
requestAnimationFrame(() => {
  paint()
  window.__shotReady = true
  loop()
})
