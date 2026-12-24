# AppSwap

Any window of the PC, full screen on the XENEON EDGE, and back exactly where it was: tap it in the list, or drag it
there with the mouse; a swipe from the dock's edge brings Raidtech Edge back. Needs Raidtech Edge Hub 0.16.34 or newer,
with the hub's own window on the Xeneon (not inside iCUE).

Its page, with screenshots, the demo and the changelog: **[raidoudou/appswap](https://github.com/raidoudou/appswap)**.

- The hub lists and moves the windows. The Xeneon gets their titles, app names and icons, never a program's path, and
  only sends back the id of the window tapped.
- Apps that run as administrator are listed but cannot be moved: Windows does not allow it.
- Keeps only the drag and drop choice, in `%APPDATA%\RaidtechEdge\modules-data\appswap`. Sends nothing.

Source: [`modules/appswap`](https://github.com/raidoudou/raidtech-edge/tree/main/modules/appswap) in the
Raidtech Edge repository, built with `pnpm modules:build appswap`.
