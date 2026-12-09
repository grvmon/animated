import {
  Beats,
  Camera,
  Edit,
  Particles,
  Spring,
  Stage,
  type Stereo,
  type V,
  caption,
  clamp,
  grain,
  overshoot,
  ramp,
  vignette,
  wash,
} from '../../src';
import {
  type AkPalette,
  BuyerRig,
  drawApartmentTower,
  drawGoldenKey,
  drawPaperTag,
  drawVerifiedHome,
} from './cast';
import { type AkBeat, type AkStyle, buildAcrenkeySoundtrack } from './sound';

export const W = 1080;
export const H = 1920;

export const TOWER_X = 535;
export const STACK_X = 845;
export const KEY_X = 845;
export const HOME_X = 2820;

export type AkShot = 'hook' | 'stack' | 'catch' | 'tomorrow' | 'outro';

export interface AkStyleMeta {
  style: AkStyle;
  label: string;
  palette: AkPalette;
  gravity?: number;
  handheld?: number;
}

interface CostBlockState {
  label: string;
  sub: string;
  dropAt: number;
  restY: number;
  spring: Spring;
  landed: boolean;
}

/**
 * 41.5-second 9:16 vertical explainer choreography synchronized to the acre&key
 * Bengaluru homebuying voiceover (`uploaded_media_1796655180317.mp3`).
 */
export abstract class AcreKeyBaseScene extends Stage {
  protected readonly cam: Camera;
  protected readonly buyer: BuyerRig;
  protected readonly beats: Beats<AkBeat>;
  protected readonly edit: Edit<AkShot>;
  protected readonly fx: Particles;

  protected currentZoom = 1.08;
  protected towerHeight = 310;
  protected barrierDrop = 0;
  protected unlockGlow = 0;

  protected readonly blocks: CostBlockState[] = [
    { label: '+₹6.25L', sub: 'GST', dropAt: 11.2, restY: 1215, spring: new Spring({ x: 0, y: 260 }, 210, 14), landed: false },
    { label: '+₹9.00L', sub: 'STAMP DUTY', dropAt: 14.0, restY: 1110, spring: new Spring({ x: 0, y: 220 }, 210, 14), landed: false },
    { label: '+₹10.0L', sub: 'FLOOR & PARKING', dropAt: 16.5, restY: 1005, spring: new Spring({ x: 0, y: 180 }, 210, 14), landed: false },
  ];

  private lockFired = false;
  private snapFired = false;
  private unlockFired = false;
  private stepClock = 0;

