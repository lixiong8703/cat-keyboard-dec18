// Tiny raster drawing primitives on an RGB canvas.
// Deterministic, no assets. Shapes are bold and flat on purpose:
// the picture must read at thumbnail size, so every primitive here
// favours a clean silhouette over fine detail.
export type RGB = [number, number, number];

export class Canvas {
  readonly w: number;
  readonly h: number;
  readonly px: Uint8Array;

  constructor(w: number, h: number, bg: RGB) {
    this.w = w;
    this.h = h;
    this.px = new Uint8Array(w * h * 3);
    for (let i = 0; i < w * h; i++) {
      this.px[i * 3] = bg[0];
      this.px[i * 3 + 1] = bg[1];
      this.px[i * 3 + 2] = bg[2];
    }
  }

  set(x: number, y: number, c: RGB): void {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= this.w || yi >= this.h) return;
    const i = (yi * this.w + xi) * 3;
    this.px[i] = c[0];
    this.px[i + 1] = c[1];
    this.px[i + 2] = c[2];
  }

  rect(x: number, y: number, w: number, h: number, c: RGB): void {
    for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++)
      for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++)
        this.set(i, j, c);
  }

  // Rounded rectangle: centre cross plus four corner discs.
  roundRect(x: number, y: number, w: number, h: number, r: number, c: RGB): void {
    this.rect(x + r, y, w - 2 * r, h, c);
    this.rect(x, y + r, w, h - 2 * r, c);
    for (const [cx, cy] of [
      [x + r, y + r],
      [x + w - r, y + r],
      [x + r, y + h - r],
      [x + w - r, y + h - r],
    ])
      this.ellipse(cx, cy, r, r, c);
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB): void {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) this.set(x, y, c);
      }
  }

  // Ellipse outline by stamping discs along the parametric curve.
  ellipseRing(cx: number, cy: number, rx: number, ry: number, thick: number, c: RGB): void {
    const steps = Math.max(64, Math.floor(2 * Math.PI * Math.max(rx, ry)));
    for (let s = 0; s < steps; s++) {
      const a = (s / steps) * 2 * Math.PI;
      this.ellipse(cx + rx * Math.cos(a), cy + ry * Math.sin(a), thick, thick, c);
    }
  }

  polygon(points: Array<[number, number]>, c: RGB): void {
    const ys = points.map((p) => p[1]);
    const y0 = Math.max(0, Math.floor(Math.min(...ys)));
    const y1 = Math.min(this.h - 1, Math.ceil(Math.max(...ys)));
    for (let y = y0; y <= y1; y++) {
      const xs: number[] = [];
      for (let i = 0; i < points.length; i++) {
        const [x1, yy1] = points[i];
        const [x2, yy2] = points[(i + 1) % points.length];
        if (yy1 === yy2) continue;
        if (y >= Math.min(yy1, yy2) && y < Math.max(yy1, yy2))
          xs.push(x1 + ((y - yy1) / (yy2 - yy1)) * (x2 - x1));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i]); x <= xs[i + 1]; x++) this.set(x, y, c);
    }
  }

  // Thick line: stamp discs along the segment.
  line(x1: number, y1: number, x2: number, y2: number, thick: number, c: RGB): void {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(1, Math.ceil(dist));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      this.ellipse(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, thick, thick, c);
    }
  }

  // Arc of an ellipse outline, angles in radians.
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, thick: number, c: RGB): void {
    const steps = 96;
    for (let s = 0; s <= steps; s++) {
      const a = a0 + ((a1 - a0) * s) / steps;
      this.ellipse(cx + rx * Math.cos(a), cy + ry * Math.sin(a), thick, thick, c);
    }
  }
}

// 5x7 bitmap glyphs for the few characters the screen and keys need.
// Each glyph is 7 rows of 5 bits, '#' for ink.
const GLYPHS: Record<string, string[]> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".####", "#....", "#....", "#.###", "#...#", "#...#", ".###."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  J: ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  N: ["#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "7": ["#####", "....#", "...#.", "..#..", "..#..", "..#..", "..#.."],
  "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
  ";": [".....", "..#..", "..#..", ".....", "..#..", "..#..", ".#..."],
  "[": ["..###", "..#..", "..#..", "..#..", "..#..", "..#..", "..###"],
  "]": ["###..", "..#..", "..#..", "..#..", "..#..", "..#..", "###.."],
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
};

// Draws uppercase text with the bitmap font; scale is pixels per cell.
// Returns the width drawn, so callers can centre lines.
export function textWidth(text: string, scale: number): number {
  return text.length * 6 * scale - scale;
}

export function drawText(cv: Canvas, x: number, y: number, text: string, scale: number, c: RGB): void {
  let cx = x;
  for (const ch of text.toUpperCase()) {
    const glyph = GLYPHS[ch] ?? GLYPHS[" "];
    for (let row = 0; row < 7; row++)
      for (let col = 0; col < 5; col++)
        if (glyph[row][col] === "#")
          cv.rect(cx + col * scale, y + row * scale, scale, scale, c);
    cx += 6 * scale;
  }
}
