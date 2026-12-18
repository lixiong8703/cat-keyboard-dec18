// The one-frame gag, drawn in code: a cat caught on the keyboard.
// Composition is built for thumbnail size — the face fills half the
// frame, one paw is raised in denial, the other is still planted on
// a glowing ENTER key, and the screen behind shows the gibberish it
// typed, already sent to everyone. The denial is the joke because
// the damage is done and visible.
import { Canvas, drawText, textWidth, type RGB } from "./draw.ts";

const WALL: RGB = [38, 64, 84]; // deep teal room, makes the cat pop
const WALL_LOW: RGB = [30, 52, 70];
const DESK: RGB = [96, 62, 40];
const FRAME: RGB = [24, 26, 34];
const SCREEN: RGB = [196, 240, 255]; // screen glow
const SCREEN_BAR: RGB = [120, 200, 235];
const INK: RGB = [28, 44, 66];
const RED: RGB = [220, 48, 48];
const WHITE: RGB = [255, 255, 255];
const FUR: RGB = [244, 150, 52]; // orange tabby
const FUR_DARK: RGB = [205, 108, 30];
const CREAM: RGB = [255, 236, 205];
const PINK: RGB = [248, 150, 160];
const KEY: RGB = [52, 58, 74];
const KEY_TOP: RGB = [86, 96, 118];
const GOLD: RGB = [255, 205, 60];

function monitor(cv: Canvas): void {
  // Monitor behind the cat, left of frame, screen glowing.
  cv.roundRect(36, 52, 600, 470, 26, FRAME);
  cv.roundRect(58, 74, 556, 396, 14, SCREEN);
  cv.rect(58, 74, 556, 52, SCREEN_BAR);
  for (let i = 0; i < 3; i++)
    cv.ellipse(92 + i * 40, 100, 13, 13, i === 0 ? RED : WHITE);
  // The gibberish the paw typed, huge enough to read as a thumbnail.
  drawText(cv, 84, 152, "ASDFGHJKL;;", 6, INK);
  drawText(cv, 84, 224, "QWERTYUIOP", 6, INK);
  // The twist: it already sent. Two short lines in the part of the
  // screen the cat's head does not cover, so the banner stays legible.
  cv.roundRect(70, 306, 330, 140, 14, RED);
  for (const [i, label] of ["SENT TO", "ALL 47!"].entries())
    drawText(cv, 70 + (330 - textWidth(label, 7)) / 2, 322 + i * 62, label, 7, WHITE);
  // Stand.
  cv.rect(300, 522, 72, 54, FRAME);
  cv.roundRect(228, 570, 216, 22, 10, FRAME);
}

function keyboard(cv: Canvas): void {
  // Foreground keyboard in slight perspective: a trapezoid slab with
  // four rows of chunky keys. The ENTER key glows red at bottom right,
  // exactly where the planted paw lands.
  cv.polygon(
    [
      [70, 800],
      [954, 800],
      [1004, 1010],
      [20, 1010],
    ],
    FRAME,
  );
  const rows = 4;
  for (let r = 0; r < rows; r++) {
    const y = 822 + r * 46;
    const inset = 96 - r * 10;
    const cols = 11;
    const keyW = (1024 - inset * 2) / cols;
    for (let col = 0; col < cols; col++) {
      const x = inset + col * keyW;
      const isEnter = r === rows - 1 && col >= cols - 3;
      if (isEnter && col > cols - 3) continue; // ENTER spans three keys
      const w = isEnter ? keyW * 3 - 10 : keyW - 10;
      cv.roundRect(x, y, w, 36, 8, isEnter ? RED : KEY_TOP);
      cv.roundRect(x, y, w, 10, 5, isEnter ? [245, 110, 100] : [112, 124, 148]);
      if (isEnter) {
        // Label at the left end of the key: the paw covers the rest.
        drawText(cv, x + 14, y + 8, "ENTER", 3, WHITE);
      }
    }
  }
}

function paw(cv: Canvas, cx: number, cy: number, rx: number, ry: number): void {
  // A paw with toe beans: main pad plus three toe pads, pink on cream.
  cv.ellipse(cx, cy, rx, ry, CREAM);
  cv.ellipse(cx, cy + ry * 0.34, rx * 0.42, ry * 0.34, PINK);
  for (const dx of [-0.55, 0, 0.55])
    cv.ellipse(cx + dx * rx, cy - ry * 0.42, rx * 0.2, ry * 0.24, PINK);
}

