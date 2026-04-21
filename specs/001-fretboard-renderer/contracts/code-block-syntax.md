# Contract: Fretboard Code Block Syntax

**Version**: 1.0 | **Date**: 2026-04-21

## Overview

A fretboard diagram is authored as a fenced code block with the language identifier `fretboard`:

````markdown
```fretboard
frets: 0-5
strings: 6
tune: E A D G B e
root: A
mark: 2:3 4:5 1:0
```
````

## Grammar

Each non-empty line is a `key: value` pair. Lines starting with `#` are comments and are ignored. Key names are case-insensitive. Extra whitespace around `:` and within values is trimmed.

```
document    ::= line*
line        ::= comment | directive | empty-line
comment     ::= "#" <any text>
directive   ::= key ":" value
key         ::= "frets" | "strings" | "tune" | "root" | "mark"
empty-line  ::= <whitespace only>
```

## Directives

### `frets` *(required)*

Defines the visible fret range. Format: `n-m` where `n` is the start fret and `m` is the end fret.

```
frets: 0-5     # frets 0 through 5 (includes open strings + nut)
frets: 7-12    # frets 7 through 12
frets: 1-4     # frets 1 through 4
```

**Constraints**:
- `n >= 0`, `m <= 30`, `n < m`
- Both `n` and `m` must be non-negative integers
- The fret range `[n, m]` is inclusive on both ends

### `strings` *(optional)*

Number of strings to display. Default: `6`.

```
strings: 4     # bass guitar
strings: 6     # standard guitar (default)
strings: 7     # 7-string guitar
```

**Constraints**: Integer in range `[4, 8]`

### `tune` *(optional)*

Open-string note names, listed from lowest-pitched string to highest-pitched string. Count must equal the `strings` value (or 6 if `strings` is omitted).

```
tune: E A D G B e      # standard guitar tuning (case-insensitive)
tune: D A D G B e      # drop D tuning
tune: E A D G           # 4-string bass
tune: E A D G B e B    # 7-string guitar
```

**Valid note names**: `C`, `C#`, `Db`, `D`, `D#`, `Eb`, `E`, `F`, `F#`, `Gb`, `G`, `G#`, `Ab`, `A`, `A#`, `Bb`, `B` (case-insensitive)

**Constraints**: Note count must exactly equal `strings` value

### `root` *(optional)*

The root note for interval calculation. Only meaningful when `tune` is also provided.

```
root: A
root: C#
root: Bb
```

**Valid values**: Any valid note name (case-insensitive). Internally normalized to canonical sharp form.

**Constraints**: Requires `tune` to be defined for interval labels to appear; ignored if `tune` is absent.

### `mark` *(optional)*

Space-separated list of `string:fret` pairs identifying cells to highlight. Multiple `mark` lines are allowed and merged.

```
mark: 2:3 4:5 1:0       # highlights on string 2 fret 3, string 4 fret 5, string 1 fret 0
mark: 3:7                # single highlight
mark: 1:0 2:0 3:0       # three open-string highlights
```

**Format**: `string:fret` where:
- `string`: 1-based integer; `1` = highest-pitched (thinnest) string
- `fret`: integer in `[fretStart, fretEnd]`; `0` = open string (only valid when `fretStart === 0`)

**Constraints**:
- `string` must be in `[1, stringCount]`
- `fret` must be in `[fretStart, fretEnd]`
- Duplicate `string:fret` pairs on the same cell are deduplicated (no error)

## Complete Examples

### Blank fretboard, frets 0–4

```fretboard
frets: 0-4
```

### A minor pentatonic scale, frets 5–8, 6 strings

```fretboard
frets: 5-8
tune: E A D G B e
root: A
mark: 1:5 2:5 3:5 3:7 4:5 4:7 5:5 5:7 6:5
```

### A major chord shape at fret 5

```fretboard
frets: 0-5
tune: E A D G B e
root: A
mark: 1:0 2:0 3:2 4:2 5:2 6:0
```

### 4-string bass, frets 1–5

```fretboard
frets: 1-5
strings: 4
tune: E A D G
root: E
mark: 4:1 3:3 2:3 1:1
```

## Error Messages

The plugin displays a human-readable error block in place of the diagram when the syntax is invalid:

| Condition | Error message format |
|-----------|---------------------|
| `frets` missing | `Missing required directive: frets` |
| Invalid fret range | `Invalid frets: "X-Y" — must be n-m where 0 ≤ n < m ≤ 30` |
| `strings` out of range | `Invalid strings: "X" — must be an integer between 4 and 8` |
| `tune` count mismatch | `tune has N note(s) but strings is M — counts must match` |
| Invalid note name | `Unknown note name: "X" in tune` |
| `mark` out of range | `Mark "S:F" is out of range — string must be 1–N, fret must be M–P` |
| Unknown directive | `Unknown directive: "key" — valid keys are frets, strings, tune, root, mark` |
