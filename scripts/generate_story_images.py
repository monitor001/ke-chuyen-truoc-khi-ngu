"""Tạo bộ 45 ảnh minh họa sách tranh ru ngủ cho APP Kể Chuyện Trước Khi Ngủ bằng Grok (xAI Image API).

Cách chạy:
  1. Đặt biến môi trường XAI_API_KEY (hoặc thêm dòng XAI_API_KEY=... vào tệp .env ở thư mục gốc dự án).
  2. Chạy: python scripts/generate_story_images.py [--only <story-id> ...] [--force]
"""
from __future__ import annotations

import argparse
import base64
import io
import json
import os
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
IMG_DIR = ROOT / "assets" / "images"
XAI_IMAGE_URL = "https://api.x.ai/v1/images/generations"

STYLE_GUIDE = (
    "Cozy children's bedtime picture-book illustration in warm watercolor and soft gouache style, "
    "gentle textured brushstrokes, soothing night-time atmosphere, soft glowing moonlight and warm ambient light, "
    "adorable friendly characters suitable for Vietnamese preschool children ages 2-6, "
    "peaceful, dreamy, comforting composition, 16:9 widescreen. "
    "STRICT: NO text, NO letters, NO numbers, NO words, NO speech bubbles, NO watermarks anywhere in the image."
)

