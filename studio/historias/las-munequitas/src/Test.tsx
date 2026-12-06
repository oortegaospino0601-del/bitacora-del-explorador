import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Defs} from './kit';
import {Figure, ELLA, EL, BUENO, walkPose, dancePose} from './fig';
import {Doll} from './doll';

export const Test: React.FC = () => {
  const t = useCurrentFrame() / 30;
  return (
    <AbsoluteFill style={{background: '#f0b070'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <Defs />
        <g transform="translate(200 700)"><Figure look={ELLA} t={t} seed={1} pose={{face: {smile: 0.6, lookX: 0.5}}} light={{side: -1, rim: '#ffcf7a', rimAmt: 0.8}} /></g>
        <g transform="translate(540 700)"><Figure look={EL} t={t} seed={2} pose={{face: {smirk: 1, smile: 0.3, turn: -0.3}}} light={{side: 1, rim: '#6fdcff', rimAmt: 0.8}} /></g>
        <g transform="translate(880 700)"><Figure look={BUENO} t={t} seed={3} pose={{face: {smile: 0.8}}} /></g>
        <g transform="translate(200 1400)"><Figure look={ELLA} t={t} seed={1} pose={{...walkPose(t * 0.9), face: {smile: 0.3}}} /></g>
        <g transform="translate(540 1400)"><Figure look={EL} t={t} seed={2} pose={{...dancePose(t, 100, 'el'), face: {smirk: 1}}} /></g>
        <g transform="translate(880 1400)"><Figure look={ELLA} t={t} seed={1} pose={{...dancePose(t, 100, 'ella'), face: {smile: 0.8}}} /></g>
        <g transform="translate(560 1750) scale(1)">{(['feliz', 'timida', 'aburrida', 'inquieta', 'preocupada', 'llora', 'serena'] as const).map((m, i) => <g key={m} transform={`translate(${(i - 3) * 140} 0)`}><Doll t={t} mood={m} s={1.1} /></g>)}</g>
        <g transform="translate(540 1900)"><Figure look={ELLA} t={t} seed={1} pose={{back: true}} /></g>
      </svg>
    </AbsoluteFill>
  );
};
