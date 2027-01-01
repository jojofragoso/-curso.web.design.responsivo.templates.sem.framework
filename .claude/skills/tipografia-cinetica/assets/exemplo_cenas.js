/* EXEMPLO real (reserva de emergência, 36 s). Copie e reescreva para cada vídeo: tempos vêm da transcrição, SRC() do enquadramento do orador. */
(function(){const {W,H,C,cl,lerp,ease,eOut,pg,back,bg,video,text,fit,line,inBlur,strike,ring,tarja,pawn,pill,coin,gift,plane,seesaw,brasil,blocks,xmark,push,shake,flip,measure}=K;
window.TOTAL=36.2;
/* recorte da fonte: tira o QR code/tarja de baixo e, nos trechos com gráfico, fica só no orador */
const chart=t=>(t>=17.43&&t<22.03)||t>=30.7;
const SRC=t=>chart(t)?{src:[360,0,216,250],cx:.5,cy:.32}:{src:[120,0,340,250],cx:.5,cy:.36};
const vid=(ctx,t,o)=>video(ctx,t,Object.assign({},SRC(t),o));
const card=(ctx,t,L,{y=260,w=820,h=980,zoom=[1.25,1.1],dur=3,border=null,r=42,blur=0}={})=>vid(ctx,t,{x:(W-w)/2,y,w,h,r,zoom:lerp(zoom[0],zoom[1],ease(L/dur)),shadow:true,border,blur});
const full=(ctx,t,L,{zoom=[1.6,1.2],dur=2,dim=0,blur=0}={})=>vid(ctx,t,{x:0,y:0,w:W,h:H,zoom:lerp(zoom[0],zoom[1],ease(L/dur)),dim,blur});
const big=(ctx,t,txt,t0,y,{color=C.white,size=230,run=null,kind='black',shadow=true}={})=>{const s=fit(ctx,txt,kind,size);const k=pg(t,t0,.2);return text(ctx,txt,W/2,y,Object.assign({kind,size:s,color,shadow,run},inBlur(k,26)))};
const S=[];const add=(t0,t1,draw)=>S.push({t0,t1,draw});
/* 1 – super zoom, "reserva de emergência" com o vermelho correndo */
add(0,1.56,(ctx,L,t)=>{bg(ctx,'black');full(ctx,t,L,{zoom:[2.1,1.5],dur:1.6,dim:.35});
 line(ctx,t,[['Se',0],['você',.18],['não',.44],['tem',.66]],W/2,1240,{size:72});
 big(ctx,t,'reserva',.88,1440,{color:C.white,run:{k:pg(t,1.0,.5),color:C.kw}});big(ctx,t,'de emergência',1.2,1600,{size:120,run:{k:pg(t,1.3,.3),color:C.kw}})});
/* 2 – não pode VIAJAR: avião riscado no vermelho */
add(1.56,2.62,(ctx,L,t)=>{bg(ctx,'red');push(ctx,L/1.1,1,1.04);plane(ctx,W/2+lerp(-60,40,L),760,1.9,-.08,C.white,12);
 line(ctx,t,[['não',1.58],['pode',1.72]],W/2,1130,{size:80});const w=big(ctx,t,'viajar',1.92,1370,{size:250});strike(ctx,W/2-w/2-20,W/2+w/2+20,1290,pg(t,2.15,.25),C.ink,26)});
/* 3 – "Fala assim, ó" – orador num cartão */
add(2.62,3.5,(ctx,L,t)=>{bg(ctx,'black');card(ctx,t,L,{dur:1});line(ctx,t,[['Fala',2.68],['assim,',2.8],['ó',2.98]],W/2,1420,{size:96,kind:'med'})});
/* 4 – quem não tem reserva de emergência */
add(3.5,5.7,(ctx,L,t)=>{bg(ctx,'cream');for(let i=0;i<7;i++){const k=back(pg(t,3.6+i*.12,.35));if(k>0)pawn(ctx,180+i*120,900+(i%2)*40,.9*k,i===3&&t>4.9?C.kw:'#f2f0ea')}
 line(ctx,t,[['quem',3.54],['não',3.76],['tem',4.1]],W/2,1180,{size:76,color:C.ink});big(ctx,t,'reserva',4.22,1390,{color:C.ink});big(ctx,t,'de emergência',4.74,1540,{size:110,color:C.ink});});
/* 5 – é quase MENDIGO: um só no escuro, palavra circulada */
add(5.7,6.86,(ctx,L,t)=>{bg(ctx,'black');const k=back(pg(t,5.75,.4));pawn(ctx,W/2,1000,1.7*k,'#8e8e8e');
 line(ctx,t,[['é',5.42],['quase',5.82]],W/2,1230,{size:80});const w=big(ctx,t,'mendigo',6.18,1440,{size:220});ring(ctx,W/2,1370,w/2+60,130,pg(t,6.35,.45),C.kw,12)});
/* 6 – lembra disso: moldura vermelha no rosto */
add(6.86,7.46,(ctx,L,t)=>{bg(ctx,'red');card(ctx,t,L,{y:300,w:780,h:900,zoom:[1.5,1.35],dur:.6,border:{c:C.white,w:10}});line(ctx,t,[['lembra',6.88],['disso.',7.12]],W/2,1420,{size:100,kind:'med'})});
/* 7 – na categoria de quase mendigo */
add(7.46,9.5,(ctx,L,t)=>{bg(ctx,'black');card(ctx,t,L,{y:220,w:760,h:880,zoom:[1.2,1.05],dur:2,blur:t>8.5?8:0});
 line(ctx,t,[['Se',7.48],['você',7.58],['tá',7.78],['na',7.88]],W/2,1260,{size:72});big(ctx,t,'categoria',8,1420,{size:150});line(ctx,t,[['de',8.4],['quase',8.6],['mendigo',8.92,C.kw]],W/2,1560,{size:90,kind:'med'})});
/* 8 – não tem direito à viagem / diversão / base / nada: empilha e risca */
add(9.5,13.3,(ctx,L,t)=>{bg(ctx,'cream');line(ctx,t,[['você',9.52],['não',9.68],['tem',9.82],['direito',9.94],['a:',10.14]],W/2,520,{size:74,color:C.ink});
 [['viagem',10.32,10.6],['diversão',11.42,11.7],['base',12.64,12.8]].forEach(([w,t0,ts],i)=>{const y=800+i*260;const old=t>[11.42,12.64,13.3][i];const ww=big(ctx,t,w,t0,y,{size:190,color:old?C.greyL:C.ink,shadow:false});strike(ctx,W/2-ww/2-16,W/2+ww/2+16,y-62,pg(t,ts,.22),C.kw,20)})});
/* 9 – NADA: a tela vira para o vermelho */
add(13.3,13.5,(ctx,L,t)=>{flip(ctx,L/.2,()=>{bg(ctx,'cream')},()=>{bg(ctx,'red')})});
add(13.5,14.1,(ctx,L,t)=>{bg(ctx,'red');shake(ctx,t,L<.2?8:0);text(ctx,'nada.',W/2,1060,{kind:'black',size:330,color:C.white,shadow:true});line(ctx,t,[['Por',13.5],['quê?',13.7]],W/2,1300,{size:100,kind:'med'})});
/* 10 – seis meses do custo de vida: blocos surgem um a um */
add(14.1,16.1,(ctx,L,t)=>{bg(ctx,'black');line(ctx,t,[['Você',14.12],['não',14.28],['tem',14.4],['pelo',14.44],['menos',14.6]],W/2,620,{size:70});
 big(ctx,t,'seis meses',14.76,900,{size:190,run:{k:pg(t,14.9,.4),color:C.kw}});blocks(ctx,W/2,1110,6,pg(t,15.0,.9),110,24,C.kw);line(ctx,t,[['do',15.18],['seu',15.28],['custo',15.4],['de',15.72],['vida.',15.78]],W/2,1340,{size:84,kind:'med'})});
/* 11 – parado numa conta: moeda girando no creme */
add(16.1,17.4,(ctx,L,t)=>{bg(ctx,'cream');coin(ctx,W/2,760,170,t*2.2);line(ctx,t,[['Se',16.1],['é',16.12],['paradinho',16.26]],W/2,1160,{size:84,color:C.ink});big(ctx,t,'numa conta',16.58,1370,{size:160,color:C.ink})});
/* 12 – estourou qualquer problema */
add(17.4,19.6,(ctx,L,t)=>{bg(ctx,'red');const boom=pg(t,17.82,.3);shake(ctx,t,boom>0&&boom<1?14:0);card(ctx,t,L,{y:240,w:700,h:780,zoom:[1.3,1.15],dur:2,blur:t>18.8?6:0});
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.3;const k=eOut(pg(t,17.82,.5));pill(ctx,W/2+Math.cos(a)*(380+k*60),640+Math.sin(a)*(380+k*60)*.9,.9*back(pg(t,17.82+i*.04,.3)),a+t,i%2?C.kw:C.ink)}
 line(ctx,t,[['cara,',17.46],['estourou',17.82]],W/2,1180,{size:80,kind:'med'});big(ctx,t,'problema',18.34,1380,{size:200});line(ctx,t,[['o',18.82],['que',18.9],['você',19.0],['vai',19.08],['fazer?',19.14]],W/2,1540,{size:74})});
/* 13 – você vai se FERRAR: super zoom com moldura */
add(19.6,20.62,(ctx,L,t)=>{bg(ctx,'black');full(ctx,t,L,{zoom:[1.6,2.0],dur:1,dim:.25});ctx.strokeStyle=C.kw;ctx.lineWidth=18;ctx.strokeRect(40,40,W-80,H-80);
 line(ctx,t,[['Você',19.68],['vai',19.84],['se',19.96]],W/2,1300,{size:80});big(ctx,t,'ferrar.',20.14,1520,{size:250,color:C.white,run:{k:pg(t,20.2,.3),color:C.kw}})});
/* 14 – não gasta dinheiro: tarja em cima do dinheiro */
add(20.62,22.15,(ctx,L,t)=>{bg(ctx,'cream');for(let i=0;i<5;i++)coin(ctx,220+i*160,lerp(300,700+(i%2)*60,eOut(pg(t,20.7+i*.08,.5))),80,t*3+i);
 line(ctx,t,[['Então,',20.66],['não',20.96],['gasta',21.16]],W/2,1080,{size:96,color:C.ink,kind:'med'});const w=big(ctx,t,'dinheiro',21.44,1300,{size:200,color:C.ink,shadow:false});tarja(ctx,W/2-w/2-20,1160,w+40,170,pg(t,21.7,.25),C.ink)});
/* 15 – não inventa com isso, tá? */
add(22.15,23.1,(ctx,L,t)=>{bg(ctx,'black');card(ctx,t,L,{y:260,w:780,h:900,zoom:[1.4,1.25],dur:1});line(ctx,t,[['não',22.18],['inventa',22.38,C.kw],['com',22.72],['isso,',22.84],['tá?',22.96]],W/2,1400,{size:86,kind:'med'})});
/* 16 – peruzinho de natal, presentinho */
add(23.1,25.8,(ctx,L,t)=>{bg(ctx,'red');push(ctx,L/2.7,1,1.05);gift(ctx,W/2,760,1.8*back(pg(t,24.9,.4)),Math.sin(t*2)*.08);
 line(ctx,t,[['Compra',23.14],['o',23.3],['peruzinho',23.46],['de',23.78],['natal',23.94]],W/2,1130,{size:70});big(ctx,t,'presentinho',25.0,1350,{size:170});line(ctx,t,[['para',25.28],['as',25.44],['crianças',25.58]],W/2,1490,{size:80,kind:'med'})});
/* 17 – coisa simples, né? */
add(25.8,26.86,(ctx,L,t)=>{bg(ctx,'cream');line(ctx,t,[['coisa',25.84]],W/2,900,{size:110,color:C.ink,kind:'med'});big(ctx,t,'simples',26.1,1120,{size:230,color:C.ink});underline(ctx,W/2-300,W/2+300,1170,pg(t,26.4,.3),C.kw,14)});
/* 18 – não inventa com viajar ou gasto extra: X */
add(26.86,30.7,(ctx,L,t)=>{bg(ctx,'black');plane(ctx,W/2-200,620,1.1,-.1,C.white,9);xmark(ctx,W/2-200,620,150,pg(t,28.6,.4));coin(ctx,W/2+230,620,110,t*2.5);xmark(ctx,W/2+230,620,150,pg(t,30.0,.4));
 line(ctx,t,[['E',26.88],['é',27.3],['isso,',27.48],['não',27.76],['inventa',27.9],['com',28.32]],W/2,1010,{size:70});big(ctx,t,'viajar',28.48,1230,{size:200});line(ctx,t,[['ou',29.1],['fazer',29.46]],W/2,1360,{size:74,kind:'med'});big(ctx,t,'gasto extra',29.7,1540,{size:160,color:C.kw});line(ctx,t,[['não.',30.4]],W/2,1680,{size:74})});
/* 19 – monta a sua reserva: blocos empilham */
add(30.7,32.98,(ctx,L,t)=>{bg(ctx,'cream');for(let i=0;i<8;i++){const k=eOut(pg(t,31.9+i*.1,.3));if(k>0){ctx.fillStyle=i%2?C.red:C.ink;const yy=lerp(200,1000-Math.floor(i/2)*110,k);ctx.fillRect(W/2-220+(i%2)*230,yy,210,100)}}
 line(ctx,t,[['Se',30.76],['você',30.88],['não',31.04],['tem',31.2],['reserva,',31.3]],W/2,1260,{size:72,color:C.ink});big(ctx,t,'monta',31.9,1480,{size:240,color:C.ink});line(ctx,t,[['a',32.04],['sua',32.12],['reserva',32.24,C.red]],W/2,1620,{size:90,color:C.ink,kind:'med'})});
/* 20 – Selic rendendo 13,75% */
add(32.98,36.2,(ctx,L,t)=>{bg(ctx,'red');card(ctx,t,L,{y:200,w:620,h:700,zoom:[1.3,1.15],dur:3,border:{c:C.white,w:8}});
 line(ctx,t,[['E',33.0],['a',33.12],['Selic',33.22],['ainda',33.42],['vai',33.58],['ficar',33.8],['rendendo',34.0]],W/2,1060,{size:66});
 const v=13.75*eOut(pg(t,34.5,.9));if(t>34.5)text(ctx,v.toFixed(2).replace('.',',')+'%',W/2,1330,Object.assign({kind:'black',size:250,color:C.white,shadow:true},inBlur(pg(t,34.5,.2))));
 line(ctx,t,[['nessa',35.6],['reserva.',35.82]],W/2,1480,{size:84,kind:'med'});coin(ctx,W/2,1700,80,t*3)});
window.SHOTS=S;
function underline(ctx,x1,x2,y,k,c,w){strike(ctx,x1,x2,y,k,c,w)}
})();
