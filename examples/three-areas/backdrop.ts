import { type Camera, type Paper, type V, circlePoly, fillGradient } from '../../src';

export const V_W = 1080;
export const V_H = 1920;

export const AREAS_PALETTE = {
  paperTop: '#F6F1E8',
  paperMid: '#EFE6D8',
  paperLow: '#E6D9C7',
  tornRidge: '#EAE0CF',
  terracotta: '#C65D3B',
  terracottaDeep: '#9E3F23',
  slateBlue: '#486679',
  slateBlueLight: '#658599',
  oliveGreen: '#78823A',
  oliveMid: '#8C9551',
  oliveLight: '#9FA768',
  mutedGrey: '#B8AFA4',
  mutedGreyDark: '#9A9086',
  charcoal: '#2B2D31',
  sandstone: '#EADBC4',
  sandstoneShade: '#CBB99F',
  timberCore: '#B25B35',
  windowAmber: '#D9AD78',
  metroPurple: '#7B3986',
  sakuraCoral: '#E68E86',
  sakuraDeep: '#CF6C65',
} as const;

export interface BackdropOpts {
  /** Sun & clouds (Scene 1 exterior). */
  showExteriorSky?: boolean;
  /** Vidhana Soudha, purple Namma Metro train, towers & trees (Scene 1). */
  showBengaluruSkyline?: boolean;
  /** Sunlit travertine sidewalk & Bengaluru sandstone avenue (Scene 1 exterior). */
  showStreet?: boolean;
  /** Outdoor green foliage hills in outer lower edge (unused once street grounds Scene 1). */
  showBottomCorners?: boolean;
  /** Top-down warm teak studio desk & beveled architectural board (Scenes 2–7). */
  tabletop?: boolean;
}

/**
 * Tactile warm editorial paper backdrop:
 * - Exterior mode (Scene 1): sun + clouds, Vidhana Soudha + purple Namma Metro, forked tree trunks +
 *   multi-puff canopies, and grounded travertine sidewalk / sandstone Bengaluru street.
 * - Studio paper mode (Scenes 2–7): continuous warm ivory textured paper canvas matching Scene 1's
 *   top-left torn paper + olive twig and bottom deckle-torn paper border, subtle architectural grid
 *   registration ticks, slim brass scale rule, and warm morning sunlight.
 */
function drawTopLeftPaperTwig(paper: Paper, t: number): void {
  paper.piece(
    [
      { x: -30, y: -20 },
      { x: 640, y: -20 },
      { x: 315, y: 118 },
      { x: -30, y: 248 },
    ],
    AREAS_PALETTE.tornRidge,
    { seed: 101, tear: 2.3, shadow: 11 },
  );

  const twigSway = Math.sin(t * 1.45) * 3.2;
  paper.sheet(
    { shadow: 6, rim: { color: 'rgba(255, 250, 240, 0.36)', width: 1.5 }, anchor: { x: 0, y: 0 } },
    () => {
      paper.tube(
        [
          { x: -16, y: 12 },
          { x: 105, y: 54 + twigSway * 0.25 },
          { x: 245, y: 84 + twigSway * 0.55 },
          { x: 338, y: 118 + twigSway * 0.85 },
        ],
        8,
        2.2,
        '#6F5F4C',
        { seed: 102, tear: 0.4 },
      );
      paper.tube(
        [
          { x: 48, y: 34 },
          { x: 68, y: 114 + twigSway * 0.35 },
          { x: 34, y: 192 + twigSway * 0.6 },
        ],
        5.8,
        2,
        '#6F5F4C',
        { seed: 103, tear: 0.4 },
      );
      const leaves: [number, number, number, number, string][] = [
        [88, 30, -0.35, 34, '#8A9153'],
        [142, 48, -0.18, 32, '#737B3E'],
        [200, 70, -0.05, 30, '#969D5E'],
        [264, 90, 0.14, 30, '#6B7238'],
        [320, 112, 0.25, 26, '#8D9557'],
        [218, 114, 0.65, 30, '#798144'],
        [154, 100, 0.55, 32, '#9BA264'],
        [102, 84, 0.45, 33, '#7E8649'],
        [66, 120, 0.85, 31, '#8F9658'],
        [42, 160, 1.05, 29, '#6A7137'],
        [16, 194, 1.25, 27, '#878E50'],
        [90, 150, 0.6, 27, '#9BA263'],
        [36, 90, 1.35, 29, '#727A3D'],
      ];
      leaves.forEach(([lx, ly, ang, len, col], li) => {
        const ls = twigSway * ((lx + ly) / 360);
        const dx = Math.cos(ang + twigSway * 0.015) * len;
        const dy = Math.sin(ang + twigSway * 0.015) * len;
        const nx = -Math.sin(ang) * (len * 0.44);
        const ny = Math.cos(ang) * (len * 0.44);
        paper.blob(
          [
            { x: lx - dx * 0.25, y: ly + ls - dy * 0.25 },
            { x: lx + dx * 0.38 + nx, y: ly + ls + dy * 0.38 + ny },
            { x: lx + dx, y: ly + ls + dy },
            { x: lx + dx * 0.38 - nx, y: ly + ls + dy * 0.38 - ny },
          ],
          col,
          { seed: 110 + li, tear: 0.55, shadow: 0, edge: false },
        );
      });
    },
  );
}

