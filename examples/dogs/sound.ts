import {
  type Beats,
  Mixer,
  type SoundLog,
  type Stage,
  type Stereo,
  instrument,
  layer,
  note,
  voice,
} from '../../src';

export type DogBeat = 'sniff' | 'wiggle' | 'chase' | 'boing' | 'proud';
export type DogStyle = 'storybook' | 'noir' | 'shadow' | 'vellum' | 'cosmic' | 'winter';

/**
 * Synthesizes a style-matched 10-second comedy soundtrack (foley + score)
 * for any of the 6 funny-dog worlds.
 */
export function buildDogSoundtrack(
  stage: Stage,
  sound: SoundLog,
  beats: Beats<DogBeat>,
  style: DogStyle,
  sr: number,
): Stereo {
  const dur = stage.videoLength;
  const mix = new Mixer(dur, sr)
    .bus('air', { gain: 0.48, reverb: 0.25 })
    .bus('sfx', { gain: 0.92, reverb: 0.3 })
    .bus('music', { gain: 0.58, reverb: 0.45 });

  // Style-specific ambient bed
  const bedFreq = style === 'noir' ? 2300 : style === 'vellum' ? 480 : style === 'winter' ? 1400 : style === 'cosmic' ? 320 : 950;
  const bedCrackle = style === 'noir' ? 0.88 : style === 'shadow' ? 0.72 : 0.15;
  mix.add(
    'air',
    0,
    voice.noise(
      {
        duration: dur,
        seed: 501 + style.length,
        filter: style === 'vellum' || style === 'cosmic' ? 'lowpass' : 'bandpass',
        freq: bedFreq,
        q: 0.65,
        crackle: bedCrackle,
        level: 0.14,
      },
      sr,
    ),
    { gain: 0.42 },
  );

  // Simulation-driven cues
  for (const c of sound.cues) {
    const at = stage.videoTime(c.at);
    const rate = stage.rateAt(c.at);

    if (c.name === 'step') {
      const f = style === 'winter' ? 2100 : style === 'vellum' ? 680 : 1200;
      const buf = voice.noise({ duration: 0.04, seed: c.seed, filter: 'bandpass', freq: f, q: 1.1, decay: 0.015, crackle: style === 'winter' ? 0.85 : 0.3 }, sr);
      mix.add('sfx', at, buf, { gain: 0.22 * c.gain, pan: c.pan, rate });
    } else if (c.name === 'bark') {
      const bark = layer(sr,
        { buffer: instrument.chirp(360, 690, 0.085, sr, { vibrato: 35, cutoff: 2600 }), gain: 0.8 },
        { buffer: voice.thump({ duration: 0.09, seed: c.seed, from: 260, to: 140, sweep: 0.03, decay: 0.04, click: 0.2 }, sr), gain: 0.5 },
      );
      mix.add('sfx', at, bark, { gain: 0.72 * c.gain, pan: c.pan, rate });
    } else if (c.name === 'boing') {
      const boing = layer(sr,
        { buffer: instrument.chirp(210, 820, 0.28, sr, { vibrato: 95, cutoff: 3600 }), gain: 0.75 },
        { buffer: voice.thump({ duration: 0.22, seed: c.seed, from: 170, to: 75, sweep: 0.06, decay: 0.09, click: 0.15 }, sr), gain: 0.55 },
      );
      mix.add('sfx', at, boing, { gain: 0.85 * c.gain, pan: c.pan, rate });
    } else if (c.name === 'land') {
      // Biggest comedic thud + squeak
      const thud = layer(sr,
        { buffer: voice.thump({ duration: 0.3, seed: c.seed, from: 155, to: 42, sweep: 0.04, decay: 0.13, click: 0.4, tone: 0.35 }, sr), gain: 0.95 },
        { buffer: voice.noise({ duration: 0.25, seed: c.seed + 1, filter: 'lowpass', freq: 1800, decay: 0.08, crackle: 0.55 }, sr), gain: 0.5 },
        { buffer: instrument.chirp(620, 980, 0.09, sr, { cutoff: 4200 }), gain: 0.45, delay: 0.03 },
      );
      mix.add('sfx', at, thud, { gain: 0.95 * c.gain, pan: c.pan, rate });
    }
  }

  // Style-matched playful score
  const tWiggle = beats.startOf('wiggle') ?? 1.5;
  const tChase = beats.startOf('chase') ?? 3.2;
  const tBoing = beats.startOf('boing') ?? 5.6;
  const tProud = beats.startOf('proud') ?? 7.4;

  const pickNote = (n: string, d = 0.35): Float32Array => {
    const m = note(n);
    if (style === 'noir') return instrument.bass(m - 12, sr, { decay: d * 1.4 });
    if (style === 'cosmic') return instrument.chime(m, sr, { decay: d * 1.3 });
    if (style === 'vellum') return instrument.musicBox(m, sr, { decay: d * 1.3 });
    if (style === 'shadow') return instrument.harp(m - 12, sr, { decay: d * 1.2, brightness: 0.3 });
    if (style === 'winter') return instrument.musicBox(m, sr, { decay: d * 1.1 });
    return instrument.mallet(m, sr, { decay: d });
  };

  // Trotting motif
  const walkNotes: [number, string][] = [[0.2, 'C5'], [0.65, 'E5'], [1.05, 'G5'], [tWiggle + 0.1, 'A4'], [tWiggle + 0.6, 'A#4'], [tWiggle + 1.1, 'B4']];
  for (const [at, n] of walkNotes) {
    mix.add('music', stage.videoTime(at), pickNote(n, 0.32), { gain: 0.45 });
  }

  // Fast chase pizzicato
  const chaseNotes = ['C5', 'D5', 'E5', 'G5', 'A5', 'G5', 'E5', 'D5'];
  for (let k = 0; k < 8; k++) {
    const at = tChase + k * 0.28;
    if (at < tBoing - 0.1) mix.add('music', stage.videoTime(at), pickNote(chaseNotes[k % chaseNotes.length], 0.22), { gain: 0.5 });
  }

  // Proud victory fanfare
  const endNotes: [number, string][] = [[tProud + 0.15, 'C5'], [tProud + 0.45, 'E5'], [tProud + 0.75, 'G5'], [tProud + 1.15, 'C6']];
  for (const [at, n] of endNotes) {
    if (at < dur - 0.4) mix.add('music', stage.videoTime(at), pickNote(n, 0.55), { gain: 0.55 });
  }

  return mix.render({
    reverb: { room: 0.48, damp: 0.45, width: 0.75 },
    master: -1.0,
    ceiling: -1,
    fadeIn: 0.5,
    fadeOut: 0.7,
  });
}
