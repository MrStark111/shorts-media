import json, re
d=json.load(open('myers_timing.json')); FPS=30; BEAT=15
P=d['phrases']; Wd=d['words']
def ph(i): return P[i]['start']
def word(pi, w):
    for x in Wd:
        if x['p']==pi and x['w'].strip('.,:').lower()==w.lower(): return x['start']
    raise SystemExit(f'no word {w} in {pi}')
def snap(t): return max(0, int((t*FPS-4)//BEAT*BEAT))
S=[('open',0),('town',ph(2)),('house63',ph(3)),('clown',ph(4)),('judith',word(4,'tue')),('boy',ph(5)),('asylum',ph(6)),('cell',ph(7)),
   ('loomis',ph(8)),('eyes',word(9,'Derrière')),('escape',ph(10)),('car',word(10,'vole')),('store',ph(11)),('mask',ph(12)),('laurie',ph(13)),('hedge',ph(14)),
   ('babysit',ph(15)),('friends',ph(16)),('fight',ph(17)),('shots',ph(18)),('balcony',ph(19)),('gone',ph(20)),('entity',ph(21)),('notes',ph(22)),('realm',ph(23)),('end',ph(24))]
shots=[]
for i,(sid,t) in enumerate(S):
    f=snap(t) if i else 0
    if shots and f<=shots[-1]['start']: f=shots[-1]['start']+BEAT
    shots.append(dict(id=sid,start=f))
N=int((d['duration']+1.2)*FPS)//BEAT*BEAT+BEAT
ev=dict(enfant=word(0,'enfant'),couteau=word(0,'couteau'),nuit=word(0,'nuit'),myers=word(1,'Myers'),tue=word(4,'tue'),judith=word(4,'Judith'),
        huit=word(8,'huit'),sept=word(9,'sept'),annie=word(16,'Annie'),bob=word(16,'Bob'),lynda=word(16,'Lynda'),six=word(18,'six'),bascule=word(19,'bascule'),
        disparu=word(20,'disparu'),entite=word(21,"l'Entité"),abonne=ph(25),jamais=word(24,'jamais'),muet=word(5,'Muet'),hurler=word(7,'hurler'),
        oct=word(10,'Trente'),masque=word(11,'masque'),laurie=word(13,'Laurie'),lampkin=word(23,'Lampkin'))
ev={k:round(v*FPS) for k,v in ev.items()}
# captions: chunks of <=3 words, break after punctuation
DISP={'six':'6','huit':'8','sept':'7','Trente':'30','1963,':'1963,'}
KEY={'michael':'y','myers':'y','myers.':'y','judith':'y','loomis':'y','laurie':'y','strode':'y','annie':'y','bob':'y','lynda':'y','haddonfield':'y','illinois':'y',"l'entité":'y','entité':'y','sam':'y','lampkin':'y','grove':'y',"smith's":'y',
     'couteau':'r','tue':'r','hurler':'r','mal':'r','balles':'r','disparu':'r','proie':'r','tombent':'r','brouillard':'r','couteaux':'r','chasse':'r'}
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
json.dump(dict(fps=FPS,beat=BEAT,N=N,shots=shots,ev=ev,caps=[dict(f=c['from_'],t=c['to'],w=c['words']) for c in caps]),open('../src/canvas-core/myersEp2.cues.json','w'),ensure_ascii=False)
print('N',N,N/FPS); print([(s['id'],s['start']) for s in shots]); print(ev); print(len(caps))
