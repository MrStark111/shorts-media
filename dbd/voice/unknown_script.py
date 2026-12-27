# L'Inconnu (The Unknown) · Lore DBD épisode 5. Source : deadbydaylight.wiki.gg, page "The Unknown", section
# Lore (récit officiel du chapitre All Things Wicked) : le mémoire d'Olivia sur les légendes urbaines ; enquêter
# sur l'Inconnu invite presque aussitôt la mort ; la femme de Greenville disparue sur scène devant le public,
# son amie disparue en enquêtant, la police sans piste ; le motel, le mur d'indices, fil rouge et punaises jaunes ;
# la séance des années 1800, le cinéma des années 50 et le projectionniste, l'hôpital abandonné des années 60 ;
# culte ancien, zone 51, Projet Apple-Pie, portes vers d'autres dimensions ; il vit dans le noir, imite ses
# victimes, vole leur voix ; le détail du brouillard ; le croquis épinglé au centre ; 2 h du matin, « Olivia… »,
# « Aide-moi… », Ariella et Sean, la voix qui se brise, le brouillard noir sous la porte, la masse aux tentacules
# aspirée dans le brouillard, les voix qui l'appellent. Page "Greenville Square" (texte officiel de la carte) :
# dans le royaume de l'Entité, une créature erre dans les rues de Greenville, responsable de disparitions à
# travers le pays depuis des décennies.
# Chaque ligne = (scène, texte dit, balise d'émotion pour ElevenLabs v4).
LINES = [
 ("open",     "Personne ne sait ce que c'est. Et ceux qui cherchent… disparaissent.", "[whispering, ominous]"),
 ("open",     "Voici l'histoire de l'Inconnu.", "[dark]"),
 ("legend",   "C'est une légende urbaine. Un mal si terrible qu'enquêter sur lui, c'est déjà signer son arrêt de mort.", "[mysterious]"),
 ("thesis",   "Olivia est étudiante. Son mémoire porte sur les légendes urbaines, et elle veut prouver que l'Inconnu n'est qu'un mythe moderne.", "[calm, curious]"),
 ("stage",    "À Greenville, une femme a disparu sur scène, devant toute une salle de témoins.", "[grave]"),
 ("friend",   "Quelques semaines plus tard, son amie disparaît à son tour, en enquêtant. La police n'a aucune piste.", "[tense]"),
 ("motel",    "Alors Olivia part à Greenville. Elle s'installe dans un motel miteux, qui sent la cigarette et la moisissure.", "[low]"),
 ("board",    "Sur un mur, elle épingle des articles, des théories, et relie tout avec du fil rouge.", "[focused]"),
 ("seance",   "La première trace remonte aux années 1800 : une disparition, pendant une séance de spiritisme.", "[mysterious, slow]"),
 ("cinema",   "Dans les années 50, des étudiants s'évaporent dans un cinéma. Quand la lumière revient, leurs sièges sont vides.", "[eerie]"),
 ("voices",   "Cette nuit-là, le projectionniste entend des voix… dans la salle vide.", "[whispering]"),
 ("hospital", "Dans les années 60, ce sont des ados qui disparaissent, dans un hôpital abandonné.", "[ominous]"),
 ("theories", "Un démon invoqué par une secte ? Un extraterrestre échappé de la zone 51 ?", "[intrigued]"),
 ("apple",    "Ou un projet secret du gouvernement, nommé Apple-Pie, dont les expériences auraient ouvert des portes vers d'autres dimensions ?", "[conspiratorial]"),
 ("dark",     "Une chose revient toujours : il vit dans le noir. Il imite ses victimes. Il vole leur voix, pour attirer les suivantes.", "[chilling]"),
 ("fog",      "Mais à Greenville, il y a un détail en plus : un brouillard. Épais. Anormal.", "[slow, suspicious]"),
 ("sketch",   "Olivia rit, et dessine ce à quoi l'Inconnu pourrait ressembler. Elle épingle le croquis au centre du mur… et attend.", "[nervous laugh]"),
 ("nothing",  "Rien ne se passe.", "[flat]"),
 ("whisper",  "Puis, à deux heures du matin, un murmure, depuis la salle de bain : « Olivia… Aide-moi… »", "[whispering, creepy]"),
 ("flicker",  "Les lumières clignotent. « Ariella ? Sean ? Arrêtez vos blagues… »", "[scared]"),
 ("cry",      "Soudain, la voix se brise. Elle hurle, paniquée, comme si la créature derrière la porte était attaquée.", "[panicked, intense]"),
 ("door",     "Sous la porte, un brouillard noir s'infiltre. Olivia ouvre.", "[tense, slowing]"),
 ("tentacles","Une masse énorme, aux tentacules frénétiques, est aspirée dans le brouillard. Puis les cris s'arrêtent.", "[horrified]"),
 ("abyss",    "Devant elle, un gouffre noir. Et des dizaines de voix qui l'appellent, en lui promettant l'impossible.", "[haunting]"),
 ("square",   "L'Entité a pris l'Inconnu. Aujourd'hui, il erre dans les rues de Greenville. Alors, si tu entends ton nom dans le brouillard… ne réponds pas.", "[dark, slow]"),
 ("end",      "Abonne-toi pour le prochain lore de Dead by Daylight.", "[warm, inviting]"),
]
def prompt(): return "\n\n".join(f"{tag} {txt}" for _, txt, tag in LINES)
if __name__ == "__main__": p = prompt(); print(len(p)); print(p)
