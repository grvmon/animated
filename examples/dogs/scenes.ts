import {
  Fire,
  type PropSet,
  type RidgeSpec,
  SoftBody,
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
  letterbox,
  scatter,
  starSky,
} from '../../src';
import { DogBaseScene, W } from './base';

const HILL_FAR: RidgeSpec = { seed: 1, base: 645, amp: 58, freq: 0.0018, color: '#9ac4a2', tear: 2.5, shadow: 0 };
const HILL_MID: RidgeSpec = { seed: 2, base: 720, amp: 45, freq: 0.0024, color: '#75a66e', tear: 2.2, bands: [{ offset: 55, color: '#618f5c' }] };

/**
 * 01 · STORYBOOK DAYLIGHT: sunlit paper meadow, rolling hills, fluttering paper butterfly.
 */
export class DogStorybookScene extends DogBaseScene {
  private readonly props: PropSet;
  private readonly farTrees: PropSet;

  constructor(canvas: HTMLCanvasElement) {
    super(canvas, {
      style: 'storybook',
      label: '01 · STORYBOOK DAYLIGHT',
      palette: {
        coat: '#d98c4e',
        coatDark: '#ad6834',
        belly: '#f7e5c6',
        ear: '#8a4822',
        snout: '#f2d3aa',
        nose: '#2b1b17',
        collar: '#e04f4f',
        eyeWhite: '#fffdf7',
        iris: '#4a2b18',
        rim: 'rgba(255, 245, 200, 0.85)',
        shade: 'rgba(65, 32, 12, 0.25)',
      },
    });
    this.paper.light = { x: -0.65, y: 0.75 };
    this.farTrees = scatter({
      seed: 14,
      from: -300,
      to: 2200,
      spacing: [160, 260],
      ground: x => 715 + Math.sin(x * 0.002) * 20,
      makers: [{ make: flora.tree({ height: [120, 175], canopy: [45, 70], trunk: '#6b4c3b', leaves: ['#5d8b58', '#75a66e', '#94c07e'], light: '#e8f5b8', loose: false }), weight: 1 }],
    });
    this.props = scatter({
      seed: 15,
      from: -300,
      to: 2600,
      spacing: [80, 145],
      ground: x => this.groundY(x),
      makers: [
        { make: flora.tuft({ blades: [3, 5], height: [20, 38], width: 4, colors: ['#58874a', '#6ca158'] }), weight: 0.65 },
        { make: flora.flower({ height: [24, 40], petals: ['#ff7a8a', '#ffd25a', '#f79cff'], stem: '#517e44', size: [7, 11] }), weight: 0.35 },
      ],
    });
  }

