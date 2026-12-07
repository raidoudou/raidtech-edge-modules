# FlareSync

A RaiderFlare add-on that shows your ArcTracker account on the XENEON EDGE, in a third tab of RaiderFlare: items still
needed and where to find them, quests, projects, research, upgrades, stash and recent raids, with a pop-up in the Edge
Island when a sync brings progress. Not affiliated with ArcTracker or Embark Studios.

Its page, with screenshots, setup and the changelog:
**[raidoudou/raiderflare, Add-on: FlareSync](https://github.com/raidoudou/raiderflare#add-on-flaresync)**.

- Needs RaiderFlare; it installs once RaiderFlare is there and leaves with it.
- Reads ArcTracker's official API with your own keys, kept on your PC in `keys.json` (they never reach the Xeneon).
- If ArcTracker's PC app runs on the same PC, FlareSync also reads what it keeps there, read-only.
- Settings and data are kept in `%APPDATA%\RaidtechEdge\modules-data\flaresync` (also after an uninstall).

Source: [`modules/flaresync`](https://github.com/raidoudou/raidtech-edge/tree/main/modules/flaresync) in the Raidtech
Edge repository, built with `pnpm modules:build flaresync`.
