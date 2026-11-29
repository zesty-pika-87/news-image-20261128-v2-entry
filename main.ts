// news-image-20261128 v2 — "SEDIKIT TAPI BESAR"
// One front page, 16 verified stories from Saturday 28 November 2026.
// Big type only: nothing on this page is smaller than 16 px at 1024 wide,
// so every word stays readable when the page is shown at 300 px.
// The letterforms below are my own vector stroke font: each glyph is a
// list of hand-placed polylines on a 7-by-10 grid, drawn as thick strokes.
// No network, no fonts on disk, no randomness — two runs are identical.
// Node 22, standard library only (fs + zlib). Writes /output/entry.png.

import * as fs from "node:fs";
import * as zlib from "node:zlib";

const W = 1024;
const H = 1024;

// ---- palette: cream paper, ink, red kickers, navy map ----
const CREAM: RGB = [250, 244, 230];
const CREAM2: RGB = [243, 234, 214];
const INK: RGB = [28, 25, 20];
const RED: RGB = [176, 32, 28];
const NAVY: RGB = [26, 44, 68];
const NAVY2: RGB = [52, 74, 102];
const GOLD: RGB = [196, 148, 52];
const GREY: RGB = [110, 104, 92];
const GREEN: RGB = [72, 110, 66];
const BROWN: RGB = [122, 88, 58];
const SKY: RGB = [214, 228, 238];
const SKY2: RGB = [188, 208, 224];
const SMOKE: RGB = [150, 146, 138];

type RGB = [number, number, number];

// ---- pixel buffer ----
const buf = Buffer.alloc(W * H * 3);
function fillAll(c: RGB): void {
  for (let i = 0; i < W * H; i++) {
    buf[i * 3] = c[0];
    buf[i * 3 + 1] = c[1];
    buf[i * 3 + 2] = c[2];
  }
}
function px(x: number, y: number, c: RGB): void {
  const xi = Math.round(x);
  const yi = Math.round(y);
  if (xi < 0 || yi < 0 || xi >= W || yi >= H) return;
  const i = (yi * W + xi) * 3;
  buf[i] = c[0];
  buf[i + 1] = c[1];
  buf[i + 2] = c[2];
}
function fillRect(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
  const a = Math.max(0, Math.floor(x0));
  const b = Math.max(0, Math.floor(y0));
  const d = Math.min(W, Math.ceil(x1));
  const e = Math.min(H, Math.ceil(y1));
  for (let y = b; y < e; y++) {
    for (let x = a; x < d; x++) {
      const i = (y * W + x) * 3;
      buf[i] = c[0];
      buf[i + 1] = c[1];
      buf[i + 2] = c[2];
    }
  }
}
function disc(cx: number, cy: number, r: number, c: RGB): void {
  const rr = Math.ceil(r);
  for (let y = Math.floor(cy) - rr; y <= Math.floor(cy) + rr; y++) {
    for (let x = Math.floor(cx) - rr; x <= Math.floor(cx) + rr; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      if (dx * dx + dy * dy <= r * r) px(x, y, c);
    }
  }
}
function thickLine(x0: number, y0: number, x1: number, y1: number, t: number, c: RGB): void {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  const steps = Math.max(1, Math.ceil(len * 2));
  const r = t / 2;
  for (let s = 0; s <= steps; s++) {
    const f = s / steps;
    disc(x0 + dx * f, y0 + dy * f, r, c);
  }
}
function polyline(pts: number[][], t: number, c: RGB): void {
  for (let i = 0; i + 1 < pts.length; i++) {
    thickLine(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c);
  }
  if (pts.length === 1) disc(pts[0][0], pts[0][1], t / 2, c);
}
function polygon(pts: number[][], c: RGB): void {
  // Even-odd scanline fill.
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of pts) {
    minY = Math.min(minY, p[1]);
    maxY = Math.max(maxY, p[1]);
  }
  for (let y = Math.ceil(minY); y <= Math.floor(maxY); y++) {
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
        const f = (y - a[1]) / (b[1] - a[1]);
        xs.push(a[0] + f * (b[0] - a[0]));
      }
    }
    xs.sort((m, n) => m - n);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  }
}

