import React from 'react';
import {Ico} from '../../components/Ico';
import {Chip, Phone, PixelBurst, Ring} from '../Devices';
import {BODY, DISPLAY, GRAD, P, lerp, pop, ramp, type Stage} from '../tokens';
import type {ModeProps} from './open';

/** p07 — the payment methods land one per spoken name, around the real top-up sheet. */
export const Pay: React.FC<ModeProps> = ({stage, c}) => {
  const {t, data} = c;
  const methods = (data.methods as string[]) ?? [];
  const times = (data.methodsAt as number[]) ?? methods.map((_, i) => 0.8 + i * 0.8);
  const h = stage.sh * (stage.tall ? 0.62 : 0.84);
  const w = h / (844 / 390);
  const x = stage.tall ? stage.W / 2 : stage.W * 0.3;
  const y = stage.tall ? stage.top + h / 2 + 10 : stage.cy;
  const e = pop(t, 0.0, 0.55);
  const size = stage.tall ? 44 : 32;
  const spots = stage.tall
    ? [
        [stage.W * 0.25, stage.top + h + 70], [stage.W * 0.75, stage.top + h + 70],
        [stage.W * 0.2, stage.top + h + 175], [stage.W * 0.53, stage.top + h + 175], [stage.W * 0.84, stage.top + h + 175],
        [stage.W * 0.3, stage.top + h + 280], [stage.W * 0.72, stage.top + h + 280],
      ]
    : methods.map((_, i) => [stage.W * 0.74, stage.top + 70 + i * ((stage.sh - 90) / (methods.length - 1))]);
  return (
    <>
      <Phone x={x} y={lerp(y + 120, y, e)} h={h} o={Math.min(1, e * 1.4)} ry={stage.tall ? 0 : 14} screens={[data.screen as string]} glow={0.9} />
      {methods.map((m, i) => {
        const at = times[i] ?? 99;
        const p = pop(t, at - 0.04, 0.4);
        if (p <= 0) return null;
        const [sx, sy] = spots[i] ?? [stage.W / 2, stage.bottom];
        const last = i === methods.length - 1;
        return (
          <React.Fragment key={i}>
            <Chip x={lerp(x, sx, Math.min(1, p))} y={lerp(y, sy, Math.min(1, p))} text={m} p={Math.min(1, p * 1.2)} size={size} tone={last ? 'solid' : 'blue'} icon={last ? 'add-circle-rounded' : 'payments-rounded'} />
            <Ring x={sx} y={sy} t={t} at={at + 0.12} r={130} d={0.5} />
          </React.Fragment>
        );
      })}
    </>
  );
};

/** p08 — a Sham Cash top-up checks itself: sent → checking → added. */
export const Sham: React.FC<ModeProps> = ({stage, c}) => {
  const {t, data, at} = c;
  const screens = (data.screens as string[]) ?? [];
  const h = stage.sh * (stage.tall ? 0.84 : 0.9);
  const w = h / (844 / 390);
  const auto = at('تلقائياً', 1.6);
  const incl = at('مضمّنة', 2.4);
  const check = Math.max(0.55, auto - 0.75);
  const done = auto + 0.05;
  const mix = ramp(t, check - 0.15, check + 0.1) + ramp(t, done - 0.15, done + 0.1);
  const x = stage.tall ? stage.W / 2 : stage.W * 0.34;
  const y = stage.cy;
  const scanning = t > check && t < done + 0.1;
  const beam = ((t - check) / 0.6) % 1;
  return (
    <>
      <Phone x={x} y={y} h={h} screens={screens} mix={Math.min(2, mix)} glow={1}>
        {scanning ? (
          <div style={{position: 'absolute', left: 0, right: 0, top: `${beam * 100}%`, height: 90, background: 'linear-gradient(180deg, rgba(56,225,255,0), rgba(56,225,255,0.4), rgba(56,225,255,0))', borderTop: '2px solid rgba(56,225,255,0.9)'}} />
        ) : null}
      </Phone>
      {scanning ? [0, 0.35].map((d) => <Ring key={d} x={x} y={y - h * 0.18} t={t} at={check + d} r={w * 0.9} d={0.7} color={P.cyan} />) : null}
      <Ring x={x} y={y - h * 0.25} t={t} at={done} r={w * 1.2} color={P.green} d={0.8} />
      <PixelBurst x={x} y={y - h * 0.25} t={t} at={done} n={18} spread={w * 0.9} />
      <Chip x={stage.tall ? x : stage.W * 0.75} y={stage.tall ? y - h / 2 - 36 : stage.cy - 90} text="تحقق تلقائي" icon="verified-rounded" p={ramp(t, done, done + 0.3)} size={stage.tall ? 38 : 30} tone="green" />
      <Chip x={stage.tall ? x : stage.W * 0.75} y={stage.tall ? y + h / 2 + 40 : stage.cy + 40} text={(data.badge as string) ?? ''} icon="workspace-premium-rounded" p={ramp(t, incl, incl + 0.3)} size={stage.tall ? 38 : 30} tone="solid" />
      <Ring x={stage.tall ? x : stage.W * 0.75} y={stage.tall ? y + h / 2 + 40 : stage.cy + 40} t={t} at={incl + 0.1} r={260} d={0.6} />
    </>
  );
};

