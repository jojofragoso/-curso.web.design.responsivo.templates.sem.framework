/* =====================================================================
   TIPOGRAFIA CINÉTICA – motor (canvas 2D, 1080x1920, render(t) determinístico)
   Estilo: cartões preto / vermelho / creme, vídeo P&B do orador, palavras
   que surgem do desfoque, palavra-chave gigante, ícones que ilustram a fala.
   O arquivo de cenas define window.TOTAL, window.FPS_SRC, window.SHOTS e chama K.boot().
   ===================================================================== */
(function(){
const W=1080,H=1920;
const C={red:'#b3102f',redD:'#7e0a22',kw:'#ff2a55',cream:'#ebe8e0',creamD:'#d9d5cb',black:'#121212',ink:'#151515',white:'#f8f6f1',grey:'#7d7d7d',greyL:'#bdbab3'};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,x)=>a+(b-a)*x;
const ease=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},eOut=x=>1-Math.pow(1-cl(x),3),eIn=x=>Math.pow(cl(x),3);
const pg=(t,a,d)=>cl((t-a)/d);
const back=x=>{x=cl(x);const c=1.6;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const FONT={black:'IDBlack',light:'IDLight',med:'IDMed'};
/* ---------- texturas pré-calculadas ---------- */
function mk(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
let NOISE,SCAN;
function initTex(){NOISE=mk(512,512,(g,w,h)=>{const d=g.createImageData(w,h);const R=rng(7);for(let i=0;i<d.data.length;i+=4){const v=R()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0)});
 SCAN=mk(8,8,(g)=>{g.fillStyle='rgba(0,0,0,.16)';g.fillRect(0,0,8,2)})}
/* ---------- fundos ---------- */
function bg(ctx,kind,t=0){ctx.save();
 if(kind==='red'){ctx.fillStyle=C.red;ctx.fillRect(0,0,W,H);ctx.fillStyle=ctx.createPattern(SCAN,'repeat');ctx.fillRect(0,0,W,H);const g=ctx.createRadialGradient(W/2,H*.45,200,W/2,H/2,1250);g.addColorStop(0,'rgba(255,60,80,.18)');g.addColorStop(1,'rgba(40,0,8,.55)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
 else if(kind==='cream'){ctx.fillStyle=C.cream;ctx.fillRect(0,0,W,H);const g=ctx.createRadialGradient(W/2,H*.45,300,W/2,H/2,1300);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(120,110,95,.18)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
 else{ctx.fillStyle=C.black;ctx.fillRect(0,0,W,H);const g=ctx.createRadialGradient(W/2,H*.42,100,W/2,H/2,1300);g.addColorStop(0,'rgba(60,60,60,.35)');g.addColorStop(1,'rgba(0,0,0,.75)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
 ctx.restore()}
function grain(ctx,t,a=.06){ctx.save();ctx.globalAlpha=a;ctx.globalCompositeOperation='overlay';const o=Math.floor(t*24)%8;ctx.translate(-o*37%512,-o*53%512);ctx.fillStyle=ctx.createPattern(NOISE,'repeat');ctx.fillRect(0,0,W+512,H+512);ctx.restore()}
/* ---------- vídeo do orador (quadros P&B pré-extraídos em frames/%05d.jpg) ---------- */
const CACHE=new Map();
function fidx(t){return Math.max(1,Math.min(window.NFRAMES||1e9,Math.round(t*(window.FPS_SRC||30))+1))}
function load(i){if(CACHE.has(i))return CACHE.get(i);const im=new Image();const p=new Promise(r=>{im.onload=()=>r(im);im.onerror=()=>r(null)});im.src=`frames/${String(i).padStart(5,'0')}.jpg`;const e={im,p};CACHE.set(i,e);if(CACHE.size>240){const k=CACHE.keys().next().value;CACHE.delete(k)}return e}
async function ensure(times){await Promise.all(times.map(t=>load(fidx(t)).p))}
function rrect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
/* o={x,y,w,h, src:[sx,sy,sw,sh] (recorte da fonte), zoom, r(raio), blur, border:{c,w}, shadow, dim, t(tempo da fonte)} */
function video(ctx,t,o){const e=load(fidx(o.t??t));const im=e.im;if(!im.complete||!im.naturalWidth)return;o=Object.assign({x:0,y:0,w:W,h:H,zoom:1,r:0,blur:0,dim:0,src:[0,0,im.naturalWidth,im.naturalHeight],cx:.5,cy:.5},o);
 ctx.save();if(o.shadow){ctx.shadowColor='rgba(0,0,0,.55)';ctx.shadowBlur=60;ctx.shadowOffsetY=24;rrect(ctx,o.x,o.y,o.w,o.h,o.r);ctx.fillStyle='#000';ctx.fill();ctx.shadowColor='transparent'}
 rrect(ctx,o.x,o.y,o.w,o.h,o.r);ctx.clip();
 let [sx,sy,sw,sh]=o.src;const ar=o.w/o.h;if(sw/sh>ar){const nw=sh*ar;sx+=(sw-nw)*o.cx;sw=nw}else{const nh=sw/ar;sy+=(sh-nh)*o.cy;sh=nh}
 const z=o.zoom;const fx=sx+sw*o.cx,fy=sy+sh*o.cy;const zw=sw/z,zh=sh/z;sx=cl(fx-zw*o.cx,0,im.naturalWidth-zw);sy=cl(fy-zh*o.cy,0,im.naturalHeight-zh);
 ctx.filter=`contrast(1.18) brightness(${1-o.dim}) ${o.blur?`blur(${o.blur}px)`:''}`;ctx.drawImage(im,sx,sy,zw,zh,o.x-2,o.y-2,o.w+4,o.h+4);ctx.filter='none';
 const g=ctx.createRadialGradient(o.x+o.w/2,o.y+o.h*.45,o.w*.2,o.x+o.w/2,o.y+o.h/2,Math.max(o.w,o.h)*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');ctx.fillStyle=g;ctx.fillRect(o.x,o.y,o.w,o.h);
 ctx.restore();if(o.border){ctx.save();rrect(ctx,o.x,o.y,o.w,o.h,o.r);ctx.lineWidth=o.border.w||8;ctx.strokeStyle=o.border.c||C.white;ctx.stroke();ctx.restore()}}
/* ---------- texto ---------- */
function font(kind,size){return `${size}px ${FONT[kind]||kind}`}
function measure(ctx,txt,kind,size,track=0){ctx.font=font(kind,size);return ctx.measureText(txt).width+track*(txt.length-1)}
/* desenha uma palavra/linha; o={kind,size,color,align,alpha,blur,run:{k,color},track,shadow} */
function text(ctx,txt,x,y,o={}){o=Object.assign({kind:'black',size:120,color:C.white,align:'center',alpha:1,blur:0,track:0},o);if(o.alpha<=0)return 0;
 ctx.save();ctx.globalAlpha=cl(o.alpha);ctx.font=font(o.kind,o.size);ctx.textBaseline='alphabetic';if(o.blur>.3)ctx.filter=`blur(${o.blur}px)`;
 if(o.shadow){ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=30;ctx.shadowOffsetY=10}
 const w=measure(ctx,txt,o.kind,o.size,o.track);let x0=o.align==='center'?x-w/2:o.align==='right'?x-w:x;
 if(!o.run&&!o.track){ctx.fillStyle=o.color;ctx.fillText(txt,x0,y)}
 else{const n=txt.length;const kk=o.run?o.run.k*n:0;for(let i=0;i<n;i++){const ch=txt[i];ctx.fillStyle=(o.run&&i<kk)?o.run.color:o.color;ctx.fillText(ch,x0,y);x0+=ctx.measureText(ch).width+o.track}}
 ctx.restore();return w}
/* aparece saindo do desfoque: k 0..1 */
const inBlur=(k,max=22)=>({alpha:eOut(k),blur:(1-eOut(k))*max});
/* linha de palavras com tempos: words=[['texto',t0],...]; cada palavra surge no seu t0 */
function line(ctx,t,words,x,y,o={}){o=Object.assign({kind:'light',size:70,color:C.white,gap:.28,dur:.22},o);ctx.font=font(o.kind,o.size);const sp=ctx.measureText(' ').width;
 const ws=words.map(([w])=>ctx.measureText(w).width);const tot=ws.reduce((a,b)=>a+b,0)+sp*(words.length-1);let cx=o.align==='left'?x:x-tot/2;
 words.forEach(([w,t0,c],i)=>{const k=pg(t,t0,o.dur);if(k>0)text(ctx,w,cx,y,Object.assign({},o,{align:'left',color:c||o.color},inBlur(k,o.maxBlur||18)));cx+=ws[i]+sp});return tot}
/* palavra-chave gigante que cabe na largura: ajusta o tamanho */
function fit(ctx,txt,kind,max,maxW=960){let s=max;while(measure(ctx,txt,kind,s)>maxW&&s>40)s-=4;return s}
/* ---------- anotações ---------- */
function strike(ctx,x1,x2,y,k,c=C.kw,w=16){if(k<=0)return;ctx.save();ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x1,y);ctx.lineTo(lerp(x1,x2,eOut(k)),y+(x2-x1)*-.02*eOut(k));ctx.stroke();ctx.restore()}
function ring(ctx,cx,cy,rx,ry,k,c=C.kw,w=10,rot=-.08){if(k<=0)return;ctx.save();ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();const a0=Math.PI*.95;ctx.ellipse(cx,cy,rx,ry,rot,a0,a0+Math.PI*2.12*eOut(k));ctx.stroke();ctx.restore()}
function tarja(ctx,x,y,w,h,k,c='#000'){if(k<=0)return;ctx.save();ctx.fillStyle=c;ctx.fillRect(x,y,w*eOut(k),h);ctx.restore()}
function underline(ctx,x1,x2,y,k,c=C.kw,w=12){strike(ctx,x1,x2,y,k,c,w)}
/* ---------- ícones (formas simples, sombreado suave) ---------- */
function shade(ctx,x,y,r,c1,c2){const g=ctx.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r*1.2);g.addColorStop(0,c1);g.addColorStop(1,c2);return g}
function pawn(ctx,x,y,s=1,col='#f2f0ea'){const dark=col==='#f2f0ea'?'#a9a59c':col===C.kw||col===C.red?'#7a0a20':'#2a2a2a';ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(0,0,70,16,0,0,7);ctx.fill();
 ctx.fillStyle=shade(ctx,0,-80,90,col,dark);ctx.beginPath();ctx.moveTo(-62,0);ctx.quadraticCurveTo(-60,-30,-34,-44);ctx.quadraticCurveTo(-18,-100,-26,-150);ctx.lineTo(26,-150);ctx.quadraticCurveTo(18,-100,34,-44);ctx.quadraticCurveTo(60,-30,62,0);ctx.closePath();ctx.fill();
 ctx.beginPath();ctx.ellipse(0,-152,40,12,0,0,7);ctx.fill();ctx.fillStyle=shade(ctx,0,-205,52,col,dark);ctx.beginPath();ctx.arc(0,-200,50,0,7);ctx.fill();ctx.restore()}
function pill(ctx,x,y,s=1,rot=0,c1=C.kw,c2='#f6f4ef'){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(s,s);ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=24;ctx.shadowOffsetY=10;
 rrect(ctx,-70,-30,140,60,30);ctx.fillStyle=c2;ctx.fill();ctx.shadowColor='transparent';ctx.save();rrect(ctx,-70,-30,140,60,30);ctx.clip();ctx.fillStyle=c1;ctx.fillRect(-70,-30,70,60);ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(-60,-22,120,10);ctx.restore();ctx.restore()}
function coin(ctx,x,y,r=90,spin=0,label='R$'){const sx=Math.cos(spin);ctx.save();ctx.translate(x,y);ctx.scale(Math.max(.08,Math.abs(sx)),1);ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=26;ctx.shadowOffsetY=12;
 ctx.fillStyle=shade(ctx,0,0,r,'#8a8a8a','#2f2f2f');ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();ctx.shadowColor='transparent';ctx.fillStyle=shade(ctx,0,0,r*.85,'#6a6a6a','#3a3a3a');ctx.beginPath();ctx.arc(0,0,r*.82,0,7);ctx.fill();
 if(sx>0){ctx.fillStyle='#e8e6e0';ctx.font=font('black',r*.62);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,0,r*.04)}ctx.restore()}
function gift(ctx,x,y,s=1,rot=0){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(s,s);ctx.shadowColor='rgba(0,0,0,.3)';ctx.shadowBlur=30;ctx.shadowOffsetY=14;ctx.fillStyle=C.red;ctx.fillRect(-110,-80,220,180);ctx.shadowColor='transparent';ctx.fillStyle=C.redD;ctx.fillRect(-122,-120,244,50);
 ctx.fillStyle=C.white;ctx.fillRect(-16,-120,32,220);ctx.beginPath();ctx.ellipse(-40,-135,42,22,-.5,0,7);ctx.ellipse(40,-135,42,22,.5,0,7);ctx.fill();ctx.restore()}
function plane(ctx,x,y,s=1,rot=0,c=C.ink,w=10){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(s,s);ctx.strokeStyle=c;ctx.lineWidth=w/s;ctx.lineJoin='round';ctx.beginPath();
 ctx.moveTo(-150,0);ctx.lineTo(120,-10);ctx.quadraticCurveTo(160,0,120,10);ctx.lineTo(-150,6);ctx.closePath();ctx.moveTo(10,-6);ctx.lineTo(-40,-110);ctx.lineTo(-10,-110);ctx.lineTo(60,-6);ctx.moveTo(10,8);ctx.lineTo(-40,110);ctx.lineTo(-10,110);ctx.lineTo(60,8);ctx.moveTo(-130,-2);ctx.lineTo(-160,-60);ctx.lineTo(-140,-60);ctx.lineTo(-100,-4);ctx.stroke();ctx.restore()}
function seesaw(ctx,x,y,s=1,tilt=0,c=C.ink){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.strokeStyle=c;ctx.lineWidth=8/s;ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(-40,60);ctx.lineTo(0,0);ctx.lineTo(40,60);ctx.closePath();ctx.stroke();ctx.rotate(tilt);ctx.beginPath();ctx.moveTo(-260,0);ctx.lineTo(260,0);ctx.stroke();ctx.strokeRect(-240,-90,80,90);ctx.strokeRect(-240,-180,80,90);ctx.beginPath();ctx.arc(200,-36,36,0,7);ctx.stroke();ctx.restore()}
function brasil(ctx,x,y,s=1,c=C.white){if(!window.BRASIL)return;const p=new Path2D(window.BRASIL.d);ctx.save();ctx.translate(x-window.BRASIL.w*s/2,y-window.BRASIL.h*s/2);ctx.scale(s,s);ctx.fillStyle=c;ctx.fill(p);ctx.restore()}
function blocks(ctx,x,y,n,k,size=90,gap=22,c=C.white,off='rgba(255,255,255,.18)'){const tot=n*size+(n-1)*gap;for(let i=0;i<n;i++){const kk=back(cl(k*n-i));ctx.save();ctx.translate(x-tot/2+i*(size+gap)+size/2,y);ctx.fillStyle=off;ctx.fillRect(-size/2,-size/2,size,size);if(kk>0){ctx.scale(kk,kk);ctx.fillStyle=c;ctx.fillRect(-size/2,-size/2,size,size)}ctx.restore()}}
function xmark(ctx,x,y,s,k,c=C.kw,w=22){if(k<=0)return;ctx.save();ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';const a=eOut(cl(k*2)),b=eOut(cl(k*2-1));ctx.beginPath();ctx.moveTo(x-s,y-s);ctx.lineTo(x-s+2*s*a,y-s+2*s*a);ctx.stroke();if(b>0){ctx.beginPath();ctx.moveTo(x+s,y-s);ctx.lineTo(x+s-2*s*b,y-s+2*s*b);ctx.stroke()}ctx.restore()}
/* ---------- câmera / transições ---------- */
function push(ctx,k,z0=1,z1=1.05,cx=W/2,cy=H/2){const z=lerp(z0,z1,k);ctx.translate(cx,cy);ctx.scale(z,z);ctx.translate(-cx,-cy)}
function shake(ctx,t,a){if(a<=0)return;ctx.translate(Math.sin(t*71)*a,Math.cos(t*63)*a)}
/* "a tela vira": k 0..1; desenha frente até meio e verso depois */
function flip(ctx,k,front,back_){const a=k*Math.PI;const sx=Math.abs(Math.cos(a));ctx.save();ctx.translate(W/2,H/2);ctx.scale(Math.max(.002,sx),1-.06*Math.sin(a));ctx.translate(-W/2,-H/2);(k<.5?front:back_)();ctx.restore()}
/* ---------- núcleo ---------- */
let canvas,ctx;
async function render(t){const S=window.SHOTS;let i=S.findIndex(s=>t>=s.t0&&t<s.t1);if(i<0)i=S.length-1;const s=S[i];
 await ensure([t,s.vt?s.vt(t):t]);ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);ctx.save();s.draw(ctx,t-s.t0,t);ctx.restore();
 grain(ctx,t,.07);const f=t>window.TOTAL-.4?cl((t-(window.TOTAL-.4))/.4):(t<.12?1-t/.12:0);if(f>0){ctx.fillStyle=`rgba(0,0,0,${f})`;ctx.fillRect(0,0,W,H)}}
window.K={W,H,C,cl,lerp,ease,eOut,eIn,pg,back,rng,bg,grain,video,text,measure,fit,line,inBlur,strike,ring,tarja,underline,pawn,pill,coin,gift,plane,seesaw,brasil,blocks,xmark,push,shake,flip,rrect,
 boot(){canvas=document.getElementById('c');ctx=canvas.getContext('2d');initTex();window.render=render;document.fonts.load(font('black',100)).then(()=>Promise.all([document.fonts.load(font('light',60)),document.fonts.load(font('med',60))])).then(async()=>{await render(0);window.READY=true})}};
})();
