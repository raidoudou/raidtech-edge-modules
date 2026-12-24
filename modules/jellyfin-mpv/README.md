# MPV Shim

An add-on of **EdgeFin** (a tab in it) for Jellyfin MPV Shim 3 or later on the same PC, installed separately: starts it,
shows or closes its window, a remote pad, and with an optional direct link to mpv, speed, delays, subtitle size and
chapters. Needs Raidtech Edge Hub 0.16.5 or newer. Not affiliated with Jellyfin or mpv.

Its page, with screenshots and the changelog: **[raidoudou/edgefin](https://github.com/raidoudou/edgefin)**.

- Starts and signals the copy of Jellyfin MPV Shim the user installed; it is not included.
- The direct link is off until the user sets it up: it adds one line to MPV Shim's `mpv.conf`, keeps a copy of the file
  next to it, and is removed in one tap.

Source: [`modules/jellyfin-mpv`](https://github.com/raidoudou/raidtech-edge/tree/main/modules/jellyfin-mpv) in the
Raidtech Edge repository, built with `pnpm modules:build jellyfin-mpv`.
