import {
  Beats,
  Camera,
  Edit,
  Particles,
  Stage,
  type Stereo,
  type V,
  caption,
  clamp,
  grain,
  keys,
  ramp,
  vignette,
  wash,
} from '../../src';
import { type DogPalette, FunnyDog } from './dog';
import { type DogBeat, type DogStyle, buildDogSoundtrack } from './sound';

export const W = 1920;
export const H = 1080;

export type DogShot = 'intro' | 'chase' | 'pounce' | 'finish';

export interface StyleMeta {
  style: DogStyle;
  label: string;
  palette: DogPalette;
  gravity?: number;
  handheld?: number;
  zoomBase?: number;
  rollChase?: number;
}

/**
 * Shared 10-second comedy choreography for the funny dog across all 6 visual styles:
 * sniff & spot → wiggle-butt wind-up → full-tilt chase → comedic boing leap → proud tail-wag.
 */
export abstract class DogBaseScene extends Stage {
  protected readonly cam: Camera;
  protected readonly dog: FunnyDog;
  protected readonly beats: Beats<DogBeat>;
  protected readonly edit: Edit<DogShot>;
  protected readonly fx: Particles;

  protected prize: V;
  protected currentZoom = 1.45;
  private barked = false;
  private leapt = false;

  constructor(canvas: HTMLCanvasElement, protected readonly meta: StyleMeta) {
    super(canvas, { duration: 10, preroll: 0.6 });
    const startX = 280;
    this.cam = new Camera(startX + 160, { width: W, height: H, stiffness: 5.5, damping: 4.5, handheld: meta.handheld ?? 2.5 });
    this.dog = new FunnyDog(this.world, startX, x => this.groundY(x), meta.palette, meta.gravity ?? 2600);
    this.prize = { x: startX + 360, y: this.groundY(startX + 360) - 55 };
    this.fx = new Particles({ seed: 42 + meta.style.length * 13, gravity: meta.style === 'vellum' ? -120 : 1200, drag: 1.5, floor: meta.style === 'vellum' ? undefined : x => this.groundY(x) });

    this.beats = new Beats<DogBeat>('sniff', {
      sniff: {
        during: ({ since, t }) => {
          if (since < 0.9) {
            this.dog.intent.speed = 110;
            this.dog.intent.crouch = 8 + Math.sin(t * 14) * 3;
            this.dog.intent.look = { x: this.dog.x + 120, y: this.groundY(this.dog.x + 120) };
          } else {
            // Sudden freeze & comedic double-take spotting the target!
            this.dog.intent.speed = 0;
            this.dog.intent.surprise = 1;
            this.dog.intent.wag = 0.05;
            this.dog.intent.look = this.prize;
            if (!this.barked && since > 1.05) {
              this.barked = true;
              this.cue('bark', { gain: 0.9, pan: this.panOf(this.dog.x) });
              this.dog.intent.mouth = 0.9;
            }
          }
        },
        after: 1.5,
        then: 'wiggle',
      },
      wiggle: {
        during: ({ since }) => {
          // Comedic crouch + wiggle-butt wind-up before launch
          this.dog.intent.crouch = 19;
          this.dog.intent.lean = -0.22;
          this.dog.intent.wiggle = ramp(since, 0.1, 0.5);
          this.dog.intent.wag = 0.55;
          this.dog.intent.look = this.prize;
          this.dog.intent.surprise = 0.5;
        },
        after: 1.65,
        then: 'chase',
      },
      chase: {
        enter: () => {
          this.cue('bark', { gain: 1.0, pan: this.panOf(this.dog.x) });
        },
        during: ({ since }) => {
          this.dog.intent.speed = 440 * ramp(since, 0, 0.22);
          this.dog.intent.lean = 0.14;
          this.dog.intent.wag = 0.85;
          this.dog.intent.mouth = 0.65;
          this.dog.intent.look = this.prize;
        },
        after: 2.35,
        then: 'boing',
      },
      boing: {
        enter: () => {
          this.leapt = true;
          const landX = this.prize.x - 28;
          this.dog.hop({ x: landX, y: this.groundY(landX) }, this.meta.style === 'cosmic' ? 210 : 155);
          this.cue('boing', { gain: 1.0, pan: this.panOf(this.dog.x) });
        },
        during: ({ since }) => {
          this.dog.intent.wag = 1.0;
          this.dog.intent.surprise = 0.85;
          this.dog.intent.mouth = 0.8;
          this.dog.intent.look = this.prize;
          // Comical mid-air stretch/flip wobble
          if (this.dog.inAir) this.dog.intent.pitch = Math.sin(since * 9) * 0.24;
        },
        next: () => (this.dog.consumeLanding() ? 'proud' : false),
        after: 1.9,
        then: 'proud',
      },
      proud: {
        enter: () => {
          this.cue('land', { gain: 1.0, pan: this.panOf(this.dog.x) });
          this.onCatch({ x: this.dog.x + 65, y: this.groundY(this.dog.x + 65) });
        },
        during: ({ since }) => {
          this.dog.intent.lean = -0.22;
          this.dog.intent.crouch = 8;
          this.dog.intent.wag = 1.35;
          this.dog.intent.happy = 1;
          this.dog.intent.mouth = 0.55;
          this.dog.intent.look = { x: this.dog.x + 240, y: this.dog.y - 165 + Math.sin(since * 5) * 10 };
        },
      },
    });

    const zb = meta.zoomBase ?? 1.48;
    this.edit = new Edit<DogShot>('intro', {
      intro: {
        frame: () => ({ x: this.dog.x + 175, y: this.dog.y - 75, zoom: zb, handheld: meta.handheld ?? 2.5 }),
        next: () => (this.beats.reached('chase') ? 'chase' : false),
      },
      chase: {
        frame: () => ({
          x: this.dog.x + 140,
          y: this.dog.y - 68,
          zoom: zb * 0.96,
          handheld: (meta.handheld ?? 2.5) * 1.9,
          roll: meta.rollChase ?? 0,
        }),
        cut: false,
        next: () => (this.beats.reached('boing') ? 'pounce' : false),
      },
      pounce: {
        frame: () => ({
          x: (this.dog.x + this.prize.x) * 0.5,
          y: this.dog.y - 105,
          zoom: zb * 1.25,
          handheld: (meta.handheld ?? 2.5) * 2.2,
          roll: 0,
        }),
        next: () => (this.beats.reached('proud') ? 'finish' : false),
      },
      finish: {
        frame: ({ since }) => ({
          x: this.dog.x + 48,
          y: this.dog.y - 68,
          zoom: zb * (1.35 + 0.14 * ramp(since, 0, 1.5)),
          handheld: 1.8,
          roll: 0,
        }),
        cut: false,
      },
    });
  }