// ---- my own vector stroke font ----
// Glyph grid: x 0..6, y 0..10 (y down, 10 = baseline). adv in grid units.
interface Glyph {
  adv: number;
  strokes: number[][][];
}
const F: Record<string, Glyph> = {
  A: { adv: 7, strokes: [[[0, 10], [3, 0], [6, 10]], [[1.8, 6.2], [4.2, 6.2]]] },
  B: { adv: 7, strokes: [[[0, 0], [0, 10]], [[0, 0], [4, 0], [5.5, 1.5], [5, 3.5], [3.5, 5], [0, 5]], [[0, 5], [4, 5], [5.5, 6.5], [5, 8.5], [3.5, 10], [0, 10]]] },
  C: { adv: 7, strokes: [[[5.5, 2], [4, 0], [2, 0], [0, 2], [0, 8], [2, 10], [4, 10], [5.5, 8]]] },
  D: { adv: 7, strokes: [[[0, 0], [0, 10]], [[0, 0], [4, 0], [6, 2.5], [6, 7.5], [4, 10], [0, 10]]] },
  E: { adv: 7, strokes: [[[0, 0], [0, 10]], [[0, 0], [5, 0]], [[0, 5], [4, 5]], [[0, 10], [5, 10]]] },
  F: { adv: 7, strokes: [[[0, 0], [0, 10]], [[0, 0], [5, 0]], [[0, 5], [4, 5]]] },
  G: { adv: 7, strokes: [[[5.5, 2], [4, 0], [2, 0], [0, 2], [0, 8], [2, 10], [4, 10], [6, 8], [6, 5], [3.5, 5]]] },
  H: { adv: 7, strokes: [[[0, 0], [0, 10]], [[6, 0], [6, 10]], [[0, 5], [6, 5]]] },
  I: { adv: 7, strokes: [[[0.8, 0], [5.2, 0]], [[3, 0], [3, 10]], [[0.8, 10], [5.2, 10]]] },
  J: { adv: 7, strokes: [[[5, 0], [5, 8], [4, 10], [1.5, 10], [0.5, 8]]] },
  K: { adv: 7, strokes: [[[0, 0], [0, 10]], [[6, 0], [0, 5]], [[1.8, 3.8], [6, 10]]] },
  L: { adv: 7, strokes: [[[0, 0], [0, 10]], [[0, 10], [5, 10]]] },
  M: { adv: 7, strokes: [[[0, 10], [0, 0], [3, 6], [6, 0], [6, 10]]] },
  N: { adv: 7, strokes: [[[0, 10], [0, 0], [6, 10], [6, 0]]] },
  O: { adv: 7, strokes: [[[2, 0], [4, 0], [6, 2], [6, 8], [4, 10], [2, 10], [0, 8], [0, 2], [2, 0]]] },
  P: { adv: 7, strokes: [[[0, 0], [0, 10]], [[0, 0], [4, 0], [6, 2], [6, 4], [4, 5.5], [0, 5.5]]] },
  Q: { adv: 7, strokes: [[[2, 0], [4, 0], [6, 2], [6, 8], [4, 10], [2, 10], [0, 8], [0, 2], [2, 0]], [[4, 7], [6.5, 10]]] },
  R: { adv: 7, strokes: [[[0, 0], [0, 10]], [[0, 0], [4, 0], [6, 2], [6, 4], [4, 5.5], [0, 5.5]], [[2.5, 5.5], [6, 10]]] },
  S: { adv: 7, strokes: [[[5.5, 2], [4, 0], [2, 0], [0.5, 2], [0.5, 3.5], [2, 5], [4, 5], [5.5, 6.5], [5.5, 8], [4, 10], [2, 10], [0.5, 8]]] },
  T: { adv: 7, strokes: [[[0, 0], [6, 0]], [[3, 0], [3, 10]]] },
  U: { adv: 7, strokes: [[[0, 0], [0, 8], [1.5, 10], [4.5, 10], [6, 8], [6, 0]]] },
  V: { adv: 7, strokes: [[[0, 0], [3, 10], [6, 0]]] },
  W: { adv: 7, strokes: [[[0, 0], [1.5, 10], [3, 5], [4.5, 10], [6, 0]]] },
  X: { adv: 7, strokes: [[[0, 0], [6, 10]], [[6, 0], [0, 10]]] },
  Y: { adv: 7, strokes: [[[0, 0], [3, 5], [6, 0]], [[3, 5], [3, 10]]] },
  Z: { adv: 7, strokes: [[[0, 0], [6, 0], [0, 10], [6, 10]]] },
  "0": { adv: 7, strokes: [[[2, 0], [4, 0], [5.5, 2], [5.5, 8], [4, 10], [2, 10], [0.5, 8], [0.5, 2], [2, 0]]] },
  "1": { adv: 7, strokes: [[[2, 1.5], [4, 0], [4, 10]], [[1, 10], [5.5, 10]]] },
  "2": { adv: 7, strokes: [[[0.5, 1], [2, 0], [4, 0], [5.5, 1.5], [5.5, 3.5], [4, 5.5], [0.5, 10], [5.5, 10]]] },
  "3": { adv: 7, strokes: [[[0.5, 0.5], [3, 0], [5, 1], [5.5, 2.5], [4, 4.5], [2.5, 5]], [[2.5, 5], [4.5, 5.5], [5.5, 7], [5, 9], [3, 10], [0.5, 9.5]]] },
  "4": { adv: 7, strokes: [[[4.5, 0], [0, 7], [5.5, 7]], [[4.5, 0], [4.5, 10]]] },
  "5": { adv: 7, strokes: [[[5, 0], [0.5, 0], [0.5, 4.5], [3.5, 4.5], [5, 6], [5, 8], [3.5, 10], [0.5, 10]]] },
  "6": { adv: 7, strokes: [[[5, 1], [3.5, 0], [1.5, 0.5], [0.5, 3], [0.5, 8], [2, 10], [4, 10], [5.5, 8], [5.5, 6], [4, 4.5], [2, 4.5], [0.5, 6]]] },
  "7": { adv: 7, strokes: [[[0, 0], [6, 0], [3, 10]]] },
  "8": { adv: 7, strokes: [[[2, 0], [4, 0], [5.5, 1.5], [5, 4], [4, 5.5], [2, 5.5], [0.5, 4], [0.5, 1.5], [2, 0]], [[2, 5.5], [4, 5.5], [5.5, 7], [5.5, 8.5], [4, 10], [2, 10], [0.5, 8.5], [0.5, 7], [2, 5.5]]] },
  "9": { adv: 7, strokes: [[[5.5, 4], [4, 5.5], [2, 5.5], [0.5, 4], [0.5, 2], [2, 0], [4, 0], [5.5, 2], [5.5, 7], [4, 9.5], [2.5, 10], [1, 9]]] },
  ".": { adv: 4, strokes: [[[2, 9.2], [2, 10]]] },
  ",": { adv: 4, strokes: [[[2, 9.2], [2, 10]], [[2, 10], [1, 12]]] },
  ":": { adv: 4, strokes: [[[2, 2.8], [2, 3.8]], [[2, 8.2], [2, 9.2]]] },
  ";": { adv: 4, strokes: [[[2, 2.8], [2, 3.8]], [[2, 9.2], [2, 10]], [[2, 10], [1, 12]]] },
  "!": { adv: 4, strokes: [[[2, 0], [2, 7]], [[2, 9.2], [2, 10]]] },
  "?": { adv: 7, strokes: [[[1.5, 3], [1.5, 1.5], [2.5, 0], [4, 0], [5, 1.5], [5, 3], [4, 4.5], [3, 5.5]], [[3, 9.2], [3, 10]]] },
  "'": { adv: 4, strokes: [[[2.5, 0], [1.5, 3]]] },
  '"': { adv: 5, strokes: [[[1.5, 0], [1, 3]], [[4, 0], [3.5, 3]]] },
  "-": { adv: 7, strokes: [[[0.5, 5], [5.5, 5]]] },
  "—": { adv: 9, strokes: [[[0, 5], [8, 5]]] },
  "/": { adv: 7, strokes: [[[5, 0], [1, 10]]] },
  "%": { adv: 7, strokes: [[[2, 0], [3, 0], [4, 1], [4, 2], [3, 3], [2, 3], [1, 2], [1, 1], [2, 0]], [[4, 7], [5, 7], [6, 8], [6, 9], [5, 10], [4, 10], [3, 9], [3, 8], [4, 7]], [[5.5, 0], [0.5, 10]]] },
  "·": { adv: 4, strokes: [[[2, 4.5], [2, 5.5]]] },
  "(": { adv: 5, strokes: [[[4.5, 0.5], [3, 0], [1, 2.5], [1, 7.5], [3, 10], [4.5, 9.5]]] },
  ")": { adv: 5, strokes: [[[0.5, 0.5], [2, 0], [4, 2.5], [4, 7.5], [2, 10], [0.5, 9.5]]] },
  "+": { adv: 7, strokes: [[[3, 2], [3, 8]], [[0, 5], [6, 5]]] },
  "=": { adv: 7, strokes: [[[0, 3.5], [6, 3.5]], [[0, 6.5], [6, 6.5]]] },
  "$": { adv: 7, strokes: [[[5.5, 2], [4, 0], [2, 0], [0.5, 2], [0.5, 3.5], [2, 5], [4, 5], [5.5, 6.5], [5.5, 8], [4, 10], [2, 10], [0.5, 8]], [[3, -1], [3, 11]]] },
  " ": { adv: 4, strokes: [] },
};

