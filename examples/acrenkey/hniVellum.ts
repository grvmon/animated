import {
  Beats,
  Camera,
  Edit,
  type Glow,
  Particles,
  Spring,
  Stage,
  type Stereo,
  clamp,
  drawProps,
  fillGradient,
  grain,
  overshoot,
  ramp,
  vignette,
  wash,
} from '../../src';
import { BENGALURU, drawAvenueLamp, drawEditorialCard, drawLuxuryBengaluruHome, drawRealApartment } from './bengaluru';
import { drawBrassKey } from './hniCast';
import { type HniBeat, buildHniSoundtrack } from './hniSound';
import { HniHuman } from './human';
import {
  type FeeKind,
  SAFE_CX,
  TOWER_X,
  V_H as H,
  V_W as W,
  type VellumScenery,
  createVellumScenery,
  drawAcreKeyBrandBadge,
  drawBengaluruSkylineLandmarks,
  drawBoulevardWall,
  drawBudgetCaliper,
  drawBudgetDatum,
  drawBuyerStageLight,
  drawContextualFeeSlab,
  drawEditorialHeroLockup,
  drawEnvBDarkness,
  drawFollowPill,
  drawGhostCostTease,
  drawLeanCaption,
  drawPadlockBadge,
  drawPaperDioramaBackdrop,
  drawSidewalkAndMat,
  drawStudioDraftingMarks,
} from './vellumUi';

const STACK_X = 955;
const CATCH_X = 1660;
const HOME_X = 3740;

type Shot = 'hook' | 'hookClose' | 'jump' | 'stack' | 'catch' | 'tomorrow' | 'outro';

interface SlabCost {
  title: string;
  sub: string;
  kind: FeeKind;
  h: number;
  sumLabel: string;
  dropAt: number;
  restY: number;
  spring: Spring;
  landed: boolean;
}

/**
 * Acre&Key 9:16 video following the official Acre&Key Video Colour Palette:
 * - Environment A (Architectural Storytelling, 0-6s & 29-41.5s): Warm Sand #D8C5AA,
 *   Soft Ivory #F5F0E8 buildings, Muted Olive #777B5B / Sage #A3A58A landscaping,
 *   Dusty Beige #C9B79F road, Deep Charcoal #2B2D31 silhouettes, Copper #B56A4A accents.
 * - Environment B (Financial Information, 6-29s): Deep Charcoal #2B2D31 background,
 *   Soft Ivory #F5F0E8 typography, Copper #B56A4A & Dark Terracotta #9E3F23 numbers,
 *   Muted Stone #B8A58F & Paper Cream #E9DFCE information cards.
 */
export class HniVellumScene extends Stage {
  private readonly cam = new Camera(500, { width: W, height: H, stiffness: 4.5, damping: 4.6, handheld: 1.3 });
  private readonly buyer: HniHuman;
  private readonly beats: Beats<HniBeat>;
  private readonly edit: Edit<Shot>;
  private readonly dust = new Particles({ seed: 91, gravity: 1100, drag: 1.6, floor: x => this.groundY(x) });

  private readonly scenery: VellumScenery;

  private currentZoom = 1.08;
  private towerH = 380;
  private gateClosed = 0;
  private displayedPrice = 1.5;
  private beamExtend = 1;
  private cashWall = 0;
  private unlockLit = 0;
  private envDark = 0;
  private impactFlash = 0;

  private snap1 = false;
  private snap2 = false;
  private unlocked = false;

  private readonly slabs: SlabCost[] = [
    { title: '+₹6.25L', sub: 'GST (5%)', kind: 'gst', h: 64, sumLabel: '+₹6.25L', dropAt: 11.2, restY: 1254, spring: new Spring({ x: 0, y: 540 }, 200, 14), landed: false },
    { title: '+₹9.00L', sub: 'Stamp duty & reg.', kind: 'stamp', h: 78, sumLabel: '+₹15.25L', dropAt: 14.0, restY: 1175, spring: new Spring({ x: 0, y: 440 }, 200, 14), landed: false },
    { title: '+₹10.00L', sub: 'Floor rise & parking', kind: 'parking', h: 90, sumLabel: '+₹25.25L', dropAt: 16.5, restY: 1083, spring: new Spring({ x: 0, y: 340 }, 200, 14), landed: false },
  ];

