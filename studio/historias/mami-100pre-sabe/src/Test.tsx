import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Defs, W, H} from './kit';
import {Person, EL, NINO, MAMA, CARMEN, ELLA} from './person';

export const Test: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  return (
    <AbsoluteFill style={{background: '#1b2546'}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <Defs />
        <g transform="translate(270 500) scale(1.1)"><Person look={EL} t={t} pose={{smile: 0.4, lookX: 0.3}} light={{side: -1, rim: '#8fb3ff', rimAmt: 0.6}} /></g>
        <g transform="translate(780 500) scale(1.1)"><Person look={CARMEN} t={t} seed={2} pose={{smile: 0.6, browR: 0.8, turn: -0.4}} light={{side: 1}} /></g>
        <g transform="translate(270 1250) scale(1.1)"><Person look={MAMA} t={t} seed={3} pose={{smile: 0.5, eyeClose: 0.35}} /></g>
        <g transform="translate(780 1250) scale(1.1)"><Person look={ELLA} t={t} seed={4} pose={{smile: 0.8, open: 0.5, turn: 0.3}} /></g>
        <g transform="translate(540 1650) scale(1.0)"><Person look={NINO} t={t} seed={5} pose={{smile: 0.3, open: 0.6, brow: 0.6}} /></g>
        <g transform="translate(140 1650) scale(0.8)"><Person look={EL} t={t} seed={6} pose={{view: 'back'}} /></g>
        <g transform="translate(940 1650) scale(0.8)"><Person look={MAMA} t={t} seed={7} pose={{view: 'back'}} /></g>
      </svg>
    </AbsoluteFill>
  );
};
