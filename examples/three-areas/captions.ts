import { clamp, lerp, smoothstep } from '../../src';
import { AREAS_PALETTE } from './backdrop';

interface CaptionToken {
  text: string;
  accent?: boolean;
  /** Relative spoken duration weight (syllables/emphasis). */
  w?: number;
}

interface CaptionCue {
  start: number;
  end: number;
  lines: CaptionToken[][];
}

const CAPTION_CUES: CaptionCue[] = [
  {
    start: 0.0,
    end: 1.85,
    lines: [[{ text: 'One' }, { text: 'flat,' }, { text: 'three', accent: true, w: 1.5 }, { text: 'areas.', w: 1.6 }]],
  },
  {
    start: 2.1,
    end: 3.5,
    lines: [[{ text: 'Number', accent: true }, { text: 'three', accent: true, w: 1.4 }, { text: 'costs' }, { text: 'you.' }]],
  },
  {
    start: 3.9,
    end: 6.1,
    lines: [
      [
        { text: 'The' },
        { text: 'brochure', w: 1.4 },
        { text: 'says' },
        { text: '1,500', accent: true, w: 1.9 },
        { text: 'sq.', accent: true },
        { text: 'ft.', accent: true },
      ],
    ],
  },
  {
    start: 6.35,
    end: 8.05,
    lines: [[{ text: 'yet' }, { text: 'you' }, { text: 'only' }, { text: 'get' }, { text: '1,000.', accent: true, w: 1.8 }]],
  },
  {
    start: 8.35,
    end: 10.25,
    lines: [
      [{ text: 'Carpet', accent: true }, { text: 'area', accent: true }, { text: 'is' }, { text: 'your' }, { text: 'usable', w: 1.4 }, { text: 'floor.' }],
    ],
  },
  {
    start: 10.58,
    end: 11.75,
    lines: [[{ text: 'Internal', w: 1.5 }, { text: 'walls' }, { text: 'count.' }]],
  },
  {
    start: 12.02,
    end: 13.52,
    lines: [[{ text: 'Balconies', w: 1.6 }, { text: "don't", accent: true, w: 1.3 }, { text: 'count.' }]],
  },
  {
    start: 13.8,
    end: 15.46,
    lines: [[{ text: 'Built' }, { text: 'up' }, { text: 'adds' }, { text: 'outer', w: 1.3 }, { text: 'walls.' }]],
  },
  {
    start: 15.7,
    end: 19.95,
    lines: [
      [{ text: 'Super', w: 1.3 }, { text: 'built' }, { text: 'up' }, { text: 'adds' }, { text: 'lobbies,', w: 1.5 }],
      [{ text: 'lift' }, { text: 'shafts', w: 1.3 }, { text: 'and' }, { text: 'stairs' }, { text: 'to' }, { text: 'your' }, { text: 'bill.' }],
    ],
  },
  {
    start: 20.3,
    end: 21.95,
    lines: [[{ text: 'On' }, { text: 'a' }, { text: '3 crore', accent: true, w: 1.7 }, { text: 'rupee', w: 1.3 }, { text: 'flat,' }]],
  },
  {
    start: 22.2,
    end: 24.9,
    lines: [
      [{ text: "you're" }, { text: 'paying', w: 1.3 }, { text: '1 crore', accent: true, w: 1.8 }],
      [{ text: 'for' }, { text: 'zero', accent: true, w: 1.5 }, { text: 'usable', w: 1.4 }, { text: 'floor.' }],
    ],
  },
  {
    start: 25.32,
    end: 26.45,
    lines: [[{ text: 'Compare', w: 1.4 }, { text: 'carpet', accent: true }, { text: 'area.', accent: true }]],
  },
  {
    start: 26.8,
    end: 28.8,
    lines: [[{ text: 'Save', w: 1.2 }, { text: 'this' }, { text: 'before', w: 1.3 }, { text: 'you' }, { text: 'book' }, { text: 'a' }, { text: 'flat.' }]],
  },
];

interface PositionedToken {
  text: string;
  accent: boolean;
  x: number;
  y: number;
  w: number;
  t0: number;
  t1: number;
}

/**
 * Unboxed word-by-word gliding paper pill subtitles (`drawMinimalEditorialCaptions`):
 * A tactile Obsidian (`#2B2D31`) or Dark Terracotta (`#9E3F23`) rounded pill glides smoothly
 * from word to word across the phrase, inverting the active word to Soft Ivory (`#F6F1E8`) inside
 * `y = 1318..1370` (strictly below the `950×979` hero box and above Instagram UI margins).
 */
