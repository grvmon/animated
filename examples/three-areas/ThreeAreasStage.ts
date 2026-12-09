import {
  Beats,
  Camera,
  Edit,
  Spring,
  Stage,
  type Stereo,
  clamp,
  grain,
  overshoot,
  smoothstep,
  tearWipe,
  vignette,
} from '../../src';
import {
  drawCanonicalFloorPlan,
  drawEditorialApartment,
  drawNestedBuildingShells,
} from './architecture';
import { AREAS_PALETTE, V_H, V_W, drawPaperBackdrop, drawSafeAreaBrandMark } from './backdrop';
import { drawBrochureAndHands } from './brochure';
import { drawMinimalEditorialCaptions } from './captions';
import { PlanFamily, StreetDog, StreetPerson } from './cast';
import { type AreaBeat, buildThreeAreasSoundtrack } from './sound';

type AreaShot =
  | 's1Wide'
  | 's2Brochure'
  | 's3Carpet'
  | 's4Exclude'
  | 's5BuiltUp'
  | 's6WholeFloor'
  | 's7Compare';

/**
 * 29.0s vertical 9:16 editorial paper-cut explainer (`ThreeAreasStage`):
 * Continuous Bengaluru family cast (`Male`, `Female`, `Kid`, `Dog`) powered by
 * `Skeleton + Gait + Strand` (Scene 1 boulevard) and spring-steered scale models (Scenes 2–7),
 * grounded Bengaluru street & warm studio desk backgrounds, two excluded balconies + outer walls,
 * and Obsidian Black (`#2B2D31`) Josefin Sans 400 `acre&key` mark inside safe area.
 */
export class ThreeAreasStage extends Stage {
  private readonly cam = new Camera(540, { width: V_W, height: V_H, stiffness: 4.8, damping: 5.2, handheld: 0.65 });
  private readonly beats: Beats<AreaBeat>;
  private readonly edit: Edit<AreaShot>;

  // Exterior Scene 1 sidewalk family (`Skeleton + Gait + Strand`)
  private readonly streetMale: StreetPerson;
  private readonly streetFemale: StreetPerson;
  private readonly streetKid: StreetPerson;
  private readonly streetDog: StreetDog;

  // Overhead scale-model family inhabiting Scenes 2–7 canonical plans
  private readonly family = new PlanFamily();

  // Animated stage drives
  private shell1 = 0;
  private shell2 = 0;
  private shell3 = 0;
  private shell3Pulse = 0;
  private unitFocusDim = 0;

  private brochureOpen = 0;
  private brochureShrink = 0;

  private carpetU = 0;
  private carpetSweep = 1;
  private furnitureU = 0;
  private internalWallPulse = 0;

  private excludeGrey = 0;
  private excludeCross = 0;

  private builtUpU = 0;
  private superBuiltUpU = 0;

  private s7Reveal1 = 0;
  private s7Reveal2 = 0;
  private s7Reveal3 = 0;
  private s7DeadGlow = 0;
  private s7HeroFocus = 0;

  private readonly openSpring = new Spring({ x: 0, y: 0 }, 24, 6.2);
  private readonly wallLiftSpring = new Spring({ x: 0, y: 0 }, 28, 6.5);
  private readonly heroSpotlightSpring = new Spring({ x: 0, y: 0 }, 22, 6.0);

  private fired = new Set<string>();