const Node: React.FC<{x: number; y: number; w: number; p: number; icon: string; text: string; tone: string; k: number; sub?: string}> = ({x, y, w, p, icon, text, tone, k, sub}) =>
  p <= 0 ? null : (
    <div style={{position: 'absolute', left: x - w / 2, top: y - 60 * k, width: w, height: 120 * k, opacity: Math.min(1, p * 1.5), clipPath: `inset(0 0 0 ${(1 - Math.min(1, p)) * 100}%)`}}>
      <div dir="rtl" lang="ar" style={{height: '100%', display: 'flex', alignItems: 'center', gap: 20 * k, padding: `0 ${28 * k}px`, borderRadius: 30 * k, background: P.glass, boxShadow: `inset 0 0 0 2px ${tone}88, 0 18px 40px rgba(0,0,0,0.45), 0 0 40px ${tone}33`}}>
        <div style={{width: 74 * k, height: 74 * k, borderRadius: 22 * k, background: `${tone}26`, display: 'grid', placeItems: 'center', flex: 'none'}}>
          <Ico name={icon} size={46 * k} color={tone} />
        </div>
        <div>
          <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 36 * k, color: P.white, whiteSpace: 'nowrap'}}>{text}</div>
          {sub ? <div style={{fontFamily: BODY, fontWeight: 500, fontSize: 25 * k, color: P.dim, whiteSpace: 'nowrap'}}>{sub}</div> : null}
        </div>
      </div>
    </div>
  );

const Wire: React.FC<{x1: number; y1: number; x2: number; y2: number; p: number; color?: string; W: number; H: number; abs: number}> = ({x1, y1, x2, y2, p, color = P.sky, W, H, abs}) => {
  if (p <= 0) return null;
  const len = Math.hypot(x2 - x1, y2 - y1);
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeOpacity={0.35} strokeWidth={4} strokeDasharray={`${len * p} ${len}`} />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={4} strokeLinecap="round" strokeDasharray={`10 26`} strokeDashoffset={-abs * 3} opacity={p >= 1 ? 0.9 : 0} />
    </svg>
  );
};

