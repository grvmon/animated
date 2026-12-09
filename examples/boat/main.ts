import {
  Beats,
  Camera,
  Edit,
  Particles,
  type PropMaker,
  type PropSet,
  type RainSpec,
  Stage,
  type Stereo,
  type V,
  building,
  clamp,
  drawDrips,
  drawProps,
  drawRain,
  drawRipples,
  fillGradient,
  grain,
  noise1,
  ramp,
  scatter,
  vignette,
  wash,
  within,
} from '../../src';
import { PaperBoat } from './boat';
import { type BoatBeat, buildBoatSoundtrack } from './sound';

const W = 1920;
const H = 1080;

const SNAG_X = 960;
const LANTERN_X = 1650;

type Shot = 'wide' | 'close' | 'settle';

function groundY(x: number): number {
  return 760 + x * 0.036;
}

function streetLampMaker(): PropMaker {
  return (r, x, y, seed) => {
    const h = within(r, [240, 320]);
    const lit = r() > 0.25;
    return {
      x,
      y,
      draw(paper, sway) {
        const topX = x + sway * 10;
        const topY = y - h;
        paper.line([{ x, y: y + 40 }, { x: topX, y: topY }], '#1c2433', 7);
        paper.line([{ x: topX, y: topY + 10 }, { x: topX + 34, y: topY }], '#1c2433', 5);
        if (lit) {
          paper.piece(
            [
              { x: topX + 24, y: topY + 2 },
              { x: topX + 44, y: topY + 2 },
              { x: topX + 41, y: topY + 22 },
              { x: topX + 27, y: topY + 22 },
            ],
            '#ffcf7a',
            { seed, tear: 0.7, shadow: 0, edge: false },
          );
        }
      },
    };
  };
}

function picketPostMaker(): PropMaker {
  return (r, x, y, seed) => {
    const h = within(r, [75, 115]);
    return {
      x,
      y,
      draw(paper, sway) {
        const lean = sway * 6;
        paper.piece(
          [
            { x: x - 9, y: y + 20 },
            { x: x - 8 + lean, y: y - h },
            { x: x + 8 + lean, y: y - h - 4 },
            { x: x + 9, y: y + 20 },
          ],
          '#273348',
          { seed, tear: 1.1, shadow: 4 },
        );
      },
    };
  };
}

/**
 * A 10-second paper-cutout short: a folded notebook-paper boat navigates a rainstorm
 * gutter, snags against a wet curb stone under a lightning squall, rides a swelling
 * rain surge clear over the stone, and glides into warm lantern light.
 */
export class BoatScene extends Stage {
  private readonly cam = new Camera(320, { width: W, height: H, stiffness: 5, damping: 4.5, handheld: 2.5 });
  private readonly boat: PaperBoat;
  private readonly beats: Beats<BoatBeat>;
  private readonly edit: Edit<Shot>;
  private readonly splash = new Particles({ seed: 71, gravity: 1500, drag: 1.4, floor: x => this.waterY(x) });

  private readonly skyline: PropSet;
  private readonly midProps: PropSet;

  private storm = 0.25;
  private surgeLevel = 0;
  private lightningAt = -Infinity;
  private thunderFired = false;
  private currentZoom = 1.35;

