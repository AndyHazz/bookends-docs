---
description: What changed in recent versions of Bookends.
---
# What's new

These pages describe Bookends 6.2.0.

The full history, with every fix, is on [GitHub Releases](https://github.com/AndyHazz/bookends.koplugin/releases).

## 6.2.0

- [Author name formatting](settings.md): show authors as **First Last**, **Last, First** or **Unchanged**, in every preset.
- More book details work in [conditions](conditions.md), such as `[if:rating>=4]`, `[if:status=finished]` and `[if:file_count>1]`.
- Sending one book from Calibre wirelessly no longer loses the custom columns saved on your device for the whole library. If you also use Bookshelf, update that too.
- Presets are only saved when something has changed, and a crash while saving shouldn't lose one.
- Ready for **Abandoned**, the reading status coming in the next KOReader release.

## 6.1.0

- [Page background](../settings/backgrounds.md) images no longer flash on every page turn: only what changes on the page is redrawn. KOReader's own full refreshes still happen as often as you've set them.
- [An image for one book](../settings/backgrounds.md#an-image-for-one-book), or no image, while the others keep theirs.
- [Image quality](../settings/backgrounds.md#image-quality): **High** gives cleaner images, mainly on colour screens, with slower page turns.
- [KOReader's page numbers in the margin](../settings/backgrounds.md#koreaders-page-numbers-in-the-margin) let the image show through.

## 6.0.1

- [Page background](../settings/backgrounds.md) changes made in the [phone or computer builder](../presets/phone.md) show on your e-reader as you make them, and **Send** saves them with the preset.
- If pairing times out, the page no longer keeps showing changes you hadn't sent.

## 6.0.0

- [Page backgrounds](../settings/backgrounds.md): an image behind the text, with eight to start you off and a dark version of each for night mode.
- [Build on a phone or computer](../presets/phone.md): edit the preset you're using in your browser, and see each change on your e-reader as you make it.
- [Auto-hide](../settings/auto-hide.md): Bookends clears itself off the page after a few seconds, and comes back on a page turn, a tap or only a gesture.
- Presets [fit the screen they're opened on](../presets/index.md#on-a-different-screen), and **Scale spacing…** changes all of a preset's margins and bar sizes at once.
- New windows throughout: sliders and steppers, a colour picker, one page of settings for a line's bar, and swiping through the preset, token and icon libraries.
- `%published` gives the year of publication, and `%chap_num_1`, `%chap_count_1` and so on number the chapters at one level of the contents.
- [Choose what a long-press at the bottom centre does](../settings/gestures.md#tapping-or-long-pressing-the-bottom-centre): open the skim dialog, as before, or toggle Bookends, cycle presets or open the preset library. It works below the text with no progress bar, and a corner with its own long-press gesture keeps it. Bars along the top and sides no longer open the skim dialog.
- Arrow keys and page-turn buttons work in every window: see [Without a touch screen](../settings/buttons.md).
- With KOReader's stable page numbers on, conditions now use the same numbers as the page: `[if:page_num<10]`, `page_count`, `pages_left` and time left ones such as `[if:chap_time_left_h>0]`.

## 5.31.0

- Conditions can check what another plugin is showing in the status bar. `[if:plugin_content{readtimer}]` is true while Read Timer has a countdown running, so `[if:plugin_content{readtimer}]%plugin_content{readtimer}[else]%time[/if]` shows the timer while it runs and the clock the rest of the time. `[if:plugin_content]` on its own checks any plugin.
- Traditional Chinese translation, and corrections to Simplified Chinese.
- `%calibre{}` finds Calibre's file on devices where no home folder has been set.
- Book descriptions that write accented letters as HTML codes now show the letters.
