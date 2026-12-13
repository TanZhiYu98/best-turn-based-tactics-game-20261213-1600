export function createRng(seed) {
  let cursor = seed >>> 0
  function next() {
    cursor = (cursor + 0x6d2b79f5) >>> 0
    let bits = Math.imul(cursor ^ (cursor >>> 15), cursor | 1)
    bits ^= bits + Math.imul(bits ^ (bits >>> 7), bits | 61)
    return ((bits ^ (bits >>> 14)) >>> 0) / 4294967296
  }
  return {
    next, int: n => Math.floor(next() * n),
    getState: () => cursor, setState: n => { cursor = n >>> 0 }
  }
}