function glyphOf(ch: string): Glyph {
  return F[ch] ?? F[" "];
}
function textWidth(s: string, size: number, tracking = 0): number {
  s = s.toUpperCase();
  const u = size / 10;
  let w = 0;
  for (const ch of s) {
    w += glyphOf(ch).adv * u + tracking;
  }
  return w - tracking;
}
function drawText(x: number, yTop: number, s: string, size: number, c: RGB, tracking = 0, weight = 0.12): void {
  s = s.toUpperCase();
  const u = size / 10;
  const t = Math.max(1.2, size * weight);
  let cx = x;
  for (const ch of s) {
    const g = glyphOf(ch);
    for (const stroke of g.strokes) {
      const pts = stroke.map((p) => [cx + p[0] * u, yTop + p[1] * u]);
      polyline(pts, t, c);
    }
    cx += g.adv * u + tracking;
  }
}
function drawTextCentered(cx: number, yTop: number, s: string, size: number, c: RGB, tracking = 0, weight = 0.12): void {
  drawText(cx - textWidth(s, size, tracking) / 2, yTop, s, size, c, tracking, weight);
}
function wrapText(s: string, size: number, maxW: number, tracking = 0): string[] {
  const words = s.toUpperCase().split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? cur + " " + w : w;
    if (textWidth(test, size, tracking) <= maxW || !cur) {
      cur = test;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}
function assertFits(lines: string[], size: number, maxW: number, where: string): void {
  for (const ln of lines) {
    const w = textWidth(ln, size);
    if (w > maxW + 0.5) throw new Error(`OVERFLOW ${where}: "${ln}" ${w.toFixed(1)} > ${maxW}`);
  }
}

// ---- layout ----
const M = 24; // margin
const COLW = (W - 2 * M - 2 * 16) / 3; // hero / middle column width = 314.66
const COLX = [M, M + COLW + 16, M + 2 * (COLW + 16)];

fillAll(CREAM);

// ---- 1. Masthead: giant date, no newspaper name ----
const MAST = "SABTU 28 NOVEMBER 2026";
drawTextCentered(W / 2, 26, MAST, 64, INK, 2, 0.15);
fillRect(M, 98, W - M, 102, INK);

// ---- 2. Numbers band: six verified numbers, dark on cream ----
interface NumCell {
  n: string;
  label: string;
}
const NUMBERS: NumCell[] = [
  { n: "1,246", label: "DRONES CLAIMED DOWN" },
  { n: "33", label: "CHINESE JETS NEAR TAIWAN" },
  { n: "123", label: "SHAKAHOLA DEATHS" },
  { n: "8", label: "DEAD IN PERU CRASH" },
  { n: "17", label: "MSF STAFF KILLED" },
  { n: "3.73%", label: "SHANGHAI JUMP" },
];
const bandW = (W - 2 * M) / 6;
for (let i = 0; i < NUMBERS.length; i++) {
  const x = M + i * bandW;
  if (i > 0) fillRect(x - 1, 112, x, 184, [210, 200, 182]);
  drawTextCentered(x + bandW / 2, 110, NUMBERS[i].n, 30, INK, 0, 0.15);
  const lab = wrapText(NUMBERS[i].label, 16, bandW - 14);
  assertFits(lab, 16, bandW - 14, `numbers ${i}`);
  if (lab.length > 2) throw new Error(`NUMBERS ${i} too many lines`);
  let ly = 146;
  for (const ln of lab) {
    drawTextCentered(x + bandW / 2, ly, ln, 16, GREY, 0, 0.12);
    ly += 19;
  }
}
fillRect(M, 190, W - M, 194, INK);

// ---- 3. Three big heroes ----
interface Story {
  kicker: string;
  time: string;
  head: string;
  deck: string;
}
const HEROES: Story[] = [
  {
    kicker: "KUNAR — AP",
    time: "05:30 UTC",
    head: "SCHOOL BLAST KILLS 10",
    deck: "Depot blast by a school; 10 dead, 110 hurt.",
  },
  {
    kicker: "MOE BYE — BBC",
    time: "05:30 UTC",
    head: "WEDDING HIT, 21 DEAD",
    deck: "Bombs hit a wedding; 21 dead, five children.",
  },
  {
    kicker: "TAIWAN — REUTERS",
    time: "08:00 UTC",
    head: "TAIWAN VOTES, JETS FLY",
    deck: "Polls in 22 cities; China flies 33 jets.",
  },
];

function chip(x: number, y: number, s: string, size: number, bg: RGB, fg: RGB): number {
  const w = textWidth(s, size) + 16;
  fillRect(x, y, x + w, y + 24, bg);
  drawText(x + 8, y + 4, s, size, fg, 0, 0.13);
  return w;
}

function heroArt(i: number, x: number, y: number, w: number, h: number): void {
  if (i === 0) {
    // Kunar: sky bands, mountains, school, blast burst.
    fillRect(x, y, x + w, y + h, SKY);
    fillRect(x, y + h * 0.55, x + w, y + h, [206, 196, 172]);
    polygon([[x, y + h], [x + w * 0.18, y + h * 0.25], [x + w * 0.38, y + h], [x, y + h]], [150, 132, 104]);
    polygon([[x + w * 0.3, y + h], [x + w * 0.62, y + h * 0.18], [x + w * 0.95, y + h], [x + w * 0.3, y + h]], BROWN);
    disc(x + w * 0.82, y + h * 0.22, 16, GOLD);
    // school block
    fillRect(x + w * 0.12, y + h * 0.68, x + w * 0.42, y + h, CREAM2);
    fillRect(x + w * 0.12, y + h * 0.68, x + w * 0.42, y + h * 0.72, NAVY);
    for (let k = 0; k < 3; k++) fillRect(x + w * (0.16 + k * 0.09), y + h * 0.78, x + w * (0.22 + k * 0.09), y + h * 0.9, NAVY2);
    // blast burst above the depot
    const bx = x + w * 0.62;
    const by = y + h * 0.55;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const r1 = 10;
      const r2 = k % 2 === 0 ? 34 : 20;
      thickLine(bx, by, bx + Math.cos(a) * r2, by + Math.sin(a) * r2, 5, k % 2 === 0 ? RED : GOLD);
      disc(bx + Math.cos(a) * r1, by + Math.sin(a) * r1, 3, GOLD);
    }
    disc(bx, by, 12, RED);
    disc(bx - 18, by - 22, 12, SMOKE);
    disc(bx + 6, by - 34, 15, SMOKE);
  } else if (i === 1) {
    // Moe Bye: green hills, village houses, rising smoke.
    fillRect(x, y, x + w, y + h, SKY2);
    disc(x + w * 0.85, y + h * 0.2, 15, GOLD);
    polygon([[x, y + h], [x + w * 0.3, y + h * 0.45], [x + w * 0.65, y + h], [x, y + h]], GREEN);
    polygon([[x + w * 0.45, y + h], [x + w * 0.8, y + h * 0.55], [x + w, y + h], [x + w * 0.45, y + h]], [88, 128, 78]);
    // two houses
    for (const hx of [0.14, 0.55]) {
      const hx0 = x + w * hx;
      fillRect(hx0, y + h * 0.72, hx0 + w * 0.2, y + h * 0.95, CREAM2);
      polygon([[hx0 - 6, y + h * 0.72], [hx0 + w * 0.1, y + h * 0.58], [hx0 + w * 0.2 + 6, y + h * 0.72]], RED);
      fillRect(hx0 + w * 0.08, y + h * 0.82, hx0 + w * 0.12, y + h * 0.95, NAVY);
    }
    // smoke columns
    disc(x + w * 0.32, y + h * 0.42, 12, SMOKE);
    disc(x + w * 0.36, y + h * 0.3, 15, SMOKE);
    disc(x + w * 0.3, y + h * 0.18, 11, SMOKE);
    disc(x + w * 0.72, y + h * 0.38, 10, SMOKE);
    disc(x + w * 0.76, y + h * 0.26, 13, SMOKE);
  } else {
    // Taiwan: ballot box, ballot paper, check mark, crowd dots.
    fillRect(x, y, x + w, y + h, [226, 232, 214]);
    fillRect(x, y + h * 0.72, x + w, y + h, [210, 220, 204]);
    // ballot box
    fillRect(x + w * 0.3, y + h * 0.42, x + w * 0.72, y + h * 0.92, NAVY);
    fillRect(x + w * 0.3, y + h * 0.42, x + w * 0.72, y + h * 0.5, NAVY2);
    fillRect(x + w * 0.42, y + h * 0.45, x + w * 0.6, y + h * 0.47, CREAM);
    // ballot paper going in
    polygon([[x + w * 0.4, y + h * 0.42], [x + w * 0.58, y + h * 0.42], [x + w * 0.52, y + h * 0.18], [x + w * 0.34, y + h * 0.18]], CREAM);
    thickLine(x + w * 0.38, y + h * 0.3, x + w * 0.5, y + h * 0.3, 3, INK);
    thickLine(x + w * 0.38, y + h * 0.36, x + w * 0.48, y + h * 0.36, 3, INK);
    // big check mark
    thickLine(x + w * 0.12, y + h * 0.28, x + w * 0.2, y + h * 0.42, 7, RED);
    thickLine(x + w * 0.2, y + h * 0.42, x + w * 0.34, y + h * 0.14, 7, RED);
    // crowd dots
    for (let k = 0; k < 7; k++) {
      disc(x + w * (0.78 + (k % 3) * 0.07), y + h * (0.2 + Math.floor(k / 3) * 0.12), 6, k % 2 === 0 ? RED : NAVY2);
    }
  }
}

