# 🎬 Промо-ролики моих утилит

Исходники TikTok-роликов для утилит [skywhyperfect](https://skywhyperfect.vercel.app/#tools). Сделаны на [Remotion](https://www.remotion.dev): видео пишется как React-код, 1080×1920, 30 fps.

| Папка | Утилита | Что внутри |
|---|---|---|
| `tiktok-repost-cleaner` | [Удаление репостов TikTok](https://github.com/skywhyperfect/tiktok-repost-cleaner) | промо 18 с |
| `chek-tiktok` | [Чек за TikTok](https://chek-tiktok.vercel.app) | промо 18 с + 4 коротких ролика |
| `chek-kaspi` | [Чек за Kaspi](https://chek-kaspi.vercel.app) | промо 18 с + 4 коротких ролика |
| `gramoty` | [Грамоты чата](https://gramoty-chata.vercel.app) | промо 18 с + 4 коротких ролика |

## Монтаж по битам

Все ролики нарезаны под трендовый звук: 139,67 BPM, первая доля на 0,105 с, дроп на 16-й доле (≈7 с). В коде это функция

```ts
const beatF = (n: number) => Math.round((0.105 + (n * 60) / 139.67) * 30); // кадр n-й доли
```

Сам трек в репозиторий не входит (авторские права). Ролики рендерятся без песни, звук добавляется уже в TikTok. Если хочешь превью с музыкой, положи свой файл в `public/audio/song-preview.m4a` и рендери с `--props='{"song":true}'`.

## Как отрендерить

```
cd chek-kaspi
npm install
npx remotion render src/index.ts Promo out/promo.mp4
npx remotion render src/index.ts Clip1 out/clip1.mp4
```

`npx remotion studio src/index.ts` открывает редактор с превью.

## Откуда картинки и звуки

- Скриншоты в `public/shots/` сняты с живых сайтов на **выдуманных данных**, настоящих архивов, выписок или переписок там нет.
- Звуковые эффекты с [Freesound](https://freesound.org), лицензия CC0, список в `public/audio/sfx/FREESOUND-CREDITS.md`.
- `src/Polish.tsx` (кривые плавности) взят из набора video-shotcraft.

MIT
