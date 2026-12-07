# RaiderFlare

An unofficial Edge for ARC Raiders on the XENEON EDGE: your raid at a glance while you play (health, shield, stamina,
ammo, quick use keys, emote wheel, photo camera), the map conditions between raids with a reminder before your
favorites, and the ARC met on each map. Not affiliated with Embark Studios; ARC Raiders is a trademark of Embark
Studios. Called **ARC Raiders Edge** in the Store before 1.6.0; its id stays `arc-raiders`.

Its page, with what it does, screenshots and the changelog: **[raidoudou/raiderflare](https://github.com/raidoudou/raiderflare)**.

- The raid page reads the live data ARC Raiders shares with Stream Deck plugins (the game's local `arc-raiders`
  link: nothing leaves your PC). The game talks to one app at a time.
- Map conditions come from Embark Studios, or from MetaForge when it is unavailable, downloaded by Raidtech Edge Hub
  every 30 minutes.
- Settings and data are kept in `%APPDATA%\RaidtechEdge\modules-data\arc-raiders` (also after an uninstall).

Source: [`modules/arc-raiders`](https://github.com/raidoudou/raidtech-edge/tree/main/modules/arc-raiders) in the
Raidtech Edge repository, built with `pnpm modules:build arc-raiders`.
