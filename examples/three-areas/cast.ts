import {
  type BoneDef,
  Gait,
  type GaitConfig,
  type Paper,
  Skeleton,
  Spring,
  Strand,
  type V,
  type World,
  clamp,
} from '../../src';

const PERSON_BONES: BoneDef[] = [
  { name: 'pelvis', length: 16, angle: -Math.PI / 2, at: 0, spring: { stiffness: 150, damping: 18, inertia: 0.25 } },
  { name: 'torso', parent: 'pelvis', length: 42, angle: 0, at: 1, spring: { stiffness: 140, damping: 16, inertia: 0.3 } },
  { name: 'neck', parent: 'torso', length: 10, angle: 0, at: 1, spring: { stiffness: 130, damping: 14, inertia: 0.2 } },
  { name: 'head', parent: 'neck', length: 24, angle: 0, at: 1, spring: { stiffness: 120, damping: 13, inertia: 0.25 } },
  { name: 'thighF', parent: 'pelvis', length: 34, angle: Math.PI / 2, at: 0 },
  { name: 'shinF', parent: 'thighF', length: 34, angle: 0, at: 1 },
  { name: 'thighN', parent: 'pelvis', length: 34, angle: Math.PI / 2, at: 0 },
  { name: 'shinN', parent: 'thighN', length: 34, angle: 0, at: 1 },
  { name: 'upperF', parent: 'torso', length: 26, angle: Math.PI, at: 0.88, spring: { stiffness: 120, damping: 14, inertia: 0.15 } },
  { name: 'foreF', parent: 'upperF', length: 24, angle: -0.25, at: 1, spring: { stiffness: 110, damping: 13, inertia: 0.1 } },
  { name: 'upperN', parent: 'torso', length: 26, angle: Math.PI, at: 0.88, spring: { stiffness: 120, damping: 14, inertia: 0.15 } },
  { name: 'foreN', parent: 'upperN', length: 24, angle: -0.25, at: 1, spring: { stiffness: 110, damping: 13, inertia: 0.1 } },
];

const PERSON_GAIT: GaitConfig = {
  pelvis: 'pelvis',
  pelvisAngle: -Math.PI / 2,
  legs: [
    ['thighF', 'shinF'],
    ['thighN', 'shinN'],
  ],
  arms: [
    ['upperF', 'foreF'],
    ['upperN', 'foreN'],
  ],
  hipHeight: 66,
  step: 48,
  runSpeed: 120,
  bounce: 3.5,
  footLift: 13,
  footReach: 24,
  lean: 0.05,
  stance: 0.14,
  armSwing: 0.36,
  elbow: -0.35,
};

const DOG_BONES: BoneDef[] = [
  { name: 'pelvis', length: 14, angle: 0, at: 0, spring: { stiffness: 160, damping: 16, inertia: 0.25 } },
  { name: 'spine', parent: 'pelvis', length: 34, angle: 0, at: 1, spring: { stiffness: 150, damping: 15, inertia: 0.25 } },
  { name: 'neck', parent: 'spine', length: 12, angle: -0.75, at: 1, spring: { stiffness: 135, damping: 14, inertia: 0.2 } },
  { name: 'head', parent: 'neck', length: 16, angle: 0.72, at: 1, spring: { stiffness: 130, damping: 14, inertia: 0.2 } },
  { name: 'thighBL', parent: 'pelvis', length: 17, angle: Math.PI / 2, at: 0.15 },
  { name: 'shinBL', parent: 'thighBL', length: 17, angle: 0, at: 1 },
  { name: 'thighBR', parent: 'pelvis', length: 17, angle: Math.PI / 2, at: 0.15 },
  { name: 'shinBR', parent: 'thighBR', length: 17, angle: 0, at: 1 },
  { name: 'thighFL', parent: 'spine', length: 17, angle: Math.PI / 2, at: 0.85 },
  { name: 'shinFL', parent: 'thighFL', length: 17, angle: 0, at: 1 },
  { name: 'thighFR', parent: 'spine', length: 17, angle: Math.PI / 2, at: 0.85 },
  { name: 'shinFR', parent: 'thighFR', length: 17, angle: 0, at: 1 },
];

