// Короткий ролик: вопрос → одна карточка → ссылка. ~8,7 с, по битам «Буш» с начала трека.
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { EASE, mix, ramp } from './Polish';
import { beatF, clamp01, Outro, Phone, Title, useFonts } from './Promo';

export type ClipProps = { q: string[]; shot: string; bg: string; fg: string; sfx?: boolean; song?: boolean };
const IN = beatF(6), OUT = beatF(14);
export const CLIP_TOTAL = beatF(20);

const Ask: React.FC<ClipProps> = ({ q, shot, bg, fg }) => {
  const f = useCurrentFrame();
  const up = ramp(f, IN - 4, 16, EASE.snappy);
  const drift = ramp(f, IN, OUT - IN, EASE.smooth);
  // вопрос крупно по центру, потом уезжает наверх, освобождая место телефону
  const lift = ramp(f, IN - 6, 14, EASE.snappy);
  return (
    <AbsoluteFill style={{ background: bg }}>
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${mix(560, 0, lift)}px) scale(${mix(1.25, 1, lift)})`, transformOrigin: '0 0' }}>
        <Title f={f} at={2} lines={q} color={fg} top={150} size={84} />
      </div>
      <Phone src={shot} y={mix(1500, -10, up)} rot={mix(6, 0, up)} scale={mix(1, 1.04, drift)} />
    </AbsoluteFill>
  );
};

export const Clip: React.FC<ClipProps> = (props) => {
  useFonts();
  const { sfx = true, song = false } = props;
  return (
    <AbsoluteFill style={{ background: props.bg }}>
      {song && <Audio src={staticFile('audio/song-preview.m4a')} volume={0.55} />}
      <Sequence from={0} durationInFrames={OUT}><Ask {...props} /></Sequence>
      <Sequence from={OUT} durationInFrames={CLIP_TOTAL - OUT}><Outro /></Sequence>
      {sfx && <Sequence from={IN - 9} durationInFrames={60}><Audio src={staticFile('audio/sfx/fs-855844.mp3')} volume={0.4} /></Sequence>}
      {sfx && <Sequence from={OUT - 5} durationInFrames={60}><Audio src={staticFile('audio/sfx/fs-855844.mp3')} volume={0.3} /></Sequence>}
    </AbsoluteFill>
  );
};
