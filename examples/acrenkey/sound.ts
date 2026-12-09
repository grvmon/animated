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

export type AkBeat = 'hook' | 'jump' | 'stack' | 'catch' | 'tomorrow' | 'outro';
export type AkStyle = 'storybook' | 'noir' | 'shadow' | 'vellum' | 'cosmic' | 'winter';

/**
 * Synthesizes subtle foley (cost block drops, lock snap, key chime) and a gentle
 * musical underscore designed to sit cleanly beneath the user's voiceover MP3.
 */
export function buildAcrenkeySoundtrack(
  stage: Stage,
  sound: SoundLog,
  beats: Beats<AkBeat>,
  style: AkStyle,
  sr: number,
): Stereo {
  const dur = stage.videoLength;
  const mix = new Mixer(dur, sr)
    .bus('air', { gain: 0.25, reverb: 0.2 })
    .bus('sfx', { gain: 0.65, reverb: 0.28 })
    .bus('music', { gain: 0.34, reverb: 0.45 });

  // Gentle ambient texture
  const bedFreq = style === 'noir' ? 2100 : style === 'vellum' ? 460 : style === 'winter' ? 1400 : 880;
  mix.add(
    'air',
    0,
    voice.noise(
      {
        duration: dur,
        seed: 701 + style.length,
        filter: style === 'vellum' || style === 'cosmic' ? 'lowpass' : 'bandpass',
        freq: bedFreq,
        q: 0.7,
        crackle: style === 'noir' ? 0.85 : style === 'shadow' ? 0.65 : 0.15,
        level: 0.09,
      },
      sr,
    ),
    { gain: 0.35 },
  );

  // Action cues synchronized to voiceover timestamps
  for (const c of sound.cues) {
    const at = stage.videoTime(c.at);
    const rate = stage.rateAt(c.at);
    if (c.name === 'step') {
      const buf = voice.noise({ duration: 0.035, seed: c.seed, filter: 'bandpass', freq: 1100, q: 1.0, decay: 0.015, crackle: 0.35 }, sr);
      mix.add('sfx', at, buf, { gain: 0.16 * c.gain, pan: c.pan, rate });
    } else if (c.name === 'thud') {
      const buf = layer(sr,
        { buffer: voice.thump({ duration: 0.26, seed: c.seed, from: 145, to: 44, sweep: 0.04, decay: 0.12, click: 0.35, tone: 0.25 }, sr), gain: 0.85 },
        { buffer: voice.noise({ duration: 0.14, seed: c.seed + 1, filter: 'bandpass', freq: 900, decay: 0.05, crackle: 0.4 }, sr), gain: 0.35 },
      );
      mix.add('sfx', at, buf, { gain: 0.72 * c.gain, pan: c.pan, rate });
    } else if (c.name === 'snap') {
      const buf = layer(sr,
        { buffer: voice.thump({ duration: 0.18, seed: c.seed, from: 260, to: 85, sweep: 0.025, decay: 0.08, click: 0.5 }, sr), gain: 0.8 },
        { buffer: voice.bell({ freq: 440, duration: 0.15, ratio: 3.1, index: 1.8, decay: 0.06 }, sr), gain: 0.3 },
      );
      mix.add('sfx', at, buf, { gain: 0.68 * c.gain, pan: c.pan, rate });
    } else if (c.name === 'unlock') {
      const chime = layer(sr,
        { buffer: instrument.musicBox(note('D5'), sr, { decay: 0.55 }), gain: 0.7 },
        { buffer: instrument.musicBox(note('A5'), sr, { decay: 0.65 }), gain: 0.6, delay: 0.09 },
        { buffer: instrument.chime(note('D6'), sr, { decay: 0.75 }), gain: 0.55, delay: 0.18 },
      );
      mix.add('sfx', at, chime, { gain: 0.75 * c.gain, pan: c.pan, rate });
    }
  }

  // Minimalist, unobtrusive pulse under narration
  const pickVoice = (m: number, d = 0.45): Float32Array => {
    if (style === 'noir') return instrument.bass(m - 12, sr, { decay: d * 1.3 });
    if (style === 'cosmic') return instrument.chime(m, sr, { decay: d * 1.2 });
    if (style === 'vellum') return instrument.musicBox(m, sr, { decay: d * 1.2 });
    if (style === 'shadow') return instrument.harp(m - 12, sr, { decay: d * 1.2, brightness: 0.35 });
    return instrument.mallet(m, sr, { decay: d });
  };

  const tOut = beats.startOf('outro') ?? 36;
  const motif: [number, string][] = [
    [0.5, 'D4'], [2.0, 'A4'], [4.0, 'F4'], [6.5, 'G4'], [9.0, 'A4'],
    [11.3, 'D4'], [14.1, 'F4'], [16.6, 'G4'], [20.2, 'C4'], [24.2, 'Bb3'],
    [29.4, 'G4'], [31.9, 'A4'], [33.3, 'C5'], [34.7, 'D5'],
    [tOut + 0.3, 'D5'], [tOut + 1.1, 'F#5'], [tOut + 2.0, 'A5'],
  ];
  for (const [at, n] of motif) {
    if (at < dur - 0.6) mix.add('music', stage.videoTime(at), pickVoice(note(n), 0.48), { gain: 0.36 });
  }

  // Warm resolving chord pad at outro
  mix.add('music', stage.videoTime(tOut), instrument.pad(note('D4'), dur - tOut - 0.3, sr, { cutoff: 820, seed: 21 }), { gain: 0.25 });

  return mix.render({
    reverb: { room: 0.45, damp: 0.48, width: 0.75 },
    master: -6.0,
    ceiling: -2,
    fadeIn: 0.4,
    fadeOut: 0.7,
  });
}
