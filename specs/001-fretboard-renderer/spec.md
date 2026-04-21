# Feature Specification: Guitar Fretboard Renderer

**Feature Branch**: `001-fretboard-renderer`  
**Created**: 2026-04-21  
**Status**: Draft  
**Input**: User description: "The user should be able to use this fretboard to display guitar fretboard diagram on obsidian. Features: 1. render the guitar fretboard from md file codeblock. 2. user should be able to easily input a. blank fretboard grid from fret n to fret m where n < m and n >= 0 and m <= 30. 3. the render is stateless, thus all information stored in md file itself. 4. able to highlight any cell in the fretboard. 5. support define tune and display note, interval and highlight root note."

## Clarifications

### Session 2026-04-21

- Q: Which Obsidian rendering modes must the fretboard render in? → A: Reading View + Live Preview (both must be supported)
- Q: How should fret 0 (open strings) be visually represented? → A: Show a nut line above fret 1 when fret 0 is in range; open string highlights render as hollow circles above the nut (standard chord diagram style)
- Q: Which interval labeling system should be used? → A: Quality-qualified chromatic intervals: R, m2, M2, m3, M3, P4, TT, P5, m6, M6, m7, M7

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Render a Blank Fretboard Grid (Priority: P1)

A guitarist wants to add a blank fretboard diagram to their Obsidian note. They write a dedicated code block specifying the fret range they want to display (e.g., frets 1 through 5). The plugin renders a clean, labeled fretboard grid showing the correct strings and fret numbers.

**Why this priority**: This is the foundational capability — every other feature builds on top of a rendered fretboard grid. Without this, the plugin has no value.

**Independent Test**: Can be fully tested by writing a code block with a fret range and verifying the grid renders with correct string count, fret markers, and fret number labels.

**Acceptance Scenarios**:

1. **Given** a markdown file with a fretboard code block specifying frets 0 to 5, **When** the file is opened in Obsidian, **Then** a fretboard grid is rendered showing 6 strings and frets 0 through 5 with fret number labels
2. **Given** a code block specifying frets 7 to 12, **When** rendered, **Then** the grid starts at fret 7 and ends at fret 12, with correct fret position markers (dots) at frets 9 and 12
3. **Given** a code block specifying fret range where n >= m (invalid), **When** rendered, **Then** a clear error message is displayed instead of the grid
4. **Given** a code block specifying a fret value greater than 30, **When** rendered, **Then** a clear error message is displayed

---

### User Story 2 - Highlight Cells on the Fretboard (Priority: P2)

A guitarist wants to annotate their fretboard diagram to show specific finger positions (e.g., a chord shape or scale pattern). They specify which cells (string + fret intersections) to highlight in the code block, and the plugin renders filled markers at those positions.

**Why this priority**: Highlighting transforms the fretboard from a blank grid into a meaningful musical diagram. It is the primary authoring action for chord and scale documentation.

**Independent Test**: Can be fully tested by adding cell highlight declarations to a code block and verifying filled markers appear at the correct string/fret intersections.

**Acceptance Scenarios**:

1. **Given** a fretboard code block with highlights on string 2, fret 3 and string 4, fret 5, **When** rendered, **Then** filled circular markers appear at exactly those two positions
2. **Given** highlights referencing a string number outside the defined range, **When** rendered, **Then** the invalid highlight is ignored and an inline warning is shown
3. **Given** highlights referencing a fret number outside the code block's defined fret range, **When** rendered, **Then** the invalid highlight is ignored and an inline warning is shown
4. **Given** the same markdown file viewed on two different devices, **When** rendered, **Then** the highlights appear identically (no state stored outside the markdown file)

---

### User Story 3 - Display Notes and Intervals with Custom Tuning (Priority: P3)

A music educator wants to annotate a scale or chord with note names and interval labels. They define the open-string tuning in the code block and specify a root note. The plugin automatically calculates and displays note names in highlighted cells, and shows the interval of each note relative to the root.

**Why this priority**: Music theory annotation (notes and intervals) builds on both the grid and highlights. It adds significant educational value but requires P1 and P2 to be meaningful.

**Independent Test**: Can be fully tested by defining a tuning and root note in the code block, adding highlights, and verifying that note names and interval labels appear correctly in highlighted cells, with the root note visually distinguished.

**Acceptance Scenarios**:

1. **Given** a code block with standard tuning (EADGBE) defined, frets 0–5, and highlights on several cells, **When** rendered, **Then** each highlighted cell displays the correct note name for that string and fret
2. **Given** a root note of "A" is defined in the code block, **When** rendered, **Then** cells containing "A" are visually distinguished from other highlighted cells (e.g., different fill color or marker style)
3. **Given** a root note is defined, **When** rendered, **Then** each highlighted cell also displays the chromatic interval label relative to the root using quality-qualified notation (e.g., "R", "M3", "P5", "m7")
4. **Given** a custom tuning (e.g., drop D: DADGBE) is defined, **When** rendered, **Then** note names and intervals reflect the custom tuning, not standard tuning

