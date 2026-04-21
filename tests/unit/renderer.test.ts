import { describe, it, expect } from 'vitest';
import { JSDOM } from 'jsdom';
import { renderFretboard } from '../../src/fretboard/renderer';

function makeContainer(): HTMLElement {
  const dom = new JSDOM('<!DOCTYPE html><body></body>');
  const win = dom.window as unknown as Window & typeof globalThis;
  (globalThis as Record<string, unknown>).document = win.document;
  (globalThis as Record<string, unknown>).SVGElement = win.SVGElement;
  const container = win.document.createElement('div');

  function extendDiv(d: HTMLElement): HTMLElement {
    const ext = d as unknown as Record<string, unknown>;
    ext.empty = () => { d.replaceChildren(); };
    ext.createDiv = (opts?: { cls?: string }) => {
      const inner = win.document.createElement('div');
      if (opts?.cls) inner.className = opts.cls;
      d.appendChild(inner);
      return extendDiv(inner);
    };
    ext.createEl = (tag: string, attrs?: { text?: string }) => {
      const el = win.document.createElement(tag);
      if (attrs?.text) el.textContent = attrs.text;
      d.appendChild(el);
      return el;
    };
    return d;
  }

  return extendDiv(container);
}

describe('renderer', () => {
  it('valid input produces an SVG element inside the container', () => {
    const container = makeContainer();
    renderFretboard('frets: 0-5', container);
    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
  });

  it('invalid input produces a .fretboard-error div', () => {
    const container = makeContainer();
    renderFretboard('', container);
    const err = container.querySelector('.fretboard-error');
    expect(err).not.toBeNull();
  });

  it('fretStart === 0 produces a nut (thick vertical line)', () => {
    const container = makeContainer();
    renderFretboard('frets: 0-5', container);
    const lines = Array.from(container.querySelectorAll('line'));
    const nut = lines.find(l => Number(l.getAttribute('stroke-width')) >= 4);
    expect(nut).toBeDefined();
  });

  it('fretStart > 0 produces no nut', () => {
    const container = makeContainer();
    renderFretboard('frets: 3-8', container);
    const lines = Array.from(container.querySelectorAll('line'));
    const nut = lines.find(l => Number(l.getAttribute('stroke-width')) >= 4);
    expect(nut).toBeUndefined();
  });
});
