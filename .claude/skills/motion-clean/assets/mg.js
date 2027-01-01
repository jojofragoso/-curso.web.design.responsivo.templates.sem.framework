/* =====================================================================
   MOTION CLEAN – motor (canvas 2D + three.js), 1080x1920, render(t) determinístico
   Estilo estudado em 11 referências: fundo claro (ou preto) com formas 3D
   desfocadas, objetos 3D flutuando com sombra suave, pessoa recortada,
   tipografia sans pesada + serifa itálica, palavras entrando com desfoque de
   movimento, cursor, caixa de seleção, chips, janelas de diálogo, zoom rápido.
   O arquivo de cenas define window.TOTAL e window.SHOTS e chama MG.boot().
   ===================================================================== */
import * as THREE from 'three';
const W=1080,H=1920;
const C={bg:'#ecedf0',bgD:'#0c0c0e',ink:'#111113',inkS:'#2b2b30',grey:'#8e8e96',greyL:'#c4c5cb',white:'#fbfbfd',accent:'#ff5a1f',marker:'#ffe14d',red:'#e5322d',blue:'#3b6cff',green:'#22c55e'};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,x)=>a+(b-a)*x;
const ease=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},eOut=x=>1-Math.pow(1-cl(x),3),eIn=x=>Math.pow(cl(x),3),eOut5=x=>1-Math.pow(1-cl(x),5);
const pg=(t,a,d)=>cl((t-a)/d);
const back=x=>{x=cl(x);const c=1.5;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const F={sans:'IDBold',black:'IDBlack',semi:'IDSemi',med:'IDMed',serif:'ISerif',serifI:'ISerifI',play:'PlayBI'};
const font=(k,s)=>`${s}px ${F[k]||k}`;
let canvas,ctx,NOISE;
function mk(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
/* =================== 3D =================== */
const D3={};
function init3D(){
 const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(W,H);r.setPixelRatio(1);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;r.setClearColor(0x000000,0);
 const sc=new THREE.Scene();const fov=20,dist=H/2/Math.tan(fov*Math.PI/360);const cam=new THREE.PerspectiveCamera(fov,W/H,10,dist*3);cam.position.set(W/2,-H/2,dist);cam.lookAt(W/2,-H/2,0);
 sc.add(new THREE.HemisphereLight(0xffffff,0x9a9aa2,1.5));const key=new THREE.DirectionalLight(0xffffff,2.2);key.position.set(W/2-900,-H/2+1400,1800);key.target.position.set(W/2,-H/2,0);key.castShadow=true;key.shadow.mapSize.set(2048,2048);const s=1500;Object.assign(key.shadow.camera,{left:-s,right:s,top:s,bottom:-s,near:100,far:5000});key.shadow.radius=14;key.shadow.blurSamples=20;key.shadow.bias=-.0004;sc.add(key);sc.add(key.target);
 const rim=new THREE.DirectionalLight(0xffffff,.8);rim.position.set(W/2+1200,-H/2-600,900);sc.add(rim);
 const wall=new THREE.Mesh(new THREE.PlaneGeometry(W*4,H*4),new THREE.ShadowMaterial({opacity:.22}));wall.position.set(W/2,-H/2,-260);wall.receiveShadow=true;sc.add(wall);
 Object.assign(D3,{r,sc,cam,key,wall,props:{}});buildProps()}
const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.45,metalness:.05},o));
function faceTex(draw,w=512,h=512){const t=new THREE.CanvasTexture(mk(w,h,draw));t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
function grp(...m){const g=new THREE.Group();m.forEach(x=>{x.castShadow=true;x.receiveShadow=true;g.add(x)});return g}
function buildProps(){const P=D3.props;const add=(n,g)=>{g.visible=false;D3.sc.add(g);P[n]=g};
 // pílula
 {const a=new THREE.Mesh(new THREE.CapsuleGeometry(60,120,16,32),M(0x1a1a1d,{roughness:.25}));const b=new THREE.Mesh(new THREE.CylinderGeometry(60.5,60.5,2,40),M(0xffffff));const g=new THREE.Group();
  const top=new THREE.Mesh(new THREE.CapsuleGeometry(60,60,16,32),M(0x1a1a1d,{roughness:.2}));top.position.y=30;const bot=new THREE.Mesh(new THREE.CapsuleGeometry(60,60,16,32),M(0xe9e9ee,{roughness:.35}));bot.position.y=-30;add('pilula',grp(top,bot))}
 // moeda
 {const tex=faceTex((g,w,h)=>{g.fillStyle='#c9c9cf';g.fillRect(0,0,w,h);g.fillStyle='#8a8a92';g.beginPath();g.arc(w/2,h/2,w*.42,0,7);g.fill();g.fillStyle='#ededf1';g.font=`${w*.34}px IDBlack`;g.textAlign='center';g.textBaseline='middle';g.fillText('R$',w/2,h/2+8)});
  const side=M(0x9a9aa2,{metalness:.8,roughness:.3});const face=new THREE.MeshStandardMaterial({map:tex,metalness:.6,roughness:.35});const c=new THREE.Mesh(new THREE.CylinderGeometry(110,110,22,64),[side,face,face]);c.rotation.x=Math.PI/2;add('moeda',grp(c))}
 // celular
 {const body=new THREE.Mesh(new THREE.BoxGeometry(300,620,34),M(0x141416,{roughness:.3,metalness:.4}));const scr=new THREE.Mesh(new THREE.PlaneGeometry(278,596),new THREE.MeshBasicMaterial({color:0xffffff}));scr.position.z=17.5;const g=grp(body,scr);g.userData.scr=scr;add('celular',g)}
 // relógio
 {const tex=faceTex((g,w,h)=>{g.fillStyle='#f4f4f6';g.fillRect(0,0,w,h);g.fillStyle='#1a1a1d';g.font=`${w*.09}px ISerif`;g.textAlign='center';g.textBaseline='middle';const R=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'];for(let i=0;i<12;i++){const a=i/12*Math.PI*2-Math.PI/2;g.fillText(R[i],w/2+Math.cos(a)*w*.38,h/2+Math.sin(a)*h*.38)}});
  const rim=new THREE.Mesh(new THREE.CylinderGeometry(200,200,40,64),M(0x2a2a2e,{metalness:.7,roughness:.3}));rim.rotation.x=Math.PI/2;const face=new THREE.Mesh(new THREE.CircleGeometry(182,64),new THREE.MeshStandardMaterial({map:tex,roughness:.6}));face.position.z=21;
  const hh=new THREE.Mesh(new THREE.BoxGeometry(10,100,4),M(0x111111));hh.geometry.translate(0,50,0);hh.position.z=24;const mh=new THREE.Mesh(new THREE.BoxGeometry(6,150,4),M(0x111111));mh.geometry.translate(0,75,0);mh.position.z=26;const sh=new THREE.Mesh(new THREE.BoxGeometry(3,160,3),M(0xe5322d));sh.geometry.translate(0,70,0);sh.position.z=28;
  const g=grp(rim,face,hh,mh,sh);g.userData.hands=[hh,mh,sh];add('relogio',g)}
 // cadeado
 {const body=new THREE.Mesh(new THREE.BoxGeometry(260,220,90),M(0x3a3a3f,{metalness:.7,roughness:.35}));const sh=new THREE.Mesh(new THREE.TorusGeometry(85,20,20,48,Math.PI),M(0xc8c8ce,{metalness:.9,roughness:.2}));sh.position.y=110;const kh=new THREE.Mesh(new THREE.CylinderGeometry(16,16,6,20),M(0x111111));kh.rotation.x=Math.PI/2;kh.position.z=46;const g=grp(body,sh,kh);g.userData.shackle=sh;add('cadeado',g)}
 // ampulheta
 {const pts=[];for(let i=0;i<=40;i++){const y=-180+i*9;const r=20+150*Math.pow(Math.abs(y)/180,1.6);pts.push(new THREE.Vector2(r,y))}const glass=new THREE.Mesh(new THREE.LatheGeometry(pts,48),new THREE.MeshPhysicalMaterial({color:0xffffff,transmission:.0,transparent:true,opacity:.35,roughness:.05}));
  const cap=()=>new THREE.Mesh(new THREE.CylinderGeometry(190,190,26,48),M(0x6a4a2a,{roughness:.5}));const c1=cap();c1.position.y=195;const c2=cap();c2.position.y=-195;const sand=new THREE.Mesh(new THREE.ConeGeometry(110,90,40),M(0xd8b070,{roughness:.9}));sand.position.y=-135;
  const g=grp(glass,c1,c2,sand);g.userData.sand=sand;add('ampulheta',g)}
 // globo
 {const t=new THREE.TextureLoader().load('globo.jpg');t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Mesh(new THREE.SphereGeometry(200,64,48),new THREE.MeshStandardMaterial({map:t,roughness:.6}));const ring=new THREE.Mesh(new THREE.TorusGeometry(230,8,12,64,Math.PI*1.2),M(0x3a3a3f,{metalness:.8}));ring.rotation.z=Math.PI*.9;add('globo',grp(s,ring))}
 // lente de câmera
 {const parts=[[150,150,60,0x141416],[130,140,40,0x2a2a2e],[105,105,20,0x0a0a0c]];const g=new THREE.Group();let z=0;parts.forEach(([a,b,h,c],i)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,64),M(c,{metalness:.6,roughness:.3}));m.rotation.x=Math.PI/2;m.position.z=z;z+=h/2;m.castShadow=true;g.add(m)});
  const glass=new THREE.Mesh(new THREE.SphereGeometry(100,48,24,0,Math.PI*2,0,Math.PI*.35),new THREE.MeshPhysicalMaterial({color:0x1a2a55,metalness:.2,roughness:.05,clearcoat:1}));glass.rotation.x=Math.PI/2;glass.position.z=z-60;g.add(glass);add('lente',g)}
 // esfera de pontos
 {const g=new THREE.Group();const geo=new THREE.SphereGeometry(9,12,8);const mat=M(0x111113);const N=420;for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.39996;const d=new THREE.Mesh(geo,mat);d.position.set(Math.cos(a)*r*220,y*220,Math.sin(a)*r*220);d.castShadow=true;g.add(d)}const core=new THREE.Mesh(new THREE.SphereGeometry(110,48,32),M(0x0a0a0b,{roughness:.2}));core.castShadow=true;g.add(core);add('pontos',g)}
 // banco
 {const g=new THREE.Group();const m=M(0xe9e9ee,{roughness:.5});const base=new THREE.Mesh(new THREE.BoxGeometry(420,30,200),m);base.position.y=-150;g.add(base);const b2=new THREE.Mesh(new THREE.BoxGeometry(380,24,180),m);b2.position.y=-125;g.add(b2);for(let i=0;i<5;i++){const c=new THREE.Mesh(new THREE.CylinderGeometry(18,20,200,20),m);c.position.set(-150+i*75,-15,40);g.add(c)}
  const top=new THREE.Mesh(new THREE.BoxGeometry(400,30,190),m);top.position.y=95;g.add(top);const roof=new THREE.Mesh(new THREE.CylinderGeometry(0.01,240,90,4,1),m);roof.rotation.y=Math.PI/4;roof.scale.z=.45;roof.position.y=150;g.add(roof);g.children.forEach(x=>{x.castShadow=true});add('banco',g)}
 // cérebro (icosfera com sulcos)
 {const geo=new THREE.IcosahedronGeometry(180,40);const p=geo.attributes.position;const v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=v.clone().normalize();const f=Math.sin(n.x*14+Math.sin(n.y*9)*2)*Math.sin(n.y*13+Math.sin(n.z*8)*2)*Math.sin(n.z*12+Math.sin(n.x*10)*2);const k=1+.06*f-(Math.abs(n.x)<.06?.12:0);v.copy(n).multiplyScalar(180*k);v.x*=1.15;v.y*=.82;p.setXYZ(i,v.x,v.y,v.z)}geo.computeVertexNormals();
  add('cerebro',grp(new THREE.Mesh(geo,M(0xe8b8b0,{roughness:.55}))))}
 // cubo / dado
 {const m=new THREE.Mesh(new THREE.BoxGeometry(220,220,220,4,4,4),M(0x111113,{roughness:.25}));add('cubo',grp(m))}
 // lupa
 {const ring=new THREE.Mesh(new THREE.TorusGeometry(120,20,20,64),M(0x1a1a1d,{metalness:.6,roughness:.3}));const gl=new THREE.Mesh(new THREE.CircleGeometry(120,48),new THREE.MeshPhysicalMaterial({color:0xcfe3ff,transparent:true,opacity:.3,roughness:.05}));const h=new THREE.Mesh(new THREE.CylinderGeometry(20,24,200,20),M(0x1a1a1d));h.position.set(150,-150,0);h.rotation.z=Math.PI/4;add('lupa',grp(ring,gl,h))}
 // chave
 {const bow=new THREE.Mesh(new THREE.TorusGeometry(60,22,16,40),M(0xc9a24a,{metalness:.9,roughness:.25}));const sh=new THREE.Mesh(new THREE.BoxGeometry(260,26,20),M(0xc9a24a,{metalness:.9,roughness:.25}));sh.position.x=190;const t1=new THREE.Mesh(new THREE.BoxGeometry(22,60,20),M(0xc9a24a,{metalness:.9}));t1.position.set(280,-35,0);const t2=t1.clone();t2.position.x=240;add('chave',grp(bow,sh,t1,t2))}
 // peão
 {const pts=[[0,-150],[110,-150],[110,-125],[70,-105],[45,-40],[40,40],[62,55],[62,70],[0,70]].map(([x,y])=>new THREE.Vector2(x,y));const b=new THREE.Mesh(new THREE.LatheGeometry(pts,48),M(0xf0f0f3,{roughness:.4}));const h=new THREE.Mesh(new THREE.SphereGeometry(70,40,28),M(0xf0f0f3,{roughness:.4}));h.position.y=130;const g=grp(b,h);g.userData.mats=[b.material,h.material];add('peao',g)}
}
/* p: {x,y,z,s,rx,ry,rz,layer('mid'|'front'|'back'),color} — x,y em pixels da tela */
let USED=[];
const CLONES={};
function prop(name,p={}){let g=D3.props[name];if(!g)return null;if(p.id!=null){const key=name+'#'+p.id;if(!CLONES[key]){const c=g.clone(true);c.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material))o.material=o.material.clone()});c.visible=false;D3.sc.add(c);CLONES[key]=c;D3.props[key]=c}g=CLONES[key]}
 if(p.color){g.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material)&&o.material.color&&!o.material.map){if(!o.userData.own){o.material=o.material.clone();o.userData.own=1}o.material.color.set(p.color)}})}p=Object.assign({x:W/2,y:H/2,z:0,s:1,rx:0,ry:0,rz:0,layer:'mid'},p);g.visible=true;g.position.set(p.x,-p.y,p.z);g.rotation.set(p.rx,p.ry,p.rz);g.scale.setScalar(Math.max(.001,p.s));g.userData.layer=p.layer;USED.push(g);return g}
