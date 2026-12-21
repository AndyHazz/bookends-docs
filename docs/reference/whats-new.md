---
description: What changed in recent versions of Bookends.
---
# What's new

These pages describe Bookends 5.31.0.

The full history, with every fix, is on [GitHub Releases](https://github.com/AndyHazz/bookends.koplugin/releases).

## 5.31.0

- Conditions can check what another plugin is showing in the status bar. `[if:plugin_content{readtimer}]` is true while Read Timer has a countdown running, so `[if:plugin_content{readtimer}]%plugin_content{readtimer}[else]%time[/if]` shows the timer while it runs and the clock the rest of the time. `[if:plugin_content]` on its own checks any plugin.
- Traditional Chinese translation, and corrections to Simplified Chinese.
- `%calibre{}` finds Calibre's file on devices where no home folder has been set.
- Book descriptions that write accented letters as HTML codes now show the letters.
