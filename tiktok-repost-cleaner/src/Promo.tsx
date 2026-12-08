// Промо tiktok-repost-cleaner · 1080×1920 · 30fps.
// Музыку пользователь добавляет в TikTok; здесь только SFX.
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { EASE, FONT, bezier, mix, ramp } from './Polish';

// ───────── tokens ─────────
const T = {
  bg: '#0a0a0c', surface: '#161619', line: '#26262b',
  ink: '#f4f4f5', ink2: '#a1a1aa', ink3: '#5f5f69',
  pink: '#fe2c55', cyan: '#25f4ee',
};
const W = 1080;
const EASE_IN_QUAD = bezier(0.55, 0.085, 0.68, 0.53);
const alpha = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

// ───────── таймлайн (единственный источник) ─────────
// Сетка битов трека «Буш» (анализ librosa: 139.67 BPM, фаза 0.105s; дроп = доля 16)
export const BPM = 139.67, PHASE = 0.105;
export const beatF = (n: number) => Math.round((PHASE + (n * 60) / BPM) * 30);
const span = (a: number, b: number) => ({ from: a, dur: b - a });
export const SHOTS = {
  wall: span(0, beatF(6)),            // вступление
  pain: span(beatF(6), beatF(13)),    // брейкдаун, тапы в доли 8/10/12
  term: span(beatF(13), beatF(16)),   // Enter = дроп
  wipe: span(beatF(16), beatF(24) - 15),
  slam: span(beatF(24) - 15, beatF(30)), // удар = доля 24
  outro: span(beatF(30), 540),        // тихий хвост, луп звука в 18.15s
};
export const TOTAL = 540; // 18.0s

// ───────── сетка репостов ─────────
const COLS = 4, GAP = 12, PADX = 24;
const TW = (W - PADX * 2 - GAP * (COLS - 1)) / COLS; // 249
const TH = Math.round(TW * 1.33);
const GRID_TOP = 560;
const ROWS = 5;
const N = COLS * ROWS;
const tilePos = (k: number) => ({ x: PADX + (k % COLS) * (TW + GAP), y: GRID_TOP + Math.floor(k / COLS) * (TH + GAP) });
const HUES = [340, 190, 280, 20, 160, 220, 310, 45];

const RepostIcon: React.FC<{ size: number; color?: string }> = ({ size, color = '#fff' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 2l4 4-4 4" /><path d="M3 11V9a3 3 0 0 1 3-3h15" /><path d="M7 22l-4-4 4-4" /><path d="M21 13v2a3 3 0 0 1-3 3H3" />
  </svg>
);

const Tile: React.FC<{ k: number; w: number; h: number; big?: boolean }> = ({ k, w, h, big }) => {
  const hue = HUES[k % HUES.length] + rnd(k) * 30;
  const s = big ? 2.2 : 1;
  return (
    <div style={{
      width: w, height: h, borderRadius: 14 * s, overflow: 'hidden', position: 'relative',
      background: `linear-gradient(${150 + rnd(k + 9) * 60}deg, hsl(${hue} 70% 46%), hsl(${hue + 40} 65% 22%) 70%, #0d0d10)`,
      boxShadow: `inset 0 0 0 1px ${alpha('#ffffff', 0.08)}`,
    }}>
      {/* абстрактный «кадр» видео */}
      <div style={{ position: 'absolute', left: '18%', top: '22%', width: '64%', height: '40%', borderRadius: '50%', background: alpha('#ffffff', 0.12), filter: `blur(${10 * s}px)` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '45%', background: `linear-gradient(180deg, transparent, ${alpha('#000000', 0.6)})` }} />
      <div style={{ position: 'absolute', left: 12 * s, top: 12 * s, display: 'flex', alignItems: 'center', gap: 6 * s, padding: `${5 * s}px ${9 * s}px`, borderRadius: 99, background: alpha('#000000', 0.45) }}>
        <RepostIcon size={18 * s} color={T.cyan} />
        <span style={{ font: `700 ${15 * s}px ${FONT.sans}`, color: '#fff' }}>Репост</span>
      </div>
      <div style={{ position: 'absolute', left: 12 * s, bottom: 12 * s, font: `600 ${17 * s}px ${FONT.sans}`, color: '#fff' }}>
        ▶ {(1 + rnd(k + 3) * 98).toFixed(1)}K
      </div>
    </div>
  );
};

// ───────── подписи ─────────
const Caption: React.FC<{ lines: React.ReactNode[]; at: number; top?: number; size?: number; frame: number }> = ({ lines, at, top = 200, size = 88, frame }) => (
  <div style={{ position: 'absolute', left: 60, right: 60, top, textAlign: 'center' }}>
    {lines.map((l, i) => {
      const p = ramp(frame, at + i * 6, 18, EASE.snappy);
      return (
        <div key={i} style={{
          font: `850 ${size}px ${FONT.sans}`, letterSpacing: '-0.035em', lineHeight: 1.08, color: T.ink,
          opacity: clamp01(p * 1.6), transform: `translateY(${mix(40, 0, p).toFixed(2)}px)`, filter: p < 0.8 ? `blur(${((1 - p) * 8).toFixed(2)}px)` : undefined,
        }}>{l}</div>
      );
    })}
  </div>
);
const Pink: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: T.pink }}>{children}</span>;
const Cyan: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: T.cyan }}>{children}</span>;

