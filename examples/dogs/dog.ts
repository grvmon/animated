import {
  type BoneDef,
  Gait,
  Leap,
  type Paper,
  Skeleton,
  Spring,
  Strand,
  type V,
  World,
  add,
  blink,
  clamp,
  sub,
} from '../../src';

export interface DogPalette {
  coat: string;
  coatDark: string;
  belly: string;
  ear: string;
  snout: string;
  nose: string;
  collar: string;
  eyeWhite: string;
  iris: string;
  rim: string;
  shade: string;
  tear?: number;
  /** Optional translucent helmet dome (for underwater/space styles). */
  helmet?: string;
}

export interface DogIntent {
  speed: number;
  facing: 1 | -1;
  crouch: number;
  lean: number;
  wiggle: number;
  wag: number;
  look: V | null;
  mouth: number;
  surprise: number;
  happy: number;
  /** Extra body pitch (rad), e.g. mid-air tumble or belly slide. */
  pitch: number;
}

const soft = (stiffness: number, damping: number, inertia: number, sway: number) => ({
  stiffness,
  damping,
  inertia,
  sway,
});

const DOG_BONES: BoneDef[] = [
  { name: 'spine', length: 76, angle: 0 },
  { name: 'neck', parent: 'spine', at: 0.92, length: 22, angle: -1.05, spring: soft(220, 16, 0.2, 0.45) },
  { name: 'head', parent: 'neck', length: 44, angle: 0.55, spring: soft(170, 12, 0.35, 0.7) },
  { name: 'thighN', parent: 'spine', at: 0.08, length: 27, angle: Math.PI / 2 },
  { name: 'shinN', parent: 'thighN', length: 28, angle: 0 },
  { name: 'thighF', parent: 'spine', at: 0.08, length: 27, angle: Math.PI / 2 },
  { name: 'shinF', parent: 'thighF', length: 28, angle: 0 },
  { name: 'upperN', parent: 'spine', at: 0.88, length: 26, angle: Math.PI / 2 },
  { name: 'foreN', parent: 'upperN', length: 27, angle: 0 },
  { name: 'upperF', parent: 'spine', at: 0.88, length: 26, angle: Math.PI / 2 },
  { name: 'foreF', parent: 'upperF', length: 27, angle: 0 },
];

/**
 * A comedic, stubby-legged paper hound rigged with Skeleton + 4-leg Gait,
 * spring-driven squash/bounce, Leap ballistics, and Verlet Strand ears & wagging tail.
 */
export class FunnyDog {
  readonly skel: Skeleton;
  readonly gait: Gait;
  readonly earNear: Strand;
  readonly earFar: Strand;
  readonly tail: Strand;

  intent: DogIntent = {
    speed: 0,
    facing: 1,
    crouch: 0,
    lean: 0,
    wiggle: 0,
    wag: 0.2,
    look: null,
    mouth: 0,
    surprise: 0,
    happy: 0,
    pitch: 0,
  };

  private leap: Leap | null = null;
  private flight = 0;
  private landedFlag = false;
  private wagPhase = 0;
  private readonly squash = new Spring({ x: 0, y: 0 }, 240, 14);
  private readonly wiggleSpring = new Spring({ x: 0, y: 0 }, 160, 12);

  constructor(
    private readonly world: World,
    startX: number,
    private readonly ground: (x: number) => number,
    private readonly palette: DogPalette,
    private readonly customGravity = 2600,
  ) {
    this.skel = new Skeleton(DOG_BONES, { x: startX, y: ground(startX) });
    this.gait = new Gait({
      pelvis: 'spine',
      pelvisAngle: 0,
      legs: [
        ['thighN', 'shinN'],
        ['thighF', 'shinF'],
        ['upperN', 'foreN'],
        ['upperF', 'foreF'],
      ],
      phases: [0, 0.5, 0.25, 0.75],
      bends: [-1, -1, 1, 1],
      hipHeight: 50,
      step: 46,
      runSpeed: 390,
      bounce: 5,
      footLift: 16,
      footReach: 23,
      lean: 0.08,
      stance: 5,
    });

    this.earNear = new Strand(
      world,
      () => this.skel.uprightFrame('head', 14),
      [
        { x: -12, y: -12 },
        { x: -20, y: 4 },
        { x: -23, y: 20 },
        { x: -18, y: 34 },
      ],
      { hold: 160, drag: 0.04, bend: 0.55, gravity: 0.5 },
    );

    this.earFar = new Strand(
      world,
      () => this.skel.uprightFrame('head', 14),
      [
        { x: -4, y: -14 },
        { x: -10, y: 2 },
        { x: -12, y: 16 },
        { x: -8, y: 28 },
      ],
      { hold: 160, drag: 0.04, bend: 0.55, gravity: 0.5 },
    );

    this.tail = new Strand(
      world,
      () => this.skel.boneFrame('spine'),
      [
        { x: 2, y: -6 },
        { x: -12, y: -22 },
        { x: -22, y: -38 },
        { x: -18, y: -52 },
      ],
      { hold: 210, drag: 0.04, bend: 0.7, gravity: 0.2 },
    );
  }

