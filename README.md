# Raidtech Edge modules

The modules you can install from the **Store** of [Raidtech Edge](https://github.com/raidoudou/raidtech-edge), the
touch hub for the CORSAIR XENEON EDGE. Open the Store in the dock on the Xeneon, pick a module, tap **Install**.

| Module | What it does |
|---|---|
| [Discord](modules/discord) | Voice channel, chat, DMs, soundboard and notifications by touch, with the Edge Island |
| [RaiderFlare](modules/arc-raiders) | Unofficial Edge for ARC Raiders. In a raid: health, shield, ammo, flashlight, voice and emote keys, photo camera. Between raids: map conditions for your region by map or by hour, with a reminder before your favorites |

## How it works

- Each module is a folder in [`modules/`](modules): a `manifest.json` and the files it names (`hub.js` runs in
  Raidtech Edge Hub on the PC, `view.js` / `view.css` on the Edge).
- On every change to `main`, GitHub Actions checks the modules and writes [`catalog.json`](catalog.json): each
  module's files with their SHA-256, pinned to a commit.
- Raidtech Edge Hub reads the catalog, downloads a module's files **from that commit only**, checks every SHA-256
  and installs it in `%APPDATA%\RaidtechEdge\modules\<id>`. Uninstalling removes the module's code; its settings
  in `%APPDATA%\RaidtechEdge\modules-data\<id>` stay, so a reinstalled module finds them again.
- A version listed in [`revoked.json`](revoked.json) is turned off on every PC at the next catalog check.

## Safety

A module runs on your PC with the same rights as Raidtech Edge Hub. That is why every module here is **reviewed
before it is merged**, and why the hub only installs files whose checksum matches the catalog.

## Add a module

1. Write it following [Writing a module](https://github.com/raidoudou/raidtech-edge/blob/main/docs/MODULES.md)
   and try it in your own `%APPDATA%\RaidtechEdge\modules` folder.
2. Open a pull request adding `modules/<id>/` with `manifest.json` (`id`, `name`, `version`, `author`, `sdk`,
   `minHub`, `icon`, and `hub` and/or `view`), the built files and a `README.md`. Readable (non-minified) sources
   or a link to them make the review faster.
3. The pull request check runs `node tools/catalog.mjs --check`. Once merged, the module appears in the Store.

To publish a new version, change the files and raise `version` in the manifest.

## License

[MIT](LICENSE)
