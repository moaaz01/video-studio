import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {BODY, DISPLAY, GRAD, P} from './tokens';
import {Ico} from '../components/Ico';

/** Real screen captures are 390×844 CSS px at DPR 3 (1170×2532). */
export const PHONE_RATIO = 844 / 390;

type Pose = {x: number; y: number; h: number; ry?: number; rx?: number; rz?: number; o?: number; glow?: number; z?: number};

/**
 * A phone with a real screen. The pose moves the device as an image (transform is safe:
 * the screen is a picture). `screens` crossfade by `mix` (index + fraction); `shift`
 * slides the stack sideways like a page swipe.
 */
export const Phone: React.FC<Pose & {screens: string[]; mix?: number; shift?: number; children?: React.ReactNode}> = ({
  x, y, h, ry = 0, rx = 0, rz = 0, o = 1, glow = 0.5, z = 0, screens, mix = 0, shift = 0, children,
}) => {
  const w = h / PHONE_RATIO;
  const bezel = h * 0.016;
  const r = h * 0.072;
  const i = Math.floor(mix);
  const f = mix - i;
  // a device is never dead still: a slow float, and a reflection that drifts across the glass
  const frame = useCurrentFrame();
  const float = Math.sin((frame + x * 0.07) / 26) * h * 0.006;
  const glint = ((frame / 150 + x * 0.0007) % 1) * 260 - 80;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2 + float, width: w, height: h, opacity: o, perspective: 2200, zIndex: z}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `rotateY(${ry}deg) rotateX(${rx}deg) rotateZ(${rz}deg)`,
          transformStyle: 'preserve-3d',
          borderRadius: r,
          background: 'linear-gradient(160deg, #1B2440, #070B16 60%)',
          boxShadow: `0 ${h * 0.04}px ${h * 0.09}px rgba(0,0,0,0.6), 0 0 ${h * 0.08}px rgba(47,107,255,${0.35 * glow}), inset 0 0 0 1.5px rgba(170,200,255,0.22)`,
        }}
      >
        <div style={{position: 'absolute', inset: bezel, borderRadius: r - bezel, overflow: 'hidden', background: '#EEF1F6'}}>
          {screens.map((src, k) => {
            const op = k === i ? 1 : k === i + 1 ? f : 0;
            if (op <= 0) return null;
            return (
              <Img
                key={src + k}
                src={staticFile(src)}
                style={{position: 'absolute', left: `${-shift * 100}%`, top: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', opacity: k === i ? 1 : op}}
              />
            );
          })}
          {children}
          <div style={{position: 'absolute', inset: 0, background: `linear-gradient(115deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 30%, rgba(255,255,255,0) ${glint}%, rgba(255,255,255,0.1) ${glint + 6}%, rgba(255,255,255,0) ${glint + 14}%)`}} />
        </div>
      </div>
    </div>
  );
};

/** A laptop with the real website (1440×900 at DPR 2). */
export const Laptop: React.FC<{x: number; y: number; w: number; src: string; o?: number; rx?: number}> = ({x, y, w, src, o = 1, rx = 0}) => {
  const sh = w * (900 / 1440);
  const lid = w * 0.022;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - sh / 2, width: w, opacity: o, perspective: 2400}}>
      <div style={{transform: `rotateX(${rx}deg)`, transformOrigin: '50% 100%'}}>
        <div style={{borderRadius: w * 0.02, padding: lid, background: 'linear-gradient(180deg, #1B2440, #0A0F1E)', boxShadow: `0 ${w * 0.03}px ${w * 0.08}px rgba(0,0,0,0.6), 0 0 ${w * 0.06}px rgba(47,107,255,0.3), inset 0 0 0 1.5px rgba(170,200,255,0.2)`}}>
          <div style={{position: 'relative', width: '100%', height: sh, overflow: 'hidden', borderRadius: w * 0.008, background: '#fff'}}>
            <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top'}} />
          </div>
        </div>
      </div>
      <div style={{margin: '0 auto', width: w * 1.14, marginLeft: -w * 0.07, height: w * 0.028, borderRadius: `0 0 ${w * 0.03}px ${w * 0.03}px`, background: 'linear-gradient(180deg, #2A355A, #0C1226)', boxShadow: '0 10px 30px rgba(0,0,0,0.5)'}} />
    </div>
  );
};