  get x(): number {
    return this.skel.root.x;
  }

  get y(): number {
    return this.skel.root.y;
  }

  get inAir(): boolean {
    return this.leap !== null;
  }

  rest(): void {
    this.intent.speed = 0;
    this.intent.crouch = 0;
    this.intent.lean = 0;
    this.intent.wiggle = 0;
    this.intent.wag = 0.2;
    this.intent.look = null;
    this.intent.mouth = 0;
    this.intent.surprise = 0;
    this.intent.happy = 0;
    this.intent.pitch = 0;
  }

  hop(to: V, apex: number): void {
    this.leap = new Leap({ ...this.skel.root }, to, apex, this.customGravity);
    this.flight = 0;
    this.squash.vel.x -= 8;
  }

  consumeLanding(): boolean {
    const f = this.landedFlag;
    this.landedFlag = false;
    return f;
  }

  /** Step movement, gait, leap, wiggle, wag, and strands. */
  update(
    dt: number,
    t: number,
    settling: boolean,
    onStep?: (footPos: V, legIndex: number) => void,
  ): void {
    const i = this.intent;
    this.skel.flip = i.facing;
    const prevPhase = this.gait.phase;

    if (this.leap) {
      this.flight += dt;
      this.skel.root = this.leap.at(this.flight);
      const u = this.leap.progress(this.flight);
      const vel = this.leap.velocityAt(this.flight);
      const airPitch = clamp(Math.atan2(vel.y, Math.max(120, Math.abs(vel.x))) * 0.55, -0.55, 0.55);
      this.gait.update(
        this.skel,
        {
          speed: 0,
          crouch: -6 * Math.sin(u * Math.PI),
          lean: airPitch + i.pitch,
          ground: lx => 55 + Math.sin(u * Math.PI) * 14 + Math.abs(lx) * 0.1,
        },
        dt,
      );
      if (this.flight >= this.leap.duration) {
        this.skel.root = { ...this.leap.to };
        this.leap = null;
        this.squash.vel.x += 12;
        this.landedFlag = true;
      }
    } else {
      const nextX = this.skel.root.x + i.speed * i.facing * dt;
      this.skel.root = { x: nextX, y: this.ground(nextX) };
      const wiggleY = i.wiggle > 0 ? Math.sin(t * 24) * 5 * i.wiggle : 0;
      const wigglePitch = i.wiggle > 0 ? Math.sin(t * 24) * 0.14 * i.wiggle : 0;
      this.gait.update(
        this.skel,
        {
          speed: i.speed,
          crouch: i.crouch + wiggleY,
          lean: i.lean + i.pitch + wigglePitch,
          ground: lx => this.ground(this.skel.root.x + lx * i.facing) - this.skel.root.y,
        },
        dt,
      );
      if (!settling && onStep && Math.abs(i.speed) > 25) {
        // Trigger footstep events cleanly on stride half-cycles
        if (Math.floor(prevPhase / Math.PI) !== Math.floor(this.gait.phase / Math.PI)) {
          const paw = this.skel.point('shinN', 1);
          onStep(paw, Math.floor(this.gait.phase / Math.PI) % 4);
        }
      }
    }

    // Aim head toward look target
    if (i.look) {
      const headPos = this.skel.point('neck', 1);
      const dx = (i.look.x - headPos.x) * i.facing;
      const dy = i.look.y - headPos.y;
      const targetAngle = clamp(Math.atan2(dy, Math.max(20, dx)), -0.75, 0.75);
      this.skel.setWorld('head', targetAngle);
    }

    this.skel.step(dt);

    // Wag tail via Strand rest shape
    this.wagPhase += dt * (4 + i.wag * 24);
    const wagAmp = 3 + i.wag * 18;
    const wagSin = Math.sin(this.wagPhase) * wagAmp;
    this.tail.rest = [
      { x: 2, y: -6 },
      { x: -12 + wagSin * 0.35, y: -22 },
      { x: -22 + wagSin * 0.8, y: -38 },
      { x: -18 + wagSin * 1.2, y: -52 + Math.abs(wagSin) * 0.25 },
    ];

    this.squash.step({ x: 0, y: 0 }, dt);
    this.wiggleSpring.step({ x: i.wiggle, y: 0 }, dt);
  }

