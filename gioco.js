// Interfaccia: collega il motore (engine.js, evento.js) ai disegni (grafica.js) e ai testi (testi.js)
{
const E=window.Engine,C=window.ClickDay,$=i=>document.getElementById(i),all=q=>document.querySelectorAll(q),KEY='scartoffie1',I=Art.icon;
let s=E.fresh(),qty='1',speed=1,tab='uff',ofi=0,nextEv=60,evOn=false,begun=false,cardNew=0;
const U=['','mila','mln','mld','bln','bld','trn','trd'];
const f=x=>{if(x<1000)return (x<10&&x%1>.05?x.toFixed(1).replace('.',','):Math.floor(x)+'');let e=Math.floor(Math.log10(x)/3+1e-9);if(e>=U.length){const q=Math.floor(Math.log10(x)+1e-9);return (x/10**q).toFixed(2).replace('.',',')+'e'+q}let v=x/1000**e;return (v<10?Math.floor(v*100)/100:v<100?Math.floor(v*10)/10:Math.floor(v)).toString().replace('.',',')+' '+U[e]};
const dur=t=>t<60?Math.round(t)+' s':t<3600?Math.floor(t/60)+' min':Math.floor(t/3600)+' h '+Math.floor(t%3600/60)+' min';
const set=(e,t)=>{if(e._t!==t){e._t=t;e.textContent=t}},html=(e,t)=>{if(e._h!==t){e._h=t;e.innerHTML=t}},low=x=>x.toLowerCase();
const pieno=x=>`inset(0 ${100-Math.min(1,Math.max(0,x))*100}% 0 0)`;
const press=(q,on)=>all(q).forEach(b=>b.setAttribute('aria-pressed',on(b)));
const face=p=>`<div class="face">${p?Art.portrait(p):Art.vuota}</div>`;
const save=()=>{if(!begun)return;s.last=Date.now();try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}};

// Suoni sintetici
let snd=true,ac;try{snd=localStorage.getItem(KEY+'-suono')!=='no'}catch(e){}
const nota=(a,b,t,at=0,ty='sine',v=.2)=>{if(!snd)return;try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+at;o.type=ty;o.frequency.setValueAtTime(a,n);o.frequency.exponentialRampToValueAtTime(b,n+t*.8);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+t+.01)}catch(e){}};
const SFX={timbro:()=>nota(150,45,.12,0,'sine',.25),ok:()=>nota(420,620,.1,0,'triangle',.12),premio:()=>[523,659,784].forEach((x,i)=>nota(x,x,.16,i*.08,'triangle',.14)),festa:()=>[392,523,659,784,1047].forEach((x,i)=>nota(x,x,.3,i*.11,'triangle',.16)),crollo:()=>nota(300,40,.5,0,'sawtooth',.12)};
const buzz=n=>{try{navigator.vibrate&&navigator.userActivation?.hasBeenActive&&navigator.vibrate(n)}catch(e){}};

// Finestre e avvisi
const ask=(t,h,btns,cls='')=>{const d=$('dlg');d.className=cls;$('dt').textContent=t;$('db').innerHTML=h;$('dbt').innerHTML='';btns.forEach(([l,fn,c],i)=>{const b=document.createElement('button');b.className='btn '+(c||(i?'p':'g'));b.textContent=l;b.onclick=()=>{d.close();fn&&fn()};$('dbt').append(b)});d.querySelectorAll('.fx').forEach(e=>e.remove());if(!d.open)d.showModal();d.scrollTop=0};
const toast=x=>{const T=$('toast'),d=document.createElement('div');d.textContent=x;T.append(d);while(T.children.length>2)T.firstChild.remove();try{if(T.matches(':popover-open'))T.hidePopover();T.showPopover()}catch(e){}setTimeout(()=>{d.remove();if(!T.children.length)try{T.hidePopover()}catch(e){}},4000)};
let newsT=0;const news=t=>{$('news').innerHTML='<b>Ultim’ora</b>';$('news').append(t);$('news').classList.add('on');clearTimeout(newsT);newsT=setTimeout(()=>$('news').classList.remove('on'),7000)};
const gotText=g=>g.map(x=>x.card.n+(x.before==0?', nuovo':x.after>x.before?`, livello ${x.after}`:', copia')).join('; ')+'.';
const cdHtml=(c,extra,tag='div',at='')=>{const l=E.lvl(s,c.id);return `<${tag} class="cd r${c.r}" ${at}>${face(Art.CARD[c.id])}${l?`<span class="lv">Liv. ${l}</span>`:''}<b>${c.n}</b>${extra}</${tag}>`};
const showGot=(t,intro,got)=>ask(t,`<p>${intro}</p><div class="got">${got.map(g=>cdHtml(g.card,`<small>${g.before==0?'Nuovo':g.after>g.before?'Sale di livello':'Copia in più'}</small>`)).join('')}</div>`,[['Metti agli atti']]);

// Promozione: scelta di una nomina su tre
const pickCard=()=>{if(!s.choice)return;const L=s.choice.map(id=>E.CARDS.find(c=>c.id==id)),fig=E.TIERS.find(t=>t.rank==s.rank&&!t.o);
 ask(E.rankName(s.rank),`<p class="testa">Decreto di nomina n. ${s.rank}/bis</p><p>${s.rank==E.RANKS.length+1?'Hai completato tutti i gradi. Da qui i mandati non finiscono mai.':s.rank==E.TIERS[6].rank?'Apre il Catasto, il secondo ufficio: produce planimetrie e non si azzera con le riforme.':'Più cittadini in coda'+(fig?` e una nuova figura: ${low(fig.n)}.`:'.')} Scegli una nomina, vale due copie.</p><div class="pick">${L.map(c=>cdHtml(c,`<small>${c.d}</small>`,'button',`data-c="${c.id}"`)).join('')}</div>`,[],'promo');
 const d=$('dlg'),h=document.createElement('div');h.className='fx';d.prepend(h);
 for(let i=0;i<22;i++){const c=document.createElement('i');c.className='cor';c.style.cssText=`left:${i*4.6}%;background:${['#fff','#efe448','#ffd9dc','#cfe8d8'][i%4]};animation-delay:${-Math.random()*3.2}s;animation-duration:${2.6+Math.random()*1.8}s`;h.append(c)}
 d.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const g=E.choose(s,b.dataset.c);d.close();if(g){SFX.premio();toast(gotText([g]))}save();drawCards();draw()})};

