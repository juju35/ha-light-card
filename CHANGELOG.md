# Changelog

## 1.10.1 - 2027-01-01

### Fixes
- **`animations: false`** stops everything that moves in the card: its transitions too, and what still moved outside the illustrated header. Its states and its buttons stay.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.10.0 - 2026-12-30

### Features
- **Overview in a room of House Card**: the model each device is drawn as can be chosen in the visual editor of House Card, among the pictures of this card.

## 1.9.2 - 2026-12-30

### Performance
- **Mini card**: an update of another device of the house no longer writes to it (the detail button's label and icon were set again each time).

## 1.9.1 - 2026-12-29

### Fixes
- **Overview in a room of House Card** (`fold`): a single device has the same header as several, with its state, its name and the fold button, instead of a header of its own beside the others. Nothing changes without `fold`.

## 1.9.0 - 2026-12-29

### Features
- **`fold`**: the overview folds on its header, with the button of the mini cards. `auto` unfolds it when a light is on. House Card (1.12.0 or later) uses it for the open rooms; nothing changes without it.

## 1.8.0 - 2026-12-29

### Features
- **A night light** (`kind: nightlight`), a sleeping moon on its foot: found from the name (*Veilleuse*, *Night light*, *Nachtlicht*… in the 22 languages), on a bedside table in the header.
- **Overview**: a round button on each tile switches the light, as in the other overviews. It took a tap on the drawing, which nothing told; a tap there now unfolds the light, as on the rest of the tile.

### Fixes
- The slider of the colour temperature stops at 1,500 and 10,000 K: a light that says 1,000 to 40,000 K had the same blue on most of it.
- A light named as its kind (*Night light*) no longer says it twice in its header.

## 1.7.1 - 2026-12-29

### Fixes
- A light named *Entrée* was drawn as a Christmas tree, for the *tree* in its name: a short word now has to stand alone, or to start one.

## 1.7.0 - 2026-12-29

### Features
- **Light Overview** (`custom:light-overview-card`): the lights of a room (`area`), of a list (`entities`) or of the whole home, one illustrated tile each. The fixture switches its light, the bar under it dims it, and a tap on the rest of the tile unfolds the full card under its row.
- Its header is illustrated like the other cards' (the room, with one of the lights that are on), with how many are on, their average brightness and their power, and a button that turns them all off; `illustration: false` for the plain one.
- A room with a **single light** gets that light's own header, with its switch and its brightness, rather than a list of one.
- Its visual editor lists the lights: drag them in the order you want, tap a picture to choose another fixture, hide one with its eye.
- The page never jumps: a card unfolds under the row of its tile, and the tiles keep their places for a minute after they moved or the card was touched.

## 1.6.1 - 2026-12-27

### Fixes
- **Header**: in a garage, the car of the picture is a new, more detailed green one.
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.

## 1.6.0 - 2026-12-24

### Features
- **Names of the lights** listed in `entities`: an item can be written `{ entity, name }` in YAML, and its tile shows that name instead of the entity's (*Tree, 20 m* rather than *Twinkly_3DCE0D*). The visual editor keeps the names when the list changes (#44).

## 1.5.0 - 2026-12-24

### Features
- The light stands in **its room**: the header shows the wall, the floor and the furniture of the light's area, guessed from its name or icon, behind the fixture. The place used to follow the fixture alone: a pendant was in a dining room, even in a kitchen.
- `room_type` (both cards, also in the visual editor) picks one of twenty-six rooms, the terrace, the garden and the pool included, or `none` for a neutral one. A light with no area, or one whose name tells nothing, keeps the place that suits its fixture; the garden spotlight always stays in the garden.
- **The same rooms everywhere**: the furniture is the one of the banners of ha-dashboard-header, so that a room looks the same in every ha-* card: the purple sofa, the billiard table, the whole loggia with its two armchairs…

## 1.4.0 - 2026-12-24

### Features
- **The light first** in the illustrated header: the fixture is larger, more detailed and in front, its room drawn quietly behind it on textured walls and floors.
- The light fills the whole header in its own colour, as much as its brightness gives, live with the slider of the full card; switched off, the room goes dim. A cluster lights pendant by pendant, a garland and the Christmas tree bulb by bulb.
- Each fixture has a place that suits it: a dining table under the pendants and the chandelier, a desk under the desk lamp, a bedroom for the filament bulb, a window for the garland, a garden for the spotlight.

## 1.3.1 - 2026-12-22

### Fixes
- **A group of lights** (a light group or `entities`): a tap on the card now turns all its lights off when at least one is on, and all of them on when they are all off, instead of toggling each light on its own — one light on and the others off used to swap around. The full card's fixture and the mini card's banner both follow it.

## 1.3.0 - 2026-12-22

### Features
- **Christmas tree** redrawn in detail, on the mini card and the full card: a bushy fir with its tinsel, glass baubles and candy canes, a string of fairy lights wound around it, a faceted star and presents at its foot. Its fairy lights still follow the light — colour, brightness, effect, light by light in a group — and light the needles around them instead of a round halo; they sparkle in scattered order, a star of light flashing from each.
- **Living room** of the illustrated header: a real sofa, with its back, seat cushions, arms, throw pillows and feet.

## 1.2.0 - 2026-12-12

### Features
- **What a tap does** (`tap_action`, `hold_action`): Home Assistant's actions, as on a tile — a tap on the light (the fixture on the full card, the banner on the mini card) switches it by default, a long press on the mini card opens its dialog; `more-info`, `none`, `navigate`, `perform-action`… instead, in YAML or in the visual editor (#32).

## 1.1.3 - 2026-12-12

### Fixes
- **Light Mini Card, classic header** (`illustration: false`): back in the compact view, the *Back to the compact view* button of the expanded card no longer stays beside the *Show the full card* one — a single expand / collapse button, top right (#31).

## 1.1.2 - 2026-12-12

### Fixes
- Translations: a card drawn while its language file was loading is redrawn in that language once it is in, even when it is not on the page then (masonry view, a view kept in cache, a cold start of the Home Assistant app), as is its visual editor. A language file that fails to load is fetched again a few times, and the language picked in Home Assistant is fetched at once, before the cards are drawn.
- Buttons: the power button, the Full / Night light presets and the effect / scene chips are outlined on a see-through face, as on the other ha-* cards (no filled button); on, they show the light's colour as outline and icon. The group's light tiles have a 10 px radius.

## 1.1.1 - 2026-12-10

### Fixes
- Status pill: placed again whenever the card's width changes, even by a fraction of a pixel. The width was rounded, so a card crossing a CSS breakpoint by a quarter of a pixel (the dot alone at 226 px, its label at 226.25 px) kept the old placement, the title cut beside the label.
- Status pill: a title or a label cut by less than a pixel is now seen — their whole widths are measured from their text (fractional), not from the whole-pixel scroll and client widths.

## 1.1.0 - 2026-12-09

### Features
- **Power** (#28): the power the light draws (*8.4 W*) while it is on — under the tone on the full card, as the last chip of the line on the mini card (the tone shortened before it so the power always shows); a tap opens the sensor. It comes from `power_entity` (also in the visual editors), else from the power sensor of the light's device when it has only one (a smart plug, a relay or a bulb that measures its draw)

## 1.0.9 - 2026-12-03

### Fixes
- **Child devices** (Home Assistant 2026.12 splits multi-outlet and multi-channel devices of Matter, ZHA, HomeKit and UniFi into child devices): an entity whose child device has no area of its own takes the area of its parent device in the area filter, so it no longer drops out of its room.

## 1.0.8 - 2026-11-27

### Fixes
- Updates of Home Assistant no longer rewrite the whole card: it is brought up to date in place, so the page no longer jumps under you, the animations no longer start over and the focus, hover and inner scroll stay.
- Compact card: the zoom button follows the view without being redrawn.

## 1.0.7 - 2026-11-27

### Fixes
- Tiles have the 10 px corner radius shared by the ha-* cards.

## 1.0.6 - 2026-11-24

### Maintenance
- The card source is split into ES modules: `src/light-card/` (entry `src/light-card/index.js`), `src/shared/` (entry `src/shared/index.js`), cut at its sections, with the translations in one file per language (`i18n/<lang>.js`). `scripts/bundle.mjs` concatenates them back, in their original order, into the same single file and per-language files as before; the tests evaluate that bundle.

## 1.0.5 - 2026-11-22

### Performance
- Card picker: the previews are back (`preview: true`), and light. Each card's preview is drawn only once it scrolls into view of Home Assistant's card picker, which otherwise builds the preview of every card at once: until then it holds Home Assistant's state (no render, no history request, no animation). On a dashboard or in the card editor the card is drawn as before.

## 1.0.4 - 2026-11-22

### Performance
- Card picker: the cards no longer ask Home Assistant for a live preview (`preview: false` in `window.customCards`). The picker drew every card at once (history requests, animations), which made the list slow to open; it now shows each card's description instead.

## 1.0.3 - 2026-11-22

### Fixes
- Light mini card: a tap on the compact view now switches the light (or the plug), a hold opens its dialog, Enter / Space from the keyboard — it could only be switched once zoomed in, so not at all with `zoom: false` (#9). The tone chip and the zoom button keep their own click; with `navigation_path` the header still opens the path and the badge switches the light.

## 1.0.2 - 2026-11-20

### Fixes
- Colour temperature slider from the keyboard: the arrow keys' steps add up and are sent in one call once the keys rest (each key sent its own call, from the same starting value).
- The frosted status pill gets the `-webkit-backdrop-filter` prefix for older Safari and the iOS companion app.

### Performance
- The bundle no longer carries the room cards' code it never used: 134.7 KB → 113.4 KB.
- The shared translations no longer carry the room cards' labels this card never asks for (sensors, rooms, layouts, sorting) nor the ones its own table already has: 113.4 KB → 112.8 KB, and smaller language files. A test keeps it so.

### Maintenance
- README: a row of the main brands' logos (Philips Hue, ZHA, WLED, Govee, Matter, TP-Link, Shelly, Tuya), and the options table gets a *Card* column (both / mini) like the other ha-* cards.

## 1.0.1 - 2026-11-18

### Fixes
- Illustrated header: `auto` now follows the Home Assistant theme alone — a light theme keeps the day picture after sunset, a dark theme still shows the night one.

## 1.0.0 - 2026-11-17

### Features
- **Light card** (`custom:light-card`): a light drawn as its fixture, glowing in its own colour (RGB, else its colour temperature) and brightness. **The fixture is the brightness slider** — drag it up and down (shown at once, sent when released), tap it to switch the light; ↑ / ↓ and Enter / Space from the keyboard.
- Beside the fixture: the brightness, the tone (*2,700 K · Warm white*, colour, effect), the power button, **Full** and **Night light** presets.
- **Colour temperature** slider over the light's own range; **white tones** and **colours** (six, or your own `colors`) as swatches, a last one opening the light's dialog; **effects** and **scenes** (`scenes`) as chips.
- **Groups**: a light group or `entities` show their lights as tiles (fixture, name, brightness; tap to switch, hold for the dialog); a cluster of pendants, a garland or a tree light up light by light.
- **Illustrated header**: a 90 px banner with the fixture in its room (living room, dining room, desk, garden, window) on a ground strip, the badge's icon in the state's colour and the status pill (*On · 70 %*, *2 of 3 on*) placed by measurement; 12 fixtures found from the name in 22 languages or set with `kind` (bulb, filament bulb, pendant, pendant cluster, chandelier, ceiling light, floor lamp, desk lamp, garden spotlight, Christmas tree, LED garland, LED strip). Twinkling bulbs and flickering flames; night mode with the sun below the horizon or the dark theme (`illustration_theme`); `illustration: false` for the classic header.
- **Light mini card** (`custom:light-mini-card`): the banner with the state and the tone, and a zoom to the full card.
- Visual editor for every option; labels in 22 languages, English in the bundle and the others loaded on demand.
