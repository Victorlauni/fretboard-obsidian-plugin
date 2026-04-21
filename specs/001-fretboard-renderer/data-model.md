# Data Model: Guitar Fretboard Renderer

**Branch**: `001-fretboard-renderer` | **Date**: 2026-04-21

## Overview

All data for a fretboard diagram lives inside a single code block. The parsing pipeline is:

```
Code block source text
    → parse() → FretboardConfig
    → validate() → ValidationResult
    → render() → SVG HTMLElement
```

## Core Types

### FretboardConfig

The complete, validated configuration for one fretboard diagram. This is the central entity — everything derives from it.

```typescript
interface FretboardConfig {
  fretStart: number;       // 0–29 (inclusive)
  fretEnd: number;         // 1–30 (inclusive), must be > fretStart
  stringCount: number;     // 4–8, default 6
  tuning: string[] | null; // null when not specified; length === stringCount when present
  rootNote: string | null; // canonical sharp form (e.g. "A", "C#"), null when not specified
  highlights: Highlight[]; // may be empty
}
```

**Validation rules**:
- `fretStart >= 0`
- `fretEnd <= 30`
- `fretStart < fretEnd`
- `stringCount` in `[4, 8]`
- When `tuning` present: `tuning.length === stringCount` and each entry is a valid note name
- When `rootNote` present: must be a valid note name
- When `highlight.fret === 0`: fret 0 is allowed only when `fretStart === 0`
- Each `highlight.string` in `[1, stringCount]`
- Each `highlight.fret` in `[fretStart, fretEnd]`

### Highlight

A user-placed marker on a specific cell.

```typescript
interface Highlight {
  string: number;        // 1-based; 1 = highest-pitched (thinnest) string
  fret: number;          // 0 = open string, 1–30 = fretted positions
  isOpenString: boolean; // true when fret === 0
}
```

**Derived at render time** (not stored, computed from FretboardConfig):

```typescript
interface ResolvedHighlight extends Highlight {
  noteName: string | null;   // null when tuning not defined
  interval: string | null;   // null when rootNote not defined
  isRoot: boolean;           // true when noteName === rootNote
}
```

### ParseResult

Returned by the parser — either a valid config or an error list.

```typescript
type ParseResult =
  | { ok: true; config: FretboardConfig }
  | { ok: false; errors: ParseError[] };

interface ParseError {
  line: number | null;   // null for structural errors
  message: string;       // human-readable, actionable
}
```

## Entities and Relationships

```
FretboardConfig
  ├── has 0..* Highlight
  ├── has 0..1 Tuning (string[])
  └── has 0..1 RootNote (string)

ResolvedHighlight (derived)
  ├── extends Highlight
  ├── derives noteName from Tuning + fret position
  └── derives interval from RootNote + noteName
```

## Music Theory Entities

### NoteIndex

A lookup table mapping note name strings to semitone values (0–11). Flat aliases map to the same semitone as their sharp equivalent.

```
C → 0    C# → 1    D → 2    D# → 3    E → 4    F → 5
F# → 6   G → 7     G# → 8   A → 9     A# → 10  B → 11

Flat aliases:
Db → 1   Eb → 3   Fb → 4   Gb → 6   Ab → 8   Bb → 10   Cb → 11
```

### IntervalLabel

Maps semitone distance (0–11) to quality-qualified interval label:

```
0→R  1→m2  2→M2  3→m3  4→M3  5→P4  6→TT  7→P5  8→m6  9→M6  10→m7  11→M7
```

### FretPosition

A computed value: given a string's open-note semitone and a fret number, returns the note name at that position.

```
noteSemitone(openNote, fret) = (NoteIndex[openNote] + fret) % 12
noteName(semitone) = canonical sharp-form note for that semitone
```

## Rendering Geometry

### FretboardLayout (computed, not stored)

Derived from `FretboardConfig` at render time to position SVG elements.

```typescript
interface FretboardLayout {
  cellWidth: number;      // pixels per fret column
  cellHeight: number;     // pixels per string row
  nutVisible: boolean;    // true when fretStart === 0
  fretCount: number;      // fretEnd - fretStart
  dotPositions: number[]; // fret numbers within range that have position dots
}
```

### Cell visual variants

| Condition | Rendering |
|-----------|-----------|
| Not highlighted, fret > 0 | Empty cell (grid lines only) |
| Highlighted, fret > 0, not root | Filled circle, note/interval label inside if tuning defined |
| Highlighted, fret > 0, is root | Filled circle (distinct color/style), "R" label |
| Highlighted, fret === 0 (open string) | Hollow circle above nut line |
| Not highlighted, fret === 0 | No marker above nut |

## State Lifecycle

The renderer is fully stateless — no mutable state is maintained between renders.

```
User edits code block text
    → Obsidian triggers re-render (Reading View: re-runs processor; Live Preview: ViewPlugin.update())
    → parse(newSource) → FretboardConfig
    → render(config, container) → replaces container contents
```

No caching, no diffing, no event listeners on rendered output. Each render is a complete replacement.