// ───────── S1 · стена репостов (раздача с ускорением) ─────────
const DEAL_END = 54;
const dealAt = (k: number) => DEAL_END * Math.sqrt(k / N); // интервалы сжимаются — «раздача»
const Wall: React.FC = () => {
  const f = useCurrentFrame();
  const push = 1 + 0.03 * ramp(f, 0, 96, EASE.swift);
  return (
    <AbsoluteFill style={{ background: T.bg }}>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 70%' }}>
        {Array.from({ length: N }, (_, k) => {
          const p = ramp(f, dealAt(k), 12, EASE.overshoot);
          if (f < dealAt(k)) return null;
          const { x, y } = tilePos(k);
          const fromX = (k % COLS < 2 ? -1 : 1) * 260;
          return (
            <div key={k} style={{
              position: 'absolute', left: x, top: y,
              transform: `translate(${mix(fromX, 0, p).toFixed(1)}px, ${mix(520, 0, p).toFixed(1)}px) rotate(${mix((rnd(k) - 0.5) * 30, 0, p).toFixed(2)}deg)`,
              opacity: clamp01(p * 3),
            }}>
              <Tile k={k} w={TW} h={TH} />
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 600, background: `linear-gradient(180deg, ${T.bg} 70%, ${alpha(T.bg, 0)})` }} />
      <Caption frame={f} at={4} top={190} lines={[<>Нарепостил</>, <><Pink>1000+</Pink> видео</>, <>в TikTok?</>]} />
    </AbsoluteFill>
  );
};

// ───────── S2 · боль: только по одному ─────────
const TAPS = [8, 10, 12].map((b) => beatF(b) - beatF(6) - 2); // пик клика = доля
const Pain: React.FC = () => {
  const f = useCurrentFrame();
  const BW = 480, BH = 640, BX = (W - BW) / 2, BY = 600;
  const btnY = BY + BH + 50;
  const idx = TAPS.filter((t) => f >= t + 4).length; // сколько удалено
  // курсор: подъезжает к кнопке, на тапах нажимает
  const arrive = ramp(f, 2, 18, EASE.swift);
  const curX = mix(900, W / 2 + 150, arrive);
  const curY = mix(1800, btnY + 10, arrive);
  const press = TAPS.reduce((m, t) => Math.max(m, f >= t && f < t + 5 ? 1 - Math.abs(f - t - 2) / 3 : 0), 0);
  const count = idx;
  return (
    <AbsoluteFill style={{ background: T.bg }}>
      <Caption frame={f} at={0} top={170} size={80} lines={[<>TikTok удаляет</>, <>их <Pink>по одному</Pink></>]} />
      {/* стопка: текущее видео улетает вверх после тапа */}
      {[0, 1, 2, 3].map((j) => {
        if (j < idx - 1) return null;
        const tap = TAPS[j];
        const out = tap !== undefined ? ramp(f, tap + 4, 10, EASE.exit) : 0;
        const enter = j === 0 ? ramp(f, 0, 16, EASE.snappy) : 1;
        const depth = j - idx; // 0 = текущее
        const sc = depth <= 0 ? 1 : 1 - 0.05 * depth;
        return (
          <div key={j} style={{
            position: 'absolute', left: BX, top: BY, zIndex: 10 - j,
            transform: `translateY(${(mix(0, -1400, out) + Math.max(0, depth) * -26 + mix(200, 0, enter)).toFixed(1)}px) scale(${sc}) rotate(${mix(0, -8, out).toFixed(2)}deg)`,
            opacity: depth > 2 ? 0 : 1 - Math.max(0, depth) * 0.25,
          }}>
            <Tile k={j + 5} w={BW} h={BH} big />
          </div>
        );
      })}
      {/* кнопка */}
      <div style={{
        position: 'absolute', left: (W - 520) / 2, top: btnY, width: 520, height: 104, borderRadius: 52,
        background: press > 0 ? '#d81f45' : T.pink, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18,
        transform: `scale(${1 - 0.06 * press})`, font: `800 40px ${FONT.sans}`, color: '#fff', boxShadow: `0 16px 40px -12px ${alpha(T.pink, 0.7)}`,
        opacity: ramp(f, 4, 12, EASE.out),
      }}>
        <RepostIcon size={40} /> Удалить репост
      </div>
      {/* счётчик */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center', font: `700 52px ${FONT.mono}`, color: T.ink2, fontVariantNumeric: 'tabular-nums', opacity: ramp(f, 8, 12, EASE.out) }}>
        <span style={{ color: T.ink }}>{count}</span> / 1000
      </div>
      {/* курсор-палец */}
      <div style={{ position: 'absolute', left: curX, top: curY, fontSize: 110, transform: `scale(${1 - 0.12 * press})`, filter: 'drop-shadow(0 8px 16px rgba(0,0,0,.6))' }}>👆</div>
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 1460, textAlign: 'center', font: `700 50px ${FONT.sans}`, color: T.ink2,
        opacity: ramp(f, 34, 12, EASE.out), transform: `translateY(${mix(20, 0, ramp(f, 34, 14, EASE.out))}px)`,
      }}>
        это <span style={{ color: T.ink }}>~50 минут</span> тыкать 🥲
      </div>
    </AbsoluteFill>
  );
};

// ───────── S3 · терминал ─────────
const CMD = 'node index.js @you';
const ENTER_AT = SHOTS.term.dur - 1; // за кадр до дропа

const charTimes = (() => {
  const out: number[] = []; let t = 0;
  for (let k = 0; k < CMD.length; k++) { out.push(t); t += 0.75 + rnd(k * 31 + 7) * 0.9 + (CMD[k] === ' ' ? 0.6 : 0); }
  return { out, end: t };
})();
const TYPE_AT = Math.max(2, Math.round(ENTER_AT - 2 - charTimes.end - 7));
const ENTER = ENTER_AT;
const OUT0 = ENTER + 4;
const LINES: { at: number; node: React.ReactNode }[] = [
  { at: 0, node: <span style={{ color: T.ink2 }}>Ищу репосты...</span> },
  { at: 14, node: <>Нашёл <Cyan>~1000</Cyan></> },
  { at: 24, node: <>Удалить все? <span style={{ color: T.ink3 }}>[y/N]</span> <Pink>y</Pink></> },
  { at: 34, node: <><Cyan>✓</Cyan> Удаляю...</> },
];
export const TERM_TIMES = { ENTER, OUT0, LINES: LINES.map((l) => l.at) };
const Term: React.FC = () => {
  const f = useCurrentFrame();
  const n = charTimes.out.filter((x) => x <= f - TYPE_AT).length;
  const typing = f >= TYPE_AT && n < CMD.length;
  const caretOn = typing || Math.floor(f / 8) % 2 === 0;
  const enter = ramp(f, 0, 18, EASE.snappy);
  const ry = mix(-24, -8, enter) + 3 * ramp(f, 18, 96, EASE.smooth);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 50% at 50% 55%, #17171c, ${T.bg} 70%)` }}>
      <Caption frame={f} at={0} top={190} size={84} lines={[<>Или <Cyan>одна</Cyan></>, <>команда</>]} />
      {f >= ENTER && <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: 0.5 }} />}
      <div style={{ position: 'absolute', inset: 0, perspective: 2200 }}>
        <div style={{
          position: 'absolute', left: 50, top: 640, width: 980, height: 600, borderRadius: 28, overflow: 'hidden',
          background: 'linear-gradient(180deg, #1b1b20, #111114)', boxShadow: `0 60px 120px #000, inset 0 0 0 1.5px ${alpha('#ffffff', 0.1)}`,
          transform: `rotateY(${ry.toFixed(2)}deg) translateY(${mix(260, 0, enter).toFixed(1)}px) scale(${mix(0.9, 1, enter).toFixed(4)})`,
          opacity: clamp01(enter * 2), fontFamily: FONT.mono,
        }}>
          <div style={{ height: 76, display: 'flex', alignItems: 'center', gap: 14, padding: '0 30px', borderBottom: `1.5px solid ${alpha('#ffffff', 0.07)}` }}>
            {['#ff5f57', '#febc2e', '#28c840'].map((c) => <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c, opacity: 0.85 }} />)}
            <div style={{ marginLeft: 20, font: `500 26px ${FONT.mono}`, color: T.ink3 }}>~/tiktok-repost-cleaner</div>
          </div>
          <div style={{ position: 'absolute', left: 44, top: 130, font: `600 50px ${FONT.mono}`, color: T.ink, whiteSpace: 'pre', lineHeight: 1 }}>
            <span style={{ color: T.pink }}>❯ </span>{CMD.slice(0, n)}
            {f < ENTER + 1 && <span style={{ display: 'inline-block', width: '0.58em', height: '1.08em', marginLeft: 4, verticalAlign: '-0.16em', borderRadius: 3, background: T.pink, opacity: caretOn ? 0.95 : 0 }} />}
          </div>
          {LINES.map((l, k) => {
            const p = ramp(f, OUT0 + l.at, 6, EASE.snappy);
            if (p <= 0) return null;
            return (
              <div key={k} style={{
                position: 'absolute', left: 44, top: 250 + k * 84, font: `500 42px ${FONT.mono}`, color: T.ink, whiteSpace: 'pre',
                opacity: clamp01(p * 1.8), transform: `translateX(${((1 - p) * -10).toFixed(2)}px)`,
              }}>{l.node}</div>
            );
          })}
          {/* прогресс-бар последней строки */}
          {f > OUT0 + 40 && (
            <div style={{ position: 'absolute', left: 44, right: 44, top: 520, height: 22, borderRadius: 11, background: alpha('#ffffff', 0.08), overflow: 'hidden' }}>
              <div style={{ width: `${100 * ramp(f, OUT0 + 40, 60, EASE.swift)}%`, height: '100%', background: `linear-gradient(90deg, ${T.cyan}, ${T.pink})` }} />
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ───────── S4 · стена исчезает ─────────
const WIPE_START = 3, WIPE_END = 62;
export const vanishAt = (k: number) => WIPE_START + (WIPE_END - WIPE_START) * Math.sqrt(k / N);
const Wipe: React.FC = () => {
  const f = useCurrentFrame();
  const cnt = Math.round(1000 * ramp(f, WIPE_START, WIPE_END - WIPE_START + 6, bezier(0.5, 0, 0.75, 1)));
  const enter = ramp(f, 0, 12, EASE.snappy);
  const dropFlash = f < 3 ? [0.4, 0.18, 0.06][f] : 0;
  return (
    <AbsoluteFill style={{ background: T.bg }}>
      {dropFlash > 0 && <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: dropFlash, zIndex: 50 }} />}
      {Array.from({ length: N }, (_, k) => {
        const { x, y } = tilePos(k);
        const v = ramp(f, vanishAt(k), 8, EASE.exit);
        return (
          <React.Fragment key={k}>
            <div style={{ position: 'absolute', left: x, top: y, width: TW, height: TH, borderRadius: 14, border: `2px dashed ${alpha('#ffffff', 0.09)}` }} />
            {v < 1 && (
              <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${mix(1, 0.5, v)}) translateY(${mix(0, -40, v)}px)`, opacity: (1 - v) * clamp01(enter * 2) }}>
                <Tile k={k} w={TW} h={TH} />
              </div>
            )}
          </React.Fragment>
        );
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 600, background: `linear-gradient(180deg, ${T.bg} 72%, ${alpha(T.bg, 0)})` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', fontFamily: FONT.sans, opacity: clamp01(enter * 2) }}>
        <div style={{ font: `600 50px ${FONT.sans}`, color: T.ink2 }}>Удалено</div>
        <div style={{ font: `900 220px ${FONT.sans}`, letterSpacing: '-0.05em', lineHeight: 1, color: T.ink, fontVariantNumeric: 'tabular-nums' }}>{cnt}</div>
      </div>
    </AbsoluteFill>
  );
};

// ───────── S5 · «Репостов нет» (score-slam) ─────────
const SLAM0 = 9, IMPACT = 15;
const CX = W / 2, CY = 900, CW = 920, CH = 420;
const SPARKS = Array.from({ length: 16 }, (_, i) => ({ ang: (i / 16) * Math.PI * 2 + (rnd(i + 61) - 0.5) * 0.4, dist: 360 + rnd(i + 71) * 320, len: 40 + rnd(i + 81) * 50 }));
const Slam: React.FC = () => {
  const f = useCurrentFrame();
  const hover = ramp(f, 0, SLAM0, EASE.smooth);
  const drop = ramp(f, SLAM0, IMPACT - SLAM0, EASE_IN_QUAD);
  const settle = f < IMPACT ? 0 : 1 - Math.exp(-(f - IMPACT) / 3) * Math.cos((f - IMPACT) * 0.9);
  const scale = f < IMPACT ? mix(mix(2.75, 2.6, hover), 0.965, drop) : mix(0.965, 1, settle);
  const rot = mix(5, 0, drop);
  const height01 = clamp01((scale - 1) / 1.75);
  let sx = 0, sy = 0;
  if (f >= IMPACT && f < IMPACT + 5) {
    const t = f - IMPACT, amp = 18 * Math.exp(-t * 0.85);
    sx = amp * 0.4 * (rnd(f * 7 + 1) * 2 - 1); sy = amp * (t === 0 ? 1 : rnd(f * 13 + 2) * 2 - 1);
  }
  const flash = f >= IMPACT && f < IMPACT + 3 ? [0.22, 0.12, 0.04][f - IMPACT] : 0;
  const ringT = ramp(f, IMPACT, 16, EASE.snappy), ringLin = ramp(f, IMPACT, 16, EASE.linear);
  const ringOn = f >= IMPACT && f < IMPACT + 16;
  const ringD = mix(120, 1500, ringT);
  const ringOp = ringLin < 0.6 ? mix(1, 0.65, ringLin / 0.6) : mix(0.65, 0, (ringLin - 0.6) / 0.4);
  const spT = ramp(f, IMPACT, 10, bezier(0.1, 0.9, 0.2, 1)), spLin = ramp(f, IMPACT, 10, EASE.linear);
  const push = 1 + 0.02 * ramp(f, IMPACT, 50, EASE.swift);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 40% at 50% 47%, #1a1418, ${T.bg} 75%)`, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, transform: `translate(${sx.toFixed(2)}px, ${sy.toFixed(2)}px) scale(${push})` }}>
        {ringOn && (
          <>
            <div style={{ position: 'absolute', left: CX - ringD / 2, top: CY - ringD / 2, width: ringD, height: ringD, borderRadius: '50%', opacity: ringOp, boxShadow: `0 0 ${30 + ringT * 40}px ${6 + ringT * 8}px ${alpha(T.pink, 0.4)}, inset 0 0 ${30 + ringT * 40}px ${alpha(T.cyan, 0.25)}` }} />
            <div style={{ position: 'absolute', left: CX - ringD / 2, top: CY - ringD / 2, width: ringD, height: ringD, borderRadius: '50%', opacity: ringOp, border: `${mix(9, 1.5, ringT).toFixed(2)}px solid ${alpha('#ffffff', 0.95)}`, boxSizing: 'border-box' }} />
          </>
        )}
        {f >= IMPACT && f < IMPACT + 10 && SPARKS.map((s, i) => {
          const r = 160 + s.dist * spT, len = s.len * (1 - spLin) + 6;
          return <div key={i} style={{ position: 'absolute', left: CX + Math.cos(s.ang) * r - len / 2, top: CY + Math.sin(s.ang) * r * 0.8 - 2, width: len, height: 4, borderRadius: 2, background: `linear-gradient(90deg, transparent, #fff)`, transform: `rotate(${(s.ang * 180) / Math.PI}deg)`, opacity: 1 - spLin, boxShadow: `0 0 10px ${i % 2 ? T.pink : T.cyan}` }} />;
        })}
        <div style={{
          position: 'absolute', left: CX - CW / 2, top: CY - CH / 2, width: CW, height: CH, borderRadius: 40,
          background: `linear-gradient(180deg, #202026, ${T.surface})`, opacity: ramp(f, 0, 6, EASE.out) * mix(0.6, 1, drop),
          boxShadow: `0 ${40 + height01 * 80}px ${90 + height01 * 120}px -20px rgba(0,0,0,.85), inset 0 0 0 1.5px ${alpha('#ffffff', 0.1)}`,
          transform: `translateY(${f < IMPACT ? mix(-70 * hover, 0, drop) : 0}px) rotate(${rot}deg) scale(${scale})`,
          filter: height01 * 10 > 0.4 ? `blur(${(height01 * 10).toFixed(2)}px)` : undefined,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18,
        }}>
          <div style={{ fontSize: 120, lineHeight: 1 }}>🎉</div>
          <div style={{ font: `900 96px ${FONT.sans}`, letterSpacing: '-0.045em', color: T.ink, lineHeight: 1 }}>Репостов нет</div>
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: CY + CH / 2 + 70, textAlign: 'center', font: `600 52px ${FONT.sans}`, color: T.ink2, opacity: ramp(f, IMPACT + 12, 14, EASE.out), transform: `translateY(${mix(16, 0, ramp(f, IMPACT + 12, 16, EASE.out))}px)` }}>
          все <span style={{ color: T.ink }}>1000</span> удалены <span style={{ color: T.cyan }}>одной командой</span>
        </div>
      </div>
      {flash > 0 && <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: flash }} />}
    </AbsoluteFill>
  );
};

