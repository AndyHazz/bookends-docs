---
description: Every key you can test in an [if:...] block, with its values.
---
# Condition keys

Every key you can test in an `[if:...]` block. For how the blocks work, see [Show and hide with conditions](../lines/conditionals.md).

| Condition | Values | Description |
|-----------|--------|-------------|
| `wifi` | on / off | Wi-Fi radio state |
| `connected` | yes / no | Network connection state |
| `batt` | 0-100 | Battery percentage |
| `charging` | yes / no | Charging or charged |
| `book_pct` | 0-100 | Book progress percentage (matches `%book_pct`) |
| `book_pct_left` | 0-100 | Book percentage remaining (matches `%book_pct_left`) |
| `chap_pct` | 0-100 | Chapter progress percentage (matches `%chap_pct`) |
| `chap_pct_left` | 0-100 | Chapter percentage remaining (matches `%chap_pct_left`) |
| `chap_num` | 1-N | Current chapter number (matches `%chap_num`) |
| `chap_count` | count | Total chapter count, 0 for chapterless books (matches `%chap_count`) |
| `chap_num_1`…`chap_num_3` | 1-N | Chapter number at that TOC depth, 0 when none is open (matches `%chap_num_1`) |
| `chap_count_1`…`chap_count_3` | count | Entries at that TOC depth in the book (matches `%chap_count_1`) |
| `chap_read` | count | Pages read in current chapter (matches `%chap_read`) |
| `chap_pages` | count | Total pages in current chapter (matches `%chap_pages`) |
| `chap_pages_left` | count | Pages left in current chapter (matches `%chap_pages_left`) |
| `chap_time_left` | minutes | Estimated time left in chapter (matches `%chap_time_left`) - needs statistics plugin |
| `book_time_left` | minutes | Estimated time left in book (matches `%book_time_left`) - needs statistics plugin |
| `chap_time_left_h` | hours | Whole hours left in chapter (matches `%chap_time_left_h`) - needs statistics plugin |
| `chap_time_left_m` | 0-59 | Minutes part of the time left in chapter (matches `%chap_time_left_m`) - needs statistics plugin |
| `book_time_left_h` | hours | Whole hours left in book (matches `%book_time_left_h`) - needs statistics plugin |
| `book_time_left_m` | 0-59 | Minutes part of the time left in book (matches `%book_time_left_m`) - needs statistics plugin |
| `book_read_time` | minutes | Total time spent reading this book (matches `%book_read_time`) - needs statistics plugin |
| `page_num` | 1-N | Current page number (matches `%page_num`) |
| `page_count` | count | Total page count (matches `%page_count`) |
| `pages_left` | count | Pages left in book (matches `%pages_left`) |
| `highlights` | count | Number of highlights in this book (matches `%highlights`) |
| `notes` | count | Number of notes in this book (matches `%notes`) |
| `bookmarks` | count | Number of bookmarks in this book (matches `%bookmarks`) |
| `annotations` | count | Highlights, notes and bookmarks together (matches `%annotations`) |
| `speed` | pages/hr | Reading speed |
| `session` | minutes | Session reading time (skip-aware) |
| `session_time` | minutes | Alias for `session`, matching the `%session_time` token name |
| `session_pages` | count | Session pages read (skip-aware) |
| `session_pages_advanced` | count | Pages advanced this session (matches `%session_pages_advanced`) |
| `pages_today` | count | Pages read today across all books (skip-aware) |
| `time_today` | minutes | Reading time today across all books |
| `pages_today_book` | count | Pages read today, this book only |
| `time_today_book` | minutes | Reading time today, this book only |
| `pages_week_book` | count | Pages read in the last 7 days, this book only |
| `time_week_book` | minutes | Reading time in the last 7 days, this book only |
| `streak` | days | Consecutive days you've read anything |
| `book_streak` | days | Consecutive days you've read this book |
| `total_read_time` | minutes | Lifetime reading time across all books |
| `books_finished` | count | Books you've finished |
| `avg_page_time` | seconds | Average time per page |
| `book_pages_read` | count | Lifetime skip-aware pages read of this book |
| `book_pct_read` | 0-100 | Book read percentage, skip-aware (complements position-based `book_pct`) |
| `days_reading_book` | count | Distinct days you've read this book |
| `pages_per_day` | count | Pages per reading day for this book |
| `page` | odd / even | Current page parity, counted through the book |
| `chap_page` | odd / even | Parity of the page **within the chapter**, following `%chap_read`. Use this to alternate a line, so it restarts at each chapter rather than keeping the book's phase |
| `light` | on / off | Frontlight state |
| `light_pct` | 0-100 | Frontlight brightness as a percentage |
| `night` | on / off | Night mode |
| `warmth` | the device's own scale, e.g. 0-24 on a Kindle | Frontlight warmth, the same number as `%warmth` (only on devices with a warm light) |
| `warmth_pct` | 0-100 | Frontlight warmth as a percentage |
| `format` | EPUB / PDF / CBZ… | Document format |
| `time` | HH:MM (24h) | Time of day |
| `day` | Mon-Sun | Day of week |
| `invert` | yes / no | Page-turn direction flipped |
| `title` | string | Book title (matches `%title`) - test with `[if:not title]` or `[if:title="A Book"]` |
| `author` | string | Author (matches `%author`) |
| `author_1` to `author_5` | string | The first to fifth author |
| `author_count` | count | Number of authors, so `[if:author_count>1]` means "more than one" (matches `%author_count`) |
| `authors` | count | The same as `author_count` |
| `authors_short` | string | The short author list (matches `%authors_short`) |
| `status` | unread / reading / on_hold / finished / dnf | Reading status (matches `%status`), e.g. `[if:status=finished]`. `dnf` is KOReader's Abandoned |
| `status_label` | string | The status as shown, in your language (matches `%status_label`) |
| `rating` | 1-5 | Your rating as a number, e.g. `[if:rating>=4]`. Empty when you haven't rated the book, so `[if:rating<3]` leaves those out |
| `rating_number` | 1-5 | The same as `rating` |
| `description` | string | Book description (matches `%description`). `[if:description]` means it has one |
| `size` | string | File size as shown, e.g. `"1.4 MB"` (matches `%size`), so it can't be compared with `<` or `>` |
| `added` | YYYY-MM-DD | The file's own date (matches `%added`). Works with `=`, not `<` or `>` |
| `opened` | YYYY-MM-DD | When the book was last opened (matches `%opened`). Works with `=`, not `<` or `>` |
| `favourite` | star or empty | `[if:favourite]` means the book is in Favourites (`favorite` works too) |
| `quote` | string | A highlight from this book (matches `%quote`). `[if:quote]` means there is one |
| `quote_source` | string | Title and author, to caption `%quote` (matches `%quote_source`) |
| `file_num` | 1-N | This file's position in its folder (matches `%file_num`) |
| `file_count` | count | Documents in this file's folder, so `[if:file_count>1]` hides a line for a book on its own (matches `%file_count`) |
| `series` | string | Series, e.g. `"Foo #2"` (matches `%series`) - empty when not in a series |
| `series_name` | string | Series name without index (matches `%series_name`) |
| `series_num` | string | Series index, e.g. `"2"` (matches `%series_num`) |
| `lang` | string | Document language code, e.g. `"en"` (matches `%lang`) |
| `genre` | string | First genre (matches `%genre`) |
| `genres` | string | All genres, comma-separated (matches `%genres`). `[if:not genres]` means "no genres set" |
| `filename` | string | File name without extension (matches `%filename`) |
| `chap_title` | string | Current chapter title (matches `%chap_title`) |
| `chap_title_1` | string | Chapter title at depth 1 (matches `%chap_title_1`) |
| `chap_title_2` | string | Chapter title at depth 2 (matches `%chap_title_2`) |
| `chap_title_3`…`chap_title_9` | string | Chapter title at that depth (matches `%chap_title_3` and so on) |
| `published` | string | Year of publication (matches `%published`). `[if:not published]` means none was found |
| `chap_title_num` | string | The number found in the chapter title, empty when there isn't one |
| `chap_title_name` | string | The chapter title without its number |
| `calibre{name}` | string | A Calibre column, as `%calibre{name}` shows it |
| `plugin_content` | string | What other plugins are showing. `plugin_content{readtimer}` checks one plugin |

