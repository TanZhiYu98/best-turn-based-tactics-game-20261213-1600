# Fenward · Saltreach Ford

[![competition](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/c/best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/TanZhiYu98/best-turn-based-tactics-game-20261213-1600/rank.svg)](https://make.fun/c/best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/TanZhiYu98/best-turn-based-tactics-game-20261213-1600/reward.svg)](https://make.fun/c/best-turn-based-tactics-game-20261213-1600)

Four wardens face six Bog Reavers at two tidal crossings. Take the north ridge for a clear shot, hold the shallows with a shield, or vault the channel to catch a Slinger alone. Rout every Reaver before the end of round 12. If the last warden falls, the ford is lost.

![A Reedbow on the ridge weighs a shot into reeds against a possible counter](screenshots/1-decision.jpg)

## Play

Run `node serve.ts` with Node 22.18 or later and open [Saltreach Ford](http://127.0.0.1:8080/) in desktop Chrome. Any static server rooted at `game/` also works. The game uses Canvas and synthesized Web Audio, with no build step, downloads or dependencies. Add `?seed=7` to replay a particular battle. The default seed is 1.

| Input | Action |
| --- | --- |
| Enter or click | Start the battle. Use the arrow keys or pointer to aim. |
| 1 | Move. Inspect a cyan tile for the route and cost, then click or press Enter to go. |
| 2 | Attack. Select an outlined enemy to lock the forecast. Select it again or press Enter to commit. |
| 3 | Use the active warden's ability. Select and confirm a target or landing tile. |
| Esc | Cancel the forecast or return to movement. |
| W | End the activation and brace with all remaining action points. |
| T | Show the striped tiles in enemy attack range from current positions. |
| Space | Skip the enemy sequence. |
| H / F | Toggle the field guide or fullscreen. |
| N | Start a new battle with the next seed after victory or defeat. |

## Rules of the ford

Gold circles mark wardens and crimson diamonds mark Reavers. The strip across the top shows who acts next. Each living unit gets one activation per round and 2 AP. Moving costs 1 AP. You can move twice or move and attack in either order. A basic attack costs 1 AP and can be used once per activation. Bracing adds one guard per spare AP until the unit acts again.

Count steps horizontally and vertically. Mud and ash cost one movement point. Reeds, ridges and shallows cost two. Allies let you pass. Ruins block movement and sight. Deep water blocks movement. Shooting from a ridge adds one range, one damage and 15 points of accuracy. Reeds subtract 25 points from ranged accuracy. Wading makes a target 10 points easier to hit.

| Warden | Ability | Tactic |
| --- | --- | --- |
| Warden | Shove · 1 AP | Push an adjacent foe one tile. An obstruction deals 3 damage. Fire deals 2 on entry. |
| Reedbow | Pin shot · 2 AP | Trade 10 accuracy for a shot that prevents movement on the target's next activation if it hits. |
| Lamplighter | Flare · 1 AP | Mark a foe within four tiles. Until the next hit, ignore cover and gain 10 accuracy and 2 damage. Lamplighter hits ignite reeds. |
| Ferryhand | Vault · 1 AP | Leap two tiles in a straight line across water or units. Attack a foe adjacent to an ally for 10 extra accuracy and 2 extra damage. |

After using Pin shot, the Reedbow must wait two activations before using it again. The other abilities take one activation to recharge.

Burning reeds deal 2 damage on entry and at the start of an activation. They turn to ash after two round changes. Hounds get the same flanking bonus as the Ferryhand. A defender can counter once per round when the forecast shows a reply, even after a miss. On a miss, the log shows the roll and the largest accuracy penalty, if any.

## Reproduce the checks

Run these commands from the repository root with Node 22.23.4.

```sh
node --test
node tools/balance-probe.mjs --seeds 1-200
node tools/check-shots.mjs
MAKEFUN_OUTPUT_DIR=out node main.ts
```

The probe compares greedy play, random player commands, random Reavers and a board without reeds or ridges. It checks replay hashes, damage shares, ability use, accuracy and battle duration. Combat and policy samples use independent seeded generators.

The four URLs in [shots.json](shots.json) replay legal commands and hold the resulting frame. The decision, briefing and clash use seed 7. Seed 30 is the first greedy victory with at least three wardens standing in the probe range. To regenerate the JPEGs, run `node tools/capture-shots.mjs /path/to/chrome` and then the image checker. Capture starts a temporary loopback server and waits for `window.__shotReady`. Normal play exposes `window.render_game_to_text()` and `window.advanceTime(ms)`.

The hand-in copies the static game and JPEGs to the output directory and builds the dossier with the unchanged kit library. The default directory is `/output`.

Released under the [MIT license](LICENSE).