  constructor(canvas: HTMLCanvasElement) {
    super(canvas, { width: V_W, height: V_H, duration: 29.0, preroll: 0.4 });
    this.paper.light = { x: -0.68, y: 0.72 };
    this.paper.shadowColor = 'rgba(43, 45, 49, 0.24)';
    this.paper.edgeColor = 'rgba(255, 248, 236, 0.35)';

    const sidewalkY = (x: number) => 1204 + Math.sin(x * 0.001) * 2;
    this.streetFemale = new StreetPerson(this.world, 118, sidewalkY, 'female', 1.5);
    this.streetMale = new StreetPerson(this.world, 196, sidewalkY, 'male', 1.62);
    this.streetKid = new StreetPerson(this.world, 274, sidewalkY, 'kid', 1.14);
    this.streetDog = new StreetDog(this.world, 352, sidewalkY, 1.48);

    const once = (key: string, fn: () => void) => {
      if (!this.settling && !this.fired.has(key)) {
        this.fired.add(key);
        fn();
      }
    };

    this.beats = new Beats<AreaBeat>('scene1', {
      scene1: {
        during: ({ since }) => {
          this.unitFocusDim = smoothstep(0.2, 1.0, since);
          this.shell1 = overshoot(clamp((since - 0.35) / 0.42), 1.35);
          this.shell2 = overshoot(clamp((since - 0.95) / 0.42), 1.35);
          this.shell3 = overshoot(clamp((since - 1.55) / 0.44), 1.35);
          if (since > 0.35) once('s1_sh1', () => this.cue('shellStep', { gain: 0.72, pan: -0.15, data: { step: 0 } }));
          if (since > 0.95) once('s1_sh2', () => this.cue('shellStep', { gain: 0.8, pan: 0.0, data: { step: 1 } }));
          if (since > 1.55) once('s1_sh3', () => this.cue('shellStep', { gain: 0.88, pan: 0.15, data: { step: 2 } }));
          if (since > 1.85) once('s1_wt', () => this.cue('hookWeight', { gain: 0.9, pan: 0 }));
          this.shell3Pulse = smoothstep(1.85, 2.35, since) * (1 - smoothstep(3.15, 3.65, since));
        },
        next: ({ since }) => (since >= 3.7 ? 'scene2' : false),
      },
      scene2: {
        enter: () => {
          once('s2_tear', () => this.cue('pageTear', { gain: 0.78, pan: -0.15 }));
          once('s2_page', () => this.cue('pageOpen', { gain: 0.9, pan: 0 }));
        },
        during: ({ since }) => {
          this.brochureOpen = this.openSpring.pos.x;
          if (since > 2.2) once('s2_dive', () => this.cue('cameraDive', { gain: 0.75, pan: 0.1 }));
          this.brochureShrink = smoothstep(2.1, 3.6, since);
        },
        next: ({ since }) => (since >= 4.5 ? 'scene3' : false),
      },
      scene3: {
        enter: () => once('s3_pop', () => this.cue('carpetPop', { gain: 0.85, pan: 0 })),
        during: ({ since }) => {
          this.furnitureU = 1;
          this.carpetU = 1;
          this.carpetSweep = smoothstep(0.15, 1.55, since);
          if (since > 0.5) once('s3_m1', () => this.cue('modelPlace', { gain: 0.7, pan: -0.25 }));
          if (since > 0.8) once('s3_m2', () => this.cue('modelPlace', { gain: 0.68, pan: 0.12 }));
          if (since > 1.1) once('s3_m3', () => this.cue('modelPlace', { gain: 0.72, pan: 0.28 }));
          this.internalWallPulse = smoothstep(1.7, 2.2, since);
          if (since > 1.85) once('s3_wall', () => this.cue('wallPulse', { gain: 0.78, pan: 0.08 }));
        },
        next: ({ since }) => (since >= 3.7 ? 'scene4' : false),
      },
      scene4: {
        enter: () => once('s4_ex', () => this.cue('excludeX', { gain: 0.92, pan: -0.28 })),
        during: ({ since }) => {
          this.carpetU = 1;
          this.carpetSweep = 1;
          this.furnitureU = 1;
          this.internalWallPulse = 1;
          this.excludeGrey = smoothstep(0.08, 0.55, since);
          this.excludeCross = overshoot(clamp((since - 0.25) / 0.45), 1.35);
          if (since > 0.65) once('s4_ex2', () => this.cue('excludeX', { gain: 0.84, pan: 0.28 }));
        },
        next: ({ since }) => (since >= 1.8 ? 'scene5' : false),
      },
      scene5: {
        enter: () => once('s5_lift', () => this.cue('wallLift', { gain: 0.9, pan: 0 })),
        during: ({ since }) => {
          this.carpetU = 1;
          this.carpetSweep = 1;
          this.furnitureU = 1;
          this.excludeCross = 1 - smoothstep(0.0, 0.35, since);
          this.excludeGrey = 1 - smoothstep(0.0, 0.45, since);
          this.builtUpU = clamp(this.wallLiftSpring.pos.x, 0, 1.15);
        },
        next: ({ since }) => (since >= 1.9 ? 'scene6' : false),
      },
      scene6: {
        enter: () => once('s6_u1', () => this.cue('floorUnfold', { gain: 0.85, pan: -0.25 })),
        during: ({ since }) => {
          this.carpetU = 1;
          this.carpetSweep = 1;
          this.furnitureU = 1;
          this.builtUpU = 1;
          this.superBuiltUpU = smoothstep(0.25, 2.25, since);
          if (since > 0.45) once('s6_u2', () => this.cue('floorUnfold', { gain: 0.78, pan: 0.25 }));
          if (since > 0.9) once('s6_u3', () => this.cue('floorUnfold', { gain: 0.74, pan: 0 }));
          if (since > 1.55) once('s6_lift', () => this.cue('liftChime', { gain: 0.82, pan: 0 }));
        },
        next: ({ since }) => (since >= 4.55 ? 'scene7' : false),
      },
      scene7: {
        enter: () => once('s7_tear', () => this.cue('pageTear', { gain: 0.82, pan: 0.12 })),
        during: ({ since }) => {
          this.s7Reveal1 = overshoot(clamp((since - 0.25) / 0.55), 1.25);
          this.s7Reveal2 = overshoot(clamp((since - 1.1) / 0.55), 1.25);
          this.s7Reveal3 = overshoot(clamp((since - 2.0) / 0.55), 1.25);
          if (since > 0.3) once('s7_c1', () => this.cue('plinthDrop', { gain: 0.74, pan: -0.35, data: { tier: 1 } }));
          if (since > 1.15) once('s7_c2', () => this.cue('plinthDrop', { gain: 0.78, pan: 0, data: { tier: 2 } }));
          if (since > 2.05) once('s7_c3', () => this.cue('plinthDrop', { gain: 0.84, pan: 0.35, data: { tier: 3 } }));
          this.s7DeadGlow = smoothstep(1.85, 2.5, since) * (1 - smoothstep(4.3, 4.9, since));
          this.s7HeroFocus = clamp(this.heroSpotlightSpring.pos.x, 0, 1.08);
          if (since > 4.65) once('s7_hero', () => this.cue('heroSpotlight', { gain: 0.95, pan: 0 }));
        },
        after: 9.0,
      },
    });

    this.edit = new Edit<AreaShot>('s1Wide', {
      s1Wide: {
        frame: ({ since }) => {
          const u = clamp(since / 3.7);
          const zoom = 1.0 + u * 0.08;
          return {
            x: 540 + u * 12,
            y: 758 + 202 / zoom,
            zoom,
            handheld: 0.65,
          };
        },
        next: () => (this.beats.current === 'scene2' ? 's2Brochure' : false),
      },
      s2Brochure: {
        frame: ({ since }) => {
          const u = smoothstep(1.25, 3.95, since);
          const zoom = 1.0 + u * 2.02;
          return {
            x: 540 + u * 165,
            y: 960 * (1 - u) + (752 + 200 / zoom) * u,
            zoom,
            handheld: 0.38 * (1 - u * 0.35),
          };
        },
        next: () => (this.beats.current === 'scene3' ? 's3Carpet' : false),
      },
      s3Carpet: {
        frame: ({ since }) => {
          const zoom = 1.1 - smoothstep(0, 1.0, since) * 0.05;
          return {
            x: 540,
            y: 760 + 200 / zoom,
            zoom,
            handheld: 0.4,
          };
        },
        next: () => (this.beats.current === 'scene4' ? 's4Exclude' : false),
      },
      s4Exclude: {
        frame: ({ since }) => {
          const push = Math.sin(clamp(since / 1.8) * Math.PI);
          const zoom = 1.05 + push * 0.08;
          return {
            x: 540,
            y: 760 + 200 / zoom + push * 40,
            zoom,
            handheld: 0.45,
          };
        },
        cut: false,
        next: () => (this.beats.current === 'scene5' ? 's5BuiltUp' : false),
      },
      s5BuiltUp: {
        frame: ({ since }) => {
          const zoom = 1.05 - smoothstep(0, 0.9, since) * 0.03;
          return {
            x: 540,
            y: 760 + 200 / zoom,
            zoom,
            handheld: 0.4,
          };
        },
        cut: false,
        next: () => (this.beats.current === 'scene6' ? 's6WholeFloor' : false),
      },
      s6WholeFloor: {
        frame: ({ since }) => {
          const pull = smoothstep(0.1, 2.3, since);
          return {
            x: 540,
            y: 956 - pull * 66,
            zoom: 1.02 - pull * 0.47,
            handheld: 0.45,
          };
        },
        cut: false,
        next: () => (this.beats.current === 'scene7' ? 's7Compare' : false),
      },
      s7Compare: {
        frame: ({ since }) => {
          const zoom = 1.0 + clamp(since / 8.85) * 0.03;
          return {
            x: 540,
            y: 758 + 202 / zoom,
            zoom,
            handheld: 0.35,
          };
        },
      },
    });
  }

