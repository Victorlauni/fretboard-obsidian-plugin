# Tasks: Guitar Fretboard Renderer

**Input**: Design documents from `specs/001-fretboard-renderer/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓, contracts/code-block-syntax.md ✓

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- File paths are relative to the repository root

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Add test tooling and scaffold the source directory structure before any feature code is written.

- [X] T001 Install Vitest and jsdom as devDependencies and add `"test": "vitest run"` and `"test:watch": "vitest"` scripts to `package.json`
- [X] T002 Create empty placeholder files: `src/fretboard/types.ts`, `src/fretboard/parser.ts`, `src/fretboard/music.ts`, `src/fretboard/renderer.ts`, `src/fretboard/live-preview.ts`
- [X] T003 [P] Create test directory structure: `tests/unit/parser.test.ts`, `tests/unit/music.test.ts`, `tests/unit/renderer.test.ts` (empty files with a placeholder `it.todo` each)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core types and parser that ALL user story phases depend on. No user story work can begin until T004 and T005 are complete.

**⚠️ CRITICAL**: US1, US2, and US3 all require T004 and T005 to be complete first.

- [X] T004 Define all TypeScript interfaces in `src/fretboard/types.ts`: `FretboardConfig`, `Highlight` (with `isOpenString: boolean`), `ResolvedHighlight` (extends `Highlight` with `noteName`, `interval`, `isRoot`), `ParseResult` (discriminated union `{ ok: true; config }` | `{ ok: false; errors }`), `ParseError` (`{ line: number | null; message: string }`) — see `specs/001-fretboard-renderer/data-model.md` for full field definitions
- [X] T005 Implement `src/fretboard/parser.ts` exporting `parse(source: string): ParseResult` — line-by-line key-value parser supporting directives: `frets` (required, format `n-m`), `strings` (optional, default 6, range 4–8), `tune` (optional, space-separated note names), `root` (optional, single note name), `mark` (optional, repeatable, space-separated `string:fret` pairs); lines starting with `#` are comments; apply all validation rules and error message formats from `specs/001-fretboard-renderer/contracts/code-block-syntax.md`
- [X] T006 [P] Write parser unit tests in `tests/unit/parser.test.ts` covering: valid minimal input (`frets: 0-5`), all five directives together, `strings` override (4 and 8), `tune` count mismatch error, invalid fret range errors (`n >= m`, values out of 0–30 bounds), `mark` out-of-range errors, comment lines ignored, duplicate `mark` entries deduplicated, unknown directive error, empty source error, flat note aliases accepted in `tune` and `root`
- [X] T007 [P] Add base CSS to `styles.css` under `.fretboard-container` with CSS custom properties: `--fretboard-string-color`, `--fretboard-highlight-color`, `--fretboard-root-color`, `--fretboard-dot-color`, `--fretboard-text-color`; add `.fretboard-error` class for error display block

**Checkpoint**: T004 + T005 complete → user story implementation can proceed

---

## Phase 3: User Story 1 — Render Blank Fretboard Grid (Priority: P1) 🎯 MVP

**Goal**: A fretboard code block with only `frets: n-m` renders a clean SVG grid with fret numbers and position dot markers.

**Independent Test**: Create a note in Obsidian with the following code block and confirm a grid renders in Reading View with correct fret labels and position dots at standard positions:
````
```fretboard
frets: 0-5
```
````

- [X] T008 [US1] Implement `renderFretboard(source: string, container: HTMLElement): void` in `src/fretboard/renderer.ts` — calls `parse(source)`, branches to `renderError` or `renderSVG`; implement `renderError(errors: ParseError[], container: HTMLElement): void` that clears the container and appends a `div.fretboard-error` with each error message as a `<p>`
- [X] T009 [US1] Implement `renderSVG(config: FretboardConfig, container: HTMLElement): void` in `src/fretboard/renderer.ts` — clears container, creates an inline SVG element, computes `cellWidth=40`, `cellHeight=30`, total `width = cellWidth * (fretEnd - fretStart + 1) + leftPadding`, total `height = cellHeight * stringCount + topPadding + bottomPadding`; implement `drawStrings(svg, layout)` that draws one horizontal line per string; implement `drawFrets(svg, layout)` that draws one vertical line per fret column boundary
- [X] T010 [US1] Implement `drawFretNumbers(svg, layout, config)` in `src/fretboard/renderer.ts` — renders fret number labels (`config.fretStart` through `config.fretEnd`) below each fret column using SVG `<text>` elements
- [X] T011 [US1] Implement `drawPositionDots(svg, layout, config)` in `src/fretboard/renderer.ts` — renders single dots at frets 3, 5, 7, 9, 15, 17, 19, 21 and double dots at frets 12, 24 when those fret numbers fall within `[config.fretStart, config.fretEnd]`; dots rendered below fret numbers as small filled circles
- [X] T012 [US1] Implement `drawNut(svg, layout, config)` in `src/fretboard/renderer.ts` — when `config.fretStart === 0`, draw a thick vertical line at the left edge of fret column 1 to represent the nut; no nut drawn when `fretStart > 0`
- [X] T013 [US1] Register the code block processor in `src/main.ts`: inside `onload()`, call `this.registerMarkdownCodeBlockProcessor('fretboard', (source, el, ctx) => { renderFretboard(source, el); })`; import `renderFretboard` from `./fretboard/renderer`; remove all boilerplate sample plugin code (ribbon icon, status bar item, sample commands, DOM click listener, setInterval) — keep `loadSettings`, `saveSettings`, and the settings tab registration

