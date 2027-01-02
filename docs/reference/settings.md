---
description: Every option in the Bookends menu, with its default.
---
# Settings

The Bookends menu separates **global** settings (apply everywhere, never saved with presets) from **per-preset** styling (saved into the active preset and switched when you swap presets).

## Global - *Bookends > Bookends settings*

| Setting | Default | Description |
|---------|---------|-------------|
| Enable bookends | Off | Master on/off |
| Auto-hide overlay after inactivity | Never | Hides Bookends after 1 second to 5 minutes without input, and sets what shows it again: see [Hide Bookends while you read](../settings/auto-hide.md) |
| Page background | None | An image behind the text of the page, for all books or only the open one: see [Page backgrounds](../settings/backgrounds.md) |
| Disable stock status bar | Off | Hides KOReader's built-in status bar. Recommended: see [Replace KOReader's status bar](../get-started/stock-status-bar.md) |
| Default font | KOReader's status bar font | Base font for all overlays; pick a font family slot for portable presets |
| Bottom center tap gesture | Pass through | What a tap at the bottom centre of the screen does: **Pass through**, **Toggle bookends**, **Cycle starred presets** or **Open preset library** |
| Bottom center long-press gesture | Skim document | What a long-press below the text, or on a progress bar at the bottom, does: **Pass through**, **Skim document**, **Toggle bookends**, **Cycle starred presets** or **Open preset library** |
| Disable automatic clock/battery refresh | Off | Stops the once-a-minute update of the clock, battery and time-left tokens between page turns |
| Include current page in pages-left tokens | Off | Affects `%pages_left` and `%chap_pages_left` |
| Author name formatting | Unchanged | How every author token shows a name: **Unchanged** (as the book stores it), **First Last** (*Stephen King*) or **Last, First** (*King, Stephen*). A name stored surname first needs its comma to be recognised |
| Notify on wake when update available | Off | Checks GitHub when you open a book or wake the device, at most once an hour, and tells you if there is a new release |
| Installed version | | Shows the version you have. Tap it to check GitHub for a newer one and install it |
| Auto preset by file type | No rules | See [A preset for each file type](../presets/file-types.md) |
| Advanced | | **Development branch**, **Check for updates** and **Reset to latest stable release**, for trying unreleased versions |

## Per-preset - *Bookends > Preset (active preset name)*

| Setting | Default | Description |
|---------|---------|-------------|
| Font scale | 100% | Scale all text sizes (25%-300%) |
| Adjust margins | 10/10/18/18 | Independent top/bottom/left/right margins |
| Scale spacing… | 100% | Changes all the preset's margins, bar sizes and nudges together (50%-250%). The text stays the same size |
| Truncation gap between regions | 50px | Minimum space between adjacent texts |
| Prioritise left/right and truncate long center text | Off | Reverses the default centre-first truncation |
| Text color | The book's text colour | Colour of all text |
| Icon color | The text colour | Colour of icon glyphs |
| Top background | Off | Solid fill behind the top overlay region, edge to edge |
| Bottom background | Off | Solid fill behind the bottom overlay region, edge to edge. Set the two to the same colour to fill both alike |

**Build on a phone or computer…**, in the same menu, opens the [builder](../presets/phone.md) and is not a setting.

The lines in each position, and the **Full width progress bars**, are saved with the preset too.