const DOG_GAIT: GaitConfig = {
  pelvis: 'pelvis',
  pelvisAngle: 0,
  legs: [
    ['thighBL', 'shinBL'],
    ['thighBR', 'shinBR'],
    ['thighFL', 'shinFL'],
    ['thighFR', 'shinFR'],
  ],
  phases: [0, 0.5, 0.25, 0.75],
  bends: [1, 1, -1, -1],
  hipHeight: 31,
  step: 32,
  runSpeed: 105,
  bounce: 3.0,
  footLift: 11,
  footReach: 16,
  lean: 0.08,
  stance: 0.12,
};

export type CastRole = 'male' | 'female' | 'kid';

/**
 * Exterior sidewalk walker (`Male`, `Female`, `Kid`) powered cleanly by `Skeleton + Gait + Strand`.
 */
export class StreetPerson {
  readonly skel: Skeleton;
  readonly gait = new Gait(PERSON_GAIT);
  private readonly hairStrand: Strand | null;
  private x: number;
  private stepCooldown = 0;

  constructor(
    world: World,
    startX: number,
    private readonly groundFn: (x: number) => number,
    readonly role: CastRole,
    private readonly figScale = 1.0,
  ) {
    this.x = startX;
    this.skel = new Skeleton(PERSON_BONES, { x: startX, y: groundFn(startX) });
    this.skel.flip = 1;

    if (role === 'female') {
      const rest = [
        { x: -8, y: -12 },
        { x: -18, y: 2 },
        { x: -24, y: 18 },
        { x: -26, y: 34 },
      ];
      this.hairStrand = new Strand(world, () => this.skel.uprightFrame('head', 0.5), rest, {
        hold: 320,
        drag: 0.08,
        bend: 0.6,
        gravity: 420,
      });
    } else {
      this.hairStrand = null;
    }
  }

  get posX(): number {
    return this.x;
  }

  update(dt: number, t: number, speed: number, lookUpPoint?: V): boolean {
    this.x += speed * dt;
    this.skel.root.x = this.x;
    this.skel.root.y = this.groundFn(this.x);

    const prevPhase = this.gait.phase;
    this.gait.update(
      this.skel,
      {
        speed: speed / this.figScale,
        ground: lx => this.groundFn(this.x + lx * this.figScale) - this.skel.root.y,
      },
      dt,
    );

    if (lookUpPoint) {
      const headW = this.skel.point('head', 0.5);
      const dx = lookUpPoint.x - (this.x + (headW.x - this.x) * this.figScale);
      const dy = lookUpPoint.y - (this.skel.root.y + (headW.y - this.skel.root.y) * this.figScale);
      const ang = clamp(Math.atan2(dy, Math.abs(dx)), -0.62, 0.25);
      this.skel.set('neck', ang * 0.45);
      this.skel.set('head', ang * 0.55);
      if (this.role === 'male' && t > 1.2) {
        // Dad lifts near forearm gently gesturing up toward the highlighted apartment suite
        this.skel.set('upperN', Math.PI * 0.62);
        this.skel.set('foreN', -0.85 + Math.sin(t * 2.4) * 0.06);
      }
    }

    this.skel.step(dt);
    this.stepCooldown = Math.max(0, this.stepCooldown - dt);
    if (this.hairStrand) {
      this.hairStrand.pts.forEach(p => {
        p.ax -= speed * 0.4;
      });
    }
    const stepped = Math.floor(prevPhase * 2) !== Math.floor(this.gait.phase * 2) && this.stepCooldown <= 0;
    if (stepped) this.stepCooldown = 0.38;
    return stepped;
  }