const HERO_Y = 200;
const HERO_ART_H = 104;
for (let i = 0; i < 3; i++) {
  const x = COLX[i];
  heroArt(i, x, HERO_Y, COLW, HERO_ART_H);
  const ky = HERO_Y + HERO_ART_H + 8;
  const w1 = chip(x, ky, HEROES[i].kicker, 16, RED, CREAM);
  chip(x + w1 + 8, ky, HEROES[i].time, 16, NAVY, CREAM);
  const head = wrapText(HEROES[i].head, 34, COLW);
  assertFits(head, 34, COLW, `hero ${i} head`);
  if (head.length > 2) throw new Error(`HERO ${i} head ${head.length} lines`);
  let hy = ky + 32;
  for (const ln of head) {
    drawText(x, hy, ln, 34, INK, 0, 0.14);
    hy += 37;
  }
  const deck = wrapText(HEROES[i].deck, 20, COLW);
  assertFits(deck, 20, COLW, `hero ${i} deck`);
  if (deck.length > 2) throw new Error(`HERO ${i} deck ${deck.length} lines`);
  let dy = hy + 4;
  for (const ln of deck) {
    // Deck strokes at weight 0.12 (not 0.11): the 300px legibility check
    // showed the thinner deck strokes going faint at thumbnail size.
    drawText(x, dy, ln, 20, INK, 0, 0.12);
    dy += 24;
  }
}
fillRect(M, 474, W - M, 478, INK);

