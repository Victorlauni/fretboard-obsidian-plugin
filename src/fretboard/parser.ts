import type { FretboardConfig, Highlight, ParseError, ParseResult } from './types';

const VALID_KEYS = new Set(['frets', 'strings', 'tune', 'root', 'mark']);

const VALID_NOTES = new Set([
  'C', 'C#', 'DB', 'D', 'D#', 'EB', 'E', 'F', 'F#', 'GB', 'G', 'G#', 'AB', 'A', 'A#', 'BB', 'B',
  'FB', 'CB',
]);

function isValidNote(name: string): boolean {
  return VALID_NOTES.has(name.toUpperCase());
}

function normNote(raw: string): string {
  return raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
}

export function parse(source: string): ParseResult {
  const errors: ParseError[] = [];
  const lines = source.split('\n');

  let fretStart: number | null = null;
  let fretEnd: number | null = null;
  let stringCount = 6;
  let tuning: string[] | null = null;
  let rootNote: string | null = null;
  const highlightSet = new Map<string, Highlight>();

  if (source.trim() === '') {
    errors.push({ line: null, message: 'Missing required directive: frets' });
    return { ok: false, errors };
  }

  for (let i = 0; i < lines.length; i++) {
    const lineNum = i + 1;
    const raw = (lines[i] ?? '').trim();

    if (raw === '' || raw.startsWith('#')) continue;

    const colonIdx = raw.indexOf(':');
    if (colonIdx === -1) {
      errors.push({ line: lineNum, message: `Unknown directive: "${raw}" — valid keys are frets, strings, tune, root, mark` });
      continue;
    }

    const key = raw.slice(0, colonIdx).trim().toLowerCase();
    const value = raw.slice(colonIdx + 1).trim();

    if (!VALID_KEYS.has(key)) {
      errors.push({ line: lineNum, message: `Unknown directive: "${key}" — valid keys are frets, strings, tune, root, mark` });
      continue;
    }

    if (key === 'frets') {
      const parts = value.match(/^(\d+)-(\d+)$/);
      if (!parts || !parts[1] || !parts[2]) {
        errors.push({ line: lineNum, message: `Invalid frets: "${value}" — must be n-m where 0 ≤ n < m ≤ 30` });
      } else {
        const n = parseInt(parts[1], 10);
        const m = parseInt(parts[2], 10);
        if (n < 0 || m > 30 || n >= m) {
          errors.push({ line: lineNum, message: `Invalid frets: "${value}" — must be n-m where 0 ≤ n < m ≤ 30` });
        } else {
          fretStart = n;
          fretEnd = m;
        }
      }
    } else if (key === 'strings') {
      const n = parseInt(value, 10);
      if (isNaN(n) || n < 4 || n > 8) {
        errors.push({ line: lineNum, message: `Invalid strings: "${value}" — must be an integer between 4 and 8` });
      } else {
        stringCount = n;
      }
    } else if (key === 'tune') {
      const notes = value.split(/\s+/);
      let valid = true;
      for (const note of notes) {
        if (!isValidNote(note)) {
          errors.push({ line: lineNum, message: `Unknown note name: "${note}" in tune` });
          valid = false;
        }
      }
      if (valid) tuning = notes.map(normNote);
    } else if (key === 'root') {
      if (!isValidNote(value)) {
        errors.push({ line: lineNum, message: `Unknown note name: "${value}" in root` });
      } else {
        rootNote = normNote(value);
      }
    } else if (key === 'mark') {
      const pairs = value.split(/\s+/);
      for (const pair of pairs) {
        const parts = pair.match(/^(\d+):(\d+)$/);
        if (!parts || !parts[1] || !parts[2]) {
          errors.push({ line: lineNum, message: `Mark "${pair}" is out of range — string must be 1–${stringCount}, fret must be ${fretStart ?? 0}–${fretEnd ?? 30}` });
          continue;
        }
        const s = parseInt(parts[1], 10);
        const f = parseInt(parts[2], 10);
        highlightSet.set(`${s}:${f}`, { string: s, fret: f, isOpenString: f === 0 });
      }
    }
  }

  if (fretStart === null || fretEnd === null) {
    errors.push({ line: null, message: 'Missing required directive: frets' });
  }

  if (tuning !== null && tuning.length !== stringCount) {
    errors.push({ line: null, message: `tune has ${tuning.length} note(s) but strings is ${stringCount} — counts must match` });
    tuning = null;
  }

  const highlights: Highlight[] = [];
  for (const h of highlightSet.values()) {
    if (fretStart !== null && fretEnd !== null) {
      const fretOk = h.fret === 0 ? fretStart === 0 : (h.fret >= fretStart && h.fret <= fretEnd);
      const stringOk = h.string >= 1 && h.string <= stringCount;
      if (!fretOk || !stringOk) {
        errors.push({ line: null, message: `Mark "${h.string}:${h.fret}" is out of range — string must be 1–${stringCount}, fret must be ${fretStart}–${fretEnd}` });
        continue;
      }
    }
    highlights.push(h);
  }

  if (errors.length > 0) return { ok: false, errors };

  return {
    ok: true,
    config: {
      fretStart: fretStart!,
      fretEnd: fretEnd!,
      stringCount,
      tuning,
      rootNote,
      highlights,
    },
  };
}