  draw(paper: Paper, t: number, seedBase: number): void {
    const ctx = paper.context;
    const anchor = this.skel.root;
    const s = this.figScale;

    // Ground contact + long morning sunlight shadow stretching bottom-right on sidewalk
    ctx.save();
    const shG = ctx.createLinearGradient(anchor.x, anchor.y, anchor.x + 150 * s, anchor.y + 20 * s);
    shG.addColorStop(0, 'rgba(54, 42, 31, 0.38)');
    shG.addColorStop(1, 'rgba(54, 42, 31, 0)');
    ctx.fillStyle = shG;
    ctx.beginPath();
    ctx.ellipse(anchor.x + 48 * s, anchor.y + 4, 62 * s, 9 * s, 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Tailored UHNI Quiet-Luxury palette: Midnight Navy + Graphite Slate, Wine Burgundy + Espresso, Emerald Pine + Camel
    const topCol =
      this.role === 'male' ? '#1E2E3E' : this.role === 'female' ? '#7D2932' : '#235347';
    const topDark =
      this.role === 'male' ? '#15212D' : this.role === 'female' ? '#5E1D24' : '#193D34';
    const legCol =
      this.role === 'male' ? '#2D3138' : this.role === 'female' ? '#332C2A' : '#9A7B56';
    const legDark =
      this.role === 'male' ? '#22252B' : this.role === 'female' ? '#25201E' : '#7D6242';
    const shoeCol =
      this.role === 'male' ? '#7B4A2D' : this.role === 'female' ? '#6D3E25' : '#1F2A38';
    const hairCol = this.role === 'female' ? '#231D1B' : '#1F2024';
    const skin = '#D8A384';

    const pt = (bone: string, u: number): V => {
      const p = this.skel.point(bone, u);
      return { x: anchor.x + (p.x - anchor.x) * s, y: anchor.y + (p.y - anchor.y) * s };
    };

    const drawLeg = (th: string, sh: string, fill: string, seed: number) => {
      const a = pt(th, 0);
      const j = pt(th, 1);
      const k = pt(sh, 1);
      paper.tube([a, j, k], 14.5 * s, 9.2 * s, fill, { seed, tear: 0.35 * s });
      paper.blob(
        [
          { x: k.x - 6 * s, y: k.y - 3 * s },
          { x: k.x + 15 * s, y: k.y + 1 * s },
          { x: k.x + 14 * s, y: k.y + 5 * s },
          { x: k.x - 6 * s, y: k.y + 5 * s },
        ],
        shoeCol,
        { seed: seed + 1, tear: 0.2 * s },
      );
    };

    const drawArm = (up: string, fo: string, fill: string, seed: number, rolled: boolean) => {
      const a = pt(up, 0);
      const b = pt(up, 1);
      const c = pt(fo, 1);
      if (rolled) {
        paper.tube([a, b], 12 * s, 9.5 * s, fill, { seed, tear: 0.35 * s });
        paper.tube([b, c], 8.5 * s, 6.5 * s, skin, { seed: seed + 1, tear: 0.25 * s });
      } else {
        paper.tube([a, b, c], 12 * s, 7.5 * s, fill, { seed, tear: 0.35 * s });
      }
      paper.blob(
        [
          { x: c.x - 3 * s, y: c.y - 3 * s },
          { x: c.x + 6 * s, y: c.y - 2 * s },
          { x: c.x + 6 * s, y: c.y + 4 * s },
          { x: c.x - 3 * s, y: c.y + 4 * s },
        ],
        skin,
        { seed: seed + 2, tear: 0.2 * s, shadow: 0 },
      );
    };

    // Far limbs
    paper.sheet({ shadow: 4, rim: { color: 'rgba(255, 248, 235, 0.45)', width: 1.4 }, anchor }, () => {
      drawLeg('thighF', 'shinF', legDark, seedBase + 1);
      drawArm('upperF', 'foreF', topDark, seedBase + 3, this.role === 'male');
    });

    // Body sheet
    const torsoBase = pt('pelvis', 0.4);
    const torsoTop = pt('torso', 0.95);
    const neckP = pt('neck', 0.6);
    const headP = pt('head', 0.55);

    paper.sheet({ shadow: 9, rim: { color: 'rgba(255, 250, 240, 0.78)', width: 2.3 }, anchor }, () => {
      drawLeg('thighN', 'shinN', legCol, seedBase + 10);
      if (this.hairStrand) {
        const hPts = this.hairStrand.pts.map(p => ({
          x: anchor.x + (p.x - anchor.x) * s,
          y: anchor.y + (p.y - anchor.y) * s,
        }));
        paper.tube(hPts, 13 * s, 6 * s, hairCol, { seed: seedBase + 12, tear: 0.3 * s });
      }
      paper.tube([torsoBase, torsoTop], 24 * s, 21 * s, topCol, { seed: seedBase + 14, tear: 0.35 * s });
      paper.tube([torsoTop, neckP], 11 * s, 9 * s, skin, { seed: seedBase + 16, tear: 0.25 * s });

      // Subtle UHNI collar / silk wrap trim clipped strictly inside garment torso silhouette
      paper.inside(() => {
        const tctx = paper.context;
        tctx.save();
        if (this.role === 'female') {
          // Draped Champagne silk wrap over Burgundy trench collar
          tctx.fillStyle = '#F2E7D5';
          tctx.beginPath();
          tctx.ellipse(torsoTop.x + 2 * s, torsoTop.y + 5 * s, 12 * s, 5.5 * s, 0.2, 0, Math.PI * 2);
          tctx.fill();
        } else {
          // Crisp silk-ivory dress collar peek for Dad & Kid
          tctx.fillStyle = '#F6F1E8';
          tctx.beginPath();
          tctx.moveTo(torsoTop.x - 4 * s, torsoTop.y - 2 * s);
          tctx.lineTo(torsoTop.x + 9 * s, torsoTop.y + 3 * s);
          tctx.lineTo(torsoTop.x + 4 * s, torsoTop.y + 10 * s);
          tctx.closePath();
          tctx.fill();
        }
        tctx.restore();
      });
      const hr = (this.role === 'kid' ? 14.5 : 13.5) * s;
      paper.blob(
        [
          { x: headP.x - hr, y: headP.y - hr * 0.4 },
          { x: headP.x - hr * 0.5, y: headP.y - hr },
          { x: headP.x + hr * 0.75, y: headP.y - hr * 0.9 },
          { x: headP.x + hr * 1.05, y: headP.y + hr * 0.1 },
          { x: headP.x + hr * 0.75, y: headP.y + hr * 0.95 },
          { x: headP.x - hr * 0.7, y: headP.y + hr * 0.85 },
        ],
        skin,
        { seed: seedBase + 18, tear: 0.25 * s },
      );
      // Hair crown cap
      paper.blob(
        [
          { x: headP.x - hr * 1.05, y: headP.y + hr * 0.15 },
          { x: headP.x - hr * 0.95, y: headP.y - hr * 0.8 },
          { x: headP.x + hr * 0.35, y: headP.y - hr * 1.1 },
          { x: headP.x + hr * 0.95, y: headP.y - hr * 0.55 },
          { x: headP.x + hr * 0.1, y: headP.y - hr * 0.35 },
          { x: headP.x - hr * 0.55, y: headP.y + hr * 0.2 },
        ],
        hairCol,
        { seed: seedBase + 20, tear: 0.3 * s, shadow: 0 },
      );

      // Gentle friendly eye dot
      paper.inside(() => {
        const ictx = paper.context;
        ictx.fillStyle = '#231D1A';
        ictx.beginPath();
        ictx.arc(headP.x + hr * 0.5, headP.y - hr * 0.15 + Math.sin(t * 2.1 + seedBase) * 0.2, 2.2 * s, 0, Math.PI * 2);
        ictx.fill();
      });
    });

    // Near crossing arm (+ tailored wrist/tote detailing inside the same paper sheet)
    paper.sheet({ shadow: 5, rim: { color: 'rgba(255, 248, 235, 0.62)', width: 1.8 }, anchor }, () => {
      if (this.role === 'female') {
        const hand = pt('foreN', 1);
        // Structured cognac leather handbag slung cleanly from forearm
        paper.piece(
          [
            { x: hand.x - 13 * s, y: hand.y + 4 * s },
            { x: hand.x + 9 * s, y: hand.y + 3 * s },
            { x: hand.x + 11 * s, y: hand.y + 24 * s },
            { x: hand.x - 15 * s, y: hand.y + 24 * s },
          ],
          '#A86E42',
          { seed: seedBase + 27, tear: 0.25 * s, shadow: 0, edge: false },
        );
      }
      drawArm('upperN', 'foreN', topCol, seedBase + 24, this.role === 'male');
      if (this.role === 'male') {
        const wrist = pt('foreN', 0.88);
        paper.inside(() => {
          const wctx = paper.context;
          wctx.fillStyle = '#C89B54';
          wctx.beginPath();
          wctx.arc(wrist.x, wrist.y, 2.4 * s, 0, Math.PI * 2);
          wctx.fill();
        });
      }
    });
  }
}

/**
 * Exterior trotting golden-terracotta puppy (`StreetDog`) powered by quadruped `Skeleton + Gait + Strand`.
 */
export class StreetDog {
  readonly skel: Skeleton;
  readonly gait = new Gait(DOG_GAIT);
  private readonly tail: Strand;
  private readonly ear: Strand;
  private x: number;
  private pawCooldown = 0;

