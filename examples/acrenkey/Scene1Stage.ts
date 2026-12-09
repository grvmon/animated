import {
  Beats,
  Camera,
  Edit,
  Particles,
  Stage,
  type Stereo,
  clamp,
  fillGradient,
  grain,
  overshoot,
  vignette,
} from '../../src';
import { drawPerspectiveApartment } from './bengaluru';
import { buildHniSoundtrack } from './hniSound';
import { HniHuman } from './human';
import {
  V_H,
  V_W,
  drawLeanCaption,
  drawPosterSandstoneStreet,
  drawPosterSkyAndPaper,
  drawPosterSkylineAndFoliage,
  drawPosterWordmarkAndHook,
} from './vellumUi';

type Scene1Shot = 'hook' | 'hookClose';

/**
 * Standalone Scene 1 (0-6s, 9:16 1080x1920): 3/4 isometric Bengaluru travertine & copper
 * diorama poster (`Option A`: strict `[60..960, 250..1470]` safe-area typography + tactile
 * vellum layers, cast street shadow, and synced normalized voiceover).
 */
export class Scene1Stage extends Stage {
  private readonly cam = new Camera(540, { width: V_W, height: V_H, stiffness: 4.5, damping: 4.8, handheld: 0.9 });
  private readonly buyer: HniHuman;
  private readonly beats: Beats<'hook'>;
  private readonly edit: Edit<Scene1Shot>;
  private readonly dust = new Particles({ seed: 91, gravity: 1100, drag: 1.6, floor: x => this.groundY(x) });

  private currentZoom = 1.0;
  private gateClosed = 0;
  private snap1 = false;

  constructor(canvas: HTMLCanvasElement) {
    super(canvas, { width: V_W, height: V_H, duration: 6.0, preroll: 0.6 });
    this.paper.light = { x: -0.68, y: 0.72 };
    this.paper.shadowColor = 'rgba(43, 45, 49, 0.28)';

    this.buyer = new HniHuman(this.world, 152, x => this.groundY(x));

    this.beats = new Beats<'hook'>('hook', {
      hook: {
        during: ({ since }) => {
          this.buyer.intent.holdMode = 'none';
          if (since < 2.85) {
            this.buyer.intent.speed = 32;
            this.buyer.intent.brow = 0.08;
            this.buyer.intent.look = { x: 650, y: 890 };
          } else {
            this.buyer.intent.speed = 0;
            this.buyer.intent.look = { x: 645, y: 905 };
            if (since < 3.1) {
              // Anticipation beat right before bronze entrance shutters slam
              this.buyer.intent.brow = -0.3;
              this.buyer.intent.crouch = 2;
            } else {
              this.gateClosed = overshoot(clamp((since - 3.1) / 0.35));
              this.buyer.intent.surprise = 0.88;
              this.buyer.intent.brow = 0.82;
              this.buyer.intent.mouthOpen = 0.4;
              this.buyer.intent.lean = -0.02;
              this.buyer.intent.crouch = 0.5;
              if (!this.snap1) {
                this.snap1 = true;
                this.cue('snap', { gain: 1.0, pan: 0.1 });
                this.dust.emit(
                  { x: 560, y: 1222 },
                  12,
                  { angle: -Math.PI * 0.68, spread: 1.3, speed: [90, 220], life: [0.3, 0.65], size: [3, 6] },
                );
              }
            }
          }
        },
        after: 6.0,
      },
    });

    this.edit = new Edit<Scene1Shot>('hook', {
      hook: {
        frame: ({ since }) => ({ x: 540 + since * 3.5, y: 970, zoom: 1.0 + since * 0.012, handheld: 0.85 }),
        next: () => (this.beats.since(this.time) >= 3.05 ? 'hookClose' : false),
      },
      hookClose: {
        frame: ({ since }) => {
          const kick = Math.max(0, 1 - since / 0.42);
          return {
            x: 562,
            y: 972,
            zoom: 1.085 + kick * 0.032,
            handheld: 0.7 + kick * 4.5,
          };
        },
        cut: false,
      },
    });
  }

  private groundY(x: number): number {
    return 1344 + Math.sin(x * 0.0012) * 3;
  }

  protected start(): void {
    const f = { x: 540, y: 970, zoom: 1.0, handheld: 0.85 };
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
      this.cue('thud', { gain: 0.22, pan: -0.15 });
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
      shot: this.edit.current,
      buyerX: Math.round(this.buyer.x),
      gateClosed: Number(this.gateClosed.toFixed(2)),
    };
  }

  protected draw(t: number, frame: number): void {
    const { ctx, paper, cam } = this;
    const z = this.currentZoom;

    // 0. Warm Alabaster -> Sunlit Sandstone sky + torn diagonal paper ridge + overhanging leaves + sun + clouds
    fillGradient(ctx, [
      [0, '#F5EFE5'],
      [0.52, '#EFE6D8'],
      [1, '#E4D5C1'],
    ]);
    drawPosterSkyAndPaper(paper, cam, t);

    // 1. Distant hazy cityscape spire silhouette & lush olive-sage foliage mounds
    drawPosterSkylineAndFoliage(paper, cam, t);

    // 2. Action Plane (depth 1.0): Travertine-curbed sandstone boulevard, 3/4 Residence, & Casual Protagonist
    paper.edgeColor = 'rgba(43, 45, 49, 0.14)';
    cam.layer(paper, 1, v => {
      drawPosterSandstoneStreet(paper, v, 1265);

      drawPerspectiveApartment(paper, { x: 755, y: 1265 }, {
        frontW: 415,
        sideW: 195,
        height: 585,
        gateClosed: this.gateClosed,
        plaquePrice: '₹1.50 Cr',
        seed: 101,
      });

      this.buyer.draw(paper, z, t, false, 'casual34');

      this.dust.draw((p, u) => {
        ctx.fillStyle = `rgba(137, 121, 105, ${(1 - u) * 0.58})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    // 3. Soft edge vignette + organic cotton-rag grain + Screen-pinned Serif Brand & Hook + Synced Captions
    vignette(ctx, [43, 45, 49], 0.08, 0.55);
    grain(ctx, frame, 0.085);

    drawPosterWordmarkAndHook(paper, ctx, t);
    drawLeanCaption(ctx, t, false, 6.2, 68);
  }

  soundtrack(sampleRate: number): Stereo {
    return buildHniSoundtrack(this, this.sound, this.beats, sampleRate);
  }
}
