import json, re
d=json.load(open('dwight_timing.json')); FPS=30; BEAT=15
P=d['phrases']; Wd=d['words']
def ph(i): return P[i]['start']
def word(pi, w):
    for x in Wd:
        if x['p']==pi and x['w'].strip('.,:').lower()==w.lower(): return x['start']
    raise SystemExit(f'no word {w} in {pi}')
def snap(t): return max(0, int((t*FPS-4)//BEAT*BEAT))
IDS=['open','school','tryout','costume','office','lazar','rose','coffee','crash','settle','woods','moonshine','alone','hike','fog','entity','trial','leader','glasses','end']
S=[('open',0),('follow',ph(1)),('title',word(1,'Voici'))]+[(sid, ph(next(i for i,p in enumerate(P) if p['scene']==sid))) for sid in IDS[1:]]
shots=[]
for i,(sid,t) in enumerate(S):
    f=snap(t) if i else 0
    if shots and f<=shots[-1]['start']: f=shots[-1]['start']+BEAT
    shots.append(dict(id=sid,start=f))
N=int((d['duration']+1.2)*FPS)//BEAT*BEAT+BEAT
ev=dict(voici=word(1,'Voici'),force=word(0,'force'),arme=word(0,"d'arme"),courage=word(0,'courage'),dwight=word(1,'Dwight'),football=word(3,'football'),basket=word(3,'basket'),moyenne=word(3,'moyenne'),
        deguise=word(4,'déguise'),peak=word(5,'Peak'),avis=word(5,'avis'),dwitch=word(6,'Dwitch'),hurle=word(6,'hurle'),renvoyer=word(7,'renvoyer'),rose=word(7,'Rose'),verse=word(8,'verse'),rire=word(8,'rire'),promet=word(8,'promet-il'),
        ferme=word(9,'ferme'),millions=word(10,'millions'),excuses=word(10,"d'excuses"),refuse=word(10,"l'argent"),foret=word(11,'forêt'),alcool=word(12,"l'alcool"),gorgee=word(12,'gorgée'),
        seul=word(13,'Seul'),abandonne=word(13,'abandonné'),brouillard=word(15,'brouillard'),jamais=word(15,'jamais'),entite=word(16,"L'Entité"),invisible=word(17,'invisible'),ordres=word(18,'ordres'),suivent=word(18,'suivent'),
        aveugle=word(19,'aveugle'),meneur=word(20,'meneur'),abonne=ph(21))
ev={k:round(v*FPS) for k,v in ev.items()}
# captions: chunks of <=3 words, break after punctuation
DISP={'22,':'22,'}
KEY={'dwight':'y','fairfield':'y','fairfield.':'y','lazar':'y','rose':'y','peak':'y','22':'y','dwitch':'y',"l'entité":'y','meneur':'y','lunettes':'y',
     'abandonné':'r','seul':'r','brouillard':'r','drogue':'r','hurle':'r','renvoyer':'r','ferme':'r','dérape':'r','aveugle':'r','risée':'r','épreuves':'r','millions':'y','excuses':'y'}
caps=[]
for pi,p in enumerate(P):
    ws=[w for w in Wd if w['p']==pi]; cur=[]
    def flush():
        global cur
        if cur: caps.append(dict(from_=round(cur[0]['start']*FPS),to=round(cur[-1]['end']*FPS)+2,words=[[DISP.get(w['w'],w['w']),KEY.get(re.sub(r'[,.:]','',w['w']).lower(),'')] for w in cur])); cur=[]
    for w in ws:
        cur.append(w)
        if w['w'][-1] in ',.:' or len(cur)>=3 or (len(cur)>=2 and len(w['w'])>8): flush()
    flush()
for a,b in zip(caps,caps[1:]): a['to']=min(a['to'],b['from_'])
json.dump(dict(fps=FPS,beat=BEAT,N=N,shots=shots,ev=ev,caps=[dict(f=c['from_'],t=c['to'],w=c['words']) for c in caps]),open('../src/canvas-core/dwightEp3.cues.json','w'),ensure_ascii=False)
print('N',N,N/FPS); print([(s['id'],s['start']) for s in shots]); print(ev); print(len(caps))
