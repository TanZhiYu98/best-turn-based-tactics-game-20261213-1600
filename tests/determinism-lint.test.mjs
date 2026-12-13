import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'

test('static game has local references, no dynamic code, unseeded random or wall clock', () => {
  for (const file of readdirSync('game', { recursive: true })) {
    if (!/\.(m?js|html)$/.test(file)) continue
    const path = join('game', file)
    const source = readFileSync(path, 'utf8')
    assert.doesNotMatch(source, /Math\.random|\bDate\b|performance\.now|\beval\s*\(|new\s+Function|https?:|['"`]\/\/|import\s*\(/, file)
    for (const [, spec] of source.matchAll(/(?:\b(?:from|import)\s*|\b(?:src|href)\s*=\s*)['"]([^'"]+)['"]/g)) {
      if (spec.startsWith('data:')) continue
      assert.ok(spec.startsWith('./'), spec)
      const local = join(dirname(path), spec)
      assert.ok(!relative('game', local).startsWith('..') && statSync(local).isFile(), spec)
    }
  }
})

test('owner wallet matches the anchor and badges name this repository', () => {
  const read = path => readFileSync(path, 'utf8')
  const owner = JSON.parse(read('.makefun/owner.json'))
  assert.match(owner.wallet, /^[1-9A-HJ-NP-Za-km-z]{32,44}$/)
  assert.equal(owner.wallet, JSON.parse(read('.makefun/freshness.json')).wallet)
  const readme = read('README.md')
  const slug = 'best-turn-based-tactics-game-20261213-1600'
  for (const label of ['competition','rank','reward']) {
    const path = label === 'competition' ? slug : [slug, 'TanZhiYu98', slug, label].join('/')
    assert.ok(readme.includes('[![' + label + '](https://make.fun/badge/' + path + '.svg)](https://make.fun/c/' + slug + ')'))
  }
})
