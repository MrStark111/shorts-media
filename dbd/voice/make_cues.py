import json, re
d=json.load(open('legion_timing.json')); FPS=30; BEAT=15
P=d['phrases']; Wd=d['words']
def ph(i): return P[i]['start']
def word(pi, w):
    for x in Wd:
        if x['p']==pi and x['w'].strip('.,:').lower()==w.lower(): return x['start']
    raise SystemExit(f'no word {w} in {pi}')
def snap(t): return max(0, int((t*FPS-4)//BEAT*BEAT))
S=[('open',0),('road',ph(2)),('sign',ph(3)),('bar',ph(4)),('sketch',ph(5)),('diner',ph(6)),('crew',ph(7)),('lodge',ph(8)),
   ('wall',ph(9)),('fire',word(9,'même')),('masks',ph(10)),('name',ph(11)),('store',ph(12)),('choc',word(12,'Accusé')),('breakin',ph(13)),
   ('aisle',ph(14)),('stab',ph(15)),('knife',ph(16)),('dig',ph(18)),('fog',ph(19)),('tracks',ph(20)),('paper',ph(21)),('entity',word(22,'Dans')),('end',ph(23))]
shots=[]
for i,(sid,t) in enumerate(S):
    f=snap(t) if i else 0
    if shots and f<=shots[-1]['start']: f=shots[-1]['start']+BEAT
    shots.append(dict(id=sid,start=f))
N=int((d['duration']+1.2)*FPS)//BEAT*BEAT+BEAT
ev=dict(joey=word(7,'Joey'),susie=word(7,'Susie'),k_joey=word(16,'Joey'),k_julie=word(16,'Julie'),k_susie=word(17,'Susie'),plante=word(15,'plante'),
        legion=word(1,'Légion'),ados=word(0,'ados'),couteau=word(0,'couteau'),nuit=word(0,'nuit'),abonne=ph(24),incendie=word(9,'incendie'),
        julie_d=word(5,'Julie'),entite=word(22,"l'Entité"),clive=word(3,'Clive'))
ev={k:round(v*FPS) for k,v in ev.items()}
# captions: chunks of <=3 words, break after punctuation
DISP={'dix-neuf':'19','six':'6'}
KEY={'frank':'y','morrison':'y','julie':'y','joey':'y','susie':'y','clive':'y','légion':'y','légion.':'y','entité':'y','ormond':'y','ormond.':'y','alberta':'y',
     'couteau':'r','sang':'r','corps':'r','dos':'r','tremblantes':'r','brouillard':'r','frapper':'r','incendie':'r','disparu':'r'}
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
json.dump(dict(fps=FPS,beat=BEAT,N=N,shots=shots,ev=ev,caps=[dict(f=c['from_'],t=c['to'],w=c['words']) for c in caps]),open('../src/canvas-core/legionEp1.cues.json','w'),ensure_ascii=False)
print('N',N,N/FPS); print([(s['id'],s['start']) for s in shots]); print(ev); print(len(caps))