  /** Draw the dog in two merged sheets (far limbs behind, body/near limbs/face in front). */
  draw(paper: Paper, zoom: number, t: number, alpha = 1): void {
    const k = Math.pow(Math.max(0.5, zoom), -0.55);
    const p = this.palette;
    const tear = p.tear ?? 1.3;
    const anchor = this.skel.root;

    const drawLeg = (thigh: string, shin: string, fill: string, seed: number) => {
      const a = this.skel.point(thigh, 0);
      const j = this.skel.point(thigh, 1);
      const paw = this.skel.point(shin, 1);
      paper.tube([a, j, paw], 14, 7.5, fill, { seed, tear: tear * 0.8 });
      // Flat paw resting forward
      paper.blob(
        [
          { x: paw.x - 5 * this.skel.flip, y: paw.y - 4 },
          { x: paw.x + 11 * this.skel.flip, y: paw.y - 3 },
          { x: paw.x + 12 * this.skel.flip, y: paw.y + 3 },
          { x: paw.x - 6 * this.skel.flip, y: paw.y + 3 },
        ],
        fill,
        { seed: seed + 1, tear: tear * 0.6 },
      );
    };

    // 1. Far legs + far ear in darker sheet behind body
    paper.sheet(
      { shadow: 5, rim: { color: p.rim, width: 1.8 * k }, anchor, alpha },
      () => {
        drawLeg('thighF', 'shinF', p.coatDark, 101);
        drawLeg('upperF', 'foreF', p.coatDark, 103);
        paper.ribbon(this.earFar.pts, u => 12 * (1 - u * 0.45), p.coatDark, { seed: 105, tear: tear * 0.8 });
      },
    );

    // 2. Main dog silhouette (tail + torso + near legs + head + near ear)
    const spineF = this.skel.boneFrame('spine');
    const sq = clamp(this.squash.pos.x, -0.22, 0.25);
    const torsoCtrl: V[] = [
      { x: -6, y: -12 },
      { x: 16, y: -18 - sq * 8 },
      { x: 46, y: -17 - sq * 6 },
      { x: 74, y: -19 },
      { x: 84, y: -4 },
      { x: 74, y: 17 + sq * 8 },
      { x: 38, y: 15 + sq * 8 },
      { x: 6, y: 16 + sq * 6 },
      { x: -8, y: 6 },
    ].map(spineF);

    const headF = this.skel.uprightFrame('head', 14);
    const skullCtrl: V[] = [
      { x: -18, y: -18 },
      { x: 2, y: -22 },
      { x: 20, y: -14 },
      { x: 38, y: -6 },
      { x: 40, y: 8 },
      { x: 20, y: 16 },
      { x: -12, y: 16 },
      { x: -22, y: 4 },
    ].map(headF);

    paper.sheet(
      {
        shadow: 8,
        rim: { color: p.rim, width: 3.2 * k },
        shade: { color: p.shade, width: 8 * k },
        anchor,
        alpha,
      },
      () => {
        paper.ribbon(this.tail.pts, u => 10 * (1 - u * 0.55), p.coat, { seed: 201, tear: tear * 0.9 });
        paper.blob(torsoCtrl, p.coat, { seed: 202, tear });
        drawLeg('thighN', 'shinN', p.coat, 203);
        drawLeg('upperN', 'foreN', p.coat, 205);
        paper.blob(skullCtrl, p.coat, { seed: 207, tear });

        paper.inside(() => {
          // Lighter belly / chest patch
          const bellyPts = [
            { x: 24, y: 8 },
            { x: 54, y: 4 },
            { x: 76, y: -4 },
            { x: 72, y: 18 },
            { x: 34, y: 18 },
          ].map(spineF);
          paper.blob(bellyPts, p.belly, { seed: 209, tear: tear * 0.6, edge: false, shadow: 0 });

          // Snout muzzle patch
          const muzzlePts = [
            { x: 14, y: -6 },
            { x: 39, y: -6 },
            { x: 42, y: 9 },
            { x: 16, y: 13 },
          ].map(headF);
          paper.blob(muzzlePts, p.snout, { seed: 210, tear: tear * 0.6, edge: false, shadow: 0 });

          // Collar & gold tag
          const c0 = spineF({ x: 64, y: -20 });
          const c1 = spineF({ x: 78, y: 10 });
          paper.line([c0, c1], p.collar, 6.5 * k);
          const tag = spineF({ x: 80, y: 14 });
          const ctx = paper.context;
          ctx.save();
          ctx.fillStyle = '#f5c85c';
          ctx.beginPath();
          ctx.arc(tag.x, tag.y, 4.2 * k, 0, Math.PI * 2);
          ctx.fill();

          // Expressive mouth (pant / bark / happy grin)
          const m0 = headF({ x: 22, y: 6 });
          const m1 = headF({ x: 34, y: 6 + this.intent.mouth * 6 });
          ctx.strokeStyle = '#1b1414';
          ctx.lineWidth = 2.0 * k;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(m0.x, m0.y);
          ctx.lineTo(m1.x, m1.y);
          ctx.stroke();

          if (this.intent.mouth > 0.25) {
            const tongue = headF({ x: 30, y: 11 + this.intent.mouth * 4 });
            ctx.fillStyle = '#e86a7a';
            ctx.beginPath();
            ctx.ellipse(tongue.x, tongue.y, 4.2 * k, 5.8 * k * this.intent.mouth, 0, 0, Math.PI * 2);
            ctx.fill();
          }

          // Button nose + catchlight
          const nosePos = headF({ x: 38, y: -3 });
          ctx.fillStyle = p.nose;
          ctx.beginPath();
          ctx.ellipse(nosePos.x, nosePos.y, 5.2 * k, 4.1 * k, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
          ctx.beginPath();
          ctx.arc(nosePos.x - 1.3 * this.skel.flip * k, nosePos.y - 1.3 * k, 1.3 * k, 0, Math.PI * 2);
          ctx.fill();

          // Detail-pass Eyes (blink, iris tracking, catchlight, comedic surprise/happy!)
          const eyePos = headF({ x: 10, y: -7 });
          const isBlinking = blink(t, [1.1, 4.2, 7.9]) > 0.5;
          const eyeScaleY = isBlinking ? 0.12 : 1 + this.intent.surprise * 0.42;
          const eyeR = 6.2 * k;

          if (this.intent.happy > 0.5 && !isBlinking) {
            ctx.strokeStyle = '#1b1414';
            ctx.lineWidth = 2.4 * k;
            ctx.beginPath();
            ctx.arc(eyePos.x, eyePos.y + 2 * k, eyeR * 0.85, Math.PI * 1.1, Math.PI * 1.9);
            ctx.stroke();
          } else {
            ctx.fillStyle = p.eyeWhite;
            ctx.beginPath();
            ctx.ellipse(eyePos.x, eyePos.y, eyeR, eyeR * eyeScaleY, 0, 0, Math.PI * 2);
            ctx.fill();

            if (!isBlinking) {
              const lookDir = this.intent.look
                ? clamp((this.intent.look.x - eyePos.x) * 0.015, -2.2, 2.2)
                : 1.5 * this.skel.flip;
              const ix = eyePos.x + lookDir * k;
              ctx.fillStyle = p.iris;
              ctx.beginPath();
              ctx.arc(ix, eyePos.y, 3.3 * k, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#0d0d12';
              ctx.beginPath();
              ctx.arc(ix, eyePos.y, 1.8 * k, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#ffffff';
              ctx.beginPath();
              ctx.arc(ix - 1.1 * k, eyePos.y - 1.2 * k, 1.15 * k, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // Expressive eyebrow
          const browOffset = this.intent.surprise * -4.5 * k;
          const b0 = headF({ x: 3, y: -15 + browOffset / k });
          const b1 = headF({ x: 17, y: -14 + browOffset / k });
          ctx.strokeStyle = '#1a1414';
          ctx.lineWidth = 2.2 * k;
          ctx.beginPath();
          ctx.moveTo(b0.x, b0.y);
          ctx.lineTo(b1.x, b1.y);
          ctx.stroke();
          ctx.restore();
        });

        // Floppy near ear drawn as part of the silhouette
        paper.ribbon(this.earNear.pts, u => 13 * (1 - u * 0.42), p.ear, { seed: 211, tear: tear * 0.8 });
      },
    );

    // Optional bubble helmet for Underwater/Cosmic styles
    if (p.helmet) {
      const center = headF({ x: 10, y: -2 });
      paper.layer(0.32, () => {
        const ctx = paper.context;
        const g = ctx.createRadialGradient(center.x - 10 * k, center.y - 12 * k, 4, center.x, center.y, 36 * k);
        g.addColorStop(0, 'rgba(255, 255, 255, 0.75)');
        g.addColorStop(0.6, p.helmet!);
        g.addColorStop(1, 'rgba(200, 240, 255, 0.85)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(center.x, center.y, 34 * k, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.lineWidth = 2.2 * k;
        ctx.stroke();
      });
    }
  }

  /** Helper to expose world head center for camera/shadow tracking. */
  headPos(): V {
    return this.skel.point('head', 0.5);
  }

  /** Helper to compute vector from point `a` to `b` for look targets. */
  static dirTo(a: V, b: V): V {
    return sub(b, a);
  }

  /** Helper to place dog cleanly on a ground point. */
  place(x: number): void {
    this.skel.root = { x, y: this.ground(x) };
  }

  /** Direct access to world for subclassed props. */
  get physics(): World {
    return this.world;
  }

  /** Unused param helper for unused-import lints if needed. */
  static addV(a: V, b: V): V {
    return add(a, b);
  }
}