  constructor(canvas: HTMLCanvasElement, protected readonly meta: AkStyleMeta) {
    super(canvas, { width: W, height: H, duration: 41.5, preroll: 0.6 });
    const startX = 200;
    this.cam = new Camera(540, { width: W, height: H, stiffness: 4.5, damping: 4.4, handheld: meta.handheld ?? 2.0 });
    this.buyer = new BuyerRig(this.world, startX, x => this.groundY(x), meta.palette);
    this.fx = new Particles({
      seed: 88 + meta.style.length * 17,
      gravity: meta.style === 'vellum' ? -90 : 1100,
      drag: 1.5,
      floor: meta.style === 'vellum' ? undefined : x => this.groundY(x),
    });

    this.beats = new Beats<AkBeat>('hook', {
      hook: {
        // 00:00 – 00:06: Buyer walks up with ₹1.50 Cr check; locked out at 03.2s
        during: ({ since, t }) => {
          this.buyer.intent.holdMode = 'check';
          if (since < 1.15) {
            this.buyer.intent.speed = 115;
            this.buyer.intent.look = { x: TOWER_X, y: this.groundY(TOWER_X) - 180 };
          } else {
            this.buyer.intent.speed = 0;
            this.buyer.intent.look = { x: TOWER_X, y: this.groundY(TOWER_X) - 220 };
            if (since > 3.1) {
              this.buyer.intent.surprise = 0.85;
              if (!this.lockFired) {
                this.lockFired = true;
                this.cue('snap', { gain: 0.9, pan: 0.1 });
                this.onImpact({ x: TOWER_X - 95, y: this.groundY(TOWER_X) - 60 });
              }
            }
          }
          void t;
        },
        after: 6.0,
        then: 'jump',
      },
      jump: {
        // 00:06 – 00:11: Flat price swells ₹1.50 Cr -> ₹1.75 Cr
        during: ({ since }) => {
          this.buyer.intent.holdMode = 'check';
          this.buyer.intent.surprise = 1.0;
          this.buyer.intent.crouch = 8;
          this.towerHeight = 310 + 165 * overshoot(clamp(since / 1.1));
          this.buyer.intent.look = { x: TOWER_X, y: this.groundY(TOWER_X) - this.towerHeight };
        },
        after: 5.0,
        then: 'stack',
      },
      stack: {
        // 00:11 – 00:20: GST (11.2s), Stamp Duty (14.0s), Floor Rise & Parking (16.5s) drop & stack
        during: ({ t }) => {
          this.buyer.intent.holdMode = 'check';
          this.buyer.intent.surprise = 0.7;
          this.buyer.intent.look = { x: STACK_X, y: 1080 };
          for (const b of this.blocks) {
            if (t >= b.dropAt) {
              b.spring.step({ x: 0, y: b.restY }, this.dt * 2);
              if (!b.landed && Math.abs(b.spring.pos.y - b.restY) < 18) {
                b.landed = true;
                this.cue('thud', { gain: 0.95, pan: 0.35 });
                this.onImpact({ x: STACK_X, y: b.restY + 35 });
              }
            }
          }
        },
        after: 9.0,
        then: 'catch',
      },
      catch: {
        // 00:20 – 00:29: "Banks won't finance stamp duty" -> ₹9L CASH ONLY wall slams down
        during: ({ since }) => {
          this.buyer.intent.holdMode = 'check';
          this.buyer.intent.look = { x: KEY_X, y: this.groundY(KEY_X) - 160 };
          if (since > 2.0) {
            this.barrierDrop = overshoot(clamp((since - 2.0) / 0.55));
            this.buyer.intent.surprise = 1.0;
            this.buyer.intent.crouch = 12;
            if (!this.snapFired) {
              this.snapFired = true;
              this.cue('snap', { gain: 1.0, pan: 0 });
              this.cue('thud', { gain: 1.0, pan: 0 });
              this.onImpact({ x: 640, y: this.groundY(640) - 20 });
            }
          }
        },
        after: 9.0,
        then: 'tomorrow',
      },
      tomorrow: {
        // 00:29 – 00:36: "That's day five. Tomorrow... Whitefield, Sarjapur, North Bengaluru"
        enter: () => {
          this.buyer.intent.holdMode = 'key';
        },
        during: () => {
          this.buyer.intent.holdMode = 'key';
          this.buyer.intent.speed = 330;
          this.buyer.intent.lean = 0.08;
          this.buyer.intent.look = { x: this.buyer.x + 220, y: this.groundY(this.buyer.x + 220) - 160 };
        },
        after: 7.0,
        then: 'outro',
      },
      outro: {
        // 00:36 – 00:41.5: "Follow along. One day, one lesson. Better home buying decisions."
        enter: () => {
          this.buyer.intent.holdMode = 'key';
          if (this.buyer.x < HOME_X - 180) {
            this.buyer.hop({ x: HOME_X - 140, y: this.groundY(HOME_X - 140) }, 110, this.meta.gravity ?? 2400);
          }
        },
        during: ({ since }) => {
          this.buyer.intent.holdMode = 'key';
          this.buyer.consumeLanding();
          const dist = HOME_X - 130 - this.buyer.x;
          if (dist > 14) {
            this.buyer.intent.speed = Math.min(260, dist * 3.5);
          } else {
            this.buyer.intent.speed = 0;
            this.buyer.intent.happy = 1;
            this.unlockGlow = ramp(since, 0.5, 1.4);
            if (!this.unlockFired && since >= 0.55) {
              this.unlockFired = true;
              this.cue('unlock', { gain: 1.0, pan: 0 });
              this.onImpact({ x: HOME_X, y: this.groundY(HOME_X) - 110 });
            }
          }
          this.buyer.intent.look = { x: HOME_X, y: this.groundY(HOME_X) - 120 };
        },
      },
    });

    this.edit = new Edit<AkShot>('hook', {
      hook: {
        frame: () => ({ x: 540, y: 980, zoom: 1.0, handheld: meta.handheld ?? 2.0 }),
        next: () => (this.beats.reached('stack') ? 'stack' : false),
      },
      stack: {
        frame: () => ({ x: 590, y: 970, zoom: 1.04, handheld: meta.handheld ?? 2.0 }),
        cut: false,
        next: () => (this.beats.reached('catch') ? 'catch' : false),
      },
      catch: {
        frame: () => ({ x: 560, y: 1000, zoom: 1.1, handheld: (meta.handheld ?? 2.0) * 1.4 }),
        cut: false,
        next: () => (this.beats.reached('tomorrow') ? 'tomorrow' : false),
      },
      tomorrow: {
        frame: ({ since }) => ({
          x: 1220 + since * 175,
          y: 960,
          zoom: 0.96,
          handheld: meta.handheld ?? 2.0,
        }),
        next: () => (this.beats.reached('outro') ? 'outro' : false),
      },
      outro: {
        frame: ({ since }) => ({
          x: HOME_X - 40,
          y: 950,
          zoom: 1.08 + 0.06 * ramp(since, 0.5, 3.0),
          handheld: 1.6,
        }),
        cut: false,
      },
    });
  }