  constructor(
    world: World,
    startX: number,
    private readonly groundFn: (x: number) => number,
    private readonly figScale = 1.0,
  ) {
    this.x = startX;
    this.skel = new Skeleton(DOG_BONES, { x: startX, y: groundFn(startX) });
    this.skel.flip = 1;

    this.tail = new Strand(
      world,
      () => this.skel.boneFrame('pelvis'),
      [
        { x: -2, y: -4 },
        { x: -12, y: -14 },
        { x: -18, y: -24 },
      ],
      { hold: 240, drag: 0.08, bend: 0.6, gravity: 240 },
    );
    this.ear = new Strand(
      world,
      () => this.skel.boneFrame('head'),
      [
        { x: -3, y: 0 },
        { x: -6, y: 10 },
        { x: -4, y: 17 },
      ],
      { hold: 260, drag: 0.08, bend: 0.6, gravity: 380 },
    );
  }

  get posX(): number {
    return this.x;
  }

  update(dt: number, t: number, speed: number): boolean {
    this.x += speed * dt;
    this.skel.root.x = this.x;
    this.skel.root.y = this.groundFn(this.x);

    const prevPhase = this.gait.phase;
    this.gait.update(
      this.skel,
      {
        speed: speed / this.figScale,
        ground: lx => this.groundFn(this.x + lx * this.figScale) - this.skel.root.y,
      },
      dt,
    );
    this.skel.step(dt);

    // Cheerful tail wag impulse
    const wag = Math.sin(t * 14) * 320;
    this.tail.pts.forEach((p, idx) => {
      if (idx > 0) p.ay += wag;
    });
    this.pawCooldown = Math.max(0, this.pawCooldown - dt);
    const stepped = Math.floor(prevPhase * 4) !== Math.floor(this.gait.phase * 4) && this.pawCooldown <= 0;
    if (stepped) this.pawCooldown = 0.22;
    return stepped;
  }

