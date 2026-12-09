import { type Paper, Spring, type V, add, clamp, keys, rot } from '../../src';

export interface BoatIntent {
  /** Target current speed in the gutter (px/s). */
  flow: number;
  /** Cross-wind / gust strength driving heel and sail flex. */
  gust: number;
  /** X coordinate of a snag stone if active ahead, or null. */
  snagX: number | null;
  /** Height of the stone lip that blocks the bow unless water rises above it. */
  snagTopY: number;
  /** Extra upward buoyancy boost during a water surge. */
  surgeLift: number;
}

export interface BoatContacts {
  onSnagHit?: (at: V, speed: number) => void;
  onSnagClear?: (at: V) => void;
  onRainTap?: (at: V) => void;
}

const BOW_LOCAL_X = 70;
const STERN_LOCAL_X = -65;
const KEEL_OFFSET = 18;

/**
 * A folded newsprint paper boat driven by wave buoyancy, spring heel/squash, and snag contacts.
 * Drawn in a single `paper.sheet` with `paper.inside` ruled notebook lines, fold creases,
 * and `paper.clip` progressive wet-soak darkening along the lower hull.
 */
export class PaperBoat {
  x: number;
  y: number;
  vx = 0;
  vy = 0;
  angle = 0;
  angVel = 0;
  wetness = 0.06;
  snagged = false;
  cleared = false;
  impactSpeed = 0;

  intent: BoatIntent = { flow: 0, gust: 0, snagX: null, snagTopY: Infinity, surgeLift: 0 };

  private readonly squash = new Spring({ x: 0, y: 0 }, 220, 14);
  private readonly heel = new Spring({ x: 0, y: 0 }, 160, 11);
  private readonly sailSpring = new Spring({ x: 0, y: 0 }, 180, 10);
  private tapTimer = 0;
  private snagTriggered = false;
  private clearTriggered = false;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  rest(): void {
    this.intent.flow = 0;
    this.intent.gust = 0;
    this.intent.snagX = null;
    this.intent.snagTopY = Infinity;
    this.intent.surgeLift = 0;
  }

  /** Step buoyancy, wave pitch, snag collision, and wet-soak progression. */
  update(
    dt: number,
    t: number,
    waterY: (x: number) => number,
    waterSlope: (x: number) => number,
    settling: boolean,
    contacts: BoatContacts = {},
  ): void {
    const { flow, gust, snagX, snagTopY, surgeLift } = this.intent;
    const bowX = this.x + BOW_LOCAL_X * Math.cos(this.angle);
    const sternX = this.x + STERN_LOCAL_X * Math.cos(this.angle);
    const wCenter = waterY(this.x);
    const wBow = waterY(bowX);
    const wStern = waterY(sternX);

    // Buoyancy target slightly above waterline, rising slightly during surge.
    const draft = 8 + this.wetness * 6 - surgeLift;
    const targetY = (wBow + wStern) * 0.5 + draft;
    const waveSlope = Math.atan2(wBow - wStern, bowX - sternX);
    const targetAngle = waveSlope + waterSlope(this.x) * 0.25 + gust * 0.14;

    // Vertical float spring-damper
    const floatF = (targetY - this.y) * 54 - this.vy * 8.5;
    this.vy += floatF * dt;
    this.y += this.vy * dt;

    // Rotational buoyancy + gust tilt
    const torq = (targetAngle - this.angle) * 42 - this.angVel * 7.2;
    this.angVel += torq * dt;
    this.angle += this.angVel * dt;

    // Horizontal current drag
    const targetVx = this.snagged ? 0 : flow;
    this.vx += (targetVx - this.vx) * Math.min(1, dt * 5.2);
    this.x += this.vx * dt;

    // Snag check against jutting stone
    if (snagX !== null && !this.cleared) {
      const hullBottom = this.y + KEEL_OFFSET;
      const bowAtStone = this.x + BOW_LOCAL_X;
      const blockedByLip = hullBottom > snagTopY - 4;
      if (bowAtStone >= snagX && blockedByLip) {
        this.x = snagX - BOW_LOCAL_X;
        if (!this.snagged) {
          this.impactSpeed = Math.max(40, Math.abs(this.vx));
          this.vx = -this.impactSpeed * 0.18;
          this.angVel -= 1.5;
          this.squash.vel.x += 5.5;
          this.heel.vel.x -= 2.4;
          if (!this.snagTriggered && !settling) {
            this.snagTriggered = true;
            contacts.onSnagHit?.({ x: snagX, y: wCenter }, this.impactSpeed);
          }
        }
        this.snagged = true;
      } else if (this.snagged && !blockedByLip) {
        // Surge lifted the hull clear over the lip!
        this.snagged = false;
        this.cleared = true;
        this.vx = Math.max(flow * 0.85, 160);
        this.vy -= 55;
        this.angVel += 1.2;
        this.squash.vel.x -= 4.2;
        if (!this.clearTriggered && !settling) {
          this.clearTriggered = true;
          contacts.onSnagClear?.({ x: snagX, y: wCenter });
        }
      }
    }

    // Wetness climbs during rain & especially while taking water at the snag
    const soakRate = this.snagged ? 0.14 : 0.025 + Math.abs(gust) * 0.02;
    if (!settling) this.wetness = clamp(this.wetness + soakRate * dt, 0.05, 0.86);

    // Secondary motion springs
    this.squash.step({ x: 0, y: 0 }, dt);
    this.heel.step({ x: gust * 0.22, y: 0 }, dt);
    this.sailSpring.step({ x: gust * 9 + Math.sin(t * 7.5) * (0.8 + Math.abs(gust) * 2.5), y: 0 }, dt);

    // Occasional paper raindrop tap cue while moving/snagged
    if (!settling) {
      this.tapTimer -= dt;
      if (this.tapTimer <= 0) {
        this.tapTimer = this.snagged ? 0.28 : 0.52;
        contacts.onRainTap?.({ x: this.x + this.sailSpring.pos.x, y: this.y - 34 });
      }
    }
  }

