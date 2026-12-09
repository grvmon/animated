import { type Paper, type V, clamp, lerpV, smoothstep } from '../../src';
import { AREAS_PALETTE } from './backdrop';

export interface EditorialAptOpts {
  frontW?: number;
  sideW?: number;
  height?: number;
  /** Highlight a single individual apartment unit (dimming other storeys subtly). */
  focusUnit?: boolean;
  /** Progress 0..1 of the unit focus dim veil. */
  focusDim?: number;
  seed: number;
}

/**
 * 3/4 Isometric Bengaluru Luxury Residence (`drawEditorialApartment`):
 * Pure layered paper architecture (zero text/plaques) matching the reference illustration
 * continuously across Scene 1 and Scene 2's open brochure.
 */
export function drawEditorialApartment(paper: Paper, cornerBase: V, o: EditorialAptOpts): void {
  const fw = o.frontW ?? 340;
  const sw = o.sideW ?? 155;
  const h = o.height ?? 445;

  const flBL = { x: cornerBase.x - fw, y: cornerBase.y - 22 };
  const flBR = { x: cornerBase.x, y: cornerBase.y };
  const flTL = { x: cornerBase.x - fw, y: cornerBase.y - h * 0.85 };
  const flTR = { x: cornerBase.x, y: cornerBase.y - h };

  const sideBR = { x: cornerBase.x + sw, y: cornerBase.y - 32 };
  const sideTR = { x: cornerBase.x + sw, y: cornerBase.y - h * 0.87 };

  const fMap = (u: number, v: number): V => lerpV(lerpV(flTL, flTR, u), lerpV(flBL, flBR, u), v);
  const sMap = (u: number, v: number): V => lerpV(lerpV(flTR, sideTR, u), lerpV(flBR, sideBR, u), v);

  const phTL = fMap(0.14, -0.065);
  const phTR = fMap(0.98, -0.065);
  const phSR = lerpV(flTR, sideTR, 0.72);
  const phTopSR = { x: phSR.x, y: phTR.y + (sideTR.y - flTR.y) * 0.72 };

  paper.sheet(
    {
      shadow: 16,
      rim: { color: 'rgba(255, 250, 242, 0.7)', width: 2.8 },
      shade: { color: 'rgba(43, 45, 49, 0.2)', width: 12 },
      anchor: cornerBase,
    },
    () => {
      // Main sandstone front & shaded return wall
      paper.piece([flTL, flTR, flBR, flBL], AREAS_PALETTE.sandstone, { seed: o.seed, tear: 0.85, shadow: 0, edge: false });
      paper.piece([flTR, sideTR, sideBR, flBR], AREAS_PALETTE.sandstoneShade, { seed: o.seed + 1, tear: 0.85, shadow: 0, edge: false });

      // Stepped penthouse floor
      paper.piece([phTL, phTR, fMap(0.98, 0.005), fMap(0.14, 0.005)], '#E6D5BE', { seed: o.seed + 2, tear: 0.75, shadow: 0, edge: false });
      paper.piece([phTR, phTopSR, { x: phSR.x, y: phSR.y + 4 }, flTR], '#C4B199', { seed: o.seed + 3, tear: 0.75, shadow: 0, edge: false });

      // Penthouse cantilevered warm cornice soffit
      paper.piece(
        [
          { x: phTL.x - 10, y: phTL.y + 3 },
          { x: phTR.x + 8, y: phTR.y - 4 },
          { x: phTR.x + 8, y: phTR.y + 6 },
          { x: phTL.x - 10, y: phTL.y + 11 },
        ],
        '#D79A66',
        { seed: o.seed + 4, tear: 0.65, shadow: 0, edge: false },
      );

      paper.inside(() => {
        const ictx = paper.context;

        // Penthouse glass band + rooftop olive hedge
        const phGlass = [fMap(0.18, -0.05), fMap(0.94, -0.05), fMap(0.94, 0.0), fMap(0.18, 0.0)];
        paper.piece(phGlass, '#242322', { seed: o.seed + 5, tear: 0.35, edge: false, shadow: 0 });
        ictx.save();
        ictx.fillStyle = '#757E43';
        for (let k = 0; k < 8; k++) {
          const gp = fMap(0.2 + k * 0.095, -0.01);
          ictx.beginPath();
          ictx.ellipse(gp.x, gp.y, fw * 0.025, fw * 0.014, 0, Math.PI, Math.PI * 2);
          ictx.fill();
        }
        ictx.restore();

        // Central ribbed copper-timber core spine spanning all 14 storeys cleanly
        paper.piece(
          [fMap(0.455, 0.02), fMap(0.545, 0.02), fMap(0.545, 0.885), fMap(0.455, 0.885)],
          AREAS_PALETTE.timberCore,
          { seed: o.seed + 10, tear: 0.4, edge: false, shadow: 0 },
        );
        ictx.save();
        ictx.strokeStyle = 'rgba(43, 30, 22, 0.42)';
        ictx.lineWidth = Math.max(1, fw * 0.0045);
        for (let ru = 0.468; ru <= 0.535; ru += 0.021) {
          const t0 = fMap(ru, 0.022);
          const b0 = fMap(ru, 0.88);
          ictx.beginPath();
          ictx.moveTo(t0.x, t0.y);
          ictx.lineTo(b0.x, b0.y);
          ictx.stroke();
        }
        ictx.restore();

        // 14 luxury residential storeys cleanly stacked (`v: 0.025..0.885`)
        const rows = 14;
        const dim = clamp(o.focusDim ?? 0);
        const stepV = 0.86 / rows;
        for (let r = 0; r < rows; r++) {
          const vTop = 0.026 + r * stepV;
          const vBot = vTop + stepV * 0.78;
          const wings: [number, number][] = [
            [0.06, 0.405],
            [0.595, 0.94],
          ];
          for (const [u0, u1] of wings) {
            const isTargetUnit = o.focusUnit && r === 7 && u0 > 0.5;
            const p0 = fMap(u0, vTop);
            const p1 = fMap(u1, vTop);
            const p2 = fMap(u1, vBot);
            const p3 = fMap(u0, vBot);

            ictx.save();
            // Crisp dark suite opening with left travertine jamb & warm copper balcony side wall
            ictx.fillStyle = '#242322';
            ictx.beginPath();
            ictx.moveTo(p0.x, p0.y);
            ictx.lineTo(p1.x, p1.y);
            ictx.lineTo(p2.x, p2.y);
            ictx.lineTo(p3.x, p3.y);
            ictx.closePath();
            ictx.fill();

            const j1 = fMap(u0 + 0.055, vTop + 0.004);
            const j2 = fMap(u0 + 0.055, vBot);
            ictx.fillStyle = '#CEBA9F';
            ictx.beginPath();
            ictx.moveTo(p0.x, p0.y);
            ictx.lineTo(j1.x, j1.y);
            ictx.lineTo(j2.x, j2.y);
            ictx.lineTo(p3.x, p3.y);
            ictx.closePath();
            ictx.fill();

            const c0 = fMap(u0 + 0.055, vTop + 0.004);
            const c1 = fMap(u0 + 0.16, vTop + 0.004);
            const c2 = fMap(u0 + 0.16, vBot - 0.008);
            const c3 = fMap(u0 + 0.055, vBot - 0.008);
            ictx.fillStyle = '#BD6D3D';
            ictx.beginPath();
            ictx.moveTo(c0.x, c0.y);
            ictx.lineTo(c1.x, c1.y);
            ictx.lineTo(c2.x, c2.y);
            ictx.lineTo(c3.x, c3.y);
            ictx.closePath();
            ictx.fill();

            if ((r + (u0 > 0.5 ? 1 : 0)) % 3 === 0) {
              const g0 = fMap(u0 + 0.16, vTop + 0.008);
              const g1 = fMap(u1 - 0.03, vTop + 0.008);
              const g2 = fMap(u1 - 0.03, vBot - 0.012);
              const g3 = fMap(u0 + 0.16, vBot - 0.012);
              ictx.fillStyle = 'rgba(217, 173, 120, 0.34)';
              ictx.beginPath();
              ictx.moveTo(g0.x, g0.y);
              ictx.lineTo(g1.x, g1.y);
              ictx.lineTo(g2.x, g2.y);
              ictx.lineTo(g3.x, g3.y);
              ictx.closePath();
              ictx.fill();
            }

            // Frosted balcony glass balustrade + potted greenery dot
            const r0 = fMap(u0, vBot - stepV * 0.24);
            const r1 = fMap(u1, vBot - stepV * 0.24);
            ictx.fillStyle = 'rgba(245, 240, 232, 0.32)';
            ictx.beginPath();
            ictx.moveTo(r0.x, r0.y);
            ictx.lineTo(r1.x, r1.y);
            ictx.lineTo(p2.x, p2.y);
            ictx.lineTo(p3.x, p3.y);
            ictx.closePath();
            ictx.fill();
            ictx.strokeStyle = '#7C6E5E';
            ictx.lineWidth = Math.max(0.8, fw * 0.0038);
            ictx.beginPath();
            ictx.moveTo(r0.x, r0.y);
            ictx.lineTo(r1.x, r1.y);
            ictx.stroke();

            // Potted plant specks along alternate rails
            if (fw > 200) {
              for (const pu of [u0 + 0.1, u1 - 0.085]) {
                const bp = fMap(pu, vBot - stepV * 0.22);
                ictx.fillStyle = '#757E43';
                ictx.beginPath();
                ictx.ellipse(bp.x, bp.y, fw * 0.022, Math.max(2.5, h * 0.007), 0, Math.PI, Math.PI * 2);
                ictx.fill();
              }
            }

            // Warm highlight on selected suite #7 vs subtle dimming on adjacent apartments
            if (o.focusUnit && dim > 0.04) {
              if (isTargetUnit) {
                ictx.fillStyle = `rgba(255, 224, 178, ${0.26 * dim})`;
                ictx.beginPath();
                ictx.moveTo(p0.x, p0.y);
                ictx.lineTo(p1.x, p1.y);
                ictx.lineTo(p2.x, p2.y);
                ictx.lineTo(p3.x, p3.y);
                ictx.closePath();
                ictx.fill();
              } else {
                ictx.fillStyle = `rgba(43, 45, 49, ${0.34 * dim})`;
                ictx.beginPath();
                ictx.moveTo(p0.x, p0.y);
                ictx.lineTo(p1.x, p1.y);
                ictx.lineTo(p2.x, p2.y);
                ictx.lineTo(p3.x, p3.y);
                ictx.closePath();
                ictx.fill();
              }
            }
            ictx.restore();
          }
        }

        // Right return elevation 14 narrow architectural slit windows
        for (let sr = 0; sr < 14; sr++) {
          const sv0 = 0.03 + sr * stepV;
          const sv1 = sv0 + stepV * 0.56;
          const w0 = sMap(0.62, sv0);
          const w1 = sMap(0.76, sv0);
          const w2 = sMap(0.76, sv1);
          const w3 = sMap(0.62, sv1);
          ictx.save();
          ictx.fillStyle = '#2C2B29';
          ictx.beginPath();
          ictx.moveTo(w0.x, w0.y);
          ictx.lineTo(w1.x, w1.y);
          ictx.lineTo(w2.x, w2.y);
          ictx.lineTo(w3.x, w3.y);
          ictx.closePath();
          ictx.fill();
          ictx.restore();
        }

        // Ground lobby atrium opening & warm glass core (`v: 0.905..1.0`)
        const d0 = fMap(0.39, 0.905);
        const d1 = fMap(0.68, 0.905);
        const d2 = fMap(0.68, 1.0);
        const d3 = fMap(0.39, 1.0);
        paper.piece([d0, d1, d2, d3], '#242322', { seed: o.seed + 80, tear: 0.35, edge: false, shadow: 0 });
        ictx.save();
        ictx.fillStyle = AREAS_PALETTE.windowAmber;
        const g0 = fMap(0.47, 0.918);
        const g1 = fMap(0.6, 0.918);
        const g2 = fMap(0.6, 0.992);
        const g3 = fMap(0.47, 0.992);
        ictx.beginPath();
        ictx.moveTo(g0.x, g0.y);
        ictx.lineTo(g1.x, g1.y);
        ictx.lineTo(g2.x, g2.y);
        ictx.lineTo(g3.x, g3.y);
        ictx.closePath();
        ictx.fill();
        ictx.restore();
      });
    },
  );

  // Projecting copper entrance portico canopy cleanly seated above lobby podium
  paper.piece(
    [
      { x: fMap(0.35, 0.885).x - 8, y: fMap(0.35, 0.885).y },
      { x: fMap(0.73, 0.885).x + 6, y: fMap(0.73, 0.885).y - 3 },
      { x: fMap(0.73, 0.91).x + 6, y: fMap(0.73, 0.91).y - 1 },
      { x: fMap(0.35, 0.91).x - 8, y: fMap(0.35, 0.91).y + 3 },
    ],
    AREAS_PALETTE.terracotta,
    { seed: o.seed + 95, tear: 0.6, shadow: 8 },
  );

  // Flanking sandstone compound planters & sculpted olive shrubs
  paper.piece(
    [
      { x: flBL.x - 14, y: flBL.y + 5 },
      { x: flBL.x - 14, y: flBL.y - 28 },
      { x: fMap(0.34, 0.94).x, y: fMap(0.34, 0.94).y },
      { x: fMap(0.34, 1.0).x, y: fMap(0.34, 1.0).y + 5 },
    ],
    '#DFCEB6',
    { seed: o.seed + 101, tear: 0.7, shadow: 6 },
  );
  paper.piece(
    [
      { x: fMap(0.74, 1.0).x, y: fMap(0.74, 1.0).y + 5 },
      { x: fMap(0.74, 0.935).x, y: fMap(0.74, 0.935).y },
      { x: sideBR.x + 10, y: sideBR.y - 30 },
      { x: sideBR.x + 10, y: sideBR.y + 5 },
    ],
    '#D4C1A7',
    { seed: o.seed + 102, tear: 0.7, shadow: 6 },
  );

  const bushSpots: [number, number, number, string][] = [
    [flBL.x + fw * 0.08, flBL.y - h * 0.036, fw * 0.1, '#7C8547'],
    [flBL.x + fw * 0.21, flBL.y - h * 0.04, fw * 0.085, '#959C64'],
    [fMap(0.84, 0.935).x, fMap(0.84, 0.935).y - 4, fw * 0.115, '#6E773B'],
    [sideBR.x - sw * 0.2, sideBR.y - h * 0.035, fw * 0.105, '#8A9356'],
  ];
  bushSpots.forEach(([bx, by, br, col], bi) => {
    paper.blob(
      [
        { x: bx - br, y: by + br * 0.25 },
        { x: bx - br * 0.72, y: by - br * 0.65 },
        { x: bx, y: by - br * 0.82 },
        { x: bx + br * 0.72, y: by - br * 0.6 },
        { x: bx + br, y: by + br * 0.25 },
      ],
      col,
      { seed: o.seed + 115 + bi, tear: 1.0, shadow: 5 },
    );
  });
}