function clock(t,g){if(!g)return;const [h,m,s]=g.userData.hands;h.rotation.z=-t*.08;m.rotation.z=-t*.9;s.rotation.z=-Math.floor(t*2)/2*Math.PI/30*6}
function render3D(layers){const out=[];const all=Object.values(D3.props);
 for(const L of layers){all.forEach(g=>{g.visible=USED.includes(g)&&g.userData.layer===L});if(!USED.some(g=>g.userData.layer===L))continue;D3.wall.visible=(L==='mid');D3.r.render(D3.sc,D3.cam);out.push([L,D3.r.domElement])}
 return out}
/* =================== 2D: fundo, formas desfocadas, grão =================== */
function bg(theme='light'){const g=ctx.createRadialGradient(W/2,H*.42,200,W/2,H/2,1300);if(theme==='dark'){ctx.fillStyle=C.bgD;ctx.fillRect(0,0,W,H);g.addColorStop(0,'rgba(50,50,56,.55)');g.addColorStop(1,'rgba(0,0,0,.6)')}else{ctx.fillStyle=C.bg;ctx.fillRect(0,0,W,H);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(150,150,160,.28)')}ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
/* formas grandes e desfocadas nas bordas (o "asterisco"/bolhas das referências) */
function blobs(t,{theme='light',seed=1,n=3,k=1,blur=34,shape='arm'}={}){const R=rng(seed);ctx.save();ctx.filter=`blur(${blur}px)`;ctx.fillStyle=theme==='dark'?'rgba(230,230,235,.16)':'rgba(17,17,19,.92)';
 for(let i=0;i<n;i++){const cx=R()<.5?-80+R()*260:W-180+R()*260,cy=R()*H,rot=R()*6+t*.05*(R()-.5)*2,sz=(260+R()*260)*k,dx=Math.sin(t*.4+i)*30,dy=Math.cos(t*.3+i)*40;
  ctx.save();ctx.translate(cx+dx,cy+dy);ctx.rotate(rot);if(shape==='arm'){for(let a=0;a<3;a++){ctx.rotate(Math.PI*2/3);ctx.beginPath();ctx.ellipse(sz*.55,0,sz*.55,sz*.16,0,0,7);ctx.fill()}}else{ctx.beginPath();ctx.arc(0,0,sz*.5,0,7);ctx.fill()}ctx.restore()}
 ctx.restore()}
function dots(t,{n=22,seed=3,theme='light'}={}){const R=rng(seed);ctx.save();for(let i=0;i<n;i++){const x=R()*W,y=R()*H,r=10+R()*34,b=R()<.5?0:6+R()*10;ctx.filter=b?`blur(${b}px)`:'none';ctx.fillStyle=theme==='dark'?'rgba(255,255,255,.12)':'rgba(120,120,130,.28)';ctx.beginPath();ctx.arc(x+Math.sin(t*.6+i)*12,y+Math.cos(t*.5+i)*14,r,0,7);ctx.fill()}ctx.restore()}
function grid(alpha=.08,step=90,theme='light'){ctx.save();ctx.strokeStyle=theme==='dark'?`rgba(255,255,255,${alpha})`:`rgba(0,0,0,${alpha})`;ctx.lineWidth=1.5;for(let x=W/2%step;x<W;x+=step){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}for(let y=H/2%step;y<H;y+=step){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}ctx.restore()}
function grain(t,a=.045){ctx.save();ctx.globalAlpha=a;ctx.globalCompositeOperation='overlay';const o=Math.floor(t*24)%8;ctx.translate(-(o*37)%512,-(o*53)%512);ctx.fillStyle=ctx.createPattern(NOISE,'repeat');ctx.fillRect(0,0,W+512,H+512);ctx.restore()}
/* =================== vídeo / pessoa recortada =================== */
const CACHE=new Map();
function load(dir,i){const k=dir+i;if(CACHE.has(k))return CACHE.get(k);const im=new Image();const p=new Promise(r=>{im.onload=()=>r(im);im.onerror=()=>r(null)});im.src=`${dir}/${String(i).padStart(5,'0')}.${dir.includes('cut')?'png':'jpg'}`;const e={im,p};CACHE.set(k,e);if(CACHE.size>300)CACHE.delete(CACHE.keys().next().value);return e}
const fidx=t=>Math.max(1,Math.min(window.NFRAMES||1e9,Math.round(t*(window.FPS_SRC||30))+1));
function rrect(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
/* pessoa: o={mode:'cut'|'card'|'full', x,y,w,h (card/full) | cx,bottom,hgt (cut), src:[sx,sy,sw,sh], gray, r, shadow, blur, zoom, fcx,fcy} */
function person(t,o){const cut=o.mode==='cut';const e=load(cut?'cut':'frames',fidx(o.t??t));const im=e.im;if(!im.complete||!im.naturalWidth)return;
 let [sx,sy,sw,sh]=o.src||[0,0,im.naturalWidth,im.naturalHeight];ctx.save();const filt=`${o.gray?'grayscale(1) contrast(1.12)':'saturate(1.05) contrast(1.05)'} ${o.blur?`blur(${o.blur}px)`:''}`;
 if(cut){const hgt=o.hgt||1300;const sc=hgt/sh;const w=sw*sc;const x=(o.cx??W/2)-w/2,y=(o.bottom??H)-hgt;ctx.filter=`drop-shadow(0 30px 40px rgba(0,0,0,.28)) ${filt}`;ctx.drawImage(im,sx,sy,sw,sh,x,y,w,hgt);ctx.restore();return}
 const {x=0,y=0,w=W,h=H,r=0}=o;if(o.shadow){ctx.save();ctx.shadowColor='rgba(0,0,0,.3)';ctx.shadowBlur=60;ctx.shadowOffsetY=26;rrect(x,y,w,h,r);ctx.fillStyle='#000';ctx.fill();ctx.restore()}
 rrect(x,y,w,h,r);ctx.clip();const ar=w/h;let cx=o.fcx??.5,cy=o.fcy??.5;if(sw/sh>ar){const nw=sh*ar;sx+=(sw-nw)*cx;sw=nw}else{const nh=sw/ar;sy+=(sh-nh)*cy;sh=nh}
 const z=o.zoom||1,zw=sw/z,zh=sh/z;sx=cl(sx+(sw-zw)*cx,0,im.naturalWidth-zw);sy=cl(sy+(sh-zh)*cy,0,im.naturalHeight-zh);ctx.filter=filt;ctx.drawImage(im,sx,sy,zw,zh,x-1,y-1,w+2,h+2);ctx.restore()}
async function ensure(t){const ps=[load('frames',fidx(t)).p];if(window.HAS_CUT)ps.push(load('cut',fidx(t)).p);await Promise.all(ps)}
/* =================== tipografia =================== */
function measure(txt,k,s){ctx.font=font(k,s);return ctx.measureText(txt).width}
/* palavra com entrada: mode 'blur' (desfoque) | 'up' (sobe com motion blur) | 'scale' | 'type' (máquina de escrever) */
function word(txt,x,y,o={}){o=Object.assign({k:'sans',s:96,c:C.ink,align:'left',t:1,mode:'up',track:-.02},o);const k=cl(o.t);if(k<=0)return measure(txt,o.k,o.s);
 ctx.save();ctx.font=font(o.k,o.s);ctx.letterSpacing=`${o.track*o.s}px`;const w=ctx.measureText(txt).width;let x0=o.align==='center'?x-w/2:o.align==='right'?x-w:x;let yy=y;let a=1,b=0,sc=1;
 if(o.mode==='up'){const e=eOut5(k);yy=y+(1-e)*o.s*.9;a=eOut(k*1.6);b=(1-e)*16}else if(o.mode==='blur'){a=eOut(k);b=(1-eOut(k))*22}else if(o.mode==='scale'){sc=lerp(1.6,1,eOut5(k));a=eOut(k*1.5);b=(1-eOut5(k))*18}
 ctx.globalAlpha=a*(o.alpha??1);if(b>.4)ctx.filter=`blur(${b}px)`;if(sc!==1){ctx.translate(x0+w/2,yy-o.s*.35);ctx.scale(sc,sc);ctx.translate(-(x0+w/2),-(yy-o.s*.35))}
 if(o.shadow){ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=30;ctx.shadowOffsetY=12}
 if(o.mode==='type'){const n=Math.floor(txt.length*k);ctx.fillStyle=o.c;ctx.fillText(txt.slice(0,n),x0,yy)}else{ctx.fillStyle=o.c;ctx.fillText(txt,x0,yy)}
 ctx.restore();return w}
/* linha de palavras sincronizada: ws=[[texto,t0,{k,s,c}]] ; layout centralizado por padrão, mistura fontes */
function line(t,ws,x,y,o={}){o=Object.assign({k:'sans',s:92,c:C.ink,align:'center',gap:.24,dur:.32,mode:'up'},o);const items=ws.map(([w,t0,st={}])=>{const k=st.k||o.k,s=st.s||o.s;return{w,t0,k,s,c:st.c||o.c,mark:st.mark,strike:st.strike,wd:measure(w,k,s)}});
 const sp=o.s*o.gap;const tot=items.reduce((a,b)=>a+b.wd,0)+sp*(items.length-1);let cx=o.align==='center'?x-tot/2:o.align==='right'?x-tot:x;const boxes=[];
 items.forEach(it=>{const k=pg(t,it.t0,o.dur);if(it.mark&&k>0){const mk=eOut(pg(t,it.t0+.15,.3));ctx.save();ctx.fillStyle=it.mark;ctx.fillRect(cx-8,y-it.s*.78,(it.wd+16)*mk,it.s*.95);ctx.restore()}
  word(it.w,cx,y,{k:it.k,s:it.s,c:it.c,t:k,mode:o.mode,shadow:o.shadow});if(it.strike){const sk=eOut(pg(t,it.strike,.25));if(sk>0){ctx.save();ctx.strokeStyle=it.strikeC||C.ink;ctx.lineWidth=it.s*.08;ctx.beginPath();ctx.moveTo(cx-6,y-it.s*.32);ctx.lineTo(cx-6+(it.wd+12)*sk,y-it.s*.32);ctx.stroke();ctx.restore()}}
  boxes.push({x:cx,y:y-it.s*.8,w:it.wd,h:it.s,t0:it.t0});cx+=it.wd+sp});return {w:tot,boxes}}
const fitS=(txt,k,max,maxW=940)=>{let s=max;while(measure(txt,k,s)>maxW&&s>30)s-=4;return s};
/* =================== UI (cursor, seleção, chips, diálogo, busca, barra, player) =================== */
function cursor(x,y,{click=0,s=1}={}){ctx.save();ctx.translate(x,y);ctx.scale(s*(1-.15*click),s*(1-.15*click));ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=14;ctx.shadowOffsetY=6;ctx.fillStyle='#111';ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,62);ctx.lineTo(16,48);ctx.lineTo(28,74);ctx.lineTo(40,68);ctx.lineTo(28,43);ctx.lineTo(48,43);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore();
 if(click>0){ctx.save();ctx.strokeStyle=`rgba(17,17,19,${1-click})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,20+click*40,0,7);ctx.stroke();ctx.restore()}}
/* caixa de seleção tracejada com alças (como quando se clica num texto no editor) */
function selection(x,y,w,h,k=1,c=C.ink){if(k<=0)return;ctx.save();ctx.globalAlpha=cl(k*2);ctx.strokeStyle=c;ctx.lineWidth=2.5;ctx.setLineDash([8,7]);ctx.strokeRect(x-14,y-10,w+28,h+20);ctx.setLineDash([]);ctx.fillStyle='#fff';[[x-14,y-10],[x+w+14,y-10],[x-14,y+h+10],[x+w+14,y+h+10]].forEach(([a,b])=>{ctx.fillRect(a-9,b-9,18,18);ctx.strokeRect(a-9,b-9,18,18)});ctx.restore()}
function chip(x,y,txt,{n=null,k=1,theme='light',s=54,w=null}={}){if(k<=0)return;const e=eOut5(k);ctx.save();ctx.globalAlpha=cl(k*2);ctx.translate(0,(1-e)*40);ctx.font=font('semi',s);const tw=ctx.measureText(txt).width;const bw=w||tw+(n?130:80),bh=s*1.7;
 ctx.shadowColor='rgba(0,0,0,.18)';ctx.shadowBlur=30;ctx.shadowOffsetY=12;rrect(x-bw/2,y-bh/2,bw,bh,bh/2);ctx.fillStyle=theme==='dark'?'#1d1d21':'#fbfbfd';ctx.fill();ctx.shadowColor='transparent';
 let tx=x-bw/2+40;if(n!=null){ctx.fillStyle=theme==='dark'?'#fbfbfd':'#111';ctx.beginPath();ctx.arc(tx+22,y,26,0,7);ctx.fill();ctx.fillStyle=theme==='dark'?'#111':'#fff';ctx.font=font('black',30);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(n),tx+22,y+1);tx+=70}
 ctx.textAlign='left';ctx.textBaseline='middle';ctx.font=font('semi',s);ctx.fillStyle=theme==='dark'?'#fbfbfd':'#111';ctx.fillText(txt,tx,y+2);ctx.restore()}
function dialog(x,y,title,body,{k=1,ok='Confirmar',no='Cancelar',press=0,theme='dark'}={}){if(k<=0)return;const e=back(k);ctx.save();ctx.translate(x,y);ctx.scale(e,e);ctx.globalAlpha=cl(k*2);const w=760,h=360;ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=60;ctx.shadowOffsetY=24;rrect(-w/2,-h/2,w,h,36);ctx.fillStyle=theme==='dark'?'#1c1c20':'#fbfbfd';ctx.fill();ctx.shadowColor='transparent';
 ctx.fillStyle=theme==='dark'?'#fff':'#111';ctx.font=font('sans',54);ctx.textAlign='left';ctx.fillText(title,-w/2+50,-h/2+95);ctx.font=font('med',34);ctx.fillStyle=theme==='dark'?'#a9a9b2':'#555';wrap(body,-w/2+50,-h/2+150,w-100,44);
 const by=h/2-80;[[no,-w/2+50,'#3a3a40'],[ok,30,C.red]].forEach(([t,bx,c],i)=>{rrect(bx,by,w/2-80,70,35);ctx.fillStyle=i===1&&press>0?'#ff6b66':c;ctx.fill();ctx.fillStyle='#fff';ctx.font=font('semi',34);ctx.textAlign='center';ctx.fillText(t,bx+(w/2-80)/2,by+46)});ctx.restore()}
function wrap(txt,x,y,maxW,lh){const ws=txt.split(' ');let l='';for(const w of ws){const tt=l?l+' '+w:w;if(ctx.measureText(tt).width>maxW){ctx.fillText(l,x,y);y+=lh;l=w}else l=tt}ctx.fillText(l,x,y)}
function search(x,y,txt,k=1,{w=760}={}){if(k<=0)return;ctx.save();ctx.globalAlpha=cl(k*2);ctx.shadowColor='rgba(0,0,0,.16)';ctx.shadowBlur=30;ctx.shadowOffsetY=10;rrect(x-w/2,y-55,w,110,55);ctx.fillStyle='#fbfbfd';ctx.fill();ctx.shadowColor='transparent';ctx.strokeStyle='#111';ctx.lineWidth=6;ctx.beginPath();ctx.arc(x-w/2+70,y-6,22,0,7);ctx.moveTo(x-w/2+86,y+10);ctx.lineTo(x-w/2+102,y+26);ctx.stroke();
 ctx.fillStyle='#111';ctx.font=font('med',44);ctx.textBaseline='middle';const n=Math.floor(txt.length*cl(k*1.3));ctx.fillText(txt.slice(0,n)+((Math.floor(k*20)%2&&k<1)?'|':''),x-w/2+130,y+2);ctx.restore()}
function bar(x,y,w,k,{c=C.ink,bgc='rgba(0,0,0,.08)',h=18}={}){ctx.save();rrect(x,y,w,h,h/2);ctx.fillStyle=bgc;ctx.fill();rrect(x,y,Math.max(h,w*cl(k)),h,h/2);ctx.fillStyle=c;ctx.fill();ctx.restore()}
function toggle(x,y,on,{s=1}={}){ctx.save();ctx.translate(x,y);ctx.scale(s,s);rrect(-70,-38,140,76,38);ctx.fillStyle=on>.5?C.green:'#c9c9cf';ctx.fill();ctx.fillStyle='#fff';ctx.shadowColor='rgba(0,0,0,.25)';ctx.shadowBlur=10;ctx.beginPath();ctx.arc(lerp(-32,32,eOut(on)),0,30,0,7);ctx.fill();ctx.restore()}
function underline(x1,x2,y,k,{c=C.ink,w=7}={}){if(k<=0)return;ctx.save();ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();const n=30;for(let i=0;i<=n*eOut(k);i++){const u=i/n;ctx.lineTo(lerp(x1,x2,u),y+Math.sin(u*9)*4)}ctx.stroke();ctx.restore()}
function circleMark(cx,cy,rx,ry,k,{c=C.ink,w=5}={}){if(k<=0)return;ctx.save();ctx.strokeStyle=c;ctx.lineWidth=w;ctx.setLineDash([10,10]);ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,-Math.PI/2,-Math.PI/2+Math.PI*2*eOut(k));ctx.stroke();ctx.restore()}
function counter(v,x,y,{k='black',s=220,c=C.ink,suffix='',prefix='',dec=0}={}){const txt=prefix+v.toFixed(dec).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,'.')+suffix;word(txt,x,y,{k,s,c,align:'center',t:1,mode:'blur'})}
/* =================== câmera =================== */
/* cam={z,x,y,r,blur} aplicado a toda a composição da cena */
function camApply(cam){if(!cam)return;const z=cam.z||1;ctx.translate(W/2+(cam.x||0),H/2+(cam.y||0));ctx.rotate(cam.r||0);ctx.scale(z,z);ctx.translate(-W/2,-H/2)}
/* transição: "zoom blur" (entra), "whip" (chicote lateral) — devolve {z,x,blur,alpha} por k */
const whipIn=k=>({z:lerp(1.35,1,eOut5(k)),blur:(1-eOut5(k))*30,x:0});
/* =================== núcleo =================== */
let layerCanvas;
async function render(t){const S=window.SHOTS;let i=S.findIndex(s=>t>=s.t0&&t<s.t1);if(i<0)i=S.length-1;const s=S[i];const L=t-s.t0;
 await ensure(t);USED=[];Object.values(D3.props).forEach(g=>g.visible=false);
 const theme=s.theme||'light';const cam=s.cam?s.cam(L,t):{};const tin=s.tin??.34;const kin=pg(L,0,tin);const trans=s.in==='none'?{}:whipIn(kin);
 // 3D primeiro (as cenas chamam MG.prop dentro de props())
 if(s.props)s.props(L,t);const layers=render3D(['back','mid','front']);
 const lc=layerCanvas.getContext('2d');lc.setTransform(1,0,0,1,0,0);lc.clearRect(0,0,W,H);const save=ctx;ctx=lc;
 bg(theme);if(s.deco!==false){blobs(t,Object.assign({theme},s.blobs||{}));}
 if(s.under)s.under(L,t);
 for(const [Ln,cv] of layers){ctx.save();if(Ln==='back')ctx.filter='blur(12px)';if(Ln==='front')ctx.filter='blur(20px)';if(Ln!=='front')ctx.drawImage(cv,0,0);ctx.restore()}
 if(s.draw)s.draw(L,t);
 for(const [Ln,cv] of layers){if(Ln==='front'){ctx.save();ctx.filter='blur(20px)';ctx.drawImage(cv,0,0);ctx.restore()}}
 if(s.over)s.over(L,t);
 ctx=save;ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=theme==='dark'?C.bgD:C.bg;ctx.fillRect(0,0,W,H);ctx.save();const cm=Object.assign({},cam);cm.z=(cm.z||1)*(trans.z||1);camApply(cm);const bl=(cam.blur||0)+(trans.blur||0);if(bl>.5)ctx.filter=`blur(${bl}px)`;ctx.drawImage(layerCanvas,0,0);ctx.restore();
 grain(t,theme==='dark'?.06:.04);const f=t>window.TOTAL-.35?cl((t-(window.TOTAL-.35))/.35):(t<.1?1-t/.1:0);if(f>0){ctx.fillStyle=`rgba(0,0,0,${f})`;ctx.fillRect(0,0,W,H)}}
window.MG={W,H,C,cl,lerp,ease,eOut,eOut5,eIn,pg,back,rng,prop,clock,bg,blobs,dots,grid,person,word,line,measure,fitS,cursor,selection,chip,dialog,search,bar,toggle,underline,circleMark,counter,rrect,
 get ctx(){return ctx},
 boot(){window.render=render;canvas=document.getElementById('c');ctx=canvas.getContext('2d');layerCanvas=mk(W,H,()=>{});NOISE=mk(512,512,(g,w,h)=>{const d=g.createImageData(w,h);const R=rng(7);for(let i=0;i<d.data.length;i+=4){const v=R()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0)});
  const fs=['IDBold','IDBlack','IDSemi','IDMed','ISerif','ISerifI','PlayBI'].map(f=>document.fonts.load(`60px ${f}`));Promise.all(fs).then(()=>{init3D();return new Promise(r=>setTimeout(r,300))}).then(async()=>{await render(0);window.READY=true})}};