  constructor(canvas: HTMLCanvasElement) {
    super(canvas, { width: W, height: H, duration: 41.5, preroll: 0.6 });
    this.paper.light = { x: -0.6, y: 0.8 };
    this.paper.shadowColor = 'rgba(43, 45, 49, 0.32)';

    this.buyer = new HniHuman(this.world, 245, x => this.groundY(x));
    this.scenery = createVellumScenery(x => this.groundY(x));

    this.beats = new Beats<HniBeat>('hook', {
      hook: {
        during: ({ since }) => {
          this.envDark = 0;
          this.buyer.intent.holdMode = 'tucked';
          if (since < 2.85) {
            this.buyer.intent.speed = 80;
            this.buyer.intent.brow = 0.12;
            this.buyer.intent.look = { x: TOWER_X, y: this.groundY(TOWER_X) - 110 };
          } else {
            this.buyer.intent.speed = 0;
            this.buyer.intent.look = { x: TOWER_X, y: this.groundY(TOWER_X) - 95 };
            if (since < 3.1) {
              this.buyer.intent.brow = -0.35;
              this.buyer.intent.crouch = 2;
            } else {
              this.gateClosed = overshoot(clamp((since - 3.1) / 0.35));
              this.buyer.intent.surprise = 0.92;
              this.buyer.intent.brow = 0.85;
              this.buyer.intent.mouthOpen = 0.45;
              this.buyer.intent.lean = -0.025;
              this.buyer.intent.crouch = 0.5;
              if (!this.snap1) {
                this.snap1 = true;
                this.cue('snap', { gain: 1.0, pan: 0.1 });
                this.dust.emit({ x: TOWER_X - 50, y: this.groundY(TOWER_X) - 8 }, 14, { angle: -Math.PI * 0.72, spread: 1.4, speed: [100, 240], life: [0.3, 0.65], size: [3, 6] });
              }
            }
          }
        },
        after: 6.0,
        then: 'jump',
      },
      jump: {
        during: ({ since }) => {
          this.envDark = ramp(since, 0, 0.4);
          this.buyer.intent.holdMode = 'tucked';
          const u = ramp(since, 0.12, 1.45);
          this.towerH = 380 + 185 * overshoot(u);
          this.displayedPrice = 1.5 + 0.25 * u;
          this.buyer.intent.surprise = 0.72;
          this.buyer.intent.brow = 0.65;
          this.buyer.intent.mouthOpen = u < 0.8 ? 0.38 : 0.12;
          this.buyer.intent.lean = -0.08;
          this.buyer.intent.look = { x: TOWER_X, y: this.groundY(TOWER_X) - this.towerH };
        },
        after: 5.0,
        then: 'stack',
      },
      stack: {
        during: ({ t, since }) => {
          this.envDark = 1;
          this.buyer.intent.holdMode = 'tucked';
          this.towerH = 565;
          this.displayedPrice = 1.75;
          this.buyer.intent.surprise = 0.35;
          this.buyer.intent.brow = clamp(-0.2 - since * 0.06, -0.75, 0.2);
          this.buyer.intent.look = { x: STACK_X, y: 1090 };
          for (const s of this.slabs) {
            if (t >= s.dropAt) {
              s.spring.step({ x: 0, y: s.restY }, this.dt * 2);
              if (!s.landed && Math.abs(s.spring.pos.y - s.restY) < 18) {
                s.landed = true;
                this.cue('thud', { gain: 0.95, pan: 0.3 });
                this.cue('slide', { gain: 0.65, pan: 0.3 });
                this.dust.emit({ x: STACK_X, y: s.restY + 38 }, 14, { angle: -Math.PI / 2, spread: 2.1, speed: [110, 260], life: [0.35, 0.7], size: [3, 6] });
              }
            }
          }
        },
        after: 9.0,
        then: 'catch',
      },
      catch: {
        enter: () => {
          this.buyer.skel.root = { x: CATCH_X - 340, y: this.groundY(CATCH_X - 340) };
          this.buyer.intent.holdMode = 'tucked';
        },
        during: ({ since }) => {
          this.envDark = 1;
          this.buyer.intent.holdMode = 'tucked';
          if (since < 2.2) {
            this.impactFlash = 0;
            this.beamExtend = ramp(since, 0.25, 1.55) * 0.78;
            this.buyer.intent.happy = 0.35;
            this.buyer.intent.brow = 0.32;
            this.buyer.intent.lean = 0.05;
            this.buyer.intent.look = { x: CATCH_X + 145, y: this.groundY(CATCH_X) - 115 };
            this.buyer.intent.reach = { x: CATCH_X - 90, y: this.groundY(CATCH_X) - 118 };
          } else {
            const sinceImpact = since - 2.2;
            const u = ramp(since, 2.2, 2.62);
            this.beamExtend = 0.78 - 0.34 * overshoot(u);
            this.cashWall = overshoot(clamp(sinceImpact / 0.42));
            this.impactFlash = Math.max(0, 1 - sinceImpact / 0.25) * 0.3;
            this.buyer.intent.surprise = sinceImpact < 1.2 ? 0.85 : 0.25;
            this.buyer.intent.brow = -0.82;
            this.buyer.intent.mouthOpen = sinceImpact < 0.85 ? 0.42 : 0;
            this.buyer.intent.lean = -0.1;
            this.buyer.intent.crouch = sinceImpact < 0.35 ? 4 : 0;
            this.buyer.intent.reach = null;
            this.buyer.intent.look = { x: CATCH_X - 15, y: this.groundY(CATCH_X) - 80 };
            if (!this.snap2) {
              this.snap2 = true;
              this.cue('snap', { gain: 1.0, pan: 0 });
              this.cue('thud', { gain: 0.95, pan: 0.1 });
              this.dust.emit({ x: CATCH_X - 20, y: this.groundY(CATCH_X) }, 16, { angle: -Math.PI / 2, spread: 1.9, speed: [120, 280], life: [0.35, 0.7], size: [3.5, 6.5] });
            }
          }
        },
        after: 9.0,
        then: 'tomorrow',
      },
      tomorrow: {
        enter: () => {
          this.impactFlash = 0;
          this.buyer.intent.holdMode = 'tucked';
        },
        during: ({ since }) => {
          this.envDark = 1 - ramp(since, 0, 0.55);
          this.buyer.intent.holdMode = 'tucked';
          this.buyer.intent.speed = 315;
          this.buyer.intent.brow = 0.25;
          this.buyer.intent.lean = 0.06;
          this.buyer.intent.look = { x: this.buyer.x + 250, y: this.groundY(this.buyer.x + 250) - 180 };
        },
        after: 7.0,
        then: 'outro',
      },
      outro: {
        enter: () => {
          this.buyer.intent.holdMode = 'key';
        },
        during: ({ since }) => {
          this.envDark = 0;
          this.buyer.intent.holdMode = 'key';
          const dist = HOME_X - 110 - this.buyer.x;
          // Two-phase: line up & stop in front of door BEFORE committing unlock
          if (dist > 12) {
            this.buyer.intent.speed = Math.min(260, dist * 3.8);
            this.buyer.intent.brow = 0.2;
          } else {
            this.buyer.intent.speed = 0;
            this.buyer.intent.happy = 1;
            this.buyer.intent.brow = 0.45;
            this.buyer.intent.lean = 0.04;
            this.buyer.intent.reach = { x: HOME_X - 24, y: this.groundY(HOME_X) - 96 };
            this.unlockLit = ramp(since, 0.85, 1.65);
            if (!this.unlocked && since >= 0.85) {
              this.unlocked = true;
              this.cue('unlock', { gain: 1.0, pan: 0 });
            }
          }
          this.buyer.intent.look = { x: HOME_X, y: this.groundY(HOME_X) - 110 };
        },
      },
    });

    this.edit = new Edit<Shot>('hook', {
      hook: {
        frame: ({ since }) => ({ x: 545 + since * 14, y: 1105, zoom: 1.08 + since * 0.015, handheld: 1.2 }),
        next: () => (this.beats.since(this.time) >= 3.05 ? 'hookClose' : false),
      },
      hookClose: {
        frame: ({ since }) => {
          const kick = Math.max(0, 1 - since / 0.4);
          return { x: 608, y: 1098, zoom: 1.22 + kick * 0.055, handheld: 0.9 + kick * 6.5 };
        },
        cut: false,
        next: () => (this.beats.reached('jump') ? 'jump' : false),
      },
      jump: {
        frame: ({ since }) => {
          const punch = Math.sin(clamp(since / 1.45) * Math.PI) * 0.075;
          return { x: 625, y: 1068, zoom: 1.04 + punch, handheld: 1.0 };
        },
        next: () => (this.beats.reached('stack') ? 'stack' : false),
      },
      stack: {
        frame: () => {
          let slabFocus = 0;
          for (const s of this.slabs) {
            if (this.time >= s.dropAt) {
              const dtDrop = this.time - s.dropAt;
              slabFocus += Math.max(0, 1 - dtDrop / 0.55) * 0.032;
            }
          }
          return { x: 750, y: 1072, zoom: 0.98 + slabFocus, handheld: 1.0 + slabFocus * 35 };
        },
        cut: false,
        next: () => (this.beats.reached('catch') ? 'catch' : false),
      },
      catch: {
        frame: ({ since }) => {
          if (since < 2.2) {
            const p = clamp(since / 2.2);
            return { x: 1535 + p * 65, y: 1112, zoom: 1.24 + p * 0.09, handheld: 1.0 };
          }
          const si = since - 2.2;
          const kick = Math.max(0, 1 - si / 0.45);
          return { x: 1585, y: 1115, zoom: 1.19 + kick * 0.06, handheld: 1.1 + kick * 6.5 };
        },
        next: () => (this.beats.reached('tomorrow') ? 'tomorrow' : false),
      },
      tomorrow: {
        frame: () => ({ x: this.buyer.x + 145, y: 1085, zoom: 1.06, handheld: 1.2 }),
        next: () => (this.beats.reached('outro') ? 'outro' : false),
      },
      outro: {
        frame: ({ since }) => ({ x: HOME_X + 12, y: 1070, zoom: 1.12 + 0.06 * ramp(since, 0.5, 3.0), handheld: 0.9 }),
        cut: false,
      },
    });
  }

