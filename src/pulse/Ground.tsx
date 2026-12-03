import React from 'react';
import {AbsoluteFill} from 'remotion';
import {P, rnd} from './tokens';

/**
 * The night every beat stands on. It is drawn from the absolute frame, so two beats
 * overlapping at a cut show the same sky: the cut reads as light, not as a new room.
 * The twinkling squares are the logo's trailing pixels.
 */
export const Ground: React.FC<{abs: number; W: number; H: number; lift?: number}> = ({abs, W, H, lift = 0}) => {
  const t = abs / 30;
  const ax = 50 + Math.sin(t * 0.21) * 18;
  const ay = 28 + Math.cos(t * 0.17) * 8;
  const bx = 40 + Math.cos(t * 0.13) * 22;
  const by = 78 + Math.sin(t * 0.19) * 8;
  const cell = 54;
  const cols = Math.ceil(W / cell);
  const rows = Math.ceil(H / cell);
  const squares = Array.from({length: 34}, (_, i) => {
    const c = Math.floor(rnd(i, 3) * cols);
    const r = Math.floor(rnd(i, 7) * rows);
    const period = 70 + rnd(i, 11) * 90;
    const glow = Math.max(0, Math.sin(((abs + rnd(i, 5) * period) / period) * Math.PI * 2));
    return {c, r, o: Math.pow(glow, 3) * (0.22 + rnd(i, 13) * 0.3), big: rnd(i, 17) > 0.7};
  });
  return (
    <AbsoluteFill style={{background: P.night}}>
      <AbsoluteFill
        style={{
          background: [
            `radial-gradient(60% 42% at ${ax}% ${ay}%, rgba(47,107,255,${0.34 + lift * 0.2}) 0%, rgba(47,107,255,0) 70%)`,
            `radial-gradient(50% 38% at ${bx}% ${by}%, rgba(56,225,255,0.16) 0%, rgba(56,225,255,0) 70%)`,
            `radial-gradient(120% 90% at 50% 40%, ${P.night2} 0%, ${P.night} 62%, #03060E 100%)`,
          ].join(','),
        }}
      />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <defs>
          <pattern id="pulse-grid" width={cell} height={cell} patternUnits="userSpaceOnUse">
            <path d={`M ${cell} 0 L 0 0 0 ${cell}`} fill="none" stroke="rgba(150,190,255,0.06)" strokeWidth={1} />
          </pattern>
          <radialGradient id="pulse-fade" cx="50%" cy="45%" r="65%">
            <stop offset="0%" stopColor="#fff" stopOpacity={1} />
            <stop offset="100%" stopColor="#fff" stopOpacity={0} />
          </radialGradient>
          <mask id="pulse-grid-mask">
            <rect width={W} height={H} fill="url(#pulse-fade)" />
          </mask>
        </defs>
        <g mask="url(#pulse-grid-mask)">
          <rect width={W} height={H} fill="url(#pulse-grid)" />
          {squares.map((s, i) => (
            <rect
              key={i}
              x={s.c * cell + (s.big ? 6 : 16)}
              y={s.r * cell + (s.big ? 6 : 16)}
              width={s.big ? cell - 12 : cell - 32}
              height={s.big ? cell - 12 : cell - 32}
              rx={3}
              fill={i % 3 ? P.blue : P.cyan}
              opacity={s.o}
            />
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
