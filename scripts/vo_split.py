#!/usr/bin/env python3
"""One continuous voice take (a client MP3, an ElevenLabs export) -> one wav per beat.

A take recorded in one breath has no long gaps to cut on, and a per-beat wav that
is trimmed or faded makes the voice jump at every cut. This splits the take on
whole frames inside its own measured pauses, so the beats play back sample-
contiguous, and gives every beat the timing of its words for on-screen captions.

    python scripts/vo_split.py transcribe take.wav --out film/take-asr.json
    python scripts/vo_split.py split --film film/film.json --take take.wav \
        --asr film/take-asr.json --dir public/audio/vo/<slug> --tail 3 --write

`transcribe` runs faster-whisper locally (no credits; the Fish ASR answers 402 when
the account is empty). The audio is decoded here with scipy, not by PyAV: recent
PyAV builds reject faster-whisper's `metadata_errors` argument.

`split` assigns the ASR words to the film's VO lines by their share of letters (ASR
spelling may be wrong; the counts are close), puts each cut in the gap between two
words, moves it to the middle of the nearest measured pause, and rounds it to a
frame. The display words always come from the script: the ASR only times them.
With --write the film gets `bars` per beat, `data.words` per beat (beat-local
seconds) and `voice.take = "continuous"` (make_timeline then skips the per-line
air check, which a contiguous take cannot meet by construction).
"""
from __future__ import annotations

import argparse
import json
import pathlib
import re
import sys
import wave

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[1]
HARAKAT = re.compile(r"[ؐ-ًؚ-ٰٟـ]")
NOT_LETTER = re.compile(r"[^\w]|_")
WIN = 0.05  # envelope window (s)


def letters(text: str) -> int:
    return len(NOT_LETTER.sub("", HARAKAT.sub("", text)))


def read_take(path: pathlib.Path) -> tuple[np.ndarray, int]:
    """Mono float32 samples and rate from a 16-bit PCM wav."""
    with wave.open(str(path)) as w:
        sr, ch, n = w.getframerate(), w.getnchannels(), w.getnframes()
        raw = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768.0
    return (raw.reshape(-1, ch).mean(axis=1) if ch > 1 else raw), sr


def write_wav(path: pathlib.Path, x: np.ndarray, sr: int) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    pcm = np.clip(np.round(x * 32767.0), -32768, 32767).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def pauses(x: np.ndarray, sr: int, thr_db: float = -36.0, min_len: float = 0.2) -> list[tuple[float, float]]:
    """Runs quieter than `thr_db` (RMS over WIN) lasting at least `min_len` seconds."""
    win = max(1, int(sr * WIN))
    n = len(x) // win
    if n == 0:
        return []
    rms = np.sqrt((x[: n * win].reshape(n, win) ** 2).mean(axis=1))
    quiet = 20 * np.log10(rms + 1e-9) < thr_db
    out, i = [], 0
    while i < n:
        if not quiet[i]:
            i += 1
            continue
        j = i
        while j < n and quiet[j]:
            j += 1
        if (j - i) * WIN >= min_len:
            out.append((round(i * WIN, 3), round(j * WIN, 3)))
        i = j
    return out


def snap(t: float, quiet: list[tuple[float, float]], reach: float = 0.6) -> float:
    """The middle of the pause nearest `t` (within `reach` s), else `t` itself."""
    best, gap = t, reach
    for a, b in quiet:
        d = 0.0 if a <= t <= b else min(abs(t - a), abs(t - b))
        if d <= gap:
            best, gap = (a + b) / 2, d
    return best


NORM = str.maketrans({"أ": "ا", "إ": "ا", "آ": "ا", "ٱ": "ا", "ى": "ي", "ئ": "ي", "ؤ": "و", "ة": "ه"})


def norm(text: str) -> str:
    return NOT_LETTER.sub("", HARAKAT.sub("", text)).translate(NORM).lower()


def like(a: str, b: str) -> float:
    """How alike two words are, 0..1, after the usual Arabic folding."""
    from difflib import SequenceMatcher

    a, b = norm(a), norm(b)
    return SequenceMatcher(None, a, b).ratio() if a and b else 0.0