function drawBottomPaperRidge(paper: Paper, t: number, quiet = false): void {
  const bottomSway = Math.sin(t * 1.1) * 2.0;
  paper.layer(quiet ? 0.72 : 1, () => {
    paper.blob(
      [
        { x: -60, y: 1628 },
        { x: 110, y: 1592 + bottomSway * 0.4 },
        { x: 280, y: 1624 },
        { x: 425, y: 1684 },
        { x: 560, y: 1775 },
        { x: 560, y: 1960 },
        { x: -60, y: 1960 },
      ],
      '#89924F',
      { seed: 176, tear: 1.6, shadow: 12 },
    );
    paper.blob(
      [
        { x: -60, y: 1712 },
        { x: 90, y: 1668 - bottomSway * 0.3 },
        { x: 245, y: 1696 },
        { x: 375, y: 1756 },
        { x: 468, y: 1835 },
        { x: 468, y: 1960 },
        { x: -60, y: 1960 },
      ],
      '#727B38',
      { seed: 177, tear: 1.5, shadow: 10 },
    );
  });

  // Sweeping warm deckle-edged torn ivory paper border across the bottom edge (`y = 1698..1960`)
  paper.piece(
    [
      { x: -60, y: 1812 },
      { x: 360, y: 1838 },
      { x: 740, y: 1762 },
      { x: 1140, y: 1698 },
      { x: 1140, y: 1980 },
      { x: -60, y: 1980 },
    ],
    AREAS_PALETTE.tornRidge,
    { seed: 179, tear: 2.4, shadow: 14 },
  );
}

