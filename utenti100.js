// node utenti100.js [motore] [noads] : 100 profili nuovi. Misura cosa stanca e quanto varrebbe un video con premio.
const path=require('path');require(path.resolve(process.argv[2]||'./engine.js'));const E=globalThis.Engine,ADS=process.argv[3]!=='noads';
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const g=rng(2027),U=(a,b)=>a+(b-a)*g(),pick=a=>a[Math.floor(g()*a.length)];
// segmento: [quanti, reazione s, timbri/s, pazienza s, sessione min, pausa min, sessioni]
const SEG={'Pausa breve':[25,[2,6],[.5,2],[120,240],[4,10],[90,300],[6,9]],'Serale':[20,[3,8],[.3,1],[240,480],[20,45],[600,1300],[3,4]],
'Esperto di idle':[15,[1,2.5],[1,3],[300,600],[25,70],[60,240],[3,5]],'Impaziente':[15,[1.5,4],[2,5],[60,120],[5,15],[60,240],[4,6]],
'Occasionale':[15,[6,14],[.2,.8],[240,600],[10,25],[600,1500],[3,5]],'Sottofondo':[10,[20,45],[0,.2],[600,1200],[30,90],[200,600],[2,4]]};
const LONG=+process.env.LONG||1;const P=[];for(const k in SEG){const[n,...r]=SEG[k];for(let i=0;i<n;i++){const v=r.map(x=>U(...x));const z=g();
 P.push({seg:k,react:v[0],clk:v[1],pat:v[2],sess:v[3],gap:v[4],ns:Math.round(v[5]*LONG),strat:pick(['alto','basso','mix']),qty:k==='Esperto di idle'||k==='Sottofondo'?'max':pick(['x1','x10','max']),circ:U(.3,1),
 // ipotesi: 25% mai, 50% solo se conviene, 25% volentieri; min = secondi risparmiati richiesti; cap = video per sessione
 ad:z<.25?'mai':z<.75?'se conviene':'volentieri',min:z<.25?1e9:z<.75?U(75,180):U(35,75),cap:z<.75?2:5})}}
const clone=s=>JSON.parse(JSON.stringify(s)),needsR=s=>E.missions(s).some((m,j)=>m[0]=='r'&&!s.done[j]);
function act(s,p,r,o){ // una decisione; ritorna true se c'è una novità
 let nw=false;E.TIERS.forEach((_,i)=>E.start(s,i));
 for(const j of[0,1,2]){const a=E.claim(s,j,r);if(a){nw=true;if(o&&a.up)o.promo=true}}
 if(s.choice){const z=s.choice.includes('copia')?'copia':s.choice[Math.floor(r()*s.choice.length)];E.choose(s,z);nw=true}
 if(E.canFile(s)){const z=E.file(s,r);if(z.end)nw=true}
 if(s.moduli>=E.queueCost(s)*(p.strat==='basso'?4:1.3)){E.buyQueue(s);if(o)o.buys++}
 if(process.env.DEL&&E.delegate&&p.qty!=="max"){for(let i=0;i<E.TIERS.length;i++)s.auto[i]=E.canDelegate(s,i)}
 const ord=p.strat==='alto'?[5,4,3,2,1,0]:p.strat==='basso'?[0,1,2,3,4,5]:[3,4,5,2,1,0];
 if(E.CAT){if(!(s.pr&&s.pr.kind==='g'))E.buyCond(s);ord.push(...(p.strat==='basso'?[6,7,8,9]:[9,8,7,6]))}
 for(const i of ord){const a=E.afford(s,i,true),n=p.qty==='max'?a:p.qty==='x10'?(a>=10?10:s.bought[i]<10?a:0):Math.min(a,3);if(n>0){E.buy(s,i,n);if(o)o.buys+=p.qty==='x1'?n:1}}
 return nw}