  draw(paper: Paper): void {
    const ctx = paper.context;
    const anchor = this.skel.root;
    const s = this.figScale;
    const sp = (v: V): V => ({ x: anchor.x + (v.x - anchor.x) * s, y: anchor.y + (v.y - anchor.y) * s });

    ctx.save();
    const shG = ctx.createLinearGradient(anchor.x, anchor.y, anchor.x + 88 * s, anchor.y + 12 * s);
    shG.addColorStop(0, 'rgba(54, 42, 31, 0.34)');
    shG.addColorStop(1, 'rgba(54, 42, 31, 0)');
    ctx.fillStyle = shG;
    ctx.beginPath();
    ctx.ellipse(anchor.x + 28 * s, anchor.y + 3, 38 * s, 6.5 * s, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const coat = '#8C4B2C';
    const coatDark = '#6B371E';
    const cream = '#F4E8D6';

    const drawLeg = (th: string, sh: string, fill: string, seed: number) => {
      paper.tube([sp(this.skel.point(th, 0)), sp(this.skel.point(th, 1)), sp(this.skel.point(sh, 1))], 8 * s, 5 * s, fill, {
        seed,
        tear: 0.25 * s,
      });
    };

    paper.sheet({ shadow: 3, rim: { color: 'rgba(255, 248, 235, 0.45)', width: 1.2 }, anchor }, () => {
      drawLeg('thighBR', 'shinBR', coatDark, 901);
      drawLeg('thighFR', 'shinFR', coatDark, 902);
    });

    paper.sheet({ shadow: 6, rim: { color: 'rgba(255, 248, 235, 0.6)', width: 1.8 }, anchor }, () => {
      paper.tube(this.tail.pts.map(sp), 6.5 * s, 2.5 * s, coat, { seed: 903, tear: 0.25 * s });
      drawLeg('thighBL', 'shinBL', coat, 904);
      drawLeg('thighFL', 'shinFL', coat, 905);
      paper.tube([sp(this.skel.point('pelvis', 0)), sp(this.skel.point('spine', 0.95))], 17 * s, 15 * s, coat, {
        seed: 906,
        tear: 0.3 * s,
      });
      paper.tube([sp(this.skel.point('spine', 0.8)), sp(this.skel.point('neck', 1))], 14 * s, 11 * s, coat, {
        seed: 907,
        tear: 0.25 * s,
      });

      const hd = sp(this.skel.point('head', 0.55));
      paper.blob(
        [
          { x: hd.x - 10 * s, y: hd.y - 9 * s },
          { x: hd.x + 4 * s, y: hd.y - 10 * s },
          { x: hd.x + 15 * s, y: hd.y - 1 * s },
          { x: hd.x + 13 * s, y: hd.y + 6 * s },
          { x: hd.x - 9 * s, y: hd.y + 8 * s },
        ],
        coat,
        { seed: 908, tear: 0.25 * s },
      );
      paper.inside(() => {
        const ictx = paper.context;
        const ch = sp(this.skel.point('spine', 0.9));
        const colP = sp(this.skel.point('neck', 0.45));
        ictx.fillStyle = cream;
        ictx.beginPath();
        ictx.arc(ch.x, ch.y + 5 * s, 8 * s, 0, Math.PI * 2);
        ictx.fill();
        // Tailored dark charcoal collar + brass ID tag
        ictx.strokeStyle = '#2B2D31';
        ictx.lineWidth = 3.2 * s;
        ictx.beginPath();
        ictx.moveTo(colP.x - 4 * s, colP.y - 4 * s);
        ictx.lineTo(colP.x + 2 * s, colP.y + 5 * s);
        ictx.stroke();
        ictx.fillStyle = '#C89B54';
        ictx.beginPath();
        ictx.arc(colP.x + 2 * s, colP.y + 6 * s, 2.2 * s, 0, Math.PI * 2);
        ictx.fill();
        ictx.fillStyle = '#231D1A';
        ictx.beginPath();
        ictx.arc(hd.x + 14 * s, hd.y + 1 * s, 2.4 * s, 0, Math.PI * 2);
        ictx.arc(hd.x + 5 * s, hd.y - 4 * s, 2.0 * s, 0, Math.PI * 2);
        ictx.fill();
      });
      paper.tube(this.ear.pts.map(sp), 6 * s, 3.5 * s, coatDark, { seed: 909, tear: 0.2 * s });
    });
  }
}

export interface TopDownActor {
  pos: V;
  angle: number;
  stride: number;
}

/**
 * Spring-steered overhead architectural scale-model residents (`Male`, `Female`, `Kid`, `Dog`)
 * that navigate rooms, stop outside greyed balconies in Scene 4, enter balconies in Scene 5,
 * and walk together into the shared corridor in Scene 6 inside canonical plan coordinates.
 */
export class PlanFamily {
  readonly male = new Spring({ x: -130, y: 12 }, 18, 6.2);
  readonly female = new Spring({ x: 38, y: -102 }, 18, 6.2);
  readonly kid = new Spring({ x: -55, y: -42 }, 24, 6.4);
  readonly dog = new Spring({ x: -95, y: 45 }, 28, 6.2);

