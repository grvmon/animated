import {
  Fire,
  type PropSet,
  type RidgeSpec,
  Tracks,
  type V,
  building,
  circlePoly,
  darkness,
  drawProps,
  drawRain,
  drawRidge,
  drawRipples,
  drawShafts,
  drawSky,
  drawSnow,
  drawSpray,
  fillGradient,
  flora,
  grade,
  scatter,
  starSky,
} from '../../src';
import { AcreKeyBaseScene } from './base';

const SB_FAR: RidgeSpec = { seed: 1, base: 1090, amp: 65, freq: 0.0018, color: '#a5cbb0', tear: 2.5, shadow: 0 };
const SB_MID: RidgeSpec = { seed: 2, base: 1185, amp: 50, freq: 0.0024, color: '#7eae74', tear: 2.2, bands: [{ offset: 60, color: '#68985f' }] };

function groundPoly(groundY: (x: number) => number, from: number, to: number, bottom: number): V[] {
  const pts: V[] = [];
  for (let x = from - 60; x <= to + 60; x += 54) pts.push({ x, y: groundY(x) });
  pts.push({ x: to + 60, y: bottom + 220 }, { x: from - 60, y: bottom + 220 });
  return pts;
}

/**
 * 01 · STORYBOOK DAYLIGHT (9:16)
 */
export class AkStorybookScene extends AcreKeyBaseScene {
  private readonly trees: PropSet;
  private readonly tufts: PropSet;

  constructor(canvas: HTMLCanvasElement) {
    super(canvas, {
      style: 'storybook',
      label: '01 · STORYBOOK DAYLIGHT',
      palette: {
        skin: '#f2c3a0',
        coat: '#2d5a4c',
        coatDark: '#1d3d33',
        pants: '#364156',
        scarf: '#e86a4b',
        hair: '#2a1d19',
        rim: 'rgba(255, 245, 200, 0.85)',
        shade: 'rgba(40, 22, 12, 0.25)',
        accent: '#d95b43',
        tower: '#e8dfd1',
        towerWindow: '#7395ae',
        towerLit: '#ffe299',
        blockBg: '#fff4d9',
        blockText: '#222834',
        cardBg: '#fdf8ec',
        cardText: '#1e2733',
        ground: '#6a9e58',
      },
    });
    this.paper.light = { x: -0.65, y: 0.75 };
    this.trees = scatter({
      seed: 12,
      from: -300,
      to: 3200,
      spacing: [180, 290],
      ground: x => 1210 + Math.sin(x * 0.002) * 18,
      makers: [{ make: flora.tree({ height: [160, 230], canopy: [55, 80], trunk: '#6b4c3b', leaves: ['#5d8b58', '#75a66e', '#94c07e'], light: '#e8f5b8', loose: false }), weight: 1 }],
    });
    this.tufts = scatter({
      seed: 19,
      from: -300,
      to: 3200,
      spacing: [85, 155],
      ground: x => this.groundY(x),
      makers: [
        { make: flora.tuft({ blades: [3, 5], height: [24, 42], width: 4, colors: ['#58874a', '#6ca158'] }), weight: 0.65 },
        { make: flora.flower({ height: [26, 44], petals: ['#ff7a8a', '#ffd25a', '#f79cff'], stem: '#517e44', size: [7, 11] }), weight: 0.35 },
      ],
    });
  }

  protected drawBackdrop(): void {
    fillGradient(this.ctx, [[0, '#7fc5ed'], [0.55, '#d6ecf7'], [1, '#fcefc7']]);
    this.cam.layer(this.paper, 0.04, () => {
      this.paper.piece(circlePoly({ x: this.cam.toLayer(750, 0.04), y: 420 }, 95, 32), '#fff4c9', { seed: 9, tear: 2, shadow: 0 });
    });
  }

  protected drawMidground(t: number): void {
    this.cam.layer(this.paper, 0.2, v => drawRidge(this.paper, SB_FAR, v.from - 60, v.to + 60, v.bottom + 200));
    this.cam.layer(this.paper, 0.45, v => {
      drawRidge(this.paper, SB_MID, v.from - 60, v.to + 60, v.bottom + 200);
      drawProps(this.paper, this.trees, v.from - 140, v.to + 140, px => Math.sin(t * 2 + px * 0.01) * 0.3, t);
    });
  }

