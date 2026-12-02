"""Original background track for the StageCall showcase, synthesized from scratch (no samples,
no downloaded audio), so it is fully owned. Punk-pop power chords, bass and drums at 140 BPM,
72 s to match the video. Writes public/music.wav.

Run: python3 make_music.py
"""
import wave
from pathlib import Path
import numpy as np

SR = 44100
BPM = 140
DUR = 72.0
BEAT = 60 / BPM
N = int(SR * DUR)
rng = np.random.default_rng(7)  # fixed seed: the same track every time


def env(n, attack=0.005, decay=0.25):
    t = np.arange(n) / SR
    a = np.clip(t / attack, 0, 1)
    return a * np.exp(-t / decay)


def saw(freq, n):
    t = np.arange(n) / SR
    return 2 * ((t * freq) % 1.0) - 1


def lowpass(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / np.sqrt(1 + (f / cutoff) ** 4)  # gentle 2nd-order-ish rolloff
    return np.fft.irfft(X, len(x))


def place(buf, sig, start):
    i = int(start * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i]


def midi(m):
    return 440 * 2 ** ((m - 69) / 12)


drums = np.zeros(N)
bass = np.zeros(N)
gtr = np.zeros(N)

# progression, one chord per bar (4 beats): E5 C5 G5 D5 (roots in MIDI)
prog = [40, 36, 43, 38]
bars = int(DUR / (4 * BEAT)) + 1

# percussion voices
k_n = int(0.35 * SR)
tk = np.arange(k_n) / SR
kick = np.sin(2 * np.pi * (45 + 110 * np.exp(-tk * 30)) * tk) * env(k_n, 0.001, 0.12)
s_n = int(0.25 * SR)
snare = (rng.standard_normal(s_n) * 0.7 + np.sin(2 * np.pi * 190 * np.arange(s_n) / SR) * 0.5) * env(s_n, 0.001, 0.07)
h_n = int(0.06 * SR)
hat = np.diff(rng.standard_normal(h_n + 1)) * env(h_n, 0.0005, 0.015) * 0.5

INTRO_END = 11.0          # scene 1 (the problem): hats, kick and soft bass only
for bar in range(bars):
    t0 = bar * 4 * BEAT
    root = prog[bar % 4]
    full = t0 >= INTRO_END - 0.01
    for b in range(4):
        tb = t0 + b * BEAT
        place(drums, kick, tb if (b % 2 == 0 or full) else tb)
        if full and b % 2 == 1:
            place(drums, snare, tb)
        for e in range(2):
            place(drums, hat * (1.0 if e == 0 else 0.6), tb + e * BEAT / 2)
        # bass: driving eighths on the root
        for e in range(2):
            n = int(BEAT / 2 * SR * 0.9)
            place(bass, saw(midi(root), n) * env(n, 0.003, 0.18) * (0.9 if full else 0.5), tb + e * BEAT / 2)
    if full:
        # palm-muted power chord eighths (root + fifth + octave), slightly detuned
        for e in range(8):
            n = int(BEAT / 2 * SR * 0.85)
            chord = sum(saw(midi(root + 12 + iv) * d, n) for iv in (0, 7, 12) for d in (0.997, 1.003))
            accent = 1.0 if e in (0, 3, 6) else 0.65
            place(gtr, np.tanh(chord * 1.6) * env(n, 0.004, 0.12) * accent, t0 + e * BEAT / 2)

bass = lowpass(bass, 700)
gtr = lowpass(gtr, 2600)
mix = drums * 0.55 + bass * 0.45 + gtr * 0.28

# arrangement: fade in over 1.5 s, lift at the result scene (53 s), fade out over the last 5 s
t = np.arange(N) / SR
mix *= np.clip(t / 1.5, 0, 1) * np.clip((DUR - t) / 5.0, 0, 1)
mix *= np.where(t >= 53.0, 1.12, 1.0)

mix = np.tanh(mix * 1.2)
mix /= np.max(np.abs(mix)) + 1e-9
mix *= 0.89  # about -1 dBFS peak; the video lowers it further under the captions

# a touch of stereo width: guitar slightly delayed on the right
left = mix
right = np.roll(mix, int(0.012 * SR)) * 0.95 + mix * 0.05
stereo = np.stack([left, right], axis=1)

out = Path(__file__).resolve().parent.parent / 'public' / 'music.wav'
with wave.open(str(out), 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((stereo * 32767).astype('<i2').tobytes())
print(out, f'{DUR:.0f} s')
