'use strict';
/* ===== Ninja del Bosc · joc de plataformes per a tauleta ===== */
const $=id=>document.getElementById(id);
const cv=$('c'),cx=cv.getContext('2d');
const H=600,GY=470,PX=240,TAU=Math.PI*2,OL='#1b2733';
const FONT='"Arial Rounded MT Bold","Avenir Next Rounded","Nunito","Trebuchet MS",sans-serif';
let W=1000,K=1,layers=null,layersW=-1;

/* Canvia aquí els noms i colors dels ninjes */
const NINJAS=[
 {n:'Wesley',c:'#e63946',c2:'#9d1020',a:'#ffd166'},
 {n:'Georgie',c:'#2a9df4',c2:'#1260b0',a:'#ffffff'},
 {n:'Pretzel',c:'#ff9f1c',c2:'#c25a00',a:'#fff3b0'}];
const WORLDS=[
 {n:'Bosc de l\u2019alba',sky:['#7cc8ff','#fff0c4'],far:'#8fc4c0',mid:'#58a67f',near:'#2c7556',gr:['#7ad44f','#3f8f34'],dirt:'#7a5233',fx:'leaf',lc:'#9be564',sun:'#fff6c9'},
 {n:'Bosc de la posta',sky:['#ff8f8a','#ffdca0'],far:'#c58fa8',mid:'#7c8f6b',near:'#3a6a50',gr:['#9bd152','#4a8f36'],dirt:'#7a4b34',fx:'leaf',lc:'#ffb347',sun:'#fff0b8'},
 {n:'Bosc de la nit',sky:['#141a45','#5b4aa8'],far:'#4a4a9a',mid:'#2e4a82',near:'#1a3a5c',gr:['#3fae7a','#1c6a58'],dirt:'#3a3050',fx:'fly',lc:'#fff59b',sun:'#f4f6ff',night:1},
 {n:'Bosc de tardor',sky:['#ffb36b','#fff3c8'],far:'#d9a77a',mid:'#b8803f',near:'#7a5a2a',gr:['#c4c24a','#7d8a2c'],dirt:'#6e4326',fx:'leaf',lc:'#e8602c',sun:'#fff2c0'},
 {n:'Bosc nevat',sky:['#a9cfee','#f6fcff'],far:'#c8dcec',mid:'#7fa8b8',near:'#3d6e7a',gr:['#f4fbff','#c4e0ee'],dirt:'#8a7a70',fx:'snow',lc:'#ffffff',sun:'#ffffff'},
 {n:'Bosc màgic',sky:['#4a2487','#ff7eb6'],far:'#9a5cc4',mid:'#6a4ab0',near:'#3a2a80',gr:['#5ae0b0','#2a8a9a'],dirt:'#40285c',fx:'fly',lc:'#ff9de2',sun:'#ffe6fb',night:1}];

const save=(()=>{try{return JSON.parse(localStorage.getItem('nb')||'{}')}catch(e){return{}}})();
save.best=save.best||{};save.who=save.who||0;
const store=()=>{try{localStorage.setItem('nb',JSON.stringify(save))}catch(e){}};
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const A=p(a),B=p(b);return'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join()+')'};
const hex=(c)=>c; 

function resize(){const d=Math.min(devicePixelRatio||1,2);cv.width=innerWidth*d;cv.height=innerHeight*d;K=cv.height/H;W=cv.width/K;layers=null}
addEventListener('resize',resize);resize();

/* ===== So ===== */
let AC;
function audio(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume()}
function snd(f,d,type,f2){if(!AC)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);
 if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d)}