  protected drawForeground(t: number, zoom: number): void {
    this.cam.layer(this.paper, 1, v => {
      this.paper.piece(groundPoly(x => this.groundY(x), v.from, v.to, v.bottom), this.meta.palette.ground, { seed: 3, tear: 2, shadow: 6 });
      drawProps(this.paper, this.tufts, v.from - 60, v.to + 60, px => Math.sin(t * 3 + px * 0.02) * 0.4, t, [{ x: this.buyer.x, y: this.buyer.y }]);
      this.drawStoryLayer(t, zoom);
      this.fx.draw((p, u) => {
        this.ctx.fillStyle = `rgba(255, 240, 198, ${(1 - u) * 0.8})`;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fill();
      });
    });
  }
}

/**
 * 02 · FILM NOIR (9:16): rainy monochrome Bengaluru night, spotlight cones, ripples.
 */
export class AkNoirScene extends AcreKeyBaseScene {
  private readonly skyline: PropSet;

  constructor(canvas: HTMLCanvasElement) {
    super(canvas, {
      style: 'noir',
      label: '02 · FILM NOIR',
      handheld: 3.0,
      palette: {
        skin: '#d9dce3',
        coat: '#bfc4cf',
        coatDark: '#696f7a',
        pants: '#454a54',
        scarf: '#f0f2f7',
        hair: '#1e2129',
        rim: 'rgba(255, 255, 255, 0.92)',
        shade: 'rgba(6, 8, 12, 0.55)',
        accent: '#d6dae3',
        tower: '#323742',
        towerWindow: '#1d2028',
        towerLit: '#f2f4f8',
        blockBg: '#e4e7ee',
        blockText: '#14171f',
        cardBg: '#f2f4f8',
        cardText: '#14171f',
        ground: '#1a1d24',
      },
    });
    this.paper.light = { x: -0.8, y: 0.6 };
    this.skyline = scatter({
      seed: 44,
      from: -400,
      to: 3400,
      spacing: [95, 160],
      ground: () => 1220,
      makers: [{ make: building({ width: [75, 135], height: [210, 420], colors: ['#282c36', '#1c1f26'], window: '#e6e8ed', lit: 0.18, base: 300 }), weight: 1 }],
    });
  }

  protected drawBackdrop(): void {
    fillGradient(this.ctx, [[0, '#0f1218'], [0.65, '#252a36'], [1, '#444b5c']]);
  }

  protected drawMidground(t: number): void {
    this.cam.layer(this.paper, 0.25, v => drawProps(this.paper, this.skyline, v.from - 140, v.to + 140, () => 0, t));
  }

  protected drawForeground(t: number, zoom: number): void {
    this.cam.layer(this.paper, 1, v => {
      this.paper.piece(groundPoly(x => this.groundY(x), v.from, v.to, v.bottom), this.meta.palette.ground, { seed: 5, tear: 1.5, shadow: 8 });
      for (const lx of [535, 1680, 2820]) {
        this.paper.layer(0.35, () => {
          const lc = this.paper.context;
          const g = lc.createRadialGradient(lx, 560, 20, lx, this.groundY(lx), 560);
          g.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
          g.addColorStop(0.6, 'rgba(220, 225, 235, 0.2)');
          g.addColorStop(1, 'rgba(220, 225, 235, 0)');
          lc.fillStyle = g;
          lc.beginPath();
          lc.moveTo(lx - 20, 560);
          lc.lineTo(lx + 20, 560);
          lc.lineTo(lx + 380, this.groundY(lx) + 120);
          lc.lineTo(lx - 380, this.groundY(lx) + 120);
          lc.closePath();
          lc.fill();
        }, 'screen');
      }
      drawRipples(this.ctx, { x: this.buyer.x + 120, y: this.groundY(this.buyer.x) + 40 }, 420, 18, { seed: 8, rate: 7, life: 0.7, size: 24, squash: 0.25, rgb: '235, 240, 250', alpha: 0.35 }, t);
      this.drawStoryLayer(t, zoom);
      this.fx.draw((p, u) => {
        this.ctx.fillStyle = `rgba(235, 240, 250, ${(1 - u) * 0.85})`;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fill();
      });
      drawRain(
        this.ctx,
        {
          seed: 71,
          density: 2.8,
          period: 0.38,
          speed: 1750,
          slant: 0.16,
          length: 55,
          width: 1.9 * Math.pow(zoom, -0.65),
          rgb: '230, 235, 245',
          alpha: [0.22, 0.56],
          splash: { color: 'rgba(240, 245, 255, 0.65)', size: 7, life: 0.2 },
        },
        v,
        t,
        rx => this.groundY(rx),
      );
    });
  }

  protected postGrade(): void {
    grade(this.ctx, 'grayscale(1) contrast(1.22)');
  }
}