export interface NestedShellOpts {
  innerU: number;
  midU: number;
  outerU: number;
  outerPulse?: number;
  frontW?: number;
  sideW?: number;
  height?: number;
}

/**
 * Three nested stepped 3/4 isometric paper boundary frames behind the hero building:
 * 1) Inner terracotta (`#C65D3B`)
 * 2) Middle muted slate blue (`#486679`)
 * 3) Outer olive green (`#78823A`)
 */
/**
 * Scene 1 Revision: Three nested 3/4 perspective measurement outlines radiating around
 * ONE individual apartment suite on the middle-right bay (not the entire building):
 * 1) Inner terracotta outline (Carpet Area)
 * 2) Middle muted slate-blue outline (Built-Up Area)
 * 3) Outer olive-green outline (Super Built-Up Area)
 */
export function drawNestedBuildingShells(paper: Paper, cornerBase: V, o: NestedShellOpts): void {
  const fw = o.frontW ?? 340;
  const h = o.height ?? 445;

  const flBL = { x: cornerBase.x - fw, y: cornerBase.y - 22 };
  const flBR = { x: cornerBase.x, y: cornerBase.y };
  const flTL = { x: cornerBase.x - fw, y: cornerBase.y - h * 0.85 };
  const flTR = { x: cornerBase.x, y: cornerBase.y - h };
  const fMap = (u: number, v: number): V => lerpV(lerpV(flTL, flTR, u), lerpV(flBL, flBR, u), v);

  // Target individual apartment suite on floor #7 (r = 7 out of 14 floors)
  const stepV = 0.86 / 14;
  const u0 = 0.57;
  const u1 = 0.96;
  const v0 = 0.024 + 7 * stepV;
  const v1 = v0 + stepV * 0.82;
  const suiteCenter = fMap((u0 + u1) * 0.5, (v0 + v1) * 0.5);

  const specs: { padU: number; padV: number; u: number; col: string; w: number; pulse?: number }[] = [
    { padU: 0.115, padV: 0.056, u: clamp(o.outerU), col: AREAS_PALETTE.oliveGreen, w: 6.0, pulse: o.outerPulse },
    { padU: 0.064, padV: 0.032, u: clamp(o.midU), col: AREAS_PALETTE.slateBlue, w: 5.5 },
    { padU: 0.015, padV: 0.008, u: clamp(o.innerU), col: AREAS_PALETTE.terracotta, w: 5.0 },
  ];

  const ctx = paper.context;
  for (const s of specs) {
    if (s.u <= 0.02) continue;
    const anim = smoothstep(0, 1, s.u);
    const pg = s.pulse ? 1 + Math.sin(s.pulse * Math.PI) * 0.04 : 1;
    const p0 = fMap(u0 - s.padU, v0 - s.padV);
    const p1 = fMap(u1 + s.padU, v0 - s.padV);
    const p2 = fMap(u1 + s.padU, v1 + s.padV);
    const p3 = fMap(u0 - s.padU, v1 + s.padV);
    const ring = [p0, p1, p2, p3].map(p => lerpV(suiteCenter, p, (0.78 + 0.22 * anim) * pg));

    ctx.save();
    ctx.globalAlpha = clamp(anim * 1.15);
    // Soft elevation shadow behind the floating measurement frame
    ctx.shadowColor = 'rgba(25, 28, 32, 0.36)';
    ctx.shadowBlur = 10 + (s.pulse ?? 0) * 8;
    ctx.shadowOffsetY = 4;
    // Soft translucent tinted fill inside outer/mid boundaries showing step growth
    ctx.fillStyle =
      s.col === AREAS_PALETTE.oliveGreen
        ? `rgba(120, 130, 58, ${0.18 + (s.pulse ?? 0) * 0.14})`
        : s.col === AREAS_PALETTE.slateBlue
          ? 'rgba(72, 102, 121, 0.16)'
          : 'rgba(198, 93, 59, 0.14)';
    ctx.beginPath();
    ring.forEach((p, idx) => (idx ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath();
    ctx.fill();

    // Crisp outer rim highlight + thick colored cardstock perimeter band
    ctx.strokeStyle = 'rgba(255, 248, 232, 0.9)';
    ctx.lineWidth = s.w + 3;
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = s.col;
    ctx.lineWidth = s.w;
    ctx.stroke();
    ctx.restore();
  }
}

export interface FloorPlanOpts {
  /** 0..1 furniture & fixture reveal inside rooms. */
  furniture?: number;
  /** 0..1 warm terracotta carpet-area fill covering internal floor + internal walls. */
  carpet?: number;
  /** 0..1 horizontal animated sweep progress of the terracotta highlight (Scene 3). */
  carpetSweep?: number;
  /** 0..1 subtle bright pulse on internal partition walls ("Internal walls count"). */
  internalWallPulse?: number;
  /** 0..1 fades balcony & external structural walls to muted cool grey (#B8AFA4). */
  excludeGrey?: number;
  /** 0..1 two crisp terracotta cross marks placed directly on excluded balcony & outer wall. */
  excludeCross?: number;
  /** 0..1 converts external walls + balcony into slate-blue Built-Up layer (no outer picture frame). */
  builtUp?: number;
  /** 0..1 unfolds surrounding 4-unit floor corridor, 2 lifts & staircase with olive proportionate share. */
  superBuiltUp?: number;
  /** 0..1 Scene 7 caution rim gleam on non-usable dead-space margins (built-up / common). */
  deadSpaceGlow?: number;
  /** True for miniature scales (< 0.45) to skip ultra-fine hairlines while keeping clean geometry. */
  miniature?: boolean;
  /** Highlight Carpet Area floor border crispest at end of Scene 7. */
  heroLift?: number;
  /** Optional callback to render top-down animated family & neighbor figures inside plan space. */
  renderActors?: () => void;
  seed?: number;
}

function lerpHexColor(a: string, b: string, u: number): string {
  const t = clamp(u);
  if (t <= 0) return a;
  if (t >= 1) return b;
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const r = Math.round(((pa >> 16) & 255) * (1 - t) + ((pb >> 16) & 255) * t);
  const g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t);
  const bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t);
  return `#${((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1)}`;
}

