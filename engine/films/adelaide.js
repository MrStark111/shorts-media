// Ouverture "dessin anime historique" : la creation de Hollow Knight. Decors et personnages originaux.
// Pilote par le temps : window.renderAt(t). Un plan = une entree de SHOTS.
const g=document.getElementById('c').getContext('2d'),W=1080,H=1920,TAU=Math.PI*2;
const INK='#2b1a22',CREAM='#f7e6c4',RED='#e2533d',GOLD='#f6b93b',TEAL='#1f8a8c',NAVY='#22304f',SKIN='#f3bf94',SKIN2='#c98558';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,u)=>a+(b-a)*u,ease=u=>{u=cl(u);return u*u*(3-2*u)};
const pop=u=>{u=cl(u);return u>=1?1:1+Math.pow(2,-9*u)*Math.sin((u*8-.75)*TAU/3)*-1*-1};
const rnd=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
let T=0;const boil=n=>(rnd(n+Math.floor(T*8)*17)-.5)*3;
const at=(x,y,f,s=1,r=0,sy=s)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,sy);f();g.restore()};
const ink=(fill,w=9)=>{g.lineJoin=g.lineCap='round';if(fill){g.fillStyle=fill;g.fill()}if(w){g.strokeStyle=INK;g.lineWidth=w;g.stroke()}};
const poly=(p,fill,w=9)=>{g.beginPath();p.forEach(([x,y],i)=>g.lineTo(x+boil(i),y+boil(i+50)));g.closePath();ink(fill,w)};
const box=(x,y,w,h,fill,lw=9)=>poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],fill,lw);
const rr=(x,y,w,h,r,fill,lw=9)=>{g.beginPath();g.roundRect(x,y,w,h,r);ink(fill,lw)};
const el=(x,y,a,b,fill,lw=9)=>{g.beginPath();g.ellipse(x,y,a+boil(a)*.5,b+boil(b)*.5,0,0,TAU);ink(fill,lw)};
const line=(p,c=INK,w=9)=>{g.beginPath();p.forEach(q=>g.lineTo(...q));g.lineJoin=g.lineCap='round';g.strokeStyle=c;g.lineWidth=w;g.stroke()};
const curve=(x,y,a,b,x2,y2,c=INK,w=9)=>{g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(a,b,x2,y2);g.lineCap='round';g.strokeStyle=c;g.lineWidth=w;g.stroke()};
const txt=(s,x,y,size,fill='#fff',o=INK,lw=size*.2)=>{g.font=size+'px IB';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';if(o){g.strokeStyle=o;g.lineWidth=lw;g.strokeText(s,x,y)}g.fillStyle=fill;g.fillText(s,x,y)};
const bg=(a,b)=>{const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(-900,-900,W+1800,H+1800)};
const rays=(x,y,c,sp=.15,n=16)=>{g.fillStyle=c;for(let i=0;i<n;i++){const a=i/n*TAU+T*sp;g.beginPath();g.moveTo(x,y);g.lineTo(x+2600*Math.cos(a),y+2600*Math.sin(a));g.lineTo(x+2600*Math.cos(a+TAU/n/2),y+2600*Math.sin(a+TAU/n/2));g.fill()}};
const glow=(x,y,r,c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)};
const cam=(x,y,z,f,r=0)=>{g.save();g.translate(W/2,H/2);g.scale(z,z);g.rotate(r);g.translate(-x,-y);f();g.restore()};
const fmt=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,' ');
// Personnage : tete ~ 150 de rayon, buste dessous. m = bouche, look = regard, arm = bras leves (0-1)
function guy(o){const {hair=0,shirt=TEAL,skin=SKIN,m='smile',look=[0,0],arm=0,brow=0,body=1}=o,br=Math.sin(T*5+hair)*5;
 if(body){for(const s of[-1,1]){const hx=s*mix(170,250,arm),hy=mix(420,20,arm)+Math.sin(T*16+s)*12*arm;curve(s*120,230,s*mix(210,260,arm),mix(330,220,arm),hx,hy,INK,72);curve(s*120,230,s*mix(210,260,arm),mix(330,220,arm),hx,hy,shirt,54);el(hx,hy,38,38,skin)}
  g.beginPath();g.moveTo(-150,460);g.quadraticCurveTo(-165,150,0,140);g.quadraticCurveTo(165,150,150,460);g.closePath();ink(shirt);
  if(hair%2)for(let y=230;y<440;y+=70)line([[-138,y],[138,y]],'rgba(255,255,255,.55)',18);else poly([[-45,150],[0,215],[45,150]],CREAM,7)}
 at(0,br,()=>{if(hair==1)for(let i=0;i<9;i++){const a=Math.PI*(1+i/8);el(150*Math.cos(a),-10+150*Math.sin(a),58,58,'#6b3a24')}
  if(hair==3)el(0,20,178,190,'#33284a');
  for(const s of[-1,1])el(s*150,20,28,36,skin);
  el(0,0,150,155,skin);
  if(hair==0||hair==4){g.beginPath();g.arc(0,-22,154,Math.PI,TAU);g.closePath();ink(hair?'#efefef':RED);if(!hair)rr(20,-46,200,40,20,'#b63c2b')}
  if(hair==1){for(let i=0;i<5;i++)el(-90+i*45,-120-(i%2)*14,40,36,'#6b3a24',0)}
  if(hair==2)poly([[-152,-10],[-140,-130],[-60,-90],[-20,-175],[40,-100],[110,-150],[152,-10],[60,-60],[-40,-50]],'#e9b04a');
  if(hair==3){g.beginPath();g.moveTo(-150,0);g.quadraticCurveTo(-60,-190,150,0);g.quadraticCurveTo(80,-70,0,-70);g.quadraticCurveTo(-90,-60,-150,0);ink('#33284a')}
  const wide=m=='wow'?1.25:1,bl=(T*.45+hair*.21)%1<.035?.1:1;
  for(const s of[-1,1]){el(s*55,5,36*wide,42*wide*bl,'#fff',7);if(bl==1)el(s*55+look[0]*16,5+look[1]*18,13,15,INK,0);line([[s*90,-60-brow*18+(brow<0?16:0)],[s*25,-60-brow*18+(brow<0?-16:0)]],INK,12)}
  if(hair==1)for(const s of[-1,1]){g.beginPath();g.arc(s*55,5,52,0,TAU);ink(null,8)}
  g.beginPath();if(m=='wow'){g.ellipse(0,95,30,38,0,0,TAU);ink('#7a1f2b')}else if(m=='grin'){g.moveTo(-62,72);g.quadraticCurveTo(0,86,62,72);g.quadraticCurveTo(45,142,0,140);g.quadraticCurveTo(-45,142,-62,72);ink('#7a1f2b')}
  else if(m=='worry'){g.moveTo(-45,98);g.quadraticCurveTo(-22,74,0,94);g.quadraticCurveTo(22,112,45,88);ink()}else{g.moveTo(-45,80);g.quadraticCurveTo(0,120,45,80);ink()}
  el(-98,62,22,13,'rgba(226,83,61,.4)',0);el(98,62,22,13,'rgba(226,83,61,.4)',0)})}
