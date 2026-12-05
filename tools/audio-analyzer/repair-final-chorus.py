"""Sample-aligned local splice. Never changes or uploads the original audio."""
from pathlib import Path
import hashlib
import json
import numpy as np
import scipy
from scipy import signal
import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "public/private/audio/try-me.flac"
OUTPUT = ROOT / "public/private/audio/try-me-final-chorus-smooth.flac"
REVIEW = ROOT / "out/final-chorus-audio-repair"
CUT_SEC = 181.893
REQUESTED_RESUME_SEC = 199.823
FADE_SEC = 0.040


def main():
    audio, sr = sf.read(SOURCE, dtype="float64", always_2d=True)
    cut = round(CUT_SEC * sr)
    requested_lag = round((REQUESTED_RESUME_SEC - CUT_SEC) * sr)
    # Compare the same musical instant on both sides, with a bounded search.
    start, end = cut - round(.18 * sr), cut + round(.12 * sr)
    radius = round(.09 * sr)
    ref = audio[start:end].mean(axis=1)
    search_start = start + requested_lag - radius
    search = audio[search_start:end + requested_lag + radius].mean(axis=1)
    corr = signal.correlate(search, ref, mode="valid", method="fft")
    energy = signal.convolve(search ** 2, np.ones(len(ref)), mode="valid", method="fft")
    score = corr / np.sqrt(np.maximum(energy * np.sum(ref ** 2), 1e-20))
    best = int(np.argmax(score))
    lag = search_start + best - start
    fade = round(FADE_SEC * sr)
    left = cut - fade // 2
    right = left + fade
    # Complementary raised-cosine gains: matched signals must not get a +3dB boost.
    t = np.linspace(0, 1, fade)
    incoming = (0.5 - 0.5 * np.cos(np.pi * t))[:, None]
    outgoing_audio = audio[left:right]
    incoming_audio = audio[left + lag:right + lag]
    blend = outgoing_audio * (1 - incoming) + incoming_audio * incoming
    edited = np.concatenate([audio[:left], blend, audio[right + lag:]])
    assert len(edited) == len(audio) - lag
    assert np.array_equal(edited[:left], audio[:left])
    assert np.array_equal(edited[right:], audio[right + lag:])
    assert np.max(np.abs(edited)) <= max(1.0, float(np.max(np.abs(audio))))
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    REVIEW.mkdir(parents=True, exist_ok=True)
    sf.write(OUTPUT, edited, sr, subtype="PCM_24", format="FLAC")
    # A/B excerpts share a five-second lead-in and four-second tail.
    a = round((CUT_SEC - 5) * sr)
    b = round((CUT_SEC + 4) * sr)
    old_cut = round(CUT_SEC * 60) * sr // 60
    old_resume = round(REQUESTED_RESUME_SEC * 60) * sr // 60
    hard = np.concatenate([audio[:old_cut], audio[old_resume:]])
    sf.write(REVIEW / "before-hard-cut.wav", hard[a:b], sr, subtype="PCM_24")
    sf.write(REVIEW / "after-aligned-splice.wav", edited[a:b], sr, subtype="PCM_24")
    decoded, decoded_sr = sf.read(OUTPUT, always_2d=True)
    assert decoded_sr == sr and decoded.shape == edited.shape
    assert np.max(np.abs(decoded - edited)) <= 2 ** -23
    report = {
        "source": str(SOURCE.relative_to(ROOT)),
        "source_sha256": hashlib.sha256(SOURCE.read_bytes()).hexdigest(),
        "sample_rate": sr,
        "channels": audio.shape[1],
        "cut_sample": cut,
        "cut_sec": cut / sr,
        "requested_resume_sec": REQUESTED_RESUME_SEC,
        "aligned_resume_sample": cut + lag,
        "aligned_resume_sec": (cut + lag) / sr,
        "removed_samples": lag,
        "removed_sec": lag / sr,
        "correlation": float(score[best]),
        "crossfade_samples": fade,
        "crossfade_sec": fade / sr,
        "crossfade_stereo_rms_difference": float(np.sqrt(np.mean((outgoing_audio - incoming_audio) ** 2))),
        "duration_sec": len(edited) / sr,
        "peak_before": float(np.max(np.abs(audio))),
        "peak_after": float(np.max(np.abs(edited))),
        "output": str(OUTPUT.relative_to(ROOT)),
        "output_sha256": hashlib.sha256(OUTPUT.read_bytes()).hexdigest(),
        "versions": {"numpy": np.__version__, "scipy": scipy.__version__, "soundfile": sf.__version__},
        "listening_status": "pending human A/B review",
    }
    (REVIEW / "report.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
