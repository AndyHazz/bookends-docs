---
description: Every Bookends token, with what it shows and an example.
hide:
  - navigation
---
# Tokens

Tokens are placeholders that expand to live values. Type `%` followed by a name, or use the **Tokens** button in the line editor.

<div data-be-tokens></div>

!!! note "Older one-letter tokens"
    Tokens such as `%A` or `%J` from before version 5 still work, so existing presets don't need changing. When you open one in the editor they are rewritten to the names below, so you can see what they mean.

## Metadata

| Token | Description | Example |
|-------|-------------|---------|
| `%title` | Document title | *The Three Musketeers* |
| `%author` | First author | *Alexandre Dumas* |
| `%authors` | All authors, comma-joined | *Alexandre Dumas, Auguste Maquet* |
| `%author_2` | Second author (empty if none) | *Auguste Maquet* |
| `%series` | Series with index | *The D’Artagnan Romances #1* |
| `%series_name` | Series name only | *The D’Artagnan Romances* |
| `%series_num` | Series number only | *1* |
| `%chap_title` | Chapter/section title (deepest level) | *Chapter 3: The Audience* |
| `%chap_title_1`…`%chap_title_9` | Chapter title at TOC depth N (the picker offers 1 to 3; type the others) | `%chap_title_1` > *Part One: Paris*, `%chap_title_2` > *April 1625* |
| `%chap_title_num` | Just the number parsed out of the chapter title, when one is detected | *3* |
| `%chap_title_name` | The chapter title with its leading number stripped | *The Audience* |
| `%chap_num` | Current chapter number | *3* |
| `%chap_count` | Total chapter count | *24* |
| `%chap_num_1`…`%chap_num_9` | Chapter number counting only the entries at TOC depth N, through the whole book. Blank where no entry at that depth is open, such as on a part's title page. The picker offers 1 and 2 | `%chap_num_1` > *1*, `%chap_num_3` > *3* |
| `%chap_count_1`…`%chap_count_9` | Number of entries at TOC depth N in the book | `%chap_count_2` > *7* |
| `%published` | Year of publication from the book file. A Calibre date takes priority, and so does a date set in Bookshelf if you use it | *1844* |
| `%filename` | File name (no path/extension) | *The_Three_Musketeers* |
| `%file_num` | This file's position among the documents in its folder | *5* |
| `%file_count` | Documents in this file's folder | *10* |
| `%author_count` | Number of authors | *2* |
| `%authors_short` | Short author list, collapsing to "et al." at three or more | *Frank Herbert, Brian Herbert, et al.* |
| `%status` | Reading status value: `unread`, `reading`, `on_hold`, `finished`, or `dnf` for KOReader's Abandoned (never translated, so conditionals stay reliable) | *finished* |
| `%status_label` | The same status as a word, translated | *Finished* |
| `%rating` | Your rating as stars | *★★★★☆* |
| `%rating_number` | Your rating as a number | *4* |
| `%description` | Book description / blurb | *Young d’Artagnan leaves Gascony…* |
| `%size` | File size | *1.4 MB* |
| `%added` | Date added, from the file's own date | *2024-03-09* |
| `%opened` | Date the book was last opened | *2024-07-03* |
| `%favourite` | A star when the book is in Favourites, empty otherwise | *★* |
| `%quote` | A highlight from this book, in quotation marks | *“All for one, one for all.”* |
| `%quote_source` | Title and author, to caption `%quote` | *The Three Musketeers, Alexandre Dumas* |
| `%lang` | Book language | *en* |
| `%genre` | First genre, from the book's Keywords | *Adventure* |
| `%genres` | All genres, comma-separated | *Adventure, Historical fiction* |
| `%format` | Document format | *EPUB* |
| `%highlights` | Number of highlights | *3* |
| `%notes` | Number of notes | *1* |
| `%bookmarks` | Number of bookmarks | *5* |
| `%annotations` | Total annotations (highlights + notes + bookmarks) | *9* |
| `%calibre{name}` | Any Calibre column, by its lookup name (the `#` is optional) | *adventurous* |

> **Genres.** `%genre` and `%genres` read the book's **Keywords** field, the one KOReader shows under *Book information* and lets you edit there. Keywords separated by commas, semicolons, pipes or line breaks each count as a genre, and a spaced slash splits a subject heading, so `Fiction / Fantasy` reads as two. A slash with no spaces around it stays part of the tag. If a book has no keywords both tokens are empty, so `[if:genres]` hides the line rather than leaving a gap.

> **Calibre columns.** If your library is managed by Calibre, `%calibre{name}` shows any column from it, using the column's lookup name: a custom column `#mood` renders with `%calibre{mood}`. Text, list, number, date, yes/no and multi-value columns all work (a yes/no column shows *yes*, or nothing); long-text ("Comments") columns are skipped, being the wrong shape for a status line. Three standard fields come through the same way: `%calibre{pubdate}` (the year), `%calibre{publisher}` and `%calibre{rating}`. Conditionals work too, e.g. `[if:calibre{mood}="cosy"]Cosy read[/if]`.

