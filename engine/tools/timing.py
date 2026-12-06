"""Aligne les phrases du script sur les plages de parole détectées (silencedetect) puis répartit les mots."""
import json, math, re, subprocess, sys

VOICE = "src/voice_final.wav"
PHRASES = [l.strip() for l in open("phrases.txt") if l.strip()]
_OLD = [
    "What if you got trapped at the bottom of the Mariana Trench?",
    "Eleven kilometers down.", "No light.", "No rescue.", "Here's exactly what happens.",
    "Minute zero.", "You touch down in the Challenger Deep.", "Outside your tiny sub,",
    "the pressure is a thousand times stronger than at the surface.", "Like a car balanced on your fingertip.",
    "Minute three.", "A red light.", "Your battery is dying.", "The thrusters go silent.",
    "Minute ten.", "Total darkness.", "Two degrees outside.", "Your breath fogs the glass.",
    "Hour one.", "Something taps the window.", "Pale,", "shrimp-like scavengers.", "Hundreds of them.",
    "Hour two.", "Carbon dioxide is rising.", "Every breath feels heavier.",
    "And the nearest ship is seven miles straight up.",
    "Then...", "a dull clunk under your feet.", "Your sub carries tons of iron ballast,",
    "held by magnets that only work with power.", "The battery died,", "so the magnets let go.", "You start to rise.",
    "The failure that should have killed you is the one that saved you.",
    "Would you have survived?", "Tell me in the comments.", "And now,", "imagine it was you.", "What if you got trapped...",
]


def speech_intervals():
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", VOICE]))
    log = subprocess.run(["ffmpeg", "-hide_banner", "-i", VOICE, "-af", "silencedetect=noise=-38dB:d=0.18", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    iv, cur = [], 0.0
    for s, e in zip(starts, ends):
        if s > cur + 0.05:
            iv.append((cur, s))
        cur = e
    if dur > cur + 0.05:
        iv.append((cur, dur))
    return iv, dur


def weight(p):
    return len(re.sub(r"[^A-Za-z0-9]", "", p)) + 3


def align(iv):
    P, I = len(PHRASES), len(iv)
    w = [weight(p) for p in PHRASES]
    rate = sum(e - s for s, e in iv) / sum(w)
    pre = [0]
    for x in w:
        pre.append(pre[-1] + x)
    INF = 1e18
    # dp[i][j]: les i premières phrases dans les j premières plages ; une plage peut aussi rester vide de phrase (bruit)
    dp = [[INF] * (I + 1) for _ in range(P + 1)]
    bk = [[None] * (I + 1) for _ in range(P + 1)]
    dp[0][0] = 0
    for i in range(P + 1):
        for j in range(I):
            if dp[i][j] >= INF:
                continue
            d = iv[j][1] - iv[j][0]
            for k in range(i + 1, min(P, i + 6) + 1):
                pred = (pre[k] - pre[i]) * rate
                c = dp[i][j] + math.log(d / pred) ** 2
                if c < dp[k][j + 1]:
                    dp[k][j + 1], bk[k][j + 1] = c, (i, j)
            # sauter une plage très courte (respiration détectée comme parole)
            if d < 0.25 and dp[i][j] + 0.5 < dp[i][j + 1]:
                dp[i][j + 1], bk[i][j + 1] = dp[i][j] + 0.5, (i, j)
    i, j, groups = P, I, []
    while j > 0:
        pi, pj = bk[i][j]
        if pi != i:
            groups.append((pi, i, pj))
        i, j = pi, pj
    groups.reverse()
    return groups


def main():
    iv, dur = speech_intervals()
    groups = align(iv)
    words, phrases = [], []
    for a, b, j in groups:
        s, e = iv[j]
        tot = sum(weight(p) for p in PHRASES[a:b])
        t = s
        for k in range(a, b):
            pd = (e - s) * weight(PHRASES[k]) / tot
            phrases.append({"i": k, "text": PHRASES[k], "start": round(t, 3), "end": round(t + pd, 3)})
            ws = PHRASES[k].split()
            wt = [len(x) + 2 for x in ws]
            tt = t
            for x, ww in zip(ws, wt):
                wd = pd * ww / sum(wt)
                words.append({"w": x, "p": k, "start": round(tt, 3), "end": round(tt + wd, 3)})
                tt += wd
            t += pd
    json.dump({"duration": dur, "phrases": phrases, "words": words}, open("timing.json", "w"), indent=1)
    for p in phrases:
        print(f"{p['start']:6.2f}-{p['end']:6.2f}  {p['text']}")


if __name__ == "__main__":
    main()
