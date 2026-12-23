// Tạo prompt bằng DeepSeek và ảnh minh họa FLUX cho từng trang truyện trước khi ngủ.
// Chạy: node scripts/generate-story-images-ai.mjs [--only <story-id>] [--force] [--prompts-only] [--images-only]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BEDTIME_STORIES } from '../src/stories.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const IMG_DIR = path.join(ROOT, 'assets', 'images');
const PROMPT_FILE = path.join(__dirname, 'story-image-prompts.json');
const MANIFEST_FILE = path.join(ROOT, 'src', 'generated-story-images.js');
const IMAGE_SIZE = '768x432';
const FLUX_MODEL = 'black-forest-labs/FLUX-1-schnell';
const DEEPSEEK_MODEL = 'deepseek-flash';

const STYLE = "Cozy children's bedtime picture-book illustration, warm watercolor and soft gouache style, gentle textured brushstrokes, soothing night-time atmosphere, soft glowing moonlight and warm ambient light, adorable friendly characters suitable for Vietnamese preschool children ages 2-6, peaceful dreamy comforting composition, 16:9 widescreen. STRICT: NO text, NO letters, NO numbers, NO words, NO speech bubbles, NO watermarks anywhere in the image. Avoid frightening, violent, or disturbing imagery; keep any danger gentle and storybook-like.";

function readCredential(name) {
  const candidates = [
    process.env.DSH_HOME ? path.join(process.env.DSH_HOME, '.credentials.yaml') : null,
    path.join(os.homedir(), '.dsh', '.credentials.yaml'),
  ].filter(Boolean);
  for (const file of candidates) {
    if (!fs.existsSync(file)) continue;
    const text = fs.readFileSync(file, 'utf8');
    const match = new RegExp(`^\\s*${name}:\\s*(\\S+)\\s*$`, 'm').exec(text);
    if (match) return match[1].trim();
  }
  return null;
}

function loadPromptMap() {
  if (!fs.existsSync(PROMPT_FILE)) return new Map();
  try {
    const raw = JSON.parse(fs.readFileSync(PROMPT_FILE, 'utf8'));
    return new Map((raw.stories || []).map(story => [story.id, story.pages]));
  } catch {
    return new Map();
  }
}

function savePromptMap(promptMap) {
  const stories = [...promptMap.entries()].map(([id, pages]) => ({ id, pages }));
  fs.writeFileSync(PROMPT_FILE, JSON.stringify({ style: STYLE, stories }, null, 2) + '\n', 'utf8');
}

function extractJson(text) {
  const cleaned = String(text || '').trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('DeepSeek did not return JSON');
  return JSON.parse(cleaned.slice(start, end + 1));
}

async function callDeepSeek(apiKey, system, user, maxTokens) {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: DEEPSEEK_MODEL,
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: user },
          ],
          max_tokens: maxTokens,
          temperature: 0.7,
          stream: false,
          response_format: { type: 'json_object' },
        }),
      });
      if (!response.ok) {
        const detail = (await response.text()).slice(0, 400);
        throw new Error(`HTTP ${response.status}: ${detail}`);
      }
      const body = await response.json();
      return extractJson(body?.choices?.[0]?.message?.content);
    } catch (error) {
      lastError = error;
      await new Promise(resolve => setTimeout(resolve, 1500 * attempt));
    }
  }
  throw lastError;
}

function storyBatchRequest(stories) {
  return stories.map(story => ({
    id: story.id,
    title: story.title,
    summary: story.summary,
    category: story.categoryLabel,
    sceneType: story.sceneType,
    pages: story.pages,
  }));
}