/** A glass label. Placed by left/top, revealed by opacity and a right-to-left clip — never scaled. */
export const Chip: React.FC<{
  x: number;
  y: number;
  text: string;
  icon?: string;
  p: number;
  size?: number;
  tone?: 'blue' | 'green' | 'amber' | 'solid';
  anchor?: 'center' | 'left' | 'right';
}> = ({x, y, text, icon, p, size = 34, tone = 'blue', anchor = 'center'}) => {
  if (p <= 0) return null;
  const color = tone === 'green' ? P.green : tone === 'amber' ? P.amber : P.sky;
  const solid = tone === 'solid';
  // anchored by a wide flex box, not by translate: no transform above live Arabic
  const box = 2000;
  const left = anchor === 'center' ? x - box / 2 : anchor === 'left' ? x : x - box;
  const justify = anchor === 'center' ? 'center' : anchor === 'left' ? 'flex-start' : 'flex-end';
  return (
    <div style={{position: 'absolute', left, top: y - size * 2, width: box, height: size * 4, display: 'flex', alignItems: 'center', justifyContent: justify, pointerEvents: 'none'}}>
      <div
        style={{opacity: Math.min(1, p * 1.4), clipPath: `inset(-40% 0 -40% ${(1 - Math.min(1, p)) * 100}%)`}}
      >
      <div
        dir="rtl"
        lang="ar"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: size * 0.38,
          whiteSpace: 'nowrap',
          padding: `${size * 0.36}px ${size * 0.62}px`,
          borderRadius: 999,
          fontFamily: BODY,
          fontWeight: 700,
          fontSize: size,
          color: solid ? '#fff' : P.silver,
          background: solid ? GRAD : P.glass,
          boxShadow: `inset 0 0 0 1.5px ${solid ? 'rgba(255,255,255,0.35)' : color + '66'}, 0 12px 34px rgba(0,0,0,0.4), 0 0 26px ${color}33`,
        }}
      >
        {icon ? <Ico name={icon} size={size * 1.12} color={solid ? '#fff' : color} /> : null}
        <span>{text}</span>
      </div>
      </div>
    </div>
  );
};

/** The store's own avatar tile (the demo store «م»), as the Mini App draws it. */
export const Avatar: React.FC<{x: number; y: number; s: number; letter: string; o?: number; ring?: number}> = ({x, y, s, letter, o = 1, ring = 0}) => (
  <div style={{position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, opacity: o}}>
    {ring > 0 ? (
      <div style={{position: 'absolute', inset: -s * 0.25 * ring, borderRadius: '30%', border: `3px solid rgba(85,182,255,${1 - ring})`}} />
    ) : null}
    <div
      dir="rtl"
      style={{
        width: '100%',
        height: '100%',
        borderRadius: '28%',
        background: `linear-gradient(150deg, #19A3A8, ${P.teal})`,
        display: 'grid',
        placeItems: 'center',
        color: '#fff',
        fontFamily: DISPLAY,
        fontWeight: 800,
        fontSize: s * 0.5,
        boxShadow: `0 ${s * 0.12}px ${s * 0.3}px rgba(0,0,0,0.45), inset 0 0 0 2px rgba(255,255,255,0.25)`,
      }}
    >
      {letter}
    </div>
  </div>
);

/** A burst of the logo's squares from a point (shapes only). */
export const PixelBurst: React.FC<{x: number; y: number; t: number; at: number; n?: number; spread?: number}> = ({x, y, t, at, n = 18, spread = 260}) => {
  const p = (t - at) / 0.7;
  if (p <= 0 || p >= 1) return null;
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const a = (i / n) * Math.PI * 2 + i;
        const d = spread * (0.4 + ((i * 37) % 10) / 16) * (1 - Math.pow(1 - p, 3));
        const s = 10 + ((i * 13) % 14);
        return (
          <div key={i} style={{position: 'absolute', left: x + Math.cos(a) * d - s / 2, top: y + Math.sin(a) * d - s / 2, width: s, height: s, borderRadius: 3, background: i % 3 ? P.blue : P.cyan, opacity: 1 - p, boxShadow: `0 0 14px ${P.blue}`}} />
        );
      })}
    </>
  );
};

/** An expanding ring (shape only). */
export const Ring: React.FC<{x: number; y: number; t: number; at: number; r?: number; color?: string; d?: number}> = ({x, y, t, at, r = 220, color = P.sky, d = 0.8}) => {
  const p = (t - at) / d;
  if (p <= 0 || p >= 1) return null;
  const rr = r * (1 - Math.pow(1 - p, 3));
  return <div style={{position: 'absolute', left: x - rr, top: y - rr, width: rr * 2, height: rr * 2, borderRadius: '50%', border: `${4 * (1 - p) + 1}px solid ${color}`, opacity: 1 - p}} />;
};
