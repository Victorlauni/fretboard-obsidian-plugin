# Research: Guitar Fretboard Renderer

**Branch**: `001-fretboard-renderer` | **Date**: 2026-04-21

## Decision 1: Reading View Rendering API

**Decision**: Use `Plugin.registerMarkdownCodeBlockProcessor(language, handler)`

**Rationale**: The handler receives `(source: string, el: HTMLElement, ctx: MarkdownPostProcessorContext)`. It directly provides the raw code block text and a container element to fill — a clean, stable API with no boilerplate. Obsidian manages the lifecycle automatically when the plugin loads/unloads.

**Alternatives considered**:
- `MarkdownPreviewRenderer.createCodeBlockPostProcessor` — functionally equivalent but is a static method rather than a plugin lifecycle method; the plugin instance method is preferred as it auto-registers cleanup on unload.

## Decision 2: Live Preview Rendering API

**Decision**: Use `Plugin.registerEditorExtension` with a CodeMirror 6 `ViewPlugin` that uses `Decoration.replace` + `WidgetType`.

**Rationale**: This is the canonical Obsidian pattern for replacing editor content in Live Preview. The `ViewPlugin` walks the CM6 syntax tree on each `update()` call, finds fenced code blocks with the `fretboard` language identifier, and replaces them with a `WidgetType` whose `toDOM()` renders the fretboard HTML. Only visible ranges are processed (`view.visibleRanges`) for performance.

**Key CM6 imports required**:
- `@codemirror/view`: `ViewPlugin`, `DecorationSet`, `Decoration`, `WidgetType`, `EditorView`
- `@codemirror/state`: `RangeSetBuilder`
- `@codemirror/language`: `syntaxTree`

**Alternatives considered**:
- State fields + transaction extenders — appropriate for stateful plugins but unnecessary here since the fretboard is stateless (source text → rendered output).

## Decision 3: Shared Rendering Architecture

**Decision**: Extract a pure `renderFretboard(source: string, container: HTMLElement): void` function consumed by both Reading View and Live Preview code paths.

**Rationale**: Both APIs ultimately need to fill an `HTMLElement`. A shared renderer means the SVG generation logic is written once, tested once, and both code paths benefit from the same bug fixes. This also makes unit testing trivial — no Obsidian API mocking needed for the renderer itself.

## Decision 3b: Third-Party Fretboard Library

**Decision**: Do not use `@moonwave99/fretboard.js`; implement the renderer from scratch.

**Rationale**: Fretboard.js bundles D3.js, adding ~60–80 KB to the plugin bundle. Bundle weight matters for Obsidian plugins. The custom implementation is limited in scope (static SVG, no interaction, bounded fret/string counts) and not complex enough to justify the dependency.

**Reference use**: The fretboard.js API design (dot objects with `string`, `fret`, `note`, `interval` fields; filter-based `.style()` for root/interval highlighting; tuning arrays) is a validated UX model and is used as a design reference for our own `Highlight`, `ResolvedHighlight`, and renderer API shapes.

**Alternatives considered**: Using fretboard.js — rejected due to D3 bundle weight.

## Decision 4: Rendering Technology — SVG vs HTML/CSS

**Decision**: SVG rendered as an inline DOM tree (not a string).

**Rationale**:
- Fretboard is a precise geometric diagram (grid lines, circles, text labels) — SVG's coordinate model is a natural fit.
- SVG scales cleanly at any viewport size with no CSS grid/flexbox quirks.
- SVG text elements handle note/interval label positioning precisely relative to cell centers.
- Inline DOM (not `innerHTML`) is the Obsidian-preferred approach (avoids XSS, works in both Reading View and Live Preview contexts).

**Alternatives considered**:
- HTML/CSS grid — possible but requires careful CSS scoping to avoid conflicts with Obsidian themes; grid line rendering is less precise.
- Canvas — more complex, harder to make accessible, not necessary for static diagrams.

## Decision 5: Code Block Language Identifier

**Decision**: `fretboard`

**Rationale**: Short, unambiguous, domain-specific. Avoids conflicts with existing Obsidian language processors (`guitar` is too generic; `tab` conflicts with tablature conventions).

## Decision 6: Code Block Syntax Format

**Decision**: Simple line-based key-value format (not YAML, not TOML).

**Rationale**: The syntax must be trivially hand-authorable. Full YAML parsing adds a dependency and the feature needs only a handful of keys. A simple `key: value` line parser covers all cases and produces clearer error messages.

**Syntax**:
```
frets: 0-5
strings: 6
tune: E A D G B e
root: A
mark: 2:3 4:5 1:0
```

- `frets`: required — `n-m` format (e.g., `0-5`, `7-12`)
- `strings`: optional — integer 4–8, default 6
- `tune`: optional — space-separated note names, count must equal `strings`
- `root`: optional — a single note name (e.g., `A`, `C#`, `Bb`)
- `mark`: optional — space-separated `string:fret` pairs (e.g., `1:3 2:5`)

## Decision 7: Interval Notation

**Decision**: Quality-qualified chromatic intervals using 12 labels.

**Mapping** (semitones from root):

| Semitones | Label |
|-----------|-------|
| 0 | R |
| 1 | m2 |
| 2 | M2 |
| 3 | m3 |
| 4 | M3 |
| 5 | P4 |
| 6 | TT |
| 7 | P5 |
| 8 | m6 |
| 9 | M6 |
| 10 | m7 |
| 11 | M7 |

**Note name index** (sharps canonical, flats accepted as input aliases):
`C=0, C#=1, D=2, D#=3, E=4, F=5, F#=6, G=7, G#=8, A=9, A#=10, B=11`

Flat aliases: `Db=1, Eb=3, Fb=4, Gb=6, Ab=8, Bb=10, Cb=11`

## Decision 8: Testing Framework

**Decision**: Vitest

**Rationale**: Vitest supports ES modules natively (the project uses `"type": "module"` in package.json), is fast, and has Jest-compatible syntax. The fretboard parser and music utilities can be unit tested without any Obsidian API mocking. Live Preview and Reading View integration require manual testing in Obsidian (no practical way to mock the full CM6/Obsidian environment in unit tests).

**Alternatives considered**:
- Jest — requires `transform` config for ES modules, more friction.
- No tests — ruled out; parser and music calculation are pure functions ideal for unit testing.

## Decision 9: Fret Position Dot Positions

**Standard dot positions** (universally accepted):
Single dots: 3, 5, 7, 9, 15, 17, 19, 21
Double dots: 12, 24

When a fret range includes these positions, the dot indicator is shown on the fretboard side (not inside a cell). Double-dot positions show two dots.