// Consiglio dell'usciere: [testo, elemento, scheda, ufficio]
const hint=()=>{const M=E.missions(s),g=E.reformGain(s),j=s.done.findIndex((d,k)=>d&&!s.claimed[k]),h=E.top(s),c=E.cost(s,h),T=E.TIERS[h];
 if(s.choice)return['Scegli la nomina della promozione',''];
 if(j>=0)return['Missione completata: ritira il premio','mc'+j,'mis'];
 if(evOn)return['È arrivata una circolare urgente','circ'];
 if(M.some((m,k)=>m[0]=='r'&&!s.done[k]))return[g?`Serve una riforma: ora vale +${g} decreti, più produci e più ne ottieni`:'Serve una riforma: produci ancora moduli per ottenere decreti','reform','rif'];
 if(g>=5)return[`Una riforma ora moltiplica i moduli per ${f(E.reformMult(g))}`,'reform','rif'];
 if(C.active(s,Date.now())&&s.ev.tok==C.TOK&&!s.ev.run)return['Click Day aperto: hai tutti gli accessi pronti','clk'];
 if(!s.bought[0])return s.moduli<5?['Tocca il timbro rosso per produrre moduli','stamp']:['Bene! Ora assumi il primo impiegato','b0','uff',0];
 if(E.open(s,6)&&!s.bought[6])return[E.afford(s,6)?'Assumi un geometra al Catasto':s.plan<E.cost(s,6).m?'Timbra le prime planimetrie al Catasto':'Al Catasto si sta formando la coda',E.afford(s,6)||s.plan>=E.cost(s,6).m?'b6':'stamp','uff',1];
 if(E.open(s,6)&&s.plan>=E.condCost(s)&&!(s.pr&&s.pr.kind=='g'))return['Puoi concedere un condono: +20% all’Anagrafe','cdb','uff',1];
 if(E.afford(s,h))return['Puoi '+(h?'promuovere ':'assumere ')+(h==5?'una ':'un ')+low(T.n),'b'+h,'uff',0];
 const cu=E.top(s,1);if(E.open(s,6)&&E.afford(s,cu))return['Al Catasto puoi '+(cu==6?'assumere un ':'promuovere un ')+low(E.TIERS[cu].n),'b'+cu,'uff',1];
 if(E.canFile(s))return['Hai l’allegato della pratica: consegnalo','prb','mis'];
 if(s.coda<c.q&&s.moduli>=E.queueCost(s))return['Manca gente in coda: potenzia il numeratore','qbuy','uff',0];
 if(h&&s.u[h-1]<c.l)return[`Servono più ${low(E.TIERS[h-1].p)} per ${h==5?'una':'un'} ${low(T.n)}`,'b'+(h-1),'uff',0];
 return[s.moduli<c.m?'Accumula moduli: timbra o lascia lavorare l’ufficio':'La coda sta crescendo: intanto timbra','stamp']};
const mText=m=>({s:()=>`Apponi ${m[1]} timbri`,u:()=>`Arriva a ${f(m[1])} ${low(m[1]>1?E.TIERS[m[2]].p:E.TIERS[m[2]].n)}`,m:()=>`Produci ${f(m[1])} moduli dall’ultima riforma`,q:()=>`Porta il numeratore al livello ${m[1]}`,c:()=>`Concedi ${m[1]} ${m[1]>1?'condoni':'condono'} al Catasto`,g:()=>`Produci ${f(m[1])} planimetrie in tutto`,e:()=>`Evadi ${m[1]} ${m[1]>1?'circolari urgenti':'circolare urgente'}`,p:()=>`Archivia ${m[1]} ${m[1]>1?'pratiche speciali':'pratica speciale'}`,r:()=>`Completa ${m[1]} ${m[1]>1?'riforme':'riforma'}`})[m[0]]();
const mIco=m=>m[0]=='u'?face(Art.TIER[m[2]]):I({s:'timbro',m:'modulo',q:'coda',c:'plan',g:'plan',e:'busta',p:'missioni',r:'decreto'}[m[0]],34);

