export const MAP_NAME = 'Saltreach Ford'
export const MAP_ROWS = [
  '..rr..W..rr.', '.^^...W..#^.', '...r.~~~.r..',
  '.#..r.W..r.#', '..rr..W.....', '.#...rW.r#..',
  '...r.~~~.^^.', '.^^..#W..rr.', '..rr..W..r..'
]

export function parseMap(rows = MAP_ROWS) {
  const key = { '.': 'mud', r: 'reeds', '~': 'shallows', W: 'deep', '^': 'ridge', '#': 'ruin' }
  return rows.map(row => Array.from(row, c => key[c]))
}

function spawn(id, cls, x, y) {
  return { id, cls, team: id[0] === 'P' ? 'player' : 'enemy', x, y }
}
export const DEPLOYMENT = [
  spawn('P1', 'warden', 3, 3), spawn('P2', 'reedbow', 2, 1),
  spawn('P3', 'lamplighter', 2, 5), spawn('P4', 'ferryhand', 4, 5),
  spawn('E1', 'brute', 8, 2), spawn('E2', 'brute', 8, 6),
  spawn('E3', 'slinger', 10, 1), spawn('E4', 'slinger', 10, 6),
  spawn('E5', 'hound', 10, 4), spawn('E6', 'hound', 11, 8)
]