  private groundY(x: number): number {
    return 1300 + Math.sin(x * 0.0018) * 12;
  }

  protected start(): void {
    const f = { x: 545, y: 1105, zoom: 1.08, handheld: 1.2 };
    this.cam.cut(f);
    this.currentZoom = f.zoom;
  }

  protected update(t: number, dt: number): void {
    this.buyer.rest();
    if (!this.settling) {
      this.beats.update(t, dt);
      this.edit.update(t, dt);
    }
    this.buyer.update(dt, t);
    if (!this.settling && this.buyer.consumeStep()) {
      this.cue('thud', { gain: 0.24, pan: -0.15 });
    }
    this.dust.update(dt);
  }

  protected lateUpdate(t: number, dt: number): void {
    this.edit.apply(this.cam, t, dt);
    this.currentZoom = this.cam.zoom;
  }

  probe(): Record<string, unknown> {
    return {
      ...super.probe(),
      beat: this.beats.current,
      shot: this.edit.current,
      envDark: Number(this.envDark.toFixed(2)),
      buyerX: Math.round(this.buyer.x),
      towerH: Math.round(this.towerH),
      price: Number(this.displayedPrice.toFixed(2)),
      unlock: Number(this.unlockLit.toFixed(2)),
      beats: this.beats.history.map(b => `${b.beat}@${b.at.toFixed(2)}`),
    };
  }

