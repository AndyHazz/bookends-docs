---
description: The icons library - battery, Wi-Fi, arrows, separators, and your own SVG or PNG icons.
---
# Icons

The **Icons** button in the line editor opens the **Icons library**: glyphs from the Nerd Fonts set that comes with KOReader. Tap one to put it in your line.

**All** lists every glyph, about 2,800 of them, and the search box finds them by name. The other groups are shorter, hand-picked lists:

- **Dynamic**: icons that change with the device: battery, Wi-Fi, frontlight, warmth and night mode. These insert a token, such as `%batt_icon`
- **Device**: battery, Wi-Fi, signal, Bluetooth, memory, disk, cloud, power, sun and moon
- **Reading**: books, bookmarks, notes, pens, quotes, eye, glasses
- **Time**: clock, stopwatch, watch, hourglass, calendar
- **Symbols**: sun, warmth, card suits, stars, pilcrow, daggers, numero, check marks, copyright
- **Arrows**: directional arrows, triangles, angle brackets
- **Blocks**: block-fill glyphs for hand-built progress strings
- **Separators**: vertical bar, bullets, dots, dashes, slashes

## Your own icons

The **SVG icon folder** group lists any `.svg` or `.png` files you have put in KOReader's `icons` folder (`koreader/icons/`). Files in subfolders aren't listed. Picking one inserts an `[icon=name]` tag, where the name is the file name without its extension. See [Formatting inside a line](formatting.md).
