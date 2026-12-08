// Промо «Чек за TikTok» · 1080×1920 · 30fps · монтаж по сетке битов звука «Буш»
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import { EASE, mix, ramp } from './Polish';

// ───────── tokens сайта ─────────
export const C = { blue: '#2b3fff', deep: '#1a27b8', paper: '#f7f7f3', ink: '#18181a', marker: '#fff35c', soft: '#dfe3ff' };
export const DISPLAY = "'Unbounded', system-ui, sans-serif";
export const MONO = "'JetBrains Mono', ui-monospace, monospace";
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

if (typeof document !== 'undefined' && !document.getElementById('gf')) {
  const l = document.createElement('link');
  l.id = 'gf'; l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Unbounded:wght@600;800&family=JetBrains+Mono:wght@400;700;800&display=block';
  document.head.appendChild(l);
}
export const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([document.fonts.load(`800 40px Unbounded`), document.fonts.load(`400 20px "JetBrains Mono"`)])
      .then(() => document.fonts.ready).then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

// ───────── биты (139.67 BPM, фаза 0.105s; дроп = доля 16) ─────────
export const beatF = (n: number) => Math.round((0.105 + (n * 60) / 139.67) * 30);
const span = (a: number, b: number) => ({ from: a, dur: b - a });
export const SHOTS = {
  hook: span(0, beatF(6)),
  how: span(beatF(6), beatF(13)),
  count: span(beatF(13), beatF(16)),
  cards: span(beatF(16), beatF(30)),
  receipt: span(beatF(30), beatF(36)),
  outro: span(beatF(36), 540),
};
export const TOTAL = 540;
const CARD_CUTS = [16, 18, 20, 22, 24, 26, 28].map((b) => beatF(b) - beatF(16)); // s1..s7

// ───────── телефон ─────────
const SW = 600, SH = Math.round((600 * 2532) / 1170); // 1298
export const Phone: React.FC<{ src: string; y?: number; scale?: number; rot?: number; children?: React.ReactNode; pop?: number }> = ({ src, y = 0, scale = 1, rot = 0, children, pop = 1 }) => (
  <div style={{
    position: 'absolute', left: (1080 - SW) / 2 - 16, top: 500, width: SW + 32, height: SH + 32, borderRadius: 86, background: '#0d0d12',
    boxShadow: '0 60px 120px -30px rgba(0,0,40,.7), inset 0 0 0 3px rgba(255,255,255,.12)',
    transform: `translateY(${y}px) rotate(${rot}deg) scale(${scale})`, transformOrigin: '50% 30%',
  }}>
    <div style={{ position: 'absolute', left: 16, top: 16, width: SW, height: SH, borderRadius: 70, overflow: 'hidden', background: C.blue }}>
      <Img src={staticFile(src)} style={{ width: SW, height: SH, transform: `scale(${pop})` }} />
      {children}
    </div>
  </div>
);

export const Title: React.FC<{ lines: string[]; at: number; f: number; top?: number; size?: number; color?: string }> = ({ lines, at, f, top = 150, size = 80, color = '#fff' }) => (
  <div style={{ position: 'absolute', left: 70, right: 70, top }}>
    {lines.map((l, i) => {
      const p = ramp(f, at + i * 4, 16, EASE.snappy);
      return <div key={i} style={{ font: `800 ${size}px/1.04 ${DISPLAY}`, letterSpacing: '-0.02em', color, opacity: clamp01(p * 1.5), transform: `translateY(${mix(46, 0, p)}px)` }}>{l}</div>;
    })}
  </div>
);

// A · хук
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const up = ramp(f, 10, 26, EASE.snappy);
  return (
    <AbsoluteFill style={{ background: C.blue }}>
      <Title f={f} at={0} lines={['Сколько часов', 'ты отдал', 'TikTok в 2026?']} />
      <Phone src="shots/home.png" y={mix(1500, 140, up)} rot={mix(8, 0, up)} />
    </AbsoluteFill>
  );
};

// B · как: тап по кнопке → первая карточка
const TAP = beatF(8) - beatF(6), SWAP = beatF(10) - beatF(6);
const How: React.FC = () => {
  const f = useCurrentFrame();
  const rise = ramp(f, 0, 16, EASE.swift);
  const press = f >= TAP - 1 && f < TAP + 5 ? 1 - Math.abs(f - TAP - 1) / 3 : 0;
  const fingerIn = ramp(f, 4, 18, EASE.swift);
  return (
    <AbsoluteFill style={{ background: C.blue }}>
      <Title f={f} at={0} lines={f < SWAP ? ['Загрузи архив', 'из TikTok'] : ['и получи', 'свои итоги']} key={f < SWAP ? 'a' : 'b'} />
      <Phone src={f < SWAP ? 'shots/home.png' : 'shots/s0.png'} y={mix(140, -20, rise)} pop={f >= SWAP ? mix(1.06, 1, ramp(f, SWAP, 10, EASE.snappy)) : 1}>
        {f < SWAP && <div style={{ position: 'absolute', left: 22, right: 22, top: 855, height: 148, borderRadius: 30, background: 'rgba(24,24,26,.12)', opacity: press }} />}
      </Phone>
      {f < SWAP + 4 && (
        <div style={{ position: 'absolute', left: mix(1000, 560, fingerIn), top: mix(1900, 1390, fingerIn), fontSize: 150, transform: `scale(${1 - 0.15 * press})`, filter: 'drop-shadow(0 10px 20px rgba(0,0,40,.5))', opacity: f > SWAP ? 0 : 1 }}>👆</div>
      )}
    </AbsoluteFill>
  );
};