const coin=(x,y,s,a)=>at(x,y,()=>{el(0,0,46,46,GOLD,8);g.beginPath();g.arc(0,0,29,0,TAU);g.strokeStyle='#c98516';g.lineWidth=6;g.stroke();txt('$',0,3,42,'#8a5200',null)},s*(.25+.75*Math.abs(Math.cos(a))),0,s);
const coins=(n,v,seed=0,s=1)=>{for(let i=0;i<n;i++){const y=((rnd(i+seed)*2300+T*v*(.7+rnd(i*3)*.6))%2300)-200;coin(rnd(i*7+seed)*1200-60,y,s*(.7+rnd(i*5)*.8),T*6+i)}};
const gamebox=(c,k)=>{rr(-70,-95,140,190,10,c);rr(-52,-76,104,110,6,CREAM,5);at(0,-20,()=>k%3==0?poly([[-34,38],[0,-38],[34,38]],TEAL,5):k%3==1?el(0,0,32,32,RED,5):poly([[-32,0],[0,-36],[32,0],[0,36]],GOLD,5));line([[-40,62],[40,62]],INK,8)};
const pc=(scr)=>{poly([[-60,250],[60,250],[110,330],[-110,330]],'#8d8a99');rr(-320,-250,640,510,34,'#b9b5c4',11);g.save();g.beginPath();g.roundRect(-280,-212,560,420,20);g.fillStyle='#141c33';g.fill();g.clip();scr();g.restore();g.beginPath();g.roundRect(-280,-212,560,420,20);ink(null,9)};
// Univers imaginaire : iles-collines empilees, moulins, phares, passerelles
const mill=(x,y,s,c)=>at(x,y,()=>{poly([[-46,0],[-30,-170],[30,-170],[46,0]],CREAM,8);poly([[-46,-165],[0,-225],[46,-165]],c,8);rr(-16,-60,32,60,14,INK,0);el(0,-105,12,12,GOLD,5);at(0,-170,()=>{for(let i=0;i<4;i++)at(0,0,()=>poly([[-6,0],[-22,-120],[22,-120],[6,0]],'#fff3d8',6),1,i*TAU/4)},1,T*1.6+x)},s);
const tower=(x,y,s,c)=>at(x,y,()=>{poly([[-40,0],[-28,-260],[28,-260],[40,0]],'#fff3d8',8);poly([[-37,-60],[37,-60],[34,-120],[-34,-120]],c,6);poly([[-32,-180],[32,-180],[29,-235],[-29,-235]],c,6);rr(-34,-310,68,52,8,GOLD,8);poly([[-46,-308],[0,-360],[46,-308]],c,8)},s);
const isle=(x,y,s,c,k,u=1)=>{if(u<=0)return;at(x,y+Math.sin(T*1.3+k)*8,()=>{g.beginPath();g.moveTo(-260,0);g.quadraticCurveTo(-170,210,-20,240);g.quadraticCurveTo(170,190,260,0);g.closePath();ink('#7d4a4f');el(0,0,262,52,c);k%2?mill(-90,0,1,RED):tower(-90,0,.95,TEAL);k%3==0?tower(100,8,.7,RED):mill(110,8,.62,TEAL);for(let i=0;i<3;i++){const X=-20+i*42;line([[X,18],[X,-24]],INK,9);el(X,-44,26,32,['#4fae7c','#f08a5d','#4fae7c'][(i+k)%3],7)}},s*Math.max(.001,pop(u)))};
const crowd=(y,n,s,seed)=>{for(let i=0;i<n;i++)at((i+.5)*W/n,y+Math.abs(Math.sin(T*7+i*2+seed))*-45,()=>guy({hair:(i+seed)%5,shirt:[TEAL,RED,GOLD,'#7a5aa6',NAVY][(i*2+seed)%5],skin:(i+seed)%3?SKIN:SKIN2,m:i%2?'grin':'wow',arm:1}),s)};
const room=()=>{bg('#e8a765','#c96f4a');for(let x=-200;x<1300;x+=120){g.fillStyle='rgba(120,40,40,.13)';g.fillRect(x,-300,56,2600)}};
const desk=y=>{box(-300,y,1700,70,'#8a4b34');box(-300,y+70,1700,900,'#6d3829')};

