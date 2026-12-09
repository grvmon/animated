import {
  type Camera,
  type Glow,
  type Paper,
  type PropMaker,
  type PropSet,
  type V,
  type View,
  building,
  circlePoly,
  clamp,
  darkness,
  drawRidge,
  drawShafts,
  flora,
  scatter,
} from '../../src';
import { BENGALURU } from './bengaluru';

export const V_W = 1080;
export const V_H = 1920;
// 9:16 social safe area: margins top 250, bottom 450, left 60, right 120 -> 900x1220 box [60..960, 250..1470]
export const SAFE_CX = 510;
export const TOWER_X = 680;

export interface CaptionSpan {
  text: string;
  accent?: boolean;
}

export interface CaptionCue {
  from: number;
  to: number;
  lines: CaptionSpan[][];
}

export const CAPTION_CUES: CaptionCue[] = [
  {
    from: 0.0,
    to: 3.35,
    lines: [
      [{ text: "If you've got " }, { text: '₹1.5 Cr', accent: true }, { text: ' to buy' }],
      [{ text: 'a home in Bengaluru,' }],
    ],
  },
  {
    from: 3.7,
    to: 6.4,
    lines: [
      [{ text: 'you cannot afford' }],
      [{ text: 'a ' }, { text: '₹1.5 Cr flat.', accent: true }],
    ],
  },
  {
    from: 6.75,
    to: 11.35,
    lines: [
      [{ text: 'That flat could actually cost' }],
      [{ text: '₹1 Crore and 75 Lakh.', accent: true }],
    ],
  },
  {
    from: 11.6,
    to: 14.85,
    lines: [
      [{ text: 'Around ' }, { text: '₹6.25 Lakh', accent: true }, { text: ' goes' }],
      [{ text: 'towards GST.' }],
    ],
  },
  {
    from: 15.1,
    to: 16.9,
    lines: [
      [{ text: '₹9 Lakh', accent: true }, { text: ' towards' }],
      [{ text: 'stamp duty.' }],
    ],
  },
  {
    from: 17.1,
    to: 20.0,
    lines: [
      [{ text: 'And another ' }, { text: '₹10 Lakh', accent: true }, { text: ' for' }],
      [{ text: 'floor rise and parking.' }],
    ],
  },
  {
    from: 20.35,
    to: 21.95,
    lines: [[{ text: "But here's the " }, { text: 'catch.', accent: true }]],
  },
  {
    from: 22.1,
    to: 24.25,
    lines: [[{ text: "Banks won't finance" }], [{ text: 'stamp duty.', accent: true }]],
  },
  {
    from: 24.45,
    to: 28.7,
    lines: [
      [{ text: 'You need ' }, { text: '₹9 Lakh in cash', accent: true }],
      [{ text: 'before you even get the keys.' }],
    ],
  },
  {
    from: 28.9,
    to: 30.25,
    lines: [[{ text: "That's " }, { text: 'Day 5.', accent: true }]],
  },
  {
    from: 30.4,
    to: 33.4,
    lines: [[{ text: 'Tomorrow: what ' }, { text: '₹2.5 Cr', accent: true }], [{ text: 'actually buys you in' }]],
  },
  {
    from: 33.4,
    to: 36.75,
    lines: [
      [{ text: 'Whitefield, Sarjapur', accent: true }],
      [{ text: '& ' }, { text: 'North Bengaluru.', accent: true }],
    ],
  },
  {
    from: 36.95,
    to: 37.85,
    lines: [[{ text: 'Follow along.', accent: true }]],
  },
  {
    from: 38.0,
    to: 39.55,
    lines: [[{ text: 'One day, ' }, { text: 'one lesson.', accent: true }]],
  },
  {
    from: 39.65,
    to: 41.5,
    lines: [[{ text: 'Better home buying decisions.', accent: true }]],
  },
];

export interface VellumScenery {
  skyline: PropSet;
  trees: PropSet;
  hedges: PropSet;
  tufts: PropSet;
}

/** Iconic broad-canopy Bengaluru Rain Tree (Samanea saman) with forked trunk and soft umbrella foliage. */
function bengaluruRainTree(): PropMaker {
  return (r, x, y, seed) => {
    const h = 195 + r() * 65;
    const span = 128 + r() * 44;
    const tilt = (r() - 0.5) * 0.14;
    const tones = [BENGALURU.mutedOlive, BENGALURU.sage, '#8E9375'];
    return {
      x,
      y,
      draw(paper, sway) {
        const lean = sway * 16;
        const forkY = y - h * 0.48;
        const topY = y - h * 0.86;
        paper.sheet(
          {
            shadow: 7,
            rim: { color: 'rgba(233, 223, 206, 0.24)', width: 1.5 },
            shade: { color: 'rgba(43, 45, 49, 0.22)', width: 7 },
            anchor: { x, y },
          },
          () => {
            // Split rain-tree trunk & wide horizontal boughs
            paper.tube(
              [
                { x, y: y + 6 },
                { x: x + lean * 0.3, y: forkY },
                { x: x - span * 0.36 + lean * 0.7, y: topY + 26 },
              ],
              16,
              6,
              BENGALURU.warmTaupe,
              { seed, tear: 0.7 },
            );
            paper.tube(
              [
                { x: x + lean * 0.3, y: forkY },
                { x: x + span * 0.34 + lean * 0.75, y: topY + 22 },
              ],
              12,
              5,
              BENGALURU.warmTaupe,
              { seed: seed + 1, tear: 0.7 },
            );

            // Layered wide-umbrella canopy lobes (wider than tall, Samanea saman silhouette)
            const lobes = [
              { cx: x - span * 0.42 + lean, cy: topY + 20, rx: span * 0.48, ry: 32, col: tones[0] },
              { cx: x + span * 0.4 + lean, cy: topY + 22, rx: span * 0.46, ry: 30, col: tones[0] },
              { cx: x + lean * 1.05 + tilt * 30, cy: topY - 4, rx: span * 0.64, ry: 36, col: tones[1] },
            ];
            lobes.forEach((l, li) => {
              paper.blob(
                [
                  { x: l.cx - l.rx, y: l.cy + l.ry * 0.35 },
                  { x: l.cx - l.rx * 0.65, y: l.cy - l.ry * 0.85 },
                  { x: l.cx, y: l.cy - l.ry },
                  { x: l.cx + l.rx * 0.68, y: l.cy - l.ry * 0.8 },
                  { x: l.cx + l.rx, y: l.cy + l.ry * 0.35 },
                  { x: l.cx, y: l.cy + l.ry * 0.55 },
                ],
                l.col,
                { seed: seed + 10 + li, tear: 1.4, shadow: 0, edge: false },
              );
            });
          },
        );
      },
    };
  };
}

