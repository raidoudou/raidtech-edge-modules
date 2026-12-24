# DiverLink

The Galactic War of Helldivers 2 on the XENEON EDGE: the Major Order and its objectives, the planets fought over, the
dispatches from Super Earth, and Edge Island pop-ups when the war moves. Needs Raidtech Edge Hub 0.16.5 or newer. Not
affiliated with Arrowhead Game Studios or Sony Interactive Entertainment; no game art or font is included.

Its page, with screenshots, the demo and the changelog: **[raidoudou/diverlink](https://github.com/raidoudou/diverlink)**.

- Downloads the war from the game's own servers (`api.live.prod.thehelldiversgame.com`), or from the community mirror
  `api.helldivers2.dev` if they fail: every minute while a screen is connected, never otherwise. Planet names come from
  `helldivers-2/json` on GitHub, once a day. Sends nothing about the user.
- Does not read or touch the game. Keeps the last war and its settings in
  `%APPDATA%\RaidtechEdge\modules-data\helldivers` (also after an uninstall).

Source: [`modules/helldivers`](https://github.com/raidoudou/raidtech-edge/tree/main/modules/helldivers) in the
Raidtech Edge repository, built with `pnpm modules:build helldivers`.