  protected groundY(x: number): number {
    return 1280 + Math.sin(x * 0.002) * 14;
  }

  protected onImpact(at: V): void {
    this.fx.emit(at, 16, { angle: -Math.PI / 2, spread: 1.9, speed: [120, 320], life: [0.35, 0.75], size: [3, 6] });
  }

  protected onStep(_foot: V): void {}
  protected stepWorld(_t: number, _dt: number): void {}
  protected abstract drawBackdrop(t: number, frame: number): void;
  protected abstract drawMidground(t: number, zoom: number): void;
  protected abstract drawForeground(t: number, zoom: number): void;
  protected postGrade(_t: number, _frame: number): void {}

  protected start(): void {
    const f = { x: 540, y: 980, zoom: 1.0, handheld: this.meta.handheld ?? 2.0 };
    this.cam.cut(f);
    this.currentZoom = f.zoom;
  }

  protected update(t: number, dt: number): void {
    this.buyer.rest();
    if (!this.settling) {
      this.beats.update(t, dt);
      this.edit.update(t, dt);
    }
    const prevSpeed = this.buyer.intent.speed;
    this.buyer.update(dt, t);
    if (!this.settling && prevSpeed > 40) {
      this.stepClock += dt;
      if (this.stepClock >= 0.34) {
        this.stepClock = 0;
        this.cue('step', { gain: 0.75, pan: 0 });
        this.onStep({ x: this.buyer.x, y: this.groundY(this.buyer.x) });
      }
    }
    this.fx.update(dt);
    this.stepWorld(t, dt);
  }

  protected lateUpdate(t: number, dt: number): void {
    this.edit.apply(this.cam, t, dt);
    this.currentZoom = this.cam.zoom;
  }

  probe(): Record<string, unknown> {
    return {
      ...super.probe(),
      style: this.meta.style,
      beat: this.beats.current,
      shot: this.edit.current,
      buyerX: Math.round(this.buyer.x),
      towerH: Math.round(this.towerHeight),
      unlock: Number(this.unlockGlow.toFixed(2)),
      beats: this.beats.history.map(b => `${b.beat}@${b.at.toFixed(2)}`),
    };
  }

