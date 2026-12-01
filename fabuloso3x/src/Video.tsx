import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {FPS, sec, tl, ease, scene} from './anim';
import {Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7} from './Scenes';
import {Clock, Subtitles, Hook, Claim, EndText, Light} from './UI';

const TOD: Record<number, string> = {1: 'morning', 2: 'morning', 3: 'noon', 4: 'sunset', 5: 'night', 6: 'dawn', 7: 'morning'};

export const Video: React.FC = () => {
  const f = useCurrentFrame();
  const sc = tl.scenes.find((s: any) => f < sec(s.end)) ?? tl.scenes[tl.scenes.length - 1];
  const s0 = sec(sc.start);
  const fr7 = sec(scene(7).freeze);
  const frozen = sc.n === 7 && f >= fr7;
  const fs = frozen ? fr7 : f;
  // entrada tipo "whip" en cada corte
  const k = sc.n === 1 ? 1 : ease(f, s0, s0 + 6, 0, 1);
  const whip = {transform: `translateX(${(1 - k) * 160}px)`, filter: k < 1 ? `blur(${(1 - k) * 10}px)` : undefined};
  const S = [null, Scene1, Scene2, Scene3, Scene4, Scene5, Scene6][sc.n] as any;
  const claimFrom = sec(scene(6).claim);
  const claimTo = sec(scene(6).end) - 1;
  const fz = frozen ? ease(f, fr7, fr7 + 8, 0, 1) : 0;
  return (
    <AbsoluteFill style={{background: '#111'}}>
      <AbsoluteFill style={whip}>
        <AbsoluteFill style={frozen ? {transform: `scale(${1 - 0.07 * fz}) rotate(${-2.5 * fz}deg)`, filter: `saturate(${1 - 0.25 * fz}) contrast(1.05)`, border: `${18 * fz}px solid #fff`, boxShadow: '0 30px 60px rgba(0,0,0,0.5)'} : undefined}>
          {sc.n === 7 ? <Scene7 f={fs} frozen={frozen} /> : <S f={f} />}
          <Light tod={TOD[sc.n]} />
        </AbsoluteFill>
      </AbsoluteFill>
      {/* destello al cambiar de escena y al congelar */}
      {sc.n !== 1 && <AbsoluteFill style={{background: '#fff', opacity: ease(f, s0, s0 + 5, 0.35, 0)}} />}
      {frozen && <AbsoluteFill style={{background: '#fff', opacity: ease(f, fr7, fr7 + 7, 0.9, 0)}} />}
      <Clock f={f} />
      <Hook f={f} />
      <Claim f={f} from={claimFrom} to={claimTo} />
      <EndText f={f} from={fr7 + 4} />
      <Subtitles f={f} />
      <Audio src={staticFile('mezcla.wav')} />
    </AbsoluteFill>
  );
};