const SHOTS=[
[0,u=>{ // sablier geant
 bg('#f3b04c','#e2653f');rays(540,900,'rgba(255,240,200,.28)',.5);
 cam(540,960,mix(1.12,1,ease(u*3))+u*.05,()=>{
 at(540,740,()=>{const f=cl(u*1.05);
  g.beginPath();g.moveTo(-230,-390);g.bezierCurveTo(-230,-120,-30,-90,-30,0);g.bezierCurveTo(-30,90,-230,120,-230,390);g.lineTo(230,390);g.bezierCurveTo(230,120,30,90,30,0);g.bezierCurveTo(30,-90,230,-120,230,-390);g.closePath();ink('#fff7e6',14);
  g.save();g.clip();g.fillStyle=GOLD;g.fillRect(-240,mix(-260,-20,f),480,400*(1-f)*.75);g.fillRect(-7,-20,14,420);g.beginPath();g.moveTo(-240,400);g.lineTo(0,mix(370,110,f));g.lineTo(240,400);g.fill();g.restore();
  rr(-290,-460,580,80,26,'#8a4b34',12);rr(-290,380,580,80,26,'#8a4b34',12)},1,Math.sin(T*9)*.025);
 at(540,730,()=>txt('2 H',0,0,250,'#fff',INK,46),pop(u*2.2),-.06);
 at(170,1240,()=>guy({hair:0,shirt:TEAL,m:'wow',look:[.8,-1],brow:1}),.95,-.05);at(910,1240,()=>guy({hair:1,shirt:RED,m:'smile',look:[-.8,-1]}),.95,.05)})}],
[1.66,u=>{ // compteur
 bg('#22304f','#1f8a8c');rays(540,800,'rgba(255,255,255,.1)',.9);
 for(let i=0;i<46;i++){const a=rnd(i)*TAU,d=((u*1.3+rnd(i*3))%1)*1500;at(540+Math.cos(a)*d,850+Math.sin(a)*d,()=>gamebox([RED,GOLD,'#7a5aa6',TEAL][i%4],i),.25+d/900,a+T*2)}
 at(540,850,()=>{txt(fmt(15e6*ease(u*1.25)),0,0,168,GOLD,INK,44);txt('EXEMPLAIRES',0,150,84,'#fff',INK,24)},mix(.75,1.02,ease(u)),-.05)}],
[2.95,u=>{ // foule
 bg('#f6b93b','#e2533d');rays(540,300,'rgba(255,255,255,.2)',.3);
 cam(540,mix(1060,940,ease(u)),mix(1.22,1.05,ease(u)),()=>{
 for(let i=0;i<9;i++)at(120+i*110,430+(i%3)*60+Math.sin(T*8+i)*30,()=>gamebox([RED,NAVY,TEAL][i%3],i),.9,Math.sin(T*5+i)*.3);
 crowd(880,6,.5,1);crowd(1180,5,.68,3);crowd(1560,4,.95,0)})}],
[4.3,u=>{ // globe
 bg('#16203c','#2f4a7a');for(let i=0;i<60;i++)el(rnd(i)*1080,rnd(i*9)*1920,3+rnd(i*4)*4,3+rnd(i*4)*4,'#ffe9b0',0);
 cam(540,960,mix(.85,1.5,ease(u)),()=>{el(540,980,430,430,'#3c9fc0',14);g.save();g.beginPath();g.arc(540,980,424,0,TAU);g.clip();
 const sx=mix(-900,0,1-Math.pow(1-cl(u*1.7),3));
 at(540+sx,1020,()=>poly([[-250,20],[-235,-60],[-150,-100],[-95,-165],[-30,-175],[-10,-130],[45,-105],[60,-190],[95,-120],[165,-40],[225,40],[215,130],[150,185],[80,175],[40,130],[10,150],[-20,110],[-90,105],[-170,140],[-235,120]],'#f0a352',10));
 at(540+sx+110,1255,()=>poly([[-35,-20],[35,-20],[10,35],[-15,30]],'#f0a352',9));
 at(400+sx-700,900,()=>poly([[-120,-200],[90,-220],[150,0],[20,260],[-60,60],[-180,-40]],'#4fae7c',10));
 g.fillStyle='rgba(10,20,50,.25)';g.beginPath();g.arc(540,980,424,0,TAU);g.arc(450,910,470,0,TAU,true);g.fill();g.restore();
 if(u>.5)at(560,1140-(1-cl((u-.5)*6))*300,()=>{poly([[-34,-80],[0,0],[34,-80]],RED,8);el(0,-100,48,48,RED,9);el(0,-100,17,17,'#fff',6)},.8)});
 at(540,400,()=>txt('2014',0,0,270,GOLD,INK,50),pop(u*2),-.05)}],
[5.55,u=>{ // rue
 bg('#ff9d5c','#f6d08a');el(760,760,210,210,'#fff0b8',0);
 cam(540+mix(-60,60,u),mix(960,1010,u),mix(1.03,1.22,ease(u)),()=>{
 for(let i=0;i<9;i++)box(-120+i*150,1000-rnd(i+4)*330,150,900,'#d9785a',7);
 box(60,900,300,800,'#7a5aa6');box(740,840,330,860,TEAL);box(360,1010,380,690,CREAM);poly([[330,1010],[550,880],[770,1010]],RED);
 for(const[x,y]of[[100,980],[230,980],[100,1160],[230,1160],[790,930],[930,930],[790,1120],[930,1120]])rr(x,y,80,110,8,'#22304f',7);
 glow(550,1160,260,'rgba(255,220,90,.8)');rr(470,1080,160,150,10,'#ffe27a');line([[550,1080],[550,1230]],INK,7);line([[470,1155],[630,1155]],INK,7);
 for(const s of[-1,1])el(550+s*38,1195,22,24,INK,0);rr(500,1400,110,300,12,'#8a4b34');
 box(-300,1690,1700,600,'#5c4657');for(let i=0;i<8;i++)box(i*260-300-((T*0)%260),1800,140,22,CREAM,0);
 at(170,1690,()=>{line([[0,0],[0,-360]],INK,34);for(const[x,y]of[[-80,-380],[70,-400],[0,-480]])el(x,y,110,90,'#4fae7c')});
 at(mix(1250,-150,u),1720,()=>{rr(-170,-120,340,100,30,GOLD);poly([[-90,-120],[-50,-200],[70,-200],[110,-120]],'#cfeef0');el(-95,-15,42,42,INK);el(95,-15,42,42,INK)})});
 at(540,400,()=>{rr(-430,-95,860,190,24,'#1c7a4b',12);txt('ADÉLAÏDE',0,6,140,'#fff',null)},pop(u*2.4),.03)}],
[6.7,u=>{ // bureau minuscule
 room();cam(540,mix(1050,980,u),mix(1.0,1.16,ease(u)),()=>{
 box(-60,240,70,1500,'#6b3a24');box(1070,240,70,1500,'#6b3a24');box(-60,240,1200,70,'#6b3a24');
 rr(330,370,420,260,12,'#22304f');el(640,460,40,40,'#ffe9b0',0);line([[540,370],[540,630]],INK,9);
 for(let i=0;i<7;i++)at(70+(i%2)*110+(i>3?760:0),680+(i%4)*85,()=>box(-55,-35,110,75,'#d99a5b',7),1,rnd(i)*.4-.2);
 const e=Math.sin(T*11)*12;at(370+e,930,()=>guy({hair:0,shirt:TEAL,m:'worry',look:[1,.6],brow:-1}),1.05,.05);at(710+e,930,()=>guy({hair:1,shirt:RED,m:'grin',look:[-1,.4]}),1.05,-.05);
 desk(1330);at(250,1190,()=>pc(()=>{glow(0,0,330,'rgba(70,160,170,.7)');el(0,40,60,60,GOLD)}),.55);at(830,1190,()=>pc(()=>{glow(0,0,330,'rgba(230,110,80,.6)');for(let i=0;i<6;i++)line([[-220,-150+i*55],[-220+rnd(i+Math.floor(T*6))*380,-150+i*55]],'#8fe3c0',16)}),.55)})}],
[8.25,u=>{ // restes
 room();cam(540,1030,mix(1.25,1.02,ease(u*1.4)),()=>{
 at(270,700,()=>guy({hair:0,shirt:TEAL,m:'worry',look:[.6,1],brow:-1}),1.25,.06);at(810,700,()=>guy({hair:1,shirt:RED,m:'worry',look:[-.6,1],brow:1}),1.25,-.06);desk(1230);
 at(540,1290,()=>{poly([[-330,-60],[330,-60],[270,170],[-270,170]],'#7fc4c9',12);el(0,-60,332,70,'#d6f0f0',12);el(0,-55,285,48,'#d98e3f',7);
 for(let i=0;i<5;i++)curve(-190+i*70,-60,-150+i*70,-120,-100+i*70,-55,'#ffe9a8',17);el(130,-75,56,34,'#4fae7c',7);
 for(let i=0;i<3;i++){const y=-150-((T*120+i*60)%180);curve(-110+i*110,y,-60+i*110,y-40,-110+i*110,y-85,'rgba(255,255,255,.65)',14)}});
 at(mix(980,700,ease(u*2)),mix(850,1130,ease(u*2)),()=>{line([[0,0],[90,-260]],INK,40);line([[0,0],[90,-260]],'#dfe3ea',24);for(let i=-1;i<2;i++)line([[i*24,0],[i*24-18,80]],INK,16)},1.1,.1)})}],
[9.8,u=>{ // gros plan sueur
 bg('#7a2f4a','#2b1a3a');rays(540,860,'rgba(255,120,90,.18)',-.7);
 cam(540,960,mix(1,1.22,ease(u)),()=>{at(540+Math.sin(T*40)*4,830,()=>guy({hair:0,shirt:TEAL,m:'worry',look:[0,1],brow:-1}),2.5,.04);
 for(let i=0;i<5;i++){const y=(T*500+i*170)%800;at(i%2?200:880,520+y,()=>{g.beginPath();g.moveTo(0,-46);g.quadraticCurveTo(40,20,0,34);g.quadraticCurveTo(-40,20,0,-46);ink('#8fdcf0')},1.2)}})}],
[11.1,u=>{ // bouton
 bg('#f6b93b','#e8874a');rays(540,1100,'rgba(255,255,255,.2)',.2);const d=ease((u-.35)*6),hit=u>.5;
 cam(540+(hit&&u<.75?Math.sin(T*90)*14:0),1000,mix(1.15,1,u),()=>{rr(170,1120,740,330,60,'#8d8a99',14);el(540,1140,300,110,'#6f6c7c',12);
 const p=hit?55:0;g.beginPath();g.ellipse(540,1010+p,250,90,0,Math.PI,0);g.lineTo(790,1120);g.ellipse(540,1120,250,90,0,0,Math.PI);g.closePath();ink('#b63c2b',12);el(540,1010+p,250,90,RED,12);txt('LANCER',540,1350,112,'#fff',INK,24);
 const y=mix(420,890,d)+(hit?p:0);at(540,y,()=>{line([[0,-900],[0,-120]],INK,240);line([[0,-900],[0,-120]],TEAL,214);rr(-125,-150,250,170,60,SKIN,12);rr(-42,-30,84,150,42,SKIN,12);for(const x of[-100,50])rr(x,-30,56,72,26,SKIN,9)},1,.04);
 if(hit){const k=(u-.5)*2;for(let i=0;i<12;i++){const a=i/12*TAU,r=300+k*420;line([[540+Math.cos(a)*r,1050+Math.sin(a)*r*.7],[540+Math.cos(a)*(r+110),1050+Math.sin(a)*(r+110)*.7]],'#fff',18)}}})}],
[12.3,u=>{ // inconnus
 bg('#1a2542','#1a2542');cam(540,960,mix(1.18,1,ease(u)),()=>{for(let i=0;i<8;i++){const x=i%2,y=i>>1,X=15+x*535,Y=30+y*470;g.save();g.beginPath();g.roundRect(X,Y,515,445,34);g.fillStyle=['#e2533d','#1f8a8c','#7a5aa6','#f6b93b','#4fae7c','#d9785a','#3c9fc0','#b63c2b'][i];g.fill();g.clip();glow(X+257,Y+330,300,'rgba(255,255,255,.5)');
 at(X+257,Y+190+Math.sin(T*6+i)*10,()=>guy({hair:(i+2)%5,shirt:[NAVY,GOLD,TEAL,RED][i%4],skin:i%3==1?SKIN2:SKIN,m:u>.25+i*.06?'grin':'smile',look:[0,.8],brow:1}),.85);rr(X+120,Y+345,275,130,14,'#b9b5c4');g.restore();g.beginPath();g.roundRect(X,Y,515,445,34);ink(null,12);
 const k=cl((u-.2-i*.04)*1.7);if(k>0&&k<1)coin(mix(X+257,540,k),mix(Y+330,900,k)-Math.sin(k*3.14)*200,1.5,T*9+i)}})}],
[14.15,u=>gauge(cl(u*.5),0)],
[16.12,u=>gauge(.5+u*.7,1)],
[17.35,u=>{ // pluie de pieces
 bg('#1f8a8c','#22304f');rays(540,1000,'rgba(255,230,120,.2)',.6);coins(26,900,3);
 cam(540,960,mix(1.2,1.02,ease(u)),()=>{at(320,900-Math.abs(Math.sin(T*9))*70,()=>guy({hair:0,shirt:TEAL,m:'wow',arm:1,look:[.3,-1],brow:1}),1.35,-.07);at(780,900-Math.abs(Math.sin(T*9+1))*70,()=>guy({hair:1,shirt:RED,m:'grin',arm:1,look:[-.3,-1],brow:1}),1.35,.07);
 for(let r=0;r<4;r++)for(let i=0;i<10;i++)coin(i*122+(r%2)*60-10,1420+r*95,1.7,0)});coins(12,1300,40,1.6)}],
[18.45,u=>{ // le jeu dans l'ecran
 room();glow(540,820,900,'rgba(120,230,220,.45)');cam(540,mix(900,850,u),mix(1,1.5,ease(u)),()=>{desk(1260);
 at(540,880,()=>pc(()=>{glow(0,40,420,'#2f6f86');isle(0,90,mix(.25,.85,ease(u*1.3)),'#4fae7c',1);if(u>.6)isle(-190,-60,.3,'#f08a5d',2,(u-.6)*3);if(u>.75)isle(190,-90,.3,'#4fae7c',3,(u-.75)*4)}),1.15);
 at(60,1230,()=>guy({hair:0,shirt:TEAL,m:'smile',look:[1,-.6]}),.8);at(1020,1230,()=>guy({hair:1,shirt:RED,m:'smile',look:[-1,-.6]}),.8)})}],
[20.6,u=>{ // ca deborde
 room();glow(540,900,1200,'rgba(120,230,220,.6)');cam(540+Math.sin(T*50)*8*(1-u),960,mix(1.1,.95,u),()=>{desk(1420);at(540,1050,()=>pc(()=>glow(0,0,500,'#7fe0d0')),1.2,Math.sin(T*30)*.03);
 [[540,980,1.2],[200,700,.95],[880,640,1],[480,420,1.1],[150,1240,.8],[930,1180,.85]].forEach(([x,y,s],i)=>isle(mix(540,x,ease(u*2.4-i*.15)),mix(1050,y,ease(u*2.4-i*.15)),s,i%2?'#f08a5d':'#4fae7c',i+1,u*2.6-i*.2))});
 at(130,1690,()=>guy({hair:0,shirt:TEAL,m:'wow',arm:1,look:[1,-1],brow:1}),.95,-.1);at(950,1690,()=>guy({hair:1,shirt:RED,m:'wow',arm:1,look:[-1,-1],brow:1}),.95,.1)}],
[21.6,u=>realm(u*.45)],
[22.95,u=>{realm(.45+u*.2);g.fillStyle='rgba(20,14,34,'+.62*ease(u*5)+')';g.fillRect(0,0,W,H);
 at(540,690,()=>txt("L'HISTOIRE VRAIE DE",0,0,78,GOLD,INK,22),pop(u*4));
 at(540,870,()=>{txt('HOLLOW',0,0,226,'#fff',INK,46);txt('KNIGHT',0,215,226,'#fff',INK,46)},u<.18?mix(2.2,1,ease((u-.05)*8)):1+u*.05,u<.05?0:-.02);
 const w=cl((u-.3)*4)*760;if(w>5)line([[540-w/2,1240],[540+w/2,1240]],RED,20)}]];
