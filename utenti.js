// node utenti.js [motore] : 20 profili alla prima partita. Misura attese, blocchi e abbandoni.
const path=require('path');require(path.resolve(process.argv[2]||'./engine.js'));const E=globalThis.Engine;
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// nome, secondi tra le decisioni, timbri/s, pazienza (s senza novità), strategia, quantità, prob. circolare, scopre la scheda Riforma al minuto, sessione min, pausa min, n. sessioni
const P=[
['Anna, 34, pendolare',4,1,150,'alto','x1',.8,20,12,480,4],['Bruno, 61, pensionato',9,.6,400,'basso','x1',.4,60,30,240,3],
['Carla, 27, esperta di idle',1.5,3,300,'mix','max',1,8,60,60,3],['Dario, 19, studente',2,4,90,'alto','max',.9,15,15,120,4],
['Elena, 45, impiegata pubblica',5,.8,200,'mix','x1',.9,30,10,300,5],['Fabio, 38, gioca in riunione',8,.2,240,'mix','x10',.3,40,20,180,4],
['Giulia, 23, guarda TikTok',3,2,60,'alto','x1',.7,25,6,200,5],['Hassan, 31, programmatore',1.5,1,400,'mix','max',1,5,90,120,2],
['Irene, 52, prima volta con gli idle',10,.7,180,'basso','x1',.3,999,15,600,3],['Luca, 14, impaziente',1.5,6,60,'alto','max',1,12,10,60,5],
['Marta, 40, gioca la sera',5,.5,300,'mix','x10',.8,25,45,1200,3],['Nicola, 29, ottimizzatore',1,2,600,'mix','max',1,6,120,60,2],
['Olga, 67, legge tutto',14,.4,600,'basso','x1',.6,30,25,700,3],['Paolo, 36, papà con 5 minuti',4,1,150,'mix','x10',.6,35,5,180,7],
['Rita, 48, solo timbri',7,3,200,'basso','x1',.5,999,20,300,3],['Sara, 25, colleziona carte',3,1,200,'mix','x10',1,20,20,240,4],
['Teo, 33, lascia in sottofondo',30,0,900,'mix','max',.2,50,60,300,3],['Ugo, 55, diffidente dei reset',5,1,300,'mix','x10',.7,999,30,400,3],
['Vera, 21, ironica',3,1.5,120,'alto','x10',1,18,12,240,4],['Zeno, 42, giocatore da console',2.5,1.5,150,'mix','max',.8,15,40,600,3]];
function sim([name,react,clk,pat,strat,qty,circ,refMin,sess,gap,ns],k){
 const r=rng(k+11),s=E.fresh(),o={name,buys:0,stamps:0,dlg:0,maxWait:0,maxAt:0,refs:0,quit:null,coda:0,mod:0,sot:0,dead:0,ticks:0};let t=0,lastNew=0,next=0,evAt=60;
 const news=()=>{if(t-lastNew>o.maxWait){o.maxWait=t-lastNew;o.maxAt=t}lastNew=t};
 let first={};
 outer:for(let S=0;S<ns;S++){ if(S){E.offline(s,gap*60);lastNew=t}
  for(const end=t+sess*60;t<end;t+=.5){
   E.tick(s,.5); if(s.won)break outer;
   if(clk&&(s.played<300||r()<.25)){const n=clk*.5;for(let j=0;j<Math.floor(n)+(r()<n%1);j++){E.stamp(s);o.stamps++}}
   if(t>evAt&&s.rank>1){if(r()<circ){s.events++;s.boost=30;o.dlg++}evAt=t+90}
   if(t<next)continue;next=t+react*(.6+.8*r());
   E.TIERS.forEach((_,i)=>E.start(s,i));
   for(const j of[0,1,2]){const old=s.rank;if(E.claim(s,j,r)){o.dlg++;news();if(s.rank>old)first[s.rank]=t}}
   if(E.miles){const m=E.TIERS.map((_,i)=>E.miles(s,i)).join();if(m!==o.m){o.m=m;news()}if(E.canFile(s)){const z=E.file(s,r);if(z.end){o.arch=(o.arch||0)+1;news()}}}
   if(s.moduli>=E.queueCost(s)*(strat==='basso'?4:1.3)){E.buyQueue(s);o.buys++}
   const ord=strat==='alto'?[5,4,3,2,1,0]:strat==='basso'?[0,1,2,3,4,5]:[3,4,5,2,1,0];let did=false;
   for(const i of ord){const a=E.afford(s,i,true);const n=qty==='max'?a:qty==='x10'?(a>=10?10:s.bought[i]<10?a:0):Math.min(a,3);if(n>0){E.buy(s,i,n);o.buys++;did=true}}
   // collo di bottiglia del livello più alto aperto
   const hi=E.TIERS.map((_,i)=>i).filter(i=>E.open(s,i)).pop(),c=E.cost(s,hi);o.ticks++;
   const miss=[s.moduli/c.m,s.coda/c.q,c.l?s.u[hi-1]/c.l:9],mi=Math.min(...miss);if(mi<1)o[['mod','coda','sot'][miss.indexOf(mi)]]++;
   const g=E.reformGain(s);
   if((t/60>refMin||E.miles&&E.missions(s).some((m,j)=>m[0]=='r'&&!s.done[j]))&&(g>=3&&t-lastNew>90||E.miles&&g>=1&&E.missions(s).some((m,j)=>m[0]=='r'&&!s.done[j]&&s.done.filter(Boolean).length==2))){E.reform(s);o.refs++;news()}
   if(t-lastNew>pat){o.quit={t,rank:s.rank,miss:E.missions(s).map((m,j)=>s.claimed[j]?'ok':m.join(':')+'@'+(E.progress(s,m)/m[1]*100).toFixed(0)+'%').join(' ')};news();break outer}
  }}
 news();
 return {...o,min:t/60,rank:s.rank,first,won:s.won}}
const R=P.map(sim),pc=(a,b)=>Math.round(100*a/b)+'%';
for(const x of R)console.log(x.name.padEnd(36),`min ${x.min.toFixed(0)} grado ${x.rank} attesa max ${(x.maxWait/60).toFixed(1)}' al ${(x.maxAt/60).toFixed(0)}' rif ${x.refs} timbri ${x.stamps} pratiche ${x.arch||0} manca[mod ${pc(x.mod,x.ticks)} coda ${pc(x.coda,x.ticks)} sott ${pc(x.sot,x.ticks)}]`,x.won?'FINE':x.quit?`ABBANDONA ${(x.quit.t/60).toFixed(0)}' | ${x.quit.miss}`:'resta');
const med=a=>{a=a.filter(v=>v!=null).sort((x,y)=>x-y);return a.length?a[a.length>>1]:null};
console.log('abbandoni',R.filter(x=>x.quit).length,'| prima di 15 min',R.filter(x=>x.quit&&x.quit.t<900).length,'| fine',R.filter(x=>x.won).length);
console.log('mediana arrivo ai gradi (min):',[2,3,4,5,6,7,8,9,10].map(g=>{const v=R.map(x=>x.first[g]);return g+': '+(med(v)/60).toFixed(1)+' ('+v.filter(z=>z!=null).length+')'}).join('  '));