  maleAng = 0;
  femaleAng = Math.PI * 0.5;
  kidAng = 0.4;
  dogAng = -0.3;

  private phase = 0;

  update(
    dt: number,
    targets: { male: V; female: V; kid: V; dog: V },
  ): void {
    const stepActor = (sp: Spring, tgt: V, curAng: number): number => {
      const dx = tgt.x - sp.pos.x;
      const dy = tgt.y - sp.pos.y;
      sp.step(tgt, dt);
      if (dx * dx + dy * dy > 9) {
        const desired = Math.atan2(dy, dx);
        const diff = Math.atan2(Math.sin(desired - curAng), Math.cos(desired - curAng));
        return curAng + diff * clamp(dt * 8);
      }
      return curAng;
    };

    this.maleAng = stepActor(this.male, targets.male, this.maleAng);
    this.femaleAng = stepActor(this.female, targets.female, this.femaleAng);
    this.kidAng = stepActor(this.kid, targets.kid, this.kidAng);
    this.dogAng = stepActor(this.dog, targets.dog, this.dogAng);
    this.phase += dt * 7.5;
  }

  /** Draw top-down layered paper-cut scale figures directly inside plan coordinate space. */
  drawTopDown(paper: Paper, t: number, scaleMult = 1, alpha = 1): void {
    if (alpha <= 0.03) return;
    const ctx = paper.context;
    ctx.save();
    ctx.globalAlpha *= alpha;

    const drawTopPerson = (
      p: V,
      ang: number,
      topCol: string,
      hairCol: string,
      radius: number,
      speedMag: number,
      phaseOff: number,
    ) => {
      const sway = Math.sin(this.phase + phaseOff) * Math.min(1, speedMag / 18) * 2.8;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(scaleMult, scaleMult);
      ctx.rotate(ang);

      // Soft physical overhead model shadow
      ctx.fillStyle = 'rgba(43, 45, 49, 0.28)';
      ctx.beginPath();
      ctx.ellipse(2, 4, radius * 1.1, radius * 1.45, 0, 0, Math.PI * 2);
      ctx.fill();

      // Shoulders + gently swinging hands
      ctx.fillStyle = '#D8A384';
      ctx.beginPath();
      ctx.arc(4 + sway, -radius * 1.15, radius * 0.36, 0, Math.PI * 2);
      ctx.arc(4 - sway, radius * 1.15, radius * 0.36, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = topCol;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 0.85, radius * 1.32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 248, 236, 0.72)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Head + hair crown oriented toward gaze direction
      ctx.fillStyle = '#D8A384';
      ctx.beginPath();
      ctx.arc(radius * 0.22, 0, radius * 0.66, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = hairCol;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.64, Math.PI * 0.3, Math.PI * 1.7);
      ctx.fill();
      ctx.restore();
    };

    const drawTopDog = (p: V, ang: number) => {
      const wag = Math.sin(t * 15) * 0.45;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(scaleMult, scaleMult);
      ctx.rotate(ang);

      ctx.fillStyle = 'rgba(43, 45, 49, 0.26)';
      ctx.beginPath();
      ctx.ellipse(1.5, 3.5, 13, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Wagging tail
      ctx.strokeStyle = '#8C4B2C';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(-18, Math.sin(wag) * 7);
      ctx.stroke();

      // Body + head + dark floppy ears
      ctx.fillStyle = '#8C4B2C';
      ctx.beginPath();
      ctx.ellipse(0, 0, 11.5, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 248, 236, 0.8)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = '#8C4B2C';
      ctx.beginPath();
      ctx.arc(9.5, 0, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5E2E18';
      ctx.beginPath();
      ctx.ellipse(8.5, -4.5, 2.5, 1.8, 0.2, 0, Math.PI * 2);
      ctx.ellipse(8.5, 4.5, 2.5, 1.8, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const speed = (sp: Spring) => Math.hypot(sp.vel.x, sp.vel.y);
    drawTopPerson(this.male.pos, this.maleAng, '#1E2E3E', '#1F2024', 13, speed(this.male), 0);
    drawTopPerson(this.female.pos, this.femaleAng, '#7D2932', '#231D1B', 12, speed(this.female), 1.4);
    drawTopPerson(this.kid.pos, this.kidAng, '#235347', '#1F2024', 9.5, speed(this.kid), 2.8);
    drawTopDog(this.dog.pos, this.dogAng);

    ctx.restore();
  }
}