  protected start(): void {
    this.cam.cut({ x: 540, y: 960, zoom: 1.0, handheld: 0.65 });
  }

  protected update(t: number, dt: number): void {
    const b = this.beats.current;
    const since = this.beats.since(t);

    if (!this.settling) {
      this.beats.update(t, dt);
      this.openSpring.step({ x: b === 'scene2' || b === 'scene3' ? 1 : 0, y: 0 }, dt);
      this.wallLiftSpring.step({ x: b === 'scene5' || b === 'scene6' || b === 'scene7' ? 1 : 0, y: 0 }, dt);
      this.heroSpotlightSpring.step({ x: b === 'scene7' && since >= 4.55 ? 1 : 0, y: 0 }, dt);
      this.edit.update(t, dt);
    }

    // Scene 1 sidewalk family animation (`Skeleton + Gait + Strand`)
    if (b === 'scene1' || this.settling) {
      const walkSpeed = this.settling ? 32 : since < 2.2 ? 42 : 14;
      const lookApt = { x: 585, y: 745 };
      const s1 = this.streetMale.update(dt, t, walkSpeed, lookApt);
      this.streetFemale.update(dt, t, walkSpeed * 0.96, lookApt);
      this.streetKid.update(dt, t, walkSpeed * 1.05, lookApt);
      const sDog = this.streetDog.update(dt, t, walkSpeed * 1.12);
      // Let opening musical harp/bass hook (0..0.85s) breathe clearly before subtle foley steps
      if (!this.settling && t > 0.85 && (s1 || sDog)) {
        this.cue('footstep', { gain: sDog ? 0.5 : 0.68, pan: -0.15 });
      }
    }

    // Overhead scale-model family navigation across Scenes 2–7 inside canonical coordinates
    let targets = {
      male: { x: -135 + Math.sin(t * 1.2) * 28, y: 18 },
      female: { x: 42 + Math.cos(t * 1.1) * 26, y: -102 },
      kid: { x: -45 + Math.sin(t * 1.9) * 42, y: -25 + Math.cos(t * 1.6) * 24 },
      dog: { x: -110 + Math.cos(t * 2.5) * 44, y: 55 + Math.sin(t * 2.5) * 24 },
    };

    if (b === 'scene3') {
      targets = {
        male: { x: -20 + Math.min(since, 2.5) * 32, y: -10 + Math.sin(since * 2.2) * 18 },
        female: { x: 42 - Math.min(since, 2.2) * 58, y: -112 },
        kid: { x: 138 + Math.sin(since * 2.6) * 26, y: -62 + Math.cos(since * 2.6) * 30 },
        dog: { x: -112 + Math.cos(since * 3.1) * 42, y: 22 + Math.sin(since * 3.1) * 28 },
      };
    } else if (b === 'scene4') {
      // Stop right INSIDE the south sliding thresholds peering onto both excluded grey South balconies!
      targets = {
        male: { x: -135, y: 78 },
        female: { x: 112, y: 84 },
        kid: { x: -115, y: 86 },
        dog: { x: -82, y: 88 },
      };
    } else if (b === 'scene5') {
      // Both South balconies & outer walls turn Slate-Blue: Female, Kid & Dog step cleanly OUT onto both balconies!
      targets = {
        male: { x: 88, y: 82 },
        female: { x: 136, y: 146 },
        kid: { x: -145, y: 144 },
        dog: { x: -75, y: 145 },
      };
    } else if (b === 'scene6') {
      // Walk together NORTH out of main entrance doorway (`10..54, -190`) into Olive-Green shared corridor & lift lobby
      const prog = smoothstep(0.1, 3.2, since);
      targets = {
        male: { x: 24 + Math.sin(t * 2) * 6, y: -180 - prog * 110 },
        female: { x: 48 - prog * 18, y: -165 - prog * 115 },
        kid: { x: 34 + Math.cos(t * 2.5) * 8, y: -175 - prog * 155 },
        dog: { x: 12 + Math.sin(t * 3.2) * 14, y: -185 - prog * 140 },
      };
    } else if (b === 'scene7') {
      targets = {
        male: { x: -118 + Math.sin(t * 1.4) * 28, y: 16 },
        female: { x: 38 + Math.cos(t * 1.3) * 22, y: -102 },
        kid: { x: 102 + Math.sin(t * 1.9) * 22, y: 112 },
        dog: { x: -118 + Math.cos(t * 2.4) * 32, y: 52 + Math.sin(t * 2.4) * 16 },
      };
    }
    this.family.update(dt, targets);
  }

