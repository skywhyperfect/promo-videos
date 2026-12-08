// Промо «Грамоты чата» · 1080×1920 · 30fps · монтаж по сетке битов звука «Буш»
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import { EASE, mix, ramp } from './Polish';

// ───────── tokens сайта ─────────
export const C = { em: '#a8141f', emDeep: '#6f0a12', mint: '#fdfaf2', gold: '#e0ad2e', goldDeep: '#a3781a', ink: '#1d1a16', wine: '#1e3a94', soft: '#f3d9d4' };
export const DISPLAY = "'Ruslan Display', Georgia, serif";
export const MONO = "'Golos Text', system-ui, sans-serif";
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

if (typeof document !== 'undefined' && !document.getElementById('gf')) {
  const l = document.createElement('link');
  l.id = 'gf'; l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Ruslan+Display&family=Golos+Text:wght@400;600;800&display=block';
  document.head.appendChild(l);
}
export const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([document.fonts.load(`400 40px "Ruslan Display"`), document.fonts.load(`800 20px "Golos Text"`), document.fonts.load(`600 20px "Golos Text"`)])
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
const CARD_CUTS = [16, 18, 20, 22, 24, 26, 28].map((b) => beatF(b) - beatF(16));
const CARD_SHOTS = [2, 4, 6, 7, 8, 11, 12]; // траты, донеры, категория, место силы, дорогой день, кому скидываешь, диагноз
// фон кадра контрастный к цвету карточки в телефоне
const CARD_BG = [C.gold, C.mint, C.gold, C.mint, C.gold, C.mint, C.gold];
const onBg = (bg: string) => (bg === C.gold ? C.ink : C.em);

// ───────── телефон ─────────
const SW = 600, SH = Math.round((600 * 2532) / 1170); // 1298
export const Phone: React.FC<{ src: string; y?: number; scale?: number; rot?: number; children?: React.ReactNode; pop?: number }> = ({ src, y = 0, scale = 1, rot = 0, children, pop = 1 }) => (
  <div style={{
    position: 'absolute', left: (1080 - SW) / 2 - 16, top: 500, width: SW + 32, height: SH + 32, borderRadius: 86, background: '#0d0d12',
    boxShadow: '0 60px 120px -30px rgba(0,0,0,.75), inset 0 0 0 4px rgba(220,184,94,.35), 0 0 0 3px rgba(255,255,255,.12)',
    transform: `translateY(${y}px) rotate(${rot}deg) scale(${scale})`, transformOrigin: '50% 30%',
  }}>
    <div style={{ position: 'absolute', left: 16, top: 16, width: SW, height: SH, borderRadius: 70, overflow: 'hidden', background: C.em }}>
      <Img src={staticFile(src)} style={{ width: SW, height: SH, transform: `scale(${pop})` }} />
      {children}
    </div>
  </div>
);

export const Title: React.FC<{ lines: string[]; at: number; f: number; top?: number; size?: number; color?: string }> = ({ lines, at, f, top = 150, size = 80, color = C.gold }) => (
  <div style={{ position: 'absolute', left: 70, right: 70, top }}>
    {lines.map((l, i) => {
      const p = ramp(f, at + i * 4, 16, EASE.snappy);
      return <div key={i} style={{ font: `400 ${size * 1.08}px/1.02 ${DISPLAY}`, letterSpacing: '-0.015em', color, opacity: clamp01(p * 1.5), transform: `translateY(${mix(46, 0, p)}px)` }}>{l}</div>;
    })}
  </div>
);