/** p09 — a late order follows itself: completed or refunded, and both sides are told. */
export const Track: React.FC<ModeProps> = ({stage, c}) => {
  const {t, data, at, abs} = c;
  const o = data.order as {code: string; name: string; detail: string; price: string};
  const steps = (data.steps as string[]) ?? [];
  const notify = (data.notify as string[]) ?? [];
  const k = stage.tall ? 1 : 0.68;
  const late = at('تأخّر', 0.3);
  const watch = at('النظام', 1.9);
  const ok = at('بيكمّله', 3.3);
  const back = at('بيرجّع', 4.0);
  const tell = at('وبيبلّغ', 5.6);
  const rows = stage.tall ? [0.1, 0.36, 0.62, 0.88] : [0.1, 0.37, 0.64, 0.9];
  const ry = rows.map((r) => stage.top + stage.sh * r);
  const cx = stage.W / 2;
  const bw = stage.tall ? 440 : 330;
  const spin = abs * 4;
  return (
    <>
      <Node x={cx} y={ry[0]} w={stage.tall ? 860 : 640} p={ramp(t, 0.0, 0.35)} icon="diamond-rounded" text={`${o.name} · ${o.detail}`} sub={`${o.code} · ${o.price}`} tone={t > late ? P.amber : P.sky} k={k} />
      <Chip x={cx + (stage.tall ? 330 : 250)} y={ry[0] - 66 * k} text={steps[0] ?? ''} icon="schedule-rounded" p={ramp(t, late, late + 0.3)} size={30 * k + 2} tone="amber" />
      <Wire x1={cx} y1={ry[0] + 60 * k} x2={cx} y2={ry[1] - 60 * k} p={ramp(t, watch - 0.4, watch)} W={stage.W} H={stage.H} abs={abs} />
      <div style={{position: 'absolute', left: cx - 160 * k, top: ry[1] - 160 * k, width: 320 * k, height: 320 * k, borderRadius: '50%', border: `2px solid rgba(85,182,255,${0.5 * ramp(t, watch, watch + 0.3)})`, opacity: ramp(t, watch, watch + 0.3), background: `conic-gradient(from ${spin}deg, rgba(85,182,255,0.35), rgba(85,182,255,0) 30%)`}} />
      <Node x={cx} y={ry[1]} w={stage.tall ? 520 : 400} p={ramp(t, watch, watch + 0.35)} icon="radar" text={steps[1] ?? ''} tone={P.sky} k={k} />
      <Wire x1={cx} y1={ry[1] + 60 * k} x2={cx + bw * 0.62} y2={ry[2] - 60 * k} p={ramp(t, ok - 0.3, ok)} color={P.green} W={stage.W} H={stage.H} abs={abs} />
      <Wire x1={cx} y1={ry[1] + 60 * k} x2={cx - bw * 0.62} y2={ry[2] - 60 * k} p={ramp(t, back - 0.3, back)} color={P.sky} W={stage.W} H={stage.H} abs={abs} />
      <Node x={cx + bw * 0.62} y={ry[2]} w={bw} p={ramp(t, ok, ok + 0.3)} icon="check-circle-rounded" text={steps[2] ?? ''} tone={P.green} k={k} />
      <Node x={cx - bw * 0.62} y={ry[2]} w={bw} p={ramp(t, back, back + 0.3)} icon="currency-exchange-rounded" text={steps[3] ?? ''} tone={P.sky} k={k} />
      <PixelBurst x={cx + bw * 0.62} y={ry[2]} t={t} at={ok + 0.1} n={12} spread={180 * k} />
      {notify.map((n, i) => (
        <Chip key={i} x={cx + (i ? -1 : 1) * (stage.tall ? 230 : 180)} y={ry[3]} text={n} icon="notifications-active-rounded" p={ramp(t, tell + i * 0.25, tell + 0.35 + i * 0.25)} size={stage.tall ? 34 : 26} tone={i ? 'solid' : 'blue'} />
      ))}
    </>
  );
};

const money = (v: number) => v.toFixed(2);