/* ===== Utilitats de dibuix ===== */
function rr(g,x,y,w,h,r){r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function starPath(g,x,y,r,rot){g.beginPath();for(let i=0;i<10;i++){const a=rot+i*Math.PI/5-Math.PI/2,q=i%2?r*.5:r;g[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath()}
function lin(g,x0,y0,x1,y1,stops){const l=g.createLinearGradient(x0,y0,x1,y1);stops.forEach((s,i)=>l.addColorStop(i/(stops.length-1),s));return l}
function fs(g,fill,w){g.fillStyle=fill;g.fill();g.strokeStyle=OL;g.lineWidth=w||3;g.stroke()}

/* ===== Capes del bosc (pre-renderitzades a alta resolució) ===== */
function tree(g,x,base,h,col){
 g.fillStyle=mix(col,'#000000',.45);g.fillRect(x-h*.04,base-h*.2,h*.08,h*.2);
 for(let j=0;j<4;j++){const w=h*.34*(1-j*.17),ty=base-h*.14-j*h*.2,th=h*.38;
  g.fillStyle=lin(g,x-w,0,x+w,0,[mix(col,'#ffffff',.22),col,mix(col,'#000000',.3)]);
  g.beginPath();g.moveTo(x-w,ty);g.quadraticCurveTo(x,ty+h*.04,x+w,ty);g.lineTo(x,ty-th);g.closePath();g.fill()}}
function mkLayer(draw){const c=document.createElement('canvas');c.width=1800*K;c.height=H*K;const g=c.getContext('2d');g.scale(K,K);draw(g);return c}
function mkLayers(wi){
 const w=WORLDS[wi];layersW=wi;
 const sky=w.sky[1];
 const trees=(col,n,hmin,hmax,base,seed,fog)=>mkLayer(g=>{const r=rng(seed);for(let i=0;i<n;i++){const x=i*1800/n+r()*50,h=hmin+r()*(hmax-hmin);
  [0,-1800,1800].forEach(o=>{if(x+o>-160&&x+o<1960)tree(g,x+o,base,h,mix(col,sky,fog))})}});
 return [
  mkLayer(g=>{g.fillStyle=lin(g,0,200,0,GY+20,[mix(w.far,sky,.35),mix(w.far,sky,.7)]);g.beginPath();g.moveTo(0,H);
   for(let x=0;x<=1800;x+=20){g.lineTo(x,330-(Math.sin(x/1800*TAU*2+1)*.5+.5)*150-(Math.sin(x/1800*TAU*5)*.5+.5)*40)}g.lineTo(1800,H);g.fill()}),
  trees(w.far,22,170,260,GY+6,11,.45),
  trees(w.mid,15,260,380,GY+16,23,.2),
  trees(w.near,9,400,540,GY+40,37,0)];
}

/* ===== Personatge ===== */
function limb(g,x,y,a,len,wd,col,hand){g.save();g.translate(x,y);g.rotate(a);rr(g,-wd/2,0,wd,len,wd/2);fs(g,col,3);
 if(hand){g.beginPath();g.arc(0,len,wd*.62,0,TAU);fs(g,'#ffd9b3',3)}g.restore()}
function drawNinja(g,x,y,o){
 const n=NINJAS[o.who],t=o.t,air=o.air,run=o.run;
 g.save();g.translate(x,y);g.scale(o.s||1,o.s||1);g.lineJoin='round';g.lineCap='round';
 if(o.rot){g.translate(0,-50);g.rotate(o.rot);g.translate(0,50)}
 const sw=run&&!air?Math.sin(t*13):0,bob=run&&!air?Math.abs(Math.sin(t*13))*4:Math.sin(t*3.2)*1.6;
 g.translate(0,-bob);
 /* bufandes que volen */
 for(let i=0;i<2;i++){const w=Math.sin(t*10+i*1.6)*7+(air?-6:0);g.beginPath();g.moveTo(-12,-94+i*7);
  g.quadraticCurveTo(-38,-100+w+i*10,-66,-86+w*1.6+i*16);g.quadraticCurveTo(-40,-86+w+i*8,-12,-86+i*7);g.closePath();fs(g,i?n.c2:n.c,3)}
 /* cames */
 limb(g,-6,-34,air?-.9:sw*.85,32,13,'#26303f');limb(g,7,-34,air?.7:-sw*.85,32,13,'#303c4e');
 /* braç del darrere */
 limb(g,-11,-64,air?-2.6:-sw*.9,28,11,n.c2,true);
 /* cos */
 rr(g,-17,-74,34,44,15);fs(g,lin(g,-17,-74,17,-30,[mix(n.c,'#ffffff',.25),n.c,n.c2]),3);
 rr(g,-17,-50,34,9,3);fs(g,n.a,3);
 g.beginPath();g.arc(2,-45,6,0,TAU);fs(g,mix(n.a,'#000000',.15),3);
 /* braç del davant (o cop de karate) */
 let a=air?-2.3:sw*.9;
 if(o.chop>=0){const p=o.chop;a=p<.4?-.4-(p/.4)*2.2:-2.6+((p-.4)/.6)*2.2}
 limb(g,12,-64,a,28,12,n.c,true);
 /* cap */
 g.beginPath();g.arc(2,-93,25,0,TAU);fs(g,lin(g,-20,-118,24,-70,[mix(n.c,'#ffffff',.2),n.c,n.c2]),3);
 g.beginPath();g.ellipse(6,-91,18,14.5,0,0,TAU);g.fillStyle='#ffe0c0';g.fill();
 g.save();g.beginPath();g.arc(2,-93,25,0,TAU);g.clip();g.fillStyle=n.a;g.fillRect(-30,-109,64,9);g.restore();
 g.beginPath();g.arc(2,-93,25,0,TAU);g.strokeStyle=OL;g.lineWidth=3;g.stroke();
 const bl=o.blink;
 for(const ex of [0,14]){g.save();g.translate(ex+3,-91);g.scale(1,bl?.12:1);g.beginPath();g.ellipse(0,0,4.2,5.8,0,0,TAU);g.fillStyle=OL;g.fill();
  g.beginPath();g.arc(1.3,-2,1.7,0,TAU);g.fillStyle='#fff';g.fill();g.restore()}
 g.fillStyle='rgba(255,120,130,.55)';g.beginPath();g.arc(-2,-83,3.6,0,TAU);g.arc(22,-83,3.6,0,TAU);g.fill();
 g.strokeStyle=OL;g.lineWidth=2.6;g.beginPath();
 if(air||o.chop>=0){g.ellipse(11,-80,4.5,4.2,0,0,TAU);g.fillStyle='#8a2b2b';g.fill()}else g.arc(11,-84,5,.15,Math.PI-.15);
 g.stroke();
 g.restore();
}

/* ===== Elements del món ===== */
function dLog(x,w,h){
 rr(cx,x,GY-h,w,h,16);fs(cx,lin(cx,0,GY-h,0,GY,['#c98c58','#8a5530','#5e3519']),3);
 cx.strokeStyle='rgba(60,30,10,.45)';cx.lineWidth=2;for(let i=1;i<4;i++){cx.beginPath();cx.moveTo(x+14,GY-h+i*h/4);cx.lineTo(x+w-14,GY-h+i*h/4);cx.stroke()}
 cx.beginPath();cx.ellipse(x+w-6,GY-h/2,h*.22,h*.42,0,0,TAU);fs(cx,'#e6b983',3);
 cx.beginPath();cx.ellipse(x+w-6,GY-h/2,h*.1,h*.22,0,0,TAU);cx.strokeStyle='#b98550';cx.stroke();
 cx.beginPath();cx.ellipse(x+w*.4,GY-h+3,w*.28,7,0,0,TAU);cx.fillStyle='#69c24a';cx.fill()}
function dRock(x,w,h){
 cx.beginPath();cx.moveTo(x,GY);cx.bezierCurveTo(x-6,GY-h*.7,x+w*.15,GY-h,x+w*.5,GY-h);cx.bezierCurveTo(x+w*.85,GY-h,x+w+6,GY-h*.5,x+w,GY);cx.closePath();
 fs(cx,lin(cx,x,GY-h,x+w,GY,['#c9d1d8','#8c97a3','#5d6874']),3.5);
 cx.beginPath();cx.ellipse(x+w*.34,GY-h*.7,w*.14,h*.1,-.5,0,TAU);cx.fillStyle='rgba(255,255,255,.55)';cx.fill();
 cx.beginPath();cx.ellipse(x+w*.55,GY-h+4,w*.3,8,0,0,TAU);cx.fillStyle='#6fcb4c';cx.fill()}
function dBig(x,w,h){
 cx.beginPath();cx.moveTo(x-8,GY);cx.quadraticCurveTo(x+6,GY-h*.3,x+4,GY-h+8);cx.lineTo(x+w-4,GY-h+8);cx.quadraticCurveTo(x+w-6,GY-h*.3,x+w+8,GY);cx.closePath();
 fs(cx,lin(cx,x,0,x+w,0,['#b27a4a','#8a5530','#5a3418']),3.5);
 cx.strokeStyle='rgba(50,25,8,.5)';cx.lineWidth=2.5;for(let i=1;i<5;i++){cx.beginPath();cx.moveTo(x+i*w/5,GY-h+16);cx.quadraticCurveTo(x+i*w/5+5,GY-h/2,x+i*w/5-3,GY-8);cx.stroke()}
 cx.beginPath();cx.ellipse(x+w/2,GY-h+8,w/2,16,0,0,TAU);fs(cx,'#e9c08a',3.5);
 for(let i=1;i<4;i++){cx.beginPath();cx.ellipse(x+w/2,GY-h+8,w/2*(i/4)+2,16*(i/4)+1,0,0,TAU);cx.strokeStyle='#b98550';cx.lineWidth=1.8;cx.stroke()}
 cx.beginPath();cx.moveTo(x+w*.62,GY-h+4);cx.bezierCurveTo(x+w*.5,GY-h-34,x+w*.98,GY-h-34,x+w*.86,GY-h+4);cx.closePath();fs(cx,'#ee4b3d',3);
 cx.fillStyle='#fff';[[.68,-16],[.78,-22],[.8,-10]].forEach(p=>{cx.beginPath();cx.arc(x+w*p[0],GY-h+p[1],3.4,0,TAU);cx.fill()});
 cx.beginPath();cx.ellipse(x+w*.4,GY-h+2,w*.2,6,0,0,TAU);cx.fillStyle='#6fcb4c';cx.fill()}
function dPond(x,w,t){
 cx.save();rr(cx,x,GY-2,w,70,26);cx.clip();cx.fillStyle=lin(cx,0,GY,0,GY+70,['#6fd6ff','#2b8fd0','#1c5f9e']);cx.fillRect(x,GY-2,w,70);
 cx.strokeStyle='rgba(255,255,255,.65)';cx.lineWidth=3;for(let i=0;i<3;i++){const yy=GY+10+i*14;cx.beginPath();for(let k=0;k<=w;k+=10)cx.lineTo(x+k,yy+Math.sin(k*.08+t*3+i)*3);cx.stroke()}
 cx.restore();rr(cx,x,GY-2,w,70,26);cx.strokeStyle=OL;cx.lineWidth=3.5;cx.stroke();
 cx.beginPath();cx.ellipse(x+w*.62,GY+16+Math.sin(t*2)*1.5,20,7,0,0,TAU);fs(cx,'#5ccf6a',2.5);
 cx.beginPath();cx.ellipse(x+w*.62+6,GY+12+Math.sin(t*2)*1.5,5,3,0,0,TAU);fs(cx,'#ff8fc7',2);
 for(const sx of [x-8,x+w-6]){cx.beginPath();cx.ellipse(sx+7,GY-2,14,10,0,Math.PI,TAU);fs(cx,'#a3adb8',3)}}
function dCake(x,o,t){
 const tier=(cxx,y,w,h,c1,c2)=>{rr(cx,cxx-w/2,y-h,w,h,12);fs(cx,lin(cx,0,y-h,0,y,[c1,c2]),3);
  cx.beginPath();cx.moveTo(cxx-w/2,y-h+12);for(let i=0;i<=6;i++){const px=cxx-w/2+i*w/6;cx.quadraticCurveTo(px+w/12,y-h+12+(i%2?-2:16),px+w/6,y-h+12)}cx.lineTo(cxx+w/2,y-h);cx.lineTo(cxx-w/2,y-h);cx.closePath();fs(cx,'#fff4f8',2.5)};
 const body=(ox)=>{
  cx.beginPath();cx.ellipse(ox,GY+2,82,13,0,0,TAU);fs(cx,'#eaeef2',3);
  tier(ox,GY-4,112,46,'#ffb7d5','#ff7fb0');tier(ox,GY-50,84,40,'#ffe08a','#ffc24d');tier(ox,GY-90,56,34,'#a6e8ff','#62c4ee');
  cx.beginPath();cx.arc(ox,GY-130,9,0,TAU);fs(cx,'#ff3b4e',2.5);
  for(const d of [-18,0,18]){cx.fillStyle=['#7be0a8','#ffd166','#ff8fc7'][(d+18)/18];rr(cx,ox+d-2,GY-70+(d?2:0),4,9,2);cx.fill()}};
 if(!o.done){body(x);if(o.wait){const p=1+Math.sin(t*8)*.08;cx.save();cx.translate(x,GY-190);cx.scale(p,p);cx.font='bold 26px '+FONT;cx.textAlign='center';
   cx.lineWidth=7;cx.strokeStyle=OL;cx.strokeText('Toca per tallar!',0,0);cx.fillStyle='#ffc94a';cx.fillText('Toca per tallar!',0,0);cx.restore()}}
 else{const d=o.sp||0;
  cx.save();cx.beginPath();cx.rect(x-200,0,200,H);cx.clip();cx.translate(-d,d*.18);cx.rotate(-d*.003);body(x);cx.restore();
  cx.save();cx.beginPath();cx.rect(x,0,200,H);cx.clip();cx.translate(d,d*.18);cx.rotate(d*.003);body(x);cx.restore()}}
function dStar(x,y,t,i){const p=1+Math.sin(t*5+i)*.1;
 const g=cx.createRadialGradient(x,y,2,x,y,34);g.addColorStop(0,'rgba(255,230,120,.55)');g.addColorStop(1,'rgba(255,230,120,0)');cx.fillStyle=g;cx.fillRect(x-34,y-34,68,68);
 starPath(cx,x,y,19*p,Math.sin(t*2+i)*.2);fs(cx,lin(cx,0,y-19,0,y+19,['#fff3a0','#ffc400']),3);
 cx.beginPath();cx.arc(x-5,y-4,3,0,TAU);cx.fillStyle='#fff';cx.fill()}

/* ===== Fons, terra, efectes ===== */
const FX=Array.from({length:44},(_,i)=>{const r=rng(i*7+3);return{x:r()*1600,y:r()*H,p:.3+r()*.9,v:20+r()*40,ph:r()*9,s:3+r()*4}});
const SKY=Array.from({length:70},(_,i)=>{const r=rng(i*13+1);return{x:r(),y:r()*.55,s:.6+r()*1.8,ph:r()*9}});
function drawBG(cam,wi,t){
 const w=WORLDS[wi];
 cx.fillStyle=lin(cx,0,0,0,GY,[w.sky[0],w.sky[1]]);cx.fillRect(0,0,W,H);
 if(w.night)for(const s of SKY){cx.globalAlpha=.5+.5*Math.sin(t*2+s.ph);cx.fillStyle='#fff';cx.beginPath();cx.arc(s.x*W,s.y*H,s.s,0,TAU);cx.fill()}
 cx.globalAlpha=1;
 const sx=W*.78,sy=130,g=cx.createRadialGradient(sx,sy,10,sx,sy,200);g.addColorStop(0,w.sun);g.addColorStop(.25,w.night?'rgba(220,230,255,.5)':'rgba(255,240,180,.55)');g.addColorStop(1,'rgba(255,255,255,0)');
 cx.fillStyle=g;cx.fillRect(sx-200,sy-200,400,400);cx.beginPath();cx.arc(sx,sy,w.night?38:44,0,TAU);cx.fillStyle=w.sun;cx.fill();
 /* raigs de llum */
 cx.save();for(let i=0;i<4;i++){const a=Math.sin(t*.3+i)*.04+.25+i*.09;cx.globalAlpha=w.night?.05:.09;cx.fillStyle='#fff';cx.beginPath();
  cx.moveTo(sx-10,sy);cx.lineTo(sx+10,sy);cx.lineTo(sx-Math.tan(a)*500+120,GY);cx.lineTo(sx-Math.tan(a)*500-60,GY);cx.closePath();cx.fill()}cx.restore();
 const par=[.04,.1,.24,.5];
 layers.forEach((l,i)=>{const o=-((cam*par[i])%1800+1800)%1800;for(let x=o;x<W;x+=1800)cx.drawImage(l,x,0,1800,H)});
}
function drawGround(cam,wi,t){
 const w=WORLDS[wi];
 cx.fillStyle=lin(cx,0,GY,0,H,[w.dirt,mix(w.dirt,'#000000',.5)]);cx.fillRect(0,GY,W,H-GY);
 cx.fillStyle='rgba(255,255,255,.12)';for(let x=-((cam%90)+90);x<W+90;x+=90){const i=Math.floor((x+cam)/90);cx.beginPath();cx.ellipse(x+20,GY+60+(i*53%70),9,5,0,0,TAU);cx.fill()}
 cx.fillStyle=lin(cx,0,GY-8,0,GY+36,[w.gr[0],w.gr[1]]);cx.fillRect(0,GY-8,W,44);
 cx.fillStyle=mix(w.gr[0],'#ffffff',.25);for(let x=-((cam%28)+28);x<W+28;x+=28){const i=Math.floor((x+cam)/28),h=9+(i*37%9);cx.beginPath();cx.moveTo(x,GY-8);cx.quadraticCurveTo(x+4,GY-8-h*.6,x+8+(i%3),GY-8-h);cx.lineTo(x+13,GY-8);cx.fill()}
 for(let x=-((cam%140)+140);x<W+140;x+=140){const i=Math.floor((x+cam)/140);if(i%2)continue;const fx=x+40+(i*29%50);
  cx.strokeStyle='#3f8f34';cx.lineWidth=3;cx.beginPath();cx.moveTo(fx,GY-6);cx.lineTo(fx,GY-24);cx.stroke();
  cx.fillStyle=['#ff6b8a','#fff','#ffd166','#c58cff'][i&3];for(let k=0;k<5;k++){cx.beginPath();cx.arc(fx+Math.cos(k*1.26)*5,GY-27+Math.sin(k*1.26)*5,3.6,0,TAU);cx.fill()}
  cx.fillStyle='#ffb300';cx.beginPath();cx.arc(fx,GY-27,2.6,0,TAU);cx.fill()}
}
function drawFX(cam,wi,t){
 const w=WORLDS[wi];
 for(const f of FX){const x=(((f.x-cam*f.p*.6)%W)+W)%W,y=(f.y+t*f.v)%H;
  if(w.fx==='fly'){const yy=GY-60-((f.y*.5+Math.sin(t*.8+f.ph)*40)%260);const a=.5+.5*Math.sin(t*3+f.ph);const g=cx.createRadialGradient(x,yy,0,x,yy,12);g.addColorStop(0,'rgba(255,245,150,'+a+')');g.addColorStop(1,'rgba(255,245,150,0)');cx.fillStyle=g;cx.fillRect(x-12,yy-12,24,24)}
  else if(w.fx==='snow'){cx.fillStyle='rgba(255,255,255,.9)';cx.beginPath();cx.arc(x+Math.sin(t+f.ph)*12,y,f.s*.5,0,TAU);cx.fill()}
  else{cx.save();cx.translate(x+Math.sin(t*1.3+f.ph)*30,y);cx.rotate(t*1.5+f.ph);cx.fillStyle=w.lc;cx.beginPath();cx.ellipse(0,0,f.s*1.6,f.s*.8,0,0,TAU);cx.fill();cx.restore()}}
 const v=cx.createRadialGradient(W/2,H*.55,H*.45,W/2,H*.55,Math.max(W,H)*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,15,10,.38)');cx.fillStyle=v;cx.fillRect(0,0,W,H);
}

/* ===== Partícules ===== */
let parts=[];
function spawn(n,x,y,o){for(let i=0;i<n;i++){const a=Math.random()*TAU,s=(o.sp||120)*(.3+Math.random());
 parts.push({x,y,vx:Math.cos(a)*s+(o.vx||0),vy:Math.sin(a)*s-(o.up||0),g:o.g===undefined?500:o.g,l:o.l||.7,m:o.l||.7,c:Array.isArray(o.c)?o.c[i%o.c.length]:o.c,s:o.s||5,k:o.k||'c'})}}
function drawParts(cam,dt){
 parts=parts.filter(p=>(p.l-=dt)>0);
 for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;cx.globalAlpha=Math.min(1,p.l/p.m*1.5);cx.fillStyle=p.c;
  if(p.k==='s'){starPath(cx,p.x-cam,p.y,p.s,p.l*6);cx.fill()}else{cx.beginPath();cx.arc(p.x-cam,p.y,p.s*(.4+p.l/p.m*.6),0,TAU);cx.fill()}}
 cx.globalAlpha=1}

/* ===== Nivells ===== */
function build(li){
 const w=li/5|0,r=rng(li*131+7),items=[],len=3400+li*110;let x=800,totS=0,totC=0,n=0;
 const pool=['log','rock'];if(w>=1||li%5>=2)pool.push('big');if(w>=1)pool.push('pond');
 const D={log:[64,46],rock:[72,64],big:[92,140],pond:[180,0]};
 while(x<len-700){n++;
  if(n%4===0){items.push({t:'cake',x});totC++;x+=440}
  const t=pool[Math.floor(r()*pool.length)],d=D[t];items.push({t,x,w:d[0],h:d[1]});
  const hh=t==='big'?215:t==='pond'?125:115;
  for(let i=0;i<5;i++){const a=i/4;items.push({t:'star',x:x+d[0]/2+(a-.5)*(d[0]+200),y:55+Math.sin(a*Math.PI)*(hh-55)});totS++}
  x+=d[0]+540+r()*240}
 if(!totC){items.push({t:'cake',x:len-520});totC=1}
 items.sort((a,b)=>a.x-b.x);return{items,len,totS,totC}}

let G=null,state='menu',T=0;
function start(li){const b=build(li);G={li,wi:li/5|0,items:b.items,len:b.len,totS:b.totS,totC:b.totC,wx:0,py:0,vy:0,flip:false,spin:0,t:0,stars:0,cakes:0,flips:0,
 state:'run',inv:0,ct:0,wait:null,paused:false,blink:0,hint:li===0?7:0};parts=[];layers=null;state='play';
 ['title','levels','end','pause'].forEach(s=>$(s).classList.remove('on'));$('pb').classList.add('on')}

function act(){
 if(!G||G.paused)return;
 if(G.state==='wait'){G.state='chop';G.ct=0;snd(320,.14,'sawtooth',120);return}
 if(G.state!=='run')return;
 if(G.py<=0){G.vy=655;G.py=.01;snd(380,.18,'sine',760);spawn(5,G.wx,GY,{c:'#fff',sp:60,g:200,l:.4,s:4})}
 else if(!G.flip){G.flip=true;G.spin=0;G.vy=835;G.flips++;snd(500,.32,'triangle',1100);spawn(12,G.wx,GY-G.py-40,{c:['#ffe27a','#fff','#9be7ff'],sp:150,g:0,l:.6,s:6,k:'s'})}}

function update(dt){
 G.t+=dt;G.blink=(G.t%3.2)<.14?1:0;if(G.hint>0)G.hint-=dt;if(G.inv>0)G.inv-=dt;
 const sp=215+(G.li%5)*9+G.wi*7;
 if(G.state==='run'){
  G.wx+=sp*dt;
  G.vy-=1500*dt;G.py+=G.vy*dt;
  if(G.flip)G.spin=Math.min(TAU,G.spin+dt*TAU/1.02);
  if(G.py<=0){if(G.flip)spawn(10,G.wx,GY,{c:['#fff','#ffe27a'],sp:120,g:300,l:.5,s:5});G.py=0;G.vy=0;G.flip=false;G.spin=0}
  if(G.flip&&Math.random()<.6)spawn(1,G.wx-20,GY-G.py-44,{c:['#ffe27a','#fff'],sp:30,g:0,l:.5,s:5,k:'s'});
  for(const it of G.items){
   if(it.x>G.wx+260)break;
   if(it.t==='cake'&&!it.done&&G.wx>=it.x-130){G.wx=it.x-130;if(G.py===0){G.state='wait';G.wait=it;it.wait=true}}
   else if(it.t==='star'&&!it.got&&Math.abs(it.x-G.wx)<36&&Math.abs(it.y-(G.py+48))<50){it.got=1;G.stars++;snd(880+G.stars%5*90,.15,'sine',1500);spawn(8,it.x,GY-it.y,{c:['#fff3a0','#fff'],sp:130,g:0,l:.5,s:5,k:'s'})}
   else if(it.t==='pond'){if(G.py<=0&&G.wx>it.x+22&&G.wx<it.x+it.w-22&&G.inv<=0){G.wx=it.x-110;G.vy=520;G.py=.01;G.inv=1.1;snd(300,.3,'sine',120);spawn(18,it.x+it.w/2,GY,{c:['#9be7ff','#fff'],sp:200,up:260,g:700,l:.8,s:5})}}
   else if(it.w&&it.t!=='pond'&&G.inv<=0&&G.wx+14>it.x+8&&G.wx-14<it.x+it.w-8&&G.py<it.h-14){G.wx=it.x-120;G.vy=430;G.py=.01;G.flip=false;G.inv=1.1;snd(200,.25,'square',90);spawn(8,it.x,GY-it.h/2,{c:['#fff','#ffd166'],sp:140,g:300,l:.5,s:5})}}
 }else if(G.state==='chop'){
  G.ct+=dt;const c=G.wait;
  if(!c.done&&G.ct>.28){c.done=true;c.sp=0;c.wait=false;G.cakes++;snd(560,.25,'square',200);spawn(30,c.x,GY-50,{c:['#ff7fb0','#ffe08a','#fff','#62c4ee','#ff3b4e'],sp:260,up:240,g:800,l:1,s:6})}
  if(G.ct>.8){G.state='run';G.wait=null}
 }
 for(const it of G.items)if(it.t==='cake'&&it.done&&it.sp<95)it.sp+=dt*300;
 if(G.wx>=G.len&&G.state==='run')finish();
}

function finish(){
 G.state='end';snd(660,.5,'triangle',1320);
 const need=Math.ceil(G.totS*.6),ms=[['Recull les estrelles',G.stars>=need,G.stars+' / '+G.totS],['Talla tots els pastissos',G.cakes>=G.totC,G.cakes+' / '+G.totC],['Fes 3 voltes voladores',G.flips>=3,Math.min(G.flips,3)+' / 3']];
 const n=Math.max(1,ms.filter(m=>m[1]).length);
 if((save.best[G.li]||0)<n)save.best[G.li]=n;store();
 const nx=G.li+1<30;
 $('e-t').textContent='Bravo, '+NINJAS[save.who].n+'!';
 $('e-s').textContent='\u2605'.repeat(n)+'\u2606'.repeat(3-n);
 $('e-m').innerHTML=ms.map(m=>'<div class="m'+(m[1]?' ok':'')+'"><i>'+(m[1]?'\u2713':'')+'</i><span>'+m[0]+' ('+m[2]+')</span></div>').join('');
 $('e-nx').style.display=nx?'':'none';
 spawn(60,G.len,GY-200,{c:['#ffd166','#ff6b57','#7be0a8','#9be7ff','#fff'],sp:420,up:320,g:600,l:1.6,s:6});
 setTimeout(()=>{$('end').classList.add('on');$('pb').classList.remove('on')},900)}

/* ===== Dibuix ===== */
function hud(){
 const pill=(x,w)=>{rr(cx,x,16,w,50,25);cx.fillStyle='rgba(255,248,230,.92)';cx.fill();cx.strokeStyle=OL;cx.lineWidth=3.5;cx.stroke()};
 pill(18,132);starPath(cx,50,41,17,0);fs(cx,'#ffc400',2.5);cx.fillStyle=OL;cx.font='bold 28px '+FONT;cx.textAlign='left';cx.fillText(G.stars+'/'+G.totS,76,51);
 const bw=Math.min(380,W*.4),bx=W/2-bw/2;rr(cx,bx,26,bw,22,11);cx.fillStyle='rgba(255,248,230,.92)';cx.fill();cx.strokeStyle=OL;cx.lineWidth=3.5;cx.stroke();
 const p=Math.min(1,G.wx/G.len);if(p>.01){rr(cx,bx+2,28,Math.max(18,(bw-4)*p),18,9);cx.fillStyle='#7be0a8';cx.fill()}
 cx.beginPath();cx.arc(bx+8+(bw-16)*p,37,14,0,TAU);fs(cx,NINJAS[save.who].c,3);
 cx.font='bold 22px '+FONT;cx.textAlign='center';cx.fillStyle='#fff';cx.lineWidth=5;cx.strokeStyle=OL;const nm=WORLDS[G.wi].n+' \u00b7 '+(G.li%5+1);cx.strokeText(nm,W/2,78);cx.fillText(nm,W/2,78);
 if(G.hint>0){cx.globalAlpha=Math.min(1,G.hint);cx.font='bold 30px '+FONT;for(const [s,y] of [['Toca per saltar!',150],['Toca un altre cop a l\u2019aire per volar!',190]]){cx.lineWidth=8;cx.strokeText(s,W/2,y);cx.fillText(s,W/2,y)}cx.globalAlpha=1}}

function render(dt){
 cx.setTransform(K,0,0,K,0,0);
 const wi=state==='menu'||!G?0:G.wi;
 if(!layers||layersW!==wi)layers=mkLayers(wi);
 if(state==='menu'){
  T+=dt;const cam=T*70;drawBG(cam,0,T);drawGround(cam,0,T);
  const gap=Math.min(250,W/3.6);
  NINJAS.forEach((n,i)=>{const x=W/2+(i-1)*gap,sel=save.who===i,hop=sel?Math.abs(Math.sin(T*4))*34:0;
   cx.beginPath();cx.ellipse(x,GY+10,52-hop*.4,11,0,0,TAU);cx.fillStyle='rgba(0,0,0,.28)';cx.fill();
   if(sel){const g=cx.createRadialGradient(x,GY-80,20,x,GY-80,150);g.addColorStop(0,'rgba(255,230,120,.55)');g.addColorStop(1,'rgba(255,230,120,0)');cx.fillStyle=g;cx.fillRect(x-150,GY-230,300,300)}
   drawNinja(cx,x,GY+4-hop,{who:i,t:T+i,air:sel,run:false,chop:-1,s:1.55,blink:(T+i)%3<.12,rot:sel&&hop>20?Math.sin(T*4)*.0:0});
   cx.font='bold 30px '+FONT;cx.textAlign='center';cx.lineWidth=7;cx.strokeStyle=OL;cx.strokeText(n.n,x,GY+48);cx.fillStyle=sel?'#ffc94a':'#fff';cx.fillText(n.n,x,GY+48)});
  drawFX(cam,0,T);return}
 if(!G)return;
 const cam=G.wx-PX,t=G.t;
 drawBG(cam,G.wi,t);drawGround(cam,G.wi,t);
 for(const it of G.items){const sx=it.x-cam;if(sx<-260||sx>W+260)continue;
  if(it.t==='log')dLog(sx,it.w,it.h);else if(it.t==='rock')dRock(sx,it.w,it.h);else if(it.t==='big')dBig(sx,it.w,it.h);else if(it.t==='pond')dPond(sx,it.w,t);
  else if(it.t==='cake')dCake(sx,it,t);else if(it.t==='star'&&!it.got)dStar(sx,GY-it.y,t,it.x)}
 const nx=PX,ny=GY-G.py;
 cx.beginPath();cx.ellipse(nx,GY+6,44*(1-G.py/420),10*(1-G.py/420),0,0,TAU);cx.fillStyle='rgba(0,0,0,.3)';cx.fill();
 if(!(G.inv>0&&Math.floor(G.inv*10)%2)){
  drawNinja(cx,nx,ny,{who:save.who,t,air:G.py>0,run:G.state==='run',rot:G.flip?G.spin:0,chop:G.state==='chop'?Math.min(1,G.ct/.6):-1,s:1.18,blink:G.blink})}
 drawParts(cam,dt);drawFX(cam,G.wi,t);hud();
}

let last=0;
function frame(ts){const dt=Math.min((ts-last)/1000||0,.033);last=ts;
 if(state==='play'&&G&&!G.paused&&G.state!=='end')update(dt);
 else if(state==='play'&&G&&G.state==='end'){G.t+=dt}
 render(dt);requestAnimationFrame(frame)}

/* ===== Pantalles i controls ===== */
const show=id=>{['title','levels','end','pause'].forEach(s=>$(s).classList.toggle('on',s===id));$('pb').classList.toggle('on',false)};
function buildGrid(){
 $('grid').innerHTML=WORLDS.map((w,wi)=>'<div class="w"><b>'+w.n+'</b><div class="lv">'+[0,1,2,3,4].map(k=>{const li=wi*5+k,b=save.best[li]||0,lock=li>0&&!save.best[li-1];
  return'<button class="l" data-l="'+li+'"'+(lock?' disabled':'')+'>'+(k+1)+'<small>'+(lock?'\u{1F512}':'\u2605'.repeat(b)+'\u2606'.repeat(3-b))+'</small></button>'}).join('')+'</div></div>').join('');
 $('grid').querySelectorAll('.l').forEach(b=>b.onclick=()=>{audio();start(+b.dataset.l)})}
cv.addEventListener('pointerdown',e=>{e.preventDefault();audio();
 if(state==='menu'){const x=e.clientX*W/innerWidth,gap=Math.min(250,W/3.6);NINJAS.forEach((n,i)=>{if(Math.abs(x-(W/2+(i-1)*gap))<gap/2&&save.who!==i){save.who=i;store();snd(600+i*150,.2,'triangle',900)}})}
 else act()});
$('t-go').onclick=()=>{audio();buildGrid();show('levels')};
$('l-back').onclick=()=>{state='menu';G=null;show('title')};
$('e-lv').onclick=()=>{buildGrid();state='menu';G=null;show('levels')};
$('e-re').onclick=()=>start(G.li);
$('e-nx').onclick=()=>start(G.li+1);
const pause=()=>{if(G&&state==='play'&&G.state!=='end'&&!G.paused){G.paused=true;$('pause').classList.add('on')}};
$('pb').onclick=pause;
$('p-go').onclick=()=>{G.paused=false;$('pause').classList.remove('on')};
$('p-lv').onclick=()=>{buildGrid();state='menu';G=null;show('levels')};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowUp'){e.preventDefault();act()}});
document.addEventListener('gesturestart',e=>e.preventDefault());
requestAnimationFrame(frame);