  /** Renders the shared story props (tower, cost stack, cash wall, locality pins, home) on layer 1. */
  protected drawStoryLayer(t: number, zoom: number): void {
    const { paper, ctx } = this;
    const pal = this.meta.palette;
    const k = Math.pow(Math.max(0.5, zoom), -0.55);

    // 1. Apartment Tower (0 - 29s)
    const towerBase = { x: TOWER_X, y: this.groundY(TOWER_X) };
    drawApartmentTower(paper, towerBase, 240, this.towerHeight, pal, 0.5, 401);

    const priceLabel = this.beats.current === 'hook' ? '₹1.50 Cr' : '₹1.75 Cr';
    const priceColor = this.beats.current === 'hook' ? pal.cardBg : '#d94848';
    const priceText = this.beats.current === 'hook' ? pal.cardText : '#ffffff';
    drawPaperTag(paper, { x: TOWER_X, y: towerBase.y - this.towerHeight - 44 }, 210, 56, priceColor, priceText, priceLabel, k, 405);

    // Red lock-out X badge at 3.1s during hook
    if (this.lockFired && (this.beats.current === 'hook' || this.beats.current === 'jump')) {
      drawPaperTag(paper, { x: TOWER_X - 75, y: towerBase.y - 95 }, 165, 48, '#c93b3b', '#ffffff', 'NOT ENOUGH', k, 408);
    }

    // 2. Stacking Cost Blocks (11.2s, 14.0s, 16.5s)
    for (let i = 0; i < this.blocks.length; i++) {
      const b = this.blocks[i];
      if (t < b.dropAt) continue;
      drawPaperTag(paper, { x: STACK_X, y: b.spring.pos.y }, 245, 76, pal.blockBg, pal.blockText, b.label, k, 420 + i, b.sub);
    }

    // 3. Catch Phase: Cash Barrier blocking Golden Key (20 - 29s)
    if (this.beats.current === 'catch') {
      drawGoldenKey(paper, { x: KEY_X, y: 840 + Math.sin(t * 4) * 8 }, 1.9, k, -0.2);
      if (this.barrierDrop > 0.02) {
        const wallY = 740 + 180 * this.barrierDrop;
        drawPaperTag(paper, { x: 640, y: wallY }, 285, 92, '#d64545', '#ffffff', '₹9L IN CASH', k, 450, 'BANKS WON’T FINANCE');
      }
    }

    // 4. Tomorrow Teaser: Whitefield, Sarjapur, North Bengaluru (29 - 36s)
    const locs: [number, number, string][] = [
      [1280, 31.0, 'WHITEFIELD'],
      [1680, 32.6, 'SARJAPUR'],
      [2080, 34.1, 'N. BENGALURU'],
    ];
    for (let i = 0; i < locs.length; i++) {
      const [lx, showAt, name] = locs[i];
      const u = t >= showAt ? overshoot(clamp((t - showAt) / 0.55)) : 0;
      if (u <= 0.02) continue;
      const ly = this.groundY(lx);
      drawApartmentTower(paper, { x: lx, y: ly }, 150, 190 * u, pal, 0.7, 500 + i * 10);
      drawPaperTag(paper, { x: lx, y: ly - 190 * u - 46 }, 230, 68, pal.cardBg, pal.cardText, name, k, 510 + i, '₹2.5 Cr GUIDE');
    }

    // 5. Verified Home (36 - 41.5s)
    const homeBase = { x: HOME_X, y: this.groundY(HOME_X) };
    drawVerifiedHome(paper, homeBase, pal, this.unlockGlow, 600);
    if (this.unlockGlow > 0.1) {
      paper.layer(this.unlockGlow * 0.45, () => {
        const g = ctx.createRadialGradient(HOME_X, homeBase.y - 90, 20, HOME_X, homeBase.y - 90, 340);
        g.addColorStop(0, 'rgba(255, 214, 120, 0.9)');
        g.addColorStop(1, 'rgba(255, 190, 90, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(HOME_X - 380, homeBase.y - 460, 760, 760);
      }, 'screen');
    }

    // 6. Buyer character
    this.buyer.draw(paper, zoom, t);
  }

  protected draw(t: number, frame: number): void {
    this.drawBackdrop(t, frame);
    this.drawMidground(t, this.currentZoom);
    this.drawForeground(t, this.currentZoom);
    vignette(this.ctx, [8, 10, 18], 0.34, 0.44);
    this.postGrade(t, frame);
    grain(this.ctx, frame, 0.055);

    // Top-safe headline badge (Reels safe zone y=290)
    const topBanner =
      this.beats.current === 'hook' ? '₹1.5 Cr BUDGET?' :
      this.beats.current === 'jump' ? 'TRUE COST: ₹1.75 Cr' :
      this.beats.current === 'stack' ? 'HIDDEN BUYING COSTS' :
      this.beats.current === 'catch' ? 'NO LOAN ON STAMP DUTY' :
      this.beats.current === 'tomorrow' ? 'DAY 5 · TOMORROW: ₹2.5 Cr' :
      'acre&key · acrenkey.com';

    caption(this.ctx, topBanner, {
      alpha: 0.96,
      y: 300,
      font: '800 44px Montserrat, sans-serif',
      color: '#fff8ec',
      glow: 'rgba(10, 12, 22, 0.85)',
    });

    caption(this.ctx, this.meta.label, {
      alpha: 0.72,
      y: 230,
      font: '700 24px Montserrat, sans-serif',
      color: '#e5ecf5',
      glow: 'rgba(10, 12, 22, 0.75)',
    });

    if (this.beats.current === 'outro') {
      const a = ramp(this.beats.since(t), 0.5, 1.4);
      caption(this.ctx, 'ONE DAY · ONE LESSON', {
        alpha: a,
        y: 410,
        font: '700 32px Montserrat, sans-serif',
        color: '#ffd88a',
        glow: 'rgba(10, 12, 22, 0.85)',
      });
      caption(this.ctx, 'BETTER HOME BUYING DECISIONS', {
        alpha: a,
        y: 465,
        font: '500 26px Montserrat, sans-serif',
        color: '#f2f5fa',
        glow: 'rgba(10, 12, 22, 0.85)',
      });
    }

    const fade = Math.max(1 - Math.min(1, t / 0.4), Math.max(0, (t - 40.7) / 0.8));
    if (fade > 0.005) wash(this.ctx, '#06080f', fade);
  }

  soundtrack(sampleRate: number): Stereo {
    return buildAcrenkeySoundtrack(this, this.sound, this.beats, this.meta.style, sampleRate);
  }
}
