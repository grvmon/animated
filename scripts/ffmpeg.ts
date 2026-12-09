import { spawnSync } from 'node:child_process';

/** Check whether the local ffmpeg build supports a given filter (e.g. `drawtext`). */
export function hasFfmpegFilter(filter: string): boolean {
  const out = spawnSync('ffmpeg', ['-hide_banner', '-filters'], { encoding: 'utf8' }).stdout ?? '';
  return new RegExp(`\\b${filter}\\b`).test(out);
}