/** Shared Bengaluru skyline, avenue rain-trees (clear of tower silhouette), and low hedges. */
export function createVellumScenery(groundY: (x: number) => number): VellumScenery {
  const skyline = scatter({
    seed: 24,
    from: -400,
    to: 4400,
    spacing: [85, 145],
    ground: () => 1220,
    avoid: [[120, 320]],
    makers: [
      {
        make: building({
          width: [75, 130],
          height: [190, 410],
          colors: [BENGALURU.mutedStone, BENGALURU.warmTaupe],
          window: BENGALURU.windowAmber,
          lit: 0.2,
          base: 280,
        }),
        weight: 1,
      },
    ],
  });

  // Wide-canopy Bengaluru Rain Trees framing the avenue (clear of tower silhouette)
  const trees = scatter({
    seed: 36,
    from: -300,
    to: 4400,
    spacing: [210, 310],
    ground: x => 1272 + Math.sin(x * 0.002) * 14,
    avoid: [
      [120, 340],
      [450, 880],
      [3520, 3920],
    ],
    makers: [{ make: bengaluruRainTree(), weight: 1 }],
  });

  const hedges = scatter({
    seed: 48,
    from: -200,
    to: 4200,
    spacing: [90, 170],
    ground: groundY,
    avoid: [
      [140, 1110],
      [1280, 1820],
      [3480, 3980],
    ],
    makers: [
      { make: flora.bush({ size: [22, 36], colors: [BENGALURU.mutedOlive, BENGALURU.sage] }), weight: 0.5 },
      { make: flora.tuft({ blades: [3, 5], height: [20, 34], width: 4, colors: [BENGALURU.mutedOlive, BENGALURU.sage] }), weight: 0.5 },
    ],
  });

  // Low grass tufts on outer avenues only (avoid Scene 1 paved condo entrance apron [100..1110])
  const tufts = scatter({
    seed: 59,
    from: 100,
    to: 4000,
    spacing: [65, 110],
    ground: groundY,
    avoid: [
      [100, 1110],
      [1460, 1850],
      [1900, 2140],
      [2330, 2600],
      [2760, 3160],
      [3540, 3920],
    ],
    makers: [
      {
        make: flora.tuft({
          blades: [3, 5],
          height: [14, 24],
          width: 3.5,
          colors: [BENGALURU.mutedOlive, BENGALURU.sage],
        }),
        weight: 1,
      },
    ],
  });

  return { skyline, trees, hedges, tufts };
}

/**
 * Multi-plane Papermotion diorama layers behind the skyline:
 * - depth 0.04: cut-paper morning sun disc (`circlePoly`) + slow-drifting ivory clouds
 * - depth 0.06: tracing-paper warm diagonal sun shafts (`drawShafts`)
 * - depth 0.10 & 0.26: layered Bengaluru distant horizon & Nandi ridge silhouettes (`drawRidge`)
 */
export function drawPaperDioramaBackdrop(paper: Paper, cam: Camera, t: number, envDark: number): void {
  const lightA = clamp(1 - envDark);
  if (lightA > 0.03) {
    paper.layer(lightA, () => {
      cam.layer(paper, 0.04, () => {
        // Warm morning paper sun in soft sky well below headline lockup
        paper.layer(0.36, () => {
          paper.piece(circlePoly({ x: 245, y: 745 }, 76, 26), BENGALURU.softIvory, {
            seed: 402,
            tear: 1.8,
            shadow: 0,
            edge: false,
          });
        });
        paper.piece(circlePoly({ x: 245, y: 745 }, 54, 28), BENGALURU.softIvory, {
          seed: 401,
          tear: 1.6,
          shadow: 10,
        });
      });

      paper.layer(0.48, () => {
        cam.layer(paper, 0.06, v => {
          drawShafts(
            paper,
            {
              seed: 408,
              every: 340,
              top: -160,
              length: [1100, 1420],
              width: [42, 90],
              angle: 0.34,
              color: [250, 244, 232],
              alpha: 0.14 * lightA,
            },
            v.from - 240,
            v.to + 240,
            t,
          );
        });
      }, 'lighter');
    });
  }

  // Far ridge (depth 0.10) + near tree-line ridge (depth 0.26) in both environments
  paper.layer(0.86, () => {
    cam.layer(paper, 0.1, v => {
      drawRidge(
        paper,
        {
          seed: 412,
          base: 1095,
          amp: 48,
          freq: 0.0026,
          octaves: 3,
          color: envDark > 0.5 ? '#35383E' : '#CBB9A0',
          tear: 1.4,
          shadow: 7,
        },
        v.from - 140,
        v.to + 140,
        v.bottom + 140,
      );
    });
  });

  paper.layer(0.92, () => {
    cam.layer(paper, 0.26, v => {
      drawRidge(
        paper,
        {
          seed: 419,
          base: 1152,
          amp: 34,
          freq: 0.0042,
          octaves: 3,
          color: envDark > 0.5 ? '#2B2E33' : '#BCAA90',
          tear: 1.3,
          shadow: 9,
          bands: [{ offset: 46, color: envDark > 0.5 ? '#202226' : '#AE9B81', amp: 18 }],
        },
        v.from - 140,
        v.to + 140,
        v.bottom + 140,
      );
    });
  });
}

