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
  blink,
  clamp,
} from '../../src';
import { drawBrassKey } from './hniCast';

export interface HumanIntent {
  speed: number;
  facing: 1 | -1;
  crouch: number;
  lean: number;
  look: V | null;
  surprise: number;
  happy: number;
  brow: number;
  mouthOpen: number;
  reach: V | null;
  holdMode: 'folio' | 'tucked' | 'key' | 'none';
  folioLabel?: string;
}

const soft = (stiffness: number, damping: number, inertia: number, sway: number) => ({
  stiffness,
  damping,
  inertia,
  sway,
});

const HUMAN_BONES: BoneDef[] = [
  { name: 'pelvis', length: 26, angle: -Math.PI / 2 },
  { name: 'torso', parent: 'pelvis', length: 72, angle: 0, spring: soft(210, 18, 0.16, 0.25) },
  { name: 'neck', parent: 'torso', length: 16, angle: 0, spring: soft(220, 18, 0.15, 0.3) },
  { name: 'head', parent: 'neck', length: 42, angle: 0, spring: soft(175, 14, 0.28, 0.45) },
  { name: 'thighN', parent: 'pelvis', at: 0.04, length: 64, angle: Math.PI / 2 },
  { name: 'shinN', parent: 'thighN', length: 64, angle: 0 },
  { name: 'thighF', parent: 'pelvis', at: 0.04, length: 64, angle: Math.PI / 2 },
  { name: 'shinF', parent: 'thighF', length: 64, angle: 0 },
  { name: 'upperN', parent: 'torso', at: 0.9, length: 50, angle: Math.PI / 2, spring: soft(190, 16, 0.2, 0.28) },
  { name: 'foreN', parent: 'upperN', length: 46, angle: -0.35 },
  { name: 'upperF', parent: 'torso', at: 0.9, length: 50, angle: Math.PI / 2, spring: soft(190, 16, 0.2, 0.28) },
  { name: 'foreF', parent: 'upperF', length: 46, angle: -0.35 },
];

/**
 * 5.7-head Pixar-editorial human protagonist (~270 px tall) rigged with
 * 2-leg distance-synced Gait, Verlet coat-tail Strand, environment-adaptive Savile Row
 * tailoring, volumetric 3/4 facial modeling, dynamic brow/mouth acting, and gripped props.
 */
export class HniHuman {
  readonly skel: Skeleton;
  readonly gait: Gait;

  intent: HumanIntent = {
    speed: 0,
    facing: 1,
    crouch: 0,
    lean: 0,
    look: null,
    surprise: 0,
    happy: 0,
    brow: 0,
    mouthOpen: 0,
    reach: null,
    holdMode: 'tucked',
  };

  private leap: Leap | null = null;
  private flight = 0;
  private landedFlag = false;
  private stepDist = 0;
  private stepFired = false;
  private readonly squash = new Spring({ x: 0, y: 0 }, 240, 15);
  private readonly coatTail: Strand;

  constructor(
    world: World,
    startX: number,
    private readonly ground: (x: number) => number,
  ) {
    this.skel = new Skeleton(HUMAN_BONES, { x: startX, y: ground(startX) });
    this.coatTail = new Strand(
      world,
      () => this.skel.uprightFrame('pelvis', 0.5),
      [
        { x: -18, y: 10 },
        { x: -24, y: 23 },
        { x: -28, y: 36 },
      ],
      { hold: 110, drag: 0.18, bend: 0.52, mass: 0.035, gravity: 0.65, falloff: 0.5 },
    );
    this.gait = new Gait({
      pelvis: 'pelvis',
      pelvisAngle: -Math.PI / 2,
      legs: [
        ['thighN', 'shinN'],
        ['thighF', 'shinF'],
      ],
      arms: [
        ['upperN', 'foreN'],
        ['upperF', 'foreF'],
      ],
      phases: [0, 0.5],
      bends: [-1, -1],
      hipHeight: 126,
      step: 72,
      runSpeed: 340,
      bounce: 6,
      footLift: 18,
      footReach: 36,
      lean: 0.06,
      stance: 9,
      armSwing: 0.65,
      elbow: 0.52,
    });
  }

  get x(): number {
    return this.skel.root.x;
  }

  get y(): number {
    return this.skel.root.y;
  }

