/* EXEMPLO real: "reserva de emergência" (36 s). Copie e reescreva para cada vídeo — tempos da transcrição, src() do enquadramento da pessoa. */
const {W,H,C,cl,lerp,ease,eOut,eOut5,pg,back,prop,clock,person,word,line,measure,fitS,cursor,selection,chip,dialog,search,bar,toggle,underline,circleMark,counter,dots,grid}=MG;
window.TOTAL=36.2;
const S=[];const add=(t0,t1,o)=>S.push(Object.assign({t0,t1},o));
/* pessoa recortada (fonte 1152x644 já ampliada; no trecho com gráfico ela fica à direita) */
const chart=t=>(t>=17.43&&t<22.03)||t>=30.7;
const SRC=t=>chart(t)?[700,0,452,470]:[180,0,800,470];
const cutP=(t,o={})=>person(t,Object.assign({mode:'cut',src:SRC(t),hgt:1150,bottom:H+30,cx:W/2},o));
const cardP=(t,L,o={})=>person(t,Object.assign({mode:'card',src:SRC(t),x:110,y:300,w:860,h:1000,r:48,shadow:true,zoom:lerp(1.15,1.05,ease(L/2)),fcy:.3},o));
const big=(t,txt,t0,y,o={})=>{const k=o.k||'serifI';const s=fitS(txt,k,o.s||230);return word(txt,W/2,y,Object.assign({k,s,c:o.c||C.ink,align:'center',t:pg(t,t0,.34),mode:o.mode||'up'},o))};
/* 1 – se você não tem RESERVA: seleção + cursor */
add(0,1.56,{blobs:{seed:2},under:(L,t)=>{line(t,[['Se',0],['você',.18],['não',.44],['tem',.66]],W/2,430,{s:84});const w=big(t,'reserva',.88,660,{s:250});
  const sel=eOut(pg(t,1.05,.2));MG.selection(W/2-w/2,480,w,200,sel);const cx=lerp(W/2+420,W/2+w/2+6,eOut5(pg(t,.9,.35))),cy=lerp(900,690,eOut5(pg(t,.9,.35)));cursor(cx,cy,{click:pg(t,1.05,.3)})},
 draw:(L,t)=>cutP(t,{hgt:1050}),cam:L=>({z:lerp(1.04,1,ease(L/1.5))})});
/* 2 – não pode VIAJAR (escuro, globo) */
add(1.56,2.62,{theme:'dark',blobs:{seed:5,theme:'dark'},props:(L,t)=>prop('globo',{x:W/2,y:760,s:1.5,ry:t*1.2,rx:.35}),
 draw:(L,t)=>{line(t,[['não',1.58],['pode',1.72]],W/2,1180,{s:90,c:C.white});const w=big(t,'viajar',1.92,1420,{s:260,c:C.white});underline(W/2-w/2,W/2+w/2,1340,pg(t,2.15,.25),{c:C.red,w:16})}});
/* 3 – fala assim, ó (cartão com a pessoa) */
add(2.62,3.5,{blobs:{seed:8},draw:(L,t)=>{cardP(t,L);line(t,[['Fala',2.68],['assim,',2.8,{k:'serifI',s:120}],['ó',2.98]],W/2,1470,{s:96})}});
/* 4 – quem não tem reserva de emergência (peões) */
add(3.5,5.7,{blobs:{seed:11},props:(L,t)=>{for(let i=0;i<5;i++){const k=back(pg(t,3.6+i*.12,.4));prop('peao',{id:i,x:190+i*175,y:900-(i%2)*40,s:.9*k+.001,ry:t*.4+i,color:(i===2&&t>4.9)?C.red:'#efeff2'})}},
 draw:(L,t)=>{line(t,[['quem',3.54],['não',3.76],['tem',4.1]],W/2,1260,{s:84});big(t,'reserva',4.22,1470,{s:220});line(t,[['de',4.74],['emergência',4.9,{k:'sans',s:96}]],W/2,1600,{s:88})}});