/**
 * Deep Charcoal night veil for Environment B financial scenes with glowing spotlight holes
 * carved cleanly over the buyer, tower, fee slabs, and key pedestal.
 */
export function drawEnvBDarkness(paper: Paper, v: View, alpha: number, lights: readonly Glow[]): void {
  if (alpha <= 0.02) return;
  darkness(paper, v, { rgb: '24, 26, 30', alpha, lights });
}

/**
 * Architectural gallery spotlight directly behind & beneath the protagonist so he
 * separates crisply from blurred skyline towers on warm screens and dark Env B backdrops.
 */
export function drawBuyerStageLight(paper: Paper, pos: V, isDark: boolean): void {
  const ctx = paper.context;
  ctx.save();
  const g = ctx.createRadialGradient(pos.x, pos.y - 140, 20, pos.x, pos.y - 140, 250);
  if (isDark) {
    g.addColorStop(0, 'rgba(216, 197, 170, 0.22)');
    g.addColorStop(0.5, 'rgba(184, 165, 143, 0.08)');
    g.addColorStop(1, 'rgba(43, 45, 49, 0)');
  } else {
    g.addColorStop(0, 'rgba(245, 240, 232, 0.38)');
    g.addColorStop(0.55, 'rgba(245, 240, 232, 0.14)');
    g.addColorStop(1, 'rgba(245, 240, 232, 0)');
  }
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(pos.x, pos.y - 140, 210, 270, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}


/** Soft diffused morning sun & ambient studio light wash in upper Warm Sand sky (no sharp cutouts). */
export function drawStudioDraftingMarks(ctx: CanvasRenderingContext2D): void {
  ctx.save();
  const g = ctx.createRadialGradient(290, 820, 20, 290, 820, 420);
  g.addColorStop(0, 'rgba(217, 173, 120, 0.34)');
  g.addColorStop(0.55, 'rgba(233, 223, 206, 0.16)');
  g.addColorStop(1, 'rgba(216, 197, 170, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 280, V_W, 960);
  ctx.restore();
}


/**
 * Contextual Scene 1/2 asset: dashed horizontal ₹1.50 Cr budget benchmark line across the facade
 * so the eye immediately compares "capital available" against quoted vs actual building height.
 */
export function drawBudgetDatum(
  ctx: CanvasRenderingContext2D,
  xFrom: number,
  xTo: number,
  y: number,
  label: string,
  alpha: number,
  isDark = false,
): void {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = isDark ? BENGALURU.paperCream : BENGALURU.deepCharcoal;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(xFrom, y);
  ctx.lineTo(xTo, y);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.font = '700 14px Manrope, sans-serif';
  const tw = Math.ceil(ctx.measureText(label).width) + 22;
  const px = xFrom;
  const py = y - 16;
  ctx.fillStyle = isDark ? BENGALURU.softIvory : BENGALURU.deepCharcoal;
  ctx.beginPath();
  ctx.roundRect(px, py, tw, 32, 3);
  ctx.fill();
  ctx.strokeStyle = BENGALURU.copper;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = isDark ? BENGALURU.deepCharcoal : BENGALURU.softIvory; // 12.16:1 7AAA
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, px + 11, y);
  ctx.restore();
}


/**
 * Contextual Scene 1 ending cue (3.1s+): dashed architectural ghost outline rising above
 * the ₹1.50 Cr roof to visually foreshadow hidden costs exceeding the budget datum.
 */
export function drawGhostCostTease(
  ctx: CanvasRenderingContext2D,
  x0: number,
  yTop: number,
  width: number,
  progress: number,
): void {
  if (progress <= 0.02) return;
  const gh = 112 * progress;
  ctx.save();
  ctx.globalAlpha = clamp(progress);
  ctx.strokeStyle = '#5A2414';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.strokeRect(x0, yTop - gh, width, gh);
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(181, 106, 74, 0.09)';
  ctx.fillRect(x0, yTop - gh, width, gh);

  if (progress > 0.55) {
    const a = clamp((progress - 0.55) / 0.45);
    ctx.globalAlpha = a;
    ctx.fillStyle = '#5A2414'; // 7.36:1 7AAA on Warm Sand
    ctx.font = '700 16px Manrope, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('+ Hidden fees', x0 + width / 2, yTop - gh / 2);
  }
  ctx.restore();
}


/**
 * Contextual Scene 2 asset: vertical CAD caliper bracket measuring the true ₹25.25L gap
 * between the ₹1.50 Cr budget datum and the stretched ₹1.75 Cr tower height.
 */
export function drawBudgetCaliper(
  ctx: CanvasRenderingContext2D,
  x: number,
  yLow: number,
  yHigh: number,
  deltaLabel: string,
  alpha: number,
): void {
  if (alpha <= 0.02 || yLow - yHigh < 18) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = BENGALURU.copper;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x - 8, yHigh);
  ctx.lineTo(x + 8, yHigh);
  ctx.moveTo(x, yHigh);
  ctx.lineTo(x, yLow);
  ctx.moveTo(x - 8, yLow);
  ctx.lineTo(x + 8, yLow);
  ctx.stroke();

  const midY = (yLow + yHigh) / 2;
  ctx.font = '800 15px Manrope, sans-serif';
  const tw = Math.ceil(ctx.measureText(deltaLabel).width) + 22;
  ctx.fillStyle = '#1E2024';
  ctx.fillRect(x - tw - 10, midY - 17, tw, 34);
  ctx.strokeStyle = BENGALURU.copper;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(x - tw - 10, midY - 17, tw, 34);
  ctx.fillStyle = BENGALURU.softIvory; // 14.7:1 7AAA
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(deltaLabel, x - tw / 2 - 10, midY);
  ctx.restore();
}


export type FeeKind = 'gst' | 'stamp' | 'parking';

