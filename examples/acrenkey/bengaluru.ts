import { type Paper, type V, clamp, lerpV } from '../../src';

/** Official Acre&Key Video Colour Palette */
export const BENGALURU = {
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
  textPrimary: '#2B2D31',
  textSecondary: '#665D53',
  textHighlight: '#9E3F23',
  textOnDark: '#F5F0E8',
};

/** Draws a charcoal avenue streetlamp with soft matte Window Amber illumination. */
export function drawAvenueLamp(paper: Paper, base: V, height: number, seed: number): void {
  const ctx = paper.context;
  const topY = base.y - height;
  paper.line([{ x: base.x, y: base.y }, { x: base.x, y: topY }], BENGALURU.deepCharcoal, 8);
  paper.line([{ x: base.x, y: topY + 12 }, { x: base.x + 40, y: topY }], BENGALURU.deepCharcoal, 5);
  paper.piece(
    [
      { x: base.x + 27, y: topY + 2 },
      { x: base.x + 53, y: topY + 2 },
      { x: base.x + 48, y: topY + 24 },
      { x: base.x + 32, y: topY + 24 },
    ],
    BENGALURU.windowAmber,
    { seed, tear: 0.5, shadow: 0, edge: false },
  );
  // Subtle matte warm glow (zero bright yellow)
  paper.layer(0.24, () => {
    const lx = base.x + 40;
    const ly = topY + 14;
    const r = height * 0.72;
    const g = ctx.createRadialGradient(lx, ly, 6, lx, ly + 40, r);
    g.addColorStop(0, 'rgba(217, 173, 120, 0.75)');
    g.addColorStop(0.55, 'rgba(217, 173, 120, 0.2)');
    g.addColorStop(1, 'rgba(217, 173, 120, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(lx - r, ly - r + 40, r * 2, r * 2);
  });
}

/**
 * Architectural Bengaluru residence elevation: Soft Ivory masonry, Warm Taupe reveals,
 * dark charcoal smoked-glass curtain bays, Copper fluted louvers, balcony planters,
 * rooftop pergola cornice, and warm podium entrance glow.
 */
export function drawRealApartment(
  paper: Paper,
  base: V,
  width: number,
  height: number,
  o: {
    gateClosed?: number;
    financialMode?: boolean;
    ghostRoof?: number;
    fasciaPrice?: { price: string; label?: string };
    seed: number;
  },
): void {
  const ctx = paper.context;
  const hw = width / 2;
  const x0 = base.x - hw;
  const x1 = base.x + hw;
  const y0 = base.y - height;
  const gate = clamp(o.gateClosed ?? 0);

  const facade = o.financialMode ? BENGALURU.mutedStone : BENGALURU.softIvory;
  const shadowSide = o.financialMode ? BENGALURU.warmTaupe : BENGALURU.paperCream;
  const glassBay = BENGALURU.deepCharcoal;
  const slabCol = o.financialMode ? BENGALURU.deepCharcoal : BENGALURU.warmTaupe;
  const scale = clamp(width / 280, 0.7, 1);

  const sheetRim = {
    color: o.financialMode ? 'rgba(245, 240, 232, 0.42)' : 'rgba(255, 248, 235, 0.65)',
    width: 3.4,
  };
  const sheetShade = { color: 'rgba(43, 45, 49, 0.24)', width: 14 };

  const lobbyW = Math.round(132 * scale);
  const lx0 = base.x - lobbyW / 2;
  const rx1 = base.x + lobbyW / 2;
  const doorTop = base.y - 96;
  const floorStep = 54;
  const floors = Math.floor((height - 116) / floorStep);

  // Unified heavyweight cut-paper architectural diorama sheet
  paper.sheet({ shadow: 16, rim: sheetRim, shade: sheetShade, anchor: base }, () => {
    // 1. Granite Sadarahalli podium plinth + main architectural tower massing
    paper.piece(
      [
        { x: x0 - 14, y: base.y + 6 },
        { x: x0 - 12, y: base.y - 8 },
        { x: x1 + 12, y: base.y - 8 },
        { x: x1 + 14, y: base.y + 6 },
      ],
      BENGALURU.warmTaupe,
      { seed: o.seed + 8, tear: 0.9, shadow: 0, edge: false },
    );
    paper.piece(
      [
        { x: x0, y: base.y + 4 },
        { x: x0, y: y0 },
        { x: x1, y: y0 },
        { x: x1, y: base.y + 4 },
      ],
      facade,
      { seed: o.seed, tear: 1.1, shadow: 0, edge: false },
    );

    if (o.fasciaPrice) {
      const crownH = o.fasciaPrice.label ? 48 : 38;
      const crownY0 = y0 - crownH;
      const crownBg = o.financialMode ? BENGALURU.softIvory : BENGALURU.deepCharcoal;
      const pergW = width * 0.76;
      // Rooftop sky-terrace pergola & garden hedge crowning above the parapet fascia
      paper.piece(
        [
          { x: base.x - pergW / 2, y: crownY0 },
          { x: base.x - pergW / 2 + 6, y: crownY0 - 16 },
          { x: base.x + pergW / 2 - 6, y: crownY0 - 16 },
          { x: base.x + pergW / 2, y: crownY0 },
        ],
        BENGALURU.warmTaupe,
        { seed: o.seed + 5, tear: 0.9, shadow: 0, edge: false },
      );
      if (!o.financialMode) {
        paper.piece(
          [
            { x: x0 + 18 * scale, y: crownY0 },
            { x: x0 + 26 * scale, y: crownY0 - 11 },
            { x: x0 + 96 * scale, y: crownY0 - 10 },
            { x: x0 + 104 * scale, y: crownY0 },
          ],
          BENGALURU.mutedOlive,
          { seed: o.seed + 6, tear: 1.1, shadow: 0, edge: false },
        );
      }
      paper.piece(
        [
          { x: x0 - 10, y: y0 },
          { x: x0 - 10, y: crownY0 },
          { x: x1 + 10, y: crownY0 },
          { x: x1 + 10, y: y0 },
        ],
        crownBg,
        { seed: o.seed + 2, tear: 1.0, shadow: 0, edge: false },
      );
    } else {
      const pergW = width * 0.74;
      paper.piece(
        [
          { x: base.x - pergW / 2, y: y0 - 14 },
          { x: base.x - pergW / 2 + 4, y: y0 - 28 },
          { x: base.x + pergW / 2 - 4, y: y0 - 28 },
          { x: base.x + pergW / 2, y: y0 - 14 },
        ],
        BENGALURU.warmTaupe,
        { seed: o.seed + 5, tear: 1.0, shadow: 0, edge: false },
      );
      paper.piece(
        [
          { x: x0 + 18 * scale, y: y0 - 14 },
          { x: x0 + 24 * scale, y: y0 - 23 },
          { x: x0 + 96 * scale, y: y0 - 21 },
          { x: x0 + 102 * scale, y: y0 - 14 },
        ],
        BENGALURU.mutedOlive,
        { seed: o.seed + 6, tear: 1.2, shadow: 0, edge: false },
      );
      paper.piece(
        [
          { x: x0 - 14, y: y0 },
          { x: x0 - 14, y: y0 - 14 },
          { x: x1 + 14, y: y0 - 14 },
          { x: x1 + 14, y: y0 },
        ],
        BENGALURU.deepCharcoal,
        { seed: o.seed + 2, tear: 1.0, shadow: 0, edge: false },
      );
    }

    // Cantilevered bronze podium canopy & balcony chajja slabs protrude into silhouette
    paper.piece(
      [
        { x: lx0 - 28 * scale, y: doorTop },
        { x: lx0 - 28 * scale, y: doorTop - 11 },
        { x: rx1 + 28 * scale, y: doorTop - 11 },
        { x: rx1 + 28 * scale, y: doorTop },
      ],
      BENGALURU.copper,
      { seed: o.seed + 4, tear: 0.9, shadow: 0, edge: false },
    );

    for (let f = 0; f < floors; f++) {
      const fy = base.y - 120 - f * floorStep;
      if (fy < y0 + 22) break;
      const rBayX0 = base.x - 16 * scale;
      paper.piece(
        [
          { x: rBayX0 - 8 * scale, y: fy + 6 },
          { x: x1 - 24 * scale, y: fy + 6 },
          { x: x1 - 24 * scale, y: fy - 3 },
          { x: rBayX0 - 8 * scale, y: fy - 3 },
        ],
        slabCol,
        { seed: o.seed + 22 + f * 4, tear: 0.85, shadow: 0, edge: false },
      );
    }

    // 2. Interior architectural detailing clipped inside the cut silhouette
    paper.inside(() => {
      const ictx = paper.context;
      // Side elevation return shadow
      paper.piece(
        [
          { x: x1 - 32 * scale, y: base.y + 4 },
          { x: x1 - 32 * scale, y: y0 },
          { x: x1 + 6, y: y0 },
          { x: x1 + 6, y: base.y + 4 },
        ],
        shadowSide,
        { seed: o.seed + 1, tear: 0.8, shadow: 0, edge: false },
      );

      // Smoked-glass double atrium entrance with warm interior core
      paper.piece(
        [
          { x: lx0 - 10, y: base.y },
          { x: lx0 - 10, y: doorTop - 6 },
          { x: rx1 + 10, y: doorTop - 6 },
          { x: rx1 + 10, y: base.y },
        ],
        BENGALURU.deepCharcoal,
        { seed: o.seed + 3, tear: 0.6, shadow: 0, edge: false },
      );
      paper.piece(
        [
          { x: lx0, y: base.y },
          { x: lx0, y: doorTop },
          { x: rx1, y: doorTop },
          { x: rx1, y: base.y },
        ],
        BENGALURU.windowAmber,
        { seed: o.seed + 7, tear: 0.5, shadow: 0, edge: false },
      );
      ictx.save();
      ictx.fillStyle = 'rgba(43, 45, 49, 0.45)';
      ictx.fillRect(base.x - 1.5, doorTop, 3, 96);
      ictx.fillRect(lx0 + 20 * scale, doorTop, 2, 96);
      ictx.fillRect(rx1 - 20 * scale, doorTop, 2, 96);
      ictx.restore();

      // Floor window bays, monsoon chajja hoods, glass handrails & copper louver slats
      for (let f = 0; f < floors; f++) {
        const fy = base.y - 120 - f * floorStep;
        if (fy < y0 + 22) break;
        const winH = 34;
        const lBayX0 = x0 + 24 * scale;
        const lBayW = 68 * scale;
        const rBayX0 = base.x - 16 * scale;
        const rBayW = width - (rBayX0 - x0) - 42 * scale;

        const litL = (f * 3 + 1) % 4 !== 0;
        paper.piece(
          [
            { x: lBayX0, y: fy },
            { x: lBayX0 + lBayW, y: fy },
            { x: lBayX0 + lBayW, y: fy - winH },
            { x: lBayX0, y: fy - winH },
          ],
          glassBay,
          { seed: o.seed + 20 + f * 4, tear: 0.55, shadow: 0, edge: false },
        );
        if (litL) {
          ictx.save();
          ictx.fillStyle = BENGALURU.windowAmber;
          ictx.globalAlpha = 0.85;
          ictx.fillRect(lBayX0 + 4, fy - winH + 3, lBayW - 8, winH - 6);
          ictx.restore();
        }
        ictx.save();
        ictx.fillStyle = BENGALURU.copper;
        for (let sx = lBayX0 + 8; sx < lBayX0 + lBayW - 6; sx += 11) {
          ictx.fillRect(sx, fy - winH + 2, 3, winH - 4);
        }
        // Deep overhanging Bengaluru monsoon chajja eyebrow above left bay
        ictx.fillStyle = slabCol;
        ictx.fillRect(lBayX0 - 4, fy - winH - 4, lBayW + 8, 4);
        ictx.restore();

        paper.piece(
          [
            { x: rBayX0, y: fy },
            { x: rBayX0 + rBayW, y: fy },
            { x: rBayX0 + rBayW, y: fy - winH },
            { x: rBayX0, y: fy - winH },
          ],
          glassBay,
          { seed: o.seed + 21 + f * 4, tear: 0.55, shadow: 0, edge: false },
        );
        if (f % 2 === 0) {
          ictx.save();
          ictx.fillStyle = BENGALURU.windowAmber;
          ictx.globalAlpha = 0.88;
          ictx.fillRect(rBayX0 + 5, fy - winH + 4, rBayW - 10, winH - 8);
          ictx.fillStyle = 'rgba(43, 45, 49, 0.55)';
          ictx.fillRect(rBayX0 + rBayW * 0.48, fy - winH, 3, winH);
          ictx.restore();
        }
        // Subtle copper balcony handrail
        ictx.save();
        ictx.fillStyle = 'rgba(181, 106, 74, 0.65)';
        ictx.fillRect(rBayX0 - 4 * scale, fy - 11, rBayW + 8 * scale, 2);
        ictx.restore();
        if (!o.financialMode && f % 2 === 1) {
          ictx.save();
          ictx.fillStyle = BENGALURU.mutedOlive;
          ictx.beginPath();
          ictx.ellipse(x1 - 46 * scale, fy - 5, 13 * scale, 6 * scale, 0, Math.PI, Math.PI * 2);
          ictx.fill();
          ictx.fillStyle = BENGALURU.sage;
          ictx.beginPath();
          ictx.ellipse(x1 - 54 * scale, fy - 5, 8 * scale, 4.5 * scale, 0, Math.PI, Math.PI * 2);
          ictx.fill();
          ictx.restore();
        }
      }

      // Sliding Deep Charcoal bronze-mullioned shutters when blocked
      if (o.gateClosed !== undefined && gate > 0.02) {
        const doorW = (lobbyW / 2) * gate;
        paper.piece(
          [
            { x: lx0, y: base.y },
            { x: lx0, y: doorTop },
            { x: lx0 + doorW, y: doorTop },
            { x: lx0 + doorW, y: base.y },
          ],
          BENGALURU.deepCharcoal,
          { seed: o.seed + 90, tear: 0.5, shadow: 0, edge: false },
        );
        paper.piece(
          [
            { x: rx1 - doorW, y: base.y },
            { x: rx1 - doorW, y: doorTop },
            { x: rx1, y: doorTop },
            { x: rx1, y: base.y },
          ],
          BENGALURU.deepCharcoal,
          { seed: o.seed + 91, tear: 0.5, shadow: 0, edge: false },
        );
      }
    });
  });

  // Flanking sculptural Bengaluru compound Areca palms in limestone trough planters
  if (!o.financialMode) {
    for (const side of [-1, 1]) {
      const px = base.x + side * (hw + 22 * scale);
      const py = base.y;
      paper.piece(
        [
          { x: px - 14 * scale, y: py + 2 },
          { x: px - 12 * scale, y: py - 14 },
          { x: px + 12 * scale, y: py - 14 },
          { x: px + 14 * scale, y: py + 2 },
        ],
        BENGALURU.warmTaupe,
        { seed: o.seed + 130 + side, tear: 0.6, shadow: 3, edge: false },
      );
      for (let f = -1; f <= 1; f++) {
        paper.ribbon(
          [
            { x: px, y: py - 12 },
            { x: px + f * 12 * scale, y: py - 42 * scale },
            { x: px + f * 24 * scale, y: py - 58 * scale },
          ],
          u => (1 - u) * 5 * scale + 1.5,
          f === 0 ? BENGALURU.mutedOlive : BENGALURU.sage,
          { seed: o.seed + 140 + side * 5 + f, tear: 0.5, shadow: 2, edge: false },
        );
      }
    }
  }

  // Crisp typographic fascia, copper hairline & welcome light outside/above unified sheet
  if (o.fasciaPrice) {
    const hasSub = Boolean(o.fasciaPrice.label);
    const crownH = hasSub ? 48 : 38;
    const crownY0 = y0 - crownH;
    const crownTitle = o.financialMode ? BENGALURU.deepCharcoal : BENGALURU.softIvory;
    const crownSub = o.financialMode ? BENGALURU.deepCharcoal : BENGALURU.paperCream;
    ctx.save();
    ctx.fillStyle = BENGALURU.copper;
    ctx.fillRect(x0 - 8, y0 - 3, width + 16, 3);
    ctx.fillStyle = crownTitle; // 12.16:1 7AAA
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 26px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(o.fasciaPrice.price, base.x, hasSub ? crownY0 + 16 : crownY0 + crownH / 2 + 1);
    if (o.fasciaPrice.label) {
      ctx.font = '700 12px Manrope, sans-serif';
      ctx.fillStyle = crownSub; // 10.45-12.16:1 7AAA
      ctx.fillText(o.fasciaPrice.label, base.x, crownY0 + 36);
    }
    ctx.restore();
  } else {
    ctx.save();
    ctx.fillStyle = BENGALURU.copper;
    ctx.fillRect(x0 - 12, y0 - 3, width + 24, 3);
    ctx.restore();
  }

  if (!o.financialMode && gate < 0.75) {
    const welcome = 1 - gate / 0.75;
    paper.layer(0.34 * welcome, () => {
      const g = ctx.createRadialGradient(base.x, base.y - 20, 8, base.x, base.y + 8, 128 * scale);
      g.addColorStop(0, BENGALURU.windowAmber);
      g.addColorStop(0.55, 'rgba(217, 173, 120, 0.25)');
      g.addColorStop(1, 'rgba(217, 173, 120, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(base.x - 140 * scale, base.y - 110, 280 * scale, 135);
    });
  }

  // Optional dashed architectural ghost roofline
  if (o.ghostRoof && o.ghostRoof > 0.02) {
    const gh = o.ghostRoof;
    ctx.save();
    ctx.strokeStyle = BENGALURU.copper;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([10, 7]);
    ctx.strokeRect(x0, y0 - gh, width, gh);
    ctx.fillStyle = 'rgba(181, 106, 74, 0.08)';
    ctx.fillRect(x0, y0 - gh, width, gh);
    ctx.restore();
  }

  if (o.gateClosed !== undefined && gate > 0.65) {
    const a = clamp((gate - 0.65) / 0.35);
    ctx.save();
    ctx.globalAlpha = a;
    // Sleek vertical brushed Copper astragal seam where security doors lock
    ctx.fillStyle = BENGALURU.copper;
    ctx.fillRect(base.x - 1.5, doorTop + 4, 3, 90);
    ctx.restore();
  }
}

/** Acre&Key editorial information card using Manrope for numbers/labels + Baskerville subtext. */
export function drawEditorialCard(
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
    plinth?: boolean;
    serif?: boolean;
    seed: number;
    alpha?: number;
  },
): void {
  const a = o.alpha ?? 1;
  if (a <= 0.02) return;
  const hw = w / 2;
  const hh = h / 2;
  paper.layer(a, () => {
    if (o.plinth) {
      const ctxP = paper.context;
      ctxP.save();
      ctxP.fillStyle = BENGALURU.deepCharcoal;
      ctxP.fillRect(center.x - hw * 0.56, center.y + hh - 2, 6, 44);
      ctxP.fillRect(center.x + hw * 0.56 - 6, center.y + hh - 2, 6, 44);
      ctxP.restore();
    }
    paper.sheet(
      {
        shadow: 10,
        rim: { color: 'rgba(255, 248, 235, 0.45)', width: 2 },
        shade: { color: 'rgba(43, 45, 49, 0.16)', width: 6 },
        anchor: center,
      },
      () => {
        paper.piece(
          [
            { x: center.x - hw, y: center.y - hh },
            { x: center.x + hw, y: center.y - hh },
            { x: center.x + hw, y: center.y + hh },
            { x: center.x - hw, y: center.y + hh },
          ],
          o.bg ?? BENGALURU.softIvory,
          { seed: o.seed, tear: 1.0, shadow: 0, edge: false },
        );
      },
    );
    const ctx = paper.context;
    ctx.save();
    ctx.strokeStyle = o.border ?? BENGALURU.copper;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(center.x - hw + 4, center.y - hh + 4, w - 8, h - 8);
    // Subtle outer hairline architectural corner ticks
    ctx.strokeStyle = 'rgba(181, 106, 74, 0.45)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(center.x - hw + 8, center.y - hh + 14);
    ctx.lineTo(center.x - hw + 8, center.y - hh + 8);
    ctx.lineTo(center.x - hw + 14, center.y - hh + 8);
    ctx.moveTo(center.x + hw - 14, center.y + hh - 8);
    ctx.lineTo(center.x + hw - 8, center.y + hh - 8);
    ctx.lineTo(center.x + hw - 8, center.y + hh - 14);
    ctx.stroke();
    ctx.fillStyle = o.fg ?? BENGALURU.textPrimary;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const family = o.serif ? '"Playfair Display", Baskerville, Georgia, serif' : 'Manrope, sans-serif';
    ctx.font = `${o.serif ? 600 : 800} ${o.titleSize ?? (o.sub ? 27 : 23)}px ${family}`;
    ctx.fillText(o.title, center.x, o.sub ? center.y - 14 : center.y);
    if (o.sub) {
      ctx.fillStyle = o.subColor ?? BENGALURU.textSecondary;
      ctx.font = '800 16px Manrope, sans-serif';
      ctx.fillText(o.sub, center.x, center.y + 18);
    }
    ctx.restore();
  });
}

/** Luxury Bengaluru Soft Ivory & Copper residence with Window Amber illumination. */
export function drawLuxuryBengaluruHome(paper: Paper, base: V, unlocked: number, seed: number): void {
  const ctx = paper.context;
  const w = 360;
  const h1 = 128;
  const h2 = 96;
  const x0 = base.x - w / 2;
  const x1 = base.x + w / 2;

  paper.sheet(
    {
      shadow: 16,
      rim: { color: 'rgba(255, 248, 235, 0.65)', width: 3.4 },
      shade: { color: 'rgba(43, 45, 49, 0.22)', width: 12 },
      anchor: base,
    },
    () => {
      paper.piece(
        [
          { x: base.x - 110, y: base.y + 8 },
          { x: base.x - 95, y: base.y - 14 },
          { x: base.x + 95, y: base.y - 14 },
          { x: base.x + 110, y: base.y + 8 },
        ],
        BENGALURU.mutedStone,
        { seed, tear: 1.1, shadow: 0, edge: false },
      );
      paper.piece(
        [
          { x: x0, y: base.y - 12 },
          { x: x0, y: base.y - h1 },
          { x: x1, y: base.y - h1 },
          { x: x1, y: base.y - 12 },
        ],
        BENGALURU.softIvory,
        { seed: seed + 1, tear: 1.15, shadow: 0, edge: false },
      );
      paper.piece(
        [
          { x: x0 - 20, y: base.y - h1 },
          { x: x0 - 20, y: base.y - h1 - h2 },
          { x: x1 - 45, y: base.y - h1 - h2 },
          { x: x1 - 45, y: base.y - h1 },
        ],
        BENGALURU.paperCream,
        { seed: seed + 2, tear: 1.15, shadow: 0, edge: false },
      );
      paper.piece(
        [
          { x: x0 - 38, y: base.y - h1 - h2 },
          { x: x0 - 38, y: base.y - h1 - h2 - 14 },
          { x: x1 - 24, y: base.y - h1 - h2 - 14 },
          { x: x1 - 24, y: base.y - h1 - h2 },
        ],
        BENGALURU.copper,
        { seed: seed + 3, tear: 0.9, shadow: 0, edge: false },
      );
      paper.piece(
        [
          { x: x0 - 12, y: base.y - h1 },
          { x: x0 - 12, y: base.y - h1 - 12 },
          { x: x1 + 22, y: base.y - h1 - 12 },
          { x: x1 + 22, y: base.y - h1 },
        ],
        BENGALURU.copper,
        { seed: seed + 4, tear: 0.9, shadow: 0, edge: false },
      );
      paper.inside(() => {
        const ictx = paper.context;
        const glassFill = unlocked > 0.1 ? `rgba(217, 173, 120, ${0.42 + clamp(unlocked) * 0.55})` : BENGALURU.mutedStone;
        ictx.save();
        ictx.fillStyle = glassFill;
        ictx.fillRect(x0 + 10, base.y - h1 - h2 + 18, 165, h2 - 28);
        ictx.fillRect(x0 + 190, base.y - h1 - h2 + 18, 100, h2 - 28);
        ictx.fillRect(x0 + 24, base.y - h1 + 22, 95, h1 - 44);
        ictx.fillRect(base.x + 58, base.y - h1 + 22, 95, h1 - 44);
        ictx.fillStyle = unlocked > 0.2 ? BENGALURU.windowAmber : BENGALURU.warmTaupe;
        ictx.fillRect(base.x - 24, base.y - h1 + 18, 48, h1 - 30);
        ictx.restore();
      });
    },
  );
  if (unlocked > 0.15) {
    paper.layer(unlocked * 0.34, () => {
      const g = ctx.createRadialGradient(base.x, base.y - 60, 15, base.x, base.y, 240);
      g.addColorStop(0, 'rgba(217, 173, 120, 0.85)');
      g.addColorStop(1, 'rgba(217, 173, 120, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(base.x - 24, base.y - 95);
      ctx.lineTo(base.x + 24, base.y - 95);
      ctx.lineTo(base.x + 170, base.y + 45);
      ctx.lineTo(base.x - 170, base.y + 45);
      ctx.closePath();
      ctx.fill();
    });
  }
}

/**
 * 3/4 Isometric Bengaluru Luxury Residence (`drawPerspectiveApartment`):
 * Features true 2-point vanishing facade & right return wall, stepped penthouse terrace,
 * central ribbed copper-timber core, 4 residential storeys with frosted glass rails &
 * balcony foliage, sandstone compound walls, projecting portico, and skewed wrought-bronze
 * `₹1.50 Cr` marquee plaque.
 */
export function drawPerspectiveApartment(
  paper: Paper,
  cornerBase: V,
  o: {
    frontW?: number;
    sideW?: number;
    height?: number;
    gateClosed?: number;
    plaquePrice?: string;
    seed: number;
  },
): void {
  const fw = o.frontW ?? 380;
  const sw = o.sideW ?? 175;
  const h = o.height ?? 500;
  const gate = clamp(o.gateClosed ?? 0);

  // 2-point architectural facade corners (closest vertical corner at cornerBase)
  const flBL = { x: cornerBase.x - fw, y: cornerBase.y - 24 };
  const flBR = { x: cornerBase.x, y: cornerBase.y };
  const flTL = { x: cornerBase.x - fw, y: cornerBase.y - h * 0.85 };
  const flTR = { x: cornerBase.x, y: cornerBase.y - h };

  const sideBR = { x: cornerBase.x + sw, y: cornerBase.y - 34 };
  const sideTR = { x: cornerBase.x + sw, y: cornerBase.y - h * 0.87 };

  const fMap = (u: number, v: number): V => lerpV(lerpV(flTL, flTR, u), lerpV(flBL, flBR, u), v);
  const sMap = (u: number, v: number): V => lerpV(lerpV(flTR, sideTR, u), lerpV(flBR, sideBR, u), v);

  const phTL = fMap(0.14, -0.14);
  const phTR = fMap(0.98, -0.14);
  const phSR = lerpV(flTR, sideTR, 0.72);
  const phTopSR = { x: phSR.x, y: phTR.y + (sideTR.y - flTR.y) * 0.72 };

  paper.sheet(
    {
      shadow: 18,
      rim: { color: 'rgba(255, 250, 242, 0.72)', width: 3.2 },
      shade: { color: 'rgba(43, 45, 49, 0.22)', width: 14 },
      anchor: cornerBase,
    },
    () => {
      // Main sandstone/travertine front face
      paper.piece([flTL, flTR, flBR, flBL], '#EADBC4', { seed: o.seed, tear: 1.0, shadow: 0, edge: false });
      // Right return shaded wall
      paper.piece([flTR, sideTR, sideBR, flBR], '#C9B79F', { seed: o.seed + 1, tear: 1.0, shadow: 0, edge: false });
      // Upper stepped penthouse front & side
      paper.piece([phTL, phTR, fMap(0.98, 0.01), fMap(0.14, 0.01)], '#E6D4BC', { seed: o.seed + 2, tear: 0.9, shadow: 0, edge: false });
      paper.piece([phTR, phTopSR, { x: phSR.x, y: phSR.y + 4 }, flTR], '#C4B199', { seed: o.seed + 3, tear: 0.9, shadow: 0, edge: false });
      // Penthouse cantilevered roof soffit slab
      paper.piece(
        [
          { x: phTL.x - 14, y: phTL.y + 4 },
          { x: phTR.x + 12, y: phTR.y - 6 },
          { x: phTR.x + 12, y: phTR.y + 8 },
          { x: phTL.x - 14, y: phTL.y + 15 },
        ],
        '#D7A778',
        { seed: o.seed + 4, tear: 0.8, shadow: 0, edge: false },
      );

      paper.inside(() => {
        const ictx = paper.context;
        // Penthouse balcony terrace strip + olive hedge
        const phGlass = [fMap(0.18, -0.11), fMap(0.94, -0.11), fMap(0.94, 0.0), fMap(0.18, 0.0)];
        paper.piece(phGlass, '#242322', { seed: o.seed + 5, tear: 0.4, edge: false, shadow: 0 });
        ictx.save();
        ictx.fillStyle = '#757E43';
        for (let k = 0; k < 8; k++) {
          const gp = fMap(0.2 + k * 0.095, -0.02);
          ictx.beginPath();
          ictx.ellipse(gp.x, gp.y, 11, 7, 0, Math.PI, Math.PI * 2);
          ictx.fill();
        }
        ictx.restore();

        // Central ribbed copper-timber elevator core
        paper.piece(
          [fMap(0.45, 0.03), fMap(0.55, 0.03), fMap(0.55, 0.8), fMap(0.45, 0.8)],
          '#A75632',
          { seed: o.seed + 10, tear: 0.45, edge: false, shadow: 0 },
        );
        ictx.save();
        ictx.strokeStyle = 'rgba(43, 30, 22, 0.42)';
        ictx.lineWidth = 2;
        for (let ru = 0.465; ru <= 0.54; ru += 0.022) {
          const t0 = fMap(ru, 0.035);
          const b0 = fMap(ru, 0.795);
          ictx.beginPath();
          ictx.moveTo(t0.x, t0.y);
          ictx.lineTo(b0.x, b0.y);
          ictx.stroke();
        }
        ictx.restore();

        // 4 residential storeys: left & right recessed balcony suites + frosted rails + plants
        const rows = 4;
        for (let r = 0; r < rows; r++) {
          const vTop = 0.065 + r * 0.182;
          const vBot = vTop + 0.155;
          const wings: [number, number][] = [
            [0.055, 0.405],
            [0.595, 0.945],
          ];
          for (const [u0, u1] of wings) {
            const p0 = fMap(u0, vTop);
            const p1 = fMap(u1, vTop);
            const p2 = fMap(u1, vBot);
            const p3 = fMap(u0, vBot);

            // Deep dark glass suite interior with sunlit warm-timber inner wall accents
            paper.piece([p0, p1, p2, p3], '#222120', { seed: o.seed + 30 + r * 7, tear: 0.35, edge: false, shadow: 0 });
            // Recessed warm travertine ceiling soffit + left travertine jamb + warm timber wing wall
            paper.piece([p0, fMap(u0 + 0.055, vTop + 0.015), fMap(u0 + 0.055, vBot), p3], '#CEBA9F', {
              seed: o.seed + 31 + r * 7,
              tear: 0.3,
              edge: false,
              shadow: 0,
            });
            paper.piece(
              [
                fMap(u0 + 0.055, vTop + 0.02),
                fMap(u0 + 0.16, vTop + 0.02),
                fMap(u0 + 0.16, vBot - 0.03),
                fMap(u0 + 0.055, vBot - 0.03),
              ],
              '#A96A3E',
              {
                seed: o.seed + 33 + r * 7,
                tear: 0.25,
                edge: false,
                shadow: 0,
              },
            );
            paper.piece([p0, p1, fMap(u1, vTop + 0.022), fMap(u0, vTop + 0.022)], '#DFCEB7', {
              seed: o.seed + 32 + r * 7,
              tear: 0.25,
              edge: false,
              shadow: 0,
            });

            // Warm interior amber glow in selected rooms + sky reflection sheen + crisp double mullions
            ictx.save();
            if ((r + (u0 > 0.5 ? 1 : 0)) % 2 === 0) {
              const g0 = fMap(u0 + 0.16, vTop + 0.03);
              const g1 = fMap(u1 - 0.03, vTop + 0.03);
              const g2 = fMap(u1 - 0.03, vBot - 0.04);
              const g3 = fMap(u0 + 0.16, vBot - 0.04);
              ictx.fillStyle = 'rgba(217, 173, 120, 0.34)';
              ictx.beginPath();
              ictx.moveTo(g0.x, g0.y);
              ictx.lineTo(g1.x, g1.y);
              ictx.lineTo(g2.x, g2.y);
              ictx.lineTo(g3.x, g3.y);
              ictx.closePath();
              ictx.fill();
            } else {
              const s0 = fMap(u0 + 0.18, vTop + 0.028);
              const s1 = fMap(u0 + 0.31, vTop + 0.028);
              const s2 = fMap(u0 + 0.25, vBot - 0.045);
              const s3 = fMap(u0 + 0.16, vBot - 0.045);
              ictx.fillStyle = 'rgba(235, 224, 208, 0.16)';
              ictx.beginPath();
              ictx.moveTo(s0.x, s0.y);
              ictx.lineTo(s1.x, s1.y);
              ictx.lineTo(s2.x, s2.y);
              ictx.lineTo(s3.x, s3.y);
              ictx.closePath();
              ictx.fill();
            }
            const midT = fMap((u0 + u1) / 2, vTop + 0.02);
            const midB = fMap((u0 + u1) / 2, vBot - 0.035);
            ictx.strokeStyle = 'rgba(137, 121, 105, 0.55)';
            ictx.lineWidth = 2.2;
            ictx.beginPath();
            ictx.moveTo(midT.x, midT.y);
            ictx.lineTo(midB.x, midB.y);
            ictx.stroke();

            // Potted green palms sitting inside balcony railing
            for (const pu of [u0 + 0.09, u1 - 0.08]) {
              const bp = fMap(pu, vBot - 0.045);
              ictx.fillStyle = '#737D43';
              ictx.beginPath();
              ictx.ellipse(bp.x, bp.y, 12, 9, 0, Math.PI, Math.PI * 2);
              ictx.fill();
              ictx.fillStyle = '#97A163';
              ictx.beginPath();
              ictx.ellipse(bp.x + 3, bp.y - 3, 7, 5.5, 0, Math.PI, Math.PI * 2);
              ictx.fill();
            }

            // Frosted translucent glass balustrade + thin bronze top rail
            const r0 = fMap(u0, vBot - 0.048);
            const r1 = fMap(u1, vBot - 0.048);
            ictx.fillStyle = 'rgba(245, 240, 232, 0.28)';
            ictx.beginPath();
            ictx.moveTo(r0.x, r0.y);
            ictx.lineTo(r1.x, r1.y);
            ictx.lineTo(p2.x, p2.y);
            ictx.lineTo(p3.x, p3.y);
            ictx.closePath();
            ictx.fill();
            ictx.strokeStyle = '#7C6E5E';
            ictx.lineWidth = 2.2;
            ictx.beginPath();
            ictx.moveTo(r0.x, r0.y);
            ictx.lineTo(r1.x, r1.y);
            ictx.stroke();
            ictx.restore();
          }
        }

        // Right return elevation narrow vertical architectural slit windows
        for (let sr = 0; sr < 4; sr++) {
          const sv0 = 0.08 + sr * 0.18;
          const sv1 = sv0 + 0.1;
          paper.piece([sMap(0.62, sv0), sMap(0.76, sv0), sMap(0.76, sv1), sMap(0.62, sv1)], '#2C2B29', {
            seed: o.seed + 70 + sr,
            tear: 0.25,
            edge: false,
            shadow: 0,
          });
        }

        // Ground lobby atrium opening & recessed warm lobby core
        const d0 = fMap(0.41, 0.845);
        const d1 = fMap(0.67, 0.845);
        const d2 = fMap(0.67, 1.0);
        const d3 = fMap(0.41, 1.0);
        paper.piece([d0, d1, d2, d3], '#22201E', { seed: o.seed + 80, tear: 0.4, edge: false, shadow: 0 });
        if (gate < 0.78) {
          ictx.save();
          ictx.globalAlpha = 1 - gate / 0.78;
          ictx.fillStyle = BENGALURU.windowAmber;
          const g0 = fMap(0.47, 0.865);
          const g1 = fMap(0.61, 0.865);
          const g2 = fMap(0.61, 0.99);
          const g3 = fMap(0.47, 0.99);
          ictx.beginPath();
          ictx.moveTo(g0.x, g0.y);
          ictx.lineTo(g1.x, g1.y);
          ictx.lineTo(g2.x, g2.y);
          ictx.lineTo(g3.x, g3.y);
          ictx.closePath();
          ictx.fill();
          ictx.restore();
        }
        if (gate > 0.02) {
          const du = 0.13 * gate;
          paper.piece([d0, fMap(0.41 + du, 0.845), fMap(0.41 + du, 1.0), d3], '#2B2D31', {
            seed: o.seed + 82,
            tear: 0.3,
            edge: false,
            shadow: 0,
          });
          paper.piece([fMap(0.67 - du, 0.845), d1, d2, fMap(0.67 - du, 1.0)], '#2B2D31', {
            seed: o.seed + 83,
            tear: 0.3,
            edge: false,
            shadow: 0,
          });
          if (gate > 0.65) {
            const c0 = fMap(0.54, 0.85);
            const c1 = fMap(0.54, 0.99);
            ictx.save();
            ictx.strokeStyle = BENGALURU.copper;
            ictx.lineWidth = 3;
            ictx.beginPath();
            ictx.moveTo(c0.x, c0.y);
            ictx.lineTo(c1.x, c1.y);
            ictx.stroke();
            ictx.restore();
          }
        }
      });
    },
  );

  // Projecting copper/terracotta entrance portico canopy
  paper.piece(
    [
      { x: fMap(0.36, 0.795).x - 10, y: fMap(0.36, 0.795).y },
      { x: fMap(0.73, 0.795).x + 6, y: fMap(0.73, 0.795).y - 4 },
      { x: fMap(0.73, 0.845).x + 6, y: fMap(0.73, 0.845).y - 2 },
      { x: fMap(0.36, 0.845).x - 10, y: fMap(0.36, 0.845).y + 4 },
    ],
    '#B15C33',
    { seed: o.seed + 95, tear: 0.7, shadow: 10 },
  );

  // Flanking sandstone compound planter walls & olive landscaping shrubs
  paper.piece(
    [
      { x: flBL.x - 18, y: flBL.y + 8 },
      { x: flBL.x - 18, y: flBL.y - 44 },
      { x: fMap(0.35, 0.89).x, y: fMap(0.35, 0.89).y },
      { x: fMap(0.35, 1.0).x, y: fMap(0.35, 1.0).y + 8 },
    ],
    '#DFCEB6',
    { seed: o.seed + 101, tear: 0.9, shadow: 8 },
  );
  paper.piece(
    [
      { x: fMap(0.74, 1.0).x, y: fMap(0.74, 1.0).y + 8 },
      { x: fMap(0.74, 0.88).x, y: fMap(0.74, 0.88).y },
      { x: sideBR.x + 12, y: sideBR.y - 48 },
      { x: sideBR.x + 12, y: sideBR.y + 8 },
    ],
    '#D4C1A7',
    { seed: o.seed + 102, tear: 0.9, shadow: 8 },
  );

  // Lush sculptural compound olive shrubs along podium base
  const bushSpots: [number, number, number, string][] = [
    [flBL.x + 28, flBL.y - 40, 42, '#7C8547'],
    [flBL.x + 78, flBL.y - 42, 34, '#959C64'],
    [fMap(0.84, 0.89).x, fMap(0.84, 0.89).y - 6, 48, '#747D41'],
    [sideBR.x - 28, sideBR.y - 38, 44, '#8A9356'],
  ];
  bushSpots.forEach(([bx, by, br, col], bi) => {
    paper.blob(
      [
        { x: bx - br, y: by + 10 },
        { x: bx - br * 0.72, y: by - br * 0.65 },
        { x: bx, y: by - br * 0.82 },
        { x: bx + br * 0.72, y: by - br * 0.6 },
        { x: bx + br, y: by + 10 },
      ],
      col,
      { seed: o.seed + 115 + bi, tear: 1.2, shadow: 6 },
    );
  });

  // Monumental wrought-bronze & gold-edged ₹1.50 Cr plaque projected cleanly onto facade plane
  if (o.plaquePrice) {
    const q0 = fMap(0.16, 0.445);
    const q1 = fMap(0.88, 0.415);
    const q2 = fMap(0.88, 0.585);
    const q3 = fMap(0.16, 0.605);
    // Champagne-gold chamfered outer plaque frame
    paper.piece(
      [
        { x: q0.x - 5, y: q0.y - 4 },
        { x: q1.x + 5, y: q1.y - 4 },
        { x: q2.x + 5, y: q2.y + 4 },
        { x: q3.x - 5, y: q3.y + 4 },
      ],
      '#DECAA9',
      { seed: o.seed + 130, tear: 0.7, shadow: 14 },
    );
    // Deep matte wrought-bronze plaque face
    paper.piece([q0, q1, q2, q3], '#22211F', { seed: o.seed + 131, tear: 0.5, shadow: 0, edge: false });

    const ctx = paper.context;
    const center = {
      x: (q0.x + q1.x + q2.x + q3.x) / 4,
      y: (q0.y + q1.y + q2.y + q3.y) / 4,
    };
    const slope = (q1.y - q0.y) / Math.max(1, q1.x - q0.x);
    ctx.save();
    ctx.translate(center.x, center.y);
    ctx.transform(1, slope, 0, 1, 0, 0);
    // Subtle inner bronze hairline border matching architectural wrought-iron trim
    const pw = (q1.x - q0.x) * 0.92;
    const ph = (q3.y - q0.y) * 0.78;
    ctx.strokeStyle = 'rgba(222, 202, 169, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-pw / 2, -ph / 2, pw, ph);
    ctx.fillStyle = '#E8D5B7';
    ctx.textBaseline = 'middle';
    if (o.plaquePrice.startsWith('₹')) {
      const rest = o.plaquePrice.slice(1);
      ctx.font = '700 47px Georgia, serif';
      const sw = ctx.measureText('₹').width;
      ctx.font = '700 50px "Playfair Display", Georgia, serif';
      const rw = ctx.measureText(rest).width;
      const sx = -(sw + rw + 2) / 2;
      ctx.textAlign = 'left';
      ctx.font = '700 47px Georgia, serif';
      ctx.fillText('₹', sx, 3);
      ctx.font = '700 50px "Playfair Display", Georgia, serif';
      ctx.fillText(rest, sx + sw + 2, 2);
    } else {
      ctx.font = '700 50px "Playfair Display", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(o.plaquePrice, 0, 2);
    }
    ctx.restore();
  }
}
