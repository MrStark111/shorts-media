# Brief · DBD lore #1 — The Legion (ouverture)

- **Type** : explainer de lore (série Dead by Daylight, TikTok), ici l'OUVERTURE (hook).
- **Format** : 9:16, 1080x1920, 30 fps. Durée de l'ouverture : ~8-10 s (proposé, à valider).
- **Style** : à choisir parmi A/B/C/D (`out/legion_styles_ABCD.jpg`), puis gardé pour toute la série.
- **Son** : (à valider) score sombre + voix off FR ; aucun son généré sans accord.
- **Personnage** : Frank Morrison, tenue par défaut (masque KK_Head01 : sourire dentu au marqueur,
  cercle autour de l'œil gauche, balafre verticale sur l'œil droit, éclaboussures ; veste en cuir à
  capuche ; couteau de chasse). Références ouvertes sur deadbydaylight.wiki.gg le 25/12/2026.
- **Lore (backstory officielle du jeu)** : Frank, 19 ans, placé en familles d'accueil depuis ses 6 ans
  (Calgary), dernier père d'accueil Clive Andrews, arrive à Ormond (Alberta, 6 000 hab.). Rencontre
  Julie, Joey, Susie. Le groupe traîne au lodge abandonné du Mont Ormond ; masques, vandalisme, vols.
  Un soir, cambriolage du magasin qui avait viré Joey : un agent d'entretien attrape Julie, Frank le
  poignarde, puis force les trois autres à frapper chacun à leur tour. Ils enterrent le corps dans la
  neige boueuse du Mont Ormond ; Frank suit quelque chose dans le brouillard, les autres suivent ses
  traces… et disparaissent (l'Entité). Le corps est retrouvé près du lodge.
- **Hook** (vrai d'après le lore) : « 4 ADOS. 1 COUTEAU. 1 NUIT. »
- **Idée en une phrase** : quatre ados ordinaires d'une ville morte deviennent un seul tueur en une nuit.

## Épisode 1 complet (105 s) : `legionEp1`
- Film : `src/canvas-core/legionEp1.ts` ; scènes : `legionScenes.ts` ; main du style (grattage coloré A+C) pour toute scène : `scratchKit.ts`.
- Script et sources : `voice/legion_script.py` (backstory officielle + Archives Tome 3 « Soldiers of Mayhem », mémoires de Julie 471-480).
- Voix : Kokoro `ff_siwis` (gratuite, hors ligne, Apache-2.0), hauteur -8 %, `voice/make_voice.py` → `legion_voice.wav` + `legion_timing.json` (timing des mots estimé au prorata des lettres).
- Repères : `voice/make_cues.py` → `legionEp1.cues.json` (24 plans calés sur les phrases, grille 120 bpm = 15 images).
- Musique : `voice/make_score.py` (ré mineur, nappe, boîte à musique, battement de cœur, impacts, grattage à chaque planche), voix -15 LUFS, musique ~12 dB dessous, ~17 dB sous la parole ; mix final -14 LUFS.
- Choix assumés : le nom du journal (« Ormond Gazette ») et la marque du chocolat sont inventés (le lore n'en nomme pas) ; Julie, Joey, Susie sont montrés en silhouettes avec leurs tenues et masques officiels (concept art Behaviour), pas de visages inventés.