const SYSTEM_PROMPT = `You are an art director for a Vietnamese children's bedtime storybook for ages 2-6.
For each supplied story, write one English image-generation prompt for each page. Each prompt must depict the visual action, characters, setting, and mood of that exact page, not a generic illustration of the story.
Keep the main character's appearance consistent across all five pages by using the same short description for the character each time.
Show only the characters and objects that belong to that page. Do not add extra copies of the main character or unrelated animals and people.
Write for an image model: concrete subjects, poses, objects, background, lighting, and color mood. Do not include any text that should appear in the image.
Output ONLY valid JSON with this exact shape: {"stories":[{"id":"story-id","pages":["prompt for page 1","prompt for page 2","prompt for page 3","prompt for page 4","prompt for page 5"]}]}.
Every story must have exactly as many prompts as it has pages, in the same order.`;

async function generatePrompts(deepseekKey, selected, promptMap, forcePrompts) {
  const missing = selected.filter(story => forcePrompts || !promptMap.has(story.id));
  if (missing.length === 0) {
    console.log('Prompt truyện đã đầy đủ.');
    return;
  }
  console.log(`Sinh prompt cho ${missing.length} truyện bằng DeepSeek (${DEEPSEEK_MODEL})...`);
  const batchSize = 4;
  const batches = [];
  for (let i = 0; i < missing.length; i += batchSize) {
    batches.push(missing.slice(i, i + batchSize));
  }
  let processed = 0;
  await runPool(batches, 3, async (batch) => {
    try {
      const result = await callDeepSeek(
        deepseekKey,
        SYSTEM_PROMPT,
        JSON.stringify({ stories: storyBatchRequest(batch) }),
        8000,
      );
      const updates = [];
      for (const story of batch) {
        const item = (result?.stories || []).find(entry => entry?.id === story.id);
        const pages = Array.isArray(item?.pages) ? item.pages : null;
        if (!pages || pages.length !== story.pages.length || pages.some(page => typeof page !== 'string' || !page.trim())) {
          throw new Error(`prompt thiếu hoặc sai số trang cho ${story.id}`);
        }
        updates.push([story.id, pages.map(page => page.trim())]);
      }
      for (const [id, pages] of updates) {
        promptMap.set(id, pages);
      }
      savePromptMap(promptMap);
      processed += batch.length;
      console.log(`[${Math.min(processed, missing.length)}/${missing.length}] đã sinh prompt`);
    } catch (error) {
      console.error(`Batch lỗi (${batch.map(story => story.id).join(', ')}): ${error.message}`);
      for (const story of batch) {
        if (forcePrompts || !promptMap.has(story.id)) {
          try {
            const result = await callDeepSeek(
              deepseekKey,
              SYSTEM_PROMPT,
              JSON.stringify({ stories: storyBatchRequest([story]) }),
              8000,
            );
            const item = (result?.stories || []).find(entry => entry?.id === story.id);
            const pages = Array.isArray(item?.pages) ? item.pages : null;
            if (!pages || pages.length !== story.pages.length || pages.some(page => typeof page !== 'string' || !page.trim())) {
              throw new Error('prompt thiếu hoặc sai số trang');
            }
            promptMap.set(story.id, pages.map(page => page.trim()));
            savePromptMap(promptMap);
            processed += 1;
            console.log(`[riêng] ${story.id} OK`);
          } catch (singleError) {
            console.error(`[riêng] ${story.id}: ${singleError.message}`);
          }
        }
      }
    }
  });
}

async function generateImage(apiKey, prompt) {
  let lastError;
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    try {
      const response = await fetch('https://api.deepinfra.com/v1/openai/images/generations', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: FLUX_MODEL,
          prompt,
          n: 1,
          size: IMAGE_SIZE,
          response_format: 'b64_json',
        }),
      });
      if (!response.ok) {
        const detail = (await response.text()).slice(0, 400);
        throw new Error(`HTTP ${response.status}: ${detail}`);
      }
      const body = await response.json();
      const item = body?.data?.[0];
      if (item?.b64_json) return Buffer.from(item.b64_json, 'base64');
      if (item?.url) {
        const image = await fetch(item.url);
        if (!image.ok) throw new Error(`download HTTP ${image.status}`);
        return Buffer.from(await image.arrayBuffer());
      }
      throw new Error('response contained no image');
    } catch (error) {
      lastError = error;
      await new Promise(resolve => setTimeout(resolve, 1500 * attempt));
    }
  }
  throw lastError;
}