---

## Phase 4: User Story 2 — Highlight Cells (Priority: P2)

**Goal**: `mark: S:F` entries in the code block render as filled circular markers at the correct string/fret intersections; fret 0 marks render as hollow circles above the nut.

**Independent Test**: Create a note with the code block below and confirm in Reading View that markers appear at string 2 fret 3 and string 4 fret 5, and a hollow circle appears above the nut for string 1 fret 0:
````
```fretboard
frets: 0-5
mark: 2:3 4:5 1:0
```
````

- [X] T014 [US2] Implement `computeCellCenter(string: number, fret: number, layout: FretboardLayout): { x: number, y: number }` in `src/fretboard/renderer.ts` — returns SVG coordinates for the center of the cell at `(string, fret)`, accounting for the nut offset when `fretStart === 0`
- [X] T015 [US2] Implement `drawHighlights(svg, layout, config, resolved: ResolvedHighlight[])` in `src/fretboard/renderer.ts` — for each highlight where `isOpenString === false`: compute cell center, draw a filled `<circle>` with class `fretboard-highlight` (radius = `cellHeight * 0.35`); for highlights where `isOpenString === true`: draw a hollow `<circle>` above the nut line (y positioned above the top string line) with class `fretboard-open-string`
- [X] T016 [US2] Add out-of-range highlight warning display in `src/fretboard/renderer.ts` — after rendering the SVG, if `parse()` returned any highlights that were out of range (outside `[fretStart, fretEnd]` or `[1, stringCount]`), append a `div.fretboard-warning` below the SVG with a message listing the skipped highlights
- [X] T017 [US2] [P] Add highlight and open-string marker CSS to `styles.css`: `.fretboard-highlight { fill: var(--fretboard-highlight-color, #333); }`, `.fretboard-open-string { fill: none; stroke: var(--fretboard-highlight-color, #333); stroke-width: 2; }`, `.fretboard-warning { font-size: 0.8em; color: orange; margin-top: 4px; }`

---

## Phase 5: User Story 3 — Notes and Intervals with Tuning (Priority: P3)

**Goal**: When `tune` and `root` are defined, highlighted cells display note names and chromatic interval labels; root note cells are visually distinct.

**Independent Test**: Create a note with the code block below and confirm in Reading View that: (1) each marked cell shows the correct note name for standard tuning, (2) cells containing "A" use the root visual style, (3) interval labels match the chromatic interval table in `research.md`:
````
```fretboard
frets: 5-8
tune: E A D G B e
root: A
mark: 1:5 2:5 3:5 3:7 4:5 4:7 5:5 5:7 6:5
```
````

- [X] T018 [US3] Implement `src/fretboard/music.ts` exporting: `NOTE_INDEX: Record<string, number>` (24-entry map covering C–B sharps + flat aliases, all uppercase-normalized); `INTERVAL_LABELS: string[]` (12-element array indexed by semitones 0–11: `['R','m2','M2','m3','M3','P4','TT','P5','m6','M6','m7','M7']`); `canonicalNote(name: string): string` (normalizes input to title-case sharp form, e.g. `'bb'` → `'A#'`); `noteAtFret(openNote: string, fret: number): string` (returns note name at position); `intervalLabel(rootNote: string, targetNote: string): string` (returns chromatic interval label)
- [X] T019 [US3] [P] Write music unit tests in `tests/unit/music.test.ts` covering: `noteAtFret('E', 0)` → `'E'`, `noteAtFret('E', 1)` → `'F'`, `noteAtFret('E', 12)` → `'E'` (octave wrap), `noteAtFret('A', 3)` → `'C'`; `intervalLabel('A', 'A')` → `'R'`, `intervalLabel('A', 'C')` → `'m3'`, `intervalLabel('A', 'E')` → `'P5'`, `intervalLabel('C', 'F#')` → `'TT'`; `canonicalNote('bb')` → `'A#'`, `canonicalNote('Db')` → `'C#'`
- [X] T020 [US3] Implement `resolveHighlights(config: FretboardConfig): ResolvedHighlight[]` in `src/fretboard/renderer.ts` — maps each `Highlight` to `ResolvedHighlight`: sets `noteName` from `noteAtFret(tuning[stringIndex], fret)` when `config.tuning` is defined (null otherwise); sets `interval` from `intervalLabel(config.rootNote, noteName)` when both `tuning` and `rootNote` are defined (null otherwise); sets `isRoot` when `noteName === canonicalNote(config.rootNote)`; call this before `drawHighlights()` and pass resolved array
- [X] T021 [US3] Extend `drawHighlights()` in `src/fretboard/renderer.ts` to render text labels inside highlight circles: when `resolved.noteName` is not null, render a `<text>` element centered in the circle showing `resolved.interval ?? resolved.noteName` (prefer interval when available); when `resolved.isRoot === true`, apply class `fretboard-root` to the circle instead of `fretboard-highlight`
- [X] T022 [US3] [P] Add root note and label CSS to `styles.css`: `.fretboard-root { fill: var(--fretboard-root-color, #c0392b); }`, `.fretboard-highlight text, .fretboard-root text { fill: white; font-size: 11px; font-family: sans-serif; text-anchor: middle; dominant-baseline: central; }`