STORY_PROMPTS: list[tuple[str, str]] = [
    (
        "chu-gau-bong-tim-giac-mo",
        "A cute little brown teddy bear lying on a soft pillow under a cozy purple blanket in a warm bedroom, "
        "looking out a wooden window at a smiling fluffy white cloud floating across a deep indigo starry night sky "
        "with a glowing golden crescent moon, and a friendly owl perched on an oak tree branch outside.",
    ),
    (
        "dam-may-nho-buon-ngu",
        "A cute fluffy little white cloud with sleepy closed eyes and rosy cheeks curled up peacefully on a golden "
        "moonbeam hammock suspended in a deep starry night sky, surrounded by softly glowing tiny stars like nightlights.",
    ),
    (
        "dom-dom-den-long",
        "A tiny adorable firefly carrying a warm glowing golden lantern flying gently through a peaceful night garden, "
        "illuminating sleeping white daisy flowers, a little green frog resting on a lotus leaf by a pond, and a cozy bird nest on a tree branch.",
    ),
    (
        "tho-trang-va-chao-trang",
        "A cute little white rabbit wearing a soft blue apron sitting on a glowing golden crescent moon, gently stirring "
        "a sparkling silver pot of starlight porridge with a wooden spoon, warm fragrant golden steam swirling gently down toward starry clouds.",
    ),
    (
        "chuyen-tau-giac-mo",
        "A whimsical deep blue dream train with warm glowing windows puffing soft cotton-candy white clouds, gliding "
        "peacefully along a starry track through rolling lavender hills at night, with a cute bear and tabby cat peeking from windows.",
    ),
    (
        "ca-voi-hat-ru-dai-duong",
        "A gentle baby blue whale swimming peacefully through a calm deep-blue midnight ocean illuminated by soft moonbeams "
        "filtering from above, surrounded by tiny glowing fish and floating bubbles, serene underwater lullaby scene.",
    ),
    (
        "cay-co-thu-om-gio-dem",
        "A grand wise ancient tree with wide sheltering leafy branches in a moonlit forest clearing, gently cradling a "
        "sleeping brown squirrel in a hollow and a tiny hedgehog curled up in soft moss at its roots, fireflies floating softly.",
    ),
    (
        "chi-sao-nho-tap-toa-sang",
        "A tiny adorable glowing golden star with a sweet gentle smile shining warmly from a deep velvet-blue night sky "
        "down toward a cozy bedroom window where a little child peeks out happily before bedtime.",
    ),
    (
        "chiec-chan-am-cua-me",
        "A cute little Vietnamese toddler girl snuggled happily under a colorful handmade patchwork quilt with soft pastel "
        "fabric squares (stars, flowers, hearts) on a cozy wooden bed, warm bedside lamp glowing softly in a peaceful bedroom.",
    ),
    (
        "ban-nhac-cua-ba-chu-meo",
        "A cozy tabby cat curled up purring peacefully at the foot of a warm bed next to a sleeping child, soft rain droplets "
        "gently tapping on the bedroom window outside with a calm blue rainy night sky.",
    ),
    (
        "chu-nhim-nho-cat-do-choi",
        "An adorable little hedgehog in cozy pajamas gently placing a wooden toy truck and colorful wooden blocks into a "
        "neat blue toy box in a warm lamp-lit nursery bedroom before bedtime.",
    ),
    (
        "chu-cuu-bong-dem-sao",
        "A fluffy white little sheep lying on its back on a soft grassy hill at night, gazing peacefully up at a vast "
        "indigo sky filled with twinkling golden stars and a gentle crescent moon.",
    ),
    (
        "chiec-goi-biet-nghe-chuyen",
        "A sweet little child resting their cheek on a big soft fluffy white pillow that magically floats like a gentle "
        "dream boat across a calm starry sky with soft pastel clouds and golden stardust.",
    ),
    (
        "bup-sen-hong-khep-canh",
        "A delicate pink lotus bud gently closing its petals on a tranquil moonlit pond at dusk, surrounded by round green "
        "lotus leaves, soft mist, and warm reflections of the golden moon and stars on the water.",
    ),
    (
        "chu-oc-sen-va-ngoi-nha-nho",
        "A cute tiny snail tucked cozily inside its warm spiral shell resting under a sheltering green fern leaf in a "
        "peaceful moonlit garden with dewdrops and soft glowing fireflies.",
    ),
    (
        "co-tien-sao-mang-bui-ngu-ngon",
        "A gentle miniature bedtime fairy with translucent shimmering wings flying softly over cozy moonlit village rooftops, "
        "sprinkling warm golden stardust from a tiny glowing glass jar.",
    ),
    (
        "cay-cau-vong-di-ngu",
        "A soft pastel seven-colored rainbow gently curling up to rest on fluffy white clouds in a twilight lavender sky "
        "as twinkling evening stars and a smiling crescent moon appear.",
    ),
    (
        "chiec-den-ngu-hinh-mat-trang",
        "A cozy wooden bedside table with a glowing crescent-moon-shaped nightlight casting a warm golden amber light "
        "across a peaceful child's bedroom with a soft bed, plush bunny, and starry night outside the window.",
    ),
    (
        "ban-tay-am-cua-ba",
        "A heartwarming bedtime scene of a gentle Vietnamese father sitting beside a cozy bed, softly patting his young "
        "child's back under a warm blanket in the soft golden glow of a bedside lamp.",
    ),
    (
        "loi-cam-on-truoc-khi-ngu",
        "A loving Vietnamese mother and her little daughter sitting together on a cozy bed under a warm lamp, smiling "
        "peacefully with hands over their hearts, surrounded by three small glowing golden heart sparkles in the air.",
    ),
    (
        "chu-voi-con-ngu-giuong-rieng",
        "An adorable baby gray elephant wearing cute pajamas tucked proudly into its own small wooden bed with a soft "
        "star-patterned blanket, hugging a little teddy bear, with warm light glowing from the open doorway.",
    ),
    (
        "hai-anh-em-nha-gau-chuc-ngu-ngon",
        "Two cute little brown bear brothers in a cozy bedroom: the older bear gently tucking a soft blanket around his "
        "younger brother bear in bed, both smiling warmly under soft moonlight from the window.",
    ),
    (
        "khuc-hat-ru-cua-ba-ngoai",
        "A gentle loving Vietnamese grandmother with silver hair sitting beside a wooden bed on a warm summer night, "
        "softly waving a traditional woven bamboo fan over her peacefully sleeping grandchild, moonlit window behind.",
    ),
    (
        "chu-vit-con-tim-chiec-goi-mem",
        "A fluffy yellow duckling snuggling warmly underneath the soft white wing of Mother Duck inside a cozy reed nest "
        "by a calm moonlit pond with gentle ripples and fireflies.",
    ),
    (
        "chu-ca-heo-va-bong-bong-trang",
        "A cute playful baby dolphin swimming gently in calm midnight-blue ocean water, blowing translucent glowing bubbles "
        "that reflect the golden full moon above, serene dreamy underwater night scene.",
    ),
    (
        "chu-buom-nho-dau-tren-canh-hoa",
        "A delicate little purple butterfly with folded wings resting peacefully on a soft blooming pink rosebud in a "
        "moonlit flower garden with gentle dewdrops and twinkling stars above.",
    ),
    (
        "chiec-thuyen-giay-tren-song-sao",
        "A little folded white origami paper boat gliding serenely along a magical glowing river of stars and moonlight "
        "winding through soft night clouds, carrying a tiny sleepy teddy bear.",
    ),
    (
        "khinh-khi-cau-cua-nhung-giac-mo",
        "A whimsical cream-and-gold hot air balloon with a warm glowing lantern floating gently among fluffy pastel clouds "
        "in a starry indigo night sky, carrying a cozy woven basket filled with soft pillows and stars.",
    ),
    (
        "chiec-chuong-gio-hat-ru",
        "A delicate seashell wind chime hanging beside an open wooden bedroom window at night, swaying gently in a soft "
        "breeze with tiny glowing musical sparkles floating in the moonlight.",
    ),
    (
        "ong-trang-ke-chuyen-cho-sao-nho",
        "A kind smiling golden full moon in a deep midnight-blue sky surrounded by a cluster of adorable tiny glowing "
        "baby stars listening intently like children at storytime.",
    ),
    (
        "chu-cuoi-ngoi-goc-cay-da",
        "Vietnamese folktale bedtime scene: a friendly boy in traditional brown Vietnamese tunic (Chú Cuội) sitting peacefully "
        "under a grand banyan tree on a glowing golden full moon, gently playing a bamboo flute with floating stars.",
    ),
    (
        "co-tam-va-chu-ca-bong-nho",
        "Vietnamese folktale gentle dusk scene: a kind young Vietnamese maiden in traditional pastel áo tứ thân (Cô Tấm) "
        "kneeling by an old stone village well under a warm twilight sky, smiling at a cute little goby fish peeking up from the water.",
    ),
    (
        "cay-khe-ngot-va-chim-phuong-hoang",
        "Vietnamese folktale serene twilight scene: a lush green starfruit tree heavy with glowing golden starfruits in a "
        "peaceful village garden, with a magnificent gentle golden bird perched gracefully on a branch under a starry evening sky.",
    ),
    (
        "tho-ngoc-gia-huong-hoa-cuc",
        "A cute snowy-white Jade Rabbit sitting on the glowing moon under a starry night sky, gently pounding golden "
        "chrysanthemum petals in a small wooden mortar, releasing soft fragrant golden sparkles.",
    ),
    (
        "hat-gao-trang-ben-dam-sen",
        "Peaceful Vietnamese countryside at moonlit night: golden ripe rice paddies swaying gently beside a tranquil "
        "lotus pond under a big glowing moon, with cozy warm village houses glowing softly in the distance.",
    ),
    (
        "gau-nho-danh-rang-xinh-truoc-ngu",
        "An adorable little brown bear standing on a wooden step stool in a cozy warm bathroom, happily brushing its teeth "
        "with a blue toothbrush and foamy bubbles in front of a round mirror before bedtime.",
    ),
    (
        "be-may-tam-nuoc-am-thom-tho",
        "A cute little child wrapped in a fluffy warm hooded towel with soft soap bubbles and white pomelo blossoms "
        "floating gently in a cozy warm-lit bathroom, smiling fresh and ready for bed.",
    ),
    (
        "cun-con-cat-doi-dep-xinh",
        "An adorable little golden puppy in cozy pajamas neatly placing a pair of small red slippers side by side on a "
        "wooden shoe rack near a warm cozy home entrance at dusk.",
    ),
    (
        "tho-nho-uong-ly-sua-am",
        "A cute little bunny sitting on a cozy wooden chair holding a warm ceramic cup of steaming milk with both paws, "
        "warm golden lamp light in a peaceful kitchen before bedtime.",
    ),
    (
        "ban-tay-sach-cua-be-soc",
        "An adorable little brown squirrel standing by a cozy ceramic sink washing its tiny paws under gentle sparkling "
        "water with soft soap bubbles, a fluffy clean towel hanging nearby in warm evening light.",
    ),
    (
        "con-gian-nho-tan-nhu-dam-may",
        "A cute little orange tiger cub sitting peacefully on a soft rug taking a calm deep breath with closed eyes, "
        "watching a small fluffy cloud gently float away out the evening window, wooden blocks neatly beside.",
    ),
    (
        "loi-xin-loi-diu-dang-cua-meo-con",
        "A cute little kitten gently handing a colorful crayon back to a sweet white bunny with an apologetic warm smile "
        "in a cozy lamp-lit playroom, both friends smiling kindly at each other.",
    ),
    (
        "cai-om-am-ap-khi-ban-buon",
        "A heartwarming cozy scene of a cute brown teddy bear giving a warm comforting hug to a tiny brown squirrel "
        "sitting together on a soft cushion under warm evening light with gentle glowing hearts.",
    ),
    (
        "trai-tim-chia-se-cua-huou-cao-co",
        "A friendly gentle baby giraffe bending its long neck down in a peaceful twilight meadow to share fresh green "
        "leaves with a cute little rabbit and a tiny turtle, warm sunset-to-moonlight sky.",
    ),
    (
        "bong-hoa-khen-ngoi-cua-be",
        "A loving Vietnamese mother and her little child sitting together on a cozy bed before sleep, admiring a magical "
        "glowing five-petal pastel flower floating softly between them in warm starry bedtime light.",
    ),
]