// secondi fino alla prossima missione riscossa, dallo stato dato
function ahead(s,p,H=900){s=clone(s);const r=rng(5),st=[s.rank,s.claimed.filter(Boolean).length].join();for(let t=0;t<H;t+=5){E.tick(s,5);act(s,p,r);if([s.rank,s.claimed.filter(Boolean).length].join()!==st)return t}return H}
const AD={ // nome: effetto
 'Raddoppia i guadagni offline':(s,c)=>{E.add(s,c.m);s.coda+=c.q},
 'Fai arrivare 10 min di coda':s=>{s.coda+=E.queueRate(s)*600},
 'Moduli ×3 per 4 minuti':s=>{s.boost=Math.max(s.boost,0)+240},
 'Ufficio a doppia velocità per 5 minuti':s=>{for(let k=0;k<60;k++)E.tick(s,5)},
 'Salta 10 minuti di attesa':s=>{for(let k=0;k<120;k++)E.tick(s,5)},
 'Consegna subito l’allegato':s=>{const n=s.pr.need;if(s.pr.kind==='m')s.moduli+=n;else s.coda+=n},
 'Nomina extra dopo la promozione':s=>{E.draw(s,2,rng(Math.floor(s.played)))},
 'Un decreto in più alla riforma':s=>{s.decreti+=1}};
// REAL=1: solo i due premi presenti nel gioco, con i loro gradi e tempi d'attesa
if(process.env.REAL){for(const k in AD)delete AD[k];AD['Ufficio a doppia velocità per 5 minuti']=s=>E.adReward(s,'turbo');AD['Salta 10 minuti di attesa']=s=>E.adReward(s,'skip')}
const tot={};for(const k in AD)tot[k]={off:0,yes:0,who:new Set(),want:new Set(),sv:[],rank:{}};
function sim(p,k){const r=rng(k*7+3),s=E.fresh(),o={p,buys:0,circ:0,refs:0,act:0,ads:0,ret:[],empty:0,wait:{mod:0,coda:0,sot:0},maxed:0,end:null,q:null};
 let t=0,last=0,next=0,ev=60,adS=0,lastOffer=-999;const seenOff={};
 const offer=(name,ctx)=>{const x=tot[name];if(!x||process.env.REAL&&!E.adReady(s,name[0]=='U'?'turbo':'skip'))return;if(t-(seenOff[name]??-999)<300)return;seenOff[name]=t;
  const a=clone(s);AD[name](a,ctx);const sv=Math.max(0,ahead(s,p)-ahead(a,p));x.off++;x.sv.push(sv);
  if(p.min<1e8&&sv>=p.min)x.want.add(k);
  if(ADS&&sv>=p.min&&adS<p.cap){AD[name](s,ctx);adS++;o.ads++;x.yes++;x.who.add(k);x.rank[s.rank]=(x.rank[s.rank]||0)+1;t+=30;return true}};
 outer:for(let S=0;S<p.ns;S++){adS=0;if(S){const f=E.offline(s,p.gap*60);last=t;if(f){offer('Raddoppia i guadagni offline',f);if(p.gap>480)o.maxed++}}
  let nov=0;for(const end=t+p.sess*60;t<end;t+=.5){E.tick(s,.5);o.act+=.5;
   if(s.won){o.end='fine';break outer}
   if(p.clk&&(s.played<300||r()<.25)){const n=p.clk*.5;for(let j=0;j<Math.floor(n)+(r()<n%1);j++)E.stamp(s)}
   if(t>ev&&s.rank>1){if(r()<p.circ){s.events++;s.boost=30;o.circ++}ev=t+90}
   if(t<next)continue;next=t+p.react*(.6+.8*r());o.promo=false;
   if(act(s,p,r,o)){nov++;last=t}
   if(o.promo&&s.rank>3)offer('Nomina extra dopo la promozione');
   const hi=E.top(s),c=E.cost(s,hi),q=[s.moduli/c.m,s.coda/c.q,c.l?s.u[hi-1]/c.l:9],mi=Math.min(...q),w=mi<1?['mod','coda','sot'][q.indexOf(mi)]:null;if(w)o.wait[w]++;
   if(t-last>60&&t>240){if(w==='coda')offer('Fai arrivare 10 min di coda');if(s.boost<=0)offer('Moduli ×3 per 4 minuti');if(s.pr&&!E.canFile(s))offer('Consegna subito l’allegato');offer('Ufficio a doppia velocità per 5 minuti');if(t-last>90)offer('Salta 10 minuti di attesa')}
   const G=E.reformGain(s);if(G>=1&&(needsR(s)&&s.done.filter(Boolean).length==2||G>=3&&t-last>90)){E.reform(s);o.refs++;last=t;offer('Un decreto in più alla riforma')}
   if(t-last>p.pat){o.end='lascia';o.q={t,rank:s.rank};break outer}}
  if(!nov)o.empty++}
 return Object.assign(o,{min:o.act/60,rank:s.rank,log:s.log,cond:s.cond,arch:s.arch,cards:Object.keys(s.cards).length,s,end:o.end||'resta'})}