function gauge(v,over){bg(over?'#e2533d':'#3c9fc0',over?'#f6b93b':'#22304f');rays(540,over?500:1200,'rgba(255,255,255,.16)',over?1.4:.25);
 const amt=over?mix(35000,57000,ease((v-.5)*2.2)):35000*ease(v*1.7),top=1560-920*amt/35000;
 cam(540+(over?Math.sin(T*70)*9:0),over?mix(1000,860,(v-.5)):mix(1080,960,v*2),over?1.02:mix(1.25,1.02,ease(v*2)),()=>{
 if(over)for(let i=0;i<24;i++){const k=(T*1.4+rnd(i))%1,a=(rnd(i*3)-.5)*1300;coin(540+a*k,640-Math.sin(k*3.14)*560+k*k*900,1.2,T*8+i)}
 rr(430,560,220,1060,110,'#fff7e6',14);g.save();g.beginPath();g.roundRect(438,568,204,1044,100);g.clip();g.fillStyle=over?GOLD:RED;g.fillRect(400,top+Math.sin(T*9)*8,300,1300);g.restore();el(540,1600,190,180,over?GOLD:RED,14);txt('$',540,1606,210,'#fff',INK,30);
 line([[390,640],[690,640]],INK,16);at(850,640,()=>{rr(-150,-60,300,120,20,GOLD,10);txt('OBJECTIF',0,3,52,INK,null)},1,.04);
 at(190,1240,()=>guy({hair:1,shirt:RED,m:over?'wow':'worry',look:[1,-1],arm:over,brow:1}),.8);at(890,1240,()=>guy({hair:0,shirt:TEAL,m:over?'grin':'worry',look:[-1,-1],arm:over,brow:over?1:-1}),.8)});
 at(540,330,()=>txt((over&&amt>56999?'+ DE ':'')+fmt(amt)+' $',0,0,over?122:165,over?'#fff':GOLD,INK,38),over?1+.1*Math.abs(Math.sin(T*10)):1,-.03)}