function cat(cv: Canvas): void {
  const cx = 672;
  const cy = 442;
  // Body behind the keyboard, chest cream.
  cv.ellipse(cx, 780, 252, 210, FUR);
  cv.ellipse(cx, 806, 150, 150, CREAM);
  // Ears, with pink inners; the left ear is flattened in guilt.
  cv.polygon(
    [
      [cx - 218, cy - 128],
      [cx - 238, cy - 318],
      [cx - 52, cy - 216],
    ],
    FUR,
  );
  cv.polygon(
    [
      [cx - 196, cy - 168],
      [cx - 208, cy - 272],
      [cx - 96, cy - 204],
    ],
    PINK,
  );
  cv.polygon(
    [
      [cx + 218, cy - 128],
      [cx + 252, cy - 300],
      [cx + 56, cy - 216],
    ],
    FUR,
  );
  cv.polygon(
    [
      [cx + 196, cy - 168],
      [cx + 222, cy - 256],
      [cx + 100, cy - 204],
    ],
    PINK,
  );
  // Head: the biggest shape in the frame.
  cv.ellipse(cx, cy, 262, 232, FUR);
  // Tabby stripes on the forehead.
  for (const dx of [-96, -34, 34, 96])
    cv.line(cx + dx, cy - 218, cx + dx * 0.82, cy - 148, 13, FUR_DARK);
  // Cream muzzle.
  cv.ellipse(cx, cy + 118, 148, 96, CREAM);
  // Wide innocent eyes, pupils glancing up and away from the crime.
  for (const dx of [-108, 108]) {
    cv.ellipse(cx + dx, cy - 34, 62, 72, WHITE);
    cv.ellipse(cx + dx - 20, cy - 62, 27, 34, INK);
    cv.ellipse(cx + dx - 30, cy - 78, 10, 12, WHITE);
    // Raised pleading brows: inner ends up, mirrored per side so the
    // face pleads instead of scowling.
    const inner = dx < 0 ? 1 : -1;
    cv.line(
      cx + dx - inner * 58,
      cy - 124,
      cx + dx + inner * 46,
      cy - 156,
      12,
      INK,
    );
  }
  // Nose and small round "o" mouth: caught mid-denial.
  cv.polygon(
    [
      [cx - 26, cy + 66],
      [cx + 26, cy + 66],
      [cx, cy + 96],
    ],
    PINK,
  );
  cv.ellipse(cx, cy + 140, 24, 30, [120, 52, 52]);
  cv.ellipse(cx, cy + 148, 13, 15, PINK);
  // Whiskers.
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i++)
      cv.line(
        cx + side * 120,
        cy + 84 + i * 26,
        cx + side * 268,
        cy + 56 + i * 40,
        5,
        WHITE,
      );
  // Blush of guilt, small and high on the cheeks.
  cv.ellipse(cx - 198, cy + 52, 34, 18, [250, 170, 140]);
  cv.ellipse(cx + 198, cy + 52, 34, 18, [250, 170, 140]);
  // Tilted halo over the right ear: innocence, claimed.
  cv.ellipseRing(cx + 168, cy - 322, 92, 26, 11, GOLD);
  // Left paw raised beside the face in denial, beans to the viewer.
  cv.line(cx - 238, 760, cx - 268, 606, 52, FUR);
  paw(cv, cx - 272, 566, 66, 78);
  // Right arm reaching down to the keyboard, paw planted on ENTER.
  cv.line(cx + 196, 740, 905, 902, 56, FUR);
  for (const dx of [-30, 0, 30])
    cv.line(905 + dx, 884, 905 + dx, 906, 7, FUR_DARK);
  paw(cv, 905, 928, 72, 62);
  // Impact stars where the paw hit the key.
  for (const [sx, sy] of [
    [716, 876],
    [962, 864],
    [905, 824],
  ]) {
    cv.line(sx - 22, sy, sx + 22, sy, 7, GOLD);
    cv.line(sx, sy - 22, sx, sy + 22, 7, GOLD);
  }
}

export function renderScene(): { width: number; height: number; rgb: Uint8Array } {
  const cv = new Canvas(1024, 1024, WALL);
  cv.rect(0, 620, 1024, 404, WALL_LOW);
  cv.rect(0, 760, 1024, 264, DESK);
  // Soft screen glow spilling onto the wall.
  cv.ellipse(336, 300, 430, 330, [52, 92, 116]);
  monitor(cv);
  cat(cv);
  keyboard(cv);
  // Redraw the reaching arm and planted paw over the keys so the paw
  // reads as ON the ENTER key, connected to the body, not floating.
  cv.line(868, 800, 905, 902, 54, FUR);
  paw(cv, 905, 928, 72, 62);
  // A hind paw and haunch resting on the keyboard slab itself: the
  // cat is sitting on the keyboard, not behind it.
  cv.ellipse(468, 856, 104, 78, FUR);
  paw(cv, 468, 912, 74, 50);
  return { width: cv.w, height: cv.h, rgb: cv.px };
}