def boundaries(lines: list[str], words: list[dict]) -> list[int]:
    """Index of the first ASR word of each line after the first (len(lines) - 1 values).

    The share of letters only narrows the search (it drifts over a long take); the cut
    is the gap where the next line's first words and this line's last word are heard,
    with a little credit for a real pause.
    """
    share = np.cumsum([letters(t) for t in lines], dtype=float)
    share /= share[-1]
    sizes = np.cumsum([max(1, letters(w["w"])) for w in words], dtype=float)
    sizes /= sizes[-1]
    shown = [[w for w in re.split(r"\s+", t.replace("…", " ").strip()) if w] for t in lines]
    cuts, lo = [], 1
    for i, target in enumerate(share[:-1]):
        head, tail = shown[i + 1], shown[i]
        best, score = lo, -9.0
        for k in range(lo, len(words) - (len(lines) - 1 - len(cuts)) + 1):
            gap = words[k]["s"] - words[k - 1]["e"]
            heard = like(head[0], words[k]["w"]) + 0.5 * (like(head[1], words[k + 1]["w"]) if len(head) > 1 and k + 1 < len(words) else 0)
            heard += 0.5 * like(tail[-1], words[k - 1]["w"])
            s = heard + min(gap, 0.6) * 0.6 - abs(sizes[k - 1] - target) * 4
            if s > score:
                best, score = k, s
        cuts.append(best)
        lo = best + 1
    return cuts


def time_words(text: str, heard: list[dict], start: float, end: float) -> list[dict]:
    """Script words with times: the ASR's when the counts agree, else spread by letters."""
    shown = [w for w in re.split(r"\s+", text.replace("…", " ").strip()) if w]
    if heard and len(heard) == len(shown):
        return [{"w": w, "s": round(h["s"] - start, 3), "e": round(h["e"] - start, 3)} for w, h in zip(shown, heard)]
    a = (heard[0]["s"] if heard else start) - start
    b = (heard[-1]["e"] if heard else end) - start
    times: list[tuple[float, float] | None] = [None] * len(shown)
    for i, j in align(shown, heard):  # words the recogniser clearly heard keep their own times
        times[i] = (heard[j]["s"] - start, heard[j]["e"] - start)
    out, i = [], 0
    while i < len(shown):  # the rest share the span between their timed neighbours, by letters
        if times[i] is not None:
            out.append({"w": shown[i], "s": round(times[i][0], 3), "e": round(times[i][1], 3)})
            i += 1
            continue
        j = i
        while j < len(shown) and times[j] is None:
            j += 1
        lo = out[-1]["e"] if out else a
        hi = times[j][0] if j < len(shown) else b
        if j < len(shown) and hi - lo < 0.12 * (j - i):  # no room before a heard word: share its sound
            hi = (times[j][0] + times[j][1]) / 2
            times[j] = (hi, times[j][1])
        sizes = np.array([max(1, letters(w)) for w in shown[i:j]], dtype=float)
        edges = lo + (max(hi, lo) - lo) * np.concatenate([[0], np.cumsum(sizes) / sizes.sum()])
        out += [{"w": shown[i + k], "s": round(float(edges[k]), 3), "e": round(float(edges[k + 1]), 3)} for k in range(j - i)]
        i = j
    return out


def align(shown: list[str], heard: list[dict], floor: float = 0.55) -> list[tuple[int, int]]:
    """Order-keeping best matches between script words and heard words (an LCS by likeness)."""
    n, m = len(shown), len(heard)
    best = np.zeros((n + 1, m + 1))
    for i in range(n - 1, -1, -1):
        for j in range(m - 1, -1, -1):
            s = like(shown[i], heard[j]["w"])
            best[i, j] = max(best[i + 1, j], best[i, j + 1], best[i + 1, j + 1] + s if s >= floor else 0)
    pairs, i, j = [], 0, 0
    while i < n and j < m:
        s = like(shown[i], heard[j]["w"])
        if s >= floor and best[i, j] == best[i + 1, j + 1] + s:
            pairs.append((i, j))
            i, j = i + 1, j + 1
        elif best[i + 1, j] >= best[i, j + 1]:
            i += 1
        else:
            j += 1
    return pairs