// C · отсчёт 3-2-1 в доли 13/14/15
const Count: React.FC = () => {
  const f = useCurrentFrame();
  const marks = [0, beatF(14) - beatF(13), beatF(15) - beatF(13)];
  const k = marks.filter((m) => f >= m).length - 1;
  const p = ramp(f, marks[k], 8, EASE.overshoot);
  const bgs = [C.marker, '#ff3d7f', '#14b866'];
  return (
    <AbsoluteFill style={{ background: bgs[k], alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ font: `800 640px/1 ${DISPLAY}`, color: k === 0 ? C.ink : '#fff', transform: `scale(${mix(1.5, 1, p)})`, opacity: clamp01(p * 2) }}>{3 - k}</div>
    </AbsoluteFill>
  );
};

// D · карточки на долях
const Cards: React.FC = () => {
  const f = useCurrentFrame();
  const k = CARD_CUTS.filter((c) => f >= c).length - 1;
  const t = f - CARD_CUTS[k];
  const bgs = ['#fff35c', '#ff3d7f', '#14b866', '#120f3a', '#ff7a1a', '#7b2cff', '#18181a'];
  const flash = f < 3 ? [0.5, 0.2, 0.06][f] : 0; // дроп
  const drop = ramp(f, 0, 12, EASE.snappy);
  return (
    <AbsoluteFill style={{ background: bgs[k] }}>
      <Title f={f} at={2} lines={['Карточки', 'про твой год']} color={k === 0 ? C.ink : '#fff'} top={150} size={76} />
      <Phone src={`shots/s${k + 1}.png`} y={-20} scale={mix(1.12, 1, drop)} pop={mix(1.05, 1, ramp(t, 0, 8, EASE.snappy))} />
      {flash > 0 && <AbsoluteFill style={{ background: '#fff', opacity: flash }} />}
    </AbsoluteFill>
  );
};

// E · чек
const Receipt: React.FC = () => {
  const f = useCurrentFrame();
  const p = ramp(f, 0, 20, EASE.snappy);
  return (
    <AbsoluteFill style={{ background: C.blue }}>
      <Title f={f} at={6} lines={['И чек, который', 'не стыдно скинуть']} size={70} top={140} />
      <div style={{ position: 'absolute', left: 140, top: 430, width: 800, height: 1422, transform: `translateY(${mix(1400, 0, p)}px) rotate(${mix(10, -2, p) + 2 * ramp(f, 20, 60, EASE.smooth)}deg)`, boxShadow: '0 50px 100px -30px rgba(0,0,40,.7)', borderRadius: 24, overflow: 'hidden' }}>
        <Img src={staticFile('shots/receipt.png')} style={{ width: 800, height: 1422 }} />
      </div>
    </AbsoluteFill>
  );
};

// F · финал
export const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const row = (at: number): React.CSSProperties => { const p = ramp(f, at, 16, EASE.snappy); return { opacity: clamp01(p * 1.5), transform: `translateY(${mix(40, 0, p)}px)` }; };
  return (
    <AbsoluteFill style={{ background: C.blue, alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      <div style={{ ...row(0), fontSize: 190 }}>🧾</div>
      <div style={{ ...row(4), marginTop: 40, font: `800 92px/1.05 ${DISPLAY}`, color: '#fff', letterSpacing: '-0.02em' }}>Сделай<br />свой чек</div>
      <div style={{ ...row(10), marginTop: 56, padding: '26px 40px', borderRadius: 28, background: C.marker, font: `800 58px/1 ${MONO}`, color: C.ink }}>chek-tiktok.vercel.app</div>
      <div style={{ ...row(16), marginTop: 40, font: `400 40px/1.4 ${MONO}`, color: C.soft, maxWidth: 860 }}>бесплатно, файл не покидает телефон</div>
    </AbsoluteFill>
  );
};

// ───────── SFX ─────────
const S = (n: string) => staticFile(`audio/sfx/${n}`);
const SFX = [
  { from: SHOTS.how.from + TAP, src: S('fs-534103.mp3'), volume: 0.9 },
  { from: SHOTS.receipt.from - 5, src: S('fs-855844.mp3'), volume: 0.45 },
  { from: SHOTS.outro.from - 5, src: S('fs-855844.mp3'), volume: 0.3 },
];

export const Promo: React.FC<{ sfx?: boolean; song?: boolean }> = ({ sfx = true, song = false }) => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: C.blue }}>
      {song && <Audio src={staticFile('audio/song-preview.m4a')} volume={0.55} />}
      <Sequence from={SHOTS.hook.from} durationInFrames={SHOTS.hook.dur}><Hook /></Sequence>
      <Sequence from={SHOTS.how.from} durationInFrames={SHOTS.how.dur}><How /></Sequence>
      <Sequence from={SHOTS.count.from} durationInFrames={SHOTS.count.dur}><Count /></Sequence>
      <Sequence from={SHOTS.cards.from} durationInFrames={SHOTS.cards.dur}><Cards /></Sequence>
      <Sequence from={SHOTS.receipt.from} durationInFrames={SHOTS.receipt.dur}><Receipt /></Sequence>
      <Sequence from={SHOTS.outro.from} durationInFrames={SHOTS.outro.dur}><Outro /></Sequence>
      {sfx && SFX.map((c, i) => <Sequence key={i} from={c.from} durationInFrames={60}><Audio src={c.src} volume={c.volume} /></Sequence>)}
    </AbsoluteFill>
  );
};
