# EdgeStart

Your installed PC games on the XENEON EDGE: their covers, playtime and last session, **Play** in one tap, a timer while
you play, in six views, with the Edge Island while you play. Steam, Epic Games, Battle.net, Riot Client, Ubisoft
Connect, GOG, Rockstar Games, the EA app, Xbox / Microsoft Store, Amazon Games, HoYoPlay, the RSI Launcher, Roblox and
Minecraft, found by themselves. Not affiliated with any of these stores. Called **EdgePlay** before 1.7.1; its id stays
`edgeplay`.

Its page, with screenshots of every view and the changelog: **[raidoudou/edgestart](https://github.com/raidoudou/edgestart)**.

- Reads the launchers' own files on your PC and never writes to them. The Xeneon only sends a game's id; the hub
  never runs anything else.
- Settings, playtime and covers are kept in `%APPDATA%\RaidtechEdge\modules-data\edgeplay` (also after an uninstall).

Source: [`modules/edgeplay`](https://github.com/raidoudou/raidtech-edge/tree/main/modules/edgeplay) in the Raidtech
Edge repository, built with `pnpm modules:build edgeplay`.
