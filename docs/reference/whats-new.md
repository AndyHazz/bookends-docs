---
description: What changed in recent versions of Bookends.
---
# What's new

These pages describe Bookends 5.31.0, with the changes waiting for the next release.

The full history, with every fix, is on [GitHub Releases](https://github.com/AndyHazz/bookends.koplugin/releases).

## Waiting for the next release

- Long-pressing under the text at the bottom of the page opens the skim dialog, with or without a progress bar. It gets its own row in **Bookends settings**, where you can pick something else for it to do.
- `[if:chap_time_left_h>0]` and the page conditions agree with their tokens when KOReader's stable page numbers are on.
- On Android, finishing an update offers to close KOReader so you can open it again.

## 5.31.0

- Conditions can check what another plugin is showing in the status bar. `[if:plugin_content{readtimer}]` is true while Read Timer has a countdown running, so `[if:plugin_content{readtimer}]%plugin_content{readtimer}[else]%time[/if]` shows the timer while it runs and the clock the rest of the time. `[if:plugin_content]` on its own checks any plugin.
- Traditional Chinese translation, and corrections to Simplified Chinese.
- `%calibre{}` finds Calibre's file on devices where no home folder has been set.
- Book descriptions that write accented letters as HTML codes now show the letters.