  constructor(canvas: HTMLCanvasElement) {
    super(canvas, { duration: 10, preroll: 0.6 });
    this.paper.light = { x: -0.75, y: 0.66 };
    this.paper.shadowColor = 'rgba(8, 10, 22, 0.42)';

    const startX = 320;
    this.boat = new PaperBoat(startX, this.waterY(startX) + 8);

    this.skyline = scatter({
      seed: 12,
      from: -400,
      to: 1600,
      spacing: [105, 150],
      ground: x => 700 + x * 0.015,
      makers: [{ make: building({ width: [75, 140], height: [160, 340], colors: ['#232d42', '#1d2638', '#2a354d'], window: '#f5be6b', lit: 0.22, base: 300 }), weight: 1 }],
    });

    this.midProps = scatter({
      seed: 29,
      from: -400,
      to: 2000,
      spacing: [130, 185],
      ground: x => 740 + x * 0.024,
      avoid: [[SNAG_X * 0.42 - 90, SNAG_X * 0.42 + 90]],
      makers: [
        { make: streetLampMaker(), weight: 0.45 },
        { make: picketPostMaker(), weight: 0.55 },
      ],
    });

    this.beats = new Beats<BoatBeat>('sail', {
      sail: {
        during: ({ since }) => {
          this.storm = 0.25 + 0.15 * ramp(since, 1.5, 3.0);
          this.boat.intent.flow = 205;
          this.boat.intent.gust = 0.08 + Math.sin(this.time * 2.2) * 0.04;
          this.boat.intent.snagX = SNAG_X;
          this.boat.intent.snagTopY = this.snagTopY();
        },
        next: () => (this.boat.snagged ? 'snag' : false),
        after: 3.4,
        then: 'snag',
      },
      snag: {
        enter: ({ t }) => {
          this.lightningAt = t;
          this.thunderFired = false;
          this.splash.emit({ x: SNAG_X - 8, y: this.waterY(SNAG_X) - 6 }, 18, {
            angle: -Math.PI * 0.68,
            spread: 1.1,
            speed: [180, 390],
            life: [0.35, 0.75],
            size: [2.5, 5.5],
          });
        },
        during: ({ since, t }) => {
          this.storm = 0.85 + 0.15 * Math.sin(t * 9);
          this.boat.intent.flow = 150;
          this.boat.intent.gust = 0.65 + Math.sin(t * 7.5) * 0.22;
          this.boat.intent.snagX = SNAG_X;
          this.boat.intent.snagTopY = this.snagTopY();
          if (!this.thunderFired && since >= 0.16) {
            this.thunderFired = true;
            this.cue('thunder', { gain: 1.0, pan: -0.15 });
          }
          if (Math.floor((t - this.dt) * 8) !== Math.floor(t * 8)) {
            this.splash.emit({ x: SNAG_X - 10, y: this.waterY(SNAG_X) - 2 }, 3, {
              angle: -Math.PI * 0.62,
              spread: 0.9,
              speed: [110, 220],
              life: [0.25, 0.5],
              size: [2, 4],
            });
          }
        },
        after: 2.4,
        then: 'surge',
      },
      surge: {
        enter: () => {
          this.cue('surge', { gain: 0.95, pan: this.panOf(this.boat.x) });
        },
        during: ({ since, t }) => {
          this.storm = 0.7 - 0.25 * ramp(since, 0.6, 2.0);
          // Rising swell lifts the water above the snag lip
          this.surgeLevel = 40 * ramp(since, 0.1, 1.05);
          this.boat.intent.flow = 230;
          this.boat.intent.gust = 0.28 + Math.sin(t * 5) * 0.1;
          this.boat.intent.snagX = SNAG_X;
          this.boat.intent.snagTopY = this.snagTopY();
          this.boat.intent.surgeLift = 12 * ramp(since, 0.15, 0.9);
        },
        next: () => (this.boat.cleared && this.boat.x > SNAG_X + 160 ? 'harbor' : false),
        after: 2.3,
        then: 'harbor',
      },
      harbor: {
        during: ({ since }) => {
          this.storm = 0.35 - 0.15 * ramp(since, 0, 1.8);
          this.surgeLevel = 40 * (1 - 0.45 * ramp(since, 0, 1.5));
          this.boat.intent.flow = 220;
          this.boat.intent.gust = 0.05;
        },
      },
    });

    this.edit = new Edit<Shot>('wide', {
      wide: {
        frame: () => ({ x: this.boat.x + 210, y: this.boat.y - 75, zoom: 1.32, handheld: 2.5 }),
        next: () => (this.beats.reached('snag') ? 'close' : false),
      },
      close: {
        frame: ({ since }) => ({
          x: this.boat.x + 26,
          y: this.boat.y - 42,
          zoom: 2.55 - 0.15 * ramp(since, 0, 2),
          handheld: 6.5,
          roll: -0.025,
        }),
        next: () => (this.boat.cleared ? 'settle' : false),
      },
      settle: {
        frame: ({ since }) => ({
          x: Math.min(LANTERN_X - 110, this.boat.x + 150),
          y: this.boat.y - 68,
          zoom: 1.55 - 0.15 * ramp(since, 0.4, 2.2),
          handheld: 2.2,
          roll: 0,
        }),
      },
    });
  }