  protected lateUpdate(t: number, dt: number): void {
    this.edit.apply(this.cam, t, dt);
  }

  probe(): Record<string, unknown> {
    return {
      ...super.probe(),
      beat: this.beats.current,
      shot: this.edit.current,
      dadStreetX: Math.round(this.streetMale.posX),
      dogStreetX: Math.round(this.streetDog.posX),
      carpet: Number(this.carpetU.toFixed(2)),
      builtUp: Number(this.builtUpU.toFixed(2)),
      superBuiltUp: Number(this.superBuiltUpU.toFixed(2)),
      s7HeroFocus: Number(this.s7HeroFocus.toFixed(2)),
    };
  }

  private drawScene1Frame(t: number): void {
    const { paper, cam } = this;
    drawPaperBackdrop(paper, cam, t, {
      showExteriorSky: true,
      showBengaluruSkyline: true,
      showStreet: true,
    });
    paper.edgeColor = 'rgba(255, 248, 236, 0.38)';
    cam.layer(paper, 1, () => {
      const buildingBase = { x: 645, y: 1138 };
      const bOpts = { frontW: 344, sideW: 144, height: 750 };
      drawEditorialApartment(paper, buildingBase, {
        ...bOpts,
        focusUnit: true,
        focusDim: this.unitFocusDim,
        seed: 301,
      });
      drawNestedBuildingShells(paper, buildingBase, {
        ...bOpts,
        innerU: this.shell1,
        midU: this.shell2,
        outerU: this.shell3,
        outerPulse: this.shell3Pulse,
      });

      // Walking Bengaluru family (`Female`, `Male`, `Kid`, `Dog`) along sidewalk in front of plinth
      this.streetFemale.draw(paper, t, 810);
      this.streetMale.draw(paper, t, 840);
      this.streetKid.draw(paper, t, 870);
      this.streetDog.draw(paper);
    });
  }