// Parti fisse: si costruiscono una volta, i numeri si aggiornano a parte
const build=()=>{
 $('i2').innerHTML=I('coda',30);$('gear').innerHTML=I('ruota',34);$('circ').innerHTML=I('busta',28);$('clk').firstChild.innerHTML=I('server',28);$('vid').firstChild.innerHTML=I('video',28);
 $('hint').firstChild.innerHTML=Art.portrait(Art.CARD.lentini);$('hint').lastChild.innerHTML=I('freccia',22);
 [['uff','ufficio'],['mis','missioni'],['fun','persone'],['rif','decreto']].forEach(([t,i])=>document.querySelector(`[data-t=${t}]`).firstChild.innerHTML=I(i,28));
 $('qs').innerHTML=I('coda',40);$('cds').innerHTML=I('plan',40);$('gc').innerHTML=Art.crest;$('dar').innerHTML=I('freccia',26);$('im1').innerHTML=I('lampo',34);$('im2').innerHTML=I('ore',34);
 all('.chiudi').forEach(b=>{b.innerHTML=I('chiudi',20);b.onclick=()=>b.closest('dialog').close()});
 $('evs').innerHTML=Art.server();$('advv').innerHTML=Art.spot();
 $('tiers').innerHTML=E.TIERS.map((t,i)=>`<div class="card lock" id="l${i}"><div><h3>${t.n}</h3><p class="sub">Si sblocca al grado ${E.RANKS[t.rank-1][0]}</p></div></div><div class="card tier" id="t${i}">${face(Art.TIER[i])}<div><div class="cnt" id="u${i}"></div><div class="nm" id="nm${i}"></div><div class="ml" id="o${i}"></div></div><button class="btn g buy" id="b${i}"><span></span><div class="costs"></div></button><div class="prod"><button class="go" id="go${i}"><i></i><span></span></button><small class="sca" id="sc${i}"></small><button class="dele" id="de${i}" aria-label="Delega ${low(t.p)}">${I('auto',18)}Delega</button></div></div>`).join('');
 E.TIERS.forEach((_,i)=>{$('go'+i).onclick=()=>{if(E.start(s,i))SFX.ok()};$('de'+i).onclick=()=>{s.auto[i]=!s.auto[i];toast(s.auto[i]?'Delega attiva: assume da sola, ma lentamente.':'Delega spenta.');save();draw()};$('b'+i).onclick=()=>{if(E.buy(s,i,count(i)))SFX.ok();draw()}});
 $('miss').innerHTML=[0,1,2].map(j=>`<div class="card mis" id="mi${j}"><div class="mico" id="mk${j}"></div><div><b id="mt${j}"></b><small id="mp${j}"></small></div><button class="btn v" id="mc${j}">Ritira</button><div class="bar"><i id="mb${j}"></i></div></div>`).join('');
 [0,1,2].forEach(j=>$('mc'+j).onclick=()=>{const r=E.claim(s,j);if(!r)return;save();drawCards();drawLog();buzz(r.up?[40,60,90]:25);if(r.up){SFX.festa();pickCard()}else{SFX.premio();showGot('Missione agli atti','Hai ottenuto due nomine.',r.got)}draw()});
 $('evu').innerHTML=C.UP.map((u,i)=>`<div class="riga"><div>${u.n}<small>${u.d}. <span id="evl${i}"></span></small></div><button class="btn g" id="evu${i}"></button></div>`).join('');C.UP.forEach((_,i)=>$('evu'+i).onclick=()=>{if(C.upgrade(s,i)){SFX.ok();save();drawEv()}});
 $('evg').innerHTML=C.GOALS.map((g,i)=>`<div class="riga" id="evg${i}"><span>${g.t}</span><b id="evgs${i}"></b></div>`).join('')};
const setO=o=>{ofi=E.open(s,6)?o:0;press('[data-o]',b=>+b.dataset.o==ofi);sc='';draw()};
const count=i=>qty=='max'?E.afford(s,i,true):+qty;
const drawCards=()=>{$('fn').textContent=`${E.CARDS.filter(c=>s.cards[c.id]).length} su ${E.CARDS.length}`;
 $('cards').innerHTML=E.CARDS.map(c=>{const n=s.cards[c.id]||0,l=E.lvl(s,c.id),b=n?2**(l-1):0,at=`data-f="${c.id}"`;return n?cdHtml(c,`<div class="bar"><i style="clip-path:${pieno((n-b)/(2**l-b))}"></i><em>${n}/${2**l}</em></div>`,'button',at):`<button class="cd no" ${at}>${face()}<b>${c.n}</b><small>${E.RARITY[c.r]}</small></button>`}).join('');
 all('[data-f]').forEach(b=>b.onclick=()=>{const c=E.CARDS.find(x=>x.id==b.dataset.f),n=s.cards[c.id]||0,l=E.lvl(s,c.id);ask(c.n,`<div class="eroe">${n?Art.portrait(Art.CARD[c.id]):Art.vuota}</div><p><b>${E.RARITY[c.r]}${n?`, livello ${l}`:''}</b></p><p>${c.d}.</p><p class="sub">${n?`${n} copie. Sale di livello a ${2**l}.`:c.ev?'Si ottiene solo dal Click Day.':'Non ancora nominato: arriva da missioni, pratiche e promozioni.'}</p>`,[['Chiudi']])})};
const drawLog=()=>$('logt').innerHTML=s.log.map(l=>`<tr><td>${E.rankName(l[0])}</td><td>${(l[1]/60).toFixed(1).replace('.',',')}</td></tr>`).join('')||'<tr><td colspan="2">Ancora nessuno</td></tr>';
const drawStat=()=>$('stat').innerHTML=[['Timbri apposti',f(s.stamps)],['Riforme',s.reforms],['Decreti in vigore',s.decreti],['Pratiche archiviate',s.arch],['Condoni concessi',s.cond],['Click Day completati',s.evWins],['Cittadini soddisfatti',0]].map(([a,b],i)=>`<div class="riga"${i?'':' style="border:0"'}><span>${a}</span><b>${b}</b></div>`).join('');

