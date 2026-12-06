# Moteur 3D « Would You Survive? » (compte 2)

Film 3D three.js piloté par le temps (`window.renderAt(t)`), rendu image par image dans Chrome headless (SwiftShader), puis encodé avec ffmpeg.

## Installation
    cd engine && npm install          # installe three@0.170.0
    pip install playwright pillow numpy --break-system-packages

## Production d'une vidéo
1. Écrire le script EN (~1 000 caractères, 61-62 s), avec des balises ElevenLabs [whispers], [nervous], [dramatically].
2. Voix ElevenLabs « Jax » (w1ovTGXs1yF9qRmr8AO9), modèle eleven_v4, une seule prise.
3. `tools/timing.py` : phrases dans `phrases.txt`, voix dans `src/voice_final.wav` → `timing.json` (raccourcir les silences, puis atempo pour viser 61,8 s).
4. Dupliquer `films/mariana3.{html,js}` → nouveau film ; garder l'étalonnage, le HUD REC/données, les cartouches, les sous-titres et la caméra à l'épaule.
5. `python3 stills.py films/x.html /tmp/st t1 t2 …` → vérifier la planche contact.
6. `python3 capture.py films/x.html out/p0.mp4 0 31 30 1080 1920` (et 31 → fin), en deux processus parallèles.
7. Bruitages : `tools/sfx_*.py` (pas de musique), mixage voix + bruitages avec loudnorm -14 LUFS, H.264/AAC.
8. Push dans `videos/` → post Buffer (chaîne TikTok du compte 2, isAiGenerated).

Charte complète : document « compte2-would-you-survive-charte » du projet claude.ai « farming content ».