export function drawMinimalEditorialCaptions(ctx: CanvasRenderingContext2D, t: number): void {
  const cue = CAPTION_CUES.find(c => t >= c.start && t <= c.end);
  if (!cue) return;

  const fadeIn = smoothstep(cue.start, cue.start + 0.12, t);
  const fadeOut = 1 - smoothstep(cue.end - 0.14, cue.end, t);
  const alpha = fadeIn * fadeOut;
  if (alpha <= 0.01) return;

  const lineCount = cue.lines.length;
  const lineHeight = 48;
  const startY = lineCount === 1 ? 1344 : 1320;
  const font = '700 34px Manrope, sans-serif';

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = font;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const gap = 15;
  const rawTokens: { token: CaptionToken; x: number; y: number; w: number; wt: number }[] = [];
  let totalWeight = 0;

  cue.lines.forEach((line, li) => {
    const widths = line.map(tok => ctx.measureText(tok.text).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, line.length - 1);
    let x = 540 - totalW * 0.5;
    const y = startY + li * lineHeight;
    line.forEach((token, ti) => {
      const bareLen = Math.max(2, token.text.replace(/[.,']/g, '').length);
      const wt = (token.w ?? 1.0) * (0.45 + bareLen * 0.14);
      totalWeight += wt;
      rawTokens.push({ token, x, y, w: widths[ti], wt });
      x += widths[ti] + gap;
    });
  });

  // Allocate sequential spoken intervals [t0, t1] cleanly inside the phrase
  const padEnd = Math.min(0.12, (cue.end - cue.start) * 0.08);
  const spanDur = Math.max(0.2, cue.end - padEnd - cue.start);
  let cursor = cue.start;
  const tokens: PositionedToken[] = rawTokens.map(r => {
    const dur = (r.wt / totalWeight) * spanDur;
    const t0 = cursor;
    const t1 = cursor + dur;
    cursor = t1;
    return {
      text: r.token.text,
      accent: Boolean(r.token.accent),
      x: r.x,
      y: r.y,
      w: r.w,
      t0,
      t1,
    };
  });

  // Determine current active word & smooth 80ms glide from previous word
  let curIdx = tokens.findIndex(tok => t < tok.t1);
  if (curIdx === -1) curIdx = tokens.length - 1;
  const cur = tokens[curIdx];
  const prev = tokens[Math.max(0, curIdx - 1)];
  const glideU = curIdx === 0 ? 1 : smoothstep(cur.t0, Math.min(cur.t1, cur.t0 + 0.085), t);

  const pillX = lerp(prev.x, cur.x, glideU);
  const pillY = prev.y === cur.y ? cur.y : lerp(prev.y, cur.y, glideU);
  const pillW = lerp(prev.w, cur.w, glideU);

  const padX = 12;
  const pillH = 44;
  const rx = pillX - padX;
  const ry = pillY - pillH * 0.5;
  const rw = pillW + padX * 2;

  // 1. Base surrounding phrase words in Obsidian Charcoal (soft paper readability halo)
  ctx.save();
  ctx.shadowColor = 'rgba(248, 243, 234, 0.88)';
  ctx.shadowBlur = 9;
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const spoken = i <= curIdx;
    ctx.fillStyle = tok.accent ? 'rgba(158, 63, 35, 0.86)' : spoken ? 'rgba(43, 45, 49, 0.92)' : 'rgba(43, 45, 49, 0.68)';
    ctx.fillText(tok.text, tok.x, tok.y);
  }
  ctx.restore();

  // 2. Gliding rounded paper pill (#9E3F23 Dark Terracotta for emphasis words, #2B2D31 Obsidian Black otherwise)
  const accentMix = lerp(prev.accent ? 1 : 0, cur.accent ? 1 : 0, glideU);
  const r = Math.round(lerp(43, 158, clamp(accentMix)));
  const g = Math.round(lerp(45, 63, clamp(accentMix)));
  const b = Math.round(lerp(49, 35, clamp(accentMix)));

  ctx.save();
  ctx.shadowColor = 'rgba(43, 45, 49, 0.22)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
  ctx.beginPath();
  ctx.roundRect(rx, ry, rw, pillH, 11);
  ctx.fill();
  ctx.restore();

  // 3. Invert text inside the exact gliding pill rect cleanly to Soft Ivory (#F6F1E8)
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(rx, ry, rw, pillH, 11);
  ctx.clip();
  ctx.fillStyle = AREAS_PALETTE.paperTop;
  for (const tok of tokens) {
    ctx.fillText(tok.text, tok.x, tok.y);
  }
  ctx.restore();

  ctx.restore();
}
