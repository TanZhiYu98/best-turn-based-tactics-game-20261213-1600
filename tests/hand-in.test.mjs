import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

test('dossier library is the unchanged kit file', () => {
  const bytes = readFileSync('vendor/makefun-game.ts')
  assert.equal(createHash('sha256').update(bytes).digest('hex'),
    'dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129')
})

test('two independent Node hand-ins match for every output byte', t => {
  function build() {
    const dir = mkdtempSync(join(tmpdir(), 'fenward-'))
    t.after(() => rmSync(dir, { recursive: true }))
    execFileSync(process.execPath, ['main.ts'], { env: { MAKEFUN_OUTPUT_DIR: dir } })
    const files = readdirSync(dir, { recursive: true }).sort()
    return Object.fromEntries(files.filter(f => statSync(join(dir, f)).isFile())
      .map(f => [f, readFileSync(join(dir, f))]))
  }
  const first = build()
  assert.ok(first['dossier.json'].length <= 1572864)
  assert.equal(JSON.parse(first['dossier.json']).images.length, 4)
  assert.deepEqual(first, build())
})
