---
description: Show or hide parts of a line with [if:...] blocks that react to the book, the time and the device.
---
# Show and hide with conditions

Show or hide content based on device state, reading progress, time, and more using `[if:condition]...[/if]` blocks with optional `[else]`:

```
[if:wifi=on]📶[/if]
[if:batt<20]LOW %batt[/if]
[if:charging=yes]⚡[/if] %batt
[if:page=odd]%title[else]%chap_title[/if]
[if:book_pct>90]Almost done![/if]
[if:time>22:00]Late night reading![/if]
[if:day=Sat]Weekend![else]%weekday_short[/if]
[if:chap_title_2]%chap_title_2[else]%chap_title_1[/if]
[if:not series]Standalone[/if]
[if:day=Sat or day=Sun]Weekend[/if]
[if:format=PDF]%page_num / %page_count[/if]
[if:chap_title_1!=@title]%chap_title_1 · [/if]
[if:batt!=100]%batt[/if]
```

Comparison operators: `=` (equals), `!=` (not equals), `<` (less than), `>` (greater than), `<=` (less than or equal), `>=` (greater than or equal). Boolean operators: `and`, `or`, `not`, with parens `()` for grouping. Conditionals can be nested to any depth - `[if:A][if:B]…[/if][/if]` - and compose with `[else]`.

The full list of what you can test is in [Condition keys](../reference/conditions.md). In the editor, the **If/else** group of the **Tokens library** has the same list with examples.

## Text conditions

String predicates evaluate as falsy when the string is empty, so `[if:not series]` means "book isn't in a series" and `[if:chap_title_2]` means "we're in a sub-chapter at depth 2". For exact-match comparisons, wrap multi-word values in double quotes - e.g. `[if:author="J.R.R. Tolkien"]` or `[if:title!="Untitled"]`.

A key on its own is also false when its value is 0, `off` or `no`, so `[if:wifi]` and `[if:highlights]` work as you would expect.

## Comparing two values

The right-hand side of a comparison can reference another state value with `@`. For example, `[if:chap_title_1!=@title]` is true when the depth-1 chapter title differs from the book title - useful for hiding duplicate headings when a book's only top-level TOC entry is the title itself. Any `@key` that doesn't exist in the state table resolves to an empty string.

## Good to know

- `and`, `or` and `not` must be lower case. `not` is applied first, then `and`, then `or`.
- Text comparisons are exact and case-sensitive. `format` is in capitals (`EPUB`), and `day` is always the English `Mon` to `Sun`.
- `<`, `>`, `<=` and `>=` only compare numbers and times.
- An `[if:...]` without its `[/if]` is left in the line as plain text.
- Tokens with braces work as keys too: `[if:calibre{mood}="cosy"]`.

## Mind the space

A hidden block is replaced by nothing at all, so a space you leave *outside* it stays in the line and shows as a stray gap: uneven margins on a centred or right-aligned position.

Write `[if:chap_time_left_h>0]%chap_time_left_h hr(s) [/if]%chap_time_left_m min(s)`, with the space before `[/if]`, not `[if:...]%chap_time_left_h hr(s)[/if] %chap_time_left_m min(s)`.

## They update live

Conditions are checked as things change. A charging icon appears the moment you plug in, and a Wi-Fi icon goes when you disconnect.
