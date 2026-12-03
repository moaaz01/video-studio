import React from 'react';
import {DISPLAY, GRAD, P, type Stage, type Word} from './tokens';

const fold = (s: string) => s.replace(/[ً-ٰٟـ…،؟.,:!?]/g, '');

/**
 * The spoken line, on screen while it is heard (the film must read with the sound off).
 * The whole line is there from the first frame in a faint silver; each word lights up
 * on its own time; emphasis words light in the logo's blue. Only colour and opacity
 * change: the line is never transformed, so its Arabic keeps its joins.
 */
export const Caption: React.FC<{
  words: Word[];
  t: number;
  stage: Stage;
  emphasis?: string[];
  /** 0..1, for beats that hand the band to something else */
  opacity?: number;
  /** no fade-in (the film's first frame is its thumbnail) */
  instant?: boolean;
}> = ({words: raw, t, stage, emphasis = [], opacity = 1, instant = false}) => {
  if (!raw.length || opacity <= 0) return null;
  // consecutive Latin words are one phrase («Binance Pay»): placed right-to-left word by word
  // they would read «Pay Binance»
  const latin = (w: string) => /^[A-Za-z0-9$@+]/.test(w);
  const words = raw.reduce<Word[]>((out, w) => {
    const prev = out[out.length - 1];
    if (prev && latin(prev.w) && latin(w.w) && !/[،,]$/.test(prev.w)) out[out.length - 1] = {w: `${prev.w} ${w.w}`, s: prev.s, e: w.e};
    else out.push(w);
    return out;
  }, []);
  const marked = new Set(emphasis.map(fold));
  const chars = words.reduce((n, w) => n + w.w.length + 1, 0);
  const base = stage.tall ? (chars <= 34 ? 74 : chars <= 52 ? 66 : chars <= 72 ? 58 : 52) : chars <= 34 ? 58 : chars <= 52 ? 52 : chars <= 72 ? 46 : 42;
  const intro = instant ? 1 : Math.min(1, t / 0.18);
  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        position: 'absolute',
        left: stage.tall ? 70 : 60,
        right: stage.tall ? 70 : 60,
        top: stage.capTop,
        height: stage.capH,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: opacity * intro,
      }}
    >
      <div
        style={{
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: base,
          lineHeight: 1.36,
          textAlign: 'center',
          color: P.white,
          textShadow: '0 4px 24px rgba(0,0,0,0.55)',
        }}
      >
        {words.map((w, i) => {
          const lit = Math.min(1, Math.max(0, (t - w.s + 0.06) / 0.14));
          const em = marked.has(fold(w.w));
          const style: React.CSSProperties = em
            ? {
                backgroundImage: GRAD,
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
                opacity: 0.42 + 0.58 * lit,
                filter: lit > 0.5 ? 'drop-shadow(0 0 18px rgba(85,182,255,0.55))' : undefined,
              }
            : {color: lit > 0 ? `rgba(255,255,255,${0.42 + 0.58 * lit})` : 'rgba(220,230,247,0.42)'};
          return (
            <React.Fragment key={i}>
              <span dir={latin(w.w) ? 'ltr' : undefined} style={{...style, unicodeBidi: 'isolate'}}>{w.w}</span>
              {i < words.length - 1 ? ' ' : null}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