  protected drawWorld(t: number, _frame: number, zoom: number): void {
    const { ctx, paper, cam } = this;
    fillGradient(ctx, [[0, '#8ecdf0'], [0.6, '#d9eef7'], [1, '#fcefc7']]);

    cam.layer(paper, 0.04, () => {
      paper.piece(circlePoly({ x: cam.toLayer(1050, 0.04), y: 310 }, 85, 32), '#fff4c9', { seed: 9, tear: 2, shadow: 0 });
    });
    cam.layer(paper, 0.2, v => drawRidge(paper, HILL_FAR, v.from - 60, v.to + 60, v.bottom + 200));
    cam.layer(paper, 0.45, v => {
      drawRidge(paper, HILL_MID, v.from - 60, v.to + 60, v.bottom + 200);
      drawProps(paper, this.farTrees, v.from - 120, v.to + 120, px => Math.sin(t * 2 + px * 0.01) * 0.3, t);
    });
    cam.layer(paper, 1, v => {
      const ground: V[] = [];
      for (let x = v.from - 60; x <= v.to + 60; x += 48) ground.push({ x, y: this.groundY(x) });
      ground.push({ x: v.to + 60, y: v.bottom + 200 }, { x: v.from - 60, y: v.bottom + 200 });
      paper.piece(ground, '#679b55', { seed: 3, tear: 2, shadow: 6 });

      drawProps(paper, this.props, v.from - 60, v.to + 60, px => Math.sin(t * 3 + px * 0.02) * 0.4, t, [{ x: this.dog.x, y: this.dog.y }]);
      this.dog.draw(paper, zoom, t);

      // Fluttering paper butterfly prize
      const flap = Math.cos(t * 22);
      const bx = this.prize.x;
      const by = this.prize.y;
      paper.piece([{ x: bx, y: by }, { x: bx - 18, y: by - 16 * flap }, { x: bx - 14, y: by + 10 }], '#ff788e', { seed: 31, tear: 0.7, shadow: 3 });
      paper.piece([{ x: bx, y: by }, { x: bx + 18, y: by - 14 * flap }, { x: bx + 14, y: by + 10 }], '#ffb84d', { seed: 32, tear: 0.7, shadow: 3 });

      this.fx.draw((p, u) => {
        ctx.fillStyle = `rgba(244, 232, 198, ${(1 - u) * 0.75})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
    });
  }
}

/**
 * 02 · FILM NOIR: monochrome rainy midnight alley, streetlamp cone, letterbox, rolling bone.
 */
export class DogNoirScene extends DogBaseScene {
  private readonly skyline: PropSet;
  private angle = 0;

  constructor(canvas: HTMLCanvasElement) {
    super(canvas, {
      style: 'noir',
      label: '02 · FILM NOIR',
      handheld: 3.5,
      rollChase: -0.04,
      palette: {
        coat: '#c4c7ce',
        coatDark: '#737882',
        belly: '#eceef2',
        ear: '#4a4e57',
        snout: '#e3e6eb',
        nose: '#0e0f14',
        collar: '#2a2d36',
        eyeWhite: '#ffffff',
        iris: '#23262e',
        rim: 'rgba(255, 255, 255, 0.92)',
        shade: 'rgba(5, 6, 10, 0.55)',
      },
    });
    this.paper.light = { x: -0.8, y: 0.6 };
    this.skyline = scatter({
      seed: 44,
      from: -400,
      to: 2400,
      spacing: [90, 145],
      ground: () => 740,
      makers: [{ make: building({ width: [70, 130], height: [180, 380], colors: ['#282c36', '#1c1f26'], window: '#e6e8ed', lit: 0.16, base: 260 }), weight: 1 }],
    });
  }

  protected stepWorld(_t: number, dt: number): void {
    this.angle += dt * 7;
  }

  protected drawWorld(t: number, _frame: number, zoom: number): void {
    const { ctx, paper, cam } = this;
    fillGradient(ctx, [[0, '#0f1218'], [0.65, '#252a36'], [1, '#444b5c']]);

    cam.layer(paper, 0.22, v => {
      drawProps(paper, this.skyline, v.from - 120, v.to + 120, () => 0, t);
    });

    cam.layer(paper, 1, v => {
      const ground: V[] = [];
      for (let x = v.from - 60; x <= v.to + 60; x += 48) ground.push({ x, y: this.groundY(x) });
      ground.push({ x: v.to + 60, y: v.bottom + 200 }, { x: v.from - 60, y: v.bottom + 200 });
      paper.piece(ground, '#1a1d24', { seed: 5, tear: 1.4, shadow: 8 });

      // Streetlamp spotlight behind chase
      const lx = 1120;
      const ly = 320;
      paper.line([{ x: lx, y: ly }, { x: lx, y: this.groundY(lx) + 30 }], '#12141a', 10);
      paper.layer(0.45, () => {
        const lc = paper.context;
        const g = lc.createRadialGradient(lx, ly, 10, lx, this.groundY(lx), 480);
        g.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        g.addColorStop(0.6, 'rgba(220, 225, 235, 0.25)');
        g.addColorStop(1, 'rgba(220, 225, 235, 0)');
        lc.fillStyle = g;
        lc.beginPath();
        lc.moveTo(lx - 18, ly);
        lc.lineTo(lx + 18, ly);
        lc.lineTo(lx + 380, this.groundY(lx) + 120);
        lc.lineTo(lx - 380, this.groundY(lx) + 120);
        lc.closePath();
        lc.fill();
      }, 'screen');

      drawRipples(ctx, { x: this.dog.x + 100, y: this.groundY(this.dog.x + 100) + 18 }, 480, 14, { seed: 8, rate: 8, life: 0.7, size: 22, squash: 0.24, rgb: '235, 240, 250', alpha: 0.4 }, t);
      this.dog.draw(paper, zoom, t);

      // Rolling paper bone prize
      const px = this.prize.x;
      const py = this.beats.current === 'proud' ? this.prize.y : this.groundY(px) - 10;
      const dx = Math.cos(this.angle) * 14;
      const dy = Math.sin(this.angle) * 14;
      paper.line([{ x: px - dx, y: py - dy }, { x: px + dx, y: py + dy }], '#f2f4f8', 9);

      this.fx.draw((p, u) => {
        ctx.fillStyle = `rgba(235, 240, 250, ${(1 - u) * 0.85})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });

      drawRain(
        ctx,
        {
          seed: 71,
          density: 3.4,
          period: 0.34,
          speed: 1750,
          slant: 0.16,
          length: 54,
          width: 1.9 * Math.pow(zoom, -0.65),
          rgb: '230, 235, 245',
          alpha: [0.24, 0.6],
          splash: { color: 'rgba(240, 245, 255, 0.7)', size: 7, life: 0.2 },
        },
        v,
        t,
        rx => this.groundY(rx),
      );
    });
  }

