import React from 'react';
import { Composition } from 'remotion';
import { C, Promo, TOTAL } from './Promo';
import { Clip, CLIP_TOTAL, ClipProps } from './Clip';
const CLIPS: ClipProps[] = [
  { q: ['Сколько ты', 'потратил', 'за 2026?'], shot: 'shots/s1.png', bg: C.em, fg: C.gold },
  { q: ['Сколько это', 'в донерах?'], shot: 'shots/s2.png', bg: C.gold, fg: C.ink },
  { q: ['На что уходят', 'все деньги?'], shot: 'shots/s3.png', bg: C.wine, fg: C.mint },
  { q: ['Какой у тебя', 'финансовый', 'диагноз?'], shot: 'shots/s8.png', bg: C.gold, fg: C.ink },
];
export const Root: React.FC = () => (
  <>
    <Composition id="Promo" component={Promo} durationInFrames={TOTAL} fps={30} width={1080} height={1920} defaultProps={{ sfx: true, song: false }} />
    {CLIPS.map((c, i) => <Composition key={i} id={`Clip${i + 1}`} component={Clip} durationInFrames={CLIP_TOTAL} fps={30} width={1080} height={1920} defaultProps={{ ...c, sfx: true, song: false }} />)}
  </>
);