  rest(): void {
    this.intent.speed = 0;
    this.intent.crouch = 0;
    this.intent.lean = 0;
    this.intent.look = null;
    this.intent.surprise = 0;
    this.intent.happy = 0;
    this.intent.brow = 0;
    this.intent.mouthOpen = 0;
    this.intent.reach = null;
  }

  hop(to: V, apex: number): void {
    this.leap = new Leap({ ...this.skel.root }, to, apex, 2200);
    this.flight = 0;
    this.squash.vel.x -= 6;
  }

  consumeLanding(): boolean {
    const f = this.landedFlag;
    this.landedFlag = false;
    return f;
  }

  /** Returns true on each alternating stride footfall for phase-accurate audio foley. */
  consumeStep(): boolean {
    const f = this.stepFired;
    this.stepFired = false;
    return f;
  }

  headCenter(): V {
    return this.skel.point('head', 0.55);
  }

  update(dt: number, t: number): void {
    const i = this.intent;
    this.skel.flip = i.facing;

    if (this.leap) {
      this.flight += dt;
      this.skel.root = this.leap.at(this.flight);
      const u = this.leap.progress(this.flight);
      this.gait.update(
        this.skel,
        {
          speed: 0,
          crouch: -8 * Math.sin(u * Math.PI),
          lean: i.lean,
          ground: lx => 118 + Math.sin(u * Math.PI) * 18 + Math.abs(lx) * 0.1,
        },
        dt,
      );
      if (this.flight >= this.leap.duration) {
        this.skel.root = { ...this.leap.to };
        this.leap = null;
        this.squash.vel.x += 9;
        this.landedFlag = true;
      }
    } else {
      const dx = i.speed * dt;
      const nx = this.skel.root.x + dx * i.facing;
      this.skel.root = { x: nx, y: this.ground(nx) };
      if (i.speed > 25) {
        this.stepDist += dx;
        if (this.stepDist >= 36) {
          this.stepDist -= 36;
          this.stepFired = true;
        }
      } else {
        this.stepDist = 0;
      }
      const idleBreath = i.speed < 15 ? Math.sin(t * 2.2) * 1.4 : 0;
      this.gait.update(
        this.skel,
        {
          speed: i.speed,
          crouch: i.crouch + idleBreath + this.squash.pos.x * 2.5,
          lean: i.lean,
          ground: lx => this.ground(this.skel.root.x + lx * i.facing) - this.skel.root.y,
        },
        dt,
      );
    }

    // Arm intent: reach toward target (e.g. door lock or keys), or carry folio/key naturally
    if (i.reach) {
      const localTarget = this.skel.toLocal(i.reach);
      this.skel.reach('upperN', 'foreN', localTarget, 1);
    } else if (i.holdMode === 'folio') {
      this.skel.setWorld('upperN', Math.PI / 2 + 0.08);
      this.skel.set('foreN', -1.15);
    } else if (i.holdMode === 'tucked') {
      // Natural arm swing when walking; gentle relaxed hold when stopped
      if (i.speed < 20) {
        this.skel.setWorld('upperN', Math.PI / 2 + 0.22);
        this.skel.set('foreN', -0.45);
      }
    } else if (i.holdMode === 'key') {
      this.skel.setWorld('upperN', Math.PI / 2 - 0.45);
      this.skel.set('foreN', -0.75);
    }

    if (i.look) {
      const np = this.skel.point('neck', 1);
      const dx = (i.look.x - np.x) * i.facing;
      const dy = i.look.y - np.y;
      this.skel.setWorld('head', -Math.PI / 2 + clamp(Math.atan2(dy, Math.max(30, dx)), -0.72, 0.5));
    }

    this.skel.step(dt);
    this.squash.step({ x: 0, y: 0 }, dt);
  }

