import React from 'react';
import { Composition } from 'remotion';
import { C, Promo, TOTAL } from './Promo';
import { Clip, CLIP_TOTAL, ClipProps } from './Clip';
const CLIPS: ClipProps[] = [
  { q: ['Сколько часов', 'ты отдал', 'TikTok?'], shot: 'shots/s2.png', bg: C.blue, fg: '#fff' },
  { q: ['Во сколько ты', 'залипаешь?'], shot: 'shots/s4.png', bg: C.marker, fg: C.ink },
  { q: ['Сколько видео', 'ты посмотрел', 'за год?'], shot: 'shots/s1.png', bg: '#ff3d7f', fg: '#fff' },
  { q: ['Какой у тебя', 'TikTok-диагноз?'], shot: 'shots/s7.png', bg: C.marker, fg: C.ink },
];
export const Root: React.FC = () => (
  <>
    <Composition id="Promo" component={Promo} durationInFrames={TOTAL} fps={30} width={1080} height={1920} defaultProps={{ sfx: true, song: false }} />
    {CLIPS.map((c, i) => <Composition key={i} id={`Clip${i + 1}`} component={Clip} durationInFrames={CLIP_TOTAL} fps={30} width={1080} height={1920} defaultProps={{ ...c, sfx: true, song: false }} />)}
  </>
);