def plan(film: dict, words: list[dict], quiet: list[tuple[float, float]], total: float, tail: float) -> list[dict]:
    """Per beat: start/end on the take (s, frame-aligned) and its timed script words."""
    fps = int(film.get("fps", 30))
    beats = [b for b in film["beats"] if b.get("vo")]
    if len(beats) != len(film["beats"]):
        raise SystemExit("every beat needs exactly one VO line for a continuous take")
    lines = [" ".join(b["vo"]) for b in beats]
    idx = boundaries(lines, words)
    cuts = [0.0]
    for k in idx:
        mid = (words[k - 1]["e"] + words[k]["s"]) / 2
        cuts.append(round(snap(mid, quiet) * fps) / fps)
    cuts.append(total)
    edges = [0, *idx, len(words)]
    out = []
    for i, b in enumerate(beats):
        a, z = cuts[i], cuts[i + 1]
        heard = words[edges[i]: edges[i + 1]]
        frames = round((z - a) * fps) + (round(tail * fps) if i == len(beats) - 1 else 0)
        out.append({"id": b["id"], "start": a, "end": z, "frames": frames, "words": time_words(lines[i], heard, a, z)})
    return out


def transcribe(args: argparse.Namespace) -> int:
    try:
        from faster_whisper import WhisperModel
        from scipy.signal import resample_poly
    except ImportError:
        print("pip install faster-whisper scipy", file=sys.stderr)
        return 1
    x, sr = read_take(pathlib.Path(args.take))
    audio = resample_poly(x, 16000, sr).astype(np.float32)
    model = WhisperModel(args.model, device="cpu", compute_type="int8")
    segs, _ = model.transcribe(audio, language=args.lang, word_timestamps=True, beam_size=5)
    words = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for s in segs for w in s.words]
    pathlib.Path(args.out).write_text(json.dumps(words, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(words)} words -> {args.out}")
    return 0


def split(args: argparse.Namespace) -> int:
    film_path = ROOT / args.film
    film = json.loads(film_path.read_text(encoding="utf-8"))
    x, sr = read_take(pathlib.Path(args.take))
    words = json.loads(pathlib.Path(args.asr).read_text(encoding="utf-8"))
    if words and "words" in words[0]:  # segment-shaped output (s/e/t/words): flatten
        words = [w for seg in words for w in seg["words"]]
    rows = plan(film, words, pauses(x, sr, args.thr), len(x) / sr, args.tail)
    fps, bar = int(film.get("fps", 30)), int(film.get("fps", 30)) * 4 * 60 / int(film.get("bpm", 120))
    folder = ROOT / args.dir
    print(f"{'beat':18s} {'start':>7s} {'end':>7s} {'frames':>6s}  first words")
    for r in rows:
        print(f"{r['id']:18s} {r['start']:7.2f} {r['end']:7.2f} {r['frames']:6d}  {' '.join(w['w'] for w in r['words'][:4])}")
        if args.write:
            write_wav(folder / f"{r['id']}-1.wav", x[int(round(r['start'] * sr)): int(round(r['end'] * sr))], sr)
    if args.write:
        by_id = {r["id"]: r for r in rows}
        for b in film["beats"]:
            r = by_id[b["id"]]
            b["bars"] = round(r["frames"] / bar, 6)
            b.setdefault("data", {})["words"] = r["words"]
        film.setdefault("voice", {})["take"] = "continuous"
        film_path.write_text(json.dumps(film, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        print(f"wrote {len(rows)} wavs to {args.dir} and bars + words to {args.film}")
    return 0


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")  # Arabic words on a Windows console
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    t = sub.add_parser("transcribe", help="local word-timed ASR of the take")
    t.add_argument("take")
    t.add_argument("--out", required=True)
    t.add_argument("--model", default="medium")
    t.add_argument("--lang", default="ar")
    s = sub.add_parser("split", help="cut the take into per-beat wavs on measured pauses")
    s.add_argument("--film", default="film/film.json")
    s.add_argument("--take", required=True, help="16-bit PCM wav (ffmpeg -i take.mp3 -ac 1 -ar 48000 take.wav)")
    s.add_argument("--asr", required=True, help="words from `transcribe` (or segment JSON with words)")
    s.add_argument("--dir", default="public/audio/vo")
    s.add_argument("--tail", type=float, default=2.5, help="seconds the last beat holds after the voice")
    s.add_argument("--thr", type=float, default=-36.0, help="pause threshold, dBFS RMS")
    s.add_argument("--write", action="store_true")
    a = ap.parse_args()
    return transcribe(a) if a.cmd == "transcribe" else split(a)


if __name__ == "__main__":
    sys.exit(main())