/**
 * 03 · SHADOW PUPPET (9:16): firelit cavern wall with darkness() & paper.castShadow()!
 */
export class AkShadowScene extends AcreKeyBaseScene {
  private readonly fire1: Fire;
  private readonly fire2: Fire;

  constructor(canvas: HTMLCanvasElement) {
    super(canvas, {
      style: 'shadow',
      label: '03 · SHADOW PUPPET',
      palette: {
        skin: '#e0b088',
        coat: '#4f3328',
        coatDark: '#2e1d16',
        pants: '#3a251d',
        scarf: '#e05b3c',
        hair: '#1a0f0c',
        rim: 'rgba(255, 185, 95, 0.92)',
        shade: 'rgba(10, 4, 4, 0.65)',
        accent: '#c95138',
        tower: '#3b241d',
        towerWindow: '#21130f',
        towerLit: '#ffcf73',
        blockBg: '#f2c177',
        blockText: '#21130f',
        cardBg: '#fae2b8',
        cardText: '#21130f',
        ground: '#1f1310',
      },
    });
    this.paper.light = { x: -0.9, y: -0.15 };
    this.fire1 = new Fire({ x: 890, y: this.groundY(890) }, { seed: 64, width: 85, height: 150, sparks: 18 });
    this.fire2 = new Fire({ x: 2540, y: this.groundY(2540) }, { seed: 65, width: 85, height: 150, sparks: 18 });
  }

  protected stepWorld(t: number, dt: number): void {
    this.fire1.update(dt, t, 1.1, -0.15 + Math.sin(t * 3) * 0.15);
    this.fire2.update(dt, t, 1.1, 0.15 + Math.cos(t * 2.7) * 0.15);
  }

  protected drawBackdrop(): void {
    fillGradient(this.ctx, [[0, '#160d0b'], [0.65, '#3b241d'], [1, '#241512']]);
  }

  protected drawMidground(): void {}

  protected drawForeground(t: number, zoom: number): void {
    this.cam.layer(this.paper, 1, v => {
      const wall: V[] = [
        { x: v.from - 120, y: v.top - 120 },
        { x: v.to + 120, y: v.top - 120 },
        { x: v.to + 120, y: this.groundY(v.to) + 12 },
        { x: v.from - 120, y: this.groundY(v.from) + 12 },
      ];
      this.paper.piece(wall, '#4a2f25', { seed: 4, tear: 2, shadow: 0, edge: false });

      this.paper.clip(wall, () => {
        const lampPos = this.beats.current === 'tomorrow' || this.beats.current === 'outro'
          ? { x: this.fire2.at.x - 10, y: this.fire2.at.y - 35 }
          : { x: this.fire1.at.x - 10, y: this.fire1.at.y - 35 };
        this.paper.castShadow(
          lampPos,
          1.45 + Math.sin(t * 10) * 0.02,
          () => this.buyer.draw(this.paper, zoom, t),
          { color: 'rgb(12, 6, 8)', blur: 8, alpha: 0.58 },
        );
      });

      darkness(this.paper, v, {
        rgb: '12, 7, 10',
        alpha: 0.72,
        lights: [
          { at: { x: 535, y: 1020 }, radius: 980, strength: 0.92, core: 0.28 },
          { at: { x: 1680, y: 1020 }, radius: 980, strength: 0.92, core: 0.25 },
          { at: { x: 2820, y: 1020 }, radius: 1050, strength: 0.95, core: 0.3 },
        ],
        region: wall,
      });

      this.paper.piece(groundPoly(x => this.groundY(x), v.from, v.to, v.bottom), this.meta.palette.ground, { seed: 7, tear: 2, shadow: 6 });
      this.fire1.draw(this.paper);
      this.fire2.draw(this.paper);
      this.drawStoryLayer(t, zoom);
    });
  }
}

/**
 * 04 · ARCHITECTURAL VELLUM / BLUEPRINT (9:16): translucent tracing paper & light shafts.
 */
export class AkVellumScene extends AcreKeyBaseScene {
  constructor(canvas: HTMLCanvasElement) {
    super(canvas, {
      style: 'vellum',
      label: '04 · ARCHITECTURAL VELLUM',
      palette: {
        skin: '#f6ebd9',
        coat: '#346982',
        coatDark: '#1e4659',
        pants: '#243c4d',
        scarf: '#ff9666',
        hair: '#172c3a',
        rim: 'rgba(180, 245, 255, 0.9)',
        shade: 'rgba(8, 36, 56, 0.35)',
        accent: '#ff8e5e',
        tower: '#215873',
        towerWindow: '#163f54',
        towerLit: '#a8f2ff',
        blockBg: '#d8f6ff',
        blockText: '#0f2c3d',
        cardBg: '#f0fcff',
        cardText: '#0f2c3d',
        ground: '#164559',
      },
    });
    this.paper.light = { x: -0.45, y: 0.88 };
  }

