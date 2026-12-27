import json, re
d=json.load(open('unknown_timing.json')); FPS=30; BEAT=15
P=d['phrases']; Wd=d['words']
def ph(i): return P[i]['start']
def word(pi, w):
    for x in Wd:
        if x['p']==pi and re.sub(r'[.,:…»«? ]','',x['w']).lower()==w.lower(): return x['start']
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
E=dict(personne=(0,'Personne'),cherchent=(0,'cherchent'),disparaissent=(0,'disparaissent'),voici=(1,'Voici'),mort=(2,'mort'),
  mythe=(3,'mythe'),scene=(4,'scène'),temoins=(4,'témoins'),amie=(5,'amie'),piste=(5,'piste'),motel=(6,'motel'),fil=(7,'fil'),
  annees=(8,'1800'),seance=(8,'séance'),evaporent=(9,"s'évaporent"),lumiere=(9,'lumière'),vides=(9,'vides'),voix=(10,'voix'),
  hopital=(11,'hôpital'),secte=(12,'secte'),zone=(12,'zone'),apple=(13,'Apple-Pie'),portes=(13,'portes'),noir=(14,'noir'),
  imite=(14,'imite'),vole=(14,'vole'),brouillard=(15,'brouillard'),dessine=(16,'dessine'),croquis=(16,'croquis'),attend=(16,'attend'),
  rien=(17,'Rien'),olivia=(18,'Olivia'),aide=(18,'Aide-moi'),lumieres=(19,'lumières'),ariella=(19,'Ariella'),sean=(19,'Sean'),
  brise=(20,'brise'),hurle=(20,'hurle'),sous=(21,'Sous'),ouvre=(21,'ouvre'),masse=(22,'masse'),tentacules=(22,'tentacules'),
  aspiree=(22,'aspirée'),arretent=(22,"s'arrêtent"),gouffre=(23,'gouffre'),dizaines=(23,'dizaines'),entite=(24,"L'Entité"),
  greenville=(24,'Greenville'),nom=(24,'nom'),reponds=(24,'réponds'))
ev={k:word(*v) for k,v in E.items()}; ev['abonne']=ph(25)
ev={k:round(v*FPS) for k,v in ev.items()}
KEY={"l'inconnu":'y','olivia':'y','greenville':'y',"l'entité":'y','apple-pie':'y','ariella':'y','sean':'y','brouillard':'y','cinéma':'y','motel':'y',
     'disparaissent':'r','disparu':'r','disparaît':'r','mort':'r','noir':'r','victimes':'r','voix':'r','hurle':'r','tentacules':'r','gouffre':'r','aide-moi':'r','attaquée':'r','vides':'r','spiritisme':'r'}
caps=[]
for pi,p in enumerate(P):
    ws=[w for w in Wd if w['p']==pi]; cur=[]
    def flush():
        global cur
        if cur: caps.append(dict(from_=round(cur[0]['start']*FPS),to=round(cur[-1]['end']*FPS)+2,words=[[w['w'],KEY.get(re.sub(r'[,.:…»« ]','',w['w']).lower(),'')] for w in cur])); cur=[]
    for w in ws:
        if w['w'] in ('«','»','?',':'): 
            if cur and w['w'] in ('?','»'): cur[-1]=dict(cur[-1],w=cur[-1]['w']+(' ?' if w['w']=='?' else ''))
            if w['w'] in ('?',':') : flush()
            continue
        cur.append(w)
        if w['w'][-1] in ',.:…»' or len(cur)>=3 or (len(cur)>=2 and len(w['w'])>8): flush()
    flush()
for a,b in zip(caps,caps[1:]): a['to']=min(a['to'],b['from_'])
json.dump(dict(fps=FPS,beat=BEAT,N=N,shots=shots,ev=ev,caps=[dict(f=c['from_'],t=c['to'],w=c['words']) for c in caps]),open('../src/canvas-core/unknownEp5.cues.json','w'),ensure_ascii=False)
print('N',N,N/FPS); print([(s['id'],s['start']) for s in shots]); print(len(caps))
