---
description: Put an image behind the text of the page - a paper texture, a border or a picture of your own - with a different one at night.
---
# Page backgrounds

An image behind the text of the page: old paper, a decorative border, or a picture of your own.

<div class="be-stills" markdown>

!still background-ferns | Pressed ferns, one of the eight that come with Bookends

!still background-night | Star chart at night: each has a dark version

</div>

They work in EPUB and other books whose text reflows, not in PDF, DjVu or comics. The background is a setting of your device. It isn't part of a preset, so it stays when you switch. One image is used for all your books, unless you [give a book its own](#an-image-for-one-book).

## Choose one

!still page-background | Tap an image to see it on the page

1. Go to **Bookends > Bookends settings > Page background > Image**.
2. Tap an image to see it on your page. **No background** takes it away.
3. Close the window to keep it.

A border needs room, so widen the book's margins if the text runs over it.

## An image for one book

The window has **All books** and **This book** at the top. Tap **This book**, then an image, and only the open book uses it. **No background** works the same way, for a book you'd rather read plain. Bookends remembers the choice with the book.

**All books** goes back to the image the others use. The other settings on this page, such as brightness and scaling, are shared by every book.

## Use your own

**Browse…** picks a PNG or JPEG from any folder. To have one listed with the others, copy it to `koreader/settings/bookends_backgrounds`.

The **i** in the picker shows your screen's size in pixels. An image of that size fits exactly. By default small images repeat as tiles and larger ones are stretched to the screen; **Scaling** changes that:

- **Automatic**: tiles if the image is no more than half the screen each way, otherwise stretched
- **Stretch**: fills the screen, changing the image's shape if it has to
- **Fill and crop**: fills the screen and trims what doesn't fit
- **Tile**: repeats the image at its own size

## Image quality

On a colour screen the image can look grainy or patchy. Set **Image quality** to **High** for a cleaner picture. Page turns take longer to finish: about a third of a second on a Kobo Libra Colour. **Fast** is the default.

You only see this setting if your screen can make use of it, so it's missing on many black and white e-readers.

If you see traces of old text over the image, on either setting, have KOReader refresh the whole screen more often: **gear icon > Screen > E-ink settings > Full refresh rate**.

## At night

To use another image in night mode, put one beside the first with `.dark` before the extension: `paper.png` by day and `paper.dark.png` at night. The images that come with Bookends each have one.

For an image without a dark version, **At night without a dark version** decides what happens. **Invert** turns it into its negative. **Leave as it is** keeps it, but night text is white, so a pale image will hide it.

## If the text is hard to read

**Brightness** and **Contrast** adjust the image, not the text. More brightness makes a strong image fainter, and more contrast brings out a faint one.

**Apply brightness and contrast to** can limit that to the area **Behind the text**, leaving the margins at full strength. **Edge** then sets whether the two meet softly or in a straight line.

## KOReader's page numbers in the margin

If you have KOReader's own page numbers beside the text, the image shows through behind them. On a dark or busy image they can be hard to read: set **Page numbers in the margin** to **Solid** to put each one in a plain box. The setting is there only while the open book shows those numbers.