---

## Phase 6: Live Preview Support

**Purpose**: Extend rendering to Obsidian Live Preview (editor mode) using a CodeMirror 6 ViewPlugin. Depends on the fully working Reading View renderer from Phases 3–5.

**Independent Test**: With the same fretboard code block as US3, switch the Obsidian tab to Live Preview mode and confirm the fretboard renders identically to Reading View.

- [X] T023 Implement `src/fretboard/live-preview.ts` — define `class FretboardWidget extends WidgetType` with `constructor(readonly source: string)` and `toDOM(): HTMLElement` that creates a `div.fretboard-container`, calls `renderFretboard(this.source, div)`, and returns `div`; define `class FretboardViewPlugin implements PluginValue` with `decorations: DecorationSet`, `constructor(view: EditorView)` calling `this.buildDecorations(view)`, `update(update: ViewUpdate)` rebuilding decorations on `docChanged || viewportChanged`; implement `buildDecorations(view: EditorView): DecorationSet` using `syntaxTree` + `RangeSetBuilder` to walk `view.visibleRanges`, detect fenced code blocks with language `fretboard`, extract the source text between the opening and closing fence markers, and add `Decoration.replace({ widget: new FretboardWidget(source) })` for the full block range; export `fretboardLivePreviewExtension = ViewPlugin.fromClass(FretboardViewPlugin, { decorations: v => v.decorations })`
- [X] T024 Register the editor extension in `src/main.ts`: import `fretboardLivePreviewExtension` from `./fretboard/live-preview`; inside `onload()` after the code block processor registration, call `this.registerEditorExtension([fretboardLivePreviewExtension])`

---

## Final Phase: Polish & Cross-Cutting Concerns

- [X] T025 [P] Write renderer smoke tests in `tests/unit/renderer.test.ts` using jsdom: test that `renderFretboard` with valid input produces an SVG element inside the container; test that invalid input produces a `.fretboard-error` div; test that `fretStart === 0` produces a nut element (thicker left border/line); import and call the pure rendering functions directly without any Obsidian API
- [X] T026 [P] Update `manifest.json`: set `id` to `guitar-fretboard`, `name` to `Guitar Fretboard`, `description` to `Render guitar fretboard diagrams from fretboard code blocks`, `author` to the correct author name, `minAppVersion` to `1.0.0`
- [X] T027 [P] Update `src/settings.ts`: remove `SampleSettingTab` boilerplate content and replace with a minimal settings tab that has no options (placeholder for future settings); update `MyPluginSettings` interface to be empty `{}`; rename `MyPlugin` class to `GuitarFretboardPlugin` in `src/main.ts`

---

## Dependencies

```
T001 → T002 → T003 (can parallel)
            ↓
           T004 (types)
            ↓
           T005 (parser) ← T006 (parser tests, parallel)
            ↓             T007 (CSS base, parallel)
      ┌─────┴──────┐
      ↓            ↓
    T008–T012   (renderer grid, parallel within)
      ↓
    T013 (main.ts Reading View registration)
      ↓
    T014–T016 (highlights)
      ↓
    T018 (music.ts) ← T019 (music tests, parallel)
      ↓
    T020 (resolveHighlights)
      ↓
    T021 (label rendering)
      ↓
    T023 (live-preview.ts)
      ↓
    T024 (main.ts Live Preview registration)
      ↓
    T025–T027 (polish, all parallel)
```

## Parallel Execution Opportunities

| Parallel Group | Tasks | Condition |
|----------------|-------|-----------|
| Setup | T002, T003 | After T001 |
| Foundation | T006, T007 | After T005 (parser), T004 respectively |
| US1 grid | T009, T010, T011, T012 | After T008 (renderFretboard + renderSVG scaffolding) |
| US2 CSS | T017 | Alongside T014–T016 |
| US3 | T019, T022 | Alongside T018 and T021 respectively |
| Polish | T025, T026, T027 | After T024 |

## Implementation Strategy

**MVP** (minimum viable — delivers US1 independently):
T001 → T002 → T004 → T005 → T008 → T009 → T010 → T011 → T012 → T013

This gives a working blank fretboard renderer in Reading View with no music theory features.

**Increment 2** (adds highlight authoring — US2):
T014 → T015 → T016 → T017

**Increment 3** (adds music theory — US3):
T018 → T019 (parallel) → T020 → T021 → T022

**Increment 4** (Live Preview support):
T023 → T024

**Increment 5** (polish):
T003 + T006 (if deferred) + T025 → T026 → T027
