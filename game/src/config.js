export const AP_PER_ACTIVATION = 2
export const ROUND_LIMIT = 12
export const BURN_DAMAGE = 2
export const BUMP_DAMAGE = 3
export const BURN_ROUNDS = 2
export const HIT_BASE = { melee: 90, ranged: 80 }
export const HIT_CLAMP = [5, 95]
export const MODS = {
  exposed: ['Flare exposed', 10, 2], cover: ['Reeds cover', -25, 0],
  wading: ['Wading', 10, 0], ridge: ['High ground', 15, 1],
  distant: ['Long shot', -10, 0], pincer: ['Pincer', 10, 2],
  pack: ['Pack', 10, 2], pinShot: ['Pin shot', -10, 0], counter: ['Counter', -10, 0]
}
export const TERRAIN = {
  mud: { name: 'Mud flat', cost: 1 },
  reeds: { name: 'Reeds', cost: 2 },
  shallows: { name: 'Shallows', cost: 2 },
  ridge: { name: 'Ridge', cost: 2 },
  deep: { name: 'Deep water', cost: Infinity },
  ruin: { name: 'Ruin', cost: Infinity, opaque: true },
  burning: { name: 'Burning reeds', cost: 2 },
  ash: { name: 'Ash', cost: 1 }
}

function profile(name, hp, mov, atk, def, min, max, speed, ability) {
  return { name, hp, mov, atk, def, min, max, speed, ability }
}
export const UNIT_CLASSES = {
  warden: profile('Warden', 14, 3, 5, 2, 1, 1, 2, 'shove'),
  reedbow: profile('Reedbow', 9, 4, 4, 0, 2, 4, 4, 'pinShot'),
  lamplighter: profile('Lamplighter', 8, 3, 3, 0, 1, 3, 3, 'flare'),
  ferryhand: profile('Ferryhand', 10, 5, 4, 1, 1, 1, 5, 'vault'),
  brute: profile('Brute', 12, 3, 5, 1, 1, 1, 2),
  slinger: profile('Slinger', 7, 3, 3, 0, 2, 4, 4),
  hound: profile('Mire Hound', 7, 5, 3, 0, 1, 1, 6)
}
export const TILE = 60
export const GRID_ORIGIN = { x: 24, y: 100 }
export const PALETTE = {
  peat: '#18211D', panel: '#22302A', mud: '#5E4B36', reeds: '#6F7F33', shallows: '#3E7B82',
  deep: '#173D50', ridge: '#948A72', ruin: '#34343B', burning: '#F26B1D', ash: '#4A4642',
  lantern: '#F4B740', ivory: '#F3EAD3', reaver: '#B23A5A', reaverDark: '#45182F',
  move: '#7FD3E6', attack: '#F0503F', threat: '#F28B30', textDim: '#B9B4A6',
  ink: '#09171a', dusk: '#102627', trim: '#897449', brass: '#cc9b50', gold: '#ffdb80',
  light: '#fff8dc', silk: '#faedc2', fog: '#b8cdc1', green: '#9fd396', rose: '#ff8790',
  wine: '#73253f', plum: '#441c39', coral: '#fc585d', turf: '#536238', grass: '#bcca64',
  loam: '#493b30', sand: '#aa8a61', slate: '#596367', stone: '#bab195', pool: '#245569',
  teal: '#327175', wave: '#86d5cc', steel: '#8fafa8', cape: '#147779', shadow: '#1c3330'
}