function realm(k){bg('#1b1838','#e8784f');glow(540,1500,1100,'rgba(255,200,110,.55)');
 cam(540,960-k*260,1.12-k*.2,()=>{
 for(let i=0;i<9;i++){const x=-60+i*150,h=300+rnd(i)*700;poly([[x-90,2100],[x-30,1900-h],[x+20,1840-h],[x+100,2100]],'#5b3a63',0)}
 const I=[[230,330,.55],[800,250,.6],[540,560,.8],[120,760,.7],[950,720,.7],[350,1010,.95],[840,1080,1]];
 for(let i=0;i<I.length-1;i++)if(i%2==0){const[a,b]=[I[i],I[i+1]];curve(a[0],a[1],(a[0]+b[0])/2,Math.max(a[1],b[1])+150,b[0],b[1],'#ffe0a0',9)}
 I.forEach((p,i)=>isle(...p,i%2?'#f08a5d':'#4fae7c',i+1));
 poly([[-300,1430],[300,1370],[620,1430],[1400,1350],[1400,2400],[-300,2400]],'#2b1a3a');
 at(460,1285,()=>guy({hair:0,shirt:TEAL,m:'wow',look:[0,-1],body:1}),.28);at(610,1290,()=>guy({hair:1,shirt:RED,m:'grin',look:[0,-1]}),.28)});
 for(let i=0;i<30;i++)el(rnd(i)*1080,(rnd(i*5)*1920-T*60*(.5+rnd(i))+4000)%1920,4+rnd(i*2)*6,4+rnd(i*2)*6,'rgba(255,226,140,.8)',0)}
