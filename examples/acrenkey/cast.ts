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

export interface AkPalette {
  skin: string;
  coat: string;
  coatDark: string;
  pants: string;
  scarf: string;
  hair: string;
  rim: string;
  shade: string;
  accent: string;
  tower: string;
  towerWindow: string;
  towerLit: string;
  blockBg: string;
  blockText: string;
  cardBg: string;
  cardText: string;
  ground: string;
  tear?: number;
}

export interface BuyerIntent {
  speed: number;
  facing: 1 | -1;
  crouch: number;
  lean: number;
  look: V | null;
  surprise: number;
  happy: number;
  holdMode: 'check' | 'key' | 'none';
}

const soft = (stiffness: number, damping: number, inertia: number, sway: number) => ({
  stiffness,
  damping,
  inertia,
  sway,
});

const BUYER_BONES: BoneDef[] = [
  { name: 'pelvis', length: 34, angle: -Math.PI / 2 },
  { name: 'torso', parent: 'pelvis', length: 34, angle: 0, spring: soft(220, 18, 0.15, 0.25) },
  { name: 'head', parent: 'torso', length: 34, angle: 0, spring: soft(180, 14, 0.28, 0.45) },
  { name: 'thighN', parent: 'pelvis', at: 0.05, length: 28, angle: Math.PI / 2 },
  { name: 'shinN', parent: 'thighN', length: 28, angle: 0 },
  { name: 'thighF', parent: 'pelvis', at: 0.05, length: 28, angle: Math.PI / 2 },
  { name: 'shinF', parent: 'thighF', length: 28, angle: 0 },
  { name: 'upperN', parent: 'torso', at: 0.9, length: 26, angle: Math.PI / 2, spring: soft(180, 15, 0.2, 0.3) },
  { name: 'foreN', parent: 'upperN', length: 24, angle: -0.4 },
  { name: 'upperF', parent: 'torso', at: 0.9, length: 26, angle: Math.PI / 2, spring: soft(180, 15, 0.2, 0.3) },
  { name: 'foreF', parent: 'upperF', length: 24, angle: -0.4 },
];

/**
 * Paper homebuyer character rigged with 2-leg Gait, Strand scarf,
 * expressive face, and held props (₹1.50 Cr check or golden acre&key key).
 */
export class BuyerRig {
  readonly skel: Skeleton;
  readonly gait: Gait;
  readonly scarf: Strand;

  intent: BuyerIntent = {
    speed: 0,
    facing: 1,
    crouch: 0,
    lean: 0,
    look: null,
    surprise: 0,
    happy: 0,
    holdMode: 'check',
  };

  private leap: Leap | null = null;
  private flight = 0;
  private landedFlag = false;
  private readonly squash = new Spring({ x: 0, y: 0 }, 240, 14);