  protected postGrade(): void {
    grade(this.ctx, 'grayscale(1) contrast(1.22)');
    letterbox(this.ctx, 2.39);
  }
}

/**
 * 03 · SHADOW PUPPET: campfire cavern, darkness() veil, and paper.castShadow() giant dog shadow!
 */
export class DogShadowScene extends DogBaseScene {
  private readonly fire: Fire;

  constructor(canvas: HTMLCanvasElement) {
    super(canvas, {
      style: 'shadow',
      label: '03 · SHADOW PUPPET',
      palette: {
        coat: '#422c24',
        coatDark: '#2a1b16',
        belly: '#69493b',
        ear: '#221511',
        snout: '#755344',
        nose: '#120b09',
        collar: '#d9573b',
        eyeWhite: '#ffeed6',
        iris: '#3b1c12',
        rim: 'rgba(255, 178, 92, 0.92)',
        shade: 'rgba(10, 4, 4, 0.65)',
      },
    });
    this.paper.light = { x: -0.9, y: -0.2 };
    this.fire = new Fire({ x: 1450, y: this.groundY(1450) }, { seed: 64, width: 90, height: 155, sparks: 22 });
  }

  protected stepWorld(t: number, dt: number): void {
    this.fire.update(dt, t, 1.1, -0.15 + Math.sin(t * 3) * 0.15);
  }

  protected drawWorld(t: number, _frame: number, zoom: number): void {
    const { ctx, paper, cam } = this;
    fillGradient(ctx, [[0, '#160d0b'], [0.65, '#3b241d'], [1, '#261714']]);

    cam.layer(paper, 1, v => {
      // Back cavern wall that catches castShadow and darkness()
      const wall: V[] = [
        { x: v.from - 100, y: v.top - 100 },
        { x: v.to + 100, y: v.top - 100 },
        { x: v.to + 100, y: this.groundY(v.to) + 10 },
        { x: v.from - 100, y: this.groundY(v.from) + 10 },
      ];
      paper.piece(wall, '#4a2f25', { seed: 4, tear: 2, shadow: 0, edge: false });

      // Giant monster-dog shadow cast onto the cavern wall from the fire!
      paper.clip(wall, () => {
        paper.castShadow(
          { x: this.fire.at.x - 10, y: this.fire.at.y - 30 },
          1.75 + Math.sin(t * 14) * 0.04,
          () => this.dog.draw(paper, zoom, t),
          { color: 'rgb(12, 6, 8)', blur: 8, alpha: 0.62 },
        );
      });

      // Darkness veil pushed back by campfire + glowing cave moth
      darkness(paper, v, {
        rgb: '12, 7, 10',
        alpha: 0.78,
        lights: [
          { at: { x: this.fire.at.x, y: this.fire.at.y - 60 }, radius: 1050, strength: 0.95, core: 0.2 },
          { at: this.prize, radius: 180, strength: 0.65, core: 0.15 },
        ],
        region: wall,
      });

      // Cavern floor
      const floor: V[] = [];
      for (let x = v.from - 60; x <= v.to + 60; x += 48) floor.push({ x, y: this.groundY(x) });
      floor.push({ x: v.to + 60, y: v.bottom + 200 }, { x: v.from - 60, y: v.bottom + 200 });
      paper.piece(floor, '#211411', { seed: 7, tear: 2, shadow: 6 });

      this.fire.draw(paper);
      this.dog.draw(paper, zoom, t);

      // Glowing amber moth prize
      paper.piece(circlePoly(this.prize, 11, 14), '#ffe18c', { seed: 35, tear: 1, shadow: 0 });
    });
  }
}