// Sous-titres : groupes de 2-3 mots, chiffres et mots cles en or
let CAPS=[];const KEY=/\d|heures|Adélaïde|pari|inconnus|minuscule|grandir|Grandir|royaume/;
function caps(ph){for(const p of ph.slice(0,-1)){const w=p.text.replace(/(\d) (\d)/g,'$1\u00a0$2').replace(/ ([:!?])/g,'\u00a0$1').split(' '),gr=[];let c=[];
 for(const x of w){c.push(x);if(c.length>=3||c.join(' ').length>=13||/[,.!:]$/.test(x)){gr.push(c);c=[]}}if(c.length)gr.push(c);
 const L=gr.map(q=>q.join('').length+2+(/[,.]$/.test(q.at(-1))?3:0)+((q.join('').match(/\d/g)||[]).length*2.5)),S=L.reduce((a,b)=>a+b);let t=p.start;gr.forEach((q,i)=>{const d=(p.end-p.start)*L[i]/S;CAPS.push({q,a:t,b:t+d});t+=d});CAPS.at(-1).b+=.15}}
function sub(){const c=CAPS.find(c=>T>=c.a&&T<c.b);if(!c)return;g.font='92px IB';const sp=26,ws=c.q.map(w=>g.measureText(w).width),tot=ws.reduce((a,b)=>a+b)+sp*(ws.length-1);
 at(540,1500,()=>{let x=-tot/2;c.q.forEach((w,i)=>{txt(w,x+ws[i]/2,0,92,KEY.test(w)?GOLD:'#fff','#000',26);x+=ws[i]+sp})},Math.min(1,960/tot)*mix(.8,1,ease((T-c.a)*12)))}
