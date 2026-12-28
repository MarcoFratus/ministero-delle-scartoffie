// node simula.js [motore] : un giocatore automatico esperto misura quanto dura ogni grado (minuti)
const path=require('path');require(path.resolve(process.argv[2]||'./engine.js'));const E=globalThis.Engine;
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function play(seed){const r=rng(seed),s=E.fresh();const snap=[];let ev=90,last=0,refs=[],w={m:0,q:0,l:0};
 for(let t=0;t<6*3600&&!s.won;t+=1){
  E.tick(s,1);if(s.played<600||r()<.2)E.stamp(s,r()<.4&&E.open(s,6)?1:0);
  if(t>ev){s.events++;s.boost=30;ev=t+100}
  if(t%3===0){[0,1,2].forEach(j=>{const g=s.rank;E.claim(s,j,r);if(s.rank>g)snap.push(g+':c'+s.cond+' p'+s.ptot.toExponential(0)+' a'+s.arch+' q'+s.qlv+' m'+s.total.toExponential(0))});if(s.choice)E.choose(s,s.choice[Math.floor(r()*3)]);if(E.canFile(s))E.file(s,r);
   E.TIERS.forEach((_,i)=>E.start(s,i));if(s.moduli>E.queueCost(s)*1.5)E.buyQueue(s);if(E.buyCond&&!(s.pr&&s.pr.kind==='g'))E.buyCond(s);
   for(let i=E.TIERS.length-1;i>=0;i--){const a=E.afford(s,i,true);if(a>0)E.buy(s,i,i===0||i===6?Math.ceil(a/2):Math.max(1,Math.floor(a*.7)))}
   const g=E.reformGain(s);if(g>=1&&E.missions(s).some((m,j)=>m[0]=='r'&&!s.done[j])&&t-last>240||g>=5&&t-last>600){E.reform(s);refs.push(Math.round(t/60));last=t}}}
 return{s,snap:process.env.SNAP?snap.slice(6):undefined,gradi:s.log.map(l=>(l[1]/60).toFixed(0)).join(' '),riforme:refs.length,fine:s.won,grado:s.rank,ora:s.won?'':E.missions(s).map(m=>m.join(':')+'='+E.progress(s,m).toExponential(1)).join(' '),condoni:s.cond,plan:(s.ptot||0).toExponential(1),num:s.qlv,arch:s.arch}}
for(let k=1;k<=3;k++){const{s,...o}=play(k);console.log(JSON.stringify(o))}