  /** Approximate roof/sail line for raindrop collisions in world coordinates. */
  sailFloor(worldX: number): number {
    const dx = worldX - this.x;
    if (dx < -70 || dx > 74) return Infinity;
    const peak = -70;
    const localY = Math.abs(dx) < 32
      ? peak + (Math.abs(dx) / 32) * 46
      : -22 + ((Math.abs(dx) - 32) / 40) * 5;
    return this.y + localY + dx * Math.sin(this.angle) * 0.8;
  }

  /** Draw the folded boat as one cohesive paper sheet with creases, ruled lines, and wet soak. */
  draw(paper: Paper, zoom: number, t: number): void {
    const k = Math.pow(Math.max(0.5, zoom), -0.55);
    const sq = clamp(this.squash.pos.x, -0.22, 0.22);
    const sx = (1 + sq * 0.35) * 1.25;
    const sy = (1 - sq * 0.35) * 1.25;
    const tilt = this.angle + this.heel.pos.x;
    const sailTipX = this.sailSpring.pos.x;
    const origin: V = { x: this.x, y: this.y };

    const map = (lx: number, ly: number): V =>
      add(origin, rot({ x: lx * sx, y: ly * sy }, tilt));

    // Hull & folded sail polygons in local space (+x bow, -x stern, +y down)
    const hull: V[] = [
      map(-56, -18),
      map(-34, 16),
      map(38, 16),
      map(60, -20),
      map(24, -12),
      map(-22, -12),
    ];
    const sail: V[] = [
      map(-24, -10),
      map(2 + sailTipX, -58 + Math.abs(sailTipX) * 0.25),
      map(26, -10),
    ];
    const farWing: V[] = [
      map(-44, -15),
      map(-6, -24 + sailTipX * 0.1),
      map(44, -16),
      map(22, -10),
      map(-20, -10),
    ];

    const soakTopY = keys(this.wetness, [[0, 17], [0.4, 4], [0.85, -8]]);
    const wetMask: V[] = [
      map(-70, soakTopY),
      map(72, soakTopY - 4),
      map(72, 26),
      map(-70, 26),
    ];

    const dryFill = '#eee6d4';
    const backWingFill = '#cfc5b0';
    const frontFacetFill = '#e2d7c2';
    const wetTint = '#6b7784';

    paper.sheet({
      shadow: 7,
      rim: { color: 'rgba(255, 224, 165, 0.85)', width: 2.8 * k },
      shade: { color: 'rgba(18, 24, 42, 0.36)', width: 7.5 * k },
      texture: 0.32,
      anchor: origin,
    }, () => {
      // Back folded rim behind sail
      paper.piece(farWing, backWingFill, { seed: 41, tear: 1.0 });
      // Central triangular sail
      paper.piece(sail, '#f6efe0', { seed: 42, tear: 1.1 });
      // Main folded hull
      paper.piece(hull, dryFill, { seed: 43, tear: 1.2 });

      paper.inside(() => {
        // Subtle lower-hull folded facet
        paper.piece([map(-34, 16), map(-2, -10), map(38, 16)], frontFacetFill, { seed: 44, tear: 0.6, edge: false, shadow: 0 });

        // Ruled notebook paper lines & red margin stripe clipped inside the folded paper
        const ctx = paper.context;
        ctx.save();
        ctx.strokeStyle = 'rgba(104, 146, 196, 0.38)';
        ctx.lineWidth = 1.15 * k;
        for (const ly of [-40, -30, -20, -10, 0, 10]) {
          const p0 = map(-62, ly), p1 = map(64, ly);
          ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(205, 86, 86, 0.48)';
        ctx.lineWidth = 1.4 * k;
        const m0 = map(-14, -60), m1 = map(-20, 20);
        ctx.beginPath(); ctx.moveTo(m0.x, m0.y); ctx.lineTo(m1.x, m1.y); ctx.stroke();
        ctx.restore();

        // Folded origami crease lines
        paper.line([map(-24, -10), map(2 + sailTipX, -58 + Math.abs(sailTipX) * 0.25)], 'rgba(95, 82, 65, 0.35)', 1.5 * k);
        paper.line([map(-56, -18), map(-34, 16), map(38, 16), map(60, -20)], 'rgba(95, 82, 65, 0.25)', 1.2 * k);
        paper.line([map(0, -54), map(0, 14)], 'rgba(110, 96, 78, 0.22)', 1.1 * k);

        // Progressive wet-soak darkening along lower hull & bow (drawn cleanly inside the silhouette)
        const alpha = clamp(0.18 + this.wetness * 0.65 + Math.sin(t * 4) * 0.02, 0, 0.78);
        paper.layer(alpha, () => {
          paper.clip(wetMask, () => {
            paper.piece(hull, wetTint, { seed: 43, tear: 1.2, edge: false, shadow: 0 });
            paper.piece(sail, wetTint, { seed: 42, tear: 1.1, edge: false, shadow: 0 });
          });
        });
      });
    });
  }
}