/* 5 – é quase MENDIGO (um peão só, escuro) */
add(5.7,6.86,{theme:'dark',blobs:{seed:13,theme:'dark'},props:(L,t)=>prop('peao',{id:9,x:W/2,y:780,s:1.5*back(pg(t,5.75,.45))+.001,ry:t*.6,color:'#8a8a92'}),
 draw:(L,t)=>{line(t,[['é',5.42],['quase',5.82]],W/2,1180,{s:90,c:C.white});const w=big(t,'mendigo',6.18,1400,{s:240,c:C.white});circleMark(W/2,1330,w/2+70,150,pg(t,6.35,.45),{c:C.white,w:6})}});
/* 6 – LEMBRA DISSO: texto atrás da pessoa */
add(6.86,7.46,{blobs:{seed:17},under:(L,t)=>{word('lembra',W/2,760,{k:'black',s:fitS('lembra','black',330),c:C.ink,align:'center',t:pg(t,6.88,.3),mode:'scale'});word('disso.',W/2,1010,{k:'serifI',s:300,c:C.ink,align:'center',t:pg(t,7.12,.3),mode:'scale'})},draw:(L,t)=>cutP(t,{hgt:1250})});
/* 7 – na categoria de quase mendigo */
add(7.46,9.5,{blobs:{seed:19},draw:(L,t)=>{cardP(t,L,{y:260,h:860,blur:t>8.5?10:0});line(t,[['Se',7.48],['você',7.58],['tá',7.78],['na',7.88]],W/2,1300,{s:80});const r=line(t,[['categoria',8,{k:'serifI',s:170}]],W/2,1480,{});
  const b=r.boxes[0];selection(b.x,b.y+10,b.w,b.h-20,pg(t,8.2,.2));line(t,[['de',8.4],['quase',8.6],['mendigo',8.92,{mark:C.marker}]],W/2,1640,{s:88})}});
/* 8 – não tem direito a: viagem / diversão / base / nada (chips riscados) */
add(9.5,13.5,{blobs:{seed:23},draw:(L,t)=>{line(t,[['você',9.52],['não',9.68],['tem',9.82],['direito',9.94,{k:'serifI',s:130}],['a',10.14]],W/2,520,{s:84});
  [['viagem',10.32,10.7],['diversão',11.42,11.75],['base',12.64,12.85],['nada',13.18,99]].forEach(([w,t0,ts],i)=>{const y=760+i*230;chip(W/2,y,w,{n:i+1,k:pg(t,t0,.35),s:64,w:620});const sk=eOut(pg(t,ts,.25));if(sk>0){const c=MG.ctx;c.save();c.strokeStyle=C.red;c.lineWidth=10;c.lineCap='round';c.beginPath();c.moveTo(W/2-250,y);c.lineTo(W/2-250+500*sk,y);c.stroke();c.restore()}});
  if(t>13.18){const k=pg(t,13.3,.2);cursor(lerp(W/2+420,W/2+240,eOut5(k)),lerp(1600,1470,eOut5(k)),{click:pg(t,13.42,.3)})}}});
/* 9 – por quê? */
add(13.5,14.1,{theme:'dark',blobs:{seed:29,theme:'dark'},draw:(L,t)=>{big(t,'Por quê?',13.5,1040,{s:240,c:C.white,mode:'scale'})}});
/* 10 – seis meses do seu custo de vida (relógio + barra) */
add(14.1,16.1,{blobs:{seed:31},props:(L,t)=>{const g=prop('relogio',{x:W/2,y:720,s:1.35*back(pg(t,14.15,.45))+.001,rx:-.15,ry:Math.sin(t)*.25});clock(t*6,g)},
 draw:(L,t)=>{line(t,[['Você',14.12],['não',14.28],['tem',14.4],['pelo',14.44],['menos',14.6]],W/2,1130,{s:74});big(t,'seis meses',14.76,1340,{s:200});bar(W/2-330,1420,660,pg(t,15,.8),{h:22});line(t,[['do',15.18],['seu',15.28],['custo',15.4,{k:'serifI',s:96}],['de',15.72],['vida.',15.78,{k:'serifI',s:96}]],W/2,1560,{s:76})}});
