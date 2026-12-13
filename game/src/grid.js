import { MAP_ROWS } from './map-data.js'

export const inBounds = (x, y) => x >= 0 && y >= 0 && x < MAP_ROWS[0].length && y < MAP_ROWS.length
export const tileKey = (x, y) => y * MAP_ROWS[0].length + x
export const keyToTile = k => ({ x: k % MAP_ROWS[0].length, y: Math.floor(k / MAP_ROWS[0].length) })
export const manhattan = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y)
export const point = ({ x, y }) => ({ x, y })
export function neighbors4(x, y) {
  return [{ x, y: y - 1 }, { x: x - 1, y }, { x: x + 1, y }, { x, y: y + 1 }]
    .filter(p => inBounds(p.x, p.y))
}
