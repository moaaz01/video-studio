import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {SceneProps} from '../film/types';
import {Caption} from '../pulse/Caption';
import {Cut, type CutName} from '../pulse/Cut';
import {Ground} from '../pulse/Ground';
import {Ai, TgApp, Web} from '../pulse/modes/surfaces';
import {Brand, Dms, Sleep, type ModeProps} from '../pulse/modes/open';
import {Pay, Reprice, Sham, Track} from '../pulse/modes/money';
import {Cta, Free, Panel, Price, Sources, Support} from '../pulse/modes/offer';
import {useClock, useStage} from '../pulse/tokens';

const MODES: Record<string, React.FC<ModeProps>> = {
  dms: Dms,
  sleep: Sleep,
  brand: Brand,
  tgapp: TgApp,
  web: Web,
  ai: Ai,
  pay: Pay,
  sham: Sham,
  track: Track,
  reprice: Reprice,
  sources: Sources,
  panel: Panel,
  support: Support,
  price: Price,
  free: Free,
  cta: Cta,
};

/**
 * Pulse — a one-take UI-film grammar (src/pulse). One beat = one spoken line of a
 * continuous take (scripts/vo_split.py): the scene owns its entrance cut, draws the shared
 * night, plays its mode on the line's word times, and keeps the line on screen as it is heard.
 */
export const Pulse: React.FC<SceneProps> = ({beat}) => {
  const stage = useStage();
  const c = useClock(beat);
  const mode = (c.data.mode as string) ?? 'brand';
  const Mode = MODES[mode] ?? Brand;
  const cut = ((c.data.cut as string) ?? 'pixel') as CutName;
  const origin: [number, number] = [stage.W / 2, stage.cy];
  return (
    <AbsoluteFill>
      <Cut name={cut} frame={c.frame} W={stage.W} H={stage.H} origin={origin}>
        <AbsoluteFill style={{overflow: 'hidden'}}>
          <Ground abs={c.abs} W={stage.W} H={stage.H} lift={mode === 'price' ? 0.6 : 0} />
          <Mode stage={stage} c={c} />
        </AbsoluteFill>
      </Cut>
      {/* the line sits above the cut and leaves the moment its beat ends: two lines never overlap */}
      <Caption words={c.words} t={c.t} stage={stage} emphasis={(c.data.emphasis as string[]) ?? []} opacity={c.frame < beat.dur ? 1 : 0} instant={beat.start === 0} />
    </AbsoluteFill>
  );
};