  protected groundY(x: number): number {
    return 770 + Math.sin(x * 0.0022) * 16;
  }

  protected panOf(x: number): number {
    const scr = this.cam.toScreen({ x, y: this.dog.y }, 1);
    return clamp((scr.x / W) * 2 - 1, -0.85, 0.85);
  }

  protected updatePrize(t: number, dt: number): void {
    const b = this.beats.current;
    if (b === 'sniff' || b === 'wiggle') {
      this.prize = {
        x: 640 + Math.sin(t * 2.4) * 18,
        y: this.groundY(640) - 58 + Math.sin(t * 4.5) * 12,
      };
    } else if (b === 'chase') {
      const targetX = Math.max(this.prize.x, this.dog.x + 250);
      this.prize.x += (targetX - this.prize.x) * Math.min(1, dt * 8);
      this.prize.y = this.groundY(this.prize.x) - 58 + Math.sin(t * 7.5) * 18;
    } else if (b === 'boing') {
      this.prize.y = this.groundY(this.prize.x) - 44 + Math.sin(t * 6) * 8;
    } else {
      // Caught right by the dog's nose!
      const nose = this.dog.skel.point('head', 1, { x: 8, y: -4 });
      this.prize.x = nose.x;
      this.prize.y = nose.y;
    }
  }

  protected onStep(_foot: V, _leg: number): void {}
  protected onCatch(at: V): void {
    this.fx.emit(at, 18, { angle: -Math.PI / 2, spread: 1.8, speed: [120, 320], life: [0.35, 0.75], size: [3, 6] });
  }
  protected stepWorld(_t: number, _dt: number): void {}
  protected abstract drawWorld(t: number, frame: number, zoom: number): void;
  protected postGrade(_t: number, _frame: number): void {}

  protected start(): void {
    const zb = this.meta.zoomBase ?? 1.48;
    this.cam.cut({ x: this.dog.x + 175, y: this.dog.y - 75, zoom: zb, handheld: this.meta.handheld ?? 2.5 });
    this.currentZoom = zb;
  }

  protected update(t: number, dt: number): void {
    this.dog.rest();
    if (!this.settling) {
      this.beats.update(t, dt);
      this.edit.update(t, dt);
      this.updatePrize(t, dt);
    }
    this.dog.update(dt, t, this.settling, (foot, leg) => {
      this.cue('step', { gain: 0.75, pan: this.panOf(foot.x) });
      this.onStep(foot, leg);
    });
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
      dogX: Math.round(this.dog.x),
      dogY: Math.round(this.dog.y),
      prizeX: Math.round(this.prize.x),
      inAir: this.dog.inAir,
      leapt: this.leapt,
      beats: this.beats.history.map(b => `${b.beat}@${b.at.toFixed(2)}`),
    };
  }

  protected draw(t: number, frame: number): void {
    this.drawWorld(t, frame, this.currentZoom);
    vignette(this.ctx, [8, 10, 18], 0.38, 0.42);
    this.postGrade(t, frame);
    grain(this.ctx, frame, 0.06);

    // Style comparison label safely inside letterbox bounds
    const labelAlpha = keys(t, [[0.15, 0], [0.55, 0.95], [8.6, 0.95], [9.3, 0]]);
    caption(this.ctx, this.meta.label, {
      alpha: labelAlpha,
      y: 185,
      font: '800 38px Montserrat, sans-serif',
      color: '#fff6e8',
      glow: 'rgba(8, 10, 20, 0.85)',
    });

    const fade = Math.max(1 - Math.min(1, t / 0.45), Math.max(0, (t - 9.35) / 0.65));
    if (fade > 0.005) wash(this.ctx, '#06080f', fade);
  }

  soundtrack(sampleRate: number): Stereo {
    return buildDogSoundtrack(this, this.sound, this.beats, this.meta.style, sampleRate);
  }
}
