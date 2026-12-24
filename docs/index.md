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
<button type="button" data-be-pos="tl" data-be-line="%title"></button>
<button type="button" data-be-pos="tc" data-be-line="%weekday, %date"></button>
<button type="button" data-be-pos="tr" data-be-line="%time_12h"></button>
<div class="be-hero__mid">
<h1>Bookends</h1>
<p>Customisable text overlays for KOReader.</p>
<a class="md-button md-button--primary" href="get-started/">Get started</a>
<a class="md-button" href="presets/gallery/">Browse the gallery</a>
</div>
<button type="button" data-be-pos="bl" data-be-line="%chap_title"></button>
<button type="button" data-be-pos="bc" data-be-line="Page %page_num of %page_count"></button>
<button type="button" data-be-pos="br" data-be-line="%book_pct"></button>
</div>
</div>
<div class="be-try">
<label for="be-try">Write the <span data-be-where>bottom centre</span> line</label>
<div class="be-try__row">
<input id="be-try" type="text" value="Page %page_num of %page_count" spellcheck="false" autocomplete="off" autocapitalize="off">
<a class="md-button" data-be-carry href="presets/builder/">Carry on in the builder</a>
</div>
<div class="be-try__examples">
<span>Or try:</span>
<button type="button" data-be-example="%book_pct %bar">%book_pct %bar</button>
<button type="button" data-be-example="[b]%chap_title[/b] - %chap_pages_left pages left">[b]%chap_title[/b] - %chap_pages_left pages left</button>
<button type="button" data-be-example="[if:time>22:00]Past ten. [/if]%chap_time_left left in chapter">[if:time&gt;22:00]Past ten. [/if]%chap_time_left left in chapter</button>
</div>
</div>
</div>

Bookends puts page numbers, reading stats, progress bars, clocks and more anywhere on the reading screen. Each of the six places around the page holds lines of text that you write, with tokens such as `%page_num` standing in for live values. The frame above works the same way: choose a place and change its line.

## The gallery

<p class="be-lead">Whole layouts shared by other readers, ready to install from your device. <span data-be-count></span></p>

<div class="be-strip" data-be-strip></div>

[Browse the gallery](presets/gallery.md){ .md-button }

## The builder

<p class="be-lead">Lay out a preset in your browser, starting from a blank page or anything in the gallery, then take it to your device as a file.</p>

<div class="be-demo" data-be-demo></div>

[Open the builder](presets/builder.md){ .md-button data-be-demo-open="" }

## The tokens

<p class="be-lead">Anything Bookends can show has a name you type in a line. Look one up by what you want to see.</p>

<div data-be-finder></div>

[See every token](reference/tokens.md){ .md-button }

## On the device

<div class="be-stills" markdown>

!still background-ferns | A page background, with a layout of text and a progress bar

!still line-editor | The line editor: changes show on the page as you type

!still preset-library | The preset library, with presets from the gallery

</div>

## With Bookshelf

Bookends is the reading-screen companion to [Bookshelf](https://andyhazz.github.io/bookshelf-docs/), a home screen for KOReader. Each works on its own, and they share the same tokens.
