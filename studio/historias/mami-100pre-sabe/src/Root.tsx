import React from 'react';
import {Composition} from 'remotion';
import {Test} from './Test';
import {Main, TOTAL} from './Main';

export const Root: React.FC = () => (
  <>
    <Composition id="Test" component={Test} width={1080} height={1920} fps={30} durationInFrames={60} />
    <Composition id="Cine" component={Main} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(TOTAL * 30)} />
  </>
);