  private drawScene2Frame(t: number): void {
    const { paper, cam } = this;
    drawPaperBackdrop(paper, cam, t, { tabletop: true });
    paper.edgeColor = 'rgba(255, 248, 236, 0.32)';
    cam.layer(paper, 1, () => {
      drawBrochureAndHands(paper, { x: 540, y: 740 }, {
        openU: this.brochureOpen,
        shrinkReveal: this.brochureShrink,
        t,
        renderActors: () => this.family.drawTopDown(paper, t, 1.05, clamp(this.brochureOpen * 1.2)),
        seed: 610,
      });
    });
  }

  private drawScene3To6Frame(t: number): void {
    const { paper, cam } = this;
    drawPaperBackdrop(paper, cam, t, { tabletop: true });
    paper.edgeColor = 'rgba(255, 248, 236, 0.3)';
    cam.layer(paper, 1, () => {
      // Preserve Scene 2's zoomed #FAF5EC brochure right page across Scenes 3–5, receding smoothly in Scene 6
      const brochureSheetFade = 1 - smoothstep(0.05, 0.55, this.superBuiltUpU);
      if (brochureSheetFade > 0.02) {
        const sCtx = paper.context;
        sCtx.save();
        sCtx.globalAlpha = brochureSheetFade;
        sCtx.shadowColor = 'rgba(43, 45, 49, 0.14)';
        sCtx.shadowBlur = 18;
        sCtx.shadowOffsetY = 8;
        sCtx.fillStyle = '#FAF5EC';
        sCtx.fillRect(118, 368, 844, 784);
        sCtx.shadowColor = 'transparent';
        // Subtle left brochure spine-gutter shade continuing seamlessly from Scene 2
        const gGrad = sCtx.createLinearGradient(118, 0, 194, 0);
        gGrad.addColorStop(0, 'rgba(65, 52, 40, 0.14)');
        gGrad.addColorStop(1, 'rgba(65, 52, 40, 0)');
        sCtx.fillStyle = gGrad;
        sCtx.fillRect(118, 368, 76, 784);
        sCtx.restore();
      }

      drawCanonicalFloorPlan(
        paper,
        { x: 540, y: 760 },
        1.44,
        {
          furniture: this.furnitureU,
          carpet: this.carpetU,
          carpetSweep: this.carpetSweep,
          internalWallPulse: this.internalWallPulse,
          excludeGrey: this.excludeGrey,
          excludeCross: this.excludeCross,
          builtUp: this.builtUpU,
          superBuiltUp: this.superBuiltUpU,
          renderActors: () => {
            this.family.drawTopDown(paper, t, 1.0, 1.0);
            // In Scene 6 whole-floor view, add 2 subtle muted neighbor figures exiting left/right corridor doors
            if (this.superBuiltUpU > 0.35) {
              const ctxN = paper.context;
              ctxN.save();
              ctxN.globalAlpha = clamp((this.superBuiltUpU - 0.35) * 1.6) * 0.72;
              const drawNeighbor = (nx: number, ny: number, col: string) => {
                ctxN.fillStyle = 'rgba(43, 45, 49, 0.22)';
                ctxN.beginPath();
                ctxN.ellipse(nx + 2, ny + 3, 12, 15, 0, 0, Math.PI * 2);
                ctxN.fill();
                ctxN.fillStyle = col;
                ctxN.beginPath();
                ctxN.ellipse(nx, ny, 10, 14, 0, 0, Math.PI * 2);
                ctxN.fill();
                ctxN.fillStyle = '#D8A384';
                ctxN.beginPath();
                ctxN.arc(nx, ny, 7, 0, Math.PI * 2);
                ctxN.fill();
              };
              drawNeighbor(-345 + Math.sin(t * 1.6) * 18, -242, '#8D8275');
              drawNeighbor(345 - Math.cos(t * 1.5) * 18, -264, '#7E8770');
              ctxN.restore();
            }
          },
          miniature: false,
          seed: 420,
        },
      );
    });
  }