  protected drawBackdrop(): void {
    fillGradient(this.ctx, [[0, '#0a2638'], [0.55, '#114259'], [1, '#1a5a73']]);
  }

  protected drawMidground(t: number): void {
    this.cam.layer(this.paper, 0.28, v => {
      // Blueprint grid lines
      const ctx = this.ctx;
      ctx.save();
      ctx.strokeStyle = 'rgba(140, 225, 255, 0.1)';
      ctx.lineWidth = 1.5;
      for (let gx = Math.floor(v.from / 120) * 120; gx <= v.to; gx += 120) {
        ctx.beginPath(); ctx.moveTo(gx, v.top); ctx.lineTo(gx, v.bottom); ctx.stroke();
      }
      for (let gy = Math.floor(v.top / 120) * 120; gy <= v.bottom; gy += 120) {
        ctx.beginPath(); ctx.moveTo(v.from, gy); ctx.lineTo(v.to, gy); ctx.stroke();
      }
      ctx.restore();
      drawShafts(this.paper, { seed: 2, every: 240, top: v.top - 100, length: [1200, 1700], width: [75, 155], angle: 0.22, color: [190, 245, 255], alpha: 0.22 }, v.from - 200, v.to + 200, t);
    });
  }

  protected drawForeground(t: number, zoom: number): void {
    this.cam.layer(this.paper, 1, v => {
      this.paper.piece(groundPoly(x => this.groundY(x), v.from, v.to, v.bottom), this.meta.palette.ground, { seed: 9, tear: 1.8, shadow: 6 });
      this.paper.layer(0.88, () => {
        this.drawStoryLayer(t, zoom);
      });
      this.fx.draw((p, u) => {
        this.ctx.strokeStyle = `rgba(200, 248, 255, ${(1 - u) * 0.78})`;
        this.ctx.lineWidth = 1.8;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.stroke();
      });
    });
  }
}

/**
 * 05 · COSMIC NIGHT (9:16): spinning Milky Way star-arc trails & moonlit ridge.
 */
export class AkCosmicScene extends AcreKeyBaseScene {
  private readonly sky = starSky({
    seed: 55,
    pole: { x: 540, y: 520 },
    radius: 1900,
    count: 280,
    band: { angle: -0.35, offset: 60, width: 260, stars: 190, clouds: 30, color: '170, 195, 255' },
  });

  constructor(canvas: HTMLCanvasElement) {
    super(canvas, {
      style: 'cosmic',
      label: '05 · COSMIC NIGHT',
      gravity: 1100,
      palette: {
        skin: '#f2e0d4',
        coat: '#49588c',
        coatDark: '#2b355c',
        pants: '#232b4d',
        scarf: '#ffd166',
        hair: '#15192e',
        rim: 'rgba(180, 220, 255, 0.95)',
        shade: 'rgba(12, 16, 40, 0.45)',
        accent: '#ff705e',
        tower: '#303b66',
        towerWindow: '#1d2442',
        towerLit: '#ffe896',
        blockBg: '#e4ebff',
        blockText: '#141a33',
        cardBg: '#f4f7ff',
        cardText: '#141a33',
        ground: '#3c4670',
      },
    });
    this.paper.light = { x: -0.6, y: 0.8 };
  }

  protected drawBackdrop(t: number): void {
    fillGradient(this.ctx, [[0, '#070a17'], [0.65, '#131b38'], [1, '#263259']]);
    this.cam.layer(this.paper, 0.05, () => {
      drawSky(this.ctx, this.sky, { turn: t * 0.025, trail: 0.12, t, twinkle: 0.45 });
    });
  }

  protected drawMidground(): void {
    this.cam.layer(this.paper, 0.35, v => {
      drawRidge(this.paper, { seed: 6, base: 1160, amp: 60, freq: 0.0022, color: '#272f52', tear: 2, shadow: 0 }, v.from - 60, v.to + 60, v.bottom + 220);
    });
  }

