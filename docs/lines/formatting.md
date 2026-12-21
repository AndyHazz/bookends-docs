---
description: Bold, italic, colour, fonts and icons inside a line, plus width limits, spacers and plurals.
---
# Formatting inside a line

## Tags

Wrap part of a line in a tag to style just that part.

| Tag | Effect | Example |
|-----|--------|---------|
| `[b]...[/b]` | Bold | `[b]Page[/b] %page_num of %page_count` |
| `[i]...[/i]` | Italic | `[i]%chap_title[/i] - %chap_read/%chap_pages` |
| `[u]...[/u]` | Uppercase | `[u]chapter[/u] %chap_pct` |
| `[c=50]...[/c]` | Grey, from 0 (white) to 100 (black) | `%page_num [c=50]of %page_count[/c]` |
| `[c=#RRGGBB]...[/c]` | Colour. The short form `#RGB` works too | `[c=#B00020]%batt[/c]` |
| `[font=Name]...[/font]` | Another font | `[font=Noto Sans]%title[/font]` |
| `[icon=name]` | An icon: one of KOReader's own, or an SVG or PNG file you put in KOReader's `icons` folder. Use the file name without its extension | `[icon=appbar.settings]` |

Tags can be nested: `[b][i]bold italic[/i][/b]`. If tags overlap, as in `[b][i]...[/b][/i]`, or one is left unclosed, the whole line is shown as plain text, tags and all.

A tag replaces the line's own style for that part. On a line set to Bold, `[i]text[/i]` is italic, not bold italic: write `[b][i]...[/i][/b]` for both.

For `[font=...]`, use the name shown in KOReader's font menu. Spaces are fine. If the font isn't installed on a device, that part falls back to the line's own font, so a shared preset stays readable.

## Width limits

Add `{N}` to a token to cap its width at N pixels. `%chap_title{200} - %chap_read/%chap_pages` cuts a long chapter title short with an ellipsis at 200 pixels. `%bar{400}` gives a bar a fixed width in place of filling the space.

Two tokens use the braces differently: `%book_pct{2}` and `%book_pct_left{2}` set the number of decimal places.

## Spacers

`%spacer` takes up the spare width of a line and pushes everything after it to the far edge. `%author%spacer%book_pct` puts the author hard left and the percentage hard right on one line.

A line can only stretch in one place. If it also has a `%bar`, the bar takes the space and the spacer is dropped. A second `%spacer` is dropped too.

## Text right after a token

A token's name runs until the next character that isn't a letter, digit or underscore, so text typed straight after it is read as part of the name. Wrap the name in angle brackets to put text directly against it: `%<book_time_left_h>h%<book_time_left_m>m` gives `4h40m`. Width limits work inside the brackets: `%<author{200}>`.

## Plurals

Write `%highlights highlight(s)` and you get `1 highlight` or `3 highlights`. Only exactly 1 is singular, so none gives `0 highlights`.

## Odd and even pages

Any line can show on all pages, odd pages only or even pages only: tap **All pg** in the [line editor](editor.md). To alternate *within* a line, use a condition such as `[if:page=odd]%title[else]%chap_title[/if]`.
