# Bookends docs

The user guide for [Bookends](https://github.com/AndyHazz/bookends.koplugin), a customisable status bar for KOReader.

Built with [MkDocs Material](https://squidfunk.github.io/mkdocs-material/), on the same template as the [Bookshelf docs](https://github.com/AndyHazz/bookshelf-docs).

## Working on it

```sh
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/mkdocs serve        # http://127.0.0.1:8000/bookends-docs/
```

Pages are Markdown in `docs/`. A few shortcodes, handled by `hooks/clips.py`:

| Line | Becomes |
|------|---------|
| `!clip name \| title` | `docs/clips/name.mp4`, framed (the player script from bookshelf-docs is not carried over yet) |
| `!still name \| caption` | `docs/stills/name.png` (or .jpg/.webp) in the same frame |
| `!shot name \| caption` | a cropped screenshot, `docs/shots/name.webp` |
| `**Bookends > Bookends settings**` | a breadcrumb of pills |

A clip, still or shot that doesn't exist yet builds as a grey placeholder and a warning (the CI build is `--strict`, so it fails until the file is there).

## Licence

Text and images are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [LICENSE.md](LICENSE.md).