export function drawPaperBackdrop(paper: Paper, cam: Camera, t: number, o: BackdropOpts): void {
  const ctx = paper.context;

  if (o.tabletop) {
    // Continuous warm ivory-cream textured paper surface (toned ~4% warmer so crisp #FAF5EC brochure/cards pop cleanly)
    fillGradient(ctx, [
      [0, '#F3EDE2'],
      [0.54, '#EAE0CF'],
      [1, '#E0D2BC'],
    ]);

    const dCtx = paper.context;
    dCtx.save();
    // Ultra-subtle architectural drafting hairlines across central study area (no harsh box border)
    dCtx.strokeStyle = 'rgba(137, 121, 105, 0.07)';
    dCtx.lineWidth = 1;
    for (let gx = 92; gx <= 988; gx += 64) {
      dCtx.beginPath();
      dCtx.moveTo(gx, 280);
      dCtx.lineTo(gx, 1240);
      dCtx.stroke();
    }
    for (let gy = 290; gy <= 1220; gy += 64) {
      dCtx.beginPath();
      dCtx.moveTo(75, gy);
      dCtx.lineTo(1005, gy);
      dCtx.stroke();
    }

    // Refined copper corner registration ticks marking the central studio study area (`X: 65..1015, Y: 269..1248`)
    dCtx.strokeStyle = 'rgba(181, 106, 74, 0.24)';
    dCtx.lineWidth = 1.8;
    for (const [cx, cy, dx, dy] of [
      [65, 269, 16, 16],
      [1015, 269, -16, 16],
      [1015, 1248, -16, -16],
      [65, 1248, 16, -16],
    ]) {
      dCtx.beginPath();
      dCtx.moveTo(cx + dx, cy);
      dCtx.lineTo(cx, cy);
      dCtx.lineTo(cx, cy + dy);
      dCtx.stroke();
    }

    // Slim brushed-brass architect's scale bar & copper drafting pen resting cleanly below caption band (`y = 1458..1542`)
    dCtx.fillStyle = '#C39F71';
    dCtx.shadowColor = 'rgba(72, 54, 34, 0.18)';
    dCtx.shadowBlur = 10;
    dCtx.shadowOffsetY = 5;
    dCtx.beginPath();
    dCtx.roundRect(688, 1458, 326, 22, 4);
    dCtx.fill();
    dCtx.shadowColor = 'transparent';
    dCtx.strokeStyle = 'rgba(65, 48, 30, 0.36)';
    dCtx.lineWidth = 1.1;
    for (let rx = 702; rx <= 1000; rx += 12) {
      const tall = (rx - 702) % 48 === 0;
      dCtx.beginPath();
      dCtx.moveTo(rx, 1458);
      dCtx.lineTo(rx, 1458 + (tall ? 10 : 6));
      dCtx.stroke();
    }

    // Diagonal soft sunlight wash matching Scene 1 lighting direction (`{ x: -0.68, y: 0.72 }`)
    const sunBeam = dCtx.createLinearGradient(0, 140, 960, 1480);
    sunBeam.addColorStop(0, 'rgba(255, 249, 236, 0.28)');
    sunBeam.addColorStop(0.58, 'rgba(255, 248, 232, 0.08)');
    sunBeam.addColorStop(1, 'rgba(255, 248, 232, 0)');
    dCtx.fillStyle = sunBeam;
    dCtx.beginPath();
    dCtx.moveTo(0, 140);
    dCtx.lineTo(540, 140);
    dCtx.lineTo(1080, 1140);
    dCtx.lineTo(1080, 1620);
    dCtx.lineTo(0, 600);
    dCtx.closePath();
    dCtx.fill();

    // Subtle slim charcoal & copper drafting pen angled quietly below scale rule
    dCtx.translate(822, 1524);
    dCtx.rotate(-0.11);
    dCtx.shadowColor = 'rgba(72, 54, 34, 0.18)';
    dCtx.shadowBlur = 8;
    dCtx.shadowOffsetY = 4;
    dCtx.fillStyle = '#383A3F';
    dCtx.beginPath();
    dCtx.roundRect(-135, -5.5, 240, 11, 5.5);
    dCtx.fill();
    dCtx.shadowColor = 'transparent';
    dCtx.fillStyle = '#B56A4A';
    dCtx.fillRect(54, -5.5, 16, 11);
    dCtx.fillStyle = '#C99B63';
    dCtx.beginPath();
    dCtx.moveTo(105, -4.5);
    dCtx.lineTo(132, 0);
    dCtx.lineTo(105, 4.5);
    dCtx.closePath();
    dCtx.fill();
    dCtx.restore();

    // Continuous Scene 1 top-left torn paper corner + swaying olive twig & bottom paper border
    drawTopLeftPaperTwig(paper, t);
    drawBottomPaperRidge(paper, t, true);
    return;
  }

  // Scene 1 Exterior Sky
  fillGradient(ctx, [
    [0, AREAS_PALETTE.paperTop],
    [0.54, AREAS_PALETTE.paperMid],
    [1, AREAS_PALETTE.paperLow],
  ]);

  drawTopLeftPaperTwig(paper, t);

  // Sunlit orange-terracotta layered paper sun & cotton clouds (Scene 1)
  if (o.showExteriorSky) {
    cam.layer(paper, 0.05, () => {
      const sunC = { x: 258, y: 515 };
      paper.sheet({ shadow: 8, rim: { color: 'rgba(248, 224, 194, 0.45)', width: 2 }, anchor: sunC }, () => {
        paper.piece(circlePoly(sunC, 66, 30), '#E07B32', { seed: 130, tear: 1.5, shadow: 0, edge: false });
        paper.inside(() => {
          paper.piece(circlePoly({ x: sunC.x + 14, y: sunC.y + 14 }, 54, 24), '#CE6B27', {
            seed: 131,
            tear: 1.3,
            shadow: 0,
            edge: false,
          });
        });
      });

      const c1x = 135 + t * 5.5;
      paper.blob(
        [
          { x: c1x - 125, y: 615 },
          { x: c1x - 70, y: 575 },
          { x: c1x + 10, y: 564 },
          { x: c1x + 82, y: 584 },
          { x: c1x + 135, y: 615 },
        ],
        '#FBF8F3',
        { seed: 132, tear: 1.4, shadow: 9 },
      );

      const c2x = 845 - t * 4.2;
      paper.blob(
        [
          { x: c2x - 145, y: 495 },
          { x: c2x - 75, y: 452 },
          { x: c2x + 18, y: 434 },
          { x: c2x + 95, y: 460 },
          { x: c2x + 150, y: 495 },
        ],
        '#FBF8F3',
        { seed: 133, tear: 1.5, shadow: 9 },
      );
    });
  }

  // Bengaluru skyline: Vidhana Soudha dome, Namma Metro viaduct, right towers & grounded trees with bark trunks
  if (o.showBengaluruSkyline) {
    paper.layer(
      0.94,
      () => {
        cam.layer(paper, 0.18, () => {
          const vctx = paper.context;
          const baseY = 924;

          vctx.save();
          vctx.fillStyle = '#C9B7A0';
          vctx.fillRect(108, baseY - 94, 178, 320);
          vctx.fillRect(92, baseY - 66, 210, 290);
          vctx.fillStyle = '#8C7A65';
          for (let px = 122; px <= 262; px += 16) {
            vctx.fillRect(px, baseY - 62, 5.5, 62);
          }
          vctx.fillStyle = '#DECAB2';
          vctx.beginPath();
          vctx.arc(197, baseY - 110, 30, Math.PI, 0);
          vctx.fill();
          vctx.fillRect(162, baseY - 110, 70, 18);
          vctx.fillStyle = '#998670';
          vctx.fillRect(195.5, baseY - 154, 3, 20);
          for (const sx of [134, 260]) {
            vctx.fillStyle = '#DECAB2';
            vctx.beginPath();
            vctx.arc(sx, baseY - 94, 14, Math.PI, 0);
            vctx.fill();
            vctx.fillRect(sx - 16, baseY - 94, 32, 12);
          }

          const towers: [number, number, number][] = [
            [790, 66, 134],
            [862, 56, 162],
            [926, 52, 118],
          ];
          for (const [tx, tw, th] of towers) {
            vctx.fillStyle = '#C6B9AA';
            vctx.fillRect(tx, baseY - th, tw, th + 230);
            vctx.fillStyle = 'rgba(246, 241, 232, 0.44)';
            for (let wy = baseY - th + 12; wy < baseY - 18; wy += 16) {
              vctx.fillRect(tx + 8, wy, tw - 16, 6);
            }
          }
          vctx.restore();
        });
      },
      'source-over',
      'blur(0.45px)',
    );

    // Mid-distance concrete Namma Metro viaduct + gliding purple/ivory train + grounded park trees with bark trunks
    cam.layer(paper, 0.42, () => {
      const mctx = paper.context;
      const deckY = 964;
      mctx.save();
      mctx.fillStyle = '#BDB09E';
      for (const px of [118, 256]) {
        mctx.fillRect(px - 10, deckY + 14, 20, 225);
        mctx.fillRect(px - 22, deckY + 8, 44, 10);
      }
      mctx.fillStyle = '#D5C9B9';
      mctx.fillRect(58, deckY, 315, 14);
      mctx.fillStyle = '#AF9F8B';
      mctx.fillRect(58, deckY + 12, 315, 4);

      const trainX = 72 + Math.min(72, t * 22);
      const drawCar = (cx: number, lead: boolean) => {
        mctx.fillStyle = '#F5EFE6';
        mctx.beginPath();
        mctx.roundRect(cx, deckY - 30, 96, 30, lead ? [4, 16, 2, 2] : 3);
        mctx.fill();
        mctx.fillStyle = AREAS_PALETTE.metroPurple;
        mctx.fillRect(cx + 2, deckY - 11, lead ? 88 : 92, 9);
        mctx.fillStyle = '#2B2D31';
        for (let wx = cx + 10; wx < cx + 78; wx += 18) {
          mctx.fillRect(wx, deckY - 24, 12, 9);
        }
      };
      drawCar(trainX, false);
      drawCar(trainX + 100, true);
      mctx.restore();

      // Grounded tree trunks + sculpted multi-puff canopies seated onto the avenue border (y = 1215)
      const sway = Math.sin(t * 1.45) * 2.5;
      const drawTree = (tx: number, baseY: number, tr: number, crown: string, hi: string, sd: number) => {
        paper.tube(
          [
            { x: tx, y: baseY },
            { x: tx - 2, y: baseY - tr * 0.9 },
            { x: tx - tr * 0.22, y: baseY - tr * 1.35 },
          ],
          15,
          7,
          '#5B4534',
          { seed: sd, tear: 0.5 },
        );
        paper.tube(
          [
            { x: tx - 2, y: baseY - tr * 0.85 },
            { x: tx + tr * 0.24, y: baseY - tr * 1.3 },
          ],
          10,
          5.5,
          '#5B4534',
          { seed: sd + 1, tear: 0.4 },
        );
        const puffs: [number, number, number, number, string][] = [
          [tx - tr * 0.36, baseY - tr * 1.28, tr * 0.52, tr * 0.44, crown],
          [tx + tr * 0.36, baseY - tr * 1.24, tr * 0.48, tr * 0.4, crown],
          [tx, baseY - tr * 1.56, tr * 0.56, tr * 0.48, hi],
        ];
        puffs.forEach(([px, py, rx, ry, col], pi) => {
          paper.blob(
            [
              { x: px - rx, y: py + ry * 0.25 },
              { x: px - rx * 0.65 + sway * 0.35, y: py - ry * 0.72 },
              { x: px + sway * 0.55, y: py - ry },
              { x: px + rx * 0.65 + sway * 0.35, y: py - ry * 0.68 },
              { x: px + rx, y: py + ry * 0.25 },
            ],
            col,
            { seed: sd + 2 + pi, tear: 1.2, shadow: 7 },
          );
        });
      };

      // Keep left park tree tucked cleanly left so larger walking family silhouettes pop against sunlit stone
      drawTree(104, 1134, 86, '#757E3B', '#929A58', 150);
      drawTree(865, 1138, 86, '#717A38', '#8F9756', 162);
      drawTree(942, 1138, 72, AREAS_PALETTE.sakuraDeep, AREAS_PALETTE.sakuraCoral, 168);
    });
  }

  // Grounded travertine sidewalk + sunlit sandstone Bengaluru street (eliminates floating void)
  if (o.showStreet) {
    cam.layer(paper, 1, v => {
      const curbY = 1132;
      const x0 = v.from - 60;
      const x1 = v.to + 60;
      const scCtx = paper.context;

      // Sidewalk plane beneath apartment plinth (`y = 1132..1216`, safely above `1248`)
      paper.piece(
        [
          { x: x0, y: curbY },
          { x: x1, y: curbY },
          { x: x1, y: curbY + 84 },
          { x: x0, y: curbY + 84 },
        ],
        '#EADBC6',
        { seed: 171, tear: 0.7, shadow: 0, edge: false },
      );
      // Sidewalk stone paver joints
      scCtx.save();
      scCtx.strokeStyle = 'rgba(137, 121, 105, 0.22)';
      scCtx.lineWidth = 1.6;
      for (let sx = Math.floor(x0 / 120) * 120; sx < x1; sx += 120) {
        scCtx.beginPath();
        scCtx.moveTo(sx, curbY);
        scCtx.lineTo(sx - 28, curbY + 84);
        scCtx.stroke();
      }
      scCtx.restore();

      // Raised travertine curb step edge (`y = 1296..1310`)
      paper.piece(
        [
          { x: x0, y: curbY + 84 },
          { x: x1, y: curbY + 84 },
          { x: x1, y: curbY + 98 },
          { x: x0, y: curbY + 98 },
        ],
        '#CBBAA3',
        { seed: 172, tear: 0.6, shadow: 6, edge: false },
      );

      // Warm lower sandstone avenue sweeping cleanly to frame bottom
      const roadGrad = scCtx.createLinearGradient(0, curbY + 98, 0, v.bottom + 140);
      roadGrad.addColorStop(0, '#DFCEB7');
      roadGrad.addColorStop(0.55, '#D2BD9F');
      roadGrad.addColorStop(1, '#C1A787');
      scCtx.fillStyle = roadGrad;
      scCtx.fillRect(x0, curbY + 98, x1 - x0, v.bottom + 140 - (curbY + 98));

      // Grounded avenue surface details below `y = 1248`: curb shadow, crosswalk bars, center lane ticks & dappled tree shade
      scCtx.save();
      const curbShade = scCtx.createLinearGradient(0, curbY + 98, 0, curbY + 132);
      curbShade.addColorStop(0, 'rgba(72, 58, 44, 0.16)');
      curbShade.addColorStop(1, 'rgba(72, 58, 44, 0)');
      scCtx.fillStyle = curbShade;
      scCtx.fillRect(x0, curbY + 98, x1 - x0, 34);

      // Soft warm sandstone avenue paving bands & center dashed road stripe (`y = 1388`)
      scCtx.strokeStyle = 'rgba(137, 121, 105, 0.14)';
      scCtx.lineWidth = 1.6;
      for (const py of [curbY + 215, curbY + 385]) {
        scCtx.beginPath();
        scCtx.moveTo(x0, py);
        scCtx.lineTo(x1, py);
        scCtx.stroke();
      }
      scCtx.fillStyle = 'rgba(246, 241, 232, 0.56)';
      for (let dx = -20; dx < V_W + 60; dx += 118) {
        scCtx.beginPath();
        scCtx.roundRect(dx, curbY + 258, 66, 9, 3);
        scCtx.fill();
      }

      // Soft angled morning tree/building shadows across lower-left and lower-right roadway
      scCtx.fillStyle = 'rgba(84, 68, 52, 0.08)';
      scCtx.beginPath();
      scCtx.ellipse(250, curbY + 190, 210, 44, -0.06, 0, Math.PI * 2);
      scCtx.ellipse(860, curbY + 175, 220, 46, 0.05, 0, Math.PI * 2);
      scCtx.fill();
      scCtx.restore();

      // Right-boulevard landscaped travertine planter island with lush olive shrubs (`y = 1475..1560`, outside safe box)
      paper.sheet({ shadow: 10, rim: { color: 'rgba(255, 248, 236, 0.42)', width: 1.6 }, anchor: { x: 820, y: 1515 } }, () => {
        paper.piece(
          [
            { x: 590, y: 1492 },
            { x: 1120, y: 1476 },
            { x: 1120, y: 1544 },
            { x: 572, y: 1548 },
          ],
          '#DFCEB8',
          { seed: 174, tear: 0.7, shadow: 0, edge: false },
        );
        const shrubMounds: [number, number, number, number, string][] = [
          [660, 1496, 68, 34, '#727B39'],
          [765, 1488, 76, 42, '#88914E'],
          [878, 1492, 72, 36, '#767F3C'],
          [985, 1484, 78, 44, '#929B58'],
        ];
        shrubMounds.forEach(([sx, sy, rx, ry, col], si) => {
          paper.blob(
            [
              { x: sx - rx, y: sy + 14 },
              { x: sx - rx * 0.65, y: sy - ry * 0.75 },
              { x: sx, y: sy - ry },
              { x: sx + rx * 0.68, y: sy - ry * 0.7 },
              { x: sx + rx, y: sy + 14 },
            ],
            col,
            { seed: 180 + si, tear: 1.1, shadow: 6 },
          );
        });
      });

      // Match reference bottom composition (`media_1796820048054`): layered olive paper-cut park hills + deckled ivory edge
      drawBottomPaperRidge(paper, t, false);
    });

    // Subtle soft-blurred near-foreground olive botanical silhouette in extreme lower-right for multi-plane parallax
    paper.layer(
      0.55,
      () => {
        cam.layer(paper, 1.24, () => {
          const swayFg = Math.sin(t * 1.3) * 4;
          paper.blob(
            [
              { x: 960, y: 1840 },
              { x: 1020 + swayFg, y: 1742 },
              { x: 1125 + swayFg, y: 1705 },
              { x: 1165, y: 1865 },
            ],
            '#6E7837',
            { seed: 189, tear: 1.4, shadow: 8 },
          );
        });
      },
      'source-over',
      'blur(3px)',
    );
  }
}

