export const NOTE_INDEX: Record<string, number> = {
  'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5,
  'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11,
  // flat aliases
  'Db': 1, 'Eb': 3, 'Fb': 4, 'Gb': 6, 'Ab': 8, 'Bb': 10, 'Cb': 11,
};

const INDEX_TO_NOTE: string[] = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export const INTERVAL_LABELS: string[] = ['R', 'm2', 'M2', 'm3', 'M3', 'P4', 'TT', 'P5', 'm6', 'M6', 'm7', 'M7'];

export function canonicalNote(name: string): string {
  const normalized = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
  const semitone = NOTE_INDEX[normalized];
  if (semitone === undefined) return normalized;
  return INDEX_TO_NOTE[semitone] ?? normalized;
}

export function noteAtFret(openNote: string, fret: number): string {
  const canonical = canonicalNote(openNote);
  const semitone = ((NOTE_INDEX[canonical] ?? 0) + fret) % 12;
  return INDEX_TO_NOTE[semitone] ?? canonical;
}

export function intervalLabel(rootNote: string, targetNote: string): string {
  const rootSemitone = NOTE_INDEX[canonicalNote(rootNote)] ?? 0;
  const targetSemitone = NOTE_INDEX[canonicalNote(targetNote)] ?? 0;
  const distance = (targetSemitone - rootSemitone + 12) % 12;
  return INTERVAL_LABELS[distance] ?? 'R';
}
