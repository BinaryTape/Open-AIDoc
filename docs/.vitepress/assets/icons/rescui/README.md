# Rescui icons

SVG files copied unchanged (apart from a source comment) from the `svg/` directory of
[`@rescui/icons`](https://www.npmjs.com/package/@rescui/icons), the icon set of
JetBrains' Rescui design system. They are licensed under the Apache License 2.0; see
`LICENSE.txt` in this directory (the same text in both versions used).

| File | From | Used for |
|---|---|---|
| `info_24.svg` | 0.1.1 | Writerside `note` callouts |
| `read_24.svg` | 0.1.1, modified | Writerside `tip` callouts |
| `warning_24.svg` | 0.1.1 | Writerside `warning` callouts |
| `error_24.svg` | 0.1.1 | Collapsible code blocks (⊕ turned 45° while collapsed, ⊗ when open) |
| `check_24.svg` | 0.1.1 | Kotlin tour progress: a page read, in the sidebar (16px, as kotlinlang.org) |
| `arrow-left_24.svg`, `arrow-right_24.svg`, `download_24.svg` | 0.16.17 | Writerside button links |
| `plus_24.svg` | 0.16.17 | Collapsible sections (⊕; turned 45° when open, ⊗) |
| `rocket_24.svg`, `learn_24.svg`, `hint_24.svg` | 0.16.17 | Start page cards (`<a type="…">`, see `utils/card-icons.ts`) |
| `computer_28.svg` | 1.11.0 | Start page cards; 0.16.17 has no computer icon |

kotlinlang.org draws its buttons with the 0.16 icons: thin, square-ended arrows, which
1.0 redrew rounded and heavier. 0.16.17, the last 0.x release, names its files without a
size (`arrow-right.svg`); they are 24 px and keep the `_24` name here.

kotlinlang.org and ktor.io draw callouts and collapsible code with the oldest shapes,
0.1.1's: `info`, `warning` and `error` are those exactly (P2-12). Their tip icon is 0.1.1's
`read` without the reader's head, the book moved up 1 px; `read_24.svg` is that change,
and says so in its first line.

The start page card icons are shown at 72 px. Their source files have no `viewBox`, so
one was added (the same as their size) to let every browser scale them.

The package also contains Kotlin, Ktor and JetBrains logos. Those are trademarks, not
covered by the Apache license; do not copy them here.