// ───────── S6 · финал ─────────
const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const a = ramp(f, 0, 18, EASE.snappy), b = ramp(f, 8, 18, EASE.snappy), c = ramp(f, 16, 18, EASE.snappy), d = ramp(f, 24, 18, EASE.snappy);
  const row = (p: number): React.CSSProperties => ({ opacity: clamp01(p * 1.6), transform: `translateY(${mix(36, 0, p).toFixed(2)}px)`, filter: p < 0.8 ? `blur(${((1 - p) * 8).toFixed(2)}px)` : undefined });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 45% at 50% 45%, #15151b, ${T.bg} 75%)`, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center', marginTop: -160 }}>
        <div style={{ ...row(a), fontSize: 200, lineHeight: 1 }}>🧹</div>
        <div style={{ ...row(b), marginTop: 40, font: `800 72px ${FONT.mono}`, letterSpacing: '-0.03em', color: T.ink }}>
          tiktok-repost-<span style={{ color: T.pink }}>cleaner</span>
        </div>
        <div style={{ ...row(c), marginTop: 26, font: `600 54px ${FONT.sans}`, color: T.ink2 }}>бесплатно · open source</div>
        <div style={{ ...row(d), marginTop: 70, display: 'inline-block', padding: '26px 40px', borderRadius: 26, background: T.surface, border: `1.5px solid ${T.line}`, font: `600 44px ${FONT.mono}`, lineHeight: 1.35, color: T.cyan, textAlign: 'left' }}>
          <span style={{ color: T.ink2 }}>github.com/</span>skywhyperfect<br /><span style={{ color: T.ink2 }}>/</span>tiktok-repost-cleaner
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ───────── SFX (钉帧相对 SHOTS；-n = упреждение до пика сэмпла) ─────────
const S = (f: string) => staticFile(`audio/sfx/${f}`);
type Cue = { from: number; src: string; volume: number; dur?: number };
export const SFX: Cue[] = [
  // Под трек: звук только на действия, которых нет в музыке
  // S2 тапы (пик клика ≈1f после старта → совпадает с долей)
  ...TAPS.map((t, i) => ({ from: SHOTS.pain.from + t + 1, src: S('fs-534103.mp3'), volume: 0.9 - i * 0.1 })),
  // S3 печать + Enter на дроп
  { from: SHOTS.term.from + TYPE_AT, src: S('fs-423648.mp3'), volume: 0.5, dur: Math.ceil(charTimes.end) + 2 },
  { from: SHOTS.term.from + ENTER_AT - 1, src: S('fs-534103.mp3'), volume: 0.9 },
  // S4 исчезновение: редкие попы, громкость убывает
  ...Array.from({ length: N }, (_, k) => k).filter((k) => k % 3 === 0).map((k, i) => ({ from: SHOTS.wipe.from + Math.round(vanishAt(k)) - 4, src: S('fs-776443.mp3'), volume: Math.max(0.35, 0.8 - i * 0.06) })),
  // S5 удар (пик сэмпла 0.145s ≈ 4f)
  { from: SHOTS.slam.from + IMPACT - 4, src: S('fs-558238.mp3'), volume: 0.6 },
  // S6 финал
  { from: SHOTS.outro.from - 5, src: S('fs-855844.mp3'), volume: 0.3 },
];

export const Promo: React.FC<{ sfx?: boolean; song?: boolean }> = ({ sfx = true, song = false }) => (
  <AbsoluteFill style={{ background: T.bg }}>
    {song && <Audio src={staticFile('audio/song-preview.m4a')} volume={0.55} />}
    <Sequence from={SHOTS.wall.from} durationInFrames={SHOTS.wall.dur}><Wall /></Sequence>
    <Sequence from={SHOTS.pain.from} durationInFrames={SHOTS.pain.dur}><Pain /></Sequence>
    <Sequence from={SHOTS.term.from} durationInFrames={SHOTS.term.dur}><Term /></Sequence>
    <Sequence from={SHOTS.wipe.from} durationInFrames={SHOTS.wipe.dur}><Wipe /></Sequence>
    <Sequence from={SHOTS.slam.from} durationInFrames={SHOTS.slam.dur}><Slam /></Sequence>
    <Sequence from={SHOTS.outro.from} durationInFrames={SHOTS.outro.dur}><Outro /></Sequence>
    {sfx && SFX.map((c, i) => (
      <Sequence key={i} from={Math.max(0, c.from)} durationInFrames={c.dur ?? 90}>
        <Audio src={c.src} volume={c.volume} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