---

### Edge Cases

- What happens when the code block is empty (no parameters specified)?
- What happens when fret n equals fret m?
- What happens when fret m is 30 and n is 0 (maximum range — 31 frets)?
- When a highlight is placed on fret 0: rendered as a hollow circle above the nut line, not a filled marker inside the grid (standard chord diagram convention).
- What happens when two highlights are placed on the same cell?
- What happens when the root note defined is not a valid note name?
- What happens when the tuning contains an unrecognized note name?
- How does the diagram appear when the Obsidian note is exported to PDF or HTML?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The plugin MUST render a fretboard grid when Obsidian encounters a fretboard code block in a markdown file
- **FR-002**: The user MUST be able to specify the fret range using a start fret (n) and end fret (m), where n ≥ 0, m ≤ 30, and n < m
- **FR-003**: The rendered grid MUST display fret numbers at the appropriate positions along the neck
- **FR-004**: The rendered grid MUST display standard fret position markers (dots) at the conventional positions (3rd, 5th, 7th, 9th, 12th, 15th, 17th, 19th, 21st, 24th frets) when those frets fall within the specified range
- **FR-005**: The user MUST be able to highlight any cell by specifying a string number and fret number in the code block
- **FR-006**: Highlighted cells MUST be rendered with a filled circular marker
- **FR-007**: The user MUST be able to define a custom tuning by specifying a note name for each open string
- **FR-008**: When a tuning is defined, the plugin MUST display the note name within each highlighted cell
- **FR-009**: The user MUST be able to specify a root note; the plugin MUST visually distinguish root note cells from other highlighted cells
- **FR-010**: When both a tuning and root note are defined, the plugin MUST display the chromatic interval of each highlighted cell relative to the root note using quality-qualified notation: R, m2, M2, m3, M3, P4, TT, P5, m6, M6, m7, M7
- **FR-011**: All fretboard configuration (range, highlights, tuning, root note) MUST be stored within the code block itself — no external state or plugin configuration affects the rendered output
- **FR-012**: The plugin MUST display a clear, human-readable error message when the code block contains invalid syntax or out-of-range values, in place of the fretboard diagram
- **FR-013**: The user MUST be able to optionally specify the number of strings per diagram; the default MUST be 6 strings (standard guitar), and the valid range is 4 to 8 strings
- **FR-014**: The fretboard MUST render correctly in both Obsidian Reading View and Live Preview (editor) mode
- **FR-015**: When the fret range includes fret 0, the rendered diagram MUST display a nut line above fret 1; highlights on fret 0 MUST render as hollow circles above the nut, not as filled markers within the grid

### Key Entities

- **Fretboard**: The rendered diagram defined by a string count and a fret range (n to m); the canvas for all annotations
- **Cell**: A single intersection of a string and a fret within the defined range; the atomic unit for highlights and note display
- **Highlight**: A user-defined marker placed on a specific cell, optionally carrying a note name and interval label
- **Tuning**: An ordered list of note names assigned to each open string (lowest string to highest), used to calculate note names at all fret positions
- **Root Note**: A reference pitch defined by the user; used to calculate and display intervals for all highlighted cells

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user can author a complete fretboard diagram (grid + highlights) in a markdown file in under 2 minutes without referring to documentation after initial learning
- **SC-002**: The fretboard renders correctly and without visual errors for any valid fret range within the 0–30 bounds
- **SC-003**: Note names and intervals displayed on highlighted cells are 100% accurate for any valid tuning and root note combination
- **SC-004**: The rendered diagram is visually consistent with standard chord diagram conventions recognizable to guitarists
- **SC-005**: Invalid code block input always produces a visible, actionable error message — the plugin never silently fails or renders a blank/broken diagram
- **SC-006**: The rendered fretboard is identical regardless of which device or Obsidian version is used to view the note (stateless guarantee)

## Assumptions

- Default string count is 6 (standard guitar) unless explicitly overridden in the code block; valid range is 4–8 strings
- String numbering follows standard guitar convention: string 1 is the highest-pitched (thinnest) string, string 6 is the lowest-pitched (thickest)
- Standard tuning (E2-A2-D3-G3-B3-E4, displayed as EADGBE from low to high) is the default when no tuning is explicitly specified
- The plugin does not require network access; all rendering is performed locally within Obsidian
- Fret position markers (dots) follow the universally accepted pattern used on standard guitars
- The code block syntax is designed for manual authoring (human-readable text format), not generated programmatically
- Mobile Obsidian (iOS/Android) is in scope for viewing rendered diagrams, but authoring experience is optimized for desktop
- The plugin does not need to support MIDI playback or audio output in this feature
- Highlight markers use the visual style of standard chord diagram dots (filled circles) as the default; no custom colors or shapes are required in this iteration
