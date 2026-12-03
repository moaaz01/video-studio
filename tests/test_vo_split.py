"""One continuous take -> per-beat wavs: pauses, snapping, line boundaries, contiguity, word times."""
from __future__ import annotations

import json
import pathlib
import subprocess
import sys
import tempfile
import unittest

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

import vo_split  # noqa: E402

SR = 16000


def take(spans: list[tuple[float, float]], total: float) -> np.ndarray:
    """A tone where someone speaks, silence elsewhere."""
    x = np.zeros(int(total * SR), dtype=np.float32)
    for a, b in spans:
        t = np.arange(int(a * SR), int(b * SR))
        x[t] = 0.3 * np.sin(2 * np.pi * 220 * t / SR)
    return x


def word(w: str, s: float, e: float) -> dict:
    return {"w": w, "s": s, "e": e}


class TestPauses(unittest.TestCase):
    def test_finds_the_quiet_runs_and_ignores_short_ones(self) -> None:
        x = take([(0.0, 1.0), (1.4, 2.0), (2.08, 3.0)], 3.0)
        found = vo_split.pauses(x, SR, -36, 0.2)
        self.assertEqual(len(found), 1)  # 0.08 s is a breath, not a pause
        self.assertAlmostEqual(found[0][0], 1.0, delta=0.06)
        self.assertAlmostEqual(found[0][1], 1.4, delta=0.06)

    def test_snap_moves_a_cut_into_the_nearest_pause_only_within_reach(self) -> None:
        quiet = [(1.0, 1.4), (5.0, 5.3)]
        self.assertAlmostEqual(vo_split.snap(1.55, quiet), 1.2)
        self.assertAlmostEqual(vo_split.snap(3.0, quiet), 3.0)  # nothing near: stays


class TestPlan(unittest.TestCase):
    FILM = {"fps": 30, "bpm": 120, "beats": [
        {"id": "b01", "vo": ["عم تبيع بطاقات"]},
        {"id": "b02", "vo": ["تخيّل متجرك يبيع عنك"]},
        {"id": "b03", "vo": ["أهلاً بكم"]},
    ]}
    # misspelt by the recogniser, as real ASR is; the letter shares still find the lines
    WORDS = [word("عم", 0.1, 0.3), word("تبيع", 0.35, 0.7), word("بطاقات", 0.75, 1.2),
             word("تخيل", 1.6, 1.9), word("متجرك", 1.95, 2.3), word("يبيع", 2.35, 2.6), word("عنك", 2.65, 2.9),
             word("اهلا", 3.4, 3.7), word("بكم", 3.75, 4.0)]
    QUIET = [(1.25, 1.55), (2.95, 3.35)]

    def test_lines_start_in_the_pauses_on_whole_frames_and_tile_the_take(self) -> None:
        rows = vo_split.plan(self.FILM, self.WORDS, self.QUIET, 4.3, tail=2.0)
        self.assertEqual([r["id"] for r in rows], ["b01", "b02", "b03"])
        self.assertAlmostEqual(rows[1]["start"], 1.4, delta=1 / 30)
        self.assertAlmostEqual(rows[2]["start"], 3.15, delta=1 / 30)
        for a, b in zip(rows, rows[1:]):
            self.assertEqual(a["end"], b["start"])  # contiguous: no gap, no overlap
            self.assertAlmostEqual(a["start"] * 30, round(a["start"] * 30))
        self.assertEqual(rows[-1]["frames"], round((4.3 - rows[-1]["start"]) * 30) + 60)  # the held tail

    def test_a_line_heard_longer_than_written_does_not_drag_the_next_cut(self) -> None:
        # «أهلاً بكم» heard as four words: the letter share alone would cut inside line 2
        words = [word("عم", 0.1, 0.3), word("تبيع", 0.35, 0.7), word("بطاقات", 0.75, 1.2),
                 word("تخيل", 1.6, 1.9), word("متجرك", 1.95, 2.3), word("يبيع", 2.35, 2.6), word("عنك", 2.65, 2.9),
                 word("اهلا", 3.4, 3.7), word("بكم", 3.75, 4.0), word("هاي", 4.05, 4.2), word("هي", 4.25, 4.4)]
        self.assertEqual(vo_split.boundaries([" ".join(b["vo"]) for b in self.FILM["beats"]], words), [3, 7])

    def test_display_words_come_from_the_script_timed_by_the_take(self) -> None:
        rows = vo_split.plan(self.FILM, self.WORDS, self.QUIET, 4.3, tail=0)
        self.assertEqual([w["w"] for w in rows[1]["words"]], ["تخيّل", "متجرك", "يبيع", "عنك"])
        self.assertAlmostEqual(rows[1]["words"][0]["s"], 1.6 - rows[1]["start"], places=3)  # beat-local

    def test_heard_words_keep_their_times_and_the_rest_share_the_gap_by_letters(self) -> None:
        out = vo_split.time_words("واحد اثنين ثلاثة", [word("واحداثنين", 1.0, 1.6), word("ثلاثة", 1.7, 2.0)], 0.5, 2.4)
        self.assertEqual([w["w"] for w in out], ["واحد", "اثنين", "ثلاثة"])
        self.assertEqual((out[2]["s"], out[2]["e"]), (1.2, 1.5))  # matched: the recogniser's own time
        # «اثنين» is the closer match for the merged word «واحداثنين»; «واحد» has no room before it,
        # so the two share that sound instead of «واحد» getting zero length
        self.assertEqual((out[0]["s"], out[0]["e"]), (0.5, 0.8))
        self.assertEqual((out[1]["s"], out[1]["e"]), (0.8, 1.1))
        self.assertTrue(all(a["s"] < a["e"] <= b["s"] for a, b in zip(out, out[1:])))

    def test_alignment_keeps_order_and_skips_words_it_cannot_hear(self) -> None:
        pairs = vo_split.align(["MTN", "كاش،", "USDT"], [word("امتي", 0, 1), word("ان", 1, 2), word("كاش", 2, 3), word("يوس", 3, 4)])
        self.assertEqual(pairs, [(1, 2)])


