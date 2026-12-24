"""Narration FR (Kokoro, gratuit). Usage : python3 voice.py <dossier modele> <dossier sortie>"""
import sys, json, subprocess, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
M,O=sys.argv[1:3]; SR=24000
k=Kokoro(M+'/kokoro.onnx',M+'/voices.bin')
# (texte lu, texte affiche, silence apres)
L=[("Ce jeu devait durer deux heures.","Ce jeu devait durer deux heures.",.30),
("Il s'est vendu à quinze millions d'exemplaires.","Il s'est vendu à 15 millions d'exemplaires.",.45),
("Deux mille quatorze. Adélaïde, Australie.","2014. Adélaïde, Australie.",.2),
("Deux amis, un bureau minuscule, et des restes au déjeuner.","Deux amis, un bureau minuscule, et des restes au déjeuner.",.3),
("Alors ils tentent un pari: demander de l'argent à des inconnus, sur Internet.","Alors ils tentent un pari : demander de l'argent à des inconnus, sur Internet.",.3),
("Objectif: trente-cinq mille dollars.","Objectif : 35 000 dollars.",.2),
("Ils en récoltent plus de cinquante-sept mille!","Ils en récoltent plus de 57 000 !",.4),
("Et là, le petit jeu se met à grandir.","Et là, le petit jeu se met à grandir.",.25),
("Grandir. Jusqu'à devenir un royaume.","Grandir... Jusqu'à devenir un royaume.",.5),
("Voici l'histoire vraie de Hollow Knight.","Voici l'histoire vraie de Hollow Knight.",0)]
t=.15; out=[np.zeros(int(SR*t))]; ph=[]
for say,show,gap in L:
    s,_=k.create(say,voice='ff_siwis',speed=1.08,lang='fr-fr')
    i=np.where(np.abs(s)>.01)[0]; s=s[max(0,i[0]-200):i[-1]+500]
    ph.append(dict(text=show,start=round(t,3),end=round(t+len(s)/SR,3)))
    out+=[s,np.zeros(int(SR*gap))]; t+=len(s)/SR+int(SR*gap)/SR
sf.write(O+'/voice.wav',np.concatenate(out),SR)
json.dump(dict(duration=round(t,3),phrases=ph),open('timing.json','w'),ensure_ascii=False,indent=1)
for p in ph: print(p)
