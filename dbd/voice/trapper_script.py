# Evan MacMillan, le Trappeur · Lore DBD épisode 4. Sources (deadbydaylight.wiki.gg) :
# bio officielle (héritier du domaine MacMillan, main de fer, Archie sombre dans la folie, Evan devient son
# exécuteur, plus d'une centaine d'hommes menés dans les tunnels avant la détonation, "le pire massacre de
# l'histoire moderne", jamais prouvé ; Archie retrouvé mort et abandonné dans le sous-sol de son entrepôt,
# aucune trace d'Evan) ; Tome 1 "Blood, Brass and Grit" (Memories 1235-1244 : une des mines les plus
# rentables de Seattle, les ouvriers traités d'"asticots", la mâchoire brisée, le dessin comme défiance,
# le syndicat, les pièges à ours, l'histoire du grizzly qui change, l'oncle et la mère, la pierre au-dessus
# du lit, les amis qui le vendent pour quelques dollars, haine et admiration) ; Tome 23 "Cradle and Grave"
# (Memories 6079-6083 : il enferme son père au sous-sol pour partir, le brouillard, l'autre sous-sol couvert
# de sang et de crochets, le piège à ours, la bête qui l'appelle "asticot", le masque taillé dans son os).
# Chaque ligne = (scène, texte dit, balise d'émotion pour ElevenLabs v4).
LINES = [
 ("open",   "Une mine. Une centaine d'hommes. Une seule explosion.", "[slow, ominous]"),
 ("open",   "Voici l'histoire du Trappeur, Evan MacMillan.", "[dark]"),
 ("mine",   "Evan est l'héritier du domaine MacMillan, une des mines les plus rentables de Seattle.", "[calm, grave]"),
 ("father", "Son père, Archie, dirige ses ouvriers d'une main de fer. Il les appelle des asticots.", "[cold, disgusted]"),
 ("jaw",    "Avec son fils, il n'est pas plus tendre. Pour un simple signe de faiblesse, il lui brise la mâchoire.", "[grim]"),
 ("sketch", "En cachette, Evan dessine. Son père l'interdit. Alors pour lui, dessiner, c'est résister.", "[softly, wistful]"),
 ("union",  "Il s'est fait des amis parmi les mineurs. Ensemble, ils préparent un syndicat. Son père n'en sait rien.", "[hopeful, quiet]"),
 ("bear",   "Archie est obsédé par la chasse à l'ours. Il force son fils à poser des pièges dans la forêt.", "[ominous]"),
 ("story",  "Il raconte toujours la même histoire : un grizzly aurait tué son frère. Mais l'histoire change à chaque fois.", "[mysterious]"),
 ("truth",  "Evan en est sûr : c'est son père qui a tué son oncle. Et sa mère n'a pas disparu par accident.", "[low, chilling]"),
 ("stone",  "Une nuit, il se tient au-dessus du lit de son père, une pierre à la main. Mais il n'y arrive pas. Il l'aime encore.", "[tense, whispering]"),
 ("sold",   "Puis ses amis le vendent à son père, pour quelques dollars.", "[bitter]"),
 ("hate",   "Evan ressent de la haine pour eux. Et pour son père… de l'admiration.", "[slow, dark]"),
 ("snap",   "Quand Archie sombre dans la folie, Evan devient son bras armé.", "[menacing]"),
 ("tunnel", "Plus d'une centaine d'ouvriers sont menés au fond des galeries.", "[tense, building]"),
 ("blast",  "Puis les explosifs sautent. Et les tunnels se referment sur eux.", "[intense]"),
 ("news",   "On parlera du pire massacre de l'histoire moderne. Mais rien n'a jamais été prouvé.", "[grave]"),
 ("cellar", "Un jour, Evan enferme son père dans le sous-sol. Il veut juste partir. Plus de mine. Plus de meurtres.", "[tired, quiet]"),
 ("fog",    "Mais dans l'escalier, un brouillard noir l'avale. Et il se retrouve dans un autre sous-sol, couvert de sang et de crochets.", "[ominous, slowing]"),
 ("beast",  "Une bête surgit des marches. Elle l'appelle « asticot », comme son père.", "[menacing]"),
 ("snapT",  "Evan pose son piège à ours. La bête s'y fait broyer.", "[intense]"),
 ("mask",   "Dans l'os de la bête, il taille un masque. Un sourire, fait de ses dents.", "[chilling, slow]"),
 ("found",  "Archie sera retrouvé mort, abandonné dans le sous-sol de son entrepôt. Evan, lui, a disparu.", "[grave]"),
 ("end",    "Pour lui, l'Entité ne l'a pas enlevé. Elle l'a sauvé de son père. Et depuis, il chasse pour elle.", "[dark, slow]"),
 ("end",    "Abonne-toi pour le prochain lore de Dead by Daylight.", "[warm, inviting]"),
]
def prompt(): return "\n\n".join(f"{tag} {t}" for _,t,tag in LINES)
if __name__=="__main__":
    s=prompt(); print(s); print(len(s), sum(len(t) for _,t,_ in LINES))