// Click Day
const long=ms=>{const m=Math.max(1,Math.ceil(ms/6e4)),d=Math.floor(m/1440),h=Math.floor(m%1440/60);return d?d+' g '+h+' h':h?h+' h '+m%60+' min':m+' min'};
const ZN=['Portale stabile','Portale lento','Portale instabile','Portale in fiamme'],LED=['#8fcfa6','#efe448','#ffa14f','#cf2038'];
let evHold=0,evCrash=0,evMsg='';const evStop=()=>{clearInterval(evHold);evHold=0};
const evWon=w=>{if(!w.length)return;SFX.premio();toast('Traguardo: '+w.map(x=>x.t+(x.got.length?' ('+gotText(x.got).slice(0,-1)+')':'')).join('; ')+'.');drawCards();save()};
const drawEv=()=>{const now=Date.now();C.sync(s,now);const e=s.ev,on=C.active(s,now),open=s.rank>=C.RANK;$('clk').hidden=!open;if(!open){$('evopen').disabled=$('evtok').disabled=true;set($('evt'),'Si sblocca al grado '+E.rankName(C.RANK)+'.');return}
 $('clk').classList.toggle('r',on);set($('clkb'),on&&e.tok?e.tok+'':'');$('evopen').disabled=false;$('evtok').disabled=!on;
 if($('tst').open)set($('evt'),e?`${on?'Edizione aperta, chiude tra '+long(e.end-now):'Ultima edizione chiusa'}. Accessi usati ${e.runs}, crolli ${e.crash}, domande ${f(e.total)}.`:'Nessuna edizione finora.');
 if(!$('evd').open)return;const g=on&&C.GOALS[e.goal],w=C.slot(now),r=e&&e.run;$('evrun').hidden=!r;$('evhome').hidden=!!r;set($('evx'),r?'Lascia':'Esci');
 const z=r?(r.down>0?3:C.zone(r)):0;$('fire').toggleAttribute('hidden',!(r&&r.down>0));$('smoke').toggleAttribute('hidden',!(r&&z>=2&&r.down<=0));$('leds').setAttribute('fill',LED[z]);$('evs').classList.toggle('trema',!!r&&z==3);
 if(r){set($('evst'),r.down>0?'Portale crollato: bozze perse':r.busy>0?'Protocollo in corso…':ZN[z]+(C.risk(r)>0?': può crollare':''));$('evl').style.clipPath=pieno(r.down>0?1:Math.min(1,r.load/100));
  set($('evdr'),f(r.draft));set($('evgt'),f(r.got));set($('evtm'),Math.ceil(r.t)+' s');const no=r.down>0||r.busy>0;$('evsend').disabled=no;$('evbank').disabled=no||!r.draft;
  set($('evv'),r.down>0?'Riavvio…':'+'+f((1+e.lv[0])*C.mult(r))+' domande');set($('evbk'),r.draft?'Salva '+f(r.draft):'Nessuna bozza');return}
 set($('ck1'),on?`Aperto ancora per ${long(e.end-now)}.`:`Il portale riapre tra ${long(w.next-now)}, venerdì alle 12.`);$('ckb').style.clipPath=pieno(g?Math.min(1,e.total/g.at):on?1:0);
 set($('evi'),evMsg||(!on?(e?`Ultima edizione: ${f(e.total)} domande, ${e.goal} traguardi su ${C.GOALS.length}.`:'Tre giorni, un solo server, premi esclusivi.'):g?`${f(e.total)} domande su ${f(g.at)}. Prossimo premio: ${g.t}.`:'Tutti i traguardi raggiunti.'));
 set($('evin'),!on?'Portale chiuso':e.tok?`Entra (${e.tok} su ${C.TOK} accessi)`:'Accessi esauriti');$('evin').disabled=!on||!e.tok;
 set($('evn'),!on?'':e.tok<C.TOK?`Nuovo accesso tra ${long(C.nextTok(s,now))}. Si ricaricano anche a gioco chiuso.`:'Ogni accesso dura 45 secondi.');
 set($('evbal'),e?`Da spendere: ${f(e.bal)} domande. Spenderle non fa perdere i traguardi.`:'Disponibili a portale aperto.');
 C.UP.forEach((u,i)=>{const l=e?e.lv[i]:0,m=l>=u.max,c=e?C.upCost(s,i):u.c,b=$('evu'+i);set($('evl'+i),`Livello ${l} su ${u.max}`);set(b,m?'Al massimo':f(c));b.disabled=!on||m||e.bal<c});
 C.GOALS.forEach((x,i)=>{const ok=e&&i<e.goal;$('evg'+i).classList.toggle('done',!!ok);set($('evgs'+i),ok?'Ottenuto':f(x.at))})};
const evEnd=x=>{evStop();evWon(x.won);evMsg=x.got?`Accesso chiuso: ${f(x.got)} domande protocollate.`:'Nessuna domanda protocollata. Protocolla quando il portale diventa instabile.';save();drawEv();$('evd').scrollTop=0};
const evSend=()=>{const v=C.send(s);if(v<0){evStop();SFX.crollo();buzz(120);if(++evCrash%3==2)toast('Consiglio: protocolla prima che il portale vada in fiamme.')}else if(v)SFX.timbro();drawEv()};
const openEv=()=>{C.sync(s,Date.now());evMsg='';if(!$('evd').open)$('evd').showModal();$('evd').scrollTop=0;drawEv()};
const closeEv=()=>{evStop();if(s.ev&&s.ev.run){s.ev.run.t=0;const x=C.step(s,0);if(x)evEnd(x);return}$('evd').close()};

// Premi con video simulato
const ADN={turbo:'Doppia velocità',skip:'Salta 10 minuti'};let adOn=null,adLen=30,adSeen=0;
const drawAds=()=>{const L=s.adLog,n=x=>L.filter(l=>l[2]==x).length;set($('adsum'),L.length?`${L.length} avviati, ${n(1)} visti fino in fondo, ${n(0)} chiusi prima.`:'Nessun video avviato finora.');
 $('adt').innerHTML=L.slice(-20).reverse().map(l=>`<tr><td>${ADN[l[0]]}</td><td>${(l[1]/60).toFixed(1).replace('.',',')}</td><td>${l[2]?'Visto':'Chiuso'}</td></tr>`).join('')};