/**
 * Canonical 2BHK top-down architectural floor plan (`drawCanonicalFloorPlan`):
 * Shared single geometric source of truth across Scenes 2, 3, 4, 5, 6, and 7.
 * Base extent is roughly 480×380 centered at `center`, or ~1360×880 when `superBuiltUp > 0`.
 */
export function drawCanonicalFloorPlan(
  paper: Paper,
  center: V,
  scale: number,
  o: FloorPlanOpts,
): void {
  const ctx = paper.context;
  const seed = o.seed ?? 400;
  const mini = Boolean(o.miniature);
  const furnU = clamp(o.furniture ?? 1);
  const carpetU = clamp(o.carpet ?? 0);
  const carpetSweep = clamp(o.carpetSweep ?? 1);
  const wallPulse = clamp(o.internalWallPulse ?? 0);
  const exGrey = clamp(o.excludeGrey ?? 0);
  const exCross = clamp(o.excludeCross ?? 0);
  const builtU = clamp(o.builtUp ?? 0);
  const superU = clamp(o.superBuiltUp ?? 0);
  const deadGlow = clamp(o.deadSpaceGlow ?? 0);
  const heroLift = clamp(o.heroLift ?? 0);

  ctx.save();
  ctx.translate(center.x, center.y);
  ctx.scale(scale, scale);

  // Local architectural coordinate system centered on the flat: [-240..+240, -190..+190]
  // North corridor wall y = -190; Living + Dining [-222..-22, -172..+102]; Balcony [-222..-22, +118..+184]
  // Kitchen [-14..+98, -172..-52]; Bed 2 [+104..+222, -172..-14]; Bath 1 [+104..+222, -8..+48]
  // Bath 2 [-14..+62, +54..+172]; Master Bed [+68..+222, +54..+172]

  // 1. SUPER BUILT-UP OUTER LAYER (Scene 6 & Scene 7 card #3): Multi-unit floor plate + corridor + lifts + stairs
  if (superU > 0.02) {
    const ext = smoothstep(0, 1, superU);
    const drawUnitWing = (ux: number, uy: number, uw: number, uh: number, sOff: number, doorAtTop: boolean) => {
      paper.piece(
        [
          { x: ux, y: uy },
          { x: ux + uw, y: uy },
          { x: ux + uw, y: uy + uh },
          { x: ux, y: uy + uh },
        ],
        '#F2EAE0',
        { seed: seed + sOff, tear: mini ? 0.5 : 1.0, shadow: 6, edge: true },
      );
      // Quiet internal walls, doorway opening into corridor & pale furniture silhouettes on neighboring flats
      const wCtx = paper.context;
      wCtx.save();
      wCtx.strokeStyle = '#C9BCA9';
      wCtx.lineWidth = mini ? 2 : 3.5;
      wCtx.strokeRect(ux + 12, uy + 12, uw - 24, uh - 24);
      // Partition line inside neighbor flat
      wCtx.fillStyle = '#D9CCBA';
      wCtx.fillRect(ux + uw * 0.48, uy + 12, 4, uh - 24);
      wCtx.fillRect(ux + 12, uy + uh * 0.48, uw * 0.48 - 12, 4);
      // Soft cream miniature bed & sofa volumes inside neighbor units
      wCtx.fillStyle = '#E5D8C7';
      wCtx.fillRect(ux + 28, uy + 28, uw * 0.28, uh * 0.24);
      wCtx.fillRect(ux + uw * 0.56, uy + uh * 0.38, uw * 0.3, uh * 0.42);
      // Corridor doorway cut + quarter-circle swing arc linking neighbor flat to shared olive hall
      const dx = ux + uw * 0.42;
      const dy = doorAtTop ? uy : uy + uh - 14;
      wCtx.fillStyle = '#EFE6D8';
      wCtx.fillRect(dx, dy, 36, 14);
      wCtx.strokeStyle = 'rgba(137, 121, 105, 0.55)';
      wCtx.lineWidth = 1.6;
      wCtx.beginPath();
      wCtx.arc(dx, doorAtTop ? uy + 12 : uy + uh - 12, 32, doorAtTop ? 0 : -Math.PI * 0.5, doorAtTop ? Math.PI * 0.5 : 0);
      wCtx.stroke();
      wCtx.restore();
    };

    paper.layer(ext, () => {
      if (mini) {
        // Scene 7 Row 3: identical plan + pale sage shared wing + olive-green proportionate corner slice
        const sBox: V[] = [
          { x: -242, y: -332 },
          { x: 242, y: -332 },
          { x: 242, y: 192 },
          { x: -242, y: 192 },
        ];
        paper.piece(sBox, '#CED4AF', { seed: seed + 11, tear: 0.75, shadow: 10 });
        const oCtx = paper.context;
        oCtx.save();
        // Proportionate olive-green fractional share zone fanning from our unit's doorway (x=10..54) into 1/4 of lifts/stairs
        oCtx.fillStyle = AREAS_PALETTE.oliveGreen;
        oCtx.beginPath();
        oCtx.moveTo(-24, -190);
        oCtx.lineTo(135, -190);
        oCtx.lineTo(175, -330);
        oCtx.lineTo(-92, -330);
        oCtx.closePath();
        oCtx.fill();

        // Lift shafts & stairs geometry in top shared band
        oCtx.fillStyle = '#4B5222';
        oCtx.fillRect(-150, -308, 74, 72);
        oCtx.fillRect(-62, -308, 74, 72);
        oCtx.strokeStyle = '#E8DFCE';
        oCtx.lineWidth = 3.2;
        for (const lx of [-150, -62]) {
          oCtx.strokeRect(lx + 4, -304, 66, 64);
          oCtx.beginPath();
          oCtx.moveTo(lx + 6, -302);
          oCtx.lineTo(lx + 68, -242);
          oCtx.moveTo(lx + 68, -302);
          oCtx.lineTo(lx + 6, -242);
          oCtx.stroke();
        }
        oCtx.fillStyle = '#F2EAE0';
        oCtx.fillRect(36, -304, 128, 66);
        oCtx.strokeStyle = '#535B27';
        oCtx.lineWidth = 2.8;
        for (let sx = 48; sx <= 152; sx += 16) {
          oCtx.beginPath();
          oCtx.moveTo(sx, -304);
          oCtx.lineTo(sx, -238);
          oCtx.stroke();
        }
        if (deadGlow > 0.05) {
          oCtx.strokeStyle = `rgba(214, 108, 68, ${deadGlow * 0.65})`;
          oCtx.lineWidth = 5;
          oCtx.strokeRect(-242, -332, 484, 524);
        }
        oCtx.restore();
      } else {
        // Scene 6 whole-floor unfolded residential plate framed cleanly within [-535..+535]
        const wingSlide = (1 - ext) * 150;
        // Grounded floor-plate base tray framing all 5 units + shared lobby cleanly inside safe desk mat
        paper.piece(
          [
            { x: -552 + wingSlide * 0.4, y: -582 },
            { x: 552 - wingSlide * 0.4, y: -582 },
            { x: 552 - wingSlide * 0.4, y: 212 },
            { x: -552 + wingSlide * 0.4, y: 212 },
          ],
          '#EDE3D3',
          { seed: seed + 9, tear: 1.0, shadow: 14, edge: true },
        );
        drawUnitWing(-532 + wingSlide, -190, 265, 340, 12, true);  // West neighbor flat
        drawUnitWing(267 - wingSlide, -190, 265, 340, 13, true);   // East neighbor flat
        drawUnitWing(-532 + wingSlide, -565, 265, 225, 14, false); // NW neighbor flat
        drawUnitWing(267 - wingSlide, -565, 265, 225, 15, false);  // NE neighbor flat

        // Shared horizontal corridor & central lift lobby / stair core:
        paper.sheet(
          {
            shadow: 16,
            rim: { color: 'rgba(248, 244, 228, 0.72)', width: 3.5 },
            shade: { color: 'rgba(35, 38, 20, 0.2)', width: 10 },
            anchor: { x: 0, y: -270 },
          },
          () => {
            paper.piece(
              [
                { x: -532 + wingSlide, y: -326 },
                { x: 532 - wingSlide, y: -326 },
                { x: 532 - wingSlide, y: -194 },
                { x: -532 + wingSlide, y: -194 },
              ],
              '#CBD1AF',
              { seed: seed + 16, tear: 1.1, shadow: 0, edge: false },
            );
            paper.piece(
              [
                { x: -238, y: -565 + wingSlide * 0.5 },
                { x: 238, y: -565 + wingSlide * 0.5 },
                { x: 238, y: -324 },
                { x: -238, y: -324 },
              ],
              '#D4DAB9',
              { seed: seed + 17, tear: 1.1, shadow: 0, edge: false },
            );

            paper.inside(() => {
              const sCtx = paper.context;
              sCtx.save();

              // Proportionate olive-green fractional share zone fanning cleanly from our apartment's north door
              sCtx.fillStyle = AREAS_PALETTE.oliveGreen;
              sCtx.beginPath();
              sCtx.moveTo(-45, -194);
              sCtx.lineTo(118, -194);
              sCtx.lineTo(192, -326);
              sCtx.lineTo(192, -410);
              sCtx.lineTo(-105, -410);
              sCtx.lineTo(-105, -326);
              sCtx.closePath();
              sCtx.fill();

              // Diagonal hatched architectural pattern inside the proportionate olive zone + dashed boundary
              sCtx.strokeStyle = 'rgba(248, 244, 228, 0.28)';
              sCtx.lineWidth = 2;
              for (let hx = -130; hx <= 220; hx += 22) {
                sCtx.beginPath();
                sCtx.moveTo(hx, -412);
                sCtx.lineTo(hx + 68, -194);
                sCtx.stroke();
              }
              sCtx.strokeStyle = '#4B5322';
              sCtx.lineWidth = 3;
              sCtx.setLineDash([10, 6]);
              sCtx.beginPath();
              sCtx.moveTo(-45, -196);
              sCtx.lineTo(-105, -326);
              sCtx.lineTo(-105, -410);
              sCtx.lineTo(192, -410);
              sCtx.lineTo(192, -326);
              sCtx.lineTo(118, -196);
              sCtx.stroke();
              sCtx.setLineDash([]);

              // Visible connecting path link & subtle circulation traces from north entrance (10..54, -194) to lifts & stairs
              sCtx.fillStyle = AREAS_PALETTE.terracotta;
              sCtx.fillRect(10, -206, 44, 14);
              sCtx.strokeStyle = 'rgba(246, 241, 232, 0.45)';
              sCtx.lineWidth = 2.4;
              sCtx.setLineDash([6, 6]);
              sCtx.beginPath();
              sCtx.moveTo(32, -214);
              sCtx.lineTo(32, -310);
              sCtx.lineTo(-105, -395);
              sCtx.moveTo(32, -310);
              sCtx.lineTo(105, -395);
              sCtx.stroke();
              sCtx.setLineDash([]);

              // Dual elevator shafts with dark cores & crossed steel-cable braces
              for (const lx of [-195, -92]) {
                sCtx.fillStyle = '#333822';
                sCtx.fillRect(lx, -525, 84, 98);
                sCtx.strokeStyle = '#EDE6D4';
                sCtx.lineWidth = 3;
                sCtx.strokeRect(lx + 4, -521, 76, 90);
                sCtx.beginPath();
                sCtx.moveTo(lx + 6, -519);
                sCtx.lineTo(lx + 78, -433);
                sCtx.moveTo(lx + 78, -519);
                sCtx.lineTo(lx + 6, -433);
                sCtx.stroke();
              }

              // Dual-flight architectural staircase with directional arrow rail
              sCtx.fillStyle = '#F2EAE0';
              sCtx.fillRect(28, -530, 174, 114);
              sCtx.strokeStyle = '#535B27';
              sCtx.lineWidth = 2.6;
              sCtx.strokeRect(28, -530, 174, 114);
              sCtx.fillStyle = '#626B2F';
              sCtx.fillRect(28, -478, 174, 10);
              for (let sx = 46; sx <= 186; sx += 18) {
                sCtx.beginPath();
                sCtx.moveTo(sx, -530);
                sCtx.lineTo(sx, -478);
                sCtx.moveTo(sx, -468);
                sCtx.lineTo(sx, -416);
                sCtx.stroke();
              }
              // Lobby waiting lounge bench + potted palms
              sCtx.fillStyle = '#B5AE88';
              sCtx.fillRect(-195, -396, 80, 34);
              sCtx.fillStyle = '#4B5322';
              for (const px of [210, -214]) {
                sCtx.beginPath();
                sCtx.arc(px, -365, 16, 0, Math.PI * 2);
                sCtx.fill();
              }
              sCtx.restore();
            });
          },
        );
      }
    });
  }

  // 2. BUILT-UP AREA ARCHITECTURAL EXTERIOR SHELL (Smooth color cross-blends — zero 1-frame color snap!)
  const bu = smoothstep(0, 1, builtU);
  const eg = smoothstep(0, 1, exGrey);
  const outerWallCol = lerpHexColor(lerpHexColor('#D4C5B2', AREAS_PALETTE.mutedGreyDark, eg), AREAS_PALETTE.slateBlue, bu);
  const balconyBg = lerpHexColor(lerpHexColor('#EBE2D5', AREAS_PALETTE.mutedGrey, eg), '#5D7D92', bu);

  const carpetFill = '#F7F1E7';

  paper.sheet(
    {
      shadow: 12 + heroLift * 14,
      rim: {
        color: heroLift > 0.2 ? 'rgba(255, 246, 224, 0.92)' : 'rgba(255, 248, 236, 0.65)',
        width: 2.8 + heroLift * 1.8,
      },
      shade: { color: 'rgba(43, 45, 49, 0.18)', width: 8 },
      anchor: { x: 0, y: 0 },
    },
    () => {
      // Base structural envelope
      paper.piece(
        [
          { x: -240, y: -190 },
          { x: 240, y: -190 },
          { x: 240, y: 190 },
          { x: -240, y: 190 },
        ],
        outerWallCol,
        { seed: seed + 30, tear: mini ? 0.4 : 0.9, shadow: 0, edge: false },
      );

      paper.inside(() => {
        const ictx = paper.context;

        // BALCONY 1 (Living Room South Balcony: `[-222..-14, +110..+176]`)
        ictx.save();
        ictx.fillStyle = balconyBg;
        ictx.fillRect(-222, 110, 208, 68);
        ictx.strokeStyle = exGrey > 0.2 ? 'rgba(90, 86, 82, 0.28)' : 'rgba(137, 121, 105, 0.26)';
        ictx.lineWidth = mini ? 1.5 : 2;
        for (let py = 122; py <= 170; py += 12) {
          ictx.beginPath();
          ictx.moveTo(-220, py);
          ictx.lineTo(-16, py);
          ictx.stroke();
        }
        ictx.fillStyle = 'rgba(246, 241, 232, 0.48)';
        ictx.fillRect(-222, 174, 208, 6);
        ictx.fillStyle = exGrey > 0.2 ? '#8A837C' : '#7C8547';
        for (const px of [-205, -34]) {
          ictx.beginPath();
          ictx.arc(px, 158, 12, 0, Math.PI * 2);
          ictx.fill();
        }
        ictx.fillStyle = exGrey > 0.2 ? '#9C948D' : '#D5C5B0';
        ictx.beginPath();
        ictx.arc(-118, 146, 11, 0, Math.PI * 2);
        ictx.fill();
        if (!mini) {
          ictx.beginPath();
          ictx.arc(-146, 146, 9, 0, Math.PI * 2);
          ictx.arc(-90, 146, 9, 0, Math.PI * 2);
          ictx.fill();
        }

        // BALCONY 2 (Master Suite South Sit-Out Balcony: `[+52..+222, +114..+176]`, exterior south facade)
        ictx.fillStyle = balconyBg;
        ictx.fillRect(52, 114, 170, 62);
        ictx.strokeStyle = exGrey > 0.2 ? 'rgba(90, 86, 82, 0.28)' : 'rgba(137, 121, 105, 0.26)';
        ictx.lineWidth = mini ? 1.5 : 2;
        for (let py = 126; py <= 168; py += 12) {
          ictx.beginPath();
          ictx.moveTo(54, py);
          ictx.lineTo(220, py);
          ictx.stroke();
        }
        // Glass railing along outer south edge of Balcony 2 + potted greenery & bistro table
        ictx.fillStyle = 'rgba(246, 241, 232, 0.48)';
        ictx.fillRect(52, 172, 170, 6);
        ictx.fillStyle = exGrey > 0.2 ? '#8A837C' : '#7C8547';
        for (const px of [68, 206]) {
          ictx.beginPath();
          ictx.arc(px, 158, 10, 0, Math.PI * 2);
          ictx.fill();
        }
        ictx.fillStyle = exGrey > 0.2 ? '#9C948D' : '#D5C5B0';
        ictx.beginPath();
        ictx.arc(137, 146, 9, 0, Math.PI * 2);
        ictx.fill();
        ictx.restore();

        // Subtle masonry hatch lines along outer perimeter wall during Built-Up (blue) OR Excluded Walls (grey)
        if ((bu > 0.2 || exGrey > 0.2) && !mini) {
          ictx.save();
          ictx.strokeStyle = bu > 0.2 ? 'rgba(244, 248, 252, 0.32)' : 'rgba(72, 68, 64, 0.28)';
          ictx.lineWidth = 1.6;
          for (let wx = -234; wx <= 234; wx += 18) {
            ictx.beginPath();
            ictx.moveTo(wx, -190);
            ictx.lineTo(wx + 8, -172);
            ictx.moveTo(wx, 172);
            ictx.lineTo(wx + 8, 190);
            ictx.stroke();
          }
          for (let wy = -170; wy <= 170; wy += 18) {
            ictx.beginPath();
            ictx.moveTo(-240, wy);
            ictx.lineTo(-222, wy + 8);
            ictx.moveTo(222, wy);
            ictx.lineTo(240, wy + 8);
            ictx.stroke();
          }
          ictx.restore();
        }

        // Main USABLE INTERIOR FLOOR (Carpet Area polygon excluding BOTH South Living Balcony & South Master Balcony)
        const carpetPts: V[] = [
          { x: -222, y: -172 },
          { x: 222, y: -172 },
          { x: 222, y: 112 },
          { x: 50, y: 112 },
          { x: 50, y: 172 },
          { x: -14, y: 172 },
          { x: -14, y: 102 },
          { x: -222, y: 102 },
        ];
        paper.piece(carpetPts, carpetFill, { seed: seed + 35, tear: mini ? 0.2 : 0.45, edge: false, shadow: 0 });

        // Warm terracotta sweep illuminating usable floor & partition wall thickness (excludes balcony & outer walls)
        ictx.save();
        if (carpetU > 0.04 && carpetSweep > 0.02) {
          ictx.save();
          ictx.beginPath();
          carpetPts.forEach((p, i) => (i ? ictx.lineTo(p.x, p.y) : ictx.moveTo(p.x, p.y)));
          ictx.closePath();
          ictx.clip();
          const swX = -245 + 520 * carpetSweep;
          ictx.beginPath();
          ictx.moveTo(-245, -195);
          ictx.lineTo(swX, -195);
          ictx.lineTo(swX - 55, 195);
          ictx.lineTo(-245, 195);
          ictx.closePath();
          ictx.clip();
          ictx.globalAlpha = carpetU;
          const tileGrad = ictx.createLinearGradient(-222, -172, 222, 172);
          tileGrad.addColorStop(0, '#D8724D');
          tileGrad.addColorStop(1, '#BC5533');
          ictx.fillStyle = tileGrad;
          ictx.fillRect(-230, -180, 460, 360);
          ictx.restore();
        }

        // Subtle architectural hardwood / stone joint lines inside living & bedrooms
        ictx.strokeStyle = carpetU > 0.3 ? 'rgba(248, 232, 212, 0.16)' : 'rgba(180, 165, 145, 0.25)';
        ictx.lineWidth = mini ? 1 : 1.4;
        for (let gx = -180; gx <= 180; gx += 46) {
          ictx.beginPath();
          ictx.moveTo(gx, -170);
          ictx.lineTo(gx, 100);
          ictx.stroke();
        }

        // Main entrance door opening cut into top north structural wall (`x = +10..+54, y = -190..-172`)
        const swX = carpetU > 0.04 ? -245 + 520 * carpetSweep : -999;
        ictx.fillStyle = swX > 32 ? '#C8603C' : '#F2EAE0';
        ictx.fillRect(10, -190, 44, 18);

        // Recessed perimeter architectural windows along west, north & east bedroom 2 walls
        if (!mini) {
          ictx.fillStyle = '#E8EEF0';
          ictx.fillRect(-236, -65, 10, 110);
          ictx.fillRect(226, -135, 10, 72);
          ictx.fillRect(-155, -186, 74, 10);
          ictx.strokeStyle = '#736557';
          ictx.lineWidth = 1.6;
          ictx.strokeRect(-236, -65, 10, 110);
          ictx.strokeRect(226, -135, 10, 72);
          ictx.strokeRect(-155, -186, 74, 10);
        }

        // Clean split internal partition walls + Master -> South Balcony 2 sliding glass divider (`y = 108`)
        const partSegs: [number, number, number, number][] = [
          [-18, -172, 7, 126], // Living / Kitchen divider
          [-18, 48, 7, 124],   // Living / En-suite divider
          [-18, 48, 34, 7],    // Master suite top corridor wall (left of door)
          [52, 48, 170, 7],    // Master suite top corridor wall (right of door)
          [98, -172, 7, 82],   // Bed 2 vertical spine (above Bed 2 door)
          [98, -56, 7, 66],    // Bed 2 / Bath 1 vertical spine (between doors)
          [98, 38, 7, 14],     // Bath 1 vertical stub (below Bath 1 door)
          [98, -14, 124, 7],   // Bed 2 / Bath 1 horizontal divider
          [46, 48, 7, 47],     // En-suite / Master divider (above door)
          [46, 125, 7, 47],    // En-suite / Master divider (below door)
          [50, 108, 172, 5],   // Master bedroom -> South Balcony 2 sliding glass frame
        ];
        for (const [rx, ry, rw, rh] of partSegs) {
          const lit = swX >= rx;
          ictx.fillStyle = lit
            ? wallPulse > 0.1
              ? '#FFE0BA'
              : '#F5E4CD'
            : '#8E8276';
          ictx.fillRect(rx, ry, rw, rh);
        }

        // Thin quarter-circle architectural door swing arcs
        if (!mini) {
          ictx.strokeStyle = carpetU > 0.3 && carpetSweep > 0.45 ? 'rgba(255, 242, 225, 0.58)' : 'rgba(110, 98, 86, 0.45)';
          ictx.lineWidth = 1.6;
          const swings: [number, number, number, number, number][] = [
            [12, -172, 38, 0, Math.PI * 0.5],     // Main entrance
            [18, 52, 30, Math.PI * 0.5, Math.PI], // Master suite
            [102, -88, 30, -Math.PI * 0.5, 0],    // Bed 2
            [102, 12, 26, -Math.PI * 0.5, 0],     // Bath 1
            [50, 96, 26, 0, Math.PI * 0.5],       // Bath 2
          ];
          for (const [sx, sy, sr, a0, a1] of swings) {
            ictx.beginPath();
            ictx.arc(sx, sy, sr, a0, a1);
            ictx.stroke();
          }
        }
        ictx.restore();

        // 4. MINIATURE ARCHITECTURAL FURNITURE (Pop-in spring scale + tactile model shadows)
        if (furnU > 0.04) {
          const fs = 0.72 + 0.28 * clamp(furnU);
          ictx.save();
          ictx.globalAlpha = clamp(furnU * 1.3);

          const drawGroup = (gx: number, gy: number, fn: () => void) => {
            ictx.save();
            ictx.translate(gx, gy);
            ictx.scale(fs, fs);
            if (!mini) {
              ictx.shadowColor = 'rgba(43, 45, 49, 0.2)';
              ictx.shadowBlur = 5;
              ictx.shadowOffsetX = 1.5;
              ictx.shadowOffsetY = 2.5;
            }
            fn();
            ictx.restore();
          };

          const cream = '#F6EFE4';
          const warm = '#DFD1BD';
          const trim = '#8D7B68';
          const dark = '#3C3A36';

          // Living Room: woven rug + L-sofa + pillows + oak coffee table
          drawGroup(-122, 18, () => {
            ictx.fillStyle = warm;
            ictx.fillRect(-72, -46, 134, 92);
            // L-shaped sofa
            ictx.fillStyle = cream;
            ictx.fillRect(-76, -54, 34, 102);
            ictx.fillRect(-76, -54, 114, 34);
            ictx.strokeStyle = trim;
            ictx.lineWidth = 1.6;
            ictx.strokeRect(-76, -54, 34, 102);
            ictx.strokeRect(-76, -54, 114, 34);
            // Throw pillows
            ictx.fillStyle = AREAS_PALETTE.oliveMid;
            ictx.fillRect(-68, -46, 18, 16);
            ictx.fillRect(-68, 22, 18, 16);
            // Low coffee table
            ictx.fillStyle = '#B89572';
            ictx.beginPath();
            ictx.roundRect(-24, -6, 52, 34, 6);
            ictx.fill();
          });

          // Dining Set (round table + 4 chairs)
          drawGroup(-118, -116, () => {
            ictx.fillStyle = warm;
            for (const [cx, cy] of [
              [0, -34],
              [0, 34],
              [-34, 0],
              [34, 0],
            ]) {
              ictx.beginPath();
              ictx.arc(cx, cy, 10, 0, Math.PI * 2);
              ictx.fill();
            }
            ictx.fillStyle = cream;
            ictx.beginPath();
            ictx.arc(0, 0, 26, 0, Math.PI * 2);
            ictx.fill();
            ictx.strokeStyle = trim;
            ictx.lineWidth = 1.6;
            ictx.stroke();
          });

          // Kitchen: L-counter + 2 burner rings + sink
          drawGroup(42, -114, () => {
            ictx.fillStyle = cream;
            ictx.fillRect(-52, -52, 104, 28);
            ictx.fillRect(26, -52, 26, 98);
            ictx.strokeStyle = trim;
            ictx.lineWidth = 1.5;
            ictx.strokeRect(-52, -52, 104, 28);
            // Hob circles
            ictx.fillStyle = dark;
            for (const [hx, hy] of [
              [-24, -40],
              [-6, -40],
              [38, -12],
              [38, 6],
            ]) {
              ictx.beginPath();
              ictx.arc(hx, hy, 5.5, 0, Math.PI * 2);
              ictx.fill();
            }
            // Sink basin
            ictx.fillStyle = '#C9B9A6';
            ictx.fillRect(-46, -47, 18, 18);
          });

          // Master Bedroom: Wardrobe strip + horizontal King bed overlooking South Balcony 2 (`[+52..+222, +52..+108]`)
          drawGroup(148, 80, () => {
            // Wardrobe strip along left/bath internal wall
            ictx.fillStyle = warm;
            ictx.fillRect(-90, -24, 16, 48);
            // King Bed anchored cleanly against east outer wall facing west toward sliding terrace
            ictx.fillStyle = cream;
            ictx.fillRect(0, -23, 66, 46);
            ictx.fillStyle = AREAS_PALETTE.mutedGrey;
            ictx.fillRect(0, -23, 38, 46);
            ictx.fillStyle = cream;
            ictx.fillRect(46, -20, 15, 18);
            ictx.fillRect(46, 2, 15, 18);
            // Compact bedside tables along east headboard
            ictx.fillStyle = '#A8825E';
            ictx.fillRect(48, -28, 16, 5);
            ictx.fillRect(48, 23, 16, 5);
          });

          // Bedroom 2: Bed + study desk
          drawGroup(162, -96, () => {
            ictx.fillStyle = cream;
            ictx.fillRect(-40, -68, 76, 62);
            ictx.fillStyle = warm;
            ictx.fillRect(-40, -40, 76, 34);
            ictx.fillStyle = cream;
            ictx.fillRect(-26, -62, 48, 15);
            // Study desk along bottom
            ictx.fillStyle = '#B89572';
            ictx.fillRect(-48, 42, 68, 22);
            ictx.fillStyle = cream;
            ictx.beginPath();
            ictx.arc(-14, 30, 10, 0, Math.PI * 2);
            ictx.fill();
          });

          // 2 Bathrooms: porcelain fixtures
          drawGroup(162, 20, () => {
            ictx.fillStyle = cream;
            ictx.beginPath();
            ictx.ellipse(-28, -8, 12, 8, 0, 0, Math.PI * 2);
            ictx.ellipse(8, -10, 9, 12, 0, 0, Math.PI * 2);
            ictx.fill();
            ictx.strokeStyle = 'rgba(255,255,255,0.45)';
            ictx.beginPath();
            ictx.moveTo(26, -24);
            ictx.lineTo(54, 16);
            ictx.stroke();
          });
          drawGroup(16, 112, () => {
            ictx.fillStyle = cream;
            ictx.beginPath();
            ictx.ellipse(-15, -32, 9.5, 7, 0, 0, Math.PI * 2);
            ictx.ellipse(13, -34, 7.5, 9.5, 0, 0, Math.PI * 2);
            ictx.fill();
          });

          ictx.restore();
        }
      });
    },
  );

  // Moving scale-model residents (`Male`, `Female`, `Kid`, `Dog`) inside canonical plan coordinates
  if (o.renderActors) {
    o.renderActors();
  }

  // 5. EXCLUDED ZONE CROSS SYMBOLS (Scene 4: crosses placed directly over Balcony 1, Balcony 2 & thick External Wall)
  if (exCross > 0.04) {
    const cu = smoothstep(0, 1, exCross);
    const drawCrossBadge = (bx: number, by: number, bSeed: number) => {
      const r = 18 * (0.65 + 0.35 * cu);
      paper.layer(cu, () => {
        paper.sheet(
          { shadow: 8, rim: { color: 'rgba(255, 246, 232, 0.7)', width: 2 }, anchor: { x: bx, y: by } },
          () => {
            const cPts: V[] = [];
            for (let k = 0; k < 16; k++) {
              const a = (k / 16) * Math.PI * 2;
              cPts.push({ x: bx + Math.cos(a) * r, y: by + Math.sin(a) * r });
            }
            paper.piece(cPts, '#F6F1E8', { seed: bSeed, tear: 0.35, shadow: 0, edge: false });
          },
        );
        const xCtx = paper.context;
        xCtx.save();
        xCtx.strokeStyle = AREAS_PALETTE.terracottaDeep;
        xCtx.lineWidth = 4.2;
        xCtx.lineCap = 'round';
        const d = r * 0.44;
        xCtx.beginPath();
        xCtx.moveTo(bx - d, by - d);
        xCtx.lineTo(bx + d, by + d);
        xCtx.moveTo(bx + d, by - d);
        xCtx.lineTo(bx - d, by + d);
        xCtx.stroke();
        xCtx.restore();
      });
    };

    // ONLY the 2 excluded South balconies carry `×` badges (external walls read cleanly via hatched muted grey)
    drawCrossBadge(-118, 144, seed + 91);
    drawCrossBadge(137, 145, seed + 92);
  }

  ctx.restore();
}

