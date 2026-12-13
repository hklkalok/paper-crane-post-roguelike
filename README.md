# Paper Crane Post 🦢

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/hklkalok/paper-crane-post-roguelike/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/hklkalok/paper-crane-post-roguelike/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A bright little roguelike deckbuilder. You are a courier crane folding
letters into wings, delivering the post across a monsoon archipelago.
Chart a route island by island, build a deck of paper tricks, read every
foe's intent before it lands, and face the Storm Postmaster at the end
of the chart. A full run takes about 10–15 minutes.

## How to play

- **The chart:** each run is a branching map of 15 islands — battles,
  elites, tea houses, stamp shops, lost letters and treasure — ending
  at the boss. Pick your next island; the route you took stays marked.
- **Combat:** you have 3 energy and draw 5 cards a turn. Every enemy
  shows a big intent badge (attack, defend, buff, curse, summon), so
  you always know what is coming and can plan your Block.
- **Deckbuilding:** win a battle, choose 1 of 3 cards (or skip to stay
  lean). Spend stamps at shops, shred weak cards, upgrade favourites
  at tea houses, and pin relics to your satchel for passive powers.
- **Win / lose:** beat the Storm Postmaster for the victory screen with
  full run stats. Hit 0 HP and you are washed out — dry off and retry.

## Card keywords

- **Ink** — apply Marked; marked foes take +2 damage from every hit,
  so multi-hit cards love ink.
- **Fold** — the card stays in your hand at end of turn and banks Block.
- **Gust** — draw, then discard; discarding can trigger other effects.
- **Seal** — exhausts after use, in exchange for a big effect.
- **Echo** — repeats your last played card at half strength.

There are 37 cards across attacks, skills and powers, 12 relics, and
13 kinds of paper-craft foe, from Soggy Imps and Umbrella Crabs to the
Origami Tiger elite and the boss himself, whose storm breaks at half HP.

## Controls

- **Mouse:** click a card to play it; for targeted cards with several
  foes, click the card, then click the foe. Click islands to travel.
- **1–9:** play the card in that hand slot.
- **Space / Enter:** end turn.
- **D:** view your deck. **M:** view the chart in battle. **Esc:** close.
- Sound is synthesised live; the speaker button in the top bar mutes it.

## Running it

Serve the `game/` folder with any static file server and open
`index.html`, or just open the file in a desktop browser. No build
step, no downloads, no network — everything is drawn and sounded in code.

## Source layout

- `game/src/cards.js` — card definitions and keywords
- `game/src/enemies.js` — foes and their intent patterns
- `game/src/relics.js` — passive relics
- `game/src/map.js` — archipelago chart generation
- `game/src/combat.js` — turn engine: energy, drawing, intents
- `game/src/state.js` — run state and seeded randomness
- `game/src/render.js` — every screen, drawn from state
- `game/src/audio.js` — WebAudio synth sound effects
- `game/src/input.js` — mouse and keyboard
- `game/src/events.js` — lost-letter events
- `game/src/main.js` — boot and run flow
