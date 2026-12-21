---
description: Install Bookends on a Kindle, Kobo or Android device, and keep it up to date.
---
# Install Bookends

Bookends is a plugin for [KOReader](https://koreader.rocks), so you need KOReader on your device first.

1. Download the [latest release zip](https://github.com/AndyHazz/bookends.koplugin/releases/latest).
2. Unzip it. You get one folder, `bookends.koplugin`.
3. Copy that folder into KOReader's `plugins` folder on your device:

    | Device | Where it goes |
    |--------|---------------|
    | Kindle | `/mnt/us/koreader/plugins/bookends.koplugin/` |
    | Kobo | `/mnt/onboard/.adds/koreader/plugins/bookends.koplugin/` |
    | Android | `<koreader-dir>/plugins/bookends.koplugin/` |

4. Restart KOReader.

## Updating

Once it is installed, Bookends can update itself. Open a book, go to **Bookends > Bookends settings** and tap the **Installed version** row. Bookends asks GitHub whether there is a newer release and, if there is, offers **Update and restart**.

Bookends doesn't check on its own unless you ask it to. If you would like to be told when there is a new version, turn on **Notify on wake when update available** in the same menu: it then checks when you open a book or wake the device, at most once an hour.
