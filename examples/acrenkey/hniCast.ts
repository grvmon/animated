import type { View } from '../../src';
import { type Paper, type V, clamp } from '../../src';

export const HNI = {
  warmSand: '#D8C5AA',
  softIvory: '#F5F0E8',
  mutedStone: '#B8A58F',
  deepCharcoal: '#2B2D31',
  copper: '#B56A4A',
  darkTerracotta: '#9E3F23',
  mutedOlive: '#777B5B',
  sage: '#A3A58A',
  warmTaupe: '#897969',
  dustyBeige: '#C9B79F',
  windowAmber: '#D9AD78',
  paperCream: '#E9DFCE',
  textSecondary: '#665D53',

  // Semantic aliases used by shared helpers
  bgTop: '#2B2D31',
  bgMid: '#2B2D31',
  bgBot: '#24262A',
  vellum: '#F5F0E8',
  vellumSoft: '#E9DFCE',
  vellumSheer: 'rgba(245, 240, 232, 0.16)',
  gold: '#B56A4A',
  brass: '#B56A4A',
  brassDark: '#9E3F23',
  slate: '#B8A58F',
  slateLight: '#C9B79F',
  slateDark: '#2B2D31',
  oxblood: '#9E3F23',
  oxbloodDark: '#7D301A',
  ink: '#2B2D31',
  amber: '#D9AD78',
  amberGlass: 'rgba(217, 173, 120, 0.88)',
};

/** Draws a two-tier architectural drafting grid + left-margin elevation scale ruler. */
export function drawArchitecturalGrid(ctx: CanvasRenderingContext2D, view: View, groundY: number): void {
  ctx.save();
  // Minor 30px grid
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.04)';
  ctx.lineWidth = 1;
  for (let gx = Math.floor(view.from / 30) * 30; gx <= view.to; gx += 30) {
    ctx.beginPath(); ctx.moveTo(gx, view.top); ctx.lineTo(gx, view.bottom); ctx.stroke();
  }
  for (let gy = Math.floor(view.top / 30) * 30; gy <= view.bottom; gy += 30) {
    ctx.beginPath(); ctx.moveTo(view.from, gy); ctx.lineTo(view.to, gy); ctx.stroke();
  }

  // Major 120px grid
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.1)';
  ctx.lineWidth = 1.2;
  for (let gx = Math.floor(view.from / 120) * 120; gx <= view.to; gx += 120) {
    ctx.beginPath(); ctx.moveTo(gx, view.top); ctx.lineTo(gx, view.bottom); ctx.stroke();
  }
  for (let gy = Math.floor(view.top / 120) * 120; gy <= view.bottom; gy += 120) {
    ctx.beginPath(); ctx.moveTo(view.from, gy); ctx.lineTo(view.to, gy); ctx.stroke();
  }

  // Elevation baseline rule
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.38)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(view.from, groundY); ctx.lineTo(view.to, groundY); ctx.stroke();

  // Elevation scale ticks on left side of current view
  const rx = view.from + 44;
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.25)';
  ctx.fillStyle = 'rgba(212, 175, 106, 0.45)';
  ctx.font = '500 13px Montserrat, sans-serif';
  ctx.textAlign = 'left';
  for (let m = 0; m <= 24; m += 3) {
    const ty = groundY - m * 36;
    if (ty < view.top + 120 || ty > view.bottom - 120) continue;
    ctx.beginPath(); ctx.moveTo(rx, ty); ctx.lineTo(rx + (m % 6 === 0 ? 14 : 7), ty); ctx.stroke();
    if (m % 6 === 0 && m > 0) ctx.fillText(`+${m}m`, rx + 18, ty + 4);
  }
  ctx.restore();
}