// ---- 4. Middle grid: 6 stories, 2 rows x 3 cols ----
const MID: Story[] = [
  { kicker: "VICTORIA — ABC", time: "08:30 UTC", head: "LABOR LOSES AFTER 12 YEARS", deck: "Jess Wilson, first woman premier elected." },
  { kicker: "RIYADH — SPA", time: "09:30 UTC", head: "SAUDI DEFENCE DOWNS MISSILE", deck: "Houthi missile aimed at Riyadh is downed." },
  { kicker: "UKRAINE — CLAIM", time: "28 NOV", head: "RUSSIA CLAIMS 1,246 DOWN", deck: "Kyiv: 162 launched, 141 shot down." },
  { kicker: "GAZA — MSF", time: "28 NOV", head: "STRIKE KILLS TWO MSF STAFF", deck: "Two aid workers die outside a Gaza clinic." },
  { kicker: "KENYA — COURT", time: "28 NOV", head: "CULT LEADER GUILTY, 123 DEAD", deck: "Mackenzie guilty over 123 Shakahola deaths." },
  { kicker: "PERU — AIR FORCE", time: "28 NOV", head: "HELICOPTER CRASH KILLS 8", deck: "Helicopter down in VRAEM valley; eight die." },
];
const MID_Y = [486, 636];
for (let r = 0; r < 2; r++) {
  for (let c = 0; c < 3; c++) {
    const s = MID[r * 3 + c];
    const x = COLX[c];
    const y = MID_Y[r];
    const w1 = chip(x, y, s.kicker, 16, RED, CREAM);
    chip(x + w1 + 8, y, s.time, 16, NAVY, CREAM);
    const head = wrapText(s.head, 28, COLW);
    assertFits(head, 28, COLW, `mid ${r}${c} head`);
    if (head.length > 2) throw new Error(`MID ${r}${c} head ${head.length} lines`);
    let hy = y + 32;
    for (const ln of head) {
      drawText(x, hy, ln, 28, INK, 0, 0.14);
      hy += 32;
    }
    const deck = wrapText(s.deck, 20, COLW);
    assertFits(deck, 20, COLW, `mid ${r}${c} deck`);
    if (deck.length > 2) throw new Error(`MID ${r}${c} deck ${deck.length} lines`);
    let dy = hy + 2;
    for (const ln of deck) {
      // Same 0.12 deck weight as the heroes: thicker strokes stay
      // readable when the page is shown at 300 px.
      drawText(x, dy, ln, 20, INK, 0, 0.12);
      dy += 24;
    }
  }
}
fillRect(M, 786, W - M, 790, INK);

