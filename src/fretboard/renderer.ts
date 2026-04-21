import { parse } from './parser';
import { noteAtFret, intervalLabel, canonicalNote } from './music';
import type { FretboardConfig, FretboardLayout, ParseError, ResolvedHighlight } from './types';

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag: string, attrs: Record<string, string | number>): SVGElement {
  const el = document.createElementNS(SVG_NS, tag) as SVGElement;
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

function computeLayout(config: FretboardConfig): FretboardLayout {
  const cellWidth = 40;
  const cellHeight = 30;
  const leftPadding = config.fretStart === 0 ? 24 : 32;
  const topPadding = 20;
  const bottomPadding = 36;
  const fretCount = config.fretEnd - config.fretStart;
  const nutVisible = config.fretStart === 0;
  const totalWidth = cellWidth * fretCount + leftPadding + cellWidth;
  const totalHeight = cellHeight * (config.stringCount - 1) + topPadding + bottomPadding;
  return { cellWidth, cellHeight, leftPadding, topPadding, bottomPadding, nutVisible, fretCount, totalWidth, totalHeight };
}

function fretX(fret: number, config: FretboardConfig, layout: FretboardLayout): number {
  return layout.leftPadding + (fret - config.fretStart) * layout.cellWidth;
}

function stringY(string: number, layout: FretboardLayout): number {
  return layout.topPadding + (string - 1) * layout.cellHeight;
}

function drawStrings(svg: SVGElement, config: FretboardConfig, layout: FretboardLayout): void {
  for (let s = 1; s <= config.stringCount; s++) {
    const y = stringY(s, layout);
    const x1 = layout.leftPadding;
    const x2 = layout.leftPadding + layout.fretCount * layout.cellWidth;
    svg.appendChild(svgEl('line', { x1, y1: y, x2, y2: y, stroke: 'var(--fretboard-string-color)', 'stroke-width': 1.5 }));
  }
}

function drawFrets(svg: SVGElement, config: FretboardConfig, layout: FretboardLayout): void {
  for (let f = config.fretStart; f <= config.fretEnd; f++) {
    const x = fretX(f, config, layout);
    const y1 = stringY(1, layout);
    const y2 = stringY(config.stringCount, layout);
    svg.appendChild(svgEl('line', { x1: x, y1, x2: x, y2, stroke: 'var(--fretboard-string-color)', 'stroke-width': 1 }));
  }
}

function drawNut(svg: SVGElement, config: FretboardConfig, layout: FretboardLayout): void {
  if (!layout.nutVisible) return;
  const x = fretX(config.fretStart, config, layout);
  const y1 = stringY(1, layout);
  const y2 = stringY(config.stringCount, layout);
  svg.appendChild(svgEl('line', { x1: x, y1, x2: x, y2, stroke: 'var(--fretboard-string-color)', 'stroke-width': 5 }));
}

function drawFretNumbers(svg: SVGElement, config: FretboardConfig, layout: FretboardLayout): void {
  const y = stringY(config.stringCount, layout) + 18;
  for (let f = config.fretStart; f <= config.fretEnd; f++) {
    const x = fretX(f, config, layout) + layout.cellWidth / 2;
    svg.appendChild(svgEl('text', {
      x, y,
      'text-anchor': 'middle',
      'font-size': '11',
      'font-family': 'sans-serif',
      fill: 'var(--fretboard-text-color)',
    }));
    const last = svg.lastChild as SVGElement;
    last.textContent = String(f === 0 ? 'O' : f);
  }
}

const SINGLE_DOTS = new Set([3, 5, 7, 9, 15, 17, 19, 21]);
const DOUBLE_DOTS = new Set([12, 24]);

function drawPositionDots(svg: SVGElement, config: FretboardConfig, layout: FretboardLayout): void {
  const dotY = stringY(config.stringCount, layout) + 30;
  for (let f = config.fretStart + 1; f <= config.fretEnd; f++) {
    const cx = fretX(f - 1, config, layout) + layout.cellWidth / 2;
    if (SINGLE_DOTS.has(f)) {
      svg.appendChild(svgEl('circle', { cx, cy: dotY, r: 4, fill: 'var(--fretboard-dot-color)' }));
    } else if (DOUBLE_DOTS.has(f)) {
      svg.appendChild(svgEl('circle', { cx: cx - 6, cy: dotY, r: 4, fill: 'var(--fretboard-dot-color)' }));
      svg.appendChild(svgEl('circle', { cx: cx + 6, cy: dotY, r: 4, fill: 'var(--fretboard-dot-color)' }));
    }
  }
}

function computeCellCenter(string: number, fret: number, config: FretboardConfig, layout: FretboardLayout): { x: number; y: number } {
  const y = stringY(string, layout);
  let x: number;
  if (fret === 0) {
    x = layout.leftPadding - 14;
  } else {
    x = fretX(fret - 1, config, layout) + layout.cellWidth / 2;
  }
  return { x, y };
}

function resolveHighlights(config: FretboardConfig): ResolvedHighlight[] {
  return config.highlights.map(h => {
    let noteName: string | null = null;
    let interval: string | null = null;
    let isRoot = false;

    if (config.tuning) {
      const openNote = config.tuning[h.string - 1] ?? 'E';
      noteName = noteAtFret(openNote, h.fret);
    }

    if (noteName && config.rootNote) {
      interval = intervalLabel(config.rootNote, noteName);
      isRoot = noteName === canonicalNote(config.rootNote);
    }

    return { ...h, noteName, interval, isRoot };
  });
}

function drawHighlights(svg: SVGElement, config: FretboardConfig, layout: FretboardLayout, resolved: ResolvedHighlight[]): void {
  const r = layout.cellHeight * 0.35;

  for (const h of resolved) {
    const { x, y } = computeCellCenter(h.string, h.fret, config, layout);

    if (h.isOpenString) {
      svg.appendChild(svgEl('circle', { cx: x, cy: y, r, class: 'fretboard-open-string' }));
    } else {
      const circleClass = h.isRoot ? 'fretboard-root' : 'fretboard-highlight';
      svg.appendChild(svgEl('circle', { cx: x, cy: y, r, class: circleClass }));

      const label = h.interval ?? h.noteName;
      if (label) {
        const text = svgEl('text', { x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': '11', 'font-family': 'sans-serif', fill: 'white' });
        text.textContent = label;
        svg.appendChild(text);
      }
    }
  }
}

export function renderFretboard(source: string, container: HTMLElement): void {
  const result = parse(source);
  if (!result.ok) {
    renderError(result.errors, container);
    return;
  }
  renderSVG(result.config, container);
}

export function renderError(errors: ParseError[], container: HTMLElement): void {
  container.empty();
  const div = container.createDiv({ cls: 'fretboard-error' });
  for (const err of errors) {
    const p = div.createEl('p');
    p.textContent = err.line != null ? `Line ${err.line}: ${err.message}` : err.message;
  }
}

export function renderSVG(config: FretboardConfig, container: HTMLElement): void {
  container.empty();
  const wrapper = container.createDiv({ cls: 'fretboard-container' });
  const layout = computeLayout(config);

  const svg = svgEl('svg', {
    width: layout.totalWidth,
    height: layout.totalHeight,
    viewBox: `0 0 ${layout.totalWidth} ${layout.totalHeight}`,
  });

  drawStrings(svg, config, layout);
  drawFrets(svg, config, layout);
  drawNut(svg, config, layout);
  drawFretNumbers(svg, config, layout);
  drawPositionDots(svg, config, layout);

  const resolved = resolveHighlights(config);
  drawHighlights(svg, config, layout, resolved);

  wrapper.appendChild(svg);
}
