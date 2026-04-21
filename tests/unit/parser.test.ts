import { describe, it, expect } from 'vitest';
import { parse } from '../../src/fretboard/parser';

describe('parser', () => {
  it('valid minimal input (frets: 0-5)', () => {
    const result = parse('frets: 0-5');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.config.fretStart).toBe(0);
    expect(result.config.fretEnd).toBe(5);
    expect(result.config.stringCount).toBe(6);
    expect(result.config.tuning).toBeNull();
    expect(result.config.rootNote).toBeNull();
    expect(result.config.highlights).toHaveLength(0);
  });

  it('all five directives together', () => {
    const src = 'frets: 0-5\nstrings: 6\ntune: E A D G B e\nroot: A\nmark: 2:3 4:5';
    const result = parse(src);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.config.fretStart).toBe(0);
    expect(result.config.stringCount).toBe(6);
    expect(result.config.tuning).toHaveLength(6);
    expect(result.config.rootNote).toBe('A');
    expect(result.config.highlights).toHaveLength(2);
  });

  it('strings override: 4', () => {
    const result = parse('frets: 1-5\nstrings: 4');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.config.stringCount).toBe(4);
  });

  it('strings override: 8', () => {
    const result = parse('frets: 1-5\nstrings: 8');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.config.stringCount).toBe(8);
  });

  it('tune count mismatch error', () => {
    const result = parse('frets: 0-5\nstrings: 6\ntune: E A D G');
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.some(e => e.message.includes('counts must match'))).toBe(true);
  });

  it('invalid fret range: n >= m', () => {
    const result = parse('frets: 5-3');
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors[0].message).toMatch(/Invalid frets/);
  });

  it('invalid fret range: value out of 0-30 bounds', () => {
    const result = parse('frets: 0-31');
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors[0].message).toMatch(/Invalid frets/);
  });

  it('mark out-of-range errors', () => {
    const result = parse('frets: 0-5\nstrings: 6\nmark: 7:3');
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.some(e => e.message.includes('out of range'))).toBe(true);
  });

  it('comment lines ignored', () => {
    const result = parse('# this is a comment\nfrets: 0-5\n# another comment');
    expect(result.ok).toBe(true);
  });

  it('duplicate mark entries deduplicated', () => {
    const result = parse('frets: 0-5\nmark: 1:3 1:3 2:4');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.config.highlights).toHaveLength(2);
  });

  it('unknown directive error', () => {
    const result = parse('frets: 0-5\nfoo: bar');
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors[0].message).toMatch(/Unknown directive/);
  });

  it('empty source error', () => {
    const result = parse('');
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors[0].message).toMatch(/Missing required directive: frets/);
  });

  it('flat note aliases accepted in tune and root', () => {
    const result = parse('frets: 0-5\nstrings: 6\ntune: E A D G Bb e\nroot: Bb');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.config.rootNote).toBe('Bb');
  });
});
