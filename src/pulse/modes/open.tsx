import React from 'react';
import {Img, staticFile} from 'remotion';
import {Ico} from '../../components/Ico';
import {Avatar, PixelBurst, Ring} from '../Devices';
import {BODY, DISPLAY, GRAD, P, lerp, pop, ramp, rnd, type Stage, type useClock} from '../tokens';

export type ModeProps = {stage: Stage; c: ReturnType<typeof useClock>};

/** p01 — the pain: questions pile up in private messages (generic bubbles, no app chrome). */
export const Dms: React.FC<ModeProps> = ({stage, c}) => {
  const {t, data} = c;
  const bubbles = (data.bubbles as string[]) ?? [];
  const every = 0.27;
  // frame 0 is the thumbnail Telegram/WhatsApp show: the first two bubbles are already there
  const atOf = (i: number) => (i < 2 ? -1 : 0.12 + (i - 1) * every);
  const shown = bubbles.filter((_, i) => t >= atOf(i)).length;
  const row = 104 * Math.max(0.7, stage.k);
  const size = 42 * Math.max(0.78, stage.k);
  const baseY = stage.bottom - 40;
  const shake = t > 1.6 ? Math.sin(t * 60) * 3 * Math.min(1, (t - 1.6) * 2) : 0;
  const counts = [1, 3, 7, 12, 19, 27, 38, 54, 76, 99];
  const n = counts[Math.max(0, shown - 1)] ?? 99;
  const fade = 1 - ramp(t, 3.35, 3.9) * 0.55;
  return (
    <>
      {bubbles.map((text, i) => {
        const at = atOf(i);
        if (t < at) return null;
        const age = shown - 1 - i;
        const y = baseY - age * row - (1 - pop(t, at, 0.35)) * -60;
        const left = i % 2 === 0;
        const x = (left ? 110 : stage.W - 110) + (rnd(i, 4) - 0.5) * 120 + shake;
        const o = Math.min(1, (t - at) / 0.12) * Math.max(0.5, 1 - age * 0.07) * fade;
        if (y < stage.top - row) return null;
        return (
          <div key={i} style={{position: 'absolute', top: y - row / 2, height: row, left: left ? x : undefined, right: left ? undefined : stage.W - x, display: 'flex', alignItems: 'center', opacity: o}}>
            <div
              dir="rtl"
              lang="ar"
              style={{
                fontFamily: BODY,
                fontWeight: 600,
                fontSize: size,
                color: '#0B1734',
                background: left ? '#FFFFFF' : '#DCEBFF',
                padding: `${size * 0.42}px ${size * 0.7}px`,
                borderRadius: size * 0.9,
                borderBottomLeftRadius: left ? 6 : size * 0.9,
                borderBottomRightRadius: left ? size * 0.9 : 6,
                boxShadow: '0 14px 30px rgba(0,0,0,0.45)',
                whiteSpace: 'nowrap',
              }}
            >
              {text}
            </div>
          </div>
        );
      })}
      {shown > 0 ? (
        <div style={{position: 'absolute', left: stage.W / 2 - 80 + shake, top: stage.top + 20, width: 160, height: 160, opacity: fade}}>
          <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center'}}>
            <Ico name="chat-bubble-rounded" size={150} color="rgba(220,230,247,0.16)" />
          </div>
          <div
            style={{
              position: 'absolute',
              right: -10,
              top: -6,
              minWidth: 86,
              height: 86,
              padding: '0 14px',
              borderRadius: 43,
              background: '#E5484D',
              color: '#fff',
              fontFamily: DISPLAY,
              fontWeight: 900,
              fontSize: n >= 99 ? 40 : 48,
              display: 'grid',
              placeItems: 'center',
              boxShadow: '0 0 0 6px rgba(229,72,77,0.25), 0 10px 30px rgba(0,0,0,0.5)',
              scale: String(1 + 0.18 * Math.max(0, 1 - ((t - 0.12) % every) / 0.12)),
            }}
          >
            {n >= 99 ? '99+' : String(n)}
          </div>
        </div>
      ) : null}
    </>
  );
};

