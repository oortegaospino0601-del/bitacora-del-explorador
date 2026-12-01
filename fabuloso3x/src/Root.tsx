import React from 'react';
import {Composition} from 'remotion';
import {Video} from './Video';
import {tl, FPS} from './anim';

export const Root: React.FC = () => (
  <Composition id="Fabuloso3X" component={Video} width={1080} height={1920} fps={FPS} durationInFrames={tl.frames} />
);
