/**
 * Pulse — a SaaS launch stage: a navy night lit by the brand's electric blue, with
 * the logo's trailing pixel squares as the film's motion signature (cuts, bursts, grid).
 *
 * Rules this folder keeps (see references/arabic-type.md):
 *  - live Arabic text is never inside a transformed subtree (Chromium mis-shapes it):
 *    text moves by left/top and appears by opacity / clip; only images, shapes and Latin
 *    numerals scale or rotate;
 *  - no letter-spacing, no letter-by-letter reveal; words appear whole, as spoken.
 */
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {Beat} from '../film/types';

export const P = {
  night: '#050A18',
  night2: '#0B1734',
  navy: '#0E1F4D',
  blue: '#2F6BFF',
  sky: '#55B6FF',
  cyan: '#38E1FF',
  silver: '#DCE6F7',
  white: '#FFFFFF',
  dim: 'rgba(220,230,247,0.56)',
  faint: 'rgba(220,230,247,0.2)',
  glass: 'rgba(17,32,72,0.62)',
  glassEdge: 'rgba(120,170,255,0.32)',
  green: '#22C55E',
  amber: '#F5A524',
  teal: '#0F7C80',
} as const;

export const GRAD = `linear-gradient(100deg, ${P.sky} 0%, ${P.blue} 55%, ${P.cyan} 100%)`;
export const DISPLAY = 'Tajawal';
// Plex is loaded with its Arabic glyphs only: Latin (USDT, Binance Pay, 0$) falls to Tajawal, never to a serif
export const BODY = "'IBM Plex Sans Arabic', Tajawal, sans-serif";
export const DISPLAY_STACK = 'Tajawal, sans-serif';

export type Word = {w: string; s: number; e: number};

/** The canvas split into a stage (visuals) and the caption band (the spoken line). */
export type Stage = {
  W: number;
  H: number;
  tall: boolean;
  /** stage box */
  top: number;
  bottom: number;
  cx: number;
  cy: number;
  sh: number;
  /** size factor: 1 on 9:16, ~0.63 on 1:1 */
  k: number;
  /** caption band */
  capTop: number;
  capH: number;
};

export const useStage = (): Stage => {
  const {width: W, height: H} = useVideoConfig();
  const tall = H / W > 1.4;
  const top = tall ? 250 : 34; // 9:16: below the 250 px story/status bar (safe_area --preset story)
  const bottom = tall ? 1300 : 760;
  const capTop = tall ? 1320 : 778;
  const capH = tall ? 330 : 270;
  const sh = bottom - top;
  return {W, H, tall, top, bottom, cx: W / 2, cy: (top + bottom) / 2, sh, k: sh / 1150, capTop, capH};
};

/** Beat-local clock + the spoken words' times (seconds). */
export const useClock = (beat: Beat) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const data = (beat.data ?? {}) as Record<string, unknown>;
  const words = (data.words as Word[] | undefined) ?? [];
  const fold = (s: string) => s.replace(/[ً-ٰٟـ…،؟.,:!?]/g, '').replace(/[أإآ]/g, 'ا');
  /** start (s) of the first spoken word containing `needle`, else `fallback` */
  const at = (needle: string, fallback = 0): number => {
    const n = fold(needle);
    const hit = words.find((w) => fold(w.w).includes(n));
    return hit ? hit.s : fallback;
  };
  return {frame, fps, t: frame / fps, abs: beat.start + frame, words, at, data};
};

/** 0→1 between seconds a and b (clamped), eased out. */
export const ramp = (t: number, a: number, b: number): number => {
  if (t <= a) return 0;
  if (t >= b) return 1;
  const x = (t - a) / (b - a);
  return 1 - Math.pow(1 - x, 3);
};

/** a small overshoot settle 0→1 over `d` seconds from `a` */
export const pop = (t: number, a: number, d = 0.45): number => {
  if (t <= a) return 0;
  const x = Math.min(1, (t - a) / d);
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};

export const lerp = (a: number, b: number, p: number): number => a + (b - a) * p;

/** deterministic 0..1 noise */
export const rnd = (i: number, salt = 1): number => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