> This reads the `metadata.calibre` file Calibre writes into your KOReader home folder (the one set under *Settings > Home folder*) or the folder above it, and reads nothing at all unless one of your lines actually uses the token. If your books live elsewhere, or you copy files across by hand rather than sending them from Calibre, there is no such file and these tokens stay empty. A book with no value for a column shows nothing at all, so `[if:calibre{pubdate}]%calibre{pubdate}[/if]` hides itself on books that have no date. One caveat worth knowing: KOReader's own wireless Calibre sync rewrites that file and permanently drops custom columns from it. A small `calibre.bookshelf.json` saved alongside preserves them and is shared with [Bookshelf](https://github.com/AndyHazz/bookshelf.koplugin) if you run both plugins. If a column has gone missing for a book, sending that book from Calibre again brings it back.

> **Names the other way round.** If your books store *King, Stephen* and you'd rather see *Stephen King*, or the reverse, choose it in **Bookends settings > Author name formatting**. It applies to every author token and to `%quote_source`.

> **Author and last-digit families, typed manually.** `%author_1` through `%author_5` pick a specific author by position, the same way `%author_2` does. And `%page_num_lastdigit`, `%page_count_lastdigit`, `%pages_left_lastdigit`, `%chap_read_lastdigit`, `%chap_pages_lastdigit` and `%chap_pages_left_lastdigit` expose just the final digit of their counter, for languages whose grammar branches on it (Hungarian vowel harmony, for instance: `[if:page_num_lastdigit=3]`). Neither family appears in the token picker.

> **`%file_num` / `%file_count`** count the document files in the folder the open book sits in, ordered the same way the file manager shows them (your **sort by** and **reverse sorting** settings both apply). Mainly useful for comics and manga kept as one file per chapter, where the page and chapter tokens can only describe the chapter you're in: `File %file_num/%file_count` > *File 5/10*. The folder is read once per book opened, and only if one of these two tokens is in your preset.

## Page / Progress

| Token | Description | Example |
|-------|-------------|---------|
| `%page_num` | Current page number | *42* |
| `%page_count` | Total pages | *218* |
| `%book_pct` | Book percentage read. `%book_pct{2}` gives two decimal places (0 to 4) | *19%* |
| `%book_pct_left` | Book percentage remaining | *81%* |
| `%chap_pct` | Chapter percentage read | *65%* |
| `%chap_pct_left` | Chapter percentage remaining | *35%* |
| `%chap_read` | Pages read in chapter | *7* |
| `%chap_pages` | Total pages in chapter | *12* |
| `%chap_pages_left` | Pages left in chapter | *5* |
| `%pages_left` | Pages left in book | *176* |

> **Chapter progress at a TOC depth.** Like `%chap_title_N`, the chapter progress tokens take a depth suffix `N` (1-9): `%chap_pct_N`, `%chap_pct_left_N`, `%chap_read_N`, `%chap_pages_N`, `%chap_pages_left_N`. Without a suffix they track the deepest chapter covering the page; with `%chap_read_1` etc. they measure against the top-level chapter instead. Useful for books with a very fine TOC (a heading every few paragraphs), where pairing `%chap_title_1` with a plain `%chap_read` would show the top-level title next to a tiny sub-chapter's length. `N` deeper than the book's TOC collapses to the deepest level. Typed manually - not in the token picker.

## Time / Date

| Token | Description | Example |
|-------|-------------|---------|
| `%time` | 24-hour clock (alias for `%time_24h`) | *14:35* |
| `%time_12h` | 12-hour clock | *2:35 PM* |
| `%time_24h` | 24-hour clock | *14:35* |
| `%date` | Date short | *28 Mar* |
| `%date_long` | Date long | *28 March 2026* |
| `%date_numeric` | Date numeric | *28/03/2026* |
| `%weekday` | Weekday | *Saturday* |
| `%weekday_short` | Weekday short | *Fri* |
| `%datetime{spec}` | Custom date/time via strftime spec | `%datetime{%d %B}` > *23 April* |