const grain=document.createElement('canvas');grain.width=grain.height=540;{const q=grain.getContext('2d'),d=q.createImageData(540,540);for(let i=0;i<d.data.length;i+=4){const v=205+rnd(i)*50;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=70}q.putImageData(d,0,0)}
const END=26.6;
window.renderAt=t=>{T=t;let i=SHOTS.length-1;while(SHOTS[i][0]>t+1e-6)i--;const a=SHOTS[i][0],b=SHOTS[i+1]?.[0]??END;
 g.setTransform(1,0,0,1,0,0);SHOTS[i][1](cl((t-a)/(b-a)));
 g.save();g.globalCompositeOperation='multiply';const o=Math.floor(t*8)*97%540;for(let x=-o;x<W;x+=540)for(let y=-o;y<H;y+=540)g.drawImage(grain,x,y);
 const v=g.createRadialGradient(540,900,700,540,960,1250);v.addColorStop(0,'rgba(255,255,255,1)');v.addColorStop(1,'rgba(150,110,120,1)');g.fillStyle=v;g.fillRect(0,0,W,H);g.restore();sub()};
window.SHOTS=SHOTS.map(s=>s[0]);
Promise.all([fetch('../ink/adelaide/timing.json').then(r=>r.json()),document.fonts.load('80px IB')]).then(([j])=>{caps(j.phrases);window.ready=true});