  protected drawForeground(t: number, zoom: number): void {
    this.cam.layer(this.paper, 1, v => {
      this.paper.piece(groundPoly(x => this.groundY(x), v.from, v.to, v.bottom), this.meta.palette.ground, { seed: 11, tear: 2, shadow: 7 });
      this.drawStoryLayer(t, zoom);
      this.fx.draw((p, u) => {
        this.ctx.fillStyle = `rgba(255, 232, 130, ${(1 - u) * 0.85})`;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fill();
      });
    });
  }
}

/**
 * 06 · WINTER SNOW & SPRAY (9:16): swirling snow, pine skyline, Tracks footprints, drawSpray bursts!
 */
export class AkWinterScene extends AcreKeyBaseScene {
  private readonly tracks = new Tracks({ spacing: 26 });
  private readonly pines: PropSet;
  private readonly sprays: { at: V; amt: number; rgb: string }[] = [];

  constructor(canvas: HTMLCanvasElement) {
    super(canvas, {
      style: 'winter',
      label: '06 · WINTER & SPRAY',
      palette: {
        skin: '#f2cfc2',
        coat: '#c44d4d',
        coatDark: '#8c3232',
        pants: '#344459',
        scarf: '#f5cb5c',
        hair: '#29201d',
        rim: 'rgba(225, 244, 255, 0.95)',
        shade: 'rgba(45, 72, 105, 0.35)',
        accent: '#b8423f',
        tower: '#65809e',
        towerWindow: '#3d536b',
        towerLit: '#ffe299',
        blockBg: '#f5f9ff',
        blockText: '#1c2b3d',
        cardBg: '#ffffff',
        cardText: '#1c2b3d',
        ground: '#e6eff7',
      },
    });
    this.paper.light = { x: -0.7, y: 0.7 };
    this.pines = scatter({
      seed: 67,
      from: -300,
      to: 3200,
      spacing: [150, 230],
      ground: () => 1210,
      makers: [{ make: flora.pine({ height: [160, 250], width: [50, 76], trunk: '#4f3d35', leaves: ['#385861', '#486c75', '#d5e6f2'] }), weight: 1 }],
    });
  }

  protected onStep(foot: V): void {
    this.tracks.stamp({ x: foot.x, y: this.groundY(foot.x) + 4 }, { rx: 9, ry: 4 }, this.time, 'step');
  }

  protected onImpact(at: V): void {
    super.onImpact(at);
    this.sprays.push({ at: { ...at }, amt: 0.1, rgb: at.x > 2000 ? '255, 214, 110' : '165, 215, 255' });
  }

  protected stepWorld(_t: number, dt: number): void {
    for (const s of this.sprays) s.amt = Math.min(1, s.amt + dt * 2.5);
  }

  protected drawBackdrop(): void {
    fillGradient(this.ctx, [[0, '#293e5c'], [0.58, '#7697ba'], [1, '#dce9f5']]);
  }

  protected drawMidground(t: number): void {
    this.cam.layer(this.paper, 0.32, v => {
      drawRidge(this.paper, { seed: 10, base: 1150, amp: 55, freq: 0.002, color: '#9bb3cc', tear: 2.2, shadow: 0 }, v.from - 60, v.to + 60, v.bottom + 220);
      drawProps(this.paper, this.pines, v.from - 140, v.to + 140, px => Math.sin(t * 2 + px * 0.01) * 0.3, t);
    });
  }

  protected drawForeground(t: number, zoom: number): void {
    this.cam.layer(this.paper, 1, v => {
      this.paper.piece(groundPoly(x => this.groundY(x), v.from, v.to, v.bottom), this.meta.palette.ground, { seed: 13, tear: 2, shadow: 6 });
      this.tracks.draw(v.from, v.to, t, (m, age) => {
        this.ctx.fillStyle = `rgba(110, 140, 175, ${Math.max(0.15, 0.55 - age * 0.03)})`;
        this.ctx.beginPath();
        this.ctx.ellipse(m.x, m.y, m.rx, m.ry, m.angle, 0, Math.PI * 2);
        this.ctx.fill();
      });
      for (const s of this.sprays) {
        drawSpray(this.ctx, { seed: 91, center: s.at, radius: 130, rgb: s.rgb, amount: s.amt, opacity: 0.68 });
      }
      this.drawStoryLayer(t, zoom);
      this.fx.draw((p, u) => {
        this.ctx.fillStyle = `rgba(255, 255, 255, ${(1 - u) * 0.9})`;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fill();
      });
      drawSnow(this.ctx, { seed: 33, density: 2.6, period: 0.48, speed: [170, 300], drift: 65, sway: 24, swayRate: 0.6, size: [2.2, 5.5], color: '#ffffff', alpha: [0.45, 0.9] }, v, t);
    });
  }
}
