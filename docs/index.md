---
title: Bookends for KOReader
description: Customisable text overlays for KOReader. Page numbers, reading stats, progress bars, clocks and more, anywhere on the reading screen.
hide:
  - navigation
  - toc
---

<div class="be-hero">
<div class="be-frame">
<div class="be-hero__page" data-be-hero>
<div data-be-pos="tl" data-be-line="%title"></div>
<div data-be-pos="tc" data-be-line="%weekday, %date"></div>
<div data-be-pos="tr" data-be-line="%time_12h"></div>
<div class="be-hero__mid">
<h1>Bookends</h1>
<p>Customisable text overlays for KOReader.</p>
<a class="md-button md-button--primary" href="get-started/">Get started</a>
<a class="md-button" href="presets/gallery/">Browse the gallery</a>
</div>
<div data-be-pos="bl" data-be-line="%chap_title"></div>
<div data-be-pos="bc" data-be-from="try" data-be-line="Page %page_num of %page_count"></div>
<div data-be-pos="br" data-be-line="%book_pct"></div>
</div>
</div>
<div class="be-try">
<label for="be-try">Write the bottom line yourself</label>
<input id="be-try" type="text" value="Page %page_num of %page_count" spellcheck="false" autocomplete="off">
<div class="be-try__examples">
<span>Or try:</span>
<button type="button" data-be-example="%book_pct %bar">%book_pct %bar</button>
<button type="button" data-be-example="[b]%chap_title[/b] - %chap_pages_left pages left">[b]%chap_title[/b] - %chap_pages_left pages left</button>
<button type="button" data-be-example="[if:time>22:00]Past ten. [/if]%chap_time_left left in chapter">[if:time&gt;22:00]Past ten. [/if]%chap_time_left left in chapter</button>
<button type="button" data-be-example="%highlights highlight(s), %bookmarks bookmark(s)">%highlights highlight(s), %bookmarks bookmark(s)</button>
</div>
</div>
</div>

Bookends puts page numbers, reading stats, progress bars, clocks and more anywhere on the reading screen. Each of the six positions around the page holds lines of text that you write, with tokens such as `%page_num` standing in for live values. The frame above works the same way.

## Find your way in

<div class="grid cards" markdown>

-   **New to Bookends**

    Install it and put your first line on the page.

    [Get started](get-started/index.md)

-   **Looking for a ready-made layout**

    See what other readers have shared, here or on your device.

    [Browse the gallery](presets/gallery.md)

-   **Building your own**

    Tokens, conditions, bars, fonts and colours.

    [Write your lines](lines/index.md)

-   **Looking something up**

    Every token, condition key and setting.

    [Reference](reference/index.md)

</div>

## On the device

<div class="be-stills" markdown>

!still main-menu | The Bookends menu, with a line in each position

!still line-editor | The line editor: changes show on the page as you type

!still preset-gallery | The gallery in the preset library

</div>

## With Bookshelf

Bookends is the reading-screen companion to [Bookshelf](https://andyhazz.github.io/bookshelf-docs/), a home screen for KOReader. Each works on its own, and they share the same tokens.
