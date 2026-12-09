import {
  Mixer,
  type SoundLog,
  type Stage,
  type Stereo,
  instrument,
  layer,
  note,
  voice,
} from '../../src';

export type AreaBeat =
  | 'scene1'
  | 'scene2'
  | 'scene3'
  | 'scene4'
  | 'scene5'
  | 'scene6'
  | 'scene7';

/**
 * Bespoke stop-motion paper-craft SFX + restrained musical architecture:
 * - Zero muddy continuous drones masking narration; clean pockets let physical paper foley breathe
 * - Tactile, action-specific foley per story moment: pitched wood-cardboard shell clicks,
 *   heavy folio open + optical zoom air glide, miniature foam-board furniture drops, crisp stamp crosses,
 *   accordion floor unfolds, whisper-subtle dual elevator chime, and hero plinth lock-in.
 */
export function buildThreeAreasSoundtrack(
  stage: Stage,
  sound: SoundLog,
  beats: { startOf(b: AreaBeat): number | undefined },
  sr: number,
): Stereo {
  const dur = stage.videoLength;
  const mix = new Mixer(dur, sr)
    .bus('air', { gain: 0.1, reverb: 0.16 })
    .bus('sfx', { gain: 0.92, reverb: 0.24 })
    .bus('music', { gain: 0.56, reverb: 0.42 });

  // Subtle tactile paper air + warm low harmonic bed so scenes stay seamlessly cohesive without dead silence
  mix.add(
    'air',
    0,
    voice.noise({ duration: dur, seed: 701, filter: 'lowpass', freq: 440, q: 0.7, level: 0.045 }, sr),
    { gain: 0.24 },
  );

  const shellNotes = ['D5', 'F#5', 'A5'];
  const plinthNotes = ['D4', 'E4', 'F#4'];
  const furnitureNotes = ['A4', 'D5', 'E5', 'F#5'];
  let furnIdx = 0;

  for (const c of sound.cues) {
    const at = stage.videoTime(c.at);
    const rate = stage.rateAt(c.at);

    if (c.name === 'shellStep') {
      const idx = clampInt(Number(c.data?.step ?? 0), 0, 2);
      // Rising precision cardstock tray lock: crisp dry fold snap + warm woodblock harmonic
      const buf = layer(sr,
        {
          buffer: voice.noise(
            { duration: 0.09, seed: c.seed, filter: 'bandpass', freq: 1850 + idx * 320, q: 1.6, attack: 0.005, decay: 0.035, crackle: 0.78 },
            sr,
          ),
          gain: 0.45,
        },
        {
          buffer: instrument.mallet(note(shellNotes[idx]), sr, { decay: 0.22 }),
          gain: 0.52,
        },
      );
      mix.add('sfx', at, buf, { gain: 0.72 * c.gain, pan: c.pan, rate });
    } else if (c.name === 'hookWeight') {
      // Low tactile wooden thud + muted caution harmonic when #3 ("Number three costs you") pulses
      const buf = layer(sr,
        {
          buffer: voice.thump({ duration: 0.28, seed: c.seed, from: 118, to: 42, sweep: 0.045, decay: 0.14, click: 0.28, tone: 0.22 }, sr),
          gain: 0.78,
        },
        {
          buffer: voice.bell({ freq: 233, duration: 0.35, ratio: 2.0, index: 0.45, decay: 0.18 }, sr),
          gain: 0.28,
          delay: 0.02,
        },
      );
      mix.add('sfx', at, buf, { gain: 0.78 * c.gain, pan: 0, rate });
    } else if (c.name === 'pageOpen') {
      // Two-stage thick luxury brochure spread: thumb edge catch -> crisp cream folio unfold -> soft palm settle
      const buf = layer(sr,
        {
          buffer: voice.noise(
            { duration: 0.14, seed: c.seed, filter: 'bandpass', freq: 2450, q: 1.4, attack: 0.008, decay: 0.05, crackle: 0.92 },
            sr,
          ),
          gain: 0.55,
          delay: 0,
        },
        {
          buffer: voice.noise(
            { duration: 0.42, seed: c.seed + 1, filter: 'bandpass', freq: 920, q: 0.85, attack: 0.06, decay: 0.22, crackle: 0.82 },
            sr,
          ),
          gain: 0.62,
          delay: 0.12,
        },
        {
          buffer: voice.thump({ duration: 0.15, seed: c.seed + 2, from: 98, to: 44, sweep: 0.04, decay: 0.07, click: 0.15 }, sr),
          gain: 0.48,
          delay: 0.28,
        },
      );
      mix.add('sfx', at, buf, { gain: 0.86 * c.gain, pan: 0, rate });
    } else if (c.name === 'cameraDive') {
      // Smooth silky lens-dive air sweep + gentle harmonic lock ("yet you only get 1000")
      const buf = layer(sr,
        {
          buffer: voice.noise(
            {
              duration: 0.58,
              seed: c.seed,
              filter: 'bandpass',
              freq: u => 420 + u * 1150,
              q: 0.95,
              attack: 0.12,
              decay: 0.3,
              crackle: 0.28,
            },
            sr,
          ),
          gain: 0.58,
        },
        {
          buffer: instrument.harp(note('A4'), sr, { seed: c.seed + 3, decay: 0.55, brightness: 0.3 }),
          gain: 0.26,
          delay: 0.16,
        },
      );
      mix.add('sfx', at, buf, { gain: 0.52 * c.gain, pan: 0.08, rate });
    } else if (c.name === 'pageTear') {
      // Tactile deckle-edge paper peel & vellum swipe synced cleanly to `tearWipe` scene transitions
      const buf = layer(sr,
        {
          buffer: voice.noise(
            {
              duration: 0.36,
              seed: c.seed,
              filter: 'bandpass',
              freq: u => 520 + u * 2100,
              q: 1.05,
              attack: 0.025,
              decay: 0.16,
              crackle: 0.92,
            },
            sr,
          ),
          gain: 0.7,
        },
        {
          buffer: voice.thump({ duration: 0.14, seed: c.seed + 2, from: 112, to: 52, sweep: 0.03, decay: 0.07, click: 0.14 }, sr),
          gain: 0.38,
          delay: 0.18,
        },
      );
      mix.add('sfx', at, buf, { gain: 0.72 * c.gain, pan: c.pan, rate });
    } else if (c.name === 'carpetPop') {
      // Warm felt slab placement for Carpet Area flood
      const buf = layer(sr,
        {
          buffer: voice.noise(
            { duration: 0.24, seed: c.seed, filter: 'bandpass', freq: 1180, q: 1.0, attack: 0.025, decay: 0.1, crackle: 0.68 },
            sr,
          ),
          gain: 0.52,
        },
        {
          buffer: voice.thump({ duration: 0.2, seed: c.seed + 1, from: 130, to: 54, sweep: 0.03, decay: 0.09, click: 0.22 }, sr),
          gain: 0.54,
        },
      );
      mix.add('sfx', at, buf, { gain: 0.74 * c.gain, pan: 0, rate });
    } else if (c.name === 'modelPlace') {
      // Crisp micro scale-model furniture placement click + tuned woody mallet tap
      const n = furnitureNotes[furnIdx % furnitureNotes.length];
      furnIdx++;
      const buf = layer(sr,
        {
          buffer: voice.noise(
            { duration: 0.045, seed: c.seed, filter: 'bandpass', freq: 2700, q: 1.8, attack: 0.002, decay: 0.018, crackle: 0.7 },
            sr,
          ),
          gain: 0.42,
        },
        {
          buffer: instrument.mallet(note(n), sr, { decay: 0.11 }),
          gain: 0.48,
        },
      );
      mix.add('sfx', at, buf, { gain: 0.62 * c.gain, pan: c.pan, rate });
    } else if (c.name === 'wallPulse') {
      // Tactile ruler trace along internal partition walls ("Internal walls count")
      const buf = layer(sr,
        {
          buffer: voice.noise(
            { duration: 0.18, seed: c.seed, filter: 'bandpass', freq: u => 1500 + u * 600, q: 1.3, attack: 0.015, decay: 0.07, crackle: 0.85 },
            sr,
          ),
          gain: 0.5,
        },
        {
          buffer: instrument.harp(note('A4'), sr, { seed: c.seed + 1, decay: 0.55, brightness: 0.34 }),
          gain: 0.36,
        },
      );
      mix.add('sfx', at, buf, { gain: 0.68 * c.gain, pan: 0.1, rate });
    } else if (c.name === 'excludeX') {
      // Sharp rubber-wood cancellation stamp clack ("Balconies don't count")
      const buf = layer(sr,
        {
          buffer: voice.thump({ duration: 0.14, seed: c.seed, from: 225, to: 68, sweep: 0.02, decay: 0.06, click: 0.55 }, sr),
          gain: 0.82,
        },
        {
          buffer: voice.noise(
            { duration: 0.06, seed: c.seed + 2, filter: 'bandpass', freq: 2900, q: 1.7, attack: 0.002, decay: 0.024, crackle: 0.5 },
            sr,
          ),
          gain: 0.45,
        },
      );
      mix.add('sfx', at, buf, { gain: 0.82 * c.gain, pan: c.pan, rate });
    } else if (c.name === 'wallLift') {
      // Heavy architectural outer-frame magnetic latch & slide ("Built up adds outer walls")
      const buf = layer(sr,
        {
          buffer: voice.noise(
            { duration: 0.28, seed: c.seed, filter: 'bandpass', freq: u => 700 + u * 900, q: 1.1, attack: 0.03, decay: 0.12, crackle: 0.72 },
            sr,
          ),
          gain: 0.5,
        },
        {
          buffer: voice.thump({ duration: 0.22, seed: c.seed + 3, from: 138, to: 48, sweep: 0.035, decay: 0.11, click: 0.3 }, sr),
          gain: 0.72,
          delay: 0.07,
        },
      );
      mix.add('sfx', at, buf, { gain: 0.78 * c.gain, pan: 0, rate });
    } else if (c.name === 'footstep') {
      // Subtle grounded sneaker/paw foley cleanly seated beneath narration
      const buf = layer(sr,
        {
          buffer: voice.noise(
            { duration: 0.04, seed: c.seed, filter: 'bandpass', freq: 1250, q: 1.3, attack: 0.004, decay: 0.016, crackle: 0.45 },
            sr,
          ),
          gain: 0.3,
        },
        {
          buffer: voice.thump({ duration: 0.06, seed: c.seed + 1, from: 105, to: 46, sweep: 0.018, decay: 0.028, click: 0.12 }, sr),
          gain: 0.35,
        },
      );
      mix.add('sfx', at, buf, { gain: 0.22 * c.gain, pan: c.pan, rate });
    } else if (c.name === 'floorUnfold') {
      // Crisp cardstock flap slide as each wing of the whole floor unfolds
      const buf = voice.noise(
        {
          duration: 0.26,
          seed: c.seed,
          filter: 'bandpass',
          freq: u => 950 + u * 750,
          q: 0.95,
          attack: 0.03,
          decay: 0.11,
          crackle: 0.88,
        },
        sr,
      );
      mix.add('sfx', at, buf, { gain: 0.68 * c.gain, pan: c.pan, rate });
    } else if (c.name === 'liftChime') {
      // Delicate, understated architectural elevator arrival ping when lift shafts illuminate
      const buf = layer(sr,
        { buffer: voice.bell({ freq: 659.25, duration: 0.22, ratio: 2.0, index: 0.35, decay: 0.12 }, sr), gain: 0.42, delay: 0 },
        { buffer: voice.bell({ freq: 880.0, duration: 0.34, ratio: 2.0, index: 0.3, decay: 0.2 }, sr), gain: 0.48, delay: 0.14 },
      );
      mix.add('sfx', at, buf, { gain: 0.56 * c.gain, pan: 0, rate });
    } else if (c.name === 'plinthDrop') {
      const tier = clampInt(Number(c.data?.tier ?? 1), 1, 3);
      // Clean stepped folio card landing + ascending comparison harmonic
      const buf = layer(sr,
        {
          buffer: voice.thump({ duration: 0.16, seed: c.seed, from: 145, to: 56, sweep: 0.025, decay: 0.075, click: 0.28 }, sr),
          gain: 0.58,
        },
        {
          buffer: voice.noise(
            { duration: 0.1, seed: c.seed + 1, filter: 'bandpass', freq: 1800, q: 1.4, attack: 0.006, decay: 0.04, crackle: 0.68 },
            sr,
          ),
          gain: 0.38,
        },
        {
          buffer: instrument.harp(note(plinthNotes[tier - 1]), sr, { seed: c.seed + 2, decay: 0.65, brightness: 0.35 }),
          gain: 0.45,
          delay: 0.015,
        },
      );
      mix.add('sfx', at, buf, { gain: 0.74 * c.gain, pan: c.pan, rate });
    } else if (c.name === 'heroSpotlight') {
      // Silky paper slide forward + warm luxury signature chord ("Compare carpet area")
      const chord = layer(sr,
        {
          buffer: voice.noise(
            { duration: 0.36, seed: 400, filter: 'bandpass', freq: u => 600 + u * 1000, q: 1.0, attack: 0.04, decay: 0.16, crackle: 0.4 },
            sr,
          ),
          gain: 0.42,
        },
        { buffer: instrument.harp(note('D5'), sr, { seed: 401, decay: 1.35, brightness: 0.38 }), gain: 0.68, delay: 0.04 },
        { buffer: instrument.harp(note('F#5'), sr, { seed: 402, decay: 1.45, brightness: 0.36 }), gain: 0.62, delay: 0.12 },
        { buffer: instrument.harp(note('A5'), sr, { seed: 403, decay: 1.75, brightness: 0.34 }), gain: 0.68, delay: 0.2 },
      );
      mix.add('sfx', at, chord, { gain: 0.88 * c.gain, pan: 0, rate });
    }
  }

  // === MUSICAL HOOK AT START (0.00s–1.60s) & BREATH-SPACED PHRASE PUNCTUATION ===
  mix.add('music', 0.0, instrument.bass(note('D2'), sr, { seed: 101, decay: 1.75 }), { gain: 0.78 });
  mix.add('music', 0.0, instrument.harp(note('D5'), sr, { seed: 102, decay: 0.85, brightness: 0.48 }), { gain: 0.68, pan: -0.18 });
  mix.add('music', 0.14, instrument.harp(note('F#5'), sr, { seed: 103, decay: 0.85, brightness: 0.46 }), { gain: 0.64, pan: 0.0 });
  mix.add('music', 0.28, instrument.harp(note('A5'), sr, { seed: 104, decay: 1.25, brightness: 0.44 }), { gain: 0.74, pan: 0.18 });
  mix.add('music', 0.28, instrument.mallet(note('D4'), sr, { decay: 0.7 }), { gain: 0.56 });

  // Clean warm harmonic glue across ALL scenes (including subdued underscore under Scenes 2–5 so transitions stay continuous)
  const tS1 = beats.startOf('scene1') ?? 0;
  mix.add('music', tS1 + 0.18, instrument.pad(note('D3'), 3.4, sr, { cutoff: 580, seed: 201 }), { gain: 0.26 });
  mix.add('music', 3.75, instrument.pad(note('D3'), 4.35, sr, { cutoff: 440, seed: 202 }), { gain: 0.18 });
  mix.add('music', 8.22, instrument.pad(note('A2'), 3.6, sr, { cutoff: 420, seed: 207 }), { gain: 0.17 });
  mix.add('music', 11.95, instrument.pad(note('B2'), 3.6, sr, { cutoff: 430, seed: 208 }), { gain: 0.18 });
  mix.add('music', 15.65, instrument.pad(note('B2'), 4.4, sr, { cutoff: 500, seed: 203 }), { gain: 0.24 });
  mix.add('music', 20.15, instrument.pad(note('Bb2'), 4.6, sr, { cutoff: 480, seed: 204 }), { gain: 0.26 });
  mix.add('music', 24.85, instrument.pad(note('D3'), Math.max(1.5, dur - 24.9), sr, { cutoff: 760, seed: 205 }), { gain: 0.34 });
  mix.add('music', 24.85, instrument.pad(note('A3'), Math.max(1.5, dur - 24.9), sr, { cutoff: 820, seed: 206 }), { gain: 0.24 });

  const bassHits: [number, string, number][] = [
    [1.85, 'Bb1', 0.48],
    [3.72, 'D2', 0.36],
    [8.22, 'D2', 0.38],
    [11.92, 'F#2', 0.34],
    [13.72, 'A1', 0.36],
    [15.65, 'E2', 0.42],
    [20.2, 'Bb1', 0.46],
    [24.88, 'D2', 0.56],
  ];
  for (const [at, n, g] of bassHits) {
    if (at < stage.duration) {
      mix.add('music', stage.videoTime(at), instrument.bass(note(n), sr, { seed: 300, decay: 1.4 }), { gain: g });
    }
  }

  return mix.render({
    reverb: { room: 0.68, damp: 0.45, width: 0.62 },
    master: 0.94,
    ceiling: -1,
    fadeIn: 0.03,
    fadeOut: 0.45,
  });
}

function clampInt(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, Math.round(v)));
}
