import assert from 'node:assert/strict'
import { lstatSync, readFileSync, readdirSync } from 'node:fs'
import shots from '../shots.json' with { type: 'json' }

function jpegSize(bytes) {
  assert.equal(bytes.readUInt16BE(0), 0xffd8)
  assert.equal(bytes.readUInt16BE(bytes.length - 2), 0xffd9)
  let p = 2
  while (p + 9 < bytes.length) {
    const marker = bytes.readUInt16BE(p)
    if (marker === 0xffc0 || marker === 0xffc2) {
      return [bytes.readUInt16BE(p + 7), bytes.readUInt16BE(p + 5)]
    }
    if (marker === 0xffda) break
    p += 2 + bytes.readUInt16BE(p + 2)
  }
  assert.fail('Missing JPEG frame header')
}

const entries = readdirSync('screenshots').sort()
assert.equal(entries.length, 4)
assert.deepEqual(entries, shots.map(s => s.name))
for (const file of entries) {
  assert.match(file, /^[a-zA-Z0-9_][a-zA-Z0-9_.-]{0,123}\.jpg$/)
  const path = 'screenshots/' + file
  assert.ok(lstatSync(path).isFile())
  const bytes = readFileSync(path)
  assert.ok(bytes.length <= 262144, path + ' exceeds 256 KiB')
  const size = jpegSize(bytes)
  assert.deepEqual(size, [1280, 720])
  console.log(file, size.join('×'), bytes.length, 'bytes')
}
