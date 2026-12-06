"""Bruitages synthétisés (pas de musique) calés sur la timeline finale."""
import json, wave
import numpy as np

SR, TEMPO = 48000, 1.0
T = json.load(open("timing.json"))
P = lambda i: T["phrases"][i]["start"] / TEMPO
DUR = T["duration"] / TEMPO
N = int(DUR * SR) + SR
out = np.zeros(N)
rng = np.random.default_rng(3)
t_ = lambda d: np.arange(int(d * SR)) / SR

def add(at, sig, gain):
    i = int(at * SR); j = min(N, i + len(sig)); out[i:j] += sig[: j - i] * gain

def lp(x, a):  # passe-bas 1 pôle
    y = np.empty_like(x); acc = 0.0
    for k in range(len(x)):
        acc += a * (x[k] - acc); y[k] = acc
    return y

def ping():
    t = t_(1.6); return np.sin(2 * np.pi * 1350 * t) * np.exp(-t * 4) + 0.35 * np.sin(2 * np.pi * 1350 * t) * np.exp(-np.maximum(t - 0.45, 0) * 5) * (t > 0.45)
def whoosh(d=0.5):
    t = t_(d); n = lp(rng.normal(0, 1, len(t)), 0.08); return n * np.sin(np.pi * t / d) ** 2
def beep():
    t = t_(0.14); return np.sign(np.sin(2 * np.pi * 880 * t)) * 0.5 * np.exp(-t * 6)
def powerdown():
    t = t_(1.4); f = 220 * np.exp(-t * 1.6); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.2)
def tap():
    t = t_(0.06); return rng.normal(0, 1, len(t)) * np.exp(-t * 120) + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 90)
def thump():
    t = t_(0.35); return np.sin(2 * np.pi * 52 * t) * np.exp(-t * 14)
def clunk():
    t = t_(1.5)
    low = np.sin(2 * np.pi * 45 * t) * np.exp(-t * 4)
    metal = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * dmp) for f, dmp in ((312, 6), (517, 8), (1033, 11))) / 3
    return low + 0.5 * metal + 0.4 * rng.normal(0, 1, len(t)) * np.exp(-t * 40)
def bubbles(d=3.0):
    sig = np.zeros(int(d * SR))
    for _ in range(70):
        at = rng.uniform(0, d - 0.1); f = rng.uniform(500, 1400); tt = t_(0.07)
        b = np.sin(2 * np.pi * (f + 4000 * tt) * tt) * np.exp(-tt * 60); i = int(at * SR); sig[i:i + len(b)] += b
    return sig

# fond grave sous-marin (ambiance, pas une musique)
rum = lp(lp(rng.normal(0, 1, N), 0.004), 0.01); rum /= np.abs(rum).max()
env = np.ones(N); e0, e1 = int(P(31) * SR), int(P(34) * SR); env[e0:e1] = np.linspace(1, 0.3, e1 - e0); env[e1:] = 0.3
out += rum * env * 0.10
def creak():
    t = t_(1.6); f = 70 + 25 * np.sin(2 * np.pi * 0.9 * t); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 1.6) * (0.6 + 0.4 * np.sin(2 * np.pi * 13 * t))
def hum(d):
    t = t_(d); return (np.sin(2 * np.pi * 60 * t) + 0.5 * np.sin(2 * np.pi * 120 * t) + 0.25 * np.sin(2 * np.pi * 180 * t)) * np.minimum(1, t * 8)
add(0.05, ping(), 0.35); add(P(38), ping(), 0.35)
for c in (P(5), P(9), P(12), P(14), P(17), P(18), P(22), P(27), P(31), P(34), P(38)):
    add(c - 0.25, whoosh(), 0.25)
add(P(6) + 1.0, thump(), 0.9); add(P(6) + 1.0, bubbles(1.2), 0.08)
add(P(7) + 0.4, creak(), 0.35)
for k in range(3):
    add(P(10) + k * 0.3, beep(), 0.18)
add(P(13) - 0.1, powerdown(), 0.35)
for k in range(5):
    add(P(19) + 0.15 + k * 0.22, tap(), 0.35)
for k in range(40):
    add(P(21) + rng.uniform(0, 1.2), tap(), 0.16)
hb = P(22)
while hb < P(25):
    add(hb, thump(), 0.5); add(hb + 0.22, thump(), 0.35); hb += 0.83
add(P(25) - 0.1, whoosh(2.6), 0.4)
add(P(27) - 0.02, clunk(), 0.8)
add(P(28), hum(P(29) - P(28) + 0.6) * np.linspace(1, 0, int((P(29) - P(28) + 0.6) * SR)) ** 0.3, 0.12)
for k in range(160):
    add(P(30) + 0.25 + rng.uniform(0, 1.4), tap(), 0.12)
add(P(31), bubbles(3.0), 0.22)
add(P(32), whoosh(3.0), 0.25)


# ---- V3 : couche inquiétante (ambiances, pas de musique) ----
def breath(d=1.6):
    t = t_(d); n = lp(rng.normal(0, 1, len(t)), 0.12); e = np.sin(np.pi * np.clip(t / (d * 0.45), 0, 1)) ** 2 * (t < d * 0.45) + 0.7 * np.sin(np.pi * np.clip((t - d * 0.5) / (d * 0.45), 0, 1)) ** 2 * (t > d * 0.5)
    return n * e
def groan(d=3.0, f0=55):
    t = t_(d); f = f0 * (1 + 0.25 * np.sin(2 * np.pi * 0.3 * t)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 2 * (0.7 + 0.3 * np.sin(2 * np.pi * 6 * t))
tt = np.arange(N) / SR
drone = (np.sin(2 * np.pi * 41 * tt) + 0.7 * np.sin(2 * np.pi * 43.3 * tt) + 0.3 * np.sin(2 * np.pi * 82 * tt))
denv = np.clip((tt - 2) / 6, 0, 1) * np.clip((P(31) + 2 - tt) / 2, 0, 1) * (1 + 0.6 * np.clip((tt - P(22)) / 6, 0, 1))
out += drone * denv * 0.06
add(P(3) - 0.2, groan(3.5, 48), 0.22); add(P(15), groan(3.0, 62), 0.2); add(P(7) + 1.8, groan(2.2, 90), 0.12)
for a, b, per, g in ((P(9), P(12), 1.9, 0.10), (P(17), P(22), 2.1, 0.12), (P(22), P(25), 1.25, 0.18)):
    x = a
    while x < b: add(x, breath(per * 0.9), g); x += per

out = out / max(1e-9, np.abs(out).max()) * 0.9
pcm = (np.clip(out, -1, 1) * 32767).astype(np.int16)
with wave.open("out/sfx3.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("ok", DUR)
