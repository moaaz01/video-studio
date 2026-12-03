import React from 'react';
import {AbsoluteFill} from 'remotion';
import {P, rnd} from './tokens';

export type CutName = 'none' | 'pixel' | 'whip' | 'slide' | 'iris' | 'zoom' | 'flash' | 'dark';

/** Frames the incoming beat takes to cover the outgoing one (Film.tsx overlaps beats by 8). */
export const CUT = 8;

const pixelMask = (p: number, W: number, H: number, cell: number): string => {
  const cols = Math.ceil(W / cell);
  const rows = Math.ceil(H / cell);
  let rects = '';
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      // right to left (the reading direction), a little scatter per cell
      const delay = ((cols - 1 - c) / cols) * 0.55 + rnd(c * 31 + r, 9) * 0.2;
      const q = Math.min(1, Math.max(0, (p - delay) / 0.25));
      if (q <= 0) continue;
      const s = cell * q + 1;
      rects += `<rect x="${(c * cell + (cell - s) / 2).toFixed(1)}" y="${(r * cell + (cell - s) / 2).toFixed(1)}" width="${s.toFixed(1)}" height="${s.toFixed(1)}" fill="white"/>`;
    }
  }
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}'>${rects}</svg>`)}")`;
};

/**
 * The incoming beat's own entrance. Every cut is a reveal (clip or mask) with light on
 * its edge; nothing here transforms the beat, so its Arabic stays shaped.
 */
export const Cut: React.FC<{
  name: CutName;
  frame: number;
  W: number;
  H: number;
  origin?: [number, number];
  children: React.ReactNode;
}> = ({name, frame, W, H, origin, children}) => {
  const p = Math.min(1, Math.max(0, frame / CUT));
  const e = 1 - Math.pow(1 - p, 3);
  if (name === 'none' || p >= 1 && name !== 'flash' && name !== 'dark') {
    return <AbsoluteFill>{children}</AbsoluteFill>;
  }
  const [ox, oy] = origin ?? [W / 2, H / 2];
  const diag = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy));
  let style: React.CSSProperties = {};
  let edge: React.ReactNode = null;
  if (name === 'pixel') {
    const m = pixelMask(Math.min(1, frame / (CUT - 1)), W, H, 90);
    style = {WebkitMaskImage: m, maskImage: m, WebkitMaskSize: '100% 100%', maskSize: '100% 100%'};
  } else if (name === 'whip') {
    const x = W * (1 - e);
    style = {clipPath: `inset(0 0 0 ${x}px)`};
    edge = (
      <div style={{position: 'absolute', left: x - 60, top: 0, width: 120, height: H, background: `linear-gradient(90deg, rgba(85,182,255,0), rgba(160,215,255,0.85) 50%, rgba(85,182,255,0))`, filter: 'blur(6px)'}} />
    );
  } else if (name === 'slide') {
    const x = (W + H * 0.4) * (1 - e);
    style = {clipPath: `polygon(${x}px 0, ${W + 10}px 0, ${W + 10}px ${H}px, ${x - H * 0.4}px ${H}px)`};
  } else if (name === 'iris' || name === 'zoom') {
    const r = diag * e;
    style = {clipPath: `circle(${r}px at ${ox}px ${oy}px)`};
    edge = (
      <div style={{position: 'absolute', left: ox - r, top: oy - r, width: r * 2, height: r * 2, borderRadius: '50%', boxShadow: `0 0 0 3px rgba(140,200,255,0.8), 0 0 60px 20px rgba(47,107,255,0.45)`}} />
    );
  } else if (name === 'flash') {
    style = {opacity: Math.min(1, frame / 3)};
  }
  const flash = name === 'flash' ? Math.max(0, 1 - Math.abs(frame - 3) / 6) : name === 'zoom' ? Math.max(0, 1 - frame / 10) * 0.5 : 0;
  const dark = name === 'dark' ? Math.max(0, 1 - frame / 14) : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={style}>{children}</AbsoluteFill>
      {edge}
      {flash ? <AbsoluteFill style={{background: `radial-gradient(circle at ${ox}px ${oy}px, rgba(235,245,255,${flash}), rgba(85,150,255,${flash * 0.5}) 60%, rgba(5,10,24,0))`}} /> : null}
      {dark ? <AbsoluteFill style={{background: P.night, opacity: dark}} /> : null}
    </AbsoluteFill>
  );
};
