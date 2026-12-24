# Captuwured

The buttons of Captuwured, the clip and screenshot app, on the XENEON EDGE. Needs
[Captuwured](https://github.com/raidoudou/captuwured) 0.1.3 or later on the same PC (0.1.4 for the enlarged
screenshots) and Raidtech Edge Hub 0.16.0 or newer.

Its page, with screenshots, the demo and the changelog:
**[raidoudou/captuwured-edge](https://github.com/raidoudou/captuwured-edge)**.

- Talks only to Captuwured, over a named pipe of the same Windows user: nothing goes on the network.
- Sends named orders (clip, screenshot, start, stop, open) and capture numbers, never a path or a command.

Source: [`modules/captuwured`](https://github.com/raidoudou/raidtech-edge/tree/main/modules/captuwured) in the
Raidtech Edge repository, built with `pnpm modules:build captuwured`.
