import React from 'react';
import {Avatar, Chip, Laptop, Phone, PixelBurst, Ring} from '../Devices';
import {P, lerp, pop, ramp, type Stage} from '../tokens';
import type {ModeProps} from './open';

const phoneH = (stage: Stage, share = 0.86) => stage.sh * share;

/** p04 — inside Telegram, and an Android app with the store's name. */
export const TgApp: React.FC<ModeProps> = ({stage, c}) => {
  const {t, data, at} = c;
  const [mini, app] = (data.screens as string[]) ?? [];
  const labels = (data.labels as string[]) ?? [];
  const second = at('وتطبيق', 1.45);
  const h = phoneH(stage, stage.tall ? 0.8 : 0.84);
  const w = h / (844 / 390);
  const a = pop(t, 0.02, 0.55);
  const b = pop(t, second, 0.55);
  const pair = ramp(t, second - 0.1, second + 0.4);
  const ax = lerp(stage.W / 2, stage.W / 2 + w * 0.56, pair);
  const bx = lerp(stage.W + w, stage.W / 2 - w * 0.56, b);
  const y = stage.cy - (stage.tall ? 30 : 10);
  const iconT = second + 0.45;
  return (
    <>
      <Phone x={lerp(-w, ax, a)} y={y} h={h} ry={lerp(-28, pair ? 10 : -8, Math.max(a, pair) * 0.9)} screens={[mini]} glow={0.8} />
      {b > 0 ? <Phone x={bx} y={y + 20} h={h} ry={lerp(30, -10, b)} screens={[app]} glow={0.9} z={2} /> : null}
      <Chip x={ax} y={y - h / 2 - 34} text={labels[0] ?? ''} icon="send-rounded" p={ramp(t, 0.35, 0.7)} size={stage.tall ? 36 : 28} />
      <Chip x={bx} y={y + 20 + h / 2 + 40} text={labels[1] ?? ''} icon="android" p={ramp(t, second + 0.3, second + 0.65)} size={stage.tall ? 36 : 28} tone="green" />
      {t > iconT ? (
        <>
          <Avatar x={bx + w * 0.42} y={y + 20 - h / 2 + 10 + (1 - pop(t, iconT, 0.4)) * -120} s={118 * Math.max(0.7, stage.k)} letter="م" ring={ramp(t, iconT + 0.2, iconT + 0.8)} />
          <PixelBurst x={bx + w * 0.42} y={y + 20 - h / 2 + 10} t={t} at={iconT + 0.15} n={12} spread={150} />
        </>
      ) : null}
    </>
  );
};

/** p05 — a website and a landing page; then the four faces of one store. */
export const Web: React.FC<ModeProps> = ({stage, c}) => {
  const {t, data, at} = c;
  const screens = (data.screens as string[]) ?? [];
  const labels = (data.labels as string[]) ?? [];
  const landingAt = at('وصفحة', 1.5);
  const fanAt = at('للإعلان', 2.4) - 0.1;
  const lw = stage.tall ? 960 : 820;
  const l = pop(t, 0.0, 0.6);
  const fan = ramp(t, fanAt, fanAt + 0.45);
  const ly = lerp(stage.bottom + 300, stage.top + lw * 0.36 + (stage.tall ? 40 : 0), l);
  const ph = stage.tall ? 640 : 430;
  const lp = pop(t, landingAt, 0.5);
  // the fan: four phones in a row, each with its label
  const fanH = stage.tall ? 560 : 370;
  const gap = stage.W / 4.3;
  const slots = [0, 1, 2, 3].map((i) => ({x: stage.W / 2 + (1.5 - i) * gap, y: stage.tall ? stage.bottom - fanH / 2 - 60 : stage.bottom - fanH / 2 - 40}));
  return (
    <>
      <Laptop x={stage.W / 2} y={lerp(ly, ly - (stage.tall ? 70 : 60), fan)} w={lerp(lw, lw * 0.78, fan)} src={data.desk as string} rx={lerp(14, 0, l)} />
      <Chip x={stage.W / 2} y={ly - lw * 0.33 - 30} text={labels[0] ?? ''} icon="language" p={ramp(t, 0.3, 0.65) * (1 - fan)} size={stage.tall ? 34 : 28} />
      {[0, 1, 2, 3].map((i) => {
        const isLanding = i === 1;
        const enter = isLanding ? lp : pop(t, fanAt + i * 0.07, 0.45);
        if (enter <= 0) return null;
        const fromX = isLanding ? stage.W * 0.78 : slots[i].x;
        const fromY = isLanding ? ly + lw * 0.2 : stage.bottom + fanH;
        const x = lerp(isLanding ? lerp(stage.W + ph, fromX, enter) : slots[i].x, slots[i].x, fan);
        const y = lerp(isLanding ? fromY : lerp(fromY, slots[i].y, enter), slots[i].y, fan);
        const h = lerp(isLanding ? ph : fanH, fanH, fan);
        return (
          <React.Fragment key={i}>
            <Phone x={x} y={y} h={h} ry={isLanding ? lerp(-16, 0, fan) : 0} screens={[screens[i]]} glow={0.7} z={3} />
            <Chip x={x} y={y + h / 2 + 34} text={labels[i] ?? ''} p={ramp(t, fanAt + 0.25 + i * 0.06, fanAt + 0.55 + i * 0.06)} size={stage.tall ? 28 : 22} tone={i === 1 ? 'solid' : 'blue'} />
          </React.Fragment>
        );
      })}
      <Chip x={stage.W * 0.78} y={ly + lw * 0.2 - ph / 2 - 30} text={labels[1] ?? ''} icon="rocket-launch-rounded" p={ramp(t, landingAt + 0.25, landingAt + 0.6) * (1 - fan)} size={stage.tall ? 32 : 26} tone="solid" />
    </>
  );
};

