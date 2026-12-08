import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Ganas, TOTAL} from './Ganas';

const Root: React.FC = () => (
  <Composition id="Ganas" component={Ganas} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(TOTAL * 30)} />
);
registerRoot(Root);
