export interface FretboardConfig {
  fretStart: number;
  fretEnd: number;
  stringCount: number;
  tuning: string[] | null;
  rootNote: string | null;
  highlights: Highlight[];
}

export interface Highlight {
  string: number;
  fret: number;
  isOpenString: boolean;
}

export interface ResolvedHighlight extends Highlight {
  noteName: string | null;
  interval: string | null;
  isRoot: boolean;
}

export interface ParseError {
  line: number | null;
  message: string;
}

export type ParseResult =
  | { ok: true; config: FretboardConfig }
  | { ok: false; errors: ParseError[] };

export interface FretboardLayout {
  cellWidth: number;
  cellHeight: number;
  leftPadding: number;
  topPadding: number;
  bottomPadding: number;
  nutVisible: boolean;
  fretCount: number;
  totalWidth: number;
  totalHeight: number;
}
