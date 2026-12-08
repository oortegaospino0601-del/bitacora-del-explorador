import React from 'react';
import timings from '../../../ganas/timings.json';
import {Mesa} from './Mesa';
import {Cuarto} from './Room';
import {ChatShot, DedoShot, LiveShot, TypingShot} from './PhoneShots';
import {Antes, Piense, Ruptura} from './Memories';

type L = {id: string; start: number; end: number; words: {w: string; start: number; end: number}[]};
const LINES = (timings as {lines: L[]}).lines;
export const TOTAL_S = (timings as {total: number}).total;
const line = (id: string) => LINES.find((l) => l.id === id)!;
const word = (id: string, w: string, nth = 0) => {
  const ws = line(id).words.filter((x) => x.w.toLowerCase().replace(/[^a-záéíóúñü]/gi, '') === w);
  return (ws[nth] ?? line(id).words[0]).start;
};

export type Trans = 'none' | 'bloom' | 'blurFade' | 'wave' | 'rack' | 'swipeUp' | 'rotateZoom' | 'iris' | 'slideDown';
export type Scene = {id: string; from: number; to: number; tin?: Trans; tdur?: number; render: (t: number) => React.ReactNode};

const callAt = word('antes', 'llamadas') - 0.15;
const crackAt = line('ruptura').start;
const memo = line('memoria').start - 0.35;
const esc = line('escribe').start - 0.25;
const live = line('live').start - 0.3;
const piense = line('piense').start - 0.3;
const dedo = line('dedo').start - 0.25;
const porque = word('dedo', 'porque') - 0.2;
const fin = line('vibra').start - 0.2;

export const KEYS = {callAt, crackAt, memo, esc, live, piense, dedo, porque, fin};

export const SCENES: Scene[] = [
  {id: 'hook', from: 0, to: 3.85, render: (t) => <Mesa t={t} mode="hook" start={0} />},
  {id: 'cuarto', from: 3.45, to: 9.0, tin: 'bloom', tdur: 0.4, render: (t) => <Cuarto t={t} start={3.45} mode="cuarto" dur={9.0 - 3.45} />},
  {id: 'chat', from: 8.8, to: 12.4, tin: 'blurFade', tdur: 0.25, render: (t) => <ChatShot t={t} start={8.8} dur={12.4 - 8.8} />},
  {id: 'antes', from: 12.0, to: crackAt + 0.75, render: (t) => <Antes t={t} start={12.0} dur={crackAt + 0.75 - 12} callAt={callAt} crackAt={crackAt} />},
  {
    id: 'ruptura',
    from: crackAt + 0.45,
    to: memo + 0.55,
    render: (t) => <Ruptura t={t} start={crackAt + 0.45} dur={memo + 0.55 - crackAt - 0.45} k={{palabras: word('ruptura', 'palabras'), puerta: word('ruptura', 'una') - 0.1, silencio: word('ruptura', 'y', 0) - 0.1}} />,
  },
  {id: 'memoria', from: memo, to: esc + 0.45, tin: 'wave', tdur: 0.6, render: (t) => <Cuarto t={t} start={memo} mode="cara" dur={esc + 0.45 - memo} />},
  {
    id: 'typing',
    from: esc,
    to: live + 0.45,
    tin: 'rack',
    tdur: 0.45,
    render: (t) => (
      <TypingShot
        t={t}
        start={esc}
        dur={live + 0.45 - esc}
        k={{esc: word('escribe', 'escribe'), borra: word('escribe', 'borra'), vuelve: word('escribe', 'vuelve'), otro: line('otro').start, arrep: word('otro', 'arrepiente'), end: line('otro').end}}
      />
    ),
  },
  {id: 'live', from: live, to: piense + 0.5, tin: 'swipeUp', tdur: 0.45, render: (t) => <LiveShot t={t} start={live} dur={piense + 0.5 - live} />},
  {id: 'piense', from: piense, to: dedo + 0.5, tin: 'rotateZoom', tdur: 0.5, render: (t) => <Piense t={t} start={piense} dur={dedo + 0.5 - piense} llame={word('piense', 'que', 1)} />},
  {id: 'dedo', from: dedo, to: porque + 0.5, tin: 'iris', tdur: 0.5, render: (t) => <DedoShot t={t} start={dedo} dur={porque + 0.5 - dedo} />},
  {id: 'reflejo', from: porque, to: fin + 0.4, tin: 'blurFade', tdur: 0.5, render: (t) => <Cuarto t={t} start={porque} mode="reflejo" dur={fin + 0.4 - porque} />},
  {
    id: 'final',
    from: fin,
    to: TOTAL_S + 1,
    tin: 'slideDown',
    tdur: 0.4,
    render: (t) => <Mesa t={t} mode="final" start={fin} lampAt={word('vibra', 'apaga') + 0.35 - fin} ringAt={word('vibra', 'vibra') - 0.05 - fin} />,
  },
];

export const CTA = {start: line('cta').start - 0.1, entra: word('cta', 'entra'), comenta: word('cta', 'comenta'), sera: line('sera').start};