const R=P.map(sim),N=R.length,cnt=f=>R.filter(f).length,med=a=>{a=[...a].sort((x,y)=>x-y);return a.length?a[a.length>>1]:0};
console.log('Esito:',['fine','resta','lascia'].map(e=>e+' '+cnt(x=>x.end===e)).join(', '),'| lasciano prima di 15 min',cnt(x=>x.q&&x.q.t<900),'| durata mediana attiva',med(R.map(x=>x.min)).toFixed(0),'min | chi finisce',med(R.filter(x=>x.end==='fine').map(x=>x.min)).toFixed(0));
for(const k in SEG){const z=R.filter(x=>x.p.seg===k);console.log(' ',k.padEnd(16),['fine','resta','lascia'].map(e=>e+' '+z.filter(x=>x.end===e).length).join(', '),'grado mediano',med(z.map(x=>x.rank)),'video/sessione',(z.reduce((a,x)=>a+x.ads,0)/z.reduce((a,x)=>a+x.p.ns,0)).toFixed(2))}
console.log('Mediana minuti al completamento dei gradi:',Array.from({length:14},(_,k)=>{const v=R.map(x=>x.log.find(l=>l[0]===k+1)).filter(Boolean).map(l=>l[1]/60);return (k+1)+':'+(v.length?med(v).toFixed(0):'-')+'('+v.length+')'}).join(' '));
console.log('Migliorie, misure:');
console.log('  circolari già viste (>5):',cnt(x=>x.circ>5),'mediana',med(R.map(x=>x.circ)));
console.log('  pratiche ripetute (>6):',cnt(x=>x.arch>6),'mediana',med(R.map(x=>x.arch)));
console.log('  >8 acquisti al minuto:',cnt(x=>x.buys/x.min>8),'mediana',med(R.map(x=>x.buys/x.min)).toFixed(1));
console.log('  acquisti dei soli livelli bassi dopo grado 7:',cnt(x=>x.rank>=7));
console.log('  tutte le 10 carte:',cnt(x=>x.cards===10),'| al livello 5+ almeno una:',cnt(x=>Object.keys(x.s.cards).some(c=>E.lvl(x.s,c)>=5)));
console.log('  pausa oltre 8 h:',cnt(x=>x.maxed>0),'| sessioni senza novità:',R.reduce((a,x)=>a+x.empty,0));
console.log('  attesa prevalente:',['mod','coda','sot'].map(w=>w+' '+cnt(x=>x.wait[w]===Math.max(...Object.values(x.wait)))).join(', '));
console.log('  almeno 2 riforme:',cnt(x=>x.refs>=2),'mediana riforme',med(R.map(x=>x.refs)));
console.log('Video:',ADS?'attivi':'spenti','totale',R.reduce((a,x)=>a+x.ads,0),'| spettatori',cnt(x=>x.ads>0),'| mai',cnt(x=>x.p.ad==='mai'));
for(const[k,x]of Object.entries(tot))console.log('  '+k.padEnd(34),'offerte',x.off,'mediana risparmio',med(x.sv),'s | utile a',x.want.size,'| visti',x.yes,'da',x.who.size,'| gradi',JSON.stringify(x.rank));
