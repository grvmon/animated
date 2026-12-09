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

export type BoatBeat = 'sail' | 'snag' | 'surge' | 'harbor';

/**
 * Synthesize the entire rainstorm soundtrack from simulation cues, level tracks,
 * and beat-aligned musical phrases.
 */
export function buildBoatSoundtrack(
  stage: Stage,
  sound: SoundLog,
  beats: Beats<BoatBeat>,
  sr: number,
): Stereo {
  const dur = stage.videoLength;
  const mix = new Mixer(dur, sr)
    .bus('air', { gain: 0.72, reverb: 0.22 })
    .bus('sfx', { gain: 0.95, reverb: 0.36 })
    .bus('music', { gain: 0.56, reverb: 0.5 })
    .bus('pad', { gain: 0.38, reverb: 0.6 });

  const storm = sound.track('storm');
  const flow = sound.track('flow');

  // Continuous rain texture modulated by storm intensity
  const rainBed = voice.noise({
    duration: dur,
    seed: 901,
    filter: 'bandpass',
    freq: t => 2200 + storm(stage.sceneTime(t)) * 1600,
    q: 0.65,
    crackle: 0.9,
    level: t => 0.14 + storm(stage.sceneTime(t)) * 0.22,
  }, sr);
  mix.add('air', 0, rainBed, { gain: 0.55 });

  // Continuous gutter water rush following current & surge
  const gutterBed = voice.noise({
    duration: dur,
    seed: 902,
    filter: 'lowpass',
    freq: t => 320 + flow(stage.sceneTime(t)) * 420,
    q: 0.85,
    level: t => 0.08 + flow(stage.sceneTime(t)) * 0.19,
  }, sr);
  mix.add('air', 0, gutterBed, { gain: 0.65 });

  // Simulation-driven cues
  for (const c of sound.cues) {
    const at = stage.videoTime(c.at);
    const rate = stage.rateAt(c.at);

    if (c.name === 'plip') {
      const tap = layer(sr,
        { buffer: voice.noise({ duration: 0.05, seed: c.seed, filter: 'bandpass', freq: 3400, q: 1.4, decay: 0.018, crackle: 0.6 }, sr), gain: 0.55 },
        { buffer: voice.bell({ freq: 1180 + (c.seed % 7) * 90, duration: 0.08, ratio: 2.3, index: 0.4, decay: 0.03 }, sr), gain: 0.22 },
      );
      mix.add('sfx', at, tap, { gain: 0.24 * c.gain, pan: c.pan, rate });
    } else if (c.name === 'snag') {
      const hit = layer(sr,
        { buffer: voice.thump({ duration: 0.28, seed: c.seed, from: 135, to: 42, sweep: 0.04, decay: 0.12, click: 0.35, tone: 0.3 }, sr), gain: 0.9 },
        { buffer: voice.noise({ duration: 0.42, seed: c.seed + 1, filter: 'lowpass', freq: t => 4200 * Math.exp(-t / 0.14) + 350, q: 0.8, decay: 0.16, crackle: 0.45 }, sr), gain: 0.65 },
      );
      mix.add('sfx', at, hit, { gain: 0.85 * c.gain, pan: c.pan, rate });
    } else if (c.name === 'thunder') {
      // Biggest dramatic sound peak in the film: low boom + rolling crackle tail
      const boom = layer(sr,
        { buffer: voice.thump({ duration: 1.4, seed: c.seed, from: 76, to: 28, sweep: 0.18, decay: 0.58, tone: 0.45 }, sr), gain: 1.0 },
        { buffer: voice.noise({ duration: 1.8, seed: c.seed + 2, filter: 'lowpass', freq: t => 540 * Math.exp(-t / 0.55) + 95, q: 0.65, attack: 0.05, decay: 0.72, crackle: 0.55 }, sr), gain: 0.9 },
      );
      mix.add('sfx', at, boom, { gain: 0.98 * c.gain, pan: c.pan, rate });
    } else if (c.name === 'surge') {
      const whoosh = layer(sr,
        { buffer: voice.noise({ duration: 0.75, seed: c.seed, filter: 'bandpass', freq: t => 320 + Math.min(1, t / 0.45) * 1650, q: 0.7, attack: 0.09, decay: 0.28, crackle: 0.3 }, sr), gain: 0.8 },
        { buffer: voice.thump({ duration: 0.22, seed: c.seed + 3, from: 110, to: 52, sweep: 0.05, decay: 0.09 }, sr), gain: 0.45 },
      );
      mix.add('sfx', at, whoosh, { gain: 0.78 * c.gain, pan: c.pan, rate });
    }
  }

  // Score synced to story beats (leaves breathing room during snag/thunder, resolves warmly in harbor)
  const snagStart = beats.startOf('snag');
  const surgeStart = beats.startOf('surge');
  const harborStart = beats.startOf('harbor');
  const tSnag = snagStart !== undefined && Number.isFinite(snagStart) ? stage.videoTime(snagStart) : 3.2;
  const tSurge = surgeStart !== undefined && Number.isFinite(surgeStart) ? stage.videoTime(surgeStart) : 5.6;
  const tHarbor = harborStart !== undefined && Number.isFinite(harborStart) ? stage.videoTime(harborStart) : 7.6;

  // Twilight chord pad
  mix.add('pad', 0.2, instrument.pad(note('D4'), Math.max(1.2, tSnag - 0.1), sr, { cutoff: 760, seed: 11 }), { gain: 0.34 });
  mix.add('pad', 0.2, instrument.pad(note('A3'), Math.max(1.2, tSnag - 0.1), sr, { cutoff: 620, seed: 12 }), { gain: 0.3 });
  mix.add('pad', tSurge, instrument.pad(note('G3'), dur - tSurge - 0.3, sr, { cutoff: 780, seed: 13 }), { gain: 0.3 });
  mix.add('pad', tHarbor, instrument.pad(note('D4'), dur - tHarbor - 0.2, sr, { cutoff: 960, seed: 14 }), { gain: 0.36 });
  mix.add('pad', tHarbor, instrument.pad(note('F#4'), dur - tHarbor - 0.2, sr, { cutoff: 1050, seed: 15 }), { gain: 0.26 });

  // Fragile music-box & harp notes
  const introNotes: [number, string][] = [[0.45, 'D5'], [1.05, 'F5'], [1.65, 'A5'], [2.35, 'E5']];
  for (const [at, n] of introNotes) {
    if (at < tSnag - 0.25) mix.add('music', at, instrument.musicBox(note(n), sr, { decay: 0.65 }), { gain: 0.38, pan: -0.15 });
  }

  // Surge lift motif
  mix.add('music', tSurge + 0.15, instrument.harp(note('G4'), sr, { seed: 31, decay: 0.9 }), { gain: 0.42, pan: -0.1 });
  mix.add('music', tSurge + 0.6, instrument.harp(note('A4'), sr, { seed: 32, decay: 0.9 }), { gain: 0.45, pan: 0.05 });

  // Warm lantern resolution
  const outroNotes: [number, string][] = [[tHarbor + 0.1, 'D5'], [tHarbor + 0.55, 'F#5'], [tHarbor + 1.05, 'A5'], [tHarbor + 1.6, 'D6']];
  for (const [at, n] of outroNotes) {
    if (at < dur - 0.45) mix.add('music', at, instrument.musicBox(note(n), sr, { decay: 0.85 }), { gain: 0.42, pan: 0.15 });
  }

  return mix.render({
    reverb: { room: 0.55, damp: 0.42, width: 0.8 },
    master: -2.0,
    ceiling: -1,
    fadeIn: 0.65,
    fadeOut: 0.8,
  });
}
