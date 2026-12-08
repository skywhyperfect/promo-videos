import React from 'react';
import { Composition } from 'remotion';
import { C, Promo, TOTAL } from './Promo';
import { Clip, CLIP_TOTAL, ClipProps } from './Clip';
const CLIPS: ClipProps[] = [
  { q: ['Кто в чате', 'главный', 'болтун?'], shot: 'shots/s2.png', bg: C.gold, fg: C.ink },
  { q: ['Кто отвечает', 'через 4 часа?'], shot: 'shots/s4.png', bg: C.mint, fg: C.em },
  { q: ['Кто пишет', 'в три ночи?'], shot: 'shots/s6.png', bg: C.gold, fg: C.ink },
  { q: ['Кто говорит', 'в пустоту?'], shot: 'shots/s11.png', bg: C.mint, fg: C.em },
];
export const Root: React.FC = () => (
  <>
    <Composition id="Promo" component={Promo} durationInFrames={TOTAL} fps={30} width={1080} height={1920} defaultProps={{ sfx: true, song: false }} />
    {CLIPS.map((c, i) => <Composition key={i} id={`Clip${i + 1}`} component={Clip} durationInFrames={CLIP_TOTAL} fps={30} width={1080} height={1920} defaultProps={{ ...c, sfx: true, song: false }} />)}
  </>
);
