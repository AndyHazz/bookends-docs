---
description: Switch Bookends on, add a line of text to the page, and learn how format strings work.
---
# Your first line

## Switch it on

1. Open a book.
2. Open the typeset/document menu (the style icon) and tap **Bookends**. In a PDF or comic, it is under the settings (gear) menu.
3. Go to **Bookends settings** and tick **Enable bookends**.

A fresh install starts with a preset called **Basic bookends**, so something shows straight away. To try other ready-made looks, see [The preset library](../presets/index.md).

## Add a line

1. In the Bookends menu, tap a position, for example **Bottom-center**.
2. Tap **+ Add line**.
3. Type a format string, or use the **Tokens** and **Icons** buttons to insert placeholders.
4. Tap **Save**. The line appears on the page straight away.

## Where lines can go

```
 TL              TC              TR
 ┌──────────────────────────────────┐
 │                                  │
 │          (reading area)          │
 │                                  │
 └──────────────────────────────────┘
 BL              BC              BR
```

There are six positions: **Top-left**, **Top-center**, **Top-right**, **Bottom-left**, **Bottom-center** and **Bottom-right**. Each can hold several lines of text.

## How format strings work

A format string is ordinary text with tokens in it. A token starts with `%` and is replaced by a live value.

| You type | You get |
|----------|---------|
| `Page %page_num of %page_count` | Page 42 of 218 |
| `%book_pct %bar` | 19% ━━━━━━━░░░░░░░░░░░ |
| `%time_12h  %batt_icon` | 2:35 PM 🔋 |
| `[if:chap_time_left_h>0]%chap_time_left_h hr(s) [/if]%chap_time_left_m min(s) left in chapter` | 2 hrs 5 mins left in chapter, and *42 mins left in chapter* once under an hour |

You don't need to memorise tokens. The editor's **Tokens** picker has the full list, and a live preview updates as you type.

## Where next

- [Tokens](../reference/tokens.md): everything you can show.
- [Show and hide with conditions](../lines/conditionals.md): the `[if:...]` blocks in the last example.
- [Progress bars](../lines/progress-bars.md): bars inside a line or across the screen.