def load_dotenv() -> None:
    candidates = [
        ROOT / ".env",
        ROOT.parent / "APP Be Gau Loi Hay" / ".env",
    ]
    for env_path in candidates:
        if not env_path.exists():
            continue
        for raw in env_path.read_text(encoding="utf-8").splitlines():
            line = raw.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            k = k.strip()
            v = v.strip().strip('"').strip("'")
            if k and k not in os.environ:
                os.environ[k] = v


def generate_one(api_key: str, model: str, story_id: str, prompt: str, force: bool) -> tuple[str, str]:
    out_path = IMG_DIR / f"{story_id}.jpg"
    if out_path.exists() and not force:
        return story_id, "skip"

    full_prompt = f"{prompt}\n\n{STYLE_GUIDE}"

    last_err = None
    for attempt in range(1, 4):
        try:
            body = json.dumps({
                "model": model,
                "prompt": full_prompt,
                "n": 1,
                "aspect_ratio": "16:9",
                "response_format": "b64_json",
            }).encode("utf-8")
            req = urllib.request.Request(
                XAI_IMAGE_URL,
                data=body,
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=180) as resp:
                payload = json.loads(resp.read().decode("utf-8"))
            items = payload.get("data") or []
            if not items or not items[0].get("b64_json"):
                raise RuntimeError(f"Empty image data from API: {str(payload)[:200]}")

            raw_bytes = base64.b64decode(items[0]["b64_json"])
            im = Image.open(io.BytesIO(raw_bytes)).convert("RGB")
            im = ImageOps.fit(im, (960, 540), Image.Resampling.LANCZOS)
            im.save(out_path, format="JPEG", quality=84, optimize=True)
            return story_id, f"ok ({out_path.stat().st_size:,} B)"
        except Exception as exc:
            last_err = exc
            time.sleep(2 * attempt)

    return story_id, f"FAIL: {last_err}"


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate 45 bedtime story illustrations via Gemini API.")
    parser.add_argument("--model", default="grok-imagine-image")
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--workers", type=int, default=5)
    parser.add_argument("--only", nargs="*")
    args = parser.parse_args()

    load_dotenv()
    api_key = os.environ.get("XAI_API_KEY")
    if not api_key:
        print("ERROR: XAI_API_KEY not found. Đặt XAI_API_KEY trong biến môi trường hoặc tệp .env.", file=sys.stderr)
        return 3

    IMG_DIR.mkdir(parents=True, exist_ok=True)
    selected = STORY_PROMPTS
    if args.only:
        wanted = set(args.only)
        selected = [p for p in STORY_PROMPTS if p[0] in wanted]

    ok = 0
    failed = 0
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        futures = {
            pool.submit(generate_one, api_key, args.model, sid, prompt, args.force): sid
            for sid, prompt in selected
        }
        for fut in as_completed(futures):
            sid, status = fut.result()
            print(f"[{sid}] {status}", flush=True)
            if status.startswith("FAIL"):
                failed += 1
            else:
                ok += 1

    print(f"Summary: ok/skip={ok}, failed={failed}, total={len(selected)}")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