  draw(paper: Paper, zoom: number, t: number, darkEnv = false, style: 'suit' | 'casual34' = 'suit'): void {
    const k = Math.pow(Math.max(0.5, zoom), -0.55);
    const anchor = this.skel.root;
    const isCasual = style === 'casual34';
    const rim = {
      color: darkEnv ? 'rgba(245, 240, 232, 0.85)' : 'rgba(255, 248, 235, 0.62)',
      width: (darkEnv ? 3.2 : 2.4) * k,
    };
    const shade = { color: 'rgba(43, 45, 49, 0.35)', width: 9 * k };

    const skin = '#D8A384';
    const skinShadow = '#B88163';
    // Wardrobe switches cleanly between bespoke Savile Row suit and smart-casual olive linen + cream chinos
    const blazer = isCasual ? '#3C4230' : darkEnv ? '#E9DFCE' : '#2B2D31';
    const blazerDark = isCasual ? '#2C3223' : darkEnv ? '#B8A58F' : '#1E2024';
    const lapelCol = darkEnv ? '#D8C5AA' : '#1B1D21';
    const trouser = isCasual ? '#E2D2B8' : darkEnv ? '#897969' : '#25272B';
    const trouserDark = isCasual ? '#CBB99D' : darkEnv ? '#6E6053' : '#1A1C1F';
    const shirt = darkEnv ? '#2B2D31' : '#F5F0E8';
    const shoe = isCasual ? '#F3EDE3' : '#202226';

    // Ground contact shadow + bold long sunlit diagonal street shadow for outdoor casual scenes
    const ctx0 = paper.context;
    ctx0.save();
    if (isCasual) {
      const f = this.skel.flip;
      const shGrad = ctx0.createLinearGradient(anchor.x, anchor.y, anchor.x + 285 * f, anchor.y + 42);
      shGrad.addColorStop(0, 'rgba(54, 42, 31, 0.48)');
      shGrad.addColorStop(0.55, 'rgba(54, 42, 31, 0.24)');
      shGrad.addColorStop(1, 'rgba(54, 42, 31, 0)');
      ctx0.fillStyle = shGrad;
      ctx0.beginPath();
      ctx0.moveTo(anchor.x - 20 * f, anchor.y + 5);
      ctx0.quadraticCurveTo(anchor.x + 110 * f, anchor.y + 38, anchor.x + 285 * f, anchor.y + 42);
      ctx0.quadraticCurveTo(anchor.x + 170 * f, anchor.y + 8, anchor.x + 22 * f, anchor.y - 3);
      ctx0.closePath();
      ctx0.fill();
    }
    ctx0.fillStyle = darkEnv ? 'rgba(0, 0, 0, 0.42)' : 'rgba(43, 45, 49, 0.22)';
    ctx0.beginPath();
    ctx0.ellipse(anchor.x + 4 * this.skel.flip, anchor.y + 4, 34 * k, 7.5 * k, 0, 0, Math.PI * 2);
    ctx0.fill();
    ctx0.restore();

    const drawLeg = (thigh: string, shin: string, fill: string, seed: number) => {
      const a = this.skel.point(thigh, 0);
      const j = this.skel.point(thigh, 1);
      const ankle = this.skel.point(shin, 1);
      paper.tube([a, j, ankle], isCasual ? 25 : 22, isCasual ? 13.5 : 12, fill, { seed, tear: 0.45 });
      const f = this.skel.flip;
      if (isCasual) {
        // Off-white minimalist sneaker with clean sole bevel
        paper.blob(
          [
            { x: ankle.x - 9 * f, y: ankle.y - 5 },
            { x: ankle.x + 9 * f, y: ankle.y - 4 },
            { x: ankle.x + 26 * f, y: ankle.y + 3.5 },
            { x: ankle.x + 25 * f, y: ankle.y + 8 },
            { x: ankle.x - 9 * f, y: ankle.y + 8 },
          ],
          shoe,
          { seed: seed + 1, tear: 0.3 },
        );
        const sCtx = paper.context;
        sCtx.save();
        sCtx.strokeStyle = 'rgba(137, 121, 105, 0.45)';
        sCtx.lineWidth = 1.4;
        sCtx.beginPath();
        sCtx.moveTo(ankle.x - 8 * f, ankle.y + 5.5);
        sCtx.lineTo(ankle.x + 24 * f, ankle.y + 5.5);
        sCtx.stroke();
        sCtx.restore();
      } else {
        // Sculpted leather derby shoe with stacked heel & sole welt
        paper.blob(
          [
            { x: ankle.x - 10 * f, y: ankle.y - 6 },
            { x: ankle.x + 9 * f, y: ankle.y - 5 },
            { x: ankle.x + 26 * f, y: ankle.y + 3 },
            { x: ankle.x + 24 * f, y: ankle.y + 8 },
            { x: ankle.x - 10 * f, y: ankle.y + 8 },
          ],
          shoe,
          { seed: seed + 1, tear: 0.35 },
        );
      }
    };

    const drawArm = (upper: string, fore: string, coatFill: string, seed: number, isNear = false) => {
      const sh = this.skel.point(upper, 0);
      const el = this.skel.point(upper, 1);
      const wr = this.skel.point(fore, 1);
      if (isCasual) {
        // Rolled-sleeve linen shirt on upper arm, exposed sunlit forearm
        paper.tube([sh, el], 17, 13.5, coatFill, { seed, tear: 0.42 });
        paper.tube([el, wr], 12.5, 9.5, isNear ? skin : skinShadow, { seed: seed + 5, tear: 0.3 });
        const cCtx = paper.context;
        const angU = Math.atan2(el.y - sh.y, el.x - sh.x);
        cCtx.save();
        cCtx.translate(el.x, el.y);
        cCtx.rotate(angU);
        cCtx.fillStyle = isNear ? '#48503B' : '#313727';
        cCtx.fillRect(-5, -7.2, 6, 14.4);
        cCtx.restore();
      } else {
        paper.tube([sh, el, wr], 17, 11.5, coatFill, { seed, tear: 0.45 });
        if (isNear) {
          // Exposed crisp Soft Ivory shirt cuff & subtle Copper timepiece at wrist
          const ctxW = paper.context;
          const ang = Math.atan2(wr.y - el.y, wr.x - el.x);
          ctxW.save();
          ctxW.translate(wr.x, wr.y);
          ctxW.rotate(ang);
          ctxW.fillStyle = '#F5F0E8';
          ctxW.fillRect(-5, -5.8, 5, 11.6);
          ctxW.fillStyle = '#B56A4A';
          ctxW.fillRect(-1.5, -5.5, 2.5, 11);
          ctxW.restore();
        }
      }
      // Tailored hand
      paper.blob(
        [
          { x: wr.x - 5 * this.skel.flip, y: wr.y - 4.5 },
          { x: wr.x + 10.5 * this.skel.flip, y: wr.y - 3.5 },
          { x: wr.x + 11.5 * this.skel.flip, y: wr.y + 5.5 },
          { x: wr.x - 4 * this.skel.flip, y: wr.y + 5.5 },
        ],
        skin,
        { seed: seed + 1, tear: 0.3 },
      );
    };

    // 1. Far limbs behind body
    paper.sheet({ shadow: 6, rim: { color: rim.color, width: 1.8 * k }, anchor }, () => {
      drawLeg('thighF', 'shinF', trouserDark, 11);
      drawArm('upperF', 'foreF', blazerDark, 13, false);
    });

    // 2. Main silhouette: near leg -> Verlet coat tail -> blazer & shirt -> neck -> sculpted head -> hair
    const pelvisF = this.skel.uprightFrame('pelvis', 0.5);
    const torsoF = this.skel.uprightFrame('torso', 0.5);
    const neckF = this.skel.uprightFrame('neck', 0.5);
    const headF = this.skel.uprightFrame('head', 0.55);

    const coatSkirt = [
      { x: -18, y: -11 },
      { x: 20, y: -11 },
      { x: 24, y: 29 },
      { x: -22, y: 31 },
    ].map(pelvisF);

    const torsoPoly = isCasual
      ? [
          { x: -24, y: 37 },
          { x: -26, y: -36 },
          { x: 25, y: -36 },
          { x: 22, y: 37 },
        ].map(torsoF)
      : [
          { x: -20, y: 37 },
          { x: -22, y: -36 },
          { x: 22, y: -36 },
          { x: 23, y: 37 },
        ].map(torsoF);

    const neckPoly = [
      { x: -8, y: 12 },
      { x: -7, y: -12 },
      { x: 8, y: -12 },
      { x: 9, y: 12 },
    ].map(neckF);

    // Sculpted 3/4 Pixar-editorial profile: fuller temple, crisp brow/nose/lips/chin/jaw
    const headProfile = [
      { x: -21, y: -14 },
      { x: -12, y: -27 },
      { x: 8, y: -27 },
      { x: 20, y: -17 },
      { x: 21, y: -8 },  // brow
      { x: 26, y: 1 },   // nose tip
      { x: 21, y: 5 },   // under nose
      { x: 22, y: 11 },  // lips
      { x: 20, y: 19 },  // chin
      { x: 6, y: 22 },   // jaw
      { x: -14, y: 17 },
      { x: -22, y: 3 },
    ].map(headF);

    paper.sheet({ shadow: 9, rim, shade, anchor }, () => {
      drawLeg('thighN', 'shinN', trouser, 21);
      if (isCasual) {
        const hipWait = [
          { x: -19, y: -9 },
          { x: 20, y: -9 },
          { x: 21, y: 12 },
          { x: -19, y: 12 },
        ].map(pelvisF);
        const belt = [
          { x: -19.5, y: -9 },
          { x: 20.5, y: -9 },
          { x: 20.5, y: -2 },
          { x: -19.5, y: -2 },
        ].map(pelvisF);
        paper.blob(hipWait, trouser, { seed: 22, tear: 0.35 });
        paper.piece(belt, '#5B402E', { seed: 19, tear: 0.2, edge: false, shadow: 0 });
      } else {
        paper.tube(this.coatTail.pts, 12, 5.5, blazerDark, { seed: 20, tear: 0.45 });
        paper.blob(coatSkirt, blazer, { seed: 22, tear: 0.45 });
      }
      paper.blob(torsoPoly, blazer, { seed: 23, tear: 0.45 });
      paper.blob(neckPoly, skinShadow, { seed: 24, tear: 0.28 });
      paper.blob(headProfile, skin, { seed: 25, tear: 0.28 });

      paper.inside(() => {
        if (isCasual) {
          // Tailored linen collar, front placket & subtle olive shoulder tone
          const collarPts = [
            { x: -7, y: -38 },
            { x: 14, y: -38 },
            { x: 18, y: -24 },
            { x: 5, y: -26 },
          ].map(torsoF);
          paper.piece(collarPts, '#4B533D', { seed: 26, tear: 0.3, edge: false, shadow: 0 });
          const cCtx = paper.context;
          cCtx.save();
          const p0 = torsoF({ x: 13, y: -26 });
          const p1 = torsoF({ x: 14, y: 34 });
          cCtx.strokeStyle = 'rgba(30, 34, 22, 0.45)';
          cCtx.lineWidth = 1.6;
          cCtx.beginPath();
          cCtx.moveTo(p0.x, p0.y);
          cCtx.lineTo(p1.x, p1.y);
          cCtx.stroke();
          cCtx.restore();
        } else {
          // Clean V-neck shirt opening flanked seamlessly by triangular notched lapels
          const shirtV = [
            { x: 6, y: -38 },
            { x: 22, y: -38 },
            { x: 16, y: -4 },
            { x: 13, y: -4 },
          ].map(torsoF);
          paper.piece(shirtV, shirt, { seed: 26, tear: 0.4, edge: false, shadow: 0 });

          const lapelTri = [
            { x: 0, y: -38 },
            { x: 8, y: -38 },
            { x: 15, y: 1 },
            { x: 11, y: 1 },
          ].map(torsoF);
          paper.piece(lapelTri, lapelCol, { seed: 38, tear: 0.35, edge: false, shadow: 0 });

          const pocketSq = [
            { x: 2, y: -7 },
            { x: 13, y: -11 },
            { x: 14, y: -2 },
            { x: 3, y: -2 },
          ].map(torsoF);
          paper.piece(pocketSq, '#B56A4A', { seed: 27, tear: 0.4, edge: false, shadow: 0 });

          // Horn jacket closure buttons + subtle Copper lapel pin
          const innerCtx = paper.context;
          const btn1 = torsoF({ x: 15, y: 12 });
          const btn2 = torsoF({ x: 15, y: 25 });
          const pin = torsoF({ x: 5, y: -21 });
          innerCtx.save();
          innerCtx.fillStyle = darkEnv ? '#897969' : '#18191C';
          for (const bp of [btn1, btn2]) {
            innerCtx.beginPath();
            innerCtx.arc(bp.x, bp.y, 2.3 * k, 0, Math.PI * 2);
            innerCtx.fill();
          }
          innerCtx.fillStyle = '#B56A4A';
          innerCtx.beginPath();
          innerCtx.arc(pin.x, pin.y, 1.8 * k, 0, Math.PI * 2);
          innerCtx.fill();
          innerCtx.restore();
        }

        // Warm lit forehead/cheek highlight + cool jaw/trimmed designer beard tone
        const foreLight = [
          { x: 5, y: -22 },
          { x: 18, y: -14 },
          { x: 17, y: 0 },
          { x: 6, y: -2 },
        ].map(headF);
        paper.layer(0.28, () => {
          paper.blob(foreLight, '#F5CCB0', { seed: 39, tear: 0.3, edge: false, shadow: 0 });
        });

        const beardTrim = [
          { x: -8, y: 11 },
          { x: 12, y: 10 },
          { x: 22, y: 12 },
          { x: 21, y: 20 },
          { x: 5, y: 23 },
          { x: -13, y: 18 },
        ].map(headF);
        paper.layer(0.32, () => {
          paper.blob(beardTrim, '#3C2F2B', { seed: 40, tear: 0.35, edge: false, shadow: 0 });
        });

        const cheek = [
          { x: 0, y: 2 },
          { x: 14, y: 2 },
          { x: 12, y: 13 },
          { x: -2, y: 11 },
        ].map(headF);
        paper.layer(0.3, () => {
          paper.blob(cheek, skinShadow, { seed: 28, tear: 0.4, edge: false, shadow: 0 });
        });

        // Inner ear
        const ctx = paper.context;
        ctx.save();
        const earPos = headF({ x: -8, y: 3 });
        ctx.fillStyle = skinShadow;
        ctx.beginPath();
        ctx.ellipse(earPos.x, earPos.y, 4.4 * k, 6.8 * k, 0, 0, Math.PI * 2);
        ctx.fill();

        // Pixar detail-pass eye (2-tone warm espresso iris, specular catchlight, upper lid, blink)
        const eyePos = headF({ x: 13, y: -6 });
        const isBlink = this.intent.surprise < 0.5 && blink(t, [1.9, 6.8, 12.4, 21.5, 29.8, 36.2]) > 0.5;
        const sy = isBlink ? 0.12 : 1 + this.intent.surprise * 0.28;
        const eyeRx = 5.2 * k;
        const eyeRy = 4.6 * k * sy;
        if (this.intent.happy > 0.5 && !isBlink) {
          ctx.strokeStyle = '#1f1614';
          ctx.lineWidth = 2.4 * k;
          ctx.beginPath();
          ctx.arc(eyePos.x, eyePos.y + 1.5 * k, 5.0 * k, Math.PI * 1.1, Math.PI * 1.9);
          ctx.stroke();
        } else {
          ctx.fillStyle = '#F5F0E8';
          ctx.beginPath();
          ctx.ellipse(eyePos.x, eyePos.y, eyeRx, eyeRy, 0, 0, Math.PI * 2);
          ctx.fill();
          if (!isBlink) {
            const lookShift = this.intent.look
              ? clamp((this.intent.look.x - eyePos.x) * 0.012, -1.6, 1.9)
              : 1.5 * this.skel.flip;
            const ix = eyePos.x + lookShift * k;
            ctx.fillStyle = '#665D53';
            ctx.beginPath();
            ctx.arc(ix, eyePos.y, 2.8 * k, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#261C17';
            ctx.beginPath();
            ctx.arc(ix, eyePos.y, 1.5 * k, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(ix - 0.9 * k, eyePos.y - 1.0 * k, 0.95 * k, 0, Math.PI * 2);
            ctx.fill();
          }
          // Thick expressive upper lid
          ctx.strokeStyle = '#1E1A18';
          ctx.lineWidth = 1.7 * k;
          ctx.beginPath();
          ctx.moveTo(eyePos.x - eyeRx, eyePos.y - 2.1 * k * sy);
          ctx.lineTo(eyePos.x + eyeRx, eyePos.y - 2.3 * k * sy);
          ctx.stroke();
        }

        // Dynamic expressive eyebrow (responds to both intent.brow -1..+1 and surprise)
        const bLift = (this.intent.brow * -2.8 - this.intent.surprise * 3.0) * k;
        const bTilt = this.intent.brow * 1.6;
        const b0 = headF({ x: 7, y: -13 + (bLift + bTilt) / k });
        const b1 = headF({ x: 19, y: -12 + (bLift - bTilt) / k });
        ctx.strokeStyle = '#1c1718';
        ctx.lineWidth = 2.3 * k;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(b0.x, b0.y);
        ctx.lineTo(b1.x, b1.y);
        ctx.stroke();

        // Expressive animated mouth: subtle gasp oval on shock, warm arc on happy, natural line otherwise
        const openAmt = Math.max(this.intent.mouthOpen, Math.max(0, this.intent.surprise - 0.45));
        if (openAmt > 0.25) {
          const mc = headF({ x: 18, y: 11 });
          ctx.fillStyle = '#4B2822';
          ctx.beginPath();
          ctx.ellipse(mc.x, mc.y, 3.2 * k, (1.8 + openAmt * 2.2) * k, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const m0 = headF({ x: 14, y: 11 });
          const mMid = headF({ x: 18, y: 11 + this.intent.happy * 1.6 - this.intent.brow * 0.8 });
          const m1 = headF({ x: 22, y: 10.5 - this.intent.happy * 2.4 });
          ctx.strokeStyle = '#6e3f35';
          ctx.lineWidth = 1.9 * k;
          ctx.beginPath();
          ctx.moveTo(m0.x, m0.y);
          ctx.quadraticCurveTo(mMid.x, mMid.y, m1.x, m1.y);
          ctx.stroke();
        }
        ctx.restore();
      });

      // Sculpted executive side-parted haircut hugging cranium + subtle crown sheen highlight
      const hairCap = [
        { x: -23, y: 4 },
        { x: -23, y: -14 },
        { x: -13, y: -30 },
        { x: 9, y: -30 },
        { x: 21, y: -20 },
        { x: 18, y: -13 },
        { x: 3, y: -15 },
        { x: -8, y: -8 },
        { x: -11, y: 4 },
        { x: -18, y: 8 },
      ].map(headF);
      paper.blob(hairCap, '#25272B', { seed: 29, tear: 0.55 });
    });

    // 3. Near arm crossing torso + physically gripped props (finger-wrap overlay)
    const hand = this.skel.point('foreN', 1);
    const drawGripFingers = () => {
      paper.blob(
        [
          { x: hand.x - 2 * this.skel.flip, y: hand.y - 3 },
          { x: hand.x + 8 * this.skel.flip, y: hand.y - 2 },
          { x: hand.x + 9 * this.skel.flip, y: hand.y + 4 },
          { x: hand.x - 1 * this.skel.flip, y: hand.y + 4 },
        ],
        skin,
        { seed: 44, tear: 0.25, shadow: 0 },
      );
    };

    paper.sheet({ shadow: 6, rim, anchor }, () => {
      drawArm('upperN', 'foreN', blazer, 31, true);
      if (this.intent.holdMode === 'folio') {
        const fx = hand.x + 28 * this.skel.flip;
        const fy = hand.y + 1;
        const fw = this.intent.folioLabel ? 80 : 50;
        const fh = this.intent.folioLabel ? 36 : 30;
        paper.piece(
          [
            { x: fx - fw / 2, y: fy - fh / 2 },
            { x: fx + fw / 2, y: fy - fh / 2 },
            { x: fx + fw / 2 - 2, y: fy + fh / 2 },
            { x: fx - fw / 2 + 2, y: fy + fh / 2 },
          ],
          '#2B2D31',
          { seed: 33, tear: 0.65 },
        );
        paper.piece(
          [
            { x: fx - fw / 2, y: fy - fh / 2 },
            { x: fx + fw / 2, y: fy - fh / 2 },
            { x: fx + fw / 2, y: fy - fh / 2 + 5 },
            { x: fx - fw / 2, y: fy - fh / 2 + 5 },
          ],
          '#B56A4A',
          { seed: 34, tear: 0.25, edge: false, shadow: 0 },
        );
        drawGripFingers();
        if (this.intent.folioLabel) {
          const ctx = paper.context;
          ctx.save();
          ctx.fillStyle = '#F5F0E8';
          ctx.font = '700 14px Manrope, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(this.intent.folioLabel, fx, fy + 3);
          ctx.restore();
        }
      } else if (this.intent.holdMode === 'tucked') {
        const cx = hand.x + 2 * this.skel.flip;
        const cy = hand.y + 15;
        paper.piece(
          [
            { x: cx - 15, y: cy - 11 },
            { x: cx + 15, y: cy - 11 },
            { x: cx + 16, y: cy + 12 },
            { x: cx - 16, y: cy + 12 },
          ],
          '#2B2D31',
          { seed: 35, tear: 0.6 },
        );
        paper.piece(
          [
            { x: cx - 15, y: cy - 11 },
            { x: cx + 15, y: cy - 11 },
            { x: cx + 15, y: cy - 7 },
            { x: cx - 15, y: cy - 7 },
          ],
          '#B56A4A',
          { seed: 36, tear: 0.2, edge: false, shadow: 0 },
        );
        drawGripFingers();
      } else if (this.intent.holdMode === 'key') {
        drawBrassKey(paper, { x: hand.x + 12 * this.skel.flip, y: hand.y - 1 }, 0.85, k, -0.08);
        drawGripFingers();
      }
    });
  }
}
