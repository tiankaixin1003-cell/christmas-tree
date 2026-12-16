"use strict";
const $ = id => document.getElementById(id);
const tau = Math.PI*2;
function seeded(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
const random=seeded(2412);
const scene=$("scene"), ctx=scene.getContext("2d"), land=$("land");
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
let width,height,cx,base,size,angle=.4,rotation=0,scatter=0,spread=0,snowUntil=0;
function polygon(c,points,color){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill()}
function glow(c,x,y,r,color){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,"transparent");c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function landscape(c,w,h,seed){
 const rnd=seeded(seed), sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,"#080e20");sky.addColorStop(.55,"#112e42");sky.addColorStop(.78,"#305165");sky.addColorStop(1,"#0a1727");c.fillStyle=sky;c.fillRect(0,0,w,h);
 for(let i=0;i<450;i++){let x=rnd()*w,y=rnd()*h*.8,r=rnd()>.94?1.4:.65;c.fillStyle='rgba(217,233,240,'+(.18+rnd()*.65)+')';c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
 // Layer translucent vertical rays along a folded auroral curtain.
 for(let band=0;band<2;band++){for(let i=0;i<650;i++){let u=i/650,x=u*w, wave=Math.sin(u*7+band*1.2+1.4)*.08+Math.sin(u*15+band)*.035;
 let y=h*(.32+wave+band*.1), rise=h*(.09+rnd()*.13+.07*Math.sin(u*12)**2);let a=(.12+.44*Math.sin(u*5-1)**2)*(band?.65:1);
 let g=c.createLinearGradient(0,y-rise,0,y+h*.018);g.addColorStop(0,"transparent");g.addColorStop(.72,'rgba(42,168,166,'+a*.25+')');g.addColorStop(.94,'rgba(108,224,192,'+a+')');g.addColorStop(1,"transparent");polygon(c,[[x-w*.032,y-rise],[x-w*.032+w/470,y-rise],[x+w/470,y+h*.018],[x,y+h*.018]],g)}}
 for(let k=0;k<3;k++){let ridge=[],n=44+k*7;for(let i=0;i<=n;i++){let u=i/n;let y=h*(.64+.07*k-.07*Math.cos(u*11+k*2)-.045*Math.sin(u*31+k)-rnd()*.045);ridge.push([u*w,y])}
 polygon(c,[...ridge,[w,h],[0,h]],["#455e70","#2d485b","#1a3345"][k]);for(let i=1;i<n;i++){let [x,y]=ridge[i];if(y<ridge[i-1][1]&&y<ridge[i+1][1])polygon(c,[[x,y],ridge[i+1],[x+w*.033,y+h*.087],[x+w*.008,y+h*.035]],["#728797","#4d697b","#354e60"][k])}}
 for(let k=0;k<2;k++){let horizon=u=>h*(.83+k*.045+.025*Math.sin(u*9+k)+.025*Math.cos(u*3));c.fillStyle=k?"#0a1928":"#122736";for(let i=0;i<280;i++){let x=rnd()*w,y=horizon(x/w),s=(.009+rnd()*.045)*h*(1.1-Math.sin(x/w*Math.PI)*.65);for(let j=0;j<3;j++){let f=s*(.15+.08*j);polygon(c,[[x,y-s+j*s*.22],[x-f,y-s*.52+j*s*.25],[x+f,y-s*.52+j*s*.25]],c.fillStyle)}}let points=Array.from({length:101},(_,i)=>[w*i/100,horizon(i/100)]);polygon(c,[...points,[w,h],[0,h]],k?"#0a1928":"#122736")}
 const ground=c.createLinearGradient(0,h*.86,0,h);ground.addColorStop(0,"#10253500");ground.addColorStop(1,"#050d19");c.fillStyle=ground;c.fillRect(0,h*.82,w,h*.18);
}
function sprite(w,h,paint){let c=document.createElement("canvas");c.width=w;c.height=h;paint(c.getContext("2d"));return c}
const sprigs=Array.from({length:12},(_,k)=>sprite(110,48,c=>{
 let rnd=seeded(k+9);c.lineCap="round";
 for(let i=0;i<170;i++){let u=rnd(),side=rnd()>.5?1:-1;let x=u*91,y=20+8*Math.sin(u*3)-8*u;let l=(1-u*.74)*(.3+rnd()*.7);c.strokeStyle=["#113b35","#194e40","#286450","#357e61","#598f70","#94b5a0"][(Math.floor(rnd()*5)+(k%3===0?1:0))];c.lineWidth=.8+rnd()*1.2;c.beginPath();c.moveTo(x,y);c.lineTo(x+6+17*l,y+side*(2+15*l)-3);c.stroke()}
}));
const lamps=["#ffc373","#ffdf9b","#e78b71","#fff4cc"].map(color=>sprite(48,48,c=>{glow(c,24,24,24,color+"8c");glow(c,24,24,8,color);c.fillStyle="#fff5ce";c.beginPath();c.arc(24,24,2.7,0,tau);c.fill()}));
const branches=[],bits=[];
function point(a,r,h,kind,index){return {a,r,h,kind,index,phase:random()*tau,ex:(random()-.5)*2.6,ey:(random()-.5)*1.55}}
for(let k=0;k<22;k++){let h=.018+k*.044;let count=17+Math.floor((1-h)*21);for(let j=0;j<count;j++){let a=tau*j/count+k*2.399;branches.push(point(a,(1-h)*(.252+random()*.042),h+random()*.019,"pine",j%12))}}
for(let i=0;i<710;i++){let h=i/720,a=h*tau*6.2;bits.push(point(a,(1-h)*.353+.008,h,"wire",i))}
for(let i=0;i<115;i++){let h=.035+random()*.89;bits.push(point(i*2.4,(1-h)*.337,h,i%3?"lamp":"ball",i))}
for(let i=0;i<14;i++){let a=tau*i/14;bits.push(point(a,.17+random()*.14,-.012+random()*.022,"gift",i))}
let snow=Array.from({length:420},()=>({x:random(),y:random(),r:.7+random()**2*4,s:random()}));
function resize(){width=innerWidth;height=innerHeight;let dpr=Math.min(devicePixelRatio,1.7);for(let c of [land,scene]){c.width=width*dpr;c.height=height*dpr;c.getContext("2d").setTransform(dpr,0,0,dpr,0,0)}landscape(land.getContext("2d"),width,height,74);
 let mobile=width<=700;cx=width*(mobile?.54:.665);base=height*(mobile?.827:.835);size=Math.min(height*(mobile?.49:.61),width*(mobile?1.06:.66));}
function star(x,y,s){glow(ctx,x,y,s*3.8,"#ffc66c70");for(let i=0;i<10;i++){let a=i*Math.PI/5-Math.PI/2,b=a+Math.PI/5;polygon(ctx,[[x,y],[x+Math.cos(a)*s*(i%2?.43:1),y+Math.sin(a)*s*(i%2?.43:1)],[x+Math.cos(b)*s*(i%2?1:.43),y+Math.sin(b)*s*(i%2?1:.43)]],i%2?"#e8ac55":"#fff0b4")}}
function drawGift(x,y,s,i){let colors=i%3?["#933f3b","#632932","#b86553"]:["#24605c","#194644","#53827b"];polygon(ctx,[[x-s,y-s],[x,y-s*.73],[x,y+s*.28],[x-s,y]],colors[0]);polygon(ctx,[[x,y-s*.73],[x+s*.64,y-s],[x+s*.64,y],[x,y+s*.28]],colors[1]);polygon(ctx,[[x-s,y-s],[x-s*.32,y-s*1.3],[x+s*.64,y-s],[x,y-s*.73]],colors[2]);polygon(ctx,[[x-s*.64,y-s*.91],[x-s*.44,y-s*.85],[x-s*.44,y+s*.16],[x-s*.64,y+s*.1]],"#d4b179");}
let items=branches.concat(bits);
function tree(time){let fade=1-spread;for(let p of items){let a=p.a+angle;p.z=Math.sin(a);p.x=cx+size*(Math.cos(a)*p.r*fade+p.ex*spread);p.y=base-size*p.h+size*p.z*p.r*.165*fade+size*spread*(p.ey+p.h-.51);p.face=Math.cos(a)}
 items.sort((a,b)=>a.z*a.r-b.z*b.r);
 ctx.save();ctx.translate(cx,base+size*.037);ctx.scale(1,.12);glow(ctx,0,0,size*.48,'rgba(250,189,105,'+(.35*fade)+')');ctx.restore();
 for(let p of items){let x=p.x,y=p.y,h=p.h,z=p.z;let bright=.73+.27*Math.sin(p.phase+time*1.6);
 if(p.kind==="pine"){if(spread<.96){let len=size*(.02+(1-h)*.17);ctx.save();ctx.globalAlpha=fade;ctx.translate(x,y);ctx.scale(p.face<0?-1:1,1);ctx.rotate(-.16+.26*z);ctx.drawImage(sprigs[p.index],-len*.65,-len*.14,len*(.56+.44*Math.abs(p.face)),len*.4);ctx.restore()}if(spread>.02){ctx.globalAlpha=spread*bright;ctx.drawImage(lamps[p.index%4],x-5,y-5,10,10);ctx.globalAlpha=1}continue}
 if(p.kind==="gift"){drawGift(x,y,size*(.028+(p.index%4)*.004),p.index);continue}
 if(p.kind==="ball"){let s=size*(.008+.004*(p.index%3));let g=ctx.createRadialGradient(x-s*.4,y-s*.52,0,x,y,s);let gold=p.index%2;g.addColorStop(0,"#fff0cd");g.addColorStop(.24,gold?"#f8cb82":"#f4a092");g.addColorStop(.56,gold?"#bf873c":"#a83945");g.addColorStop(1,gold?"#5f411f":"#50252d");ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,s,0,tau);ctx.fill();continue}
 let s=size*(p.kind==="wire"?(p.index%7?.006:.032):.037)*bright;ctx.drawImage(lamps[p.index%4],x-s,y-s,s*2,s*2)}
 ctx.globalAlpha=fade;star(cx,base-size*.995,size*.048);ctx.globalAlpha=1}
let last=0;
function frame(ms){requestAnimationFrame(frame);if(document.hidden||ms-last<(reduced?50:22))return;let dt=Math.min(.08,(ms-last)/1000);last=ms;scatter=window.treeMode==="stars"?1:0;spread+=(scatter-spread)*(1-Math.exp(-dt*(reduced?20:3.4)));angle+=(rotation-angle)*Math.min(1,dt*4);if(!reduced)rotation+=dt*.065;ctx.clearRect(0,0,width,height);tree(ms/1000);let heavy=ms<snowUntil;
 for(let i=0;i<(heavy?snow.length:110);i++){let f=snow[i];if(!reduced||heavy){f.y=(f.y+dt*(.014+f.s*.037)*(heavy?2.1:1))%1;f.x=(f.x+dt*(.007+.004*Math.sin(ms/2200+i)))%1}ctx.fillStyle='rgba(223,237,243,'+(.2+f.s*.6)+')';ctx.beginPath();ctx.arc(f.x*width,f.y*height,f.r*(heavy?1.3:.8),0,tau);ctx.fill()}}
resize();addEventListener("resize",resize);requestAnimationFrame(frame);