const openAd=k=>{if(adOn||!E.adReady(s,k))return;$('bon').close();adOn={k,t:0};const p=SPOT[adSeen++%SPOT.length];set($('advt'),p[0]);set($('advd'),p[1]);stepAd(0);$('adv').showModal()};
const endAd=()=>{if(!adOn)return;const {k,t}=adOn,ok=t>=adLen;adOn=null;$('adv').close();s.adLog.push([k,Math.round(s.played),ok?1:0]);
 if(ok){SFX.premio();const r=E.adReward(s,k);toast(k=='turbo'?'Doppia velocità per 5 minuti.':`Saltati 10 minuti: +${f(r.m)} moduli${r.g>=1?`, +${f(r.g)} planimetrie`:''} e +${f(r.q)} cittadini in coda.`)}else toast('Video chiuso prima della fine: nessun premio.');save();drawAds();draw()};
const stepAd=dt=>{if(!adOn)return;if(!document.hidden)adOn.t+=Math.min(dt,1);const l=Math.ceil(adLen-adOn.t),ok=l<=0;$('advb').style.clipPath=pieno(Math.min(1,adOn.t/adLen));$('advx').className=ok?'btn g':'btn';
 set($('advs'),ok?'Premio pronto.':'Il gioco è in pausa. Premio tra '+l+' s.');set($('advx'),ok?'Ritira il premio':'Chiudi e rinuncia')};

// Scena: cambia con ufficio e grado, si riempie con coda e risorse
let sc='',qn=-1,pn=-1,ml=[],lookEl=null;
const drawScene=()=>{const lv=Math.min(4,Math.floor((s.rank-1)/2)),k=ofi+'-'+lv;if(k!=sc){sc=k;$('scene').innerHTML=Art.scene(ofi,lv);qn=pn=-1}
 const q=Math.min(6,Math.floor(Math.log2((ofi?s.fila:s.coda)+1)*.55)),p=Math.min(12,Math.floor(Math.log10((ofi?s.plan:s.moduli)+1)));if(q!=qn){qn=q;$('queue').innerHTML=Art.queue(q)}if(p!=pn){pn=p;$('pile').innerHTML=Art.pile(p)}};
