import json, re
d=json.load(open('trapper_timing.json')); FPS=30; BEAT=15
P=d['phrases']; Wd=d['words']
def ph(i): return P[i]['start']
def word(pi, w):
    for x in Wd:
        if x['p']==pi and re.sub(r'[.,:…»« ]','',x['w']).lower()==w.lower(): return x['start']
    raise SystemExit(f'no word {w} in {pi}')
def snap(t): return max(0, int((t*FPS-4)//BEAT*BEAT))
IDS=[]; [IDS.append(p['scene']) for p in P if p['scene'] not in IDS]
S=[('open',0),('title',word(1,'Voici'))]+[(sid, ph(next(i for i,p in enumerate(P) if p['scene']==sid))) for sid in IDS[1:]]
shots=[]
for i,(sid,t) in enumerate(S):
    f=snap(t) if i else 0
    if shots and f<=shots[-1]['start']: f=shots[-1]['start']+BEAT
    shots.append(dict(id=sid,start=f))
N=int((d['duration']+1.6)*FPS)//BEAT*BEAT+BEAT
E=dict(mine=(0,'mine'),hommes=(0,"d'hommes"),explosion=(0,'explosion'),voici=(1,'Voici'),seattle=(2,'Seattle'),archie=(3,'Archie'),asticots=(3,'asticots'),
  faiblesse=(4,'faiblesse'),brise=(4,'brise'),machoire=(4,'mâchoire'),interdit=(5,"l'interdit"),resister=(5,'résister'),syndicat=(6,'syndicat'),rien=(6,'rien'),
  pieges=(7,'pièges'),grizzly=(8,'grizzly'),change=(8,'change'),oncle=(9,'oncle'),mere=(9,'mère'),pierre=(10,'pierre'),arrive=(10,'arrive'),aime=(10,"l'aime"),
  dollars=(11,'dollars'),haine=(12,'haine'),admiration=(12,"l'admiration"),folie=(13,'folie'),arme=(13,'armé'),galeries=(14,'galeries'),explosifs=(15,'explosifs'),
  sautent=(15,'sautent'),referment=(15,'referment'),massacre=(16,'massacre'),prouve=(16,'prouvé'),enferme=(17,'enferme'),partir=(17,'partir'),meurtres=(17,'meurtres'),
  brouillard=(18,'brouillard'),autre=(18,'autre'),crochets=(18,'crochets'),bete=(19,'bête'),asticot=(19,'asticot'),piege=(20,'piège'),broyer=(20,'broyer'),
  masque=(21,'masque'),sourire=(21,'sourire'),retrouve=(22,'retrouvé'),disparu=(22,'disparu'),sauve=(23,'sauvé'),chasse=(23,'chasse'))
ev={k:word(*v) for k,v in E.items()}; ev['abonne']=ph(24)
ev={k:round(v*FPS) for k,v in ev.items()}
KEY={'evan':'y','macmillan':'y','macmillan.':'y','archie':'y','trappeur':'y','seattle':'y','syndicat':'y',"l'entité":'y','masque':'y','sourire':'y','admiration':'y',
     'asticots':'r','asticot':'r','mâchoire':'r','tué':'r','explosion':'r','explosifs':'r','massacre':'r','sang':'r','crochets':'r','broyer':'r','haine':'r','folie':'r','mort':'r','meurtres':'r','grizzly':'r','pierre':'r','dents':'r'}
caps=[]
for pi,p in enumerate(P):
    ws=[w for w in Wd if w['p']==pi]; cur=[]
    def flush():
        global cur
        if cur: caps.append(dict(from_=round(cur[0]['start']*FPS),to=round(cur[-1]['end']*FPS)+2,words=[[w['w'],KEY.get(re.sub(r'[,.:…»« ]','',w['w']).lower(),'')] for w in cur])); cur=[]
    for w in ws:
        if w['w']=='«': continue
        cur.append(w)
        if w['w'][-1] in ',.:…»' or len(cur)>=3 or (len(cur)>=2 and len(w['w'])>8): flush()
    flush()
for a,b in zip(caps,caps[1:]): a['to']=min(a['to'],b['from_'])
json.dump(dict(fps=FPS,beat=BEAT,N=N,shots=shots,ev=ev,caps=[dict(f=c['from_'],t=c['to'],w=c['words']) for c in caps]),open('../src/canvas-core/trapperEp4.cues.json','w'),ensure_ascii=False)
print('N',N,N/FPS); print([(s['id'],s['start']) for s in shots]); print(len(caps))
