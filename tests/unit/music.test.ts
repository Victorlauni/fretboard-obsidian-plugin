import { describe, it, expect } from 'vitest';
import { noteAtFret, intervalLabel, canonicalNote } from '../../src/fretboard/music';

describe('music', () => {
  describe('noteAtFret', () => {
    it('E at fret 0 → E', () => expect(noteAtFret('E', 0)).toBe('E'));
    it('E at fret 1 → F', () => expect(noteAtFret('E', 1)).toBe('F'));
    it('E at fret 12 → E (octave wrap)', () => expect(noteAtFret('E', 12)).toBe('E'));
    it('A at fret 3 → C', () => expect(noteAtFret('A', 3)).toBe('C'));
  });

  describe('intervalLabel', () => {
    it('A to A → R', () => expect(intervalLabel('A', 'A')).toBe('R'));
    it('A to C → m3', () => expect(intervalLabel('A', 'C')).toBe('m3'));
    it('A to E → P5', () => expect(intervalLabel('A', 'E')).toBe('P5'));
    it('C to F# → TT', () => expect(intervalLabel('C', 'F#')).toBe('TT'));
  });

  describe('canonicalNote', () => {
    it('bb → A#', () => expect(canonicalNote('bb')).toBe('A#'));
    it('Db → C#', () => expect(canonicalNote('Db')).toBe('C#'));
  });
});
