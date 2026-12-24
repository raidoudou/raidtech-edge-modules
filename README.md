# Raidtech Edge modules

The modules you can install from the **Store** of [Raidtech Edge](https://github.com/raidoudou/raidtech-edge), the
touch hub for the CORSAIR XENEON EDGE. Open the Store in the dock on the Xeneon, pick a module, tap **Install**.

Each Edge has its own page, with screenshots, what it does and its changelog. This repository is the catalogue the
Store reads: the files it installs, pinned and checked.

| | Edge | For | What it does |
|---|---|---|---|
| <img src="modules/discord/icon.svg" width="48" alt=""> | **[EdgeCord](https://github.com/raidoudou/edgecord)** | Discord | Voice channel, who is speaking, chat, DMs, soundboard and notifications by touch, with the Edge Island |
| <img src="modules/arc-raiders/icon.svg" width="48" alt=""> | **[RaiderFlare](https://github.com/raidoudou/raiderflare)** | ARC Raiders | In a raid: health, shield, stamina, ammo, quick use keys, emote wheel, photo camera. Between raids: map conditions for your region by map or by hour, with a reminder before your favorites |
| <img src="modules/flaresync/icon.svg" width="48" alt=""> | **[FlareSync](https://github.com/raidoudou/raiderflare#add-on-flaresync)** (add-on of RaiderFlare) | ArcTracker | Your ArcTracker account in a RaiderFlare tab: items still needed and where to find them, quests, projects, research, stash, recent raids |
| <img src="modules/edgeplay/icon.svg" width="48" alt=""> | **[EdgeStart](https://github.com/raidoudou/edgestart)** | PC games | Your installed games from Steam, Epic, Battle.net, Riot, Ubisoft Connect, GOG, Rockstar, the EA app, Xbox and more, with their covers and playtime, Play in one tap and a timer while you play |
| <img src="modules/cockpitswap/icon.svg" width="48" alt=""> | **[CockpitSwap](https://github.com/raidoudou/cockpitswap)** | Star Citizen | Hands the Xeneon over to Spooner Systems (the free Star Citizen dashboard you install yourself) and back: one tap starts it, a swipe from the dock's edge brings Raidtech Edge back |
| <img src="modules/helldivers/icon.svg" width="48" alt=""> | **[DiverLink](https://github.com/raidoudou/diverlink)** | Helldivers 2 | The Galactic War at a glance: the Major Order and its objectives, the planets fought over with their progress, the dispatches from Super Earth |
| <img src="modules/jellyfin/icon.svg" width="48" alt=""> | **[EdgeFin](https://github.com/raidoudou/edgefin)** | Jellyfin | Your Jellyfin library on the Xeneon: play a film or an episode there or on another screen, with the remote, tracks and skip buttons |
| <img src="modules/jellyfin-mpv/icon.svg" width="48" alt=""> | **[MPV Shim](https://github.com/raidoudou/edgefin#add-on-mpv-shim)** (add-on of EdgeFin) | Jellyfin MPV Shim | Starts and drives Jellyfin MPV Shim on the PC: a remote pad, and speed, delays and chapters with a direct link to mpv |
| <img src="modules/captuwured/icon.svg" width="48" alt=""> | **[Captuwured](https://github.com/raidoudou/captuwured-edge)** | [Captuwured](https://github.com/raidoudou/captuwured) | Save a clip of what just happened or take a screenshot, up to 4 times larger than the screen, start and stop the recording, see the latest captures |
| <img src="modules/appswap/icon.svg" width="48" alt=""> | **[AppSwap](https://github.com/raidoudou/appswap)** | Any app | Any open window full screen on the Xeneon: tap it in the list or drag it there with the mouse, swipe from the dock's edge to come back, and one tap puts it exactly where it was |

They are unofficial, not affiliated with Discord Inc., Embark Studios, ArcTracker, CitizenSpooner, Cloud Imperium Games, Arrowhead Game Studios, Sony Interactive Entertainment, the Jellyfin project, mpv or the game stores. Their files here:

| Edge | Folder (Store id) |
|---|---|
| EdgeCord | [`modules/discord`](modules/discord) |
| RaiderFlare | [`modules/arc-raiders`](modules/arc-raiders) |
| FlareSync | [`modules/flaresync`](modules/flaresync) |
| EdgeStart | [`modules/edgeplay`](modules/edgeplay) |
| CockpitSwap | [`modules/cockpitswap`](modules/cockpitswap) |
| DiverLink | [`modules/helldivers`](modules/helldivers) |
| EdgeFin | [`modules/jellyfin`](modules/jellyfin) |
| MPV Shim | [`modules/jellyfin-mpv`](modules/jellyfin-mpv) |
| Captuwured | [`modules/captuwured`](modules/captuwured) |
| AppSwap | [`modules/appswap`](modules/appswap) |

EdgeCord, RaiderFlare and EdgeStart kept the ids of their first names, so updates reach every install. DiverLink,
EdgeFin and MPV Shim have the id of what they work with: Helldivers 2, Jellyfin and Jellyfin MPV Shim.

## Styles

Styles for the Edge Islands, in the Store's **Styles** tab under the **Edge Island** filter (Raidtech Edge Hub
0.16.24+ for the versions below): install one, then tap **Activate**. A style is only a stylesheet: nothing in it runs on
your PC. One **shape**, one **material** and one **effect** can be worn at once, and any three go together.

| | Style | Kind | What it does | Folder |
|---|---|---|---|---|
| <img src="modules/notch/icon.svg" width="48" alt=""> | **Notch** | Shape | The islands come out of the top edge like a notch, in the material worn | [`modules/notch`](modules/notch) |
| <img src="modules/edge-tint/icon.svg" width="48" alt=""> | **Edge tint** | Material | Each island takes its Edge's color: a halo behind its picture, a thin ring, its time bar | [`modules/edge-tint`](modules/edge-tint) |
| <img src="modules/liquid-glass/icon.svg" width="48" alt=""> | **Liquid glass** | Material | Frosted glass laid on the view, a light on its top edge (smoked glass in Lite mode) | [`modules/liquid-glass`](modules/liquid-glass) |
| <img src="modules/sound-aura/icon.svg" width="48" alt=""> | **Sound aura** | Effect | An equalizer while someone speaks, a breathing glow in the Edge's color | [`modules/sound-aura`](modules/sound-aura) |

A style's manifest says `"kind": "cosmetic"`, `"target": "island"` and its `"slot"` (`shape`, `material` or
`effect`), plus `"conflicts"` for styles it cannot be worn with (an id, or `"slot:<slot>"` for a whole slot). The
check refuses anything that runs, `@import`, a `url()` outside its folder, any rule not under `[data-skin~="<id>"]`,
and a rule that steps on another slot (the contract is in Raidtech Edge's `docs/DESIGN.md`, "Wearing several") unless
the manifest declares that slot in `"conflicts"`.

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