export function scalePoly(pts: V[], center: V, s: number): V[] {
  return pts.map(p => ({ x: center.x + (p.x - center.x) * s, y: center.y + (p.y - center.y) * s }));
}

/**
 * Crisp unboxed editorial `acre&key` wordmark 50% larger (`45px`) in Obsidian Black (`#2B2D31`),
 * Josefin Sans weight 400, pinned to the mobile-safe upper-right rail (`y = 224`, below mobile nav UI
 * & outside the `[65..1015, 269..1248]` central hero safe box) with a subtle ivory readability halo.
 */
export function drawSafeAreaBrandMark(ctx: CanvasRenderingContext2D): void {
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = '400 45px "Josefin Sans", Manrope, sans-serif';
  ctx.fillStyle = AREAS_PALETTE.charcoal; // Obsidian Black #2B2D31
  const tracking = 2.4;
  const word = 'acre&key';
  const chars = [...word];
  const widths = chars.map(ch => ctx.measureText(ch).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + tracking * (chars.length - 1);
  let wx = 1005 - totalW;
  const wy = 224;
  // Subtle warm paper readability halo guarantees high contrast on every mobile screen
  ctx.shadowColor = 'rgba(246, 241, 232, 0.85)';
  ctx.shadowBlur = 10;
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, wx, wy);
    wx += widths[idx] + tracking;
  });
  ctx.restore();
}
