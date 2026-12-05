# RaiderFlare

An unofficial Edge for ARC Raiders on the XENEON EDGE: your raid at a glance while you play, the map conditions
between raids. Drawn after the game's own menus and HUD (no Embark artwork, font or logo is included). RaiderFlare
is not affiliated with Embark Studios; ARC Raiders is a trademark of Embark Studios.

Its page, with screenshots and the changelog: **[raidoudou/raiderflare](https://github.com/raidoudou/raiderflare)**.

## Raid

From the live data ARC Raiders shares with Stream Deck plugins (the game's local `arc-raiders` link: nothing leaves
your PC). When a match starts, the Xeneon switches to this Edge by itself, whatever Edge is shown (can be turned off
in the raid page's settings). Between raids, a large yellow banner in the style of the game's PLAY button says you
are not in a raid.

- Shield in four segments over the health bar, like the HUD: what you just lost stays red while you take hits,
  then drains. Stamina empties from both ends, between brackets. Carry load too.
- Ammo in the magazine and in reserve, three digits on a light card. It turns orange at a quarter of the magazine
  and red when it is empty.
- While you are downed, the health bar turns red and drains as you bleed out, with a beating heart, and the Edges
  dot turns red.
- Raider and Quick use as rounded windows like the game's system menu: a profile card with the time in raid and
  framed bars; the keys as inventory slots, outlined in white with a sheen running round them while held or on.
- Keys: flashlight, map, inventory, HUD mode, ping audience and emote loudness, each showing its current state.
- Party and proximity voice: tap the key to keep the channel open (tap again to close it), or hold it to talk.
  An open channel stays open on the other Edges, with a marker on the island, and closes at the end of the match.
- Your eight equipped emotes on a wheel, one tap each.
- Choose the keys shown (emotes included) in the raid page's settings: the others get bigger. Settings use the
  game's yellow switches and, in landscape, the whole width of the screen.
- Photo camera: while it is out, the keys give way to its focal length, focus and aperture, a −/+ dial (hold to go
  faster), the setting it adjusts and autofocus.
- On any other Edge, an island at the top of the screen keeps your health, shield and ammo in view.
- The game talks to one app at a time: while Embark's Stream Deck plugin (or another app using that link) is
  connected, the raid page says so and connects by itself once it is free.

## Map conditions

What is on now and over the coming hours, for the region you play in (Europe, North America, Brazil, East Asia,
Oceania). Two views, switched with the TAB key or the button on the card:

- By map, after the game's destination screen: the maps on a relief, each with its conditions in progress and a
  countdown ring (red when less than 15 minutes are left), and a destination card for the chosen map with what is
  on and what comes next. In landscape the card takes the width of the screen, the next ten conditions in two
  columns, all in view.
- By hour: one card per hour over the next 12 hours, the conditions in progress first with their rings.
- A star on every condition, in both views, to make it a favorite. The picked map turns yellow, with a star when a
  favorite is on there; any other map with a favorite on gets the game's hover sheen running round its label.
- Tap a condition, or pick favorite maps and conditions in the settings: 5 minutes before a favorite starts, a
  reminder with a countdown drops in at the top of the screen, whatever Edge is shown.
- The tile in the Edges app shows your raid, else the favorite in progress or the next one.
- Conditions and maps under the game's own names (English or French), major conditions marked.
- Data from Embark Studios ([arcraiders.com](https://arcraiders.com) map conditions), or from
  [MetaForge](https://metaforge.app/arc-raiders) when it is unavailable. French names are built into the Edge.
  Downloaded by Raidtech Edge Hub every 30 minutes and kept in `%APPDATA%\RaidtechEdge\modules-data\arc-raiders`
  with the settings (also after an uninstall).

## Radar background

Behind every page, blurred: a radar wider than the screen, and one arc at a time in one of the game's four colors
(red, yellow, green, blue) crossing it from a random direction. On by default; turn it off in either settings page
(Display > Radar background). With the animations off it stays still.

## Animations

Pages and views slide in, the maps and the rows of the destination card come in one after the other, a new map
picked brings in its card, stars pop when turned on, and the not-in-raid banner points on. Turn them off in either
settings page (Display > Animations): only what tells you something keeps moving (live dot, downed, empty magazine).

## About the name

RaiderFlare is a fan-made Edge with its own name and logo. It is not affiliated with or endorsed by Embark Studios.
Its id stays `arc-raiders`, so updates reach those who installed it under its former name.

Source: [`modules/arc-raiders`](https://github.com/raidoudou/raidtech-edge/tree/main/modules/arc-raiders) in the
Raidtech Edge repository, built with `pnpm modules:build arc-raiders`.
