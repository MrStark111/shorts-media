"""Bruitages de « voiture dans le lac » (pas de musique, ambiances seulement)."""
import json, wave
import numpy as np
from scipy.signal import lfilter

SR = 48000
T = json.load(open("timing.json"))
P = lambda i: T["phrases"][i]["start"]
PE = lambda i: T["phrases"][i]["end"]
DUR = T["duration"]
N = int(DUR * SR) + SR
out = np.zeros(N); rng = np.random.default_rng(5)
t_ = lambda d: np.arange(int(d * SR)) / SR
lp = lambda x, a: lfilter([a], [1, a - 1], x)
def add(at, sig, g):
    i = int(max(at, 0) * SR); j = min(N, i + len(sig)); out[i:j] += sig[: j - i] * g
noise = lambda d: rng.normal(0, 1, int(d * SR))
def whoosh(d=0.5): t = t_(d); return lp(noise(d), 0.08) * np.sin(np.pi * t / d) ** 2
def splash(d=1.8): t = t_(d); return (lp(noise(d), 0.35) * np.exp(-t * 3) + lp(noise(d), 0.05) * np.exp(-t * 1.5) * 2) * np.minimum(1, t * 200)
def crash(d=1.2): t = t_(d); m = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in ((180, 7), (410, 9), (930, 12), (2100, 18))); return m * 0.5 + noise(d) * np.exp(-t * 14) + np.sin(2 * np.pi * 50 * t) * np.exp(-t * 6) * 1.5
def pop(d=0.5): t = t_(d); return noise(d) * np.exp(-t * 25) + np.sin(2 * np.pi * 90 * t) * np.exp(-t * 15)
def gurgle(d):
    s = np.zeros(int(d * SR))
    for _ in range(int(d * 14)):
        at = rng.uniform(0, d - 0.1); f = rng.uniform(180, 600); tt = t_(0.09); b = np.sin(2 * np.pi * (f + 1500 * tt) * tt) * np.exp(-tt * 40); i = int(at * SR); s[i:i + len(b)] += b
    return s + lp(noise(d), 0.03) * 0.8
def thud(d=0.35): t = t_(d); return np.sin(2 * np.pi * 70 * t) * np.exp(-t * 16) + lp(noise(d), 0.2) * np.exp(-t * 30) * 0.4
def glass(d=1.0): t = t_(d); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in ((2600, 8), (3900, 10), (5200, 14))) * 0.4 + thud(d) * 0.8
def motor(d): t = t_(d); return (np.sign(np.sin(2 * np.pi * 120 * t)) * 0.3 + np.sin(2 * np.pi * 240 * t)) * lp(np.ones(len(t)), 0.01) * 0.5
def beep(): t = t_(0.18); return np.sin(2 * np.pi * 1200 * t) * np.exp(-t * 10)
def heartbeat(): t = t_(0.3); return np.sin(2 * np.pi * 55 * t) * np.exp(-t * 14)
def gasp(d=0.7): t = t_(d); return lp(noise(d), 0.25) * np.sin(np.pi * t / d) ** 0.5 * np.exp(-t * 2)

tt = np.arange(N) / SR
# ambiance : vent nocturne au-dessus, grondement étouffé sous l'eau
amb = lp(lp(noise(N / SR), 0.004), 0.01); amb /= np.abs(amb).max()
out += amb * 0.12
drone = np.sin(2 * np.pi * 43 * tt) + 0.6 * np.sin(2 * np.pi * 45.5 * tt)
out += drone * np.clip((tt - P(7)) / 8, 0, 1) * np.clip((P(29) - tt) / 2, 0, 1) * 0.05

add(0.0, whoosh(0.6), 0.5); add(0.52, splash(), 0.9); add(0.52, crash(), 0.35); add(1.6, gurgle(2.0), 0.15)
add(P(4) - 0.02, crash(), 0.8); add(P(4) + 0.02, pop(), 0.9); add(P(6), splash(1.2), 0.35)
for c in (P(1), P(3), P(7), P(12), P(16), P(24), P(27)): add(c - 0.25, whoosh(), 0.22)
add(P(10), thud(), 0.6)
for k in range(5): add(P(13) + 0.1 + k * 0.33, thud(), 0.55)
hb = P(12)
while hb < P(22): add(hb, heartbeat(), 0.4); add(hb + 0.22, heartbeat(), 0.28); hb += 0.75
add(P(17), gurgle(PE(18) - P(17) + 0.5), 0.25)
add(P(20) + 0.0, glass(), 0.8)
add(P(22) + 0.05, thud(0.2), 0.4)
add(P(23) + 0.2, motor(1.8), 0.25)
add(P(25), gurgle(PE(26) - P(25)), 0.45); add(P(26) + 1.2, whoosh(1.5), 0.4)
add(P(27), gurgle(2.0), 0.3); add(PE(27) - 0.4, splash(0.9), 0.5); add(PE(27) - 0.2, gasp(), 0.6)
add(P(28), gurgle(2.5), 0.12)
add(P(32) + 1.0, whoosh(0.6), 0.5); add(P(32) + 1.52, splash(), 0.6)

out = out / max(1e-9, np.abs(out).max()) * 0.9
with wave.open("out/sfx.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())
print("ok", DUR)