/* 11 – parado numa conta (banco + moeda) */
add(16.1,17.4,{blobs:{seed:37},props:(L,t)=>{prop('banco',{x:W/2,y:820,s:1.6,ry:Math.sin(t*.8)*.35,rx:.12});prop('moeda',{x:W/2+300,y:lerp(420,560,eOut(pg(t,16.2,.5))),s:.9,ry:t*3})},
 draw:(L,t)=>{line(t,[['Se',16.1],['é',16.12],['paradinho',16.26,{k:'serifI',s:110}]],W/2,1270,{s:84});big(t,'numa conta',16.58,1470,{k:'black',s:170})}});
/* 12 – estourou qualquer problema: diálogo */
add(17.4,19.6,{theme:'dark',blobs:{seed:41,theme:'dark'},props:(L,t)=>{for(let i=0;i<5;i++){const a=i/5*6.28+.4;const k=eOut(pg(t,17.82,.6));prop('pilula',{id:i,x:W/2+Math.cos(a)*(250+k*230),y:700+Math.sin(a)*(250+k*230),s:.85*back(pg(t,17.82+i*.04,.35))+.001,rz:a+t*1.5,rx:t,layer:i%2?'front':'mid'})}},
 draw:(L,t)=>{line(t,[['cara,',17.46],['estourou',17.82,{k:'serifI',s:130}]],W/2,520,{s:84,c:C.white});dialog(W/2,1240,'Qualquer problema','O que que você vai fazer?',{k:pg(t,18.3,.4),ok:'Fazer o quê?',no:'Cancelar'});
  const k=pg(t,18.9,.3);if(t>18.8)cursor(lerp(W/2+380,W/2+190,eOut5(k)),lerp(1600,1370,eOut5(k)),{click:pg(t,19.2,.3)})}});
/* 13 – você vai se FERRAR (zoom no rosto) */
add(19.6,20.62,{theme:'dark',deco:false,draw:(L,t)=>{cardP(t,L,{x:0,y:0,w:W,h:H,r:0,shadow:false,zoom:lerp(1.5,1.9,L),gray:true,fcy:.25});const c=MG.ctx;c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,0,W,H);
  line(t,[['Você',19.68],['vai',19.84],['se',19.96]],W/2,1300,{s:90,c:C.white});big(t,'ferrar.',20.14,1540,{s:280,c:C.white,mode:'scale'})}});
/* 14 – não gasta dinheiro (moedas caindo, riscado) */
add(20.62,22.15,{blobs:{seed:43},props:(L,t)=>{for(let i=0;i<6;i++){const R=MG.rng(i+5);prop('moeda',{id:i,x:160+R()*760,y:lerp(-200,380+R()*420,eOut(pg(t,20.7+i*.08,.6))),s:.8+R()*.4,rx:.3,ry:t*3+i,layer:i===4?'front':'mid'})}},
 draw:(L,t)=>{line(t,[['Então,',20.66],['não',20.96],['gasta',21.16]],W/2,1180,{s:92});const w=big(t,'dinheiro',21.44,1420,{k:'black',s:210});const sk=eOut(pg(t,21.7,.25));if(sk>0){const c=MG.ctx;c.save();c.strokeStyle=C.red;c.lineWidth=18;c.lineCap='round';c.beginPath();c.moveTo(W/2-w/2-20,1345);c.lineTo(W/2-w/2-20+(w+40)*sk,1345);c.stroke();c.restore()}}});
/* 15 – não inventa com isso, tá? (texto atrás da pessoa) */
add(22.15,23.1,{blobs:{seed:47},under:(L,t)=>{word('não',W/2,600,{k:'sans',s:120,c:C.ink,align:'center',t:pg(t,22.18,.3)});word('inventa',W/2,880,{k:'black',s:fitS('inventa','black',300),c:C.ink,align:'center',t:pg(t,22.38,.3),mode:'scale'})},
 draw:(L,t)=>{cutP(t,{hgt:1200});line(t,[['com',22.72],['isso,',22.84],['tá?',22.96,{k:'serifI',s:110}]],W/2,1760,{s:88})}});