/**
 * 04 · VELLUM UNDERWATER: translucent tracing-paper scuba dog, drawShafts sunbeams, SoftBody jellyfish!
 */
export class DogVellumScene extends DogBaseScene {
  private readonly jelly: SoftBody;
  private readonly kelp: PropSet;
  private readonly jellyBase: V[];

  constructor(canvas: HTMLCanvasElement) {
    super(canvas, {
      style: 'vellum',
      label: '04 · VELLUM UNDERWATER',
      gravity: 1150,
      palette: {
        coat: '#f0e2c8',
        coatDark: '#b8c4cc',
        belly: '#ffffff',
        ear: '#d4b898',
        snout: '#fff6e8',
        nose: '#1e3547',
        collar: '#ff7b54',
        eyeWhite: '#ffffff',
        iris: '#1d5673',
        rim: 'rgba(185, 248, 255, 0.9)',
        shade: 'rgba(10, 48, 72, 0.35)',
        helmet: 'rgba(165, 238, 255, 0.45)',
      },
    });
    this.paper.light = { x: -0.35, y: 0.9 };
    this.jellyBase = circlePoly({ x: 0, y: 0 }, 24, 16, 18);
    this.jelly = new SoftBody(this.world, this.jellyBase, { x: 640, y: 690 }, 0, {
      stiffness: 180,
      damping: 8,
      mass: 0.25,
      drag: 0.08,
      gravity: 0,
      upright: 0.85,
    });
    this.kelp = scatter({
      seed: 81,
      from: -300,
      to: 2400,
      spacing: [120, 190],
      ground: x => this.groundY(x),
      makers: [{ make: flora.coral({ height: [60, 120], colors: ['#297d85', '#429ea0', '#d9786f'] }), weight: 1 }],
    });
  }

  protected stepWorld(t: number, _dt: number): void {
    // Pulse jellyfish bell
    const pulse = 1 + Math.sin(t * 5) * 0.16;
    this.jelly.rest = this.jellyBase.map(p => ({ x: p.x * pulse, y: p.y / pulse }));
    const target = this.prize;
    for (const pt of this.jelly.pts) {
      pt.ax += (target.x - this.jelly.center.x) * 18;
      pt.ay += (target.y - this.jelly.center.y) * 18;
    }
    if (!this.settling && Math.floor(t * 6) !== Math.floor((t - this.dt) * 6)) {
      this.fx.emit({ x: this.dog.x + 55, y: this.dog.y - 50 }, 1, { angle: -Math.PI / 2, spread: 0.5, speed: [40, 90], life: [0.8, 1.4], size: [3, 6] });
    }
  }

