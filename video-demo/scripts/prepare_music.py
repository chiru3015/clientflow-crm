"""Generate an original royalty-free corporate ambient track for the demo video."""
import os
import subprocess
import wave
import numpy as np

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(BASE, "assets", "music")
os.makedirs(OUT_DIR, exist_ok=True)
WAV = os.path.join(OUT_DIR, "clientflow_corporate_ambient.wav")
MP3 = os.path.join(OUT_DIR, "ClientFlow_CRM_Background_Music.mp3")

SR = 44100
DURATION = 187.0
N = int(SR * DURATION)
t = np.arange(N) / SR

# Note frequencies (equal temperament, A4 = 440 Hz)
def note(name):
    names = {"C": -9, "C#": -8, "D": -7, "D#": -6, "E": -5, "F": -4,
             "F#": -3, "G": -2, "G#": -1, "A": 0, "A#": 1, "B": 2}
    pitch, octave = name[:-1], int(name[-1])
    return 440.0 * (2 ** ((names[pitch] + (octave - 4) * 12) / 12.0))

# Cmaj7 -> Am7 -> Fmaj7 -> G6, eight seconds per chord
progression = [
    (["C3", "G3", "E4", "B4"], ["C4", "E4", "G4", "B4", "D5"]),
    (["A2", "E3", "C4", "G4"], ["A3", "C4", "E4", "G4", "B4"]),
    (["F2", "C3", "A3", "E4"], ["F3", "A3", "C4", "E4", "G4"]),
    (["G2", "D3", "B3", "E4"], ["G3", "B3", "D4", "E4", "A4"]),
]
CHORD_SECONDS = 8.0
bar_len = int(CHORD_SECONDS * SR)

pad = np.zeros((N, 2), dtype=np.float64)
bass = np.zeros((N, 2), dtype=np.float64)
arp = np.zeros((N, 2), dtype=np.float64)

# Soft pad with slow attack/release and gentle detuning
for start in range(0, N, bar_len):
    chord_index = (start // bar_len) % len(progression)
    roots, chord = progression[chord_index]
    end = min(start + bar_len, N)
    length = end - start
    env = np.ones(length)
    fade = int(0.9 * SR)
    if length > 2 * fade:
        env[:fade] = np.linspace(0, 1, fade)
        env[-fade:] = np.linspace(1, 0, fade)
    local_t = np.arange(length) / SR
    for i, n in enumerate(chord):
        freq = note(n)
        for detune, amp in [(-0.12, 0.35), (0.0, 0.5), (0.12, 0.35)]:
            phase = 2 * np.pi * (freq + detune) * local_t
            voice = np.sin(phase) + 0.12 * np.sin(2 * phase) + 0.04 * np.sin(3 * phase)
            pan = 0.5 + (i - 2) * 0.07
            pad[start:end, 0] += voice * env * amp * (1 - pan) * 0.045
            pad[start:end, 1] += voice * env * amp * pan * 0.045

    # Warm bass root, one octave below the pad root
    root_freq = note(roots[0]) / 2
    local_t = np.arange(length) / SR
    bass_env = np.minimum(1, local_t / 0.35) * np.minimum(1, (local_t[-1] - local_t) / 0.8)
    bass_note = np.sin(2 * np.pi * root_freq * local_t)
    bass_note += 0.25 * np.sin(2 * np.pi * root_freq * 2 * local_t)
    bass[start:end, 0] += bass_note * bass_env * 0.055
    bass[start:end, 1] += bass_note * bass_env * 0.055

    # Sparse piano-like arpeggio: one note every half second, soft and wide
    pattern = [0, 2, 4, 3, 1, 3, 4, 2, 0, 2, 3, 4, 2, 1, 3, 2]
    step = 0.5
    for k, note_index in enumerate(pattern):
        nstart = start + int(k * step * SR)
        if nstart >= end:
            break
        nlen = min(int(1.8 * SR), end - nstart)
        nt = np.arange(nlen) / SR
        freq = note(chord[note_index % len(chord)])
        decay = np.exp(-nt * 2.6)
        attack = np.minimum(1, nt / 0.012)
        tone = (np.sin(2 * np.pi * freq * nt) +
                0.28 * np.sin(2 * np.pi * freq * 2 * nt) +
                0.10 * np.sin(2 * np.pi * freq * 3 * nt))
        pan = 0.5 + (0.18 if k % 2 == 0 else -0.18)
        arp[nstart:nstart + nlen, 0] += tone * decay * attack * (1 - pan) * 0.035
        arp[nstart:nstart + nlen, 1] += tone * decay * attack * pan * 0.035

# Airy filtered noise bed (very quiet, no percussion)
rng = np.random.default_rng(20261204)
noise = rng.normal(0, 1, N)
# Cheap one-pole low-pass to soften the noise
for _ in range(2):
    noise = np.convolve(noise, np.ones(80) / 80, mode="same")
noise = noise / (np.max(np.abs(noise)) + 1e-9)
air = np.stack([noise * 0.006, np.roll(noise, 311) * 0.006], axis=1)

mix = pad + bass + arp + air
# Gentle global fade in/out
fade_in = int(3.0 * SR)
fade_out = int(5.0 * SR)
mix[:fade_in] *= np.linspace(0, 1, fade_in)[:, None]
mix[-fade_out:] *= np.linspace(1, 0, fade_out)[:, None]
# Normalize to a comfortable bed level, then leave headroom for narration
peak = np.max(np.abs(mix))
mix = mix / peak * 0.72
# Soft limiting
mix = np.tanh(mix * 1.15) / np.tanh(1.15)

pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
with wave.open(WAV, "w") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes(pcm.tobytes())

subprocess.run([
    "ffmpeg", "-y", "-i", WAV, "-c:a", "libmp3lame", "-b:a", "192k", MP3
], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
print(f"Created {MP3}")
