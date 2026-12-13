import test from 'node:test'
import assert from 'node:assert/strict'
import { stageShot } from '../game/src/shot-scenes.js'
import { renderGameToText } from '../game/src/text-state.js'
import shots from '../shots.json' with { type: 'json' }

test('automation JSON exposes the board, turn, preview, status and objective for all scenes', () => {
  for (const { query } of shots) {
    const q = new URLSearchParams(query)
    const { state, ui } = stageShot(q.get('shot'), Number(q.get('seed')))
    const parsed = JSON.parse(renderGameToText(state, ui))
    for (const key of ['mode','round','roundLimit','activeUnit','turnOrder','units','reachableCount',
      'forecast','threatTilesShown','burningTiles','logTail','outcome']) assert.ok(key in parsed)
    assert.equal(parsed.units.length, 10)
    assert.equal(parsed.roundLimit, 12)
    assert.equal(parsed.mode, ui.mode)
    assert.ok(parsed.logTail.length <= 4)
  }
})
