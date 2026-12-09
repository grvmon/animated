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

export type HniBeat = 'hook' | 'jump' | 'stack' | 'catch' | 'tomorrow' | 'outro';

/**
 * Restrained luxury private-wealth sound design: deep cello-like pad sustains,
 * subtle bass foundation, muted harp harmonics, and crisp parchment/brass foley
 * tailored to sit under the narration without toy bells.
 */
export function buildHniSoundtrack(
  stage: Stage,
  sound: SoundLog,
  beats: { startOf(beat: HniBeat): number | undefined },
  sr: number,
): Stereo {
  const dur = stage.videoLength;
  const mix = new Mixer(dur, sr)
    .bus('air', { gain: 0.2, reverb: 0.25 })
    .bus('sfx', { gain: 0.78, reverb: 0.3 })
    .bus('music', { gain: 0.38, reverb: 0.48 });

  // Quiet studio room tone
  mix.add(
    'air',
    0,
    voice.noise({ duration: dur, seed: 801, filter: 'lowpass', freq: 420, q: 0.7, level: 0.05 }, sr),
    { gain: 0.3 },
  );

  // Tactile drafting & brass foley cues
  for (const c of sound.cues) {
    const at = stage.videoTime(c.at);
    const rate = stage.rateAt(c.at);

    if (c.name === 'slide') {
      const buf = voice.noise({ duration: 0.14, seed: c.seed, filter: 'bandpass', freq: 1850, q: 1.2, attack: 0.015, decay: 0.05, crackle: 0.55 }, sr);
      mix.add('sfx', at, buf, { gain: 0.34 * c.gain, pan: c.pan, rate });
    } else if (c.name === 'thud') {
      const buf = layer(sr,
        { buffer: voice.thump({ duration: 0.28, seed: c.seed, from: 112, to: 38, sweep: 0.05, decay: 0.14, click: 0.22, tone: 0.2 }, sr), gain: 0.9 },
        { buffer: voice.noise({ duration: 0.14, seed: c.seed + 1, filter: 'bandpass', freq: 1200, decay: 0.045, crackle: 0.45 }, sr), gain: 0.32 },
      );
      mix.add('sfx', at, buf, { gain: 0.74 * c.gain, pan: c.pan, rate });
    } else if (c.name === 'snap') {
      const buf = layer(sr,
        { buffer: voice.thump({ duration: 0.2, seed: c.seed, from: 210, to: 68, sweep: 0.03, decay: 0.09, click: 0.45 }, sr), gain: 0.75 },
        { buffer: voice.bell({ freq: 520, duration: 0.14, ratio: 2.7, index: 1.4, decay: 0.05 }, sr), gain: 0.26 },
      );
      mix.add('sfx', at, buf, { gain: 0.7 * c.gain, pan: c.pan, rate });
    } else if (c.name === 'unlock') {
      const chime = layer(sr,
        { buffer: voice.bell({ freq: 880, duration: 0.12, ratio: 2.2, index: 0.8, decay: 0.04 }, sr), gain: 0.35 },
        { buffer: instrument.harp(note('D5'), sr, { seed: 41, decay: 1.1, brightness: 0.35 }), gain: 0.75, delay: 0.05 },
        { buffer: instrument.harp(note('F#5'), sr, { seed: 42, decay: 1.2, brightness: 0.32 }), gain: 0.65, delay: 0.16 },
        { buffer: instrument.harp(note('A5'), sr, { seed: 43, decay: 1.4, brightness: 0.3 }), gain: 0.65, delay: 0.28 },
      );
      mix.add('sfx', at, chime, { gain: 0.8 * c.gain, pan: c.pan, rate });
    }
  }

  // Deep warm low-passed pad & restrained harp/bass harmonic pulses
  const tOut = beats.startOf('outro');
  mix.add('music', 0.3, instrument.pad(note('D3'), Math.min(19.5, dur - 0.5), sr, { cutoff: 580, seed: 31 }), { gain: 0.34 });
  if (dur > 20.5) mix.add('music', 19.8, instrument.pad(note('Bb2'), 9.2, sr, { cutoff: 520, seed: 32 }), { gain: 0.34 });
  if (dur > 30) mix.add('music', 29.0, instrument.pad(note('C3'), 7.0, sr, { cutoff: 600, seed: 33 }), { gain: 0.32 });
  if (tOut !== undefined && dur - tOut > 0.6) {
    mix.add('music', tOut, instrument.pad(note('D3'), dur - tOut - 0.3, sr, { cutoff: 760, seed: 34 }), { gain: 0.38 });
    mix.add('music', tOut, instrument.pad(note('A3'), dur - tOut - 0.3, sr, { cutoff: 820, seed: 35 }), { gain: 0.26 });
  }

  const bassHits: [number, string][] = [
    [0.4, 'D2'], [6.0, 'D2'], [11.2, 'G2'], [14.0, 'F2'], [16.5, 'E2'],
    [22.0, 'Bb1'], [29.1, 'C2'], [36.1, 'D2'],
  ];
  for (const [at, n] of bassHits) {
    if (at < stage.duration) {
      mix.add('music', stage.videoTime(at), instrument.bass(note(n), sr, { seed: 50, decay: 1.4 }), { gain: 0.42 });
    }
  }

  const harpNotes: [number, string][] = [
    [1.2, 'A4'], [3.2, 'F4'], [8.2, 'E4'], [12.0, 'D4'], [17.4, 'A4'],
    [24.5, 'F4'], [31.2, 'G4'], [32.8, 'A4'], [34.3, 'C5'],
  ];
  for (const [at, n] of harpNotes) {
    if (at < stage.duration) {
      mix.add('music', stage.videoTime(at), instrument.harp(note(n), sr, { seed: 61, decay: 0.85, brightness: 0.3 }), { gain: 0.34 });
    }
  }

  return mix.render({
    reverb: { room: 0.52, damp: 0.5, width: 0.78 },
    master: -4.0,
    ceiling: -2,
    fadeIn: 0.45,
    fadeOut: 0.8,
  });
}
