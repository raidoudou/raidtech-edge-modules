# EdgeFin

A Jellyfin library, player and remote on the XENEON EDGE: films, series and music played there or on any screen with a
Jellyfin app. Needs the user's own Jellyfin server (10.9 or later) and Raidtech Edge Hub 0.16.5 or newer. Not affiliated
with the Jellyfin project.

Its page, with screenshots, the demo and the changelog: **[raidoudou/edgefin](https://github.com/raidoudou/edgefin)**.

- Talks only to the Jellyfin server the user chose. Signs in with Quick Connect: no password is typed on the Xeneon.
- Keeps the server's address and the access token it gave in
  `%APPDATA%\RaidtechEdge\modules-data\jellyfin\account.json` (also after an uninstall: sign out first to end it).
- Ships `hls.js` (Apache 2.0, licence in `hls.LICENSE.txt`) to play what the server converts.

Source: [`modules/jellyfin`](https://github.com/raidoudou/raidtech-edge/tree/main/modules/jellyfin) in the
Raidtech Edge repository, built with `pnpm modules:build jellyfin`.