/** p02 — the dream: 3:12 at night, and an order completes by itself. */
export const Sleep: React.FC<ModeProps> = ({stage, c}) => {
  const {t, data, at} = c;
  const o = data.order as {code: string; name: string; detail: string; price: string};
  const k = Math.max(0.72, stage.k);
  const clockY = stage.top + stage.sh * (stage.tall ? 0.22 : 0.2);
  const cardIn = pop(t, 0.75, 0.5);
  const done = at('نايم', 1.8);
  const flip = ramp(t, done, done + 0.2);
  const cardW = 860 * k;
  const cardY = lerp(stage.top - 200, stage.cy + stage.sh * (stage.tall ? 0.08 : 0.16), cardIn);
  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, top: clockY - 150 * k, height: 300 * k, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30 * k, opacity: ramp(t, 0.05, 0.5)}}>
        <Ico name="bedtime-rounded" size={130 * k} color={P.sky} style={{filter: 'drop-shadow(0 0 30px rgba(85,182,255,0.6))'}} />
        <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 230 * k, color: P.silver, lineHeight: 1}}>3:12</div>
        <div dir="rtl" lang="ar" style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 64 * k, color: P.dim, alignSelf: 'flex-end', marginBottom: 30 * k}}>
          ص
        </div>
      </div>
      <div style={{position: 'absolute', left: stage.W / 2 - cardW / 2, top: cardY - 120 * k, width: cardW, opacity: Math.min(1, cardIn * 1.5)}}>
        <div dir="rtl" lang="ar" style={{display: 'flex', alignItems: 'center', gap: 28 * k, padding: 30 * k, borderRadius: 40 * k, background: '#FFFFFF', boxShadow: `0 30px 80px rgba(0,0,0,0.55), 0 0 ${80 * flip}px rgba(34,197,94,${0.45 * flip})`}}>
          <div style={{width: 120 * k, height: 120 * k, borderRadius: 30 * k, background: 'linear-gradient(160deg, #CDEFF0, #A6DFE2)', display: 'grid', placeItems: 'center', color: P.teal, fontFamily: DISPLAY, fontWeight: 800, fontSize: 62 * k, flex: 'none'}}>
            ش
          </div>
          <div style={{flex: 1, minWidth: 0}}>
            <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 38 * k, color: '#0F172A'}}>{o.name}</div>
            <div style={{fontFamily: BODY, fontWeight: 500, fontSize: 28 * k, color: '#64748B', marginTop: 6 * k}}>
              {o.detail} · {o.code}
            </div>
          </div>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12 * k}}>
            <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 40 * k, color: '#0F172A'}}>{o.price}</div>
            <div style={{position: 'relative', height: 50 * k, minWidth: 170 * k}}>
              <div style={{position: 'absolute', inset: 0, borderRadius: 25 * k, background: '#FEF3C7', color: '#B45309', fontFamily: BODY, fontWeight: 700, fontSize: 26 * k, display: 'grid', placeItems: 'center', opacity: 1 - flip}}>
                قيد التنفيذ
              </div>
              <div style={{position: 'absolute', inset: 0, borderRadius: 25 * k, background: '#DCFCE7', color: '#15803D', fontFamily: BODY, fontWeight: 700, fontSize: 26 * k, display: 'flex', gap: 8 * k, alignItems: 'center', justifyContent: 'center', opacity: flip}}>
                <Ico name="check-circle-rounded" size={30 * k} color="#16A34A" />
                مكتمل
              </div>
            </div>
          </div>
        </div>
      </div>
      <Ring x={stage.W / 2} y={cardY} t={t} at={done} r={560 * k} color={P.green} d={0.9} />
    </>
  );
};

