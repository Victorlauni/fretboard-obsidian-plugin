# Quickstart: Fretboard Renderer Development

**Branch**: `001-fretboard-renderer` | **Date**: 2026-04-21

## Prerequisites

- Node.js 18+
- An Obsidian vault with this plugin loaded from source

## Project Setup

```bash
npm install
npm run dev        # watch mode — rebuilds on save, outputs to main.js
```

Copy or symlink the plugin folder into your Obsidian vault's `.obsidian/plugins/` directory and enable it in Obsidian settings.

## Planned Source Structure

```
src/
├── main.ts                      # Plugin entry: registers code block processor + editor extension
├── settings.ts                  # Existing settings (unchanged)
├── fretboard/
│   ├── types.ts                 # FretboardConfig, Highlight, ParseResult, ParseError
│   ├── parser.ts                # parse(source: string) → ParseResult
│   ├── music.ts                 # noteIndex, intervalLabel, resolveNote, resolveInterval
│   ├── renderer.ts              # render(config, container) → void (SVG into container)
│   └── live-preview.ts          # CM6 ViewPlugin for Live Preview
└── styles.css                   # Fretboard SVG/CSS styles

tests/
├── unit/
│   ├── parser.test.ts           # Parser correctness (valid + invalid inputs)
│   ├── music.test.ts            # Note/interval calculation correctness
│   └── renderer.test.ts        # SVG structure smoke tests (jsdom)
```

## Build & Test

```bash
npm run dev         # development watch
npm run build       # production build (type-check + bundle)
npx vitest          # run unit tests
npx vitest --watch  # test watch mode
```

## Adding Vitest

Vitest is not yet in the project. Add it:

```bash
npm install -D vitest jsdom @vitest/ui
```

Add to `package.json`:
```json
"scripts": {
  "test": "vitest run",
  "test:watch": "vitest"
}
```

## Key Implementation Sequence

1. **`types.ts`** — define `FretboardConfig`, `Highlight`, `ParseResult`
2. **`music.ts`** — `noteIndex` map, `INTERVAL_LABELS` array, `resolveNote()`, `resolveInterval()`
3. **`parser.ts`** — line-by-line parser, returns `ParseResult`
4. **Unit tests** for parser and music (red → green)
5. **`renderer.ts`** — SVG renderer using resolved config
6. **`main.ts`** — wire `registerMarkdownCodeBlockProcessor` (Reading View)
7. **Manual test** in Obsidian (Reading View)
8. **`live-preview.ts`** — CM6 `ViewPlugin` wrapping the renderer
9. **`main.ts`** — wire `registerEditorExtension` (Live Preview)
10. **Manual test** in Obsidian (Live Preview)

## Useful References

- Spec: `specs/001-fretboard-renderer/spec.md`
- Data model: `specs/001-fretboard-renderer/data-model.md`
- Code block syntax: `specs/001-fretboard-renderer/contracts/code-block-syntax.md`
- Research decisions: `specs/001-fretboard-renderer/research.md`
- Obsidian API: `node_modules/obsidian/obsidian.d.ts`