const cst=(i,v,no)=>`<span class="${no?'no':''}">${i}${f(v)}</span>`,mini=i=>`<span class="mini">${Art.portrait(Art.TIER[i])}</span>`;
const eta=(need,have,r)=>need<=have?0:r>0?(need-have)/r:Infinity;
const draw=()=>{
 const X2=s.turbo>0?2:1,rm=E.rate(s),rp=E.rateP(s),cat=E.open(s,6),now=Date.now();if(!cat)ofi=0;
 html($('i1'),I(ofi?'plan':'modulo',30));set($('etm'),ofi?'Planimetrie':'Moduli');set($('mod'),f(ofi?s.plan:s.moduli));set($('modr'),'+'+f((ofi?rp:rm)*X2)+'/s');set($('cod'),f(ofi?s.fila:s.coda));set($('codr'),'+'+f(E.share(s,ofi)*X2)+'/s');set($('sv'),'+'+f(E.stampValue(s,ofi)));
 set($('bonus'),[s.turbo>0&&'Velocità ×2, '+dur(s.turbo),s.boost>0&&'Moduli ×3, '+dur(Math.ceil(s.boost))].filter(Boolean).join(' · '));
 set($('gn'),s.rank+'');set($('gt'),E.rankName(s.rank));[...$('gp').children].forEach((e,j)=>e.className=s.claimed[j]?'on':'');
 const ready=s.done.filter((d,j)=>d&&!s.claimed[j]).length+(E.canFile(s)?1:0),g=E.reformGain(s);set($('bm'),ready?ready+'':'');set($('br'),g?'+'+g:'');$('circ').hidden=!evOn;
 const av=['turbo','skip'].filter(k=>E.adReady(s,k)).length;$('vid').hidden=!E.adOpen(s,'turbo');set($('vidb'),av?av+'':'');
 if(tab=='uff'){$('offs').hidden=!cat;$('uffh').hidden=cat;set($('qty'),qty=='max'?'Assumi Max':'Assumi ×'+qty);$('catb').hidden=!ofi;$('numb').hidden=!!ofi;
  E.TIERS.forEach((t,i)=>{const o=E.open(s,i),O=E.off(i),here=O==ofi;$('t'+i).hidden=!o||!here;$('l'+i).hidden=!here||o||(i>0&&!E.open(s,i-1));if(!o||!here)return;
   const PR=x=>`+${f(x)} ${f(x)=='1'?(i==0?'modulo':i==6?'planimetria':low(E.TIERS[i-1].n)):t.make} ogni ${E.cycle(s,i).toFixed(1).replace('.',',')}\u00a0s`,cash=E.purse(s,i),fila=O?s.fila:s.coda,a=E.isAuto(s,i),c=E.cost(s,i),k=Math.max(1,count(i)),cm=E.costM(s,i,k),b=$('b'+i),n=E.miles(s,i),go=$('go'+i);
   set($('u'+i),f(s.u[i]));set($('nm'+i),Math.floor(s.u[i])==1?t.n:t.p);
   set($('o'+i),a?PR(s.u[i]*E.outOf(s,i)):`Da solo tra ${E.AUTO-s.bought[i]} assunzioni`);set($('sc'+i),!a?'':n<E.MILE.length?`×1,5 a ${f(E.MILE[n])}`:'');go.classList.toggle('fine',a);
   if(ml[i]!==undefined&&n>ml[i]){SFX.premio();toast(`Scatto di anzianità: ${low(t.p)} ×1,5`)}ml[i]=n;
   $('de'+i).hidden=!E.canDelegate(s,i);$('de'+i).setAttribute('aria-pressed',!!s.auto[i]);
   const tap=!a&&s.u[i]>=1&&!s.run[i];go.classList.toggle('tap',tap);go.firstChild.style.clipPath=pieno(!a?s.prog[i]:n<E.MILE.length?s.bought[i]/E.MILE[n]:1);
   set(go.lastChild,a?'':tap?'Tocca per avviare':s.u[i]<1?`Produce ${t.make}`:PR(s.u[i]*E.outOf(s,i)));
   const no=E.afford(s,i)<k,L=c.l&&s.u[i-1]<c.l*k,w=L?Infinity:Math.max(eta(cm,cash,(O?rp:rm)*X2),eta(c.q*k,fila,E.share(s,O)*X2));b.disabled=no;
   set(b.children[0],no&&w>0&&w<36000?'Tra '+dur(Math.max(1,w)):(c.l?'Promuovi ':'Assumi ')+f(k));html(b.children[1],cst(I(O?'plan':'modulo',17),cm,cash<cm)+cst(I('coda',18),c.q*k,fila<c.q*k)+(c.l?cst(mini(i-1),c.l*k,L):''))});
  set($('ql'),s.qlv+'');const qc=E.queueCost(s),w=eta(qc,s.moduli,rm*X2);html($('qbuy'),`${w>0&&w<36000?'Tra '+dur(Math.max(1,w)):'Potenzia'}<div class="costs">${cst(I('modulo',17),qc,w>0)}</div>`);$('qbuy').disabled=w>0;
  if(ofi){press('[data-s]',b=>+b.dataset.s==s.split);set($('cdt'),`+20% a tutta l’Anagrafe. Concessi ${s.cond}, ora ×${f(E.condMult(s))}.`);const cc=E.condCost(s),z=eta(cc,s.plan,rp*X2);html($('cdb'),`${z>0&&z<36000?'Tra '+dur(Math.max(1,z)):'Concedi'}<div class="costs">${cst(I('plan',17),cc,z>0)}</div>`);$('cdb').disabled=z>0}}
 if(tab=='mis'){set($('rank'),E.rankName(s.rank));set($('rnext'),'Tre missioni per diventare '+E.rankName(s.rank+1)+'. Ognuna vale due nomine.');
  E.missions(s).forEach((m,j)=>{const v=Math.min(m[1],E.progress(s,m));html($('mk'+j),mIco(m));set($('mt'+j),mText(m));set($('mp'+j),s.claimed[j]?'Agli atti':s.done[j]?'Completata':f(v)+' su '+f(m[1]));$('mb'+j).style.clipPath=pieno(s.done[j]?1:v/m[1]);$('mc'+j).hidden=!s.done[j]||s.claimed[j];$('mi'+j).classList.toggle('fatta',s.claimed[j])});
  const p=s.pr;$('prat').hidden=s.rank<2;$('prs').hidden=$('prb').hidden=!p;if(!p){set($('prt'),'Prossima pratica');set($('prd'),'È stata spedita per posta interna. Arriva tra '+dur(Math.max(1,s.prAt-s.played))+'.')}else{const P=PRAT[s.arch%PRAT.length],have={m:s.moduli,q:s.coda,g:s.plan}[p.kind],inc={m:rm,q:E.share(s,0),g:rp}[p.kind],K={m:'moduli',q:'cittadini in coda',g:'planimetrie'}[p.kind],ok=E.canFile(s),w=eta(p.need,have,inc*X2);
   set($('prt'),P[0]);if($('prs').children.length!=p.steps)$('prs').innerHTML='<i></i>'.repeat(p.steps);[...$('prs').children].forEach((e,k)=>e.className=k<p.step?'on':'');set($('prd'),(p.step?'Manca un allegato: ':'Per cominciare serve ')+P[p.step+1]+'.');
   set($('prb'),ok?`Consegna ${f(p.need)} ${K}`:`${f(have)} su ${f(p.need)} ${K}${w<36000?', tra '+dur(Math.max(1,w)):''}`);$('prb').disabled=!ok}
  set($('prn'),`Una pratica archiviata vale una nomina e +10% di moduli per sempre. Bonus attuale: +${s.arch*10}%.`)}
 if(tab=='rif'){set($('dmul'),'×'+f(E.reformMult(s.decreti)));set($('dnew'),'×'+f(E.reformMult(s.decreti+g)));$('reform').disabled=!g;set($('reform'),g?`Riforma: +${g} ${g>1?'decreti':'decreto'}`:'Non ancora disponibile');
  set($('dnote'),s.rank<E.REFORM_RANK?'Si sblocca al grado '+E.RANKS[E.REFORM_RANK-1][0]+'.':g?'Riparti da capo, ma ogni decreto aumenta i moduli del 50%.':'Produci più moduli per ottenere nuovi decreti.')}
 if($('bon').open)for(const k in ADN){const r=E.adReady(s,k),on=k=='turbo'&&s.turbo>0;$('adr-'+k).hidden=!E.adOpen(s,k);$('ad-'+k).disabled=!r;set($('ad-'+k),r?'Guarda':on?'Attiva':dur(Math.max(1,s.adNext[k]-s.played)));set($('ad-'+k+'-t'),on?'Ancora '+dur(s.turbo)+'.':k=='turbo'?'Tutto l’ufficio al doppio per 5 minuti.':'Subito 10 minuti di lavoro.')}
 if($('tst').open)set($('tm'),dur(s.played));
 // Il consiglio illumina l'elemento da toccare; nei primi gradi lampeggia
 const H=hint();set($('htx'),H[0]);const el=H[2]&&(H[2]!=tab||(H[3]!==undefined&&H[3]!=ofi))?(H[2]!=tab?document.querySelector(`[data-t=${H[2]}]`):document.querySelector(`[data-o="${H[3]}"]`)):$(H[1]),L=begun&&s.rank<4&&!s.choice?el:null;
 if(L!=lookEl){if(lookEl)lookEl.classList.remove('look');if(L)L.classList.add('look');lookEl=L}
 $('hint').onclick=()=>{if(s.choice)return pickCard();if(H[1]=='circ')return $('circ').click();if(H[1]=='clk')return openEv();if(H[2])go(H[2]);if(H[3]!==undefined)setO(H[3]);const e=$(H[1]);if(e&&$('pan').contains(e))e.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
 drawEv();drawScene()};
const go=t=>{const ch=t!=tab;tab=t;all('[data-t]').forEach(b=>{b.dataset.t==t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');$(b.dataset.t).hidden=b.dataset.t!=t});if(ch)$('pan').scrollTop=0;draw()};

// Comandi
all('[data-t]').forEach(b=>b.onclick=()=>go(b.dataset.t));all('[data-o]').forEach(b=>b.onclick=()=>setO(+b.dataset.o));all('[data-s]').forEach(b=>b.onclick=()=>{s.split=+b.dataset.s;save();draw()});
$('qty').onclick=()=>{qty={1:'10',10:'max',max:'1'}[qty];draw()};$('grado').onclick=e=>{e.stopPropagation();go('mis')};
const setV=v=>{speed=v;press('[data-v]',b=>+b.dataset.v==v)},setA=v=>{adLen=v;press('[data-a]',b=>+b.dataset.a==v)};all('[data-v]').forEach(b=>b.onclick=()=>setV(+b.dataset.v));all('[data-a]').forEach(b=>b.onclick=()=>setA(+b.dataset.a));
const IMP=['VISTO','EVASO','FORSE','COPIA','RESPINTO','IN ATTESA','URGENTE?','NON QUI'];let impN=0;
const hit=()=>{SFX.timbro();const m=document.createElement('span');m.className='imp';m.textContent=IMP[impN++%IMP.length];m.style.cssText=`left:${[16,40,27][impN%3]+Math.random()*8}%;top:${[42,34,72][impN%3]+Math.random()*10}%;--r:${Math.random()*44-22}deg`;$('stage').append(m);setTimeout(()=>m.remove(),1800);const M=$('stage').querySelectorAll('.imp');if(M.length>1)M[0].remove();const v=E.stamp(s,ofi),p=document.createElement('span'),a=$('arm');p.className='pop';p.textContent='+'+f(v);p.style.cssText=`--dx:${Math.random()*90-60}px;--r:${Math.random()*24-12}deg`;$('stamp').append(p);setTimeout(()=>p.remove(),850);for(const[e,c]of[[a,'hit'],[$('r1'),'pulse']]){e.classList.remove(c);e.getBoundingClientRect();e.classList.add(c)}draw()};
let hold=0;const stop=()=>{clearInterval(hold);hold=0};$('stamp').onclick=hit;$('stage').onclick=e=>{if(!e.target.closest('button'))hit()};
$('stamp').onpointerdown=()=>{stop();let n=0;hold=setInterval(()=>{if(++n>2)hit()},180)};for(const e of['pointerup','pointercancel','blur'])addEventListener(e,()=>{stop();evStop()});$('stamp').onpointerleave=stop;$('stamp').oncontextmenu=$('evsend').oncontextmenu=e=>e.preventDefault();
$('prb').onclick=()=>{const n=s.arch,r=E.file(s);if(!r)return;SFX.timbro();if(r.end){SFX.premio();drawCards();showGot('Pratica archiviata',`${PRAT[n%PRAT.length][0]}: chiusa per decorrenza dei termini.`,r.got)}else toast('Allegato accettato. Ne serve un altro.');save();draw()};
$('cdb').onclick=()=>{if(E.buyCond(s)){SFX.premio();toast('Condono concesso: l’Anagrafe produce il 20% in più.');save();draw()}};$('qbuy').onclick=()=>{if(E.buyQueue(s))SFX.ok();draw()};
$('circ').onclick=()=>{const c=CIRC[s.events%CIRC.length],R=k=>()=>{evOn=false;nextEv=s.played+90;s.events++;if(k=='m')E.add(s,Math.max(20,E.rate(s)*90));if(k=='q')s.coda+=E.queueRate(s)*120;if(k=='b')s.boost=30;
  if(k=='c'){const g=E.draw(s,1);drawCards();showGot('Nomina firmata','Un nuovo atto entra in archivio.',g)}else toast('Circolare evasa: '+RT[k]+'.');SFX.premio();E.check(s);save();draw()};
 ask(c[0],`<p>${c[1]}</p><div class="due" style="margin-top:18px">${[c[2],c[3]].map((o,i)=>`<button class="btn p" data-r="${i}" style="display:grid;gap:8px;justify-items:center;align-content:start;padding:14px 8px 18px"><span>${I({m:'modulo',q:'coda',b:'lampo',c:'persone'}[o[1]],40)}</span>${o[0]}<small style="font-size:16px;color:var(--testo2)">${RT[o[1]][0].toUpperCase()+RT[o[1]].slice(1)}</small></button>`).join('')}</div>`,[]);
 all('[data-r]').forEach(b=>b.onclick=()=>{$('dlg').close();R([c[2],c[3]][+b.dataset.r][1])()})};
$('reform').onclick=()=>ask('Riformare tutto?',`<p>Il moltiplicatore passa da ×${f(E.reformMult(s.decreti))} a <b>×${f(E.reformMult(s.decreti+E.reformGain(s)))}</b> e riparti con ${1+5*(s.reforms+1)} impiegati.</p><p>Moduli, coda, numeratore e personale dell’Anagrafe si azzerano.</p>`,[['Firma la riforma',()=>{E.reform(s);SFX.festa();ml=[];save();setO(0);go('uff');ask('Riforma approvata',`<p>Da oggi si chiama</p><h2 style="color:var(--rosso);margin-top:12px">${NAMES[s.reforms%NAMES.length]}</h2><p>La coda resta la stessa.</p>`,[['Torna al lavoro']])},'r'],['Rinvia']]);
$('gear').onclick=()=>{drawStat();$('opz').showModal()};const setS=v=>{snd=v;set($('snd'),v?'Attivi':'Spenti');$('snd').className=v?'btn v':'btn p';try{localStorage.setItem(KEY+'-suono',v?'sì':'no')}catch(e){}};$('snd').onclick=()=>{setS(!snd);SFX.ok()};
$('aiuto').onclick=()=>{$('opz').close();ask('Come si gioca','<p><b>Timbra</b> per produrre moduli. Puoi tenere premuto.</p><p><b>Assumi</b> i cittadini in coda e promuovili: ogni livello produce quello sotto.</p><p><b>Completa le missioni</b> per salire di grado e ottenere funzionari.</p><p><b>Riforma</b> dal quinto grado: riparti da capo, ma produci molto di più.</p>',[['Chiaro. Più o meno']])};
$('wipe').onclick=()=>{$('opz').close();ask('Cancellare la partita?','<p>Si perde tutto, compresi i funzionari. Non si può annullare.</p>',[['Annulla'],['Cancella tutto',()=>{s=E.fresh();ml=[];evOn=false;nextEv=60;qty='1';save();drawCards();drawLog();drawAds();setO(0);go('uff');intro()},'r']])};
let vt=0;$('ver').onclick=()=>{if(++vt>=5){vt=0;$('opz').close();$('tst').showModal();draw()}};
$('clk').onclick=openEv;$('vid').onclick=()=>{$('bon').showModal();draw()};for(const k in ADN)$('ad-'+k).onclick=()=>openAd(k);$('advx').onclick=endAd;$('adv').oncancel=e=>{e.preventDefault();endAd()};
$('evx').onclick=closeEv;$('evd').oncancel=e=>{e.preventDefault();closeEv()};$('evin').onclick=()=>{evMsg='';if(C.enter(s,Date.now())){save();drawEv();$('evd').scrollTop=0}};
$('evsend').onclick=evSend;$('evsend').onpointerdown=()=>{evStop();let n=0;evHold=setInterval(()=>{if(++n>1)evSend()},200)};$('evsend').onpointerleave=evStop;$('evbank').onclick=()=>{evStop();SFX.ok();evWon(C.bank(s));drawEv()};
$('evopen').onclick=()=>{const go2=()=>{$('tst').close();C.trial(s,Date.now());save();draw();openEv()};if(C.active(s,Date.now())&&s.ev.runs)ask('Aprire una nuova edizione?','<p>L’edizione in corso si chiude e i suoi progressi si azzerano. I premi già ottenuti restano.</p>',[['Annulla'],['Apri la nuova',go2]]);else go2()};$('evtok').onclick=()=>{s.ev.tok=C.TOK;save();draw()};

// Avvio
const intro=()=>ask('Primo giorno di servizio',`<div class="eroe">${Art.portrait(Art.CARD.lentini)}</div><p>Sono Lentini, l’usciere. Qui si producono moduli. A cosa servano, è riservato.</p><p>Timbra, assumi chi è in coda e fai carriera.</p>`,[['Prendo servizio']]);
const away=sec=>{const r=E.offline(s,sec);C.sync(s,Date.now());if(r&&(r.m>=1||r.q>=1))ask('Bentornato in ufficio',`<p>In ${dur(r.sec)} di assenza, a metà ritmo:</p><div class="nums" style="grid-template-columns:repeat(${r.g>=1?3:2},1fr)"><div>${I('modulo',32)}<b>+${f(r.m)}</b><small>moduli</small></div><div>${I('coda',32)}<b>+${f(r.q)}</b><small>in coda</small></div>${r.g>=1?`<div>${I('plan',32)}<b>+${f(r.g)}</b><small>planimetrie</small></div>`:''}</div>${C.active(s,Date.now())&&s.ev.tok?`<p><b>Click Day aperto:</b> hai ${s.ev.tok} ${s.ev.tok>1?'accessi pronti':'accesso pronto'}.</p>`:''}<p class="sub">L’ufficio lavora da solo per 8 ore al massimo.</p>`,[['Riprendi servizio']])};
const begin=()=>{if(begun)return;begun=true;$('splash').classList.add('via');setTimeout(()=>$('splash').remove(),500);
 if(s.ev&&s.ev.run)openEv();else if(s.choice)pickCard();else if(s.last)away((Date.now()-s.last)/1000);else intro();
 let t0=Date.now(),n=0;
 setInterval(()=>{const now=Date.now(),dt=(now-t0)/1000;t0=now;if(s.ev&&s.ev.run&&$('evd').open&&!document.hidden){const x=C.step(s,Math.min(dt,1));if(x)evEnd(x)}
  if(adOn)stepAd(dt);else if(dt>30)away(dt);else{const k=Math.max(1,Math.ceil(dt*speed/.5));for(let j=0;j<k;j++)E.tick(s,dt*speed/k)}
  if(!evOn&&s.played>nextEv&&s.rank>1)evOn=true;draw();n++;if(n%50==0)save();if(n%450==0&&s.stamps>10)news(NEWS[Math.floor(Math.random()*NEWS.length)])},100);
 addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>document.hidden&&save());save()};
const start=d=>{let o=d&&d.s;const hot=!!o;if(!o)try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}
 if(o&&o.v===1)s=E.migrate(o);$('splash').querySelector('.crest').innerHTML=Art.crest;$('splash').querySelector('.fila svg').innerHTML=Art.queue(7);$('play').textContent=s.last?'Riprendi servizio':'Firma e gioca';$('play').onclick=begin;
 build();drawCards();drawLog();drawAds();setA(30);setV(1);setS(snd);setO(0);go('uff');nextEv=s.played+60;if(hot)begin()};
const h=window.claude&&window.claude.hot;
if(h&&h.snapshot)h.snapshot(()=>({s:begun?{...s,last:Date.now()}:s}));
if(h&&h.ready)h.ready(start);else start(h&&h.data||{});
}
