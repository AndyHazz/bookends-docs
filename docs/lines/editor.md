---
description: Add, edit, move and style lines in the Bookends line editor.
---
# The line editor

Tap a position in the Bookends menu to see its lines, and tap a line to open it in the editor.

## Managing lines

- Tap a **line entry** in a position's submenu to edit it
- Tap **Add line** to add a new line to the position
- **Long-press** a line entry for options: **Move up**, **Move down**, **Move to** another position, or **Delete**
- Saving an empty line automatically removes it
- The editor shows a **live preview** of your format string as you type

## Styling a line

Each line has its own style controls in the editor:

- **Style**: Cycles through: Regular, Bold, Italic, Bold Italic
- **Uppercase**: Toggle uppercase rendering
- **Size**: Font size in pixels (defaults to global setting, affected by font scale)
- **Font**: Choose from the full CRE font list
- **Nudge**: Fine-tune vertical and horizontal position of individual lines
- **Page filter**: Show on all pages, odd pages only, or even pages only

Italic uses automatic font variant detection - searches installed fonts for matching italic variants.

## Lines that hide themselves

A line whose tokens all come out empty or zero is hidden. A line that shows only `%highlights highlight(s)` disappears in a book with no highlights.

## Margins and position

Three things set where a line sits:

1. **Global margins** (top/bottom/left/right) - Set in **Settings > Adjust margins** with real-time preview
2. **Per-position extra margins**: Additional offset for individual regions
3. **Per-line nudges**: Pixel-level fine-tuning in the line editor

## When lines run into each other

When text would overlap between positions on the same row, Bookends automatically truncates with ellipsis. Center positions get priority by default - left and right text is truncated first. Enable **Prioritise left/right and truncate long center text** to reverse this.