// ---- 5. Bottom band: world map + numbered index of all 16 ----
const MAP_X = M;
const MAP_Y = 798;
const MAP_W = 280;
const MAP_H = 140;
fillRect(MAP_X, MAP_Y, MAP_X + MAP_W, MAP_Y + MAP_H, CREAM2);
function mapPt(fx: number, fy: number): [number, number] {
  return [MAP_X + fx * MAP_W, MAP_Y + fy * MAP_H];
}
// Rough continents, navy on cream.
polygon([mapPt(0.06, 0.18), mapPt(0.2, 0.1), mapPt(0.28, 0.16), mapPt(0.24, 0.32), mapPt(0.16, 0.36), mapPt(0.1, 0.3), mapPt(0.05, 0.26)], NAVY2); // N America
polygon([mapPt(0.2, 0.44), mapPt(0.27, 0.42), mapPt(0.31, 0.52), mapPt(0.26, 0.7), mapPt(0.21, 0.62)], NAVY2); // S America
polygon([mapPt(0.47, 0.14), mapPt(0.55, 0.1), mapPt(0.6, 0.18), mapPt(0.56, 0.26), mapPt(0.48, 0.24)], NAVY2); // Europe
polygon([mapPt(0.47, 0.34), mapPt(0.58, 0.32), mapPt(0.63, 0.42), mapPt(0.59, 0.62), mapPt(0.5, 0.64), mapPt(0.46, 0.48)], NAVY2); // Africa
polygon([mapPt(0.6, 0.1), mapPt(0.85, 0.07), mapPt(0.95, 0.2), mapPt(0.9, 0.36), mapPt(0.75, 0.4), mapPt(0.68, 0.28), mapPt(0.62, 0.18)], NAVY2); // Asia
polygon([mapPt(0.82, 0.68), mapPt(0.92, 0.66), mapPt(0.96, 0.76), mapPt(0.88, 0.82), mapPt(0.81, 0.76)], NAVY2); // Australia
// Red dots, one per story.
const DOTS: [number, number][] = [
  [0.78, 0.28], [0.82, 0.34], [0.88, 0.3], [0.9, 0.74], [0.66, 0.36], [0.57, 0.22],
  [0.62, 0.34], [0.56, 0.52], [0.24, 0.56], [0.55, 0.48], [0.52, 0.16], [0.48, 0.22],
  [0.14, 0.22], [0.68, 0.34], [0.9, 0.2], [0.17, 0.68],
];
for (const d of DOTS) {
  const p = mapPt(d[0], d[1]);
  disc(p[0], p[1], 6, RED);
  disc(p[0], p[1], 2.5, CREAM);
}
const INDEX: string[] = [
  "01 KUNAR - SCHOOL BLAST",
  "02 MOE BYE - WEDDING HIT",
  "03 TAIWAN - LOCAL POLLS",
  "04 VICTORIA - LABOR LOSES",
  "05 RIYADH - MISSILE DOWNED",
  "06 UKRAINE - DRONE CLAIMS",
  "07 GAZA - TWO MSF STAFF DIE",
  "08 KENYA - CULT GUILTY",
  "09 PERU - HELICOPTER CRASH",
  "10 UGANDA - EBOLA TRIAL",
  "11 GERMANY - EUR 556 BN",
  "12 SPAIN - BY-ELECTIONS",
  "13 MARKETS - STOCKS UP 1.6%",
  "14 ARGENTINA - PRINT BAN",
  "15 OMAN - SHIP DISABLED",
  "16 N. KOREA - CRYPTO $6.3 BN",
];
const IDX_X = MAP_X + MAP_W + 20;
const IDX_COLW = (W - M - IDX_X - 8) / 2;
for (let i = 0; i < INDEX.length; i++) {
  const col = Math.floor(i / 8);
  const row = i % 8;
  const x = IDX_X + col * IDX_COLW;
  const y = MAP_Y + row * 19;
  const w = textWidth(INDEX[i], 18);
  if (w > IDX_COLW) throw new Error(`INDEX OVERFLOW ${INDEX[i]} ${w.toFixed(1)} > ${IDX_COLW}`);
  drawText(x, y, INDEX[i], 18, INK, 0, 0.11);
}

// ---- 6. Footer: one-line DATE CHECK, no box ----
fillRect(M, 962, W - M, 966, INK);
drawTextCentered(W / 2, 974, "DATE CHECK: ALL 16 STORIES ARE FROM SATURDAY, 28 NOVEMBER 2026.", 18, INK, 0, 0.12);

// ---- PNG encode (stdlib only, deterministic) ----
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}
function crc32(b: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = crcTable[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 2; // RGB
ihdr[10] = 0;
ihdr[11] = 0;
ihdr[12] = 0;
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0; // filter none
  buf.copy(raw, y * (1 + W * 3) + 1, y * W * 3, (y + 1) * W * 3);
}
const idat = zlib.deflateSync(raw, { level: 9 });
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("IDAT", idat),
  chunk("IEND", Buffer.alloc(0)),
]);
fs.mkdirSync("/output", { recursive: true });
fs.writeFileSync("/output/entry.png", png);
console.log(`wrote /output/entry.png ${png.length} bytes`);
