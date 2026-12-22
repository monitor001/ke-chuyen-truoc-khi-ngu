import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BEDTIME_STORIES } from '../src/stories.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, '.tmp-audio');
fs.mkdirSync(outDir, { recursive: true });

const items = [];
for (const story of BEDTIME_STORIES) {
  story.pages.forEach((pageText, idx) => {
    const isLast = idx === story.pages.length - 1;
    // Bỏ emoji ở lời chúc ngủ ngon để VieNeu-TTS đọc tự nhiên
    const cleanWish = story.goodnight.replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, '').trim();
    const text = isLast ? `${pageText} ${cleanWish}` : pageText;
    items.push({
      key: `${story.id}-p${idx}`,
      text,
    });
  });
}

const outPath = path.join(outDir, 'tts-texts.json');
fs.writeFileSync(outPath, JSON.stringify(items, null, 2), 'utf-8');
console.log(`Exported ${items.length} bedtime TTS texts -> ${outPath}`);
