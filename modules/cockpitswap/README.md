# CockpitSwap

Hands the XENEON EDGE over to **Spooner Systems**, the free Star Citizen cockpit dashboard, and back: one tap starts it
and steps Raidtech Edge's window aside for its window, a swipe from the dock's edge brings Raidtech Edge back. Needs
Raidtech Edge Hub 0.16.31 or newer, with the hub's own window on the Xeneon (not inside iCUE);
set to a floating window, Spooner Systems needs hub 0.16.34 or newer.

Spooner Systems is not included: it is a separate free app by CitizenSpooner, installed from its official page
(https://systems.citizenspooner.com). CockpitSwap only starts the copy the user installed. Not affiliated with
CitizenSpooner, Cloud Imperium Games or CORSAIR.

Its page, with screenshots, the demo and the changelog: **[raidoudou/cockpitswap](https://github.com/raidoudou/cockpitswap)**.

- Looks for `SpoonerSystems.exe` in the user's Documents, Downloads and Desktop folders, or the running copy, or the
  file the user picks in Windows' file dialog. The Xeneon only sends action names; the hub only ever starts that exe.
- Keeps that path in `%APPDATA%\RaidtechEdge\modules-data\cockpitswap` (also after an uninstall). Sends nothing.

Source: [`modules/cockpitswap`](https://github.com/raidoudou/raidtech-edge/tree/main/modules/cockpitswap) in the
Raidtech Edge repository, built with `pnpm modules:build cockpitswap`.