  private snagTopY(): number {
    return groundY(SNAG_X) - 42;
  }

  private waterY(x: number, t = this.time): number {
    const base = groundY(x) - 18 - this.surgeLevel;
    const wave1 = Math.sin(x * 0.026 - t * 4.4) * (4.5 + this.storm * 4.5);
    const wave2 = noise1(x * 0.014 - t * 2.2, 5) * (3.5 + this.storm * 3);
    // Localized crest around the snag during surge
    const surgeCrest = this.surgeLevel * 0.25 * Math.exp(-((x - (SNAG_X - 10)) ** 2) / 16000);
    return base + wave1 + wave2 - surgeCrest;
  }

  private waterSlope(x: number): number {
    return (this.waterY(x + 12) - this.waterY(x - 12)) / 24;
  }

  private panOf(x: number): number {
    const scr = this.cam.toScreen({ x, y: this.boat.y }, 1);
    return clamp((scr.x / W) * 2 - 1, -0.85, 0.85);
  }

  protected start(): void {
    const f = { x: this.boat.x + 210, y: this.boat.y - 75, zoom: 1.32, handheld: 2.5 };
    this.cam.cut(f);
    this.currentZoom = f.zoom;
  }

  protected update(t: number, dt: number): void {
    this.boat.rest();
    if (!this.settling) {
      this.beats.update(t, dt);
      this.edit.update(t, dt);
    }
    this.boat.update(
      dt,
      t,
      x => this.waterY(x, t),
      x => this.waterSlope(x),
      this.settling,
      {
        onSnagHit: (at, speed) => {
          this.cue('snag', { gain: clamp(speed / 170, 0.65, 1.15), pan: this.panOf(at.x) });
          this.splash.emit(at, 14, { angle: -Math.PI * 0.72, spread: 1.0, speed: [150, 330], life: [0.3, 0.7], size: [2.5, 5] });
        },
        onSnagClear: at => {
          this.splash.emit(at, 20, { angle: -Math.PI * 0.45, spread: 1.2, speed: [190, 380], life: [0.35, 0.75], size: [3, 5.5] });
        },
        onRainTap: at => {
          this.cue('plip', { gain: 0.55 + this.storm * 0.55, pan: this.panOf(at.x) });
        },
      },
    );
    this.splash.update(dt);

    if (!this.settling) {
      this.level('storm', this.storm);
      this.level('flow', clamp(Math.abs(this.boat.vx) / 230 + (this.surgeLevel > 2 ? 0.4 : 0), 0, 1));
    }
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
      boatX: Math.round(this.boat.x),
      boatY: Math.round(this.boat.y),
      waterY: Math.round(this.waterY(this.boat.x)),
      snagged: this.boat.snagged,
      cleared: this.boat.cleared,
      wet: Number(this.boat.wetness.toFixed(2)),
      beats: this.beats.history.map(b => `${b.beat}@${b.at.toFixed(2)}`),
    };
  }

  protected draw(t: number, frame: number): void {
    const { ctx, paper, cam } = this;
    const z = this.currentZoom;
    const flashAge = t - this.lightningAt;
    const flash = flashAge >= 0 && flashAge < 0.34
      ? (flashAge < 0.08 ? 1 - flashAge / 0.08 : flashAge > 0.14 && flashAge < 0.25 ? 0.7 * (1 - (flashAge - 0.14) / 0.11) : 0)
      : 0;

    // 0. Twilight storm sky backdrop
    fillGradient(ctx, [
      [0, flash > 0.1 ? '#364a6e' : '#101829'],
      [0.58, flash > 0.1 ? '#4b6186' : '#1f2d46'],
      [1, '#3d4c63'],
    ]);

    // 1. Far horizon glow (depth 0.04)
    cam.layer(paper, 0.04, v => {
      const gx = cam.toLayer(LANTERN_X, 0.04);
      const g = ctx.createRadialGradient(gx, 660, 15, gx, 660, 480);
      g.addColorStop(0, 'rgba(255, 198, 112, 0.22)');
      g.addColorStop(1, 'rgba(255, 198, 112, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(v.from - 100, v.top, v.to - v.from + 200, v.bottom - v.top);
    });

    // 2. Distant rain-darkened skyline (depth 0.18)
    paper.edgeColor = 'rgba(180, 198, 230, 0.07)';
    cam.layer(paper, 0.18, v => {
      drawProps(paper, this.skyline, v.from - 120, v.to + 120, () => 0, t);
    });

    // 3. Mid-depth wet streetlamps & picket posts (depth 0.42)
    paper.edgeColor = 'rgba(205, 220, 245, 0.12)';
    cam.layer(paper, 0.42, v => {
      const sway = (px: number) => Math.sin(t * 2.5 + px * 0.01) * (0.3 + this.storm);
      drawProps(paper, this.midProps, v.from - 80, v.to + 80, sway, t);
    });

    // 4. Action plane (depth 1.0): curb, snag stone, warm lantern, water, boat, splashes, rain
    paper.edgeColor = 'rgba(255, 244, 225, 0.24)';
    cam.layer(paper, 1, v => {
      const from = v.from - 80;
      const to = v.to + 80;

      // Curb wall behind the gutter + top bevel & stone joints
      const curbPts: V[] = [];
      const curbTop: V[] = [];
      for (let x = from; x <= to; x += 60) {
        const cy = groundY(x) - 64 + noise1(x * 0.02, 4) * 3;
        curbPts.push({ x, y: cy });
        curbTop.push({ x, y: cy + 2 });
      }
      curbPts.push({ x: to, y: v.bottom + 200 }, { x: from, y: v.bottom + 200 });
      paper.piece(curbPts, '#2b3447', { seed: 3, tear: 1.8, shadow: 10 });
      paper.line(curbTop, 'rgba(130, 152, 188, 0.25)', 3 * Math.pow(z, -0.55));
      for (let x = Math.floor(from / 180) * 180; x <= to; x += 180) {
        const cy = groundY(x) - 62;
        paper.line([{ x, y: cy }, { x: x + 2, y: cy + 44 }], 'rgba(12, 16, 28, 0.35)', 2 * Math.pow(z, -0.55));
      }

      // Cozy culvert stone shelter & hanging warm storm lantern at LANTERN_X
      const lx = LANTERN_X;
      const ly = groundY(lx) - 188;
      paper.piece(
        [
          { x: lx - 84, y: v.bottom + 200 },
          { x: lx - 84, y: ly + 12 },
          { x: lx - 12, y: ly - 54 },
          { x: lx + 84, y: ly - 54 },
          { x: lx + 115, y: v.bottom + 200 },
        ],
        '#1d2434',
        { seed: 8, tear: 1.6, shadow: 9 },
      );
      paper.piece(
        [
          { x: lx - 56, y: v.bottom + 200 },
          { x: lx - 56, y: ly + 30 },
          { x: lx + 4, y: ly - 18 },
          { x: lx + 64, y: ly - 18 },
          { x: lx + 64, y: v.bottom + 200 },
        ],
        '#2c2628',
        { seed: 11, tear: 1.2, shadow: 0, edge: false },
      );
      paper.line([{ x: lx, y: ly - 54 }, { x: lx, y: ly - 24 }], '#111622', 4);
      paper.piece(
        [
          { x: lx - 15, y: ly - 24 },
          { x: lx + 15, y: ly - 24 },
          { x: lx + 12, y: ly + 8 },
          { x: lx - 12, y: ly + 8 },
        ],
        '#ffdb8c',
        { seed: 9, tear: 0.8, shadow: 0, edge: false },
      );

      // Soft seamless golden lantern cone ('screen' layer, no hard polygon edge)
      const cone: V[] = [
        { x: lx - 14, y: ly - 4 },
        { x: lx + 14, y: ly - 4 },
        { x: lx + 280, y: groundY(lx + 280) + 180 },
        { x: lx - 420, y: groundY(lx - 420) + 180 },
      ];
      paper.layer(0.55, () => {
        const lc = paper.context;
        const g = lc.createRadialGradient(lx, ly, 10, lx - 30, groundY(lx) - 35, 370);
        g.addColorStop(0, 'rgba(255, 224, 145, 0.95)');
        g.addColorStop(0.38, 'rgba(255, 184, 96, 0.42)');
        g.addColorStop(0.78, 'rgba(255, 160, 72, 0.08)');
        g.addColorStop(1, 'rgba(255, 150, 65, 0)');
        lc.save();
        lc.beginPath();
        cone.forEach((p, i) => (i ? lc.lineTo(p.x, p.y) : lc.moveTo(p.x, p.y)));
        lc.closePath();
        lc.clip();
        lc.fillStyle = g;
        lc.fillRect(lx - 450, ly - 60, 760, 520);
        lc.restore();
      }, 'screen');

      // Snagging cobblestone wedge at SNAG_X (extends down off-screen so no submerged edge floats)
      const snagTop = this.snagTopY();
      const stonePoly: V[] = [
        { x: SNAG_X - 28, y: v.bottom + 200 },
        { x: SNAG_X - 22, y: snagTop + 8 },
        { x: SNAG_X + 6, y: snagTop },
        { x: SNAG_X + 38, y: snagTop + 14 },
        { x: SNAG_X + 46, y: v.bottom + 200 },
      ];
      paper.piece(stonePoly, '#4c586e', {
        seed: 15,
        tear: 1.6,
        shadow: 7,
        rim: { color: 'rgba(195, 215, 245, 0.45)', width: 2.5 * Math.pow(z, -0.55) },
      });

      // Drips falling off the curb edge & snag stone
      drawDrips(
        ctx,
        [
          { x: SNAG_X + 8, y: snagTop + 2 },
          { x: 560, y: groundY(560) - 60 },
          { x: 1320, y: groundY(1320) - 60 },
        ],
        groundY(SNAG_X) + 10,
        { seed: 61, period: 0.85, bead: 3.2, gravity: 900, rgb: '210, 226, 248', alpha: 0.65 },
        t,
      );

      // The paper boat on the water surface
      this.boat.draw(paper, z, t);

      // Flowing gutter water strip (clips around snag top until surge rises above it!)
      const waterPts: V[] = [];
      for (let x = from; x <= to; x += 28) waterPts.push({ x, y: this.waterY(x, t) });
      waterPts.push({ x: to, y: v.bottom + 200 }, { x: from, y: v.bottom + 200 });

      paper.layer(0.7, () => {
        const wg = ctx.createLinearGradient(0, groundY(this.boat.x) - 60, 0, groundY(this.boat.x) + 120);
        wg.addColorStop(0, '#4f6d8c');
        wg.addColorStop(0.45, '#2b3e57');
        wg.addColorStop(1, '#182436');
        paper.piece(waterPts, wg, { seed: 22, tear: 1.5, shadow: 4 });
      });

      // Re-draw snag stone cap above water when water hasn't submerged it yet
      const snagWaterY = this.waterY(SNAG_X, t);
      if (snagWaterY > snagTop + 3) {
        paper.clip(
          [
            { x: SNAG_X - 40, y: snagTop - 15 },
            { x: SNAG_X + 55, y: snagTop - 15 },
            { x: SNAG_X + 55, y: snagWaterY + 2 },
            { x: SNAG_X - 40, y: snagWaterY + 2 },
          ],
          () => {
            paper.piece(stonePoly, '#4c586e', { seed: 15, tear: 1.6, shadow: 0 });
          },
        );
      }

      // Surface crest highlight & ripples
      const crest: V[] = [];
      for (let x = from; x <= to; x += 28) crest.push({ x, y: this.waterY(x, t) });
      paper.line(crest, 'rgba(210, 232, 255, 0.36)', 2.4 * Math.pow(z, -0.55));
      drawRipples(
        ctx,
        { x: this.boat.x + 80, y: this.waterY(this.boat.x + 80, t) + 18 },
        520,
        16,
        { seed: 31, rate: 5.5 + this.storm * 5, life: 0.75, size: 22, squash: 0.25, rgb: '215, 234, 255', alpha: 0.42 },
        t,
      );

      // Splash particles
      this.splash.draw((p, u) => {
        ctx.fillStyle = `rgba(220, 236, 255, ${(1 - u) * 0.85})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - u * 0.4), 0, Math.PI * 2);
        ctx.fill();
      });

      // Action-plane rain colliding with boat sail and water surface
      const rainScale = Math.pow(Math.max(0.5, z), -0.65);
      const rainSpec: RainSpec = {
        seed: 77,
        density: 2.2 + this.storm * 2.0,
        period: 0.46 - this.storm * 0.16,
        speed: 1450 + this.storm * 350,
        slant: 0.14 + this.storm * 0.14,
        length: 44 + this.storm * 20,
        width: 1.8 * rainScale,
        rgb: '205, 222, 246',
        alpha: [0.22, 0.56],
        splash: { color: 'rgba(220, 236, 255, 0.65)', size: 7.5 * rainScale, life: 0.22 },
      };
      const floorFn = (rx: number) => Math.min(this.waterY(rx, t), this.boat.sailFloor(rx));
      drawRain(ctx, rainSpec, v, t, floorFn);

      // Golden rain glinting inside the lantern cone
      paper.clip(cone, () => {
        drawRain(
          ctx,
          { ...rainSpec, seed: 78, density: 2.6, rgb: '255, 224, 152', alpha: [0.35, 0.78] },
          v,
          t,
          floorFn,
        );
      });
    });

    // 5. Blurred foreground dark curb rim (depth 1.38), kept low so it never blocks the boat
    paper.layer(0.95, () => {
      cam.layer(paper, 1.38, v => {
        const fg: V[] = [
          { x: v.from - 100, y: v.bottom - 55 },
          { x: v.to + 100, y: v.bottom - 35 },
          { x: v.to + 100, y: v.bottom + 140 },
          { x: v.from - 100, y: v.bottom + 140 },
        ];
        paper.piece(fg, '#0e1420', { seed: 91, tear: 2.5, shadow: 0, edge: false });
      });
    }, 'source-over', 'blur(5px)');

    // 6. Fast near-camera rain veil (depth 2.1)
    cam.layer(paper, 2.1, v => {
      drawRain(
        ctx,
        {
          seed: 88,
          density: 0.55 + this.storm * 0.45,
          period: 0.36,
          speed: 2200,
          slant: 0.22,
          length: 95,
          width: 2.6 * Math.pow(z, -0.65),
          rgb: '215, 228, 248',
          alpha: [0.1, 0.24],
        },
        v,
        t,
      );
    });

    // Screen-space finishing: vignette → lightning screen flash → grain → fade in/out
    vignette(ctx, [8, 12, 24], 0.46, 0.35);
    if (flash > 0.01) wash(ctx, '#dcebff', flash * 0.42, 'screen');
    grain(ctx, frame, 0.07);
    const fadeIn = 1 - Math.min(1, t / 0.65);
    const fadeOut = Math.max(0, (t - 9.2) / 0.8);
    const fade = Math.max(fadeIn, fadeOut);
    if (fade > 0.005) wash(ctx, '#05070d', fade);
  }

  soundtrack(sampleRate: number): Stereo {
    return buildBoatSoundtrack(this, this.sound, this.beats, sampleRate);
  }
}