/** p10 — the source raises its price; the store follows; the margin band never narrows. */
export const Reprice: React.FC<ModeProps> = ({stage, c}) => {
  const {t, data, at} = c;
  const ex = data.example as {label: string; item: string; source: [number, number]; store: [number, number]};
  const k = stage.tall ? 1 : 0.7;
  const rise = at('غيّر', 0.6);
  const follow = at('بيعدّل', 2.0);
  const fixed = at('ثابت', 4.3);
  const W = stage.W - (stage.tall ? 120 : 140);
  const H = stage.sh * (stage.tall ? 0.7 : 0.78);
  const left = (stage.W - W) / 2;
  const top = stage.top + (stage.sh - H) / 2 + (stage.tall ? 30 : 10);
  const pr = ramp(t, rise, rise + 0.5);
  const pf = ramp(t, follow, follow + 0.6);
  const src = lerp(ex.source[0], ex.source[1], pr);
  const sto = lerp(ex.store[0], ex.store[1], pf);
  const lo = ex.source[0] - 0.6;
  const hi = ex.store[1] + 0.5;
  const yOf = (v: number) => top + H * 0.82 - ((v - lo) / (hi - lo)) * H * 0.64;
  const drawn = ramp(t, 0.05, 0.7);
  const xs = [0, 0.3, 0.42, 0.7, 1].map((f) => left + 60 + f * (W - 120));
  const srcPts = [ex.source[0], ex.source[0], src, src, src];
  const stoPts = [ex.store[0], ex.store[0], ex.store[0] + (sto - ex.store[0]), sto, sto];
  const path = (vals: number[]) => vals.map((v, i) => `${i ? 'L' : 'M'} ${xs[i]} ${yOf(v)}`).join(' ');
  const band = `${path(stoPts)} L ${xs[4]} ${yOf(srcPts[4])} ${[...srcPts].reverse().map((v, i) => `L ${xs[4 - i]} ${yOf(v)}`).join(' ')} Z`;
  const bandP = ramp(t, fixed - 0.3, fixed + 0.2);
  const len = W * 1.4;
  return (
    <>
      <div style={{position: 'absolute', left, top, width: W, height: H, borderRadius: 40 * k, background: P.glass, boxShadow: `inset 0 0 0 1.5px ${P.glassEdge}, 0 30px 70px rgba(0,0,0,0.5)`, opacity: ramp(t, 0, 0.3)}} />
      <Chip x={left + W - 40} y={top + 56 * k} text={ex.item} icon="sports-esports-rounded" p={ramp(t, 0.1, 0.4)} size={30 * k + 4} anchor="right" />
      <Chip x={left + 40} y={top + 56 * k} text={ex.label} p={ramp(t, 0.1, 0.4)} size={28 * k + 4} tone="amber" anchor="left" />
      <svg width={stage.W} height={stage.H} style={{position: 'absolute', inset: 0}}>
        <defs>
          <linearGradient id="pulse-band" x1="0" x2="1">
            <stop offset="0" stopColor={P.cyan} stopOpacity={0.15} />
            <stop offset="1" stopColor={P.blue} stopOpacity={0.4} />
          </linearGradient>
        </defs>
        <path d={band} fill="url(#pulse-band)" opacity={0.25 + bandP * 0.75} />
        <path d={path(srcPts)} fill="none" stroke="rgba(220,230,247,0.75)" strokeWidth={6 * k + 2} strokeLinejoin="round" strokeDasharray={`${len * drawn} ${len}`} />
        <path d={path(stoPts)} fill="none" stroke={P.sky} strokeWidth={8 * k + 2} strokeLinejoin="round" strokeDasharray={`${len * drawn} ${len}`} style={{filter: 'drop-shadow(0 0 12px rgba(85,182,255,0.8))'}} />
        <circle cx={xs[4]} cy={yOf(src)} r={12 * k + 4} fill={P.silver} opacity={drawn} />
        <circle cx={xs[4]} cy={yOf(sto)} r={14 * k + 4} fill={P.sky} opacity={drawn} />
      </svg>
      {[
        {v: src, y: yOf(src) + 74 * k + 16, label: 'سعر المصدر', color: P.silver, at: 0.3},
        {v: sto, y: yOf(sto) - 54 * k - 14, label: 'سعر متجرك', color: P.sky, at: 0.3},
      ].map((r) => (
        <div key={r.label} style={{position: 'absolute', left: xs[4] + 20 - (stage.tall ? 380 : 330) * (k + 0.1), top: r.y - 44 * k - 10, width: (stage.tall ? 340 : 290) * (k + 0.1), display: 'flex', justifyContent: 'flex-end', alignItems: 'baseline', gap: 14 * k, opacity: ramp(t, r.at, r.at + 0.3)}}>
          <span dir="rtl" lang="ar" style={{fontFamily: BODY, fontWeight: 600, fontSize: 28 * k + 4, color: P.dim}}>{r.label}</span>
          <span style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 58 * k + 6, color: r.color}}>{money(r.v)}$</span>
        </div>
      ))}
      {pr > 0 && pr < 1 ? <Ring x={xs[2]} y={yOf(src)} t={t} at={rise} r={120} color={P.amber} d={0.6} /> : null}
      <Chip x={(xs[2] + xs[4]) / 2} y={(yOf(src) + yOf(sto)) / 2} text="هامش ربحك ثابت" icon="lock" p={bandP} size={32 * k + 4} tone="solid" />
    </>
  );
};