/** p03 — the name: the logo assembles from its own pixels, then the store takes a name and a face. */
export const Brand: React.FC<ModeProps> = ({stage, c}) => {
  const {t, data, at} = c;
  const s = (data.store as {name: string; initial: string}) ?? {name: '', initial: ''};
  const k = Math.max(0.66, stage.k);
  const named = at('باسمك', 2.8);
  const face = at('وشعارك', 3.4);
  const lift = ramp(t, named - 0.35, named + 0.1);
  const size = (stage.tall ? 640 : 470) * lerp(1, 0.78, lift);
  const lx = stage.W / 2;
  const ly = lerp(stage.cy - (stage.tall ? 40 : 10), stage.top + size / 2 + 10, lift);
  const reveal = ramp(t, 0.0, 0.55);
  const sweep = ramp(t, 0.35, 1.25);
  const pixels = Array.from({length: 22}, (_, i) => {
    const p = ramp(t, 0.0 + i * 0.012, 0.42 + i * 0.012);
    const sx = stage.W + 80 + rnd(i, 2) * 300;
    const sy = stage.top + rnd(i, 6) * stage.sh;
    const tx = lx + size * (0.1 + rnd(i, 8) * 0.25);
    const ty = ly - size * (0.25 + rnd(i, 9) * 0.1);
    return {x: lerp(sx, tx, p), y: lerp(sy, ty, p), o: p < 1 ? 1 : Math.max(0, 1 - (t - 0.42 - i * 0.012) * 4), s: 14 + rnd(i, 1) * 18};
  });
  const cardY = ly + size / 2 + 40 * k;
  const nameIn = ramp(t, named, named + 0.3);
  return (
    <>
      <div style={{position: 'absolute', left: lx - size / 2, top: ly - size / 2, width: size, height: size, clipPath: `circle(${reveal * 75}% at 60% 40%)`, WebkitMaskImage: 'radial-gradient(closest-side, #000 72%, transparent 100%)', maskImage: 'radial-gradient(closest-side, #000 72%, transparent 100%)'}}>
        <Img src={staticFile(data.logo as string)} style={{width: '100%', height: '100%'}} />
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(105deg, rgba(255,255,255,0) ${sweep * 140 - 40}%, rgba(200,230,255,0.55) ${sweep * 140 - 25}%, rgba(255,255,255,0) ${sweep * 140 - 10}%)`, mixBlendMode: 'screen'}} />
      </div>
      {pixels.map((p, i) => (p.o > 0 ? <div key={i} style={{position: 'absolute', left: p.x, top: p.y, width: p.s, height: p.s, borderRadius: 3, background: i % 3 ? P.blue : P.cyan, opacity: p.o, boxShadow: `0 0 16px ${P.blue}`}} /> : null))}
      <PixelBurst x={lx} y={ly} t={t} at={0.5} n={20} spread={size * 0.7} />
      {nameIn > 0 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: cardY, display: 'flex', justifyContent: 'center', opacity: nameIn}}>
          <div dir="rtl" lang="ar" style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 26 * k, padding: `${22 * k}px ${34 * k}px ${22 * k}px ${44 * k}px`, borderRadius: 999, background: P.glass, boxShadow: `inset 0 0 0 1.5px ${P.glassEdge}, 0 20px 50px rgba(0,0,0,0.45)`}}>
            <div style={{position: 'relative', width: 96 * k, height: 96 * k}}>
              <Avatar x={48 * k} y={48 * k} s={96 * k} letter={s.initial} o={ramp(t, face, face + 0.15)} ring={ramp(t, face, face + 0.6)} />
              <div style={{position: 'absolute', inset: 0, borderRadius: '28%', border: '3px dashed rgba(150,190,255,0.5)', opacity: 1 - ramp(t, face, face + 0.15)}} />
            </div>
            <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 54 * k, color: P.white}}>{s.name}</div>
          </div>
        </div>
      ) : null}
      <PixelBurst x={stage.W / 2 + 200 * k} y={cardY + 50 * k} t={t} at={face} n={14} spread={200 * k} />
      <div style={{position: 'absolute', left: 0, right: 0, top: ly + size * 0.5 - 6, height: 4, background: GRAD, opacity: 0.0}} />
    </>
  );
};