class TestSplitCommand(unittest.TestCase):
    def test_the_wavs_play_back_as_the_original_take(self) -> None:
        x = take([(0.1, 1.2), (1.6, 2.9), (3.4, 4.0)], 4.3)
        with tempfile.TemporaryDirectory(dir=ROOT) as tmp:
            d = pathlib.Path(tmp)
            vo_split.write_wav(d / "take.wav", x, SR)
            (d / "asr.json").write_text(json.dumps(TestPlan.WORDS, ensure_ascii=False), encoding="utf-8")
            (d / "film.json").write_text(json.dumps(TestPlan.FILM, ensure_ascii=False), encoding="utf-8")
            rel = d.relative_to(ROOT).as_posix()
            done = subprocess.run([sys.executable, str(ROOT / "scripts" / "vo_split.py"), "split", "--film", f"{rel}/film.json",
                                   "--take", str(d / "take.wav"), "--asr", str(d / "asr.json"), "--dir", f"{rel}/vo", "--write"],
                                  capture_output=True, text=True, encoding="utf-8")
            self.assertEqual(done.returncode, 0, done.stderr)
            parts = [vo_split.read_take(d / "vo" / f"b0{i}-1.wav")[0] for i in (1, 2, 3)]
            joined = np.concatenate(parts)
            original = vo_split.read_take(d / "take.wav")[0]
            self.assertEqual(len(joined), len(original))
            self.assertTrue(np.array_equal(joined, original))  # sample-exact, no fades
            film = json.loads((d / "film.json").read_text(encoding="utf-8"))
            self.assertEqual(film["voice"]["take"], "continuous")
            self.assertTrue(all(b["bars"] > 0 and b["data"]["words"] for b in film["beats"]))


class TestContinuousTimeline(unittest.TestCase):
    """make_timeline: a slice that fills its beat passes only for a continuous take."""

    def compile(self, take: str | None, slice_s: float) -> subprocess.CompletedProcess:
        film = {"fps": 30, "bpm": 120, "beats": [{"id": "b01", "kind": "hook", "bars": 1.5, "vo": ["مرحبا"]}]}
        if take:
            film["voice"] = {"take": take}
        with tempfile.TemporaryDirectory(dir=ROOT) as tmp:
            d = pathlib.Path(tmp)
            rel = d.relative_to(ROOT).as_posix()
            (d / "film.json").write_text(json.dumps(film, ensure_ascii=False), encoding="utf-8")
            (d / "vo.json").write_text(json.dumps([{"id": "b01-1", "dur": slice_s}]), encoding="utf-8")
            return subprocess.run([sys.executable, str(ROOT / "scripts" / "make_timeline.py"), "--film", f"{rel}/film.json",
                                   "--vo", f"{rel}/vo.json", "--out", f"{rel}/t.json", "--style-out", f"{rel}/s.json"],
                                  capture_output=True, text=True, encoding="utf-8", errors="replace")

    def test_a_slice_as_long_as_its_beat_needs_the_continuous_take(self) -> None:
        self.assertEqual(self.compile("continuous", 3.0).returncode, 0)  # 1.5 bars = 3.0 s, no air by construction
        self.assertNotEqual(self.compile(None, 3.0).returncode, 0)  # separate lines still need their air

    def test_a_slice_longer_than_its_beat_still_fails(self) -> None:
        self.assertNotEqual(self.compile("continuous", 3.4).returncode, 0)


if __name__ == "__main__":
    unittest.main()
