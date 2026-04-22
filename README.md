# Guitar Fretboard

An [Obsidian](https://obsidian.md) plugin that renders guitar fretboard diagrams from fenced code blocks. All diagram data lives inside the code block itself — there is no external state, so notes render identically on every device.

Works in both **Reading View** and **Live Preview**.

## Features

- Render a fretboard grid for any range within frets 0–30
- Highlight any string/fret cell (filled markers in the grid; hollow circles above the nut for open-string highlights)
- Support 4–8 strings (default 6)
- Custom tunings per diagram
- Automatic note-name labels on highlighted cells when a tuning is defined
- Quality-qualified chromatic interval labels (`R`, `m2`, `M2`, `m3`, `M3`, `P4`, `TT`, `P5`, `m6`, `M6`, `m7`, `M7`) when a root note is defined
- Standard fret-position markers (dots) at frets 3, 5, 7, 9, 12, 15, 17, 19, 21, 24
- Clear, inline error messages for invalid syntax — never silently renders a broken diagram

## Usage

Write a fenced code block with the language identifier `fretboard`:

````markdown
```fretboard
frets: 5-8
tune: E A D G B e
root: A
mark: 1:5 2:5 3:5 3:7 4:5 4:7 5:5 5:7 6:5
```
````

That renders an A minor pentatonic box at the 5th fret, with note names, intervals, and the root note visually distinguished.

### Directives

Each non-empty line is a `key: value` pair. Lines starting with `#` are comments. Key names are case-insensitive.

| Key       | Required | Description |
|-----------|----------|-------------|
| `frets`   | yes      | Fret range as `n-m` where `0 ≤ n < m ≤ 30` (inclusive). |
| `strings` | no       | Number of strings, 4–8. Defaults to 6. |
| `tune`    | no       | Space-separated open-string notes, low to high. Count must equal `strings`. |
| `root`    | no       | Root note for interval calculation. Requires `tune` to take effect. |
| `mark`    | no       | Space-separated `string:fret` pairs. Multiple `mark` lines are merged. |

**Notes**

- String numbering follows guitar convention: `1` is the highest-pitched (thinnest) string.
- Valid note names: `C C# Db D D# Eb E F F# Gb G G# Ab A A# Bb B` (case-insensitive).
- `fret: 0` in a `mark` is only valid when the range starts at 0; it renders as a hollow circle above the nut.
- Duplicate `mark` cells are deduplicated silently.

### More examples

**Blank grid, frets 0–4:**

````markdown
```fretboard
frets: 0-4
```
````

**A major open chord:**

````markdown
```fretboard
frets: 0-5
tune: E A D G B e
root: A
mark: 1:0 2:0 3:2 4:2 5:2 6:0
```
````

**4-string bass, drop D not required:**

````markdown
```fretboard
frets: 1-5
strings: 4
tune: E A D G
root: E
mark: 4:1 3:3 2:3 1:1
```
````

Full syntax reference: [`specs/001-fretboard-renderer/contracts/code-block-syntax.md`](specs/001-fretboard-renderer/contracts/code-block-syntax.md).

## Installation

### Manual

1. Download `main.js`, `manifest.json`, and `styles.css` from a release.
2. Copy them into `<your-vault>/.obsidian/plugins/guitar-fretboard/`.
3. Reload Obsidian and enable **Guitar Fretboard** under *Settings → Community plugins*.

### From source

```bash
git clone <this-repo> <your-vault>/.obsidian/plugins/guitar-fretboard
cd <your-vault>/.obsidian/plugins/guitar-fretboard
npm install
npm run build
```

Then enable the plugin in Obsidian.

## Development

```bash
npm install
npm run dev      # watch mode — rebuilds main.js on save
npm run build    # type-check and produce a production bundle
npm test         # run unit tests (vitest)
npm run lint     # eslint
```

Source layout:

```
src/
├── main.ts                  # Plugin entry (code block processor + editor extension)
├── settings.ts              # Settings tab (no user-facing settings yet)
└── fretboard/
    ├── types.ts             # FretboardConfig, Highlight, ParseResult
    ├── parser.ts            # Code block parser
    ├── music.ts             # Note/interval math
    ├── renderer.ts          # SVG renderer
    └── live-preview.ts      # CodeMirror 6 Live Preview extension
```

Requires Node.js 18+.

## License

0-BSD — see [LICENSE](LICENSE).