/**
 * Scene 7 layered vellum architectural plinth mount with a textless proportional
 * paper scale bar visualizing usable vs non-usable floor ratios.
 */
export function drawComparisonPlinth(
  paper: Paper,
  center: V,
  w: number,
  h: number,
  o: {
    tier: 1 | 2 | 3;
    deadGlow?: number;
    heroLift?: number;
    seed: number;
  },
): void {
  const hw = w * 0.5;
  const hh = h * 0.5;
  const lift = o.heroLift ?? 0;

  paper.sheet(
    {
      shadow: 12 + Math.round(lift * 12),
      rim: { color: lift > 0.2 ? 'rgba(255, 248, 232, 0.9)' : 'rgba(255, 250, 242, 0.7)', width: 2.5 + lift },
      shade: { color: 'rgba(43, 45, 49, 0.14)', width: 8 },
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
        '#FAF5EC',
        { seed: o.seed, tear: 0.75, shadow: 0, edge: false },
      );

      paper.inside(() => {
        const pCtx = paper.context;
        pCtx.save();
        // Top decorative color tab strip matching measurement zone
        const tabCol =
          o.tier === 1
            ? AREAS_PALETTE.terracotta
            : o.tier === 2
              ? AREAS_PALETTE.slateBlue
              : AREAS_PALETTE.oliveGreen;
        pCtx.fillStyle = tabCol;
        pCtx.fillRect(center.x - hw, center.y - hh, w, 10);

        // Subtle inner inset hairline border
        pCtx.strokeStyle = 'rgba(137, 121, 105, 0.25)';
        pCtx.lineWidth = 1.4;
        pCtx.strokeRect(center.x - hw + 12, center.y - hh + 18, w - 24, h - 30);

        // Minimalist textless proportional paper gauge bar near bottom of plinth
        const barW = w - 44;
        const barH = 12;
        const bx = center.x - barW * 0.5;
        const by = center.y + hh - 38;
        pCtx.fillStyle = '#EAE0D0';
        pCtx.beginPath();
        pCtx.roundRect(bx, by, barW, barH, 4);
        pCtx.fill();

        // Terracotta usable floor proportion (identical anchor ~64% of max width)
        const uW = barW * 0.62;
        pCtx.fillStyle = AREAS_PALETTE.terracotta;
        pCtx.beginPath();
        pCtx.roundRect(bx, by, uW, barH, 4);
        pCtx.fill();

        if (o.tier >= 2) {
          const bW = barW * 0.16;
          pCtx.fillStyle = o.deadGlow && o.deadGlow > 0.1 ? '#D66C44' : AREAS_PALETTE.slateBlue;
          pCtx.fillRect(bx + uW + 2, by, bW, barH);
          if (o.tier === 3) {
            const sW = barW * 0.2;
            pCtx.fillStyle = o.deadGlow && o.deadGlow > 0.1 ? '#D66C44' : AREAS_PALETTE.oliveGreen;
            pCtx.beginPath();
            pCtx.roundRect(bx + uW + bW + 4, by, sW, barH, [0, 4, 4, 0]);
            pCtx.fill();
          }
        }
        pCtx.restore();
      });
    },
  );
}