/** p06 — the assistant answers, day and night. */
export const Ai: React.FC<ModeProps> = ({stage, c}) => {
  const {t, data, at} = c;
  const screens = (data.screens as string[]) ?? [];
  const chips = (data.chips as string[]) ?? [];
  const h = phoneH(stage, stage.tall ? 0.86 : 0.9);
  const w = h / (844 / 390);
  const s2 = at('بيردّ', 1.4);
  const s3 = at('ويحلّ', 2.6);
  const night = at('ليل', 3.4);
  const mix = ramp(t, s2, s2 + 0.25) + ramp(t, s3, s3 + 0.25);
  const x = stage.W / 2 + (stage.tall ? 0 : -150);
  const y = stage.cy;
  const e = pop(t, 0.0, 0.6);
  const side = stage.tall ? 0 : 1;
  const chipX = (i: number) => (side ? x + w / 2 + 40 : i % 2 ? x + w / 2 - 20 : x - w / 2 + 20);
  const chipY = (i: number) => (side ? y - 120 + i * 120 : y - h * 0.28 + i * h * 0.24);
  const times = [s2 + 0.2, s3 + 0.1, s3 + 0.6];
  const sun = ramp(t, night, night + 0.5);
  return (
    <>
      <Ring x={x} y={y} t={t} at={0.1} r={h * 0.7} d={1.2} />
      <Ring x={x} y={y} t={t} at={s2} r={h * 0.7} d={1.2} />
      <Phone x={x} y={lerp(y + 140, y, e)} h={h} o={Math.min(1, e * 1.4)} screens={screens} mix={Math.min(screens.length - 1, mix)} glow={1} />
      {chips.map((text, i) => (
        <Chip key={i} x={chipX(i)} y={chipY(i)} text={text} icon={['auto-awesome-rounded', 'receipt-long-rounded', 'account-balance-wallet'][i]} p={ramp(t, times[i], times[i] + 0.35)} size={stage.tall ? 32 : 26} anchor={side ? 'left' : i % 2 ? 'left' : 'right'} />
      ))}
      <Chip x={side ? x + w / 2 + 40 : x} y={side ? y + 260 : y - h / 2 - 40} text={sun > 0.5 ? 'نهاراً' : 'ليلاً'} icon={sun > 0.5 ? 'sunny-rounded' : 'bedtime-rounded'} p={ramp(t, night, night + 0.3)} size={stage.tall ? 32 : 26} tone="solid" anchor={side ? 'left' : 'center'} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1, height: 1, opacity: 0, color: P.sky}} />
    </>
  );
};
