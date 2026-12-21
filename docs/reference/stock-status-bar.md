---
description: Each item of KOReader's own status bar and the Bookends token that shows the same thing.
---
# KOReader's status bar, item by item

Bookends covers the same information as KOReader's built-in status bar, often with finer granularity. This table maps each stock footer item to the bookends token(s) that produce the same information.

| Stock footer item | Bookends token(s) |
|-------------------|-------------------|
| Page number (current / total) | `%page_num` / `%page_count` |
| Pages left in book | `%pages_left` |
| Pages left in chapter | `%chap_pages_left` |
| Chapter progress (page in chapter) | `%chap_read` / `%chap_pages` |
| Book percentage | `%book_pct` |
| Chapter percentage | `%chap_pct` |
| Time to finish book | `%book_time_left` |
| Time to finish chapter | `%chap_time_left` |
| Clock (12h / 24h) | `%time_12h` / `%time_24h` |
| Battery level | `%batt` (%) / `%batt_icon` (dynamic icon) |
| Charging indicator | `[if:charging=yes]⚡[/if]` |
| Wi-Fi status | `%wifi` (dynamic) |
| Plugin status (Bluetooth, timer, …) | `%plugin_content` (dynamic) |
| Frontlight brightness | `%light` |
| Frontlight warmth | `%warmth` |
| Memory usage | `%ram` (MiB). `%mem` adds the whole system's use as a percentage |
| Book title / author | `%title` / `%author` |
| Current chapter title | `%chap_title` (also `%chap_title_1`…`%chap_title_9` by depth) |
| Bookmark count (all annotations) | `%annotations` |
| Page-turning inverted | `%invert` (also `[if:invert=yes]`) |

Bookends' six-zone positioning model replaces stock's `dynamic_filler` layout. Stock's `additional_content` plugin hook is exposed as the `%plugin_content` token (see [Device tokens](tokens.md#device)), so plugins like `kobo.koplugin` and `readtimer.koplugin` keep working when the stock bar is disabled.

Bookends also splits the annotation count into `%bookmarks`, `%highlights` and `%notes`, which the stock bar can't.