> Custom date and time formats use `%datetime{spec}`, which accepts any [strftime spec](https://strftime.net/). Example: `%datetime{%d %B}` > "23 April". For the common cases, use the fixed tokens like `%date` and `%time`. The same brace syntax also works on `%chap_time_left_eta`, `%book_time_left_eta`, `%book_finish_date`, and the depth variant `%chap_time_left_N_eta`.

## Reading

| Token | Description | Example |
|-------|-------------|---------|
| `%chap_time_left` | Time left in chapter | *12m* |
| `%book_time_left` | Time left in book | *3h 45m* |
| `%chap_time_left_h`, `%chap_time_left_m` | The same time left in chapter, as whole hours and the minutes over, for writing your own wording | *2* and *5* |
| `%book_time_left_h`, `%book_time_left_m` | Time left in book, as whole hours and the minutes over | *4* and *40* |
| `%chap_time_left_eta` | Clock time you'd reach end of chapter | *14:47* |
| `%book_time_left_eta` | Clock time you'd reach end of book | *18:20* |
| `%book_finish_date` | Projected calendar date you'll finish the book | *09 Jun* |
| `%book_read_time` | Total reading time for book | *2h 30m* |
| `%session_time` | Session reading time (skip-aware) | *23m* |
| `%session_pages` | Session pages read (skip-aware) | *14* |
| `%session_pages_advanced` | Pages advanced this session, counted in stable page numbers when the book has them. Starts at 0 and goes up only when you get further than you've been this session, so paging back doesn't count. A jump ahead counts the pages it skips. Not skip-aware, unlike `%session_pages` | *3* |
| `%pages_today` | Pages read today across all books | *32* |
| `%time_today` | Reading time today across all books | *1h 15m* |
| `%speed` | Reading speed (pages/hour) | *42* |
| `%avg_page_time` | Average time per page | *1m 12s* |
| `%book_pages_read` | Pages read of this book (lifetime) | *87* |
| `%book_pct_read` | Book read percentage (skip-aware) | *44* |
| `%days_reading_book` | Distinct days you've read this book | *5* |
| `%pages_per_day` | Pages per reading day for this book | *14* |
| `%total_read_time` | Lifetime reading time across all books | *42h 10m* |
| `%time_today_book` | Reading time today, this book only | *40m* |
| `%pages_today_book` | Pages read today, this book only | *18* |
| `%time_week_book` | Reading time in the last 7 days, this book only | *3h 5m* |
| `%pages_week_book` | Pages read in the last 7 days, this book only | *96* |
| `%streak` | Consecutive days you've read anything | *7* |
| `%book_streak` | Consecutive days you've read this book | *3* |
| `%books_finished` | Books you've finished (lifetime) | *24* |

> **Time left at a TOC depth.** `%chap_time_left_N` and `%chap_time_left_N_eta{spec}` (the braces are required on this one) scope the remaining-time estimate to the level-`N` chapter, the same way the progress tokens above do. Both need the statistics plugin and render empty without it.

> **Duration formatting follows KOReader, not Bookends.** Every duration above is rendered by KOReader's own formatter, so the style comes from **Settings > Device > Time and date > Duration format**. The default is *classic*, which gives `07:36`; choose *letters* for `7h 36m`, or *modern* for a `7h36'` style. The examples in this table are shown in the *letters* style. Bookends deliberately does not override the choice, so durations match the rest of your reader.

## Device

| Token | Description | Example |
|-------|-------------|---------|
| `%batt` | Battery level | *73%* |
| `%batt_icon` | Battery icon (dynamic) | Changes with charge level |
| `%wifi` | Wi-Fi icon (dynamic) | Always shown: one glyph when connected, another when Wi-Fi is off or not connected. To hide it when off, write `[if:wifi=on]%wifi[/if]` |
| `%wifi_icon` | The same Wi-Fi glyph under Bookshelf's name for it | *(wifi glyph)* |
| `%plugin_content` | Plugin content (dynamic) | Aggregates output from plugins that register with KOReader's footer hook (e.g. `kobo.koplugin` Bluetooth, `readtimer.koplugin` countdown); hidden when none are reporting. Add a brace filter to restrict to one plugin: `%plugin_content{readtimer}` shows only the read-timer countdown, `%plugin_content{kobo}` only kobo.koplugin's contribution. |
| `%light` | Frontlight brightness | *18* or *OFF* |
| `%light_pct` | Frontlight brightness as a percentage | *56%* |
| `%light_icon` | Frontlight icon (dynamic) | Lit bulb when on, outline when off |
| `%warmth` | Frontlight warmth | *12* |
| `%warmth_pct` | Frontlight warmth as a percentage | *50%* |
| `%warmth_icon` | Warmth icon (dynamic) | Shown on devices with a warm frontlight |
| `%nightmode` | Night-mode icon (dynamic) | Moon when inverted, sun when not |
| `%mem` | System memory in use, as a percentage | *33%* |
| `%sysused` | System memory used, in MiB | *84M* |
| `%ram` | KOReader's own memory use, in MiB | *128M* |
| `%disk` | Free disk space | *2.4G* |
| `%invert` | Page-turn direction indicator | *⇄* when inverted, nothing otherwise |

Page tokens respect **stable page numbers** and **hidden flows** (non-linear EPUB content). All reading-time and pages-read tokens (session, today, lifetime) come from the **statistics plugin** and are skip-aware - pages flicked through faster than the dwell threshold (default 5s) don't count. Session counters reset each time you open the book or wake from suspend.

## Bars, spacers and width limits

`%bar`, `%spacer` and the `{N}` width limit are covered in [Progress bars](../lines/progress-bars.md) and [Formatting inside a line](../lines/formatting.md).

A few tokens aren't in the picker and have to be typed: `%batt_icon`, `%light_icon`, `%warmth_icon`, `%nightmode` and `%invert` among them. The **Dynamic** group of the [Icons library](../lines/icons.md) inserts most of these.