  private drawScene7Frame(t: number): void {
    const { paper, cam } = this;
    drawPaperBackdrop(paper, cam, t, { tabletop: true });
    paper.edgeColor = 'rgba(255, 248, 236, 0.28)';
    cam.layer(paper, 1, () => {
      const f = clamp(this.s7HeroFocus);
      const ctx = paper.context;

      const rowDefs: {
        y: number;
        reveal: number;
        scale: number;
        built: number;
        sup: number;
        isHero: boolean;
        title: string;
        sub: string;
        accent: string;
      }[] = [
        {
          y: 452,
          reveal: clamp(this.s7Reveal1),
          scale: 0.54 * (1 + f * 0.06),
          built: 0,
          sup: 0,
          isHero: true,
          title: 'CARPET AREA',
          sub: 'USABLE FLOOR + INTERNAL WALLS',
          accent: AREAS_PALETTE.terracottaDeep,
        },
        {
          y: 752,
          reveal: clamp(this.s7Reveal2),
          scale: 0.49 * (1 - f * 0.04),
          built: 1,
          sup: 0,
          isHero: false,
          title: 'BUILT-UP AREA',
          sub: '+ EXTERNAL WALLS & BALCONIES',
          accent: AREAS_PALETTE.slateBlue,
        },
        {
          y: 1054,
          reveal: clamp(this.s7Reveal3),
          scale: 0.43 * (1 - f * 0.04),
          built: 1,
          sup: 1,
          isHero: false,
          title: 'SUPER BUILT-UP AREA',
          sub: '+ SHARE OF COMMON AREAS',
          accent: AREAS_PALETTE.oliveGreen,
        },
      ];

      for (const row of rowDefs) {
        if (row.reveal <= 0.04) continue;
        const alpha = row.isHero ? row.reveal : row.reveal * (1 - f * 0.46);
        const planX = 248;
        const planY = row.sup ? row.y + 30 : row.y;

        paper.layer(alpha, () => {
          // Subtle raised studio folio strip backing each comparison row symmetrically inside [269..1248]
          ctx.save();
          ctx.fillStyle = row.isHero ? '#FFFDF8' : '#FBF7EF';
          ctx.shadowColor = row.isHero ? 'rgba(158, 63, 35, 0.16)' : 'rgba(43, 45, 49, 0.09)';
          ctx.shadowBlur = row.isHero ? 18 : 10;
          ctx.shadowOffsetY = row.isHero ? 6 : 3;
          ctx.beginPath();
          ctx.roundRect(82, row.y - (row.sup ? 128 : 124), 916, row.sup ? 256 : 248, 12);
          ctx.fill();
          ctx.restore();

          if (row.isHero && f > 0.05) {
            ctx.save();
            const rad = ctx.createRadialGradient(planX, planY, 16, planX, planY, 130);
            rad.addColorStop(0, `rgba(217, 173, 120, ${0.42 * f})`);
            rad.addColorStop(1, 'rgba(217, 173, 120, 0)');
            ctx.fillStyle = rad;
            ctx.beginPath();
            ctx.arc(planX, planY, 130, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          drawCanonicalFloorPlan(
            paper,
            { x: planX, y: planY },
            row.scale * (0.9 + 0.1 * row.reveal),
            {
              furniture: 1,
              carpet: 1,
              carpetSweep: 1,
              internalWallPulse: row.isHero ? 0.8 + f * 0.2 : 0.65,
              builtUp: row.built,
              superBuiltUp: row.sup,
              deadSpaceGlow: row.isHero ? 0 : this.s7DeadGlow,
              heroLift: row.isHero ? 0.35 + f * 0.65 : 0,
              renderActors: () => this.family.drawTopDown(paper, t, 1.15, row.isHero ? 1 : 0.72),
              miniature: !row.isHero && row.sup > 0,
              seed: row.isHero ? 710 : row.sup ? 730 : 720,
            },
          );

          const tx = 446;
          ctx.save();
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = row.accent;
          ctx.font = row.isHero
            ? '700 37px "Cormorant Garamond", Georgia, serif'
            : '700 31px "Cormorant Garamond", Georgia, serif';
          ctx.fillText(row.title, tx, row.y - 24);

          ctx.fillStyle = '#554C42';
          ctx.font = '600 18px Manrope, sans-serif';
          ctx.fillText(row.sub, tx, row.y + 8);

          const barW = 240;
          const by = row.y + 34;
          const wipe = smoothstep(0.1, 0.95, row.reveal);
          ctx.fillStyle = '#E6DAC8';
          ctx.fillRect(tx, by, barW, 8);
          ctx.fillStyle = AREAS_PALETTE.terracotta;
          ctx.fillRect(tx, by, barW * 0.62 * clamp(wipe * 1.45), 8);
          if (row.built > 0 && wipe > 0.4) {
            const bwU = smoothstep(0.4, 0.8, wipe);
            ctx.fillStyle = this.s7DeadGlow > 0.15 && !row.isHero ? '#D66C44' : AREAS_PALETTE.slateBlue;
            ctx.fillRect(tx + barW * 0.62 + 2, by, barW * 0.15 * bwU, 8);
          }
          if (row.sup > 0 && wipe > 0.65) {
            const swU = smoothstep(0.65, 1.0, wipe);
            ctx.fillStyle = this.s7DeadGlow > 0.15 ? '#D66C44' : AREAS_PALETTE.oliveGreen;
            ctx.fillRect(tx + barW * 0.77 + 4, by, barW * 0.21 * swU, 8);
          }
          ctx.restore();
        });
      }
    });
  }

  protected draw(t: number, frame: number): void {
    const { ctx } = this;
    const b = this.beats.current;

    if (b === 'scene1') {
      this.drawScene1Frame(t);
    } else if (b === 'scene2') {
      const s2Since = t - 3.7;
      if (s2Since < 0.35) {
        this.drawScene1Frame(t);
        tearWipe(ctx, clamp(s2Since / 0.35), () => this.drawScene2Frame(t), { seed: 91, angle: -0.18 });
      } else {
        this.drawScene2Frame(t);
      }
    } else if (b === 'scene3' || b === 'scene4' || b === 'scene5' || b === 'scene6') {
      const s3Since = t - 8.2;
      if (b === 'scene3' && s3Since >= 0 && s3Since < 0.34) {
        this.drawScene2Frame(t);
        const fade = smoothstep(0, 0.34, s3Since);
        ctx.save();
        ctx.globalAlpha = fade;
        this.drawScene3To6Frame(t);
        ctx.restore();
      } else {
        this.drawScene3To6Frame(t);
      }
    } else {
      const s7Since = t - 20.15;
      if (s7Since < 0.42) {
        this.drawScene3To6Frame(t);
        tearWipe(ctx, clamp(s7Since / 0.42), () => this.drawScene7Frame(t), { seed: 97, angle: 0.14 });
      } else {
        this.drawScene7Frame(t);
      }
    }

    vignette(ctx, [43, 45, 49], 0.075, 0.58);
    grain(ctx, frame, 0.08);
    drawMinimalEditorialCaptions(ctx, t);
    drawSafeAreaBrandMark(ctx);
  }

  soundtrack(sampleRate: number): Stereo {
    return buildThreeAreasSoundtrack(this, this.sound, this.beats, sampleRate);
  }
}