/**
 * Proportional Soft Ivory 7AAA fee slab with CAD linework emblem and leader line back to tower.
 */
export function drawContextualFeeSlab(
  paper: Paper,
  center: V,
  w: number,
  h: number,
  leaderX: number,
  o: { title: string; sub: string; kind: FeeKind; seed: number },
): void {
  const ctx = paper.context;
  const x0 = center.x - w / 2;
  const y0 = center.y - h / 2;

  // Delicate architectural leader line connecting slab back to building edge
  ctx.save();
  ctx.strokeStyle = 'rgba(233, 223, 206, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(leaderX, center.y);
  ctx.lineTo(x0, center.y);
  ctx.stroke();
  ctx.restore();

  paper.sheet(
    {
      shadow: 10,
      rim: { color: 'rgba(255, 248, 235, 0.5)', width: 2 },
      shade: { color: 'rgba(43, 45, 49, 0.16)', width: 6 },
      anchor: center,
    },
    () => {
      paper.piece(
        [
          { x: x0, y: y0 },
          { x: x0 + w, y: y0 },
          { x: x0 + w, y: y0 + h },
          { x: x0, y: y0 + h },
        ],
        BENGALURU.softIvory,
        { seed: o.seed, tear: 1.0, shadow: 0, edge: false },
      );
    },
  );

  ctx.save();
  // Copper accent bar on left + subtle top-right CAD registration corner
  ctx.fillStyle = BENGALURU.copper;
  ctx.fillRect(x0, y0, 5, h);
  ctx.strokeStyle = 'rgba(181, 106, 74, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x0 + w - 12, y0 + 5);
  ctx.lineTo(x0 + w - 5, y0 + 5);
  ctx.lineTo(x0 + w - 5, y0 + 12);
  ctx.stroke();

  // Subtle geometric CAD emblem box on left
  const ix = x0 + 28;
  const iy = center.y;
  ctx.strokeStyle = BENGALURU.deepCharcoal;
  ctx.fillStyle = BENGALURU.deepCharcoal;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(ix, iy, 15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = '800 13px Manrope, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(o.kind === 'gst' ? '%' : o.kind === 'stamp' ? '§' : 'P', ix, iy + 0.5);

  // 7AAA Deep Charcoal title & subtext on Soft Ivory (12.16:1)
  ctx.textAlign = 'left';
  ctx.font = '800 24px Manrope, sans-serif';
  ctx.fillText(o.title, x0 + 54, center.y - 12);
  ctx.font = '600 14px Manrope, sans-serif';
  ctx.fillText(o.sub, x0 + 54, center.y + 15);
  ctx.restore();
}


/** Crisp Copper architectural padlock emblem anchored at pedestal base when Stamp Duty blocks keys. */
export function drawPadlockBadge(ctx: CanvasRenderingContext2D, center: V, alpha: number, pulse = 0): void {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  if (pulse > 0.01) {
    const g = ctx.createRadialGradient(center.x, center.y + 2, 2, center.x, center.y + 2, 34);
    g.addColorStop(0, `rgba(217, 173, 120, ${0.42 * pulse})`);
    g.addColorStop(1, 'rgba(217, 173, 120, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(center.x, center.y + 2, 34, 0, Math.PI * 2);
    ctx.fill();
  }
  // Shackle
  ctx.strokeStyle = BENGALURU.copper;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(center.x, center.y - 12, 11, Math.PI, Math.PI * 2);
  ctx.stroke();
  // Lock body
  ctx.fillStyle = '#1E2024';
  ctx.strokeStyle = BENGALURU.copper;
  ctx.lineWidth = 2;
  ctx.fillRect(center.x - 16, center.y - 10, 32, 26);
  ctx.strokeRect(center.x - 16, center.y - 10, 32, 26);
  // Keyhole dot
  ctx.fillStyle = BENGALURU.windowAmber;
  ctx.beginPath();
  ctx.arc(center.x, center.y + 3, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}


/** Scene 6 frosted Soft Ivory series CTA pill ('Save this before you book · Day 05 of 30 · @acrenkey'). */
export function drawFollowPill(ctx: CanvasRenderingContext2D, cx: number, cy: number, alpha: number): void {
  if (alpha <= 0.02) return;
  const label = 'Save this before you book   ·   Day 05 of 30   ·   @acrenkey';
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = '600 18px Manrope, sans-serif';
  const pw = Math.ceil(ctx.measureText(label).width) + 42;
  const ph = 42;
  ctx.fillStyle = 'rgba(245, 240, 232, 0.94)';
  ctx.beginPath();
  ctx.roundRect(cx - pw / 2, cy - ph / 2, pw, ph, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(43, 45, 49, 0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = BENGALURU.deepCharcoal; // 11.76:1 7AAA
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, cx, cy + 0.5);
  ctx.restore();
}


/** Kept as clean low-profile limestone plinth wall along back boulevard behind avenue trees/lamps. */
export function drawBoulevardWall(paper: Paper, v: View, groundY: (x: number) => number): void {
  const from = v.from - 60;
  const to = v.to + 60;
  const wallTop: V[] = [];
  const wallBot: V[] = [];
  for (let x = from; x <= to; x += 80) {
    const gy = groundY(x);
    wallTop.push({ x, y: gy - 32 });
    wallBot.push({ x, y: gy });
  }
  paper.piece([...wallTop, ...wallBot.slice().reverse()], 'rgba(210, 196, 176, 0.72)', { seed: 710, tear: 0.9, shadow: 4, edge: false });
  paper.line(wallTop, 'rgba(137, 121, 105, 0.35)', 2);
}

/**
 * Pure floating Acre&Key architectural editorial lockup directly over calm ambient sky
 * (zero card stickers, strict sentence-case Manrope kicker + Cormorant Garamond serif headline, >= 7.3:1 7AAA).
 */
export function drawEditorialHeroLockup(
  ctx: CanvasRenderingContext2D,
  kicker: string,
  line1: string,
  line2: string,
  isDark = false,
): void {
  const lx = 88;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  // Optional sentence-case kicker (omitted when empty for ultra-minimal Scene 1 hook)
  if (kicker) {
    ctx.fillStyle = isDark ? BENGALURU.paperCream : '#5A2414';
    ctx.font = '600 20px Manrope, sans-serif';
    ctx.fillText(kicker, lx, 286);
  }

  // Clean architectural serif lines: #2B2D31 on Warm Sand (8.20:1) / #F5F0E8 on Deep Charcoal (12.16:1)
  ctx.fillStyle = isDark ? BENGALURU.softIvory : BENGALURU.deepCharcoal;
  ctx.font = '500 60px "Cormorant Garamond", Georgia, serif';
  const y1 = kicker ? 348 : 306;
  const y2 = kicker ? 408 : 368;
  ctx.fillText(line1, lx, y1);
  ctx.fillText(line2, lx, y2);
  ctx.restore();
}


/**
 * Seamless honed stone architectural plaza forecourt that dissolves cleanly downward via an
 * unbroken Rule 11 gradient wash into Paper Cream / Soft Ivory (zero hard cut lines).
 */
export function drawSidewalkAndMat(
  paper: Paper,
  v: View,
  groundY: (x: number) => number,
  isDark: boolean,
): void {
  const ctx = paper.context;
  const gx0 = v.from - 80;
  const gx1 = v.to + 80;
  const baseY = groundY(SAFE_CX);

  const walkTop: V[] = [];
  for (let x = gx0; x <= gx1; x += 60) walkTop.push({ x, y: groundY(x) });
  const forecourtPts: V[] = [
    ...walkTop,
    { x: gx1, y: v.bottom + 240 },
    { x: gx0, y: v.bottom + 240 },
  ];
  paper.piece(forecourtPts, isDark ? '#2B2D31' : BENGALURU.dustyBeige, { seed: 3, tear: 1.1, shadow: 6, edge: false });

  // Seamless unbroken downward fade into soft architectural wash (Rule 11)
  ctx.save();
  const grad = ctx.createLinearGradient(0, baseY + 18, 0, baseY + 175);
  if (isDark) {
    grad.addColorStop(0, 'rgba(30, 32, 36, 0)');
    grad.addColorStop(0.55, 'rgba(30, 32, 36, 0.88)');
    grad.addColorStop(1, '#1E2024');
  } else {
    grad.addColorStop(0, 'rgba(245, 240, 232, 0)');
    grad.addColorStop(0.55, 'rgba(233, 223, 206, 0.88)');
    grad.addColorStop(1, BENGALURU.softIvory);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(gx0, baseY + 18, gx1 - gx0, v.bottom + 240 - (baseY + 18));
  ctx.restore();

  // Whisper hairline architectural threshold & Sadarahalli stone paving seams
  paper.line(walkTop, isDark ? 'rgba(184, 165, 143, 0.25)' : 'rgba(137, 121, 105, 0.35)', 2);
  if (!isDark) {
    ctx.save();
    ctx.strokeStyle = 'rgba(137, 121, 105, 0.2)';
    ctx.lineWidth = 1.2;
    for (let sx = Math.floor(gx0 / 90) * 90; sx <= gx1; sx += 90) {
      const sy = groundY(sx);
      ctx.beginPath();
      ctx.moveTo(sx, sy + 2);
      ctx.lineTo(sx - 18, sy + 28);
      ctx.stroke();
    }
    ctx.restore();
  }
}

/**
 * Unmistakable Bengaluru distant horizon markers at depth 0.16:
 * - Stepped neo-Dravidian Vidhana Soudha dome & colonnade silhouette on the left haze
 * - Elevated Namma Metro concrete viaduct with a gently gliding 3-car metro train
 */
export function drawBengaluruSkylineLandmarks(
  paper: Paper,
  v: View,
  t: number,
  envDark: number,
): void {
  const ctx = paper.context;
  const deckY = 1096;
  const col = envDark > 0.5 ? '#35383E' : '#B7A48E';
  const deckCol = envDark > 0.5 ? '#2D3035' : '#A9967F';

  // 1. Vidhana Soudha-inspired stepped silhouette around x = 220 (visible clearly in Scene 1)
  if (v.from < 380 && v.to > 60) {
    const vx = 215;
    const vy = 1220;
    paper.piece(
      [
        { x: vx - 92, y: vy },
        { x: vx - 92, y: vy - 95 },
        { x: vx - 66, y: vy - 95 },
        { x: vx - 66, y: vy - 115 },
        { x: vx - 44, y: vy - 115 },
        { x: vx - 40, y: vy - 152 },
        { x: vx - 18, y: vy - 186 },
        { x: vx, y: vy - 208 },
        { x: vx + 18, y: vy - 186 },
        { x: vx + 40, y: vy - 152 },
        { x: vx + 44, y: vy - 115 },
        { x: vx + 66, y: vy - 115 },
        { x: vx + 66, y: vy - 95 },
        { x: vx + 92, y: vy - 95 },
        { x: vx + 92, y: vy },
      ],
      col,
      { seed: 740, tear: 0.7, shadow: 0, edge: false },
    );
  }

  // 2. Elevated Namma Metro viaduct piers & horizontal guideway + gliding 3-car metro
  ctx.save();
  ctx.fillStyle = col;
  const pierStep = 260;
  for (let px = Math.floor(v.from / pierStep) * pierStep; px <= v.to; px += pierStep) {
    ctx.fillRect(px - 8, deckY + 12, 16, 130);
    ctx.fillRect(px - 22, deckY + 8, 44, 8);
  }
  ctx.fillStyle = deckCol;
  ctx.fillRect(v.from, deckY, v.to - v.from, 13);

  // Subtle silhouetted Namma Metro 3-car train gliding smoothly along viaduct
  const span = 1400;
  const trainX = v.from + ((t * 58) % span);
  ctx.fillStyle = envDark > 0.5 ? '#484C54' : '#9B8772';
  for (let car = 0; car < 3; car++) {
    const cx = trainX + car * 72;
    ctx.beginPath();
    ctx.roundRect(cx, deckY - 17, 68, 17, car === 2 ? [2, 8, 2, 2] : 2);
    ctx.fill();
    ctx.fillStyle = envDark > 0.5 ? 'rgba(217, 173, 120, 0.55)' : 'rgba(245, 240, 232, 0.65)';
    for (let wx = cx + 8; wx < cx + 56; wx += 14) {
      ctx.fillRect(wx, deckY - 12, 8, 5);
    }
    ctx.fillStyle = envDark > 0.5 ? '#484C54' : '#9B8772';
  }
  ctx.restore();
}


/** Unboxed Acre&Key architectural wordmark floating quietly inside [60..960, 250..1470] safe corner. */
export function drawAcreKeyBrandBadge(ctx: CanvasRenderingContext2D, isDark: boolean, alpha: number): void {
  if (alpha <= 0.02) return;
  const bx = 744;
  const by = 256;
  const bw = 212;
  const bh = 52;
  ctx.save();
  ctx.globalAlpha = alpha;

  const word = 'acre&key';
  ctx.font = '400 28px "Josefin Sans", Manrope, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = isDark ? BENGALURU.softIvory : BENGALURU.deepCharcoal; // 8.20:1 / 12.16:1 7AAA
  const tracking = 2.2;
  const widths = [...word].map(ch => ctx.measureText(ch).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + tracking * (word.length - 1);
  let cx = bx + bw - totalW;
  const cy = by + bh / 2;
  for (let i = 0; i < word.length; i++) {
    ctx.fillText(word[i], cx, cy);
    cx += widths[i] + tracking;
  }
  ctx.restore();
}


/**
 * Unboxed Swiss-editorial captions set over the seamless bottom Paper Cream/Ivory wash
 * (>= 8.4:1 - 12.16:1 WCAG 7AAA, refined Copper underline accent instead of black pill boxes).
 */
export function drawLeanCaption(ctx: CanvasRenderingContext2D, t: number, isDark: boolean, lastT = 40.5, yOffset = 0): void {
  const cue = CAPTION_CUES.find(c => t >= c.from && t <= c.to);
  if (!cue) return;
  const fadeIn = clamp((t - cue.from) / 0.05);
  const fadeOut = t < lastT ? clamp((cue.to - t) / 0.08) : 1;
  const alpha = Math.min(fadeIn, fadeOut);
  const slideY = (1 - fadeIn) * 4;

  const baseCol = isDark ? BENGALURU.softIvory : BENGALURU.textPrimary; // 12.16:1 on dark, ~11.8:1 on Soft Ivory wash
  const accentCol = isDark ? BENGALURU.windowAmber : '#5A2414'; // >= 8.4:1 7AAA on Soft Ivory
  const yLines = cue.lines.length === 1 ? [1352 + yOffset] : [1318 + yOffset, 1380 + yOffset];
  const pop = 1 + (1 - clamp((t - cue.from) / 0.16)) * 0.08;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textBaseline = 'middle';

  cue.lines.forEach((spans, li) => {
    const yPos = yLines[li] + slideY;
    const widths = spans.map(sp => {
      ctx.font = sp.accent ? '800 42px Manrope, sans-serif' : '600 42px Manrope, sans-serif';
      return ctx.measureText(sp.text).width;
    });
    const totalW = widths.reduce((a, b) => a + b, 0);
    let cursorX = SAFE_CX - totalW / 2;
    ctx.textAlign = 'left';

    spans.forEach((sp, si) => {
      const w = widths[si];
      ctx.font = sp.accent ? '800 42px Manrope, sans-serif' : '600 42px Manrope, sans-serif';
      ctx.fillStyle = sp.accent ? accentCol : baseCol;
      if (sp.accent && pop > 1.005) {
        ctx.save();
        ctx.translate(cursorX + w / 2, yPos);
        ctx.scale(pop, pop);
        ctx.fillText(sp.text, -w / 2, 0);
        ctx.restore();
      } else {
        ctx.fillText(sp.text, cursorX, yPos);
      }
      if (sp.accent) {
        ctx.fillStyle = BENGALURU.copper;
        ctx.fillRect(cursorX, yPos + 24, w, 2.5);
      }
      cursorX += w;
    });
  });

  ctx.restore();
}

/**
 * Tactile torn-paper vellum sky layer, top-left hanging olive branch, terracotta cut sun,
 * and shadowed cotton clouds inspired by architectural editorial collage craft.
 */
export function drawPosterSkyAndPaper(paper: Paper, cam: Camera, t: number): void {
  // Diagonal deckle-edged paper corner overlap sweeping smoothly top-left -> top-center
  paper.piece(
    [
      { x: -30, y: -20 },
      { x: 650, y: -20 },
      { x: 340, y: 120 },
      { x: -30, y: 270 },
    ],
    '#EAE0D0',
    { seed: 801, tear: 2.4, shadow: 12 },
  );

  // Soft cotton paper valley ridge gently framing the right cloud behind the tower
  paper.piece(
    [
      { x: 520, y: 490 },
      { x: 860, y: 430 },
      { x: 1110, y: 380 },
      { x: 1110, y: 580 },
      { x: 520, y: 580 },
    ],
    'rgba(241, 233, 221, 0.55)',
    { seed: 805, tear: 2.0, shadow: 0, edge: false },
  );

  // Lush overhanging olive branch in top-left corner (y <= 215, clean above safe headline)
  paper.sheet(
    { shadow: 6, rim: { color: 'rgba(255, 250, 240, 0.38)', width: 1.5 }, anchor: { x: 0, y: 0 } },
    () => {
      paper.tube(
        [
          { x: -16, y: 8 },
          { x: 110, y: 58 },
          { x: 255, y: 88 },
          { x: 350, y: 122 },
        ],
        8.5,
        2.2,
        '#6E5F4D',
        { seed: 802, tear: 0.4 },
      );
      paper.tube(
        [
          { x: 52, y: 36 },
          { x: 75, y: 118 },
          { x: 38, y: 196 },
        ],
        6,
        2,
        '#6E5F4D',
        { seed: 803, tear: 0.4 },
      );
      const leaves: [number, number, number, number, string][] = [
        [92, 32, -0.35, 34, '#8A9153'],
        [145, 50, -0.18, 32, '#737B3E'],
        [204, 72, -0.05, 30, '#969D5E'],
        [268, 92, 0.14, 30, '#6B7238'],
        [324, 114, 0.25, 26, '#8D9557'],
        [222, 118, 0.65, 31, '#798144'],
        [156, 102, 0.55, 33, '#9BA264'],
        [105, 86, 0.45, 34, '#7E8649'],
        [68, 122, 0.85, 32, '#8F9658'],
        [44, 162, 1.05, 30, '#6A7137'],
        [16, 198, 1.25, 28, '#878E50'],
        [92, 152, 0.6, 28, '#9BA263'],
        [38, 92, 1.35, 30, '#727A3D'],
      ];
      leaves.forEach(([lx, ly, ang, len, col], li) => {
        const dx = Math.cos(ang) * len;
        const dy = Math.sin(ang) * len;
        const nx = -Math.sin(ang) * (len * 0.44);
        const ny = Math.cos(ang) * (len * 0.44);
        paper.blob(
          [
            { x: lx - dx * 0.25, y: ly - dy * 0.25 },
            { x: lx + dx * 0.38 + nx, y: ly + dy * 0.38 + ny },
            { x: lx + dx, y: ly + dy },
            { x: lx + dx * 0.38 - nx, y: ly + dy * 0.38 - ny },
          ],
          col,
          { seed: 810 + li, tear: 0.55, shadow: 0, edge: false },
        );
      });
    },
  );

  // Depth 0.04: Terracotta textured paper sun + shadowed cotton clouds
  cam.layer(paper, 0.04, () => {
    const sunC = { x: 205, y: 745 };
    paper.sheet({ shadow: 8, rim: { color: 'rgba(245, 225, 200, 0.4)', width: 2 }, anchor: sunC }, () => {
      paper.piece(circlePoly(sunC, 58, 28), '#D58A52', { seed: 825, tear: 1.5, shadow: 0, edge: false });
      paper.inside(() => {
        paper.piece(circlePoly({ x: sunC.x + 12, y: sunC.y + 12 }, 50, 20), '#C67B44', {
          seed: 826,
          tear: 1.2,
          shadow: 0,
          edge: false,
        });
      });
    });

    // Cloud drifting cleanly past sun foot
    const c1x = 85 + t * 2.5;
    paper.blob(
      [
        { x: c1x - 110, y: 818 },
        { x: c1x - 62, y: 780 },
        { x: c1x + 5, y: 770 },
        { x: c1x + 68, y: 788 },
        { x: c1x + 118, y: 818 },
      ],
      '#F8F3EC',
      { seed: 830, tear: 1.4, shadow: 9 },
    );

    // Upper-right cotton cloud floating neatly to the right
    const c2x = 885 + t * 3.0;
    paper.blob(
      [
        { x: c2x - 140, y: 492 },
        { x: c2x - 75, y: 448 },
        { x: c2x + 18, y: 424 },
        { x: c2x + 98, y: 454 },
        { x: c2x + 160, y: 492 },
      ],
      '#F8F3EC',
      { seed: 831, tear: 1.5, shadow: 9 },
    );
  });
}

/**
 * Hazy distant city skyline silhouette (with sleek needle spire) + undulating olive-sage park canopy
 * tailored for the 3/4 architectural diorama look.
 */
export function drawPosterSkylineAndFoliage(paper: Paper, cam: Camera, t: number): void {
  paper.layer(
    0.85,
    () => {
      cam.layer(paper, 0.16, () => {
        const ctx = paper.context;
        ctx.save();
        ctx.fillStyle = '#BFB7AC';
        const towers: [number, number, number, number][] = [
          [35, 1140, 38, 125],
          [78, 1140, 44, 155],
          [128, 1140, 34, 108],
          [175, 1140, 42, 138],
          [265, 1140, 36, 118],
          [310, 1140, 48, 145],
        ];
        for (const [tx, by, tw, th] of towers) {
          ctx.fillRect(tx, by - th, tw, th);
        }
        // Sleek needle observation spire silhouette on left horizon
        ctx.fillRect(216, 1140 - 195, 12, 195);
        ctx.fillRect(204, 1140 - 165, 36, 12);
        ctx.fillRect(220.5, 1140 - 236, 3, 44);
        ctx.restore();
      });
    },
    'source-over',
    'blur(1.4px)',
  );

  // Lush multi-cluster park trees + dark wood trunks flanking courtyard (depth 0.42)
  cam.layer(paper, 0.42, () => {
    const sway = Math.sin(t * 1.4) * 2.5;
    // Soft background olive hills
    const mounds: [number, number, number, number, string][] = [
      [105, 1255, 125, 155, '#8A915B'],
      [235, 1258, 95, 130, '#727943'],
      [355, 1252, 85, 110, '#969C67'],
    ];
    mounds.forEach(([mx, my, rx, ry, col], i) => {
      paper.blob(
        [
          { x: mx - rx, y: my },
          { x: mx - rx * 0.72 + sway * 0.4, y: my - ry * 0.72 },
          { x: mx + sway * 0.7, y: my - ry },
          { x: mx + rx * 0.72 + sway * 0.4, y: my - ry * 0.68 },
          { x: mx + rx, y: my },
        ],
        col,
        { seed: 840 + i, tear: 1.6, shadow: 10 },
      );
    });

    // Right foreground sculptural park tree with bark trunk & multi-puffed canopy
    paper.tube(
      [
        { x: 1005, y: 1260 },
        { x: 1002, y: 1120 },
        { x: 965, y: 1045 },
      ],
      22,
      10,
      '#4F3B2C',
      { seed: 845, tear: 0.7 },
    );
    paper.tube(
      [
        { x: 1002, y: 1130 },
        { x: 1038, y: 1065 },
      ],
      14,
      8,
      '#4F3B2C',
      { seed: 846, tear: 0.6 },
    );
    const canopyPuffs: [number, number, number, number, string][] = [
      [995, 1085, 95, 80, '#616834'],
      [945, 1045, 72, 60, '#767E43'],
      [1045, 1055, 78, 65, '#6C743B'],
      [992, 995, 78, 66, '#878E53'],
      [945, 1005, 58, 48, '#9BA266'],
      [1030, 1015, 62, 52, '#929A5D'],
      // Left mid-courtyard scalloped canopy tree behind hero
      [345, 1175, 58, 52, '#6B723B'],
      [310, 1142, 46, 42, '#8D9459'],
      [372, 1142, 48, 44, '#7E864A'],
      [340, 1105, 50, 44, '#9BA265'],
    ];
    canopyPuffs.forEach(([cx, cy, rx, ry, col], ci) => {
      paper.blob(
        [
          { x: cx - rx, y: cy + ry * 0.25 },
          { x: cx - rx * 0.65 + sway * 0.35, y: cy - ry * 0.75 },
          { x: cx + sway * 0.55, y: cy - ry },
          { x: cx + rx * 0.65 + sway * 0.35, y: cy - ry * 0.7 },
          { x: cx + rx, y: cy + ry * 0.25 },
        ],
        col,
        { seed: 850 + ci, tear: 1.3, shadow: 8 },
      );
    });
  });
}

/** Sunlit sandstone avenue curb & warm stone forecourt floor tailored for long cast floor shadows. */
export function drawPosterSandstoneStreet(paper: Paper, v: View, curbY: number): void {
  const ctx = paper.context;
  const x0 = v.from - 60;
  const x1 = v.to + 60;
  // Curb stone edge receding cleanly slightly up-right matching 2-point horizon
  const curbL = { x: x0, y: curbY + 14 };
  const curbR = { x: x1, y: curbY - 12 };
  paper.piece(
    [
      curbL,
      curbR,
      { x: curbR.x, y: v.bottom + 260 },
      { x: curbL.x, y: v.bottom + 260 },
    ],
    '#E1CFBA',
    { seed: 860, tear: 0.9, shadow: 0, edge: false },
  );
  // Travertine curb step band + shadow crease
  paper.piece(
    [
      { x: curbL.x, y: curbL.y - 12 },
      { x: curbR.x, y: curbR.y - 12 },
      { x: curbR.x, y: curbR.y + 4 },
      { x: curbL.x, y: curbL.y + 4 },
    ],
    '#D5C6B3',
    { seed: 861, tear: 0.8, shadow: 5, edge: false },
  );
  // Subtle warm paper gradient across lower avenue bottom
  ctx.save();
  const g = ctx.createLinearGradient(0, curbY + 40, 0, v.bottom + 140);
  g.addColorStop(0, 'rgba(232, 217, 198, 0)');
  g.addColorStop(0.55, 'rgba(229, 212, 191, 0.5)');
  g.addColorStop(1, 'rgba(222, 202, 178, 0.9)');
  ctx.fillStyle = g;
  ctx.fillRect(x0, curbY + 40, x1 - x0, v.bottom + 140 - (curbY + 40));
  ctx.restore();
}

/**
 * Editorial serif `acre&key` wordmark (with terracotta `&`) + stacked 3-line display hook
 * (`₹1.5 Cr` in terracotta, `won't buy / this flat.` in deep charcoal) with tapered brush stroke,
 * all placed cleanly inside the 900x1220 [60..960, 250..1470] safe area.
 */
export function drawPosterWordmarkAndHook(paper: Paper, ctx: CanvasRenderingContext2D, t: number): void {
  // 1. Serif acre&key wordmark top-right inside safe box (x <= 952, y >= 256)
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = '700 34px "Playfair Display", Georgia, serif';
  const parts: [string, string][] = [
    ['acre', BENGALURU.deepCharcoal],
    ['&', BENGALURU.darkTerracotta],
    ['key', BENGALURU.deepCharcoal],
  ];
  const widths = parts.map(([s]) => ctx.measureText(s).width);
  const totalW = widths.reduce((a, b) => a + b, 0);
  let wx = 952 - totalW;
  const wy = 270;
  parts.forEach(([str, col], idx) => {
    ctx.fillStyle = col;
    ctx.fillText(str, wx, wy);
    wx += widths[idx];
  });
  ctx.restore();

  // 2. Stacked editorial hook typography top-left (Playfair Display 700 with crisp bold ₹ serif fallback)
  const lx = 72;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = BENGALURU.darkTerracotta;
  ctx.font = '700 94px Georgia, serif';
  const symW = ctx.measureText('₹').width;
  ctx.fillText('₹', lx, 332);
  ctx.font = '700 100px "Playfair Display", Georgia, serif';
  ctx.fillText('1.5 Cr', lx + symW + 3, 330);

  ctx.fillStyle = BENGALURU.deepCharcoal;
  ctx.font = '700 72px "Playfair Display", Georgia, serif';
  ctx.fillText('won’t buy', lx, 412);
  ctx.fillText('this flat.', lx, 480);
  ctx.restore();

  // 3. Animated tapered terracotta brush underline swipe below "this flat."
  const u = clamp(t / 0.45, 0.25, 1);
  const endX = lx + 325 * u;
  paper.ribbon(
    [
      { x: lx + 2, y: 530 },
      { x: lx + 150 * u, y: 523 },
      { x: endX, y: 516 },
    ],
    p => (1 - Math.abs(p - 0.35) * 1.1) * 7.5 + 1.5,
    BENGALURU.darkTerracotta,
    { seed: 890, tear: 0.4, shadow: 0, edge: false },
  );
}