  protected drawWorld(t: number, _frame: number, zoom: number): void {
    const { ctx, paper, cam } = this;
    fillGradient(ctx, [[0, '#092b40'], [0.55, '#12536e'], [1, '#186b7d']]);

    cam.layer(paper, 0.3, v => {
      drawShafts(paper, { seed: 2, every: 210, top: v.top - 100, length: [900, 1400], width: [70, 160], angle: 0.25, color: [190, 245, 255], alpha: 0.24 }, v.from - 200, v.to + 200, t);
    });
    cam.layer(paper, 1, v => {
      const floor: V[] = [];
      for (let x = v.from - 60; x <= v.to + 60; x += 48) floor.push({ x, y: this.groundY(x) });
      floor.push({ x: v.to + 60, y: v.bottom + 200 }, { x: v.from - 60, y: v.bottom + 200 });
      paper.piece(floor, '#1b4d5e', { seed: 9, tear: 2, shadow: 6 });

      drawProps(paper, this.kelp, v.from - 80, v.to + 80, px => Math.sin(t * 2.2 + px * 0.015) * 0.9, t, [{ x: this.dog.x, y: this.dog.y }]);
      this.dog.draw(paper, zoom, t, 0.88);

      // Translucent vellum SoftBody jellyfish prize
      paper.layer(0.75, () => {
        paper.blob(this.jelly.pts, '#ff98c8', { seed: 44, tear: 1.5, shadow: 0, rim: { color: '#ffe4f4', width: 3 } });
      }, 'screen');

      this.fx.draw((p, u) => {
        ctx.strokeStyle = `rgba(210, 248, 255, ${(1 - u) * 0.75})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
      });
    });
  }
}

/**
 * 05 · COSMIC NIGHT: starSky + drawSky rotating star-arc trails, cratered moon ridge, space-dog!
 */
export class DogCosmicScene extends DogBaseScene {
  private readonly sky = starSky({
    seed: 55,
    pole: { x: 880, y: 310 },
    radius: 1700,
    count: 260,
    band: { angle: -0.35, offset: 60, width: 240, stars: 180, clouds: 28, color: '170, 190, 255' },
  });

  constructor(canvas: HTMLCanvasElement) {
    super(canvas, {
      style: 'cosmic',
      label: '05 · COSMIC NIGHT',
      gravity: 850,
      palette: {
        coat: '#dfe4f2',
        coatDark: '#96a1bd',
        belly: '#ffffff',
        ear: '#6e7b9e',
        snout: '#f2f5fc',
        nose: '#171c2e',
        collar: '#ff6f59',
        eyeWhite: '#ffffff',
        iris: '#3f6fe0',
        rim: 'rgba(180, 220, 255, 0.95)',
        shade: 'rgba(14, 18, 44, 0.45)',
        helmet: 'rgba(185, 225, 255, 0.35)',
      },
    });
    this.paper.light = { x: -0.6, y: 0.8 };
  }

  protected stepWorld(t: number, _dt: number): void {
    if (!this.settling && Math.floor(t * 14) !== Math.floor((t - this.dt) * 14)) {
      this.fx.emit(this.prize, 2, { angle: Math.PI, spread: 1.2, speed: [40, 100], life: [0.35, 0.65], size: [2, 4.5] });
    }
  }

  protected drawWorld(t: number, _frame: number, zoom: number): void {
    const { ctx, paper, cam } = this;
    fillGradient(ctx, [[0, '#070a17'], [0.65, '#131b38'], [1, '#263259']]);

    cam.layer(paper, 0.05, () => {
      drawSky(ctx, this.sky, { turn: t * 0.045, trail: 0.14, t, twinkle: 0.45 });
    });
    cam.layer(paper, 0.35, v => {
      drawRidge(paper, { seed: 6, base: 700, amp: 52, freq: 0.0022, color: '#2b3352', tear: 2, shadow: 0 }, v.from - 60, v.to + 60, v.bottom + 200);
    });
    cam.layer(paper, 1, v => {
      const ground: V[] = [];
      for (let x = v.from - 60; x <= v.to + 60; x += 48) ground.push({ x, y: this.groundY(x) });
      ground.push({ x: v.to + 60, y: v.bottom + 200 }, { x: v.from - 60, y: v.bottom + 200 });
      paper.piece(ground, '#454e73', { seed: 11, tear: 2, shadow: 7 });

      this.dog.draw(paper, zoom, t);

      // Glowing shooting star prize
      const pts: V[] = [];
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + t * 2;
        const r = i % 2 === 0 ? 18 : 8;
        pts.push({ x: this.prize.x + Math.cos(a) * r, y: this.prize.y + Math.sin(a) * r });
      }
      paper.piece(pts, '#ffe985', { seed: 99, tear: 0.6, shadow: 0 });

      this.fx.draw((p, u) => {
        ctx.fillStyle = `rgba(255, 232, 130, ${(1 - u) * 0.85})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
    });
  }
}

/**
 * 06 · WINTER SNOW & SPRAY: drawSnow blizzard, Tracks pawprints, drawSpray frost burst into snowball!
 */
export class DogWinterScene extends DogBaseScene {
  private readonly tracks = new Tracks({ spacing: 26 });
  private readonly pines: PropSet;
  private sprayAt: V | null = null;
  private sprayAmt = 0;

  constructor(canvas: HTMLCanvasElement) {
    super(canvas, {
      style: 'winter',
      label: '06 · WINTER & SPRAY',
      palette: {
        coat: '#d4c3b2',
        coatDark: '#968576',
        belly: '#fbf8f3',
        ear: '#5e4b3e',
        snout: '#f7f1e8',
        nose: '#1e1918',
        collar: '#d94848',
        eyeWhite: '#ffffff',
        iris: '#4a3525',
        rim: 'rgba(225, 244, 255, 0.95)',
        shade: 'rgba(55, 82, 115, 0.35)',
      },
    });
    this.paper.light = { x: -0.7, y: 0.7 };
    this.pines = scatter({
      seed: 67,
      from: -300,
      to: 2400,
      spacing: [140, 220],
      ground: () => 730,
      makers: [{ make: flora.pine({ height: [140, 220], width: [46, 70], trunk: '#4f3d35', leaves: ['#385861', '#486c75', '#d5e6f2'] }), weight: 1 }],
    });
  }

  protected onStep(foot: V): void {
    this.tracks.stamp({ x: foot.x, y: this.groundY(foot.x) + 4 }, { rx: 9, ry: 4 }, this.time, 'paw');
  }

  protected onCatch(at: V): void {
    super.onCatch(at);
    this.sprayAt = { ...at };
  }

  protected stepWorld(_t: number, dt: number): void {
    if (this.sprayAt) this.sprayAmt = Math.min(1, this.sprayAmt + dt * 2.2);
  }

  protected drawWorld(t: number, _frame: number, zoom: number): void {
    const { ctx, paper, cam } = this;
    fillGradient(ctx, [[0, '#293e5c'], [0.6, '#7697ba'], [1, '#dce9f5']]);

    cam.layer(paper, 0.32, v => {
      drawRidge(paper, { seed: 10, base: 680, amp: 50, freq: 0.002, color: '#9bb3cc', tear: 2.2, shadow: 0 }, v.from - 60, v.to + 60, v.bottom + 200);
      drawProps(paper, this.pines, v.from - 120, v.to + 120, px => Math.sin(t * 2 + px * 0.01) * 0.3, t);
    });

    cam.layer(paper, 1, v => {
      const ground: V[] = [];
      for (let x = v.from - 60; x <= v.to + 60; x += 48) ground.push({ x, y: this.groundY(x) });
      ground.push({ x: v.to + 60, y: v.bottom + 200 }, { x: v.from - 60, y: v.bottom + 200 });
      paper.piece(ground, '#e6eff7', { seed: 13, tear: 2, shadow: 6 });

      // Stamped pawprints
      this.tracks.draw(v.from, v.to, t, (m, age) => {
        ctx.fillStyle = `rgba(110, 140, 175, ${Math.max(0.15, 0.55 - age * 0.04)})`;
        ctx.beginPath();
        ctx.ellipse(m.x, m.y, m.rx, m.ry, m.angle, 0, Math.PI * 2);
        ctx.fill();
      });

      // Frost stencil spray burst on landing
      if (this.sprayAt) {
        drawSpray(ctx, { seed: 91, center: this.sprayAt, radius: 135, rgb: '175, 222, 255', amount: this.sprayAmt, opacity: 0.75 });
      }

      this.dog.draw(paper, zoom, t);

      // Snowball prize
      const sbY = this.beats.current === 'proud' ? this.prize.y : this.groundY(this.prize.x) - 18;
      paper.piece(circlePoly({ x: this.prize.x, y: sbY }, 20, 18), '#ffffff', { seed: 28, tear: 1.5, shadow: 5 });

      this.fx.draw((p, u) => {
        ctx.fillStyle = `rgba(255, 255, 255, ${(1 - u) * 0.9})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });

      drawSnow(ctx, { seed: 33, density: 2.8, period: 0.45, speed: [160, 290], drift: 65, sway: 24, swayRate: 0.6, size: [2, 5.5], color: '#ffffff', alpha: [0.45, 0.9] }, v, t);
    });
  }
}

export { W };