async function runPool(items, limit, worker) {
  let cursor = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      await worker(items[index]);
    }
  });
  await Promise.all(runners);
}

function writeManifest() {
  const keys = [];
  for (const story of BEDTIME_STORIES) {
    story.pages.forEach((_, pageIndex) => {
      const file = path.join(IMG_DIR, `${story.id}-p${pageIndex}.jpg`);
      if (fs.existsSync(file)) keys.push(`${story.id}:${pageIndex}`);
    });
  }
  fs.writeFileSync(
    MANIFEST_FILE,
    `// Tự sinh bởi scripts/generate-story-images-ai.mjs — không sửa tay.\nexport const GENERATED_STORY_IMAGE_KEYS = new Set(${JSON.stringify(keys, null, 2)});\n`,
    'utf8',
  );
  return keys.length;
}

async function main() {
  const args = process.argv.slice(2);
  const onlyIndex = args.indexOf('--only');
  const only = onlyIndex >= 0 ? new Set([args[onlyIndex + 1]]) : null;
  const force = args.includes('--force');
  const promptsOnly = args.includes('--prompts-only');
  const imagesOnly = args.includes('--images-only');

  const selected = BEDTIME_STORIES.filter(story => !only || only.has(story.id));
  const promptMap = loadPromptMap();

  if (!imagesOnly) {
    const deepseekKey = process.env.DEEPSEEK_API_KEY || readCredential('DEEPSEEK_API_KEY');
    if (!deepseekKey) {
      console.error('Thiếu DEEPSEEK_API_KEY trong biến môi trường hoặc ~/.dsh/.credentials.yaml');
      process.exitCode = 1;
      return;
    }
    await generatePrompts(deepseekKey, selected, promptMap, force);
    savePromptMap(promptMap);
  }
  if (promptsOnly) return;

  const apiKey = process.env.DEEPINFRA_API_KEY || readCredential('DEEPINFRA_API_KEY');
  if (!apiKey) {
    console.error('Thiếu DEEPINFRA_API_KEY trong biến môi trường hoặc ~/.dsh/.credentials.yaml');
    process.exitCode = 1;
    return;
  }

  const tasks = [];
  for (const story of selected) {
    const pages = promptMap.get(story.id);
    if (!pages || pages.length !== story.pages.length) continue;
    story.pages.forEach((_, pageIndex) => {
      tasks.push({
        file: path.join(IMG_DIR, `${story.id}-p${pageIndex}.jpg`),
        prompt: `${pages[pageIndex]}\n\n${STYLE}`,
        label: `${story.id} trang ${pageIndex + 1}`,
      });
    });
  }

  fs.mkdirSync(IMG_DIR, { recursive: true });
  const pending = tasks.filter(task => force || !fs.existsSync(task.file));
  console.log(`Tạo ${pending.length}/${tasks.length} ảnh truyện (${IMAGE_SIZE}) bằng ${FLUX_MODEL}...`);

  let done = 0;
  let failed = 0;
  await runPool(pending, 4, async (task) => {
    try {
      const bytes = await generateImage(apiKey, task.prompt);
      fs.writeFileSync(task.file, bytes);
      done += 1;
      console.log(`[${done + failed}/${pending.length}] ${task.label}`);
    } catch (error) {
      failed += 1;
      console.error(`[LỖI] ${task.label}: ${error.message}`);
    }
  });

  const manifestCount = writeManifest();
  console.log(`Hoàn tất: ${done} ảnh OK, ${failed} lỗi. Manifest: ${manifestCount} ảnh.`);
  if (failed > 0) process.exitCode = 1;
}

await main();
