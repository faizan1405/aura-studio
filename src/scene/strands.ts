/** The two strands of the Global Cloudshift mark, traced from logo.jpg (1140 x 762 box). */
export type Pt = [number, number];

export const ARC: Pt[] = [
  [345, 565], [298, 470], [282, 370], [306, 262], [370, 165], [465, 104], [575, 85], [690, 106], [780, 168], [838, 258],
];

export const LOOP: Pt[] = [
  [553, 410], [480, 352], [390, 308], [280, 294], [175, 325], [108, 400], [88, 482], [110, 570], [180, 640], [280, 671],
  [400, 650], [500, 592], [585, 503], [660, 412], [750, 327], [862, 292], [965, 320], [1034, 395], [1053, 482],
  [1030, 570], [965, 645], [880, 670], [720, 670], [560, 670],
];

/** Smooth SVG path through the points (Catmull-Rom written as Béziers). */
export function toPath(p: Pt[]) {
  let d = `M${p[0]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] ?? p[i], b = p[i], c = p[i + 1], e = p[i + 2] ?? c;
    d += `C${b[0] + (c[0] - a[0]) / 6},${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6},${c[1] - (e[1] - b[1]) / 6} ${c}`;
  }
  return d;
}
