import { GRID_ORIGIN, TILE } from './config.js'
import { inBounds } from './grid.js'

export function fitCanvas(canvas) {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720)
  canvas.style.width = 1280 * scale + 'px'
  canvas.style.height = 720 * scale + 'px'
  canvas.width = Math.round(1280 * scale * devicePixelRatio)
  canvas.height = Math.round(720 * scale * devicePixelRatio)
  canvas.getContext('2d').setTransform(canvas.width / 1280, 0, 0, canvas.height / 720, 0, 0)
}

export function toLogical(evt) {
  const rect = evt.currentTarget.getBoundingClientRect()
  return { x: (evt.clientX - rect.left) * 1280 / rect.width, y: (evt.clientY - rect.top) * 720 / rect.height }
}

export function tileAtPoint(px, py) {
  const x = Math.floor((px - GRID_ORIGIN.x) / TILE), y = Math.floor((py - GRID_ORIGIN.y) / TILE)
  return inBounds(x, y) ? { x, y } : null
}

export function center({ x, y }) {
  return { x: GRID_ORIGIN.x + (x + 0.5) * TILE, y: GRID_ORIGIN.y + (y + 0.5) * TILE }
}

export const controls = [
  ['1', 'Move'], ['2', 'Attack'], ['3', 'Ability'], ['w', 'Brace'], ['t', 'Threats'], ['h', 'Guide']
]
export const controlX = i => 24 + i * 150