// A · хук
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const up = ramp(f, 10, 26, EASE.snappy);
  return (
    <AbsoluteFill style={{ background: C.em }}>
      <Title f={f} at={0} lines={['Кто в вашем', 'чате главный', 'болтун?']} />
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
    <AbsoluteFill style={{ background: C.em }}>
      <Title f={f} at={0} lines={f < SWAP ? ['Загрузи чат', 'из WhatsApp'] : ['и раздай', 'грамоты']} key={f < SWAP ? 'a' : 'b'} />
      <Phone src={f < SWAP ? 'shots/home2.png' : 'shots/s0.png'} y={mix(140, -20, rise)} pop={f >= SWAP ? mix(1.06, 1, ramp(f, SWAP, 10, EASE.snappy)) : 1}>
        {f < SWAP && <div style={{ position: 'absolute', top: 815, height: 137, left: 31, right: 31, borderRadius: 22, background: 'rgba(29,26,22,.16)', opacity: press }} />}
      </Phone>
      {f < SWAP + 4 && (
        <div style={{ position: 'absolute', left: mix(1000, 560, fingerIn), top: mix(1900, 1350, fingerIn), fontSize: 150, transform: `scale(${1 - 0.15 * press})`, filter: 'drop-shadow(0 10px 20px rgba(0,0,0,.5))', opacity: f > SWAP ? 0 : 1 }}>👆</div>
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
  const bgs = [C.gold, C.wine, C.em];
  return (
    <AbsoluteFill style={{ background: bgs[k], alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ font: `400 700px/1 ${DISPLAY}`, color: k === 0 ? C.ink : k === 1 ? C.mint : C.gold, transform: `scale(${mix(1.5, 1, p)})`, opacity: clamp01(p * 2) }}>{3 - k}</div>
    </AbsoluteFill>
  );
};

// D · карточки на долях
const Cards: React.FC = () => {
  const f = useCurrentFrame();
  const k = CARD_CUTS.filter((c) => f >= c).length - 1;
  const t = f - CARD_CUTS[k];
  const flash = f < 3 ? [0.5, 0.2, 0.06][f] : 0; // дроп
  const drop = ramp(f, 0, 12, EASE.snappy);
  return (
    <AbsoluteFill style={{ background: CARD_BG[k] }}>
      <Title f={f} at={2} lines={['Грамота', 'каждому']} color={onBg(CARD_BG[k])} top={150} size={76} />
      <Phone src={`shots/s${CARD_SHOTS[k]}.png`} y={-20} scale={mix(1.12, 1, drop)} pop={mix(1.05, 1, ramp(t, 0, 8, EASE.snappy))} />
      {flash > 0 && <AbsoluteFill style={{ background: '#fff', opacity: flash }} />}
    </AbsoluteFill>
  );
};

// E · чек
const Receipt: React.FC = () => {
  const f = useCurrentFrame();
  const p = ramp(f, 0, 20, EASE.snappy);
  return (
    <AbsoluteFill style={{ background: C.emDeep }}>
      <Title f={f} at={6} lines={['И доска почёта', 'для всего чата']} size={70} top={140} />
      <div style={{ position: 'absolute', left: 140, top: 430, width: 800, height: 1422, transform: `translateY(${mix(1400, 0, p)}px) rotate(${mix(10, -2, p) + 2 * ramp(f, 20, 60, EASE.smooth)}deg)`, boxShadow: '0 50px 100px -30px rgba(0,0,0,.75), 0 0 0 3px rgba(220,184,94,.4)', borderRadius: 24, overflow: 'hidden' }}>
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
    <AbsoluteFill style={{ background: C.em, alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      <div style={{ ...row(0), font: `400 260px/1 ${MONO}`, color: C.gold }}>★</div>
      <div style={{ ...row(4), marginTop: 30, font: `400 112px/1.02 ${DISPLAY}`, color: '#fff', letterSpacing: '-0.015em' }}>Раздай<br />грамоты<br />своему чату</div>
      <div style={{ ...row(10), marginTop: 60, padding: '28px 44px', borderRadius: 24, background: C.gold, boxShadow: `0 10px 0 ${C.goldDeep}`, font: `800 52px/1 ${MONO}`, color: C.ink }}>gramoty-chata.vercel.app</div>
      <div style={{ ...row(16), marginTop: 44, font: `600 40px/1.4 ${MONO}`, color: C.soft, maxWidth: 880 }}>бесплатно, переписка не покидает телефон</div>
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
    <AbsoluteFill style={{ background: C.em }}>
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
