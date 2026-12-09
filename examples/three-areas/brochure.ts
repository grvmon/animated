import { type Paper, type V, clamp, smoothstep } from '../../src';
import { drawCanonicalFloorPlan, drawEditorialApartment } from './architecture';
import { AREAS_PALETTE } from './backdrop';

export interface BrochureOpts {
  /** 0..1 opening spread unfold progress. */
  openU: number;
  /** 0..1 outer brochure promise outline ("1500 sq ft") fading into inner unit focus ("1000 usable"). */
  shrinkReveal: number;
  /** Gentle subtle hand breath phase (s). */
  t: number;
  /** Optional callback to render moving top-down family on the right brochure floor plan. */
  renderActors?: () => void;
  seed?: number;
}

/**
 * Scene 2 luxury residential sales brochure & articulated paper-cut hands:
 * Left spread features the exact Scene 1 apartment; right spread features the shared
 * canonical floor plan wrapped initially in an oversized outer dashed promise envelope.
 */
export function drawBrochureAndHands(paper: Paper, center: V, o: BrochureOpts): { rightPlanCenter: V; rightPlanScale: number } {
  const seed = o.seed ?? 600;
  const open = smoothstep(0, 1, clamp(o.openU));
  const shrink = smoothstep(0, 1, clamp(o.shrinkReveal));
  const ctx = paper.context;

  // Keep spread + gripping hands comfortably inside Central Safe Rect (`X: 65..1015, Y: 269..1248`)
  const pageW = 330;
  const pageH = 420;
  const tilt = -0.028 * (1 - clamp(shrink * 1.1)); // eases flat as camera zooms straight into plan
  const leftScaleX = 0.36 + 0.64 * open;

  const rightPlanCenter = {
    x: center.x + Math.cos(tilt) * (pageW * 0.5),
    y: center.y + Math.sin(tilt) * (pageW * 0.5) - 10,
  };
  const rightPlanScale = 0.5;

  ctx.save();
  ctx.translate(center.x, center.y);
  ctx.rotate(tilt);

  // Soft brochure desk cast shadow
  ctx.save();
  ctx.fillStyle = 'rgba(43, 45, 49, 0.14)';
  ctx.beginPath();
  ctx.roundRect(-pageW * leftScaleX - 8, -pageH * 0.5 + 18, pageW * (1 + leftScaleX) + 22, pageH + 10, 8);
  ctx.fill();
  ctx.restore();

  // Right spread backing board (always open)
  paper.sheet(
    {
      shadow: 12,
      rim: { color: 'rgba(255, 252, 245, 0.8)', width: 2.6 },
      shade: { color: 'rgba(43, 45, 49, 0.14)', width: 8 },
      anchor: { x: pageW * 0.5, y: 0 },
    },
    () => {
      paper.piece(
        [
          { x: 0, y: -pageH * 0.5 },
          { x: pageW, y: -pageH * 0.5 },
          { x: pageW, y: pageH * 0.5 },
          { x: 0, y: pageH * 0.5 },
        ],
        '#FAF5EC',
        { seed: seed + 1, tear: 0.7, shadow: 0, edge: false },
      );

      paper.inside(() => {
        const rCtx = paper.context;
        // Center gutter spine shadow on inner edge
        const gGrad = rCtx.createLinearGradient(0, 0, 38, 0);
        gGrad.addColorStop(0, 'rgba(65, 52, 40, 0.24)');
        gGrad.addColorStop(1, 'rgba(65, 52, 40, 0)');
        rCtx.fillStyle = gGrad;
        rCtx.fillRect(0, -pageH * 0.5, 38, pageH);

        // Oversized outer brochure "1500 sq ft promise" frame fades cleanly before zoom reaches header rail
        rCtx.save();
        const promiseFade = 1 - smoothstep(0.28, 0.7, shrink);
        if (shrink > 0.08) {
          rCtx.fillStyle = `rgba(184, 175, 164, ${0.14 * shrink * promiseFade})`;
          rCtx.fillRect(24, -pageH * 0.43, pageW - 48, pageH * 0.82);
        }
        rCtx.globalAlpha = (1 - shrink * 0.25) * promiseFade;
        rCtx.strokeStyle = shrink > 0.35 ? AREAS_PALETTE.mutedGreyDark : AREAS_PALETTE.oliveGreen;
        rCtx.lineWidth = 2.6;
        rCtx.setLineDash([10, 7]);
        rCtx.strokeRect(24, -pageH * 0.43, pageW - 48, pageH * 0.82);
        rCtx.setLineDash([]);
        // Subtle architectural corner tick braces
        rCtx.strokeStyle = AREAS_PALETTE.terracotta;
        rCtx.lineWidth = 2.2;
        for (const [cx, cy, dx, dy] of [
          [24, -pageH * 0.43, 18, 18],
          [pageW - 24, -pageH * 0.43, -18, 18],
          [pageW - 24, pageH * 0.39, -18, -18],
          [24, pageH * 0.39, 18, -18],
        ]) {
          rCtx.beginPath();
          rCtx.moveTo(cx + dx, cy);
          rCtx.lineTo(cx, cy);
          rCtx.lineTo(cx, cy + dy);
          rCtx.stroke();
        }
        rCtx.restore();

        // Crisp printed architectural spec directly inside the right brochure page header (fades well before zoom collides with logo)
        rCtx.save();
        rCtx.globalAlpha = 1 - smoothstep(0.32, 0.72, shrink);
        rCtx.fillStyle = AREAS_PALETTE.charcoal;
        rCtx.font = '800 22px Manrope, sans-serif';
        rCtx.textAlign = 'center';
        rCtx.textBaseline = 'middle';
        rCtx.fillText('1,500 SQ. FT.', pageW * 0.5, -pageH * 0.375);
        rCtx.fillStyle = AREAS_PALETTE.terracotta;
        rCtx.fillRect(pageW * 0.5 - 38, -pageH * 0.34, 76, 2.5);
        rCtx.restore();
      });
    },
  );

  // Right-page canonical apartment floor plan seated inside the oversized dashed box (stays clean cream until Scene 3 Carpet sweep)
  drawCanonicalFloorPlan(
    paper,
    { x: pageW * 0.5, y: 12 },
    rightPlanScale * 0.94,
    {
      furniture: 1,
      carpet: 0,
      renderActors: o.renderActors,
      miniature: true,
      seed: seed + 50,
    },
  );

  // Left spread cover unfolding seamlessly from x = 0 toward -pageW
  ctx.save();
  ctx.scale(leftScaleX, 1);
  paper.sheet(
    {
      shadow: 10,
      rim: { color: 'rgba(255, 252, 245, 0.78)', width: 2.4 },
      shade: { color: 'rgba(43, 45, 49, 0.14)', width: 7 },
      anchor: { x: -pageW * 0.5, y: 0 },
    },
    () => {
      paper.piece(
        [
          { x: -pageW, y: -pageH * 0.5 },
          { x: 0, y: -pageH * 0.5 },
          { x: 0, y: pageH * 0.5 },
          { x: -pageW, y: pageH * 0.5 },
        ],
        '#F5EDE0',
        { seed: seed + 2, tear: 0.7, shadow: 0, edge: false },
      );

      paper.inside(() => {
        const lCtx = paper.context;
        // Soft sunlit vellum top band + decorative olive horizon hill
        lCtx.fillStyle = '#EFE3D1';
        lCtx.fillRect(-pageW + 20, -pageH * 0.44, pageW - 40, pageH * 0.68);
        lCtx.fillStyle = AREAS_PALETTE.oliveMid;
        lCtx.beginPath();
        lCtx.ellipse(-pageW * 0.5, pageH * 0.24, pageW * 0.46, 36, 0, Math.PI, Math.PI * 2);
        lCtx.fill();

        // Abstract minimalist architectural card bars under visual (no text)
        lCtx.fillStyle = AREAS_PALETTE.terracotta;
        lCtx.fillRect(-pageW + 30, pageH * 0.3, 96, 8);
        lCtx.fillStyle = '#897969';
        lCtx.fillRect(-pageW + 30, pageH * 0.335, 195, 5);
        lCtx.fillRect(-pageW + 30, pageH * 0.355, 148, 5);

        // Spine shadow along inner hinge
        const gL = lCtx.createLinearGradient(0, 0, -34, 0);
        gL.addColorStop(0, 'rgba(65, 52, 40, 0.22)');
        gL.addColorStop(1, 'rgba(65, 52, 40, 0)');
        lCtx.fillStyle = gL;
        lCtx.fillRect(-34, -pageH * 0.5, 34, pageH);
      });
    },
  );

  // Render exact Scene 1 residence onto the left brochure illustration window with smooth fade-in (no 1-frame pop)
  const leftAptAlpha = smoothstep(0.16, 0.52, open);
  if (leftAptAlpha > 0.02) {
    paper.layer(leftAptAlpha, () => {
      paper.clip(
        [
          { x: -pageW + 20, y: -pageH * 0.44 },
          { x: -20, y: -pageH * 0.44 },
          { x: -20, y: pageH * 0.24 },
          { x: -pageW + 20, y: pageH * 0.24 },
        ],
        () => {
          drawEditorialApartment(paper, { x: -pageW * 0.45, y: pageH * 0.19 }, {
            frontW: 138,
            sideW: 58,
            height: 220,
            seed: seed + 10,
          });
        },
      );
    });
  }
  ctx.restore();

  // Articulated layered paper-cut hands holding the lower outer margins of the opened brochure
  const breath = Math.sin(o.t * 2.2) * 3;
  const gripShift = (1 - open) * 26;
  const drawHand = (side: -1 | 1, handX: number) => {
    const handY = pageH * 0.34 + breath * (side === -1 ? 1 : -0.8) + gripShift;
    const s = side;
    // Backing palm & forearm sleeve
    paper.sheet(
      {
        shadow: 11,
        rim: { color: 'rgba(255, 248, 238, 0.65)', width: 2.2 },
        shade: { color: 'rgba(130, 82, 58, 0.22)', width: 7 },
        anchor: { x: handX, y: handY },
      },
      () => {
        // Forearm & wrist entering steeply from lower edge inside safe margins
        paper.blob(
          [
            { x: handX + s * 86, y: handY + 128 },
            { x: handX + s * 36, y: handY + 144 },
            { x: handX + s * 4, y: handY + 52 },
            { x: handX - s * 4, y: handY - 10 },
            { x: handX + s * 32, y: handY - 14 },
            { x: handX + s * 64, y: handY + 56 },
          ],
          '#CE9778',
          { seed: seed + (side === -1 ? 70 : 80), tear: 0.45, shadow: 0, edge: false },
        );
        // Sculpted cuff sleeve edge on lower arm inside [65..1015]
        paper.piece(
          [
            { x: handX + s * 38, y: handY + 94 },
            { x: handX + s * 84, y: handY + 80 },
            { x: handX + s * 96, y: handY + 178 },
            { x: handX + s * 44, y: handY + 194 },
          ],
          '#3C4230',
          { seed: seed + (side === -1 ? 74 : 84), tear: 0.55, shadow: 0, edge: false },
        );
      },
    );
    // Articulated upper thumb & 3 curved gripping fingers sitting physically ABOVE page margin
    paper.sheet(
      {
        shadow: 7,
        rim: { color: 'rgba(255, 248, 238, 0.72)', width: 2 },
        anchor: { x: handX, y: handY },
      },
      () => {
        // Thumb reaching warmly onto front page edge
        paper.blob(
          [
            { x: handX + s * 14, y: handY + 18 },
            { x: handX - s * 30, y: handY - 24 },
            { x: handX - s * 42, y: handY - 12 },
            { x: handX - s * 14, y: handY + 28 },
          ],
          '#E3B194',
          { seed: seed + (side === -1 ? 72 : 82), tear: 0.3, shadow: 0, edge: false },
        );
        // Curled index, middle, and ring fingers clamping outer border cleanly
        for (let f = 0; f < 3; f++) {
          const fy = handY + 28 + f * 17;
          const fx = handX - s * (16 - f * 3);
          paper.blob(
            [
              { x: handX + s * 12, y: fy - 5 },
              { x: fx, y: fy - 6 },
              { x: fx - s * 5, y: fy + 3 },
              { x: handX + s * 14, y: fy + 6 },
            ],
            f === 0 ? '#E3B194' : f === 1 ? '#DAA486' : '#CE9778',
            { seed: seed + (side === -1 ? 75 : 85) + f, tear: 0.25, shadow: 0, edge: false },
          );
        }
      },
    );
  };

  const handAlpha = 1 - smoothstep(0.45, 0.85, shrink);
  if (handAlpha > 0.02) {
    paper.layer(handAlpha, () => {
      drawHand(-1, -pageW * leftScaleX + 6);
      drawHand(1, pageW - 6);
    });
  }

  ctx.restore();
  return { rightPlanCenter, rightPlanScale };
}