String predicates evaluate as falsy when the string is empty, so `[if:not series]` means "book isn't in a series" and `[if:chap_title_2]` means "we're in a sub-chapter at depth 2". For exact-match comparisons, wrap multi-word values in double quotes - e.g. `[if:author="J.R.R. Tolkien"]` or `[if:title!="Untitled"]`.

> **Keep the separating space inside the block.** A hidden `[if:…][/if]` is replaced by nothing at all, so any space you leave *outside* it survives into the output and shows up as a stray indent - visible as uneven margins on a centred or right-aligned position. Write `[if:chap_time_left_h>0]%chap_time_left_h hr(s) [/if]%chap_time_left_m min(s)` (space before `[/if]`), not `[if:…]%chap_time_left_h hr(s)[/if] %chap_time_left_m min(s)`.

> Legacy predicate names (`chapter`, `chapters`, `chapter_pct`, `chapter_title`, `percent`, `pages`) still evaluate - they're aliased to their v5 equivalents automatically.

The right-hand side of a comparison can reference another state value with `@`. For example, `[if:chap_title_1!=@title]` is true when the depth-1 chapter title differs from the book title - useful for hiding duplicate headings when a book's only top-level TOC entry is the title itself. Any `@key` that doesn't exist in the state table resolves to an empty string.
