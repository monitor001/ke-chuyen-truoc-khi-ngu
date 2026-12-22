"""Generate missing bedtime story MP3s in Ke Chuyen Truoc Khi Ngu using VieNeu-TTS-Rust."""
import argparse
import io
import json
import pathlib
import re
import struct
import subprocess
import time
import urllib.request
import wave

import lameenc

ROOT = pathlib.Path(r"G:\APP Ke Chuyen Truoc Khi Ngu")
AUDIO_DIR = ROOT / "assets" / "audio"
VIENEU_DIR = pathlib.Path(r"G:\AI-Stack\TTS\VieNeu-TTS-Rust")
VIENEU_EXE = VIENEU_DIR / "vieneu.exe"


def wav_bytes_to_mp3(wav_bytes: bytes, target_bitrate: int = 64) -> bytes:
    with wave.open(io.BytesIO(wav_bytes), "rb") as wf:
        ch = wf.getnchannels()
        sw = wf.getsampwidth()
        sr = wf.getframerate()
        raw = wf.readframes(wf.getnframes())
    if sw != 2:
        raise ValueError(f"Unsupported sample width: {sw}")
    samples = struct.unpack(f"<{len(raw)//2}h", raw)
    if ch == 2:
        samples = [(samples[i] + samples[i + 1]) // 2 for i in range(0, len(samples) - 1, 2)]
    if sr == 48000:
        samples = [(samples[i] + samples[i + 1]) // 2 for i in range(0, len(samples) - 1, 2)]
        sr = 24000
    pcm = struct.pack(f"<{len(samples)}h", *samples)
    enc = lameenc.Encoder()
    enc.set_bit_rate(target_bitrate)
    enc.set_in_sample_rate(sr)
    enc.set_channels(1)
    enc.set_quality(2)
    return bytes(enc.encode(pcm) + enc.flush())


def wait_server(port: int, timeout: float = 90.0) -> None:
    url = f"http://127.0.0.1:{port}/health"
    t0 = time.time()
    while time.time() - t0 < timeout:
        try:
            with urllib.request.urlopen(url, timeout=2) as r:
                if r.status == 200:
                    return
        except Exception:
            time.sleep(0.5)
    raise RuntimeError(f"VieNeu server not healthy on port {port}")


def synthesize(port: int, text: str, voice: str) -> bytes:
    payload = json.dumps(
        {
            "model": "vieneu",
            "voice": voice,
            "input": text,
            "response_format": "wav",
        },
        ensure_ascii=False,
    ).encode("utf-8")
    req = urllib.request.Request(
        f"http://127.0.0.1:{port}/v1/audio/speech",
        data=payload,
        headers={"Content-Type": "application/json; charset=utf-8"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        return resp.read()


def load_stories_pages():
    out = subprocess.check_output(
        [
            "node",
            "-e",
            "import('file:///G:/APP%20Ke%20Chuyen%20Truoc%20Khi%20Ngu/src/stories.js').then(m => console.log(JSON.stringify(m.BEDTIME_STORIES.map(s => ({id: s.id, pages: s.pages})))));",
        ],
        text=True,
        encoding="utf-8",
    )
    return json.loads(out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice", default="ngoc_huyen")
    ap.add_argument("--port", type=int, default=18766)
    args = ap.parse_args()

    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    stories = load_stories_pages()
    missing = []
    for st in stories:
        for idx, text in enumerate(st["pages"]):
            key = f"{st['id']}-p{idx}"
            mp3_path = AUDIO_DIR / f"{key}.mp3"
            if not mp3_path.exists() or mp3_path.stat().st_size < 1000:
                missing.append((key, mp3_path, text.strip()))

    print(f"Total stories: {len(stories)} | Missing MP3 pages: {len(missing)}", flush=True)
    if not missing:
        return

    proc = subprocess.Popen(
        [str(VIENEU_EXE), "serve", "--host", "127.0.0.1", "--port", str(args.port)],
        cwd=str(VIENEU_DIR),
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
    )
    try:
        wait_server(args.port)
        print(f"VieNeu-TTS-Rust ready on port {args.port} (voice={args.voice})", flush=True)
        t_start = time.time()
        for i, (key, mp3_path, text) in enumerate(missing, 1):
            t0 = time.time()
            wav_data = synthesize(args.port, text, args.voice)
            mp3_data = wav_bytes_to_mp3(wav_data, target_bitrate=64)
            mp3_path.write_bytes(mp3_data)
            dt = time.time() - t0
            if i <= 3 or i % 10 == 0 or i == len(missing):
                elapsed = time.time() - t_start
                eta = (elapsed / i) * (len(missing) - i)
                print(
                    f"[{i:3d}/{len(missing)}] {key:36s} | {len(mp3_data)/1024:5.1f} KB | {dt:.2f}s | ETA {eta/60:.1f}m",
                    flush=True,
                )
        print(f"ALL DONE: generated {len(missing)} MP3s in {(time.time()-t_start)/60:.1f} min.", flush=True)
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except Exception:
            proc.kill()


if __name__ == "__main__":
    main()