  constructor(
    world: World,
    startX: number,
    private readonly ground: (x: number) => number,
    private readonly palette: AkPalette,
  ) {
    this.skel = new Skeleton(BUYER_BONES, { x: startX, y: ground(startX) });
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
      hipHeight: 54,
      step: 42,
      runSpeed: 320,
      bounce: 4,
      footLift: 14,
      footReach: 21,
      lean: 0.08,
      stance: 6,
      armSwing: 0.75,
    });

    this.scarf = new Strand(
      world,
      () => this.skel.uprightFrame('torso', 0.9),
      [
        { x: -4, y: 2 },
        { x: -18, y: 6 },
        { x: -32, y: 14 },
        { x: -42, y: 22 },
      ],
      { hold: 155, drag: 0.04, bend: 0.5, gravity: 0.45 },
    );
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
  }

  hop(to: V, apex: number, gravity = 2400): void {
    this.leap = new Leap({ ...this.skel.root }, to, apex, gravity);
    this.flight = 0;
    this.squash.vel.x -= 7;
  }

  consumeLanding(): boolean {
    const f = this.landedFlag;
    this.landedFlag = false;
    return f;
  }

  update(dt: number, _t: number): void {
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
          crouch: -6 * Math.sin(u * Math.PI),
          lean: i.lean,
          ground: lx => 54 + Math.sin(u * Math.PI) * 14 + Math.abs(lx) * 0.1,
        },
        dt,
      );
      if (this.flight >= this.leap.duration) {
        this.skel.root = { ...this.leap.to };
        this.leap = null;
        this.squash.vel.x += 10;
        this.landedFlag = true;
      }
    } else {
      const nx = this.skel.root.x + i.speed * i.facing * dt;
      this.skel.root = { x: nx, y: this.ground(nx) };
      this.gait.update(
        this.skel,
        {
          speed: i.speed,
          crouch: i.crouch,
          lean: i.lean,
          ground: lx => this.ground(this.skel.root.x + lx * i.facing) - this.skel.root.y,
        },
        dt,
      );
    }

    // Hold front arm up slightly when carrying the check or key
    if (i.holdMode !== 'none') {
      this.skel.setWorld('upperN', 0.35);
      this.skel.set('foreN', -1.15);
    }

    if (i.look) {
      const hp = this.skel.point('torso', 1);
      const dx = (i.look.x - hp.x) * i.facing;
      const dy = i.look.y - hp.y;
      this.skel.setWorld('head', -Math.PI / 2 + clamp(Math.atan2(dy, Math.max(20, dx)), -0.65, 0.55));
    }

    this.skel.step(dt);
    this.squash.step({ x: 0, y: 0 }, dt);
  }

  draw(paper: Paper, zoom: number, t: number): void {
    const k = Math.pow(Math.max(0.5, zoom), -0.55);
    const p = this.palette;
    const tear = p.tear ?? 1.2;
    const anchor = this.skel.root;

    const drawLimb = (aName: string, bName: string, fill: string, w0: number, w1: number, seed: number) => {
      const p0 = this.skel.point(aName, 0);
      const p1 = this.skel.point(aName, 1);
      const p2 = this.skel.point(bName, 1);
      paper.tube([p0, p1, p2], w0, w1, fill, { seed, tear: tear * 0.8 });
    };

    // Far arm + leg
    paper.sheet({ shadow: 4, rim: { color: p.rim, width: 1.8 * k }, anchor }, () => {
      drawLimb('thighF', 'shinF', p.coatDark, 14, 9, 11);
      drawLimb('upperF', 'foreF', p.coatDark, 11, 7, 12);
    });

    const torsoF = this.skel.uprightFrame('torso', 0.5);
    const headF = this.skel.uprightFrame('head', 0.55);
    const bodyPoly = [
      { x: -17, y: 22 },
      { x: -15, y: -22 },
      { x: 16, y: -22 },
      { x: 20, y: 22 },
    ].map(torsoF);

    const headPoly = [
      { x: -16, y: -18 },
      { x: 16, y: -18 },
      { x: 18, y: 14 },
      { x: -15, y: 15 },
    ].map(headF);

    // Main body sheet
    paper.sheet(
      { shadow: 7, rim: { color: p.rim, width: 3 * k }, shade: { color: p.shade, width: 7 * k }, anchor },
      () => {
        paper.ribbon(this.scarf.pts, u => 10 * (1 - u * 0.35), p.scarf, { seed: 21, tear: tear * 0.8 });
        drawLimb('thighN', 'shinN', p.pants, 15, 9, 22);
        paper.blob(bodyPoly, p.coat, { seed: 23, tear });
        paper.blob(headPoly, p.skin, { seed: 24, tear });
        drawLimb('upperN', 'foreN', p.coat, 12, 8, 25);

        paper.inside(() => {
          // Hair cap
          const hairPts = [
            { x: -19, y: -20 },
            { x: 19, y: -21 },
            { x: 16, y: -6 },
            { x: -12, y: -5 },
            { x: -18, y: 4 },
          ].map(headF);
          paper.blob(hairPts, p.hair, { seed: 26, tear: tear * 0.6, edge: false, shadow: 0 });

          // Expressive eyes
          const eyePos = headF({ x: 8, y: -2 });
          const isBlink = blink(t, [1.8, 7.2, 13.5, 21.0, 28.5, 35.0]) > 0.5;
          const ctx = paper.context;
          ctx.save();
          if (this.intent.happy > 0.5 && !isBlink) {
            ctx.strokeStyle = '#181820';
            ctx.lineWidth = 2.4 * k;
            ctx.beginPath();
            ctx.arc(eyePos.x, eyePos.y + 2 * k, 5.5 * k, Math.PI * 1.1, Math.PI * 1.9);
            ctx.stroke();
          } else {
            const sy = isBlink ? 0.14 : 1 + this.intent.surprise * 0.45;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.ellipse(eyePos.x, eyePos.y, 5.5 * k, 5.5 * k * sy, 0, 0, Math.PI * 2);
            ctx.fill();
            if (!isBlink) {
              ctx.fillStyle = '#161b26';
              ctx.beginPath();
              ctx.arc(eyePos.x + 1.5 * this.skel.flip * k, eyePos.y, 2.5 * k, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#ffffff';
              ctx.beginPath();
              ctx.arc(eyePos.x + 0.5 * this.skel.flip * k, eyePos.y - 1 * k, 1 * k, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          // Brow
          const browLift = this.intent.surprise * -4 * k;
          const b0 = headF({ x: 2, y: -10 + browLift / k });
          const b1 = headF({ x: 14, y: -9 + browLift / k });
          ctx.strokeStyle = '#181820';
          ctx.lineWidth = 2.2 * k;
          ctx.beginPath();
          ctx.moveTo(b0.x, b0.y);
          ctx.lineTo(b1.x, b1.y);
          ctx.stroke();
          ctx.restore();
        });
      },
    );

    // Held prop in front hand
    const hand = this.skel.point('foreN', 1);
    if (this.intent.holdMode === 'check') {
      drawPaperTag(paper, { x: hand.x + 18 * this.skel.flip, y: hand.y - 10 }, 74, 34, '#f8f2df', '#222834', '₹1.50 Cr', k, 31);
    } else if (this.intent.holdMode === 'key') {
      drawGoldenKey(paper, { x: hand.x + 16 * this.skel.flip, y: hand.y - 10 }, 1.0, k, 0);
    }
  }
}

/** Draws a cut-paper price/label card with bold clean typography. */
export function drawPaperTag(
  paper: Paper,
  center: V,
  w: number,
  h: number,
  bg: string,
  fg: string,
  label: string,
  k: number,
  seed: number,
  sub?: string,
): void {
  const hw = w / 2;
  const hh = h / 2;
  const poly: V[] = [
    { x: center.x - hw, y: center.y - hh },
    { x: center.x + hw, y: center.y - hh },
    { x: center.x + hw, y: center.y + hh },
    { x: center.x - hw, y: center.y + hh },
  ];
  paper.piece(poly, bg, { seed, tear: 1.4, shadow: 6 });
  const ctx = paper.context;
  ctx.save();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${Math.round((sub ? 22 : 18) * Math.max(0.85, Math.min(1.25, 1 / k)))}px Montserrat, sans-serif`;
  ctx.font = `800 ${sub ? 24 : 18}px Montserrat, sans-serif`;
  ctx.fillText(label, center.x, sub ? center.y - 11 : center.y);
  if (sub) {
    ctx.font = '700 14px Montserrat, sans-serif';
    ctx.globalAlpha = 0.85;
    ctx.fillText(sub, center.x, center.y + 15);
  }
  ctx.restore();
}

/** Draws a tactile cut-paper golden key. */
export function drawGoldenKey(paper: Paper, at: V, scale: number, k: number, angle = 0): void {
  const r = 16 * scale;
  const len = 46 * scale;
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const p = (lx: number, ly: number): V => ({ x: at.x + lx * ca - ly * sa, y: at.y + lx * sa + ly * ca });
  paper.sheet({ shadow: 6, rim: { color: 'rgba(255, 248, 200, 0.9)', width: 2.5 * k }, anchor: at }, () => {
    const ring: V[] = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ring.push(p(Math.cos(a) * r, Math.sin(a) * r));
    }
    paper.piece(ring, '#f5c24c', { seed: 91, tear: 0.9 });
    paper.piece([p(r * 0.6, -4 * scale), p(len, -4 * scale), p(len, 4 * scale), p(r * 0.6, 4 * scale)], '#f5c24c', { seed: 92, tear: 0.7 });
    paper.piece([p(len - 14 * scale, 4 * scale), p(len - 8 * scale, 4 * scale), p(len - 8 * scale, 15 * scale), p(len - 14 * scale, 15 * scale)], '#e5ae35', { seed: 93, tear: 0.5 });
    paper.piece([p(len - 4 * scale, 4 * scale), p(len + 2 * scale, 4 * scale), p(len + 2 * scale, 18 * scale), p(len - 4 * scale, 18 * scale)], '#e5ae35', { seed: 94, tear: 0.5 });
  });
}

/** Draws a cut-paper apartment tower that scales cleanly in height as costs surge. */
export function drawApartmentTower(
  paper: Paper,
  baseCenter: V,
  width: number,
  height: number,
  pal: AkPalette,
  litRatio: number,
  seed: number,
): void {
  const hw = width / 2;
  const x0 = baseCenter.x - hw;
  const x1 = baseCenter.x + hw;
  const y0 = baseCenter.y - height;
  const y1 = baseCenter.y + 12;

  paper.piece(
    [
      { x: x0, y: y1 },
      { x: x0, y: y0 },
      { x: x1, y: y0 },
      { x: x1, y: y1 },
    ],
    pal.tower,
    { seed, tear: 2.0, shadow: 10 },
  );

  // Roof cornice
  paper.piece(
    [
      { x: x0 - 10, y: y0 },
      { x: x0 - 6, y: y0 - 16 },
      { x: x1 + 6, y: y0 - 16 },
      { x: x1 + 10, y: y0 },
    ],
    pal.coatDark,
    { seed: seed + 1, tear: 1.2, shadow: 4 },
  );

  // Window grid
  const cols = 3;
  const gapX = width / (cols + 1);
  const rows = Math.max(2, Math.floor((height - 50) / 56));
  for (let r = 0; r < rows; r++) {
    const wy = y0 + 28 + r * 54;
    if (wy > baseCenter.y - 68) break;
    for (let c = 0; c < cols; c++) {
      const wx = x0 + gapX * (c + 1) - 12;
      const isLit = ((r * 3 + c) % 5) / 5 < litRatio;
      paper.piece(
        [
          { x: wx, y: wy },
          { x: wx + 24, y: wy },
          { x: wx + 24, y: wy + 30 },
          { x: wx, y: wy + 30 },
        ],
        isLit ? pal.towerLit : pal.towerWindow,
        { seed: seed + 20 + r * 4 + c, tear: 0.6, shadow: 0, edge: false },
      );
    }
  }
}

/** Draws a solid, grounded acre&key dream home with glowing windows when unlocked. */
export function drawVerifiedHome(
  paper: Paper,
  baseCenter: V,
  pal: AkPalette,
  unlocked: number,
  seed: number,
): void {
  const w = 240;
  const h = 165;
  const x0 = baseCenter.x - w / 2;
  const x1 = baseCenter.x + w / 2;
  const y0 = baseCenter.y - h;
  const y1 = baseCenter.y + 14;

  // Main house body
  paper.piece(
    [
      { x: x0, y: y1 },
      { x: x0, y: y0 },
      { x: x1, y: y0 },
      { x: x1, y: y1 },
    ],
    pal.cardBg,
    { seed, tear: 1.8, shadow: 10 },
  );

  // Pitched roof + chimney
  paper.piece(
    [
      { x: baseCenter.x + 56, y: y0 - 40 },
      { x: baseCenter.x + 56, y: y0 - 95 },
      { x: baseCenter.x + 82, y: y0 - 95 },
      { x: baseCenter.x + 82, y: y0 - 20 },
    ],
    pal.coatDark,
    { seed: seed + 1, tear: 1.1, shadow: 4 },
  );
  paper.piece(
    [
      { x: x0 - 22, y: y0 + 4 },
      { x: baseCenter.x, y: y0 - 86 },
      { x: x1 + 22, y: y0 + 4 },
    ],
    pal.accent,
    { seed: seed + 2, tear: 1.8, shadow: 8 },
  );

  // Door + windows
  const glowFill = unlocked > 0.2 ? '#ffcf6e' : pal.towerWindow;
  paper.piece(
    [
      { x: baseCenter.x - 24, y: baseCenter.y + 10 },
      { x: baseCenter.x - 24, y: baseCenter.y - 78 },
      { x: baseCenter.x + 24, y: baseCenter.y - 78 },
      { x: baseCenter.x + 24, y: baseCenter.y + 10 },
    ],
    unlocked > 0.2 ? '#ffd984' : pal.coatDark,
    { seed: seed + 3, tear: 1, shadow: 3 },
  );

  for (const wx of [baseCenter.x - 86, baseCenter.x + 50]) {
    paper.piece(
      [
        { x: wx, y: baseCenter.y - 95 },
        { x: wx + 36, y: baseCenter.y - 95 },
        { x: wx + 36, y: baseCenter.y - 54 },
        { x: wx, y: baseCenter.y - 54 },
      ],
      glowFill,
      { seed: seed + Math.round(wx), tear: 0.7, shadow: 0 },
    );
  }
}
