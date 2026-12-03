import React from 'react';
import {Img, staticFile} from 'remotion';
import {Ico} from '../../components/Ico';
import {Avatar, Chip, Phone, PixelBurst, Ring} from '../Devices';
import {BODY, DISPLAY, GRAD, P, lerp, pop, ramp, rnd} from '../tokens';
import type {ModeProps} from './open';

/** p11 — any product source plugs into the store; a 24-hour ring; nothing extra to pay. No source is named. */
export const Sources: React.FC<ModeProps> = ({stage, c}) => {
  const {t, data, at, abs} = c;
  const s = data.store as {name: string; initial: string};
  const k = stage.tall ? 1 : 0.66;
  const cx = stage.W / 2;
  const cy = stage.cy - (stage.tall ? 60 : 30);
  const any = at('أيّ', 1.2);
  const day = at('أربعة', 2.9);
  const free = at('إضافي', 5.4);
  const R = stage.sh * 0.31;
  const n = 6;
  const ring = ramp(t, day, day + 1.6);
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
        const x = cx + Math.cos(a) * R;
        const y = cy + Math.sin(a) * R * 0.92;
        const at0 = (i === 0 ? 0.25 : any) + (i === 0 ? 0 : (i - 1) * 0.2);
        const p = pop(t, at0, 0.45);
        if (p <= 0) return null;
        const plug = ramp(t, at0 + 0.25, at0 + 0.6);
        return (
          <React.Fragment key={i}>
            <svg width={stage.W} height={stage.H} style={{position: 'absolute', inset: 0}}>
              <line x1={x} y1={y} x2={lerp(x, cx, plug)} y2={lerp(y, cy, plug)} stroke={P.sky} strokeOpacity={0.5} strokeWidth={4} />
              {plug >= 1 ? <line x1={x} y1={y} x2={cx} y2={cy} stroke={P.cyan} strokeWidth={4} strokeDasharray="8 26" strokeDashoffset={-abs * 3} /> : null}
            </svg>
            <div style={{position: 'absolute', left: x - 82 * k, top: y - 82 * k, width: 164 * k, height: 164 * k, borderRadius: 40 * k, background: P.glass, boxShadow: `inset 0 0 0 2px ${plug >= 1 ? P.sky : 'rgba(150,190,255,0.35)'}, 0 16px 40px rgba(0,0,0,0.45)`, display: 'grid', placeItems: 'center', opacity: Math.min(1, p * 1.3), scale: String(lerp(0.6, 1, Math.min(1.1, p)))}}>
              <Ico name={['inventory-2-rounded', 'storefront-rounded', 'cloud', 'hub', 'dns', 'api-rounded'][i]} size={78 * k} color={plug >= 1 ? P.cyan : P.dim} />
            </div>
            <PixelBurst x={cx} y={cy} t={t} at={at0 + 0.6} n={8} spread={120 * k} />
          </React.Fragment>
        );
      })}
      <svg width={stage.W} height={stage.H} style={{position: 'absolute', inset: 0}}>
        <circle cx={cx} cy={cy} r={170 * k} fill="none" stroke="rgba(150,190,255,0.15)" strokeWidth={14 * k} />
        <circle cx={cx} cy={cy} r={170 * k} fill="none" stroke="url(#pulse-ring)" strokeWidth={14 * k} strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 170 * k * ring} 9999`} transform={`rotate(-90 ${cx} ${cy})`} />
        <defs>
          <linearGradient id="pulse-ring" x1="0" x2="1">
            <stop offset="0" stopColor={P.cyan} />
            <stop offset="1" stopColor={P.blue} />
          </linearGradient>
        </defs>
      </svg>
      <Avatar x={cx} y={cy - (ring > 0 ? 34 * k : 0)} s={(ring > 0 ? 120 : 170) * k} letter={s.initial} ring={ramp(t, 0.1, 0.8)} />
      {ring > 0 ? (
        <div style={{position: 'absolute', left: cx - 150 * k, top: cy + 40 * k, width: 300 * k, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 10 * k, opacity: ramp(t, day, day + 0.3)}}>
          <span style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 64 * k, color: P.white}}>24</span>
          <span dir="rtl" lang="ar" style={{fontFamily: BODY, fontWeight: 700, fontSize: 30 * k, color: P.dim}}>ساعة</span>
        </div>
      ) : null}
      <Chip x={cx} y={stage.bottom - (stage.tall ? 30 : 10)} text="0$ إضافي" icon="savings-rounded" p={ramp(t, free, free + 0.3)} size={stage.tall ? 46 : 34} tone="solid" />
      <Ring x={cx} y={stage.bottom - (stage.tall ? 30 : 10)} t={t} at={free + 0.1} r={300} d={0.7} />
    </>
  );
};

/** p12 — the panel in your pocket: orders, profits, customers, coupons, each on its word. */
export const Panel: React.FC<ModeProps> = ({stage, c}) => {
  const {t, data, at} = c;
  const screens = (data.screens as string[]) ?? [];
  const labels = (data.labels as string[]) ?? [];
  const times = [at('الطلبات', 1.6), at('الأرباح', 2.4), at('العملاء', 3.3), at('والكوبونات', 3.9)];
  const pocket = at('موبايلك', 4.8);
  let mix = 0;
  times.slice(1).forEach((x) => (mix += ramp(t, x - 0.1, x + 0.15)));
  const h = stage.sh * (stage.tall ? 0.86 : 0.92) * lerp(1, 1.04, ramp(t, pocket, pocket + 0.5));
  const x = stage.tall ? stage.W * 0.42 : stage.W * 0.36;
  const y = stage.cy;
  const e = pop(t, 0.0, 0.55);
  const tilt = lerp(-12, 0, ramp(t, pocket, pocket + 0.5));
  const active = times.filter((x) => t >= x - 0.1).length - 1;
  const listX = stage.tall ? stage.W - 70 : stage.W - 60;
  return (
    <>
      <Phone x={lerp(stage.W + 300, x, e)} y={y} h={h} ry={tilt} screens={screens} mix={Math.min(3, mix)} glow={1} />
      {labels.map((l, i) => {
        const p = ramp(t, times[i] - 0.1, times[i] + 0.2);
        const on = i === active;
        return (
          <Chip key={i} x={listX} y={y - (stage.tall ? 240 : 170) + i * (stage.tall ? 160 : 115)} text={l} icon={['receipt-long-rounded', 'monitoring-rounded', 'group-rounded', 'sell'][i]} p={Math.max(p, 0)} size={stage.tall ? 36 : 28} tone={on ? 'solid' : 'blue'} anchor="right" />
        );
      })}
      <Chip x={x} y={stage.tall ? stage.top + 10 : stage.top + 24} text="لوحة إدارة ذكية" icon="dashboard-rounded" p={ramp(t, 0.2, 0.5) * (1 - ramp(t, times[0] - 0.2, times[0]))} size={stage.tall ? 34 : 26} />
    </>
  );
};

/** p13 — support, around the clock, seven days. */
export const Support: React.FC<ModeProps> = ({stage, c}) => {
  const {t, at, abs} = c;
  const k = stage.tall ? 1 : 0.72;
  const days = at('سبعة', 2.3);
  const cx = stage.W / 2;
  const cy = stage.cy - (stage.tall ? 120 : 30);
  const e = pop(t, 0.05, 0.6);
  const names = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
  const R = 330 * k;
  return (
    <>
      <svg width={stage.W} height={stage.H} style={{position: 'absolute', inset: 0}}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="rgba(150,190,255,0.14)" strokeWidth={3} />
        {Array.from({length: 48}, (_, i) => {
          const a = (i / 48) * Math.PI * 2;
          const lit = (abs * 1.2 + i * 7.5) % 360 < 60;
          return <line key={i} x1={cx + Math.cos(a) * (R - 14)} y1={cy + Math.sin(a) * (R - 14)} x2={cx + Math.cos(a) * (R + (i % 4 ? 0 : 10))} y2={cy + Math.sin(a) * (R + (i % 4 ? 0 : 10))} stroke={lit ? P.cyan : 'rgba(150,190,255,0.35)'} strokeWidth={i % 4 ? 3 : 5} />;
        })}
        <circle cx={cx + Math.cos(abs / 12) * R} cy={cy + Math.sin(abs / 12) * R} r={12} fill={P.cyan} style={{filter: 'drop-shadow(0 0 12px #38E1FF)'}} />
      </svg>
      <div style={{position: 'absolute', left: cx - 400, top: cy - 160 * k, width: 800, height: 320 * k, display: 'grid', placeItems: 'center', opacity: Math.min(1, e * 1.4)}}>
        <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 250 * k, lineHeight: 1, backgroundImage: GRAD, WebkitBackgroundClip: 'text', color: 'transparent', scale: String(lerp(0.7, 1, Math.min(1, e))), filter: 'drop-shadow(0 0 40px rgba(47,107,255,0.6))'}}>24/7</div>
      </div>
      <div dir="rtl" lang="ar" style={{position: 'absolute', left: 40, right: 40, top: cy + R + 50 * k, display: 'flex', justifyContent: 'center', gap: 14 * k}}>
        {names.map((d, i) => {
          const p = ramp(t, days + i * 0.08, days + 0.2 + i * 0.08);
          return (
            <div key={d} style={{padding: `${12 * k}px ${16 * k}px`, borderRadius: 18 * k, fontFamily: BODY, fontWeight: 700, fontSize: 24 * k, color: p > 0.5 ? '#fff' : P.dim, background: p > 0.5 ? 'rgba(47,107,255,0.55)' : 'rgba(17,32,72,0.5)', boxShadow: `inset 0 0 0 1.5px ${p > 0.5 ? P.sky : 'rgba(150,190,255,0.25)'}`, opacity: 0.4 + 0.6 * ramp(t, 0.2, 0.6)}}>
              {d}
            </div>
          );
        })}
      </div>
      <Chip x={cx} y={cy - R - 40 * k} text="أهلاً! كيف فينا نساعدك؟" icon="support-agent-rounded" p={ramp(t, 0.5, 0.9)} size={stage.tall ? 34 : 26} />
    </>
  );
};

const FEATURES = ['send-rounded', 'android', 'language', 'rocket-launch-rounded', 'auto-awesome-rounded', 'account-balance-wallet', 'verified-rounded', 'radar', 'trending-up-rounded', 'power-plug', 'dashboard-rounded', 'support-agent-rounded'];

/** p14 — everything gathers into one price. */
export const Price: React.FC<ModeProps> = ({stage, c}) => {
  const {t, at} = c;
  const k = stage.tall ? 1 : 0.7;
  const gather = at('استضافة', 1.15);
  const hit = at('بعشرين', 2.38);
  const month = at('بالشهر', 3.2);
  const cx = stage.W / 2;
  const cy = stage.cy - (stage.tall ? 60 : 20);
  const g = ramp(t, gather, hit - 0.2);
  const big = pop(t, hit, 0.5);
  return (
    <>
      {FEATURES.map((name, i) => {
        const a = (i / FEATURES.length) * Math.PI * 2 + t * 0.6;
        const R = (stage.tall ? 400 : 300) * (1 - g);
        const p = ramp(t, i * 0.05, 0.3 + i * 0.05);
        const x = cx + Math.cos(a) * R;
        const y = cy + Math.sin(a) * R * (stage.tall ? 1.15 : 1);
        const s = 120 * k * (1 - g * 0.6);
        if (g >= 1) return null;
        return (
          <div key={name} style={{position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: s * 0.28, background: P.glass, boxShadow: `inset 0 0 0 1.5px ${P.glassEdge}, 0 0 30px rgba(47,107,255,0.3)`, display: 'grid', placeItems: 'center', opacity: p * (1 - g * 0.8)}}>
            <Ico name={name} size={s * 0.55} color={i % 2 ? P.sky : P.cyan} />
          </div>
        );
      })}
      <Ring x={cx} y={cy} t={t} at={hit} r={520 * k} d={0.8} />
      <Ring x={cx} y={cy} t={t} at={hit + 0.12} r={380 * k} color={P.cyan} d={0.8} />
      <PixelBurst x={cx} y={cy} t={t} at={hit} n={26} spread={460 * k} />
      {big > 0 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: cy - 230 * k, height: 460 * k, display: 'grid', placeItems: 'center'}}>
          <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 400 * k, lineHeight: 1, backgroundImage: GRAD, WebkitBackgroundClip: 'text', color: 'transparent', scale: String(lerp(1.6, 1, Math.min(1, big)) * (big > 1 ? big : 1)), opacity: Math.min(1, big * 2), filter: 'drop-shadow(0 0 60px rgba(47,107,255,0.7))'}}>20$</div>
        </div>
      ) : null}
      <div dir="rtl" lang="ar" style={{position: 'absolute', left: 0, right: 0, top: cy + 210 * k, textAlign: 'center', fontFamily: DISPLAY, fontWeight: 800, fontSize: 70 * k, color: P.white, opacity: ramp(t, month, month + 0.25)}}>
        شهرياً
      </div>
      <div dir="rtl" lang="ar" style={{position: 'absolute', left: 0, right: 0, top: cy + 310 * k, textAlign: 'center', fontFamily: BODY, fontWeight: 600, fontSize: 36 * k, color: P.dim, opacity: ramp(t, month + 0.2, month + 0.5)}}>
        استضافة + كل الميزات
      </div>
    </>
  );
};

/** p15 — no first payment, no fees on new features or sources. */
export const Free: React.FC<ModeProps> = ({stage, c}) => {
  const {t, data, at} = c;
  const badges = (data.badges as string[]) ?? [];
  const k = stage.tall ? 1 : 0.72;
  const times = [0.0, at('وبلا', 1.1), at('ميزة', 2.2)];
  const cx = stage.W / 2;
  const top = stage.top + (stage.tall ? 120 : 40);
  const step = stage.tall ? 280 : 200;
  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, top: top - (stage.tall ? 70 : 30), textAlign: 'center', fontFamily: DISPLAY, fontWeight: 900, fontSize: 90 * k, backgroundImage: GRAD, WebkitBackgroundClip: 'text', color: 'transparent', opacity: 0.9}}>
        20$
      </div>
      {badges.map((b, i) => {
        const p = ramp(t, times[i], times[i] + 0.22);
        const y = top + 110 * k + i * step;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: cx - 420 * k, top: y, width: 840 * k, height: 170 * k, opacity: Math.min(1, p * 1.4), clipPath: `inset(0 0 0 ${(1 - p) * 100}%)`}}>
              <div dir="rtl" lang="ar" style={{height: '100%', display: 'flex', alignItems: 'center', gap: 30 * k, padding: `0 ${44 * k}px`, borderRadius: 50 * k, background: i === 2 ? GRAD : P.glass, boxShadow: `inset 0 0 0 2px ${i === 2 ? 'rgba(255,255,255,0.35)' : P.glassEdge}, 0 24px 50px rgba(0,0,0,0.45)`}}>
                <div style={{width: 96 * k, height: 96 * k, borderRadius: '50%', background: i === 2 ? 'rgba(255,255,255,0.2)' : 'rgba(34,197,94,0.18)', display: 'grid', placeItems: 'center', flex: 'none'}}>
                  <Ico name={i === 2 ? 'all-inclusive' : 'block'} size={58 * k} color={i === 2 ? '#fff' : P.green} />
                </div>
                <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 56 * k, color: '#fff', whiteSpace: 'nowrap'}}>{b}</div>
              </div>
            </div>
            <Ring x={cx} y={y + 85 * k} t={t} at={times[i] + 0.15} r={480 * k} d={0.6} />
          </React.Fragment>
        );
      })}
    </>
  );
};

/** p16 — order your store: the logo, the two real handles, one button. */
export const Cta: React.FC<ModeProps> = ({stage, c}) => {
  const {t, data, abs} = c;
  const k = stage.tall ? 1 : 0.62;
  const cx = stage.W / 2;
  const logo = (stage.tall ? 520 : 330);
  const ly = stage.top + logo / 2 - (stage.tall ? 10 : 20);
  const e = pop(t, 0.0, 0.6);
  const rows: Array<[string, string, string]> = [
    ['send-rounded', 'تلغرام', data.telegram as string],
    ['chat-rounded', 'واتساب', data.whatsapp as string],
  ];
  const listTop = ly + logo / 2 + (stage.tall ? 10 : 0);
  const breathe = 0.5 + 0.5 * Math.sin(abs / 9);
  const btnY = listTop + (stage.tall ? 330 : 215);
  return (
    <>
      <div style={{position: 'absolute', left: cx - logo / 2, top: ly - logo / 2, width: logo, height: logo, opacity: Math.min(1, e * 1.5), scale: String(lerp(0.85, 1, Math.min(1, e))), WebkitMaskImage: 'radial-gradient(closest-side, #000 72%, transparent 100%)', maskImage: 'radial-gradient(closest-side, #000 72%, transparent 100%)'}}>
        <Img src={staticFile(data.logo as string)} style={{width: '100%', height: '100%'}} />
      </div>
      {rows.map(([icon, label, value], i) => {
        const p = ramp(t, 0.35 + i * 0.25, 0.7 + i * 0.25);
        const y = listTop + i * (stage.tall ? 140 : 95);
        return (
          <div key={label} style={{position: 'absolute', left: cx - 430 * k, top: y, width: 860 * k, height: 116 * k, opacity: Math.min(1, p * 1.4), clipPath: `inset(0 0 0 ${(1 - p) * 100}%)`}}>
            <div dir="rtl" lang="ar" style={{height: '100%', display: 'flex', alignItems: 'center', gap: 26 * k, padding: `0 ${34 * k}px`, borderRadius: 34 * k, background: P.glass, boxShadow: `inset 0 0 0 1.5px ${P.glassEdge}, 0 18px 40px rgba(0,0,0,0.45)`}}>
              <div style={{width: 76 * k, height: 76 * k, borderRadius: 22 * k, background: GRAD, display: 'grid', placeItems: 'center', flex: 'none'}}>
                <Ico name={icon} size={44 * k} color="#fff" />
              </div>
              <div style={{fontFamily: BODY, fontWeight: 600, fontSize: 32 * k, color: P.dim}}>{label}</div>
              <div dir="ltr" style={{marginRight: 'auto', fontFamily: DISPLAY, fontWeight: 800, fontSize: 52 * k, color: '#fff'}}>{value}</div>
            </div>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: cx - 330 * k, top: btnY, width: 660 * k, height: 124 * k, opacity: ramp(t, 0.9, 1.2)}}>
        <div style={{position: 'absolute', inset: -14 * breathe, borderRadius: 999, background: 'rgba(47,107,255,0.25)', filter: 'blur(14px)'}} />
        <div dir="rtl" lang="ar" style={{position: 'absolute', inset: 0, borderRadius: 999, background: GRAD, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20 * k, fontFamily: DISPLAY, fontWeight: 900, fontSize: 52 * k, color: '#fff', boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.35), 0 20px 50px rgba(47,107,255,0.45)'}}>
          <Ico name="storefront-rounded" size={56 * k} color="#fff" />
          {data.button as string}
        </div>
      </div>
      <div dir="rtl" lang="ar" style={{position: 'absolute', left: 0, right: 0, top: btnY + 140 * k, textAlign: 'center', fontFamily: BODY, fontWeight: 700, fontSize: 36 * k, color: P.silver, opacity: ramp(t, 1.2, 1.5)}}>
        {data.price as string} · بلا دفعة أولى
      </div>
      {Array.from({length: 10}, (_, i) => {
        const x = (rnd(i, 21) * stage.W + abs * (1 + rnd(i, 22) * 2)) % stage.W;
        const y = stage.top + rnd(i, 23) * stage.sh;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 12, height: 12, borderRadius: 3, background: P.blue, opacity: 0.25 + 0.3 * Math.sin(abs / 10 + i)}} />;
      })}
    </>
  );
};