/* 16 – peruzinho de natal, presentinho */
add(23.1,25.8,{blobs:{seed:53},props:(L,t)=>prop('cubo',{x:W/2,y:760,s:1.3*back(pg(t,24.9,.45))+.001,rx:t*.7,ry:t*.9,color:C.red}),
 draw:(L,t)=>{line(t,[['Compra',23.14],['o',23.3],['peruzinho',23.46,{k:'serifI',s:96}],['de',23.78],['natal',23.94]],W/2,1180,{s:72});big(t,'presentinho',25.0,1400,{s:190});line(t,[['para',25.28],['as',25.44],['crianças',25.58,{k:'serifI',s:100}]],W/2,1540,{s:80})}});
/* 17 – coisa simples, né? */
add(25.8,26.86,{blobs:{seed:59},draw:(L,t)=>{line(t,[['coisa',25.84]],W/2,860,{s:110});const r=line(t,[['simples,',26.1,{k:'serifI',s:250,mark:C.marker}]],W/2,1120,{});line(t,[['né?',26.68]],W/2,1290,{s:100})}});
/* 18 – não inventa com viajar ou gasto extra (toggles desligando) */
add(26.86,30.7,{theme:'dark',blobs:{seed:61,theme:'dark'},props:(L,t)=>{prop('globo',{x:W/2-230,y:560,s:.9,ry:t});prop('moeda',{x:W/2+230,y:560,s:1.1,ry:t*2.5})},
 draw:(L,t)=>{line(t,[['E',26.88],['é',27.3],['isso,',27.48],['não',27.76],['inventa',27.9,{k:'serifI',s:110}],['com',28.32]],W/2,930,{s:72,c:C.white});
  chip(W/2,1150,'viajar',{k:pg(t,28.48,.3),s:64,w:620,theme:'dark'});if(t>28.6)toggle(W/2+210,1150,1-pg(t,28.8,.3),{s:.8});line(t,[['ou',29.1],['fazer',29.46]],W/2,1330,{s:72,c:C.white});
  chip(W/2,1480,'gasto extra',{k:pg(t,29.7,.3),s:64,w:620,theme:'dark'});if(t>29.85)toggle(W/2+210,1480,1-pg(t,30.1,.3),{s:.8});line(t,[['não.',30.4,{k:'serifI',s:110}]],W/2,1700,{s:80,c:C.white})}});
/* 19 – monta a sua reserva (cubos empilhando) */
add(30.7,32.98,{blobs:{seed:67},props:(L,t)=>{for(let i=0;i<6;i++){const k=eOut(pg(t,31.9+i*.12,.35));prop('cubo',{id:i+20,x:W/2-240+(i%3)*240,y:lerp(-300,820-Math.floor(i/3)*230,k),s:.95,ry:(1-k)*2,color:i%2?C.ink:'#efeff2'})}},
 draw:(L,t)=>{line(t,[['Se',30.76],['você',30.88],['não',31.04],['tem',31.2],['reserva,',31.3,{k:'serifI',s:96}]],W/2,300,{s:76});big(t,'monta',31.9,1400,{k:'black',s:250});line(t,[['a',32.04],['sua',32.12],['reserva',32.24,{k:'serifI',s:120,mark:C.marker}]],W/2,1560,{s:90})}});
/* 20 – Selic rendendo 13,75% */
add(32.98,36.2,{blobs:{seed:71},props:(L,t)=>prop('moeda',{x:W/2+300,y:520,s:1.1,ry:t*2.4,layer:'mid'}),
 draw:(L,t)=>{cardP(t,L,{x:120,y:260,w:520,h:620,zoom:lerp(1.1,1.02,ease(L/3))});line(t,[['E',33],['a',33.12],['Selic',33.22,{k:'serifI',s:120}],['ainda',33.42],['vai',33.58],['ficar',33.8],['rendendo',34]],W/2,1070,{s:66});
  if(t>34.5){counter(13.75*eOut(pg(t,34.5,.9)),W/2,1370,{s:250,dec:2,suffix:'%'});bar(W/2-330,1450,660,pg(t,34.5,.9),{c:C.green,h:22})}line(t,[['nessa',35.6],['reserva.',35.82,{k:'serifI',s:110}]],W/2,1620,{s:84})}});
window.SHOTS=S;
