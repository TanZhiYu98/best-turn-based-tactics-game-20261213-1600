import { mkdirSync, cpSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { buildDossier, DossierError } from './vendor/makefun-game.ts'

const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output'
mkdirSync(destination, { recursive: true })
for (const folder of ['game', 'screenshots']) {
  cpSync(join(import.meta.dirname, folder), join(destination, folder), { recursive: true })
}

try {
  const packet = buildDossier(destination, {
    game_max_bytes: 48 * 1024 ** 2,
    game_path_max_bytes: 1000,
    game_max_files: 993,
    screenshots: { max_bytes: 256 * 1024, max: 4 },
    text_max_bytes: 160 * 1024
  })
  writeFileSync(join(destination, 'dossier.json'), packet)
} catch (error) {
  if (!(error instanceof DossierError)) throw error
  console.error(error.message)
  process.exitCode = 1
}
