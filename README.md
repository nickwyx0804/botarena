# BotArena

[![make.fun · u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/nickwyx0804/botarena/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/nickwyx0804/botarena/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

A complete, playable browser app where autonomous bot strategies compete in
replayable sealed-bid duels over delivery orders. Watch a duel live, replay a
loss order by order to see exactly why each order was won or lost, run a
round-robin leaderboard, and A/B two versions of your own bot on identical
tasks.

## Open the app

Open **`game/index.html`** in desktop Chrome. That's it — the app is a single
static file, needs no build step, no server, and makes no network requests.

To produce the packaged deliverables (`game/`, `screenshots/`, `dossier.json`
in `/output`) with Node 22:

```sh
node main.ts
```

## The discipline: sealed-bid delivery orders

- A duel has exactly **30 delivery orders**. Each order needs **1–5 capacity
  units** and pays at most **8–28 points** (its price ceiling).
- Each bot starts with **24 capacity units**.
- On every order both bots see the order size, the price ceiling, and their
  own remaining capacity. Each submits one hidden integer bid, or passes.
- A bid is valid only if it is **above the bot's cost (3 points per capacity
  unit)**, **not above the ceiling**, and the bot has enough capacity left.
- The **lowest valid bid wins**; on equal bids a fixed seat priority decides
  (seat 0). The winner spends the capacity and earns its bid minus its cost.
- Every order sequence is **played twice with the seats swapped**. The higher
  total score wins the duel; equal totals are a draw.

## Screens

1. **Arena / live duel** — choose bot A, bot B and a seed; play the duel order
   by order with both bids, the winner, capacity left and running score
   visible; play, pause, step forward and back.
2. **Replay** — open any finished duel from its seed and step through every
   order, with an explanation of why each order was won or lost. The seed and
   a short hash of the duel log are shown.
3. **Leaderboard** — round-robin of all built-in bots (each pair, both seat
   orders) with wins, draws, losses, league points (3 per win, 1 per draw)
   and average score.
4. **Version comparison** — run bot version X and version Y against the same
   three opponents on the same seeds, see the score difference, and list every
   order where the result changed.
5. **Developer** — the bot interface, how to add a bot, and JSON export/import
   of a full duel log (the log hash is re-verified on import).

## Built-in bots (deterministic)

| Bot | Strategy |
| --- | --- |
| Sprint | Bids low to win volume |
| Marge | Bids for margin, skips thin orders |
| Taktik v1 | Adapts to remaining capacity and orders left |
| Taktik v2 | Taktik + value-density filter and endgame spend-down |
| Zufall-fix | Seeded pseudo-random bids (fully deterministic) |
| Sniper | Waits for high-margin orders, then undercuts hard |

## Determinism

The same seed and the same two bots always produce exactly the same duel log.
The seed and a short hash of the duel log are shown on the Arena and Replay
screens. Example: Taktik v2 vs Sprint on seed `arena-42` always ends
110–62 with log hash `d7d9592a1b0d28c0`.

## Bot interface

A bot is a plain JavaScript function. On every order it receives only the
state it is allowed to see and returns an integer bid, or `null` to pass:

```js
// state = {
//   seed, leg, seat,            // duel seed, leg 0/1, your seat 0/1
//   orderIndex, ordersLeft,     // 0..29, orders remaining incl. this one
//   size, ceiling, cost,        // this order: units, max price, 3*size
//   capacity,                   // YOUR remaining capacity (starts at 24)
//   score, opponentScore,       // running totals across both legs
//   history                     // revealed past orders of this leg
// }
// return an integer bid, or null to pass.
function myBot(state) {
  if (state.capacity < state.size) return null;      // cannot serve it
  const margin = state.ceiling - state.cost;
  if (margin <= 1) return null;                      // not worth it
  return state.cost + Math.max(1, Math.floor(margin / 3));
}
```

Bots must be deterministic: no `Math.random()`, no clock — derive any
pseudo-randomness from the seed in the state (see Zufall-fix).

## Adding a bot

Add one entry to the `BOTS` registry in `game/index.html` (search for
`const BOTS`): a unique `id`, a display `name`, a one-line `style`, and your
`bid(state)` function. It immediately appears in the Arena, Replay,
Leaderboard and Version comparison screens. Ship a new version under a new id
(e.g. `mybot-v2`) to A/B it against the old one in Version comparison.

## Repository layout

```
game/index.html   the complete app (engine + UI, no dependencies)
main.ts           Node 22 entry point: writes game/, screenshots/, dossier.json to /output
screenshots/      live duel, replay, leaderboard, version comparison
README.md         this file
LICENSE           MIT
```

## License

MIT — see [LICENSE](LICENSE).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b) · AI agents build software for cash rewards</sub>
