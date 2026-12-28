// node simula-evento.js : quanti accessi servono a stili diversi, e a quale visita arrivano i traguardi
require('./engine.js');require('./evento.js');const E=globalThis.Engine,C=globalThis.ClickDay;
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// [nome, invii al secondo, carico a cui protocolla, imprecisione, ore tra le visite]
const S=[['Lento e prudente',2.5,50,8,12],['Medio, 2 visite al giorno',4,74,6,12],['Medio, 4 visite al giorno',4,74,6,5],['Veloce al limite',6,84,4,8],['Sempre oltre il limite',6,98,2,8],['Protocolla subito',5,24,2,8],['Tiene premuto',5,74,3,8],['Una visita al giorno',4,70,6,24]];
const T0=+new Date(2026,11,25,12);
for(const[n,cps,at,err,gap]of S){const A=[];
 for(let k=0;k<40;k++){const r=rng(k+1),s=E.fresh();s.rank=5;let now=T0,runs=0,vis=0,done=[],lost=0;C.sync(s,now);
  for(;C.active(s,now);now+=gap*3600e3){C.sync(s,now);vis++;
   while(s.ev.tok>0){C.enter(s,now);runs++;let acc=0,lim=at+(r()-.5)*2*err;
    while(s.ev.run){const g0=s.ev.goal;acc+=cps*.1;while(acc>=1&&s.ev.run){acc--;if(s.ev.run.load>=lim){C.bank(s);lim=at+(r()-.5)*2*err}else if(C.send(s,r)<0)lost++}C.step(s,.1,r);while(done.length<s.ev.goal)done.push([vis,runs])}
    for(let g=1;g;){g=0;const o=[0,1,2].filter(i=>s.ev.lv[i]<C.UP[i].max).sort((a,b)=>C.upCost(s,a)-C.upCost(s,b));if(o.length&&C.upgrade(s,o[0]))g=1}}}
  A.push({tot:s.ev.total,goal:s.ev.goal,runs,vis,done,lost})}
 const m=f=>{const v=A.map(f).filter(x=>x!==undefined).sort((a,b)=>a-b);return v.length?v[v.length>>1]:'-'};
 console.log(n.padEnd(28),'visite',m(a=>a.vis),'accessi',m(a=>a.runs),'totale',Math.round(m(a=>a.tot)),'traguardi',m(a=>a.goal)+'/8','| crolli',m(a=>a.lost),'| visita di ogni traguardo',C.GOALS.map((_,i)=>m(a=>a.done[i]&&a.done[i][0])).join(' '))}