  protected draw(t: number, frame: number): void {
    const { ctx, paper, cam } = this;
    const z = this.currentZoom;
    const isDark = this.envDark > 0.5;

    // 0. Environment A (Warm Sand #D8C5AA) vs Environment B (Deep Charcoal #2B2D31)
    fillGradient(ctx, [[0, BENGALURU.warmSand], [0.6, BENGALURU.paperCream], [1, '#E2D4BE']]);
    if (this.envDark < 0.95) {
      ctx.save();
      ctx.globalAlpha = 1 - this.envDark;
      drawStudioDraftingMarks(ctx);
      ctx.restore();
    }
    if (this.envDark > 0.01) {
      wash(ctx, BENGALURU.deepCharcoal, this.envDark);
    }
    drawPaperDioramaBackdrop(paper, cam, t, this.envDark);

    // 1. Distant Bengaluru Horizon (Vidhana Soudha + Namma Metro viaduct + skyline)
    const archAlpha = 1 - this.envDark * 0.86;
    if (archAlpha > 0.04) {
      paper.edgeColor = 'rgba(137, 121, 105, 0.12)';
      paper.layer(archAlpha * 0.9, () => {
        cam.layer(paper, 0.16, v => {
          drawProps(paper, this.scenery.skyline, v.from - 140, v.to + 140, () => 0, t);
          drawBengaluruSkylineLandmarks(paper, v, t, this.envDark);
        });
      }, 'source-over', 'blur(2px)');

      // 2. Wide-Canopy Bengaluru Rain-Tree Avenue (depth 0.42)
      paper.edgeColor = 'rgba(137, 121, 105, 0.08)';
      paper.layer(archAlpha, () => {
        cam.layer(paper, 0.42, v => {
          drawProps(paper, this.scenery.trees, v.from - 180, v.to + 180, px => Math.sin(t * 1.8 + px * 0.01) * 0.35, t);
        });
      });
    } else {
      // Subtle architectural grid lines in Environment B (Deep Charcoal financial space)
      cam.layer(paper, 0.4, v => {
        ctx.save();
        ctx.strokeStyle = 'rgba(184, 165, 143, 0.08)';
        ctx.lineWidth = 1.2;
        for (let gx = Math.floor(v.from / 120) * 120; gx <= v.to; gx += 120) {
          ctx.beginPath(); ctx.moveTo(gx, v.top); ctx.lineTo(gx, v.bottom); ctx.stroke();
        }
        for (let gy = Math.floor(v.top / 120) * 120; gy <= v.bottom; gy += 120) {
          ctx.beginPath(); ctx.moveTo(v.from, gy); ctx.lineTo(v.to, gy); ctx.stroke();
        }
        ctx.restore();
      });
    }

    // 3. Action Plane (depth 1.0)
    paper.edgeColor = isDark ? 'rgba(245, 240, 232, 0.18)' : 'rgba(43, 45, 49, 0.18)';
    cam.layer(paper, 1, v => {
      drawSidewalkAndMat(paper, v, x => this.groundY(x), isDark);
      if (archAlpha > 0.2) drawBoulevardWall(paper, v, x => this.groundY(x));

      if (archAlpha > 0.2) {
        for (const lx of [160, 1180, 2180, 2860, 3530]) {
          if (lx > v.from - 300 && lx < v.to + 300) drawAvenueLamp(paper, { x: lx, y: this.groundY(lx) }, 340, lx);
        }
        drawProps(paper, this.scenery.hedges, v.from - 80, v.to + 80, px => Math.sin(t * 2.2 + px * 0.02) * 0.3, t);
        drawProps(
          paper,
          this.scenery.tufts,
          v.from - 80,
          v.to + 80,
          px => Math.sin(t * 2.2 + px * 0.02) * 0.35,
          t,
          [{ x: this.buyer.x, y: this.groundY(this.buyer.x) }],
        );
      }

      // Volumetric Environment B spotlight pools carved cleanly over active actors & props
      if (this.envDark > 0.05) {
        const lights: Glow[] = [
          { at: { x: this.buyer.x, y: this.groundY(this.buyer.x) - 135 }, radius: 280, strength: 1.0, core: 0.28 },
        ];
        if (this.beats.current === 'catch') {
          lights.push(
            { at: { x: CATCH_X + 30, y: this.groundY(CATCH_X) - 115 }, radius: 340, strength: 1.0, core: 0.25 },
          );
        } else {
          lights.push(
            { at: { x: TOWER_X, y: this.groundY(TOWER_X) - 240 }, radius: 420, strength: 0.95, core: 0.3 },
            { at: { x: STACK_X, y: 1170 }, radius: 290, strength: 0.9, core: 0.25 },
          );
        }
        drawEnvBDarkness(paper, v, 0.54 * this.envDark, lights);
      }

      // --- Stage A: Apartment + Atrium Lock + Budget Datum + Contextual Cost Slabs (0 - 20s) ---
      if (this.beats.current === 'hook' || this.beats.current === 'jump' || this.beats.current === 'stack') {
        const isElevated = this.beats.current !== 'hook';
        const datumY = this.groundY(TOWER_X) - 380;
        drawRealApartment(paper, { x: TOWER_X, y: this.groundY(TOWER_X) }, 280, this.towerH, {
          gateClosed: this.gateClosed,
          financialMode: isDark,
          fasciaPrice: {
            price: `₹${this.displayedPrice.toFixed(2)} Cr`,
            ...(isElevated ? { label: 'True all-in cost' } : {}),
          },
          seed: 101,
        });

        if (isElevated) {
          drawBudgetDatum(paper.context, 270, TOWER_X + 155, datumY, 'Budget: ₹1.50 Cr', 0.95, isDark);
        }

        if (this.beats.current === 'hook' && t >= 3.1) {
          drawGhostCostTease(paper.context, TOWER_X - 140, datumY - 56, 280, clamp((t - 3.1) / 0.55));
        }

        // Scene 2 & 3: CAD vertical caliper showing +₹25.25L jump above budget datum
        if (this.beats.current === 'jump' || this.beats.current === 'stack') {
          drawBudgetCaliper(
            ctx,
            TOWER_X - 165,
            datumY,
            this.groundY(TOWER_X) - this.towerH,
            '▲ +₹25.25L',
            clamp((this.towerH - 405) / 60),
          );
        }

        // Scene 3: Proportional Soft Ivory 7AAA fee slabs + running total counter
        let topSlab: SlabCost | null = null;
        for (let i = 0; i < this.slabs.length; i++) {
          const s = this.slabs[i];
          if (t < s.dropAt) continue;
          topSlab = s;
          drawContextualFeeSlab(paper, { x: STACK_X, y: s.spring.pos.y }, 260, s.h, TOWER_X + 140, {
            title: s.title,
            sub: s.sub,
            kind: s.kind,
            seed: 120 + i,
          });
        }
        if (topSlab) {
          drawEditorialCard(paper, { x: STACK_X, y: topSlab.spring.pos.y - topSlab.h / 2 - 28 }, 240, 38, {
            bg: '#1E2024',
            border: BENGALURU.copper,
            fg: BENGALURU.softIvory,
            title: `Extras total: ${topSlab.sumLabel}`,
            titleSize: 16,
            seed: 149,
          });
        }
      }

      // --- Stage B: Liquidity Gap (20 - 29s, Environment B) ---
      if (this.beats.current === 'catch') {
        const pedX = CATCH_X + 165;
        const pedY = this.groundY(pedX);
        paper.piece(
          [{ x: pedX - 36, y: pedY }, { x: pedX - 30, y: pedY - 96 }, { x: pedX + 30, y: pedY - 96 }, { x: pedX + 36, y: pedY }],
          BENGALURU.mutedStone,
          { seed: 201, tear: 1.0, shadow: 8 },
        );
        drawBrassKey(paper, { x: pedX, y: pedY - 122 + Math.sin(t * 3) * 4 }, 1.35, 1, -0.12);

        // Stamp Duty Excluded boundary post before key pedestal
        const boundX = CATCH_X + 95;
        ctx.save();
        ctx.strokeStyle = BENGALURU.copper;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(boundX, pedY);
        ctx.lineTo(boundX, pedY - 255);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        const beamX0 = CATCH_X - 235;
        const beamW = Math.max(120, 330 * this.beamExtend);
        paper.piece(
          [{ x: beamX0, y: pedY - 236 }, { x: beamX0 + beamW, y: pedY - 236 }, { x: beamX0 + beamW, y: pedY - 192 }, { x: beamX0, y: pedY - 192 }],
          BENGALURU.warmTaupe,
          { seed: 205, tear: 1.0, shadow: 6 },
        );
        drawEditorialCard(paper, { x: beamX0 + 108, y: pedY - 214 }, 215, 48, {
          bg: BENGALURU.paperCream, // #2B2D31 on #E9DFCE = 10.45:1 7AAA
          border: BENGALURU.copper,
          fg: BENGALURU.deepCharcoal,
          title: '80% Bank loan',
          titleSize: 17,
          seed: 206,
        });

        if (this.cashWall > 0.02) {
          const wallY = pedY - 260 + 185 * this.cashWall;
          drawEditorialCard(paper, { x: CATCH_X - 15, y: wallY }, 268, 112, {
            bg: '#1E2024', // Obsidian card with Dark Terracotta frame (#F5F0E8 on #1E2024 = 14.7:1 7AAA)
            border: BENGALURU.darkTerracotta,
            fg: BENGALURU.softIvory,
            subColor: BENGALURU.paperCream,
            title: '₹9.00L cash',
            sub: 'Stamp duty · No bank loan',
            titleSize: 27,
            seed: 210,
          });
          drawPadlockBadge(
            paper.context,
            { x: pedX, y: pedY - 46 },
            clamp(this.cashWall),
            0.55 + 0.45 * Math.sin(t * 5),
          );
        }
      }

      // --- Stage C: Distinct Bengaluru Corridor Assets (29 - 36s, Environment A) ---
      // Seated cleanly upstage behind the walking forecourt so the protagonist passes unobstructed
      const hoods: { x: number; at: number; focusAt: number; name: string; sub: string; h: number; w: number; tag: string }[] = [
        { x: 2020, at: 30.8, focusAt: 33.4, name: 'Whitefield', sub: '3 BHK tower · ₹2.5 Cr', h: 255, w: 205, tag: 'E · IT CORRIDOR' },
        { x: 2520, at: 32.4, focusAt: 34.4, name: 'Sarjapur', sub: 'Courtyard villa · ₹2.5 Cr', h: 248, w: 240, tag: 'SE · VILLA BELT' },
        { x: 3040, at: 33.9, focusAt: 35.4, name: 'N. Bengaluru', sub: 'Plotted estate · ₹2.5 Cr', h: 225, w: 255, tag: 'N · AIRPORT' },
      ];
      hoods.forEach((h, idx) => {
        const u = t >= h.at ? overshoot(clamp((t - h.at) / 0.5)) : 0;
        if (u <= 0.02) return;
        const hy = this.groundY(h.x) - 24;
        const litGlow = 0.55 + 0.45 * clamp(1 - Math.abs(t - h.focusAt) / 0.8);
        if (idx === 1) {
          drawLuxuryBengaluruHome(paper, { x: h.x, y: hy }, litGlow, 300 + idx);
        } else {
          drawRealApartment(paper, { x: h.x, y: hy }, h.w, h.h * u, { seed: 300 + idx });
        }
        drawEditorialCard(paper, { x: h.x, y: hy - h.h * u - 58 }, 255, 72, {
          bg: BENGALURU.softIvory,
          border: litGlow > 0.75 ? BENGALURU.darkTerracotta : BENGALURU.copper,
          fg: BENGALURU.textPrimary,
          subColor: BENGALURU.textPrimary, // 12.16:1 7AAA
          title: h.name,
          sub: h.sub,
          titleSize: 23,
          serif: true,
          seed: 330 + idx,
          alpha: clamp(u),
        });
        const lctx = paper.context;
        lctx.save();
        lctx.globalAlpha = clamp(u);
        lctx.fillStyle = BENGALURU.deepCharcoal;
        lctx.fillRect(h.x - 68, hy - 34, 136, 22);
        lctx.fillStyle = BENGALURU.softIvory;
        lctx.font = '700 11px Manrope, sans-serif';
        lctx.textAlign = 'center';
        lctx.textBaseline = 'middle';
        lctx.fillText(h.tag, h.x, hy - 23);
        lctx.restore();
      });

      // --- Stage D: Final Luxury Bengaluru Residence (36 - 41.5s, Environment A) ---
      drawLuxuryBengaluruHome(paper, { x: HOME_X, y: this.groundY(HOME_X) - 10 }, this.unlockLit, 401);

      // Human Protagonist + cast wall shadow (in Env A) + subtle stage backlight halo
      drawBuyerStageLight(paper, { x: this.buyer.x, y: this.groundY(this.buyer.x) }, isDark);
      if (!isDark) {
        paper.castShadow(
          { x: this.buyer.x + 170, y: this.groundY(this.buyer.x) - 340 },
          1.1,
          () => this.buyer.draw(paper, z, t, false),
          { color: '#2B2D31', blur: 6, alpha: 0.13 },
        );
      }
      this.buyer.draw(paper, z, t, isDark);

      this.dust.draw((p, u) => {
        ctx.fillStyle = isDark
          ? `rgba(233, 223, 206, ${(1 - u) * 0.65})`
          : `rgba(137, 121, 105, ${(1 - u) * 0.6})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    // 4. Subtle Vignette, Impact Flash, Grain, Hook-First Lockups & Seamless Warm Sand Loop
    vignette(ctx, [43, 45, 49], isDark ? 0.3 : 0.1, 0.5);
    if (this.impactFlash > 0.005) wash(ctx, BENGALURU.softIvory, this.impactFlash, 'screen');
    grain(ctx, frame, 0.075);

    const beat = this.beats.current;
    if (beat === 'hook') {
      drawEditorialHeroLockup(
        ctx,
        '',
        '₹1.5 Cr won’t',
        'buy this flat.',
        false,
      );
    } else if (beat === 'jump') {
      drawEditorialHeroLockup(
        ctx,
        'True acquisition cost · 02',
        'The ₹1.50 Cr flat',
        'costs ₹1.75 Cr.',
        true,
      );
    } else if (beat === 'stack') {
      drawEditorialHeroLockup(
        ctx,
        'Statutory & add-on fees · 03',
        '₹25.25 Lakh added',
        'beyond base price.',
        true,
      );
    } else if (beat === 'catch') {
      drawEditorialHeroLockup(
        ctx,
        'The liquidity catch · 04',
        '₹9 Lakh in cash',
        'before the keys.',
        true,
      );
    } else if (beat === 'tomorrow') {
      drawEditorialHeroLockup(
        ctx,
        'Tomorrow · Day 06 · 05',
        'What ₹2.50 Cr buys',
        'across Bengaluru.',
        false,
      );
    }
    drawLeanCaption(ctx, t, isDark);

    const badgeAlpha = beat === 'outro' ? 1 - ramp(this.beats.since(t), 0, 0.35) : 1;
    drawAcreKeyBrandBadge(ctx, isDark, badgeAlpha);

    // 5. Acre&Key Brand Outro on Seamless Warm Sand (zero dark fade-out -> seamless loop back to Frame 1)
    if (beat === 'outro') {
      const s = this.beats.since(t);
      const u = clamp(s / 0.55);
      const e = overshoot(u, 1.15);

      ctx.save();
      ctx.textAlign = 'center';
      ctx.globalAlpha = ramp(s, 0.08, 0.55);
      ctx.fillStyle = '#5A2414'; // 7.36:1 7AAA on Warm Sand
      ctx.font = '600 19px Manrope, sans-serif';
      ctx.fillText('Independent home-buying concierge', SAFE_CX, 326);

      ctx.globalAlpha = u;
      ctx.fillStyle = BENGALURU.deepCharcoal; // 8.20:1 7AAA
      ctx.font = '400 74px "Josefin Sans", Manrope, sans-serif';
      ctx.fillText('acre&key', SAFE_CX, 405 + (1 - e) * 18);

      ctx.globalAlpha = ramp(s, 0.4, 1.0);
      ctx.fillStyle = '#5A2414'; // 7.36:1 7AAA on Warm Sand
      ctx.font = '600 26px Manrope, sans-serif';
      ctx.fillText('acrenkey.com', SAFE_CX, 458);
      ctx.restore();
      drawFollowPill(ctx, SAFE_CX, 514, ramp(s, 0.85, 1.4));
    }
  }

  soundtrack(sampleRate: number): Stereo {
    return buildHniSoundtrack(this, this.sound, this.beats, sampleRate);
  }
}