/** Tiny 1:100 architectural scale figure standing calmly beside elevations for scale. */
export function drawScaleFigure(ctx: CanvasRenderingContext2D, foot: V, scale = 1): void {
  ctx.save();
  ctx.fillStyle = 'rgba(242, 236, 225, 0.65)';
  const h = 48 * scale;
  // Head
  ctx.beginPath(); ctx.arc(foot.x, foot.y - h + 5 * scale, 4.2 * scale, 0, Math.PI * 2); ctx.fill();
  // Tailored silhouette torso + legs
  ctx.beginPath();
  ctx.moveTo(foot.x - 5 * scale, foot.y - h + 11 * scale);
  ctx.lineTo(foot.x + 5 * scale, foot.y - h + 11 * scale);
  ctx.lineTo(foot.x + 4 * scale, foot.y - 16 * scale);
  ctx.lineTo(foot.x + 3.5 * scale, foot.y);
  ctx.lineTo(foot.x + 0.8 * scale, foot.y);
  ctx.lineTo(foot.x, foot.y - 18 * scale);
  ctx.lineTo(foot.x - 0.8 * scale, foot.y);
  ctx.lineTo(foot.x - 3.5 * scale, foot.y);
  ctx.lineTo(foot.x - 4 * scale, foot.y - 16 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Modernist HNI luxury tower elevation with podium, cantilevered slabs, translucent vellum
 * curtain wall, optional ghost dashed upper extension, and subterranean parking slab.
 */
export function drawLuxuryTower(
  paper: Paper,
  base: V,
  width: number,
  height: number,
  o: {
    ghostHeight?: number;
    xray?: number;
    parkingDepth?: number;
    seed: number;
  },
): void {
  const ctx = paper.context;
  const hw = width / 2;
  const x0 = base.x - hw;
  const x1 = base.x + hw;
  const y0 = base.y - height;
  const y1 = base.y;

  // 1. Optional subterranean basement parking slab
  if ((o.parkingDepth ?? 0) > 2) {
    const pd = o.parkingDepth!;
    paper.piece(
      [
        { x: x0 - 24, y: y1 },
        { x: x1 + 24, y: y1 },
        { x: x1 + 24, y: y1 + pd },
        { x: x0 - 24, y: y1 + pd },
      ],
      HNI.slateDark,
      { seed: o.seed + 1, tear: 0.7, shadow: 6 },
    );
    ctx.save();
    ctx.strokeStyle = 'rgba(212, 175, 106, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(x0 - 20, y1 + 4, width + 40, pd - 8);
    // Minimalist car elevation silhouette in basement
    if (pd > 42) {
      const cy = y1 + pd - 12;
      ctx.fillStyle = 'rgba(242, 236, 225, 0.35)';
      for (const cx of [base.x - 52, base.x + 36]) {
        ctx.beginPath();
        ctx.moveTo(cx - 24, cy);
        ctx.lineTo(cx - 20, cy - 12);
        ctx.lineTo(cx - 8, cy - 18);
        ctx.lineTo(cx + 12, cy - 18);
        ctx.lineTo(cx + 24, cy - 9);
        ctx.lineTo(cx + 26, cy);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // 2. Main modernist tower core
  paper.piece(
    [
      { x: x0, y: y1 },
      { x: x0, y: y0 },
      { x: x1, y: y0 },
      { x: x1, y: y1 },
    ],
    HNI.slate,
    { seed: o.seed, tear: 0.9, shadow: 12 },
  );

  // Podium base
  paper.piece(
    [
      { x: x0 - 18, y: y1 },
      { x: x0 - 18, y: y1 - 54 },
      { x: x1 + 18, y: y1 - 54 },
      { x: x1 + 18, y: y1 },
    ],
    HNI.slateLight,
    { seed: o.seed + 2, tear: 0.8, shadow: 6 },
  );

  // Translucent vellum curtain-wall overlay + X-ray structural slabs
  paper.layer(0.24 + (o.xray ?? 0) * 0.45, () => {
    const gc = paper.context;
    gc.strokeStyle = HNI.gold;
    gc.lineWidth = 1.2;
    const floors = Math.floor((height - 60) / 52);
    for (let f = 1; f <= floors; f++) {
      const fy = y1 - 54 - f * 52;
      if (fy < y0 + 18) break;
      gc.beginPath(); gc.moveTo(x0 - 6, fy); gc.lineTo(x1 + 6, fy); gc.stroke();
      // Warm interior recessed glazing strips
      for (const bx of [x0 + 22, base.x - 24, x1 - 70]) {
        gc.fillStyle = (f + Math.round(bx)) % 3 === 0 ? 'rgba(245, 190, 102, 0.55)' : 'rgba(242, 236, 225, 0.16)';
        gc.fillRect(bx, fy + 10, 48, 30);
      }
    }
  });

  // Cantilevered roof fascia
  paper.piece(
    [
      { x: x0 - 14, y: y0 },
      { x: x0 - 14, y: y0 - 10 },
      { x: x1 + 14, y: y0 - 10 },
      { x: x1 + 14, y: y0 },
    ],
    HNI.gold,
    { seed: o.seed + 3, tear: 0.6, shadow: 4, edge: false },
  );

  // 3. Optional dashed blueprint ghost extension above roof (before tower expands)
  if ((o.ghostHeight ?? 0) > 6) {
    ctx.save();
    ctx.strokeStyle = 'rgba(212, 175, 106, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([7, 5]);
    ctx.strokeRect(x0, y0 - o.ghostHeight!, width, o.ghostHeight!);
    ctx.restore();
  }
}

/** Precision drafting plaque with vellum body, hairline border, and editorial typography. */
export function drawVellumPlaque(
  paper: Paper,
  center: V,
  w: number,
  h: number,
  o: {
    bg?: string;
    border?: string;
    fg?: string;
    subColor?: string;
    title: string;
    sub?: string;
    titleSize?: number;
    seed: number;
    alpha?: number;
  },
): void {
  const a = o.alpha ?? 1;
  if (a <= 0.02) return;
  const hw = w / 2;
  const hh = h / 2;
  const poly: V[] = [
    { x: center.x - hw, y: center.y - hh },
    { x: center.x + hw, y: center.y - hh },
    { x: center.x + hw, y: center.y + hh },
    { x: center.x - hw, y: center.y + hh },
  ];
  paper.layer(a, () => {
    paper.piece(poly, o.bg ?? HNI.vellum, { seed: o.seed, tear: 0.85, shadow: 10, edge: false });
    const ctx = paper.context;
    ctx.save();
    ctx.strokeStyle = o.border ?? HNI.gold;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(center.x - hw + 4, center.y - hh + 4, w - 8, h - 8);

    ctx.fillStyle = o.fg ?? HNI.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const ts = o.titleSize ?? (o.sub ? 26 : 22);
    ctx.font = `800 ${ts}px Montserrat, sans-serif`;
    ctx.fillText(o.title, center.x, o.sub ? center.y - 12 : center.y);
    if (o.sub) {
      ctx.fillStyle = o.subColor ?? 'rgba(21, 28, 34, 0.72)';
      ctx.font = 'italic 500 16px Baskerville, Georgia, serif';
      ctx.fillText(o.sub, center.x, center.y + 16);
    }
    ctx.restore();
  });
}

/** Precision architectural leader line from building feature to cost plaque. */
export function drawLeaderCallout(ctx: CanvasRenderingContext2D, from: V, elbow: V, to: V, alpha: number, color = HNI.gold): void {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(elbow.x, elbow.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(from.x, from.y, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Sleek brushed-copper architectural key (Acre&Key Copper #B56A4A + Dark Terracotta #9E3F23). */
export function drawBrassKey(paper: Paper, at: V, scale: number, k: number, angle = 0): void {
  const r = 18 * scale;
  const len = 54 * scale;
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const p = (lx: number, ly: number): V => ({ x: at.x + lx * ca - ly * sa, y: at.y + lx * sa + ly * ca });
  paper.sheet({ shadow: 8, rim: { color: 'rgba(245, 240, 232, 0.8)', width: 2.2 * k }, anchor: at }, () => {
    const bow: V[] = [];
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      bow.push(p(Math.cos(a) * r, Math.sin(a) * r));
    }
    paper.piece(bow, HNI.copper, { seed: 91, tear: 0.6 });
    paper.piece([p(r * 0.65, -3.5 * scale), p(len, -3.5 * scale), p(len, 3.5 * scale), p(r * 0.65, 3.5 * scale)], HNI.copper, { seed: 92, tear: 0.5 });
    paper.piece([p(len - 15 * scale, 3.5 * scale), p(len - 9 * scale, 3.5 * scale), p(len - 9 * scale, 16 * scale), p(len - 15 * scale, 16 * scale)], HNI.darkTerracotta, { seed: 93, tear: 0.4 });
    paper.piece([p(len - 5 * scale, 3.5 * scale), p(len + 1 * scale, 3.5 * scale), p(len + 1 * scale, 19 * scale), p(len - 5 * scale, 19 * scale)], HNI.darkTerracotta, { seed: 94, tear: 0.4 });
    paper.inside(() => {
      const hole: V[] = [];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        hole.push(p(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42));
      }
      paper.piece(hole, HNI.softIvory, { seed: 95, tear: 0.3, edge: false, shadow: 0 });
    });
  });
}

/** Three distinct Bengaluru micro-market architectural silhouettes along the corridor. */
export function drawBengaluruNode(
  paper: Paper,
  base: V,
  kind: 'whitefield' | 'sarjapur' | 'north',
  u: number,
  seed: number,
): void {
  if (u <= 0.02) return;
  const ctx = paper.context;
  const h = (kind === 'whitefield' ? 210 : kind === 'sarjapur' ? 125 : 230) * u;
  if (kind === 'whitefield') {
    // High-rise glass tech-corridor tower
    drawLuxuryTower(paper, base, 150, h, { xray: 0.7, seed });
  } else if (kind === 'sarjapur') {
    // Wide cantilevered courtyard villa + pergola
    paper.piece(
      [{ x: base.x - 105, y: base.y }, { x: base.x - 105, y: base.y - h }, { x: base.x + 105, y: base.y - h }, { x: base.x + 105, y: base.y }],
      HNI.slateLight,
      { seed, tear: 0.9, shadow: 8 },
    );
    paper.piece(
      [{ x: base.x - 122, y: base.y - h }, { x: base.x - 122, y: base.y - h - 10 }, { x: base.x + 122, y: base.y - h - 10 }, { x: base.x + 122, y: base.y - h }],
      HNI.gold,
      { seed: seed + 1, tear: 0.6, shadow: 4, edge: false },
    );
    ctx.save();
    ctx.fillStyle = HNI.amberGlass;
    ctx.fillRect(base.x - 75, base.y - h + 22, 62, h - 32);
    ctx.fillRect(base.x + 12, base.y - h + 22, 62, h - 32);
    ctx.restore();
  } else {
    // North Bengaluru twin skyline towers + sweeping airport/metro transit arc
    drawLuxuryTower(paper, { x: base.x - 42, y: base.y }, 76, h, { xray: 0.6, seed });
    drawLuxuryTower(paper, { x: base.x + 42, y: base.y }, 76, h * 0.78, { xray: 0.6, seed: seed + 10 });
    ctx.save();
    ctx.strokeStyle = HNI.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(base.x, base.y - 30, 125 * u, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Bespoke modernist Bengaluru glass-and-warm-timber residence for the acre&key outro.
 * Interior glass bays illuminate cleanly with warm amber light (no fuzzy game aura).
 */
export function drawVillaResidence(paper: Paper, base: V, lit: number, seed: number): void {
  const ctx = paper.context;
  const w = 360;
  const h1 = 105;
  const h2 = 85;
  const x0 = base.x - w / 2;
  const x1 = base.x + w / 2;

  // Ground-floor pavilion
  paper.piece(
    [{ x: x0, y: base.y + 8 }, { x: x0, y: base.y - h1 }, { x: x1, y: base.y - h1 }, { x: x1, y: base.y + 8 }],
    HNI.slateLight,
    { seed, tear: 0.9, shadow: 12 },
  );

  // Cantilevered upper wing
  paper.piece(
    [{ x: x0 - 24, y: base.y - h1 }, { x: x0 - 24, y: base.y - h1 - h2 }, { x: x1 - 45, y: base.y - h1 - h2 }, { x: x1 - 45, y: base.y - h1 }],
    HNI.vellum,
    { seed: seed + 1, tear: 0.9, shadow: 10 },
  );

  // Warm timber / champagne roof fascia slabs
  paper.piece(
    [{ x: x0 - 38, y: base.y - h1 - h2 }, { x: x0 - 38, y: base.y - h1 - h2 - 11 }, { x: x1 - 28, y: base.y - h1 - h2 - 11 }, { x: x1 - 28, y: base.y - h1 - h2 }],
    HNI.gold,
    { seed: seed + 2, tear: 0.6, shadow: 4, edge: false },
  );
  paper.piece(
    [{ x: x0 - 10, y: base.y - h1 }, { x: x0 - 10, y: base.y - h1 - 9 }, { x: x1 + 22, y: base.y - h1 - 9 }, { x: x1 + 22, y: base.y - h1 }],
    HNI.gold,
    { seed: seed + 3, tear: 0.6, shadow: 4, edge: false },
  );

  // Architectural glass bays that illuminate warmly on unlock
  const glassColor = lit > 0.1 ? `rgba(245, 190, 102, ${0.25 + clamp(lit) * 0.7})` : 'rgba(130, 170, 195, 0.22)';
  ctx.save();
  ctx.fillStyle = glassColor;
  // Upper panoramic glazing
  ctx.fillRect(x0 + 4, base.y - h1 - h2 + 16, 170, h2 - 26);
  ctx.fillRect(x0 + 190, base.y - h1 - h2 + 16, 105, h2 - 26);
  // Lower courtyard glazing + timber entry door
  ctx.fillRect(x0 + 22, base.y - h1 + 18, 120, h1 - 24);
  ctx.fillRect(base.x + 28, base.y - h1 + 18, 120, h1 - 24);
  ctx.fillStyle = lit > 0.2 ? HNI.brass : HNI.slateDark;
  ctx.fillRect(base.x - 22, base.y - h1 + 14, 36, h1 - 14);
  ctx.restore();
}
