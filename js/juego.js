/* ======================= ESTADO ======================= */
let G=null,busy=false,cpuTimer=null;
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>(n<0?'−':'')+Math.abs(n).toLocaleString('es-ES')+'€';
const P=()=>G.players[G.cur];
const has=(pi,k)=>G.players[pi].crew===k;
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function log(m){G.log.unshift(m);if(G.log.length>200)G.log.pop()}
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(G))}catch(e){}}

function newGame(seats,goal){
  G={players:seats.map((s,i)=>({name:s.name,cpu:s.cpu,crew:s.crew,net:s.net||null,seat:i,col:COLORS[i],money:1500,pos:0,jail:false,jailTurns:0,cards:[],ingots:0,out:false,debtTo:-1})),
     id:Math.random().toString(36).slice(2),cur:0,props:{},dbl:0,canRoll:true,pendingBuy:null,dice:[3,4],over:false,goal,ingots:Array(40).fill(false),
     decks:{chance:shuffle([...CHANCE.keys()]),chest:shuffle([...CHEST.keys()])},log:[]};
  SP.forEach((s,i)=>{if(s.p)G.props[i]={o:-1,h:0,m:false}});
  shuffle(Object.keys(G.props).map(Number)).slice(0,INGOTS).forEach(i=>G.ingots[i]=true);
  log(`Empieza la partida${goal?` (gana quien junte ${goal} lingotes)`:''}. Turno de ${P().name}.`);
  render();
}

/* ======================= REGLAS ======================= */
const groupIdx=g=>SP.map((s,i)=>s.g===g?i:-1).filter(i=>i>=0);
const ownsGroup=(pi,g)=>groupIdx(g).every(i=>G.props[i].o===pi);
const countType=(pi,t)=>SP.reduce((c,s,i)=>c+(s.t===t&&G.props[i].o===pi&&!G.props[i].m?1:0),0);
const buyPrice=(pi,i)=>has(pi,'labia')?Math.round(SP[i].p*.9):SP[i].p;
const houseCost=(pi,i)=>has(pi,'mecanica')?Math.round(SP[i].h*.8):SP[i].h;
const bail=pi=>has(pi,'cerrajera')?20:50;
const ingotValue=pi=>has(pi,'topo')?150:100;
const goSalary=pi=>has(pi,'estratega')?250:200;

function rentFor(i,dice,special){
  const s=SP[i],pr=G.props[i];
  if(pr.m)return 0;
  if(s.t==='prop')return pr.h>0?s.r[pr.h]:s.r[0]*(ownsGroup(pr.o,s.g)?2:1);
  if(s.t==='st')return 25*2**(countType(pr.o,'st')-1)*(special==='double'?2:1);
  if(s.t==='ut')return dice*(special==='ten'||countType(pr.o,'ut')===2?10:4);
  return 0;
}
function pay(pi,amt,to){
  const p=G.players[pi];p.money-=amt;
  if(to>=0)G.players[to].money+=amt;
  if(p.money<0){p.debtTo=to;log(`⚠️ ${p.name} debe ${money(-p.money)}. Tiene que vender o hipotecar, o declararse en bancarrota.`)}
}
const gain=(pi,amt)=>{G.players[pi].money+=amt};
function sendJail(){const p=P();p.pos=10;p.jail=true;p.jailTurns=0;G.canRoll=false;G.dbl=0}

function canBuild(i){const s=SP[i],pr=G.props[i];if(s.t!=='prop'||pr.o<0||pr.m||pr.h>=5)return false;
  const gi=groupIdx(s.g);if(!ownsGroup(pr.o,s.g)||gi.some(k=>G.props[k].m))return false;
  return pr.h<=Math.min(...gi.map(k=>G.props[k].h))&&G.players[pr.o].money>=houseCost(pr.o,i)}
function canSell(i){const s=SP[i],pr=G.props[i];if(s.t!=='prop'||pr.h===0)return false;
  return pr.h>=Math.max(...groupIdx(s.g).map(k=>G.props[k].h))}
function canMortgage(i){const s=SP[i],pr=G.props[i];if(pr.m||pr.o<0)return false;
  return s.t!=='prop'||groupIdx(s.g).every(k=>G.props[k].h===0)}
const unmortgageCost=i=>Math.ceil(SP[i].p/2*1.1);
function build(i){const pr=G.props[i],p=G.players[pr.o];p.money-=houseCost(pr.o,i);pr.h++;log(`${p.name} construye ${pr.h===5?'un hotel':'una casa'} en ${SP[i].n}.`)}
function sellHouse(i){const pr=G.props[i],p=G.players[pr.o];p.money+=SP[i].h/2;pr.h--;log(`${p.name} vende una construcción de ${SP[i].n}.`)}
function mortgage(i){const pr=G.props[i],p=G.players[pr.o];p.money+=SP[i].p/2;pr.m=true;log(`${p.name} hipoteca ${SP[i].n}.`)}
function unmortgage(i){const pr=G.props[i],p=G.players[pr.o];p.money-=unmortgageCost(i);pr.m=false;log(`${p.name} deshipoteca ${SP[i].n}.`)}

/* ---------- Lingotes ---------- */
function giveIngot(pi){const p=G.players[pi];p.ingots++;toast(`¡Lingote de oro para ${p.name}!`,'gold');
  if(G.goal&&p.ingots>=G.goal){log(`🏆 ¡${p.name} reúne ${G.goal} lingotes!`);win(pi);return true}return false}
function sellIngot(pi){const p=G.players[pi];if(p.ingots<1)return;p.ingots--;const v=ingotValue(pi);p.money+=v;
  log(`${p.name} vende un lingote al banco por ${money(v)}.`);
  const free=Object.keys(G.props).map(Number).filter(i=>!G.ingots[i]&&!G.players.some(q=>q.pos===i));
  if(free.length)G.ingots[free[Math.floor(Math.random()*free.length)]]=true;}

/* ======================= TURNO ======================= */
function roll(){
  if(busy||!G.canRoll||G.over)return;
  busy=true;renderControls();
  G.dice=[1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6)];G.rolled=true;
  spinDice();netEmit({t:'dice',dice:G.dice});
  setTimeout(()=>{busy=false;afterRoll()},1150);
}
function afterRoll(){
  const p=P(),[d1,d2]=G.dice,dbl=d1===d2,sum=d1+d2;
  log(`${p.name} saca ${d1} y ${d2}${dbl?' (¡dobles!)':''}.`);
  if(p.jail){
    G.canRoll=false;
    if(dbl){p.jail=false;log(`${p.name} sale del calabozo.`);return go(sum)}
    p.jailTurns++;
    if(p.jailTurns>=3){log(`Tercer intento fallido: ${p.name} paga la fianza (${money(bail(G.cur))}) y sale.`);pay(G.cur,bail(G.cur),-1);p.jail=false;return go(sum)}
    log(`${p.name} sigue en el calabozo.`);return render();
  }
  if(dbl){G.dbl++;if(G.dbl===3){log(`¡Tres dobles seguidos! ${p.name} va al calabozo.`);sendJail();return render()}G.canRoll=true}
  else G.canRoll=false;
  go(sum);
}
function go(sum){render();animateMove(sum,()=>land(sum))}
function animateMove(steps,cb){
  busy=true;renderControls();const p=P(),dir=steps>0?1:-1,tot=Math.abs(steps);let n=0;
  const t=setInterval(()=>{p.pos=(p.pos+dir+40)%40;n++;
    if(dir>0&&p.pos===0){gain(G.cur,goSalary(G.cur));log(`${p.name} pasa por la Salida y cobra ${money(goSalary(G.cur))}.`);toast(`+${money(goSalary(G.cur))} · ${p.name} pasa por la Salida`,'good');renderPlayers()}
    placeTokens(G.cur);netEmit({t:'mv',pi:G.cur,pos:p.pos});
    if(n>=tot){clearInterval(t);setTimeout(()=>{busy=false;cb()},120)}},175);
}
function moveTo(dest,cb){let s=(dest-P().pos+40)%40;if(s===0)s=40;animateMove(s,cb)}

function land(dice,special){
  const p=P(),i=p.pos,s=SP[i];
  if(G.ingots[i]){G.ingots[i]=false;log(`🥇 ${p.name} recoge el lingote de oro de ${s.n}.`);if(giveIngot(G.cur))return}
  switch(s.t){
    case 'prop':case 'st':case 'ut':{
      const pr=G.props[i];
      if(pr.o===-1){G.pendingBuy=i;log(`${p.name} cae en ${s.n}, que está libre (${money(buyPrice(G.cur,i))}).`)}
      else if(pr.o===G.cur)log(`${p.name} cae en su propia propiedad, ${s.n}.`);
      else if(pr.m)log(`${s.n} está hipotecada: no se paga alquiler.`);
      else{let r=rentFor(i,dice,special);if(s.t==='st'&&has(G.cur,'piloto'))r=Math.ceil(r/2);
        log(`${p.name} paga ${money(r)} a ${G.players[pr.o].name} por ${s.n}.`);toast(`−${money(r)} · alquiler a ${G.players[pr.o].name}`,'bad');pay(G.cur,r,pr.o)}
      break}
    case 'tax':{const a=has(G.cur,'tinta')?s.amt/2:s.amt;log(`${p.name} paga ${money(a)} (${s.n}).`);toast(`−${money(a)} · ${s.n}`,'bad');pay(G.cur,a,-1);break}
    case 'chance':case 'chest':return drawCard(s.t,dice);
    case 'gojail':
      if(has(G.cur,'sombra')&&Math.random()<.5){log(`🌑 ${p.name} se escabulle entre las sombras y evita el calabozo.`);break}
      log(`🚨 ¡A ${p.name} le han pillado! Va al calabozo.`);toast(`¡${p.name} va al calabozo!`,'bad');sendJail();break;
    case 'jail':log(`${p.name} está de visita en el calabozo.`);break;
  }
  render();
}
function drawCard(type,dice){
  const deck=G.decks[type],ci=deck.shift(),c=(type==='chance'?CHANCE:CHEST)[ci];
  if(c.k!=='jailCard')deck.push(ci);
  log(`${P().name} roba ${type==='chance'?'Soplo':'Botín'}: «${c.x}»`);
  busy=true;render();
  netEmit({t:'card',type,text:c.x,pi:G.cur});
  const html=cardFront(type,c.x,P());
  const go=()=>{busy=false;applyCard(c,ci,type,dice)};
  if(P().cpu||NET.role!=='local'){modal(html,[]);setTimeout(()=>{if($('#modal .cardf'))closeModal();go()},P().cpu?1900:2600)}
  else modal(html,[['Vale',go,'primary']]);
}
function applyCard(c,ci,type,dice){
  const p=P(),half=v=>has(G.cur,'doc')?Math.ceil(v/2):v;
  switch(c.k){
    case 'to':return moveTo(c.v,()=>land(dice));
    case 'back':return animateMove(-c.v,()=>land(dice));
    case 'nearSt':{const d=[5,15,25,35].find(x=>x>p.pos)??5;return moveTo(d,()=>land(dice,'double'))}
    case 'nearUt':{const d=[12,28].find(x=>x>p.pos)??12;return moveTo(d,()=>land(dice,'ten'))}
    case 'money':c.v>0?gain(G.cur,c.v):pay(G.cur,half(-c.v),-1);break;
    case 'ingot':if(giveIngot(G.cur))return;break;
    case 'jailCard':p.cards.push({type,ci});break;
    case 'jail':sendJail();break;
    case 'repairs':{let tot=0;for(const i in G.props){const pr=G.props[i];if(pr.o===G.cur&&pr.h>0)tot+=pr.h===5?c.v[1]:pr.h*c.v[0]}
      if(tot){tot=half(tot);log(`${p.name} paga ${money(tot)} en reparaciones.`);pay(G.cur,tot,-1)}break}
    case 'payEach':G.players.forEach((q,j)=>{if(j!==G.cur&&!q.out)pay(G.cur,half(c.v),j)});break;
    case 'collectEach':G.players.forEach((q,j)=>{if(j!==G.cur&&!q.out)pay(j,c.v,G.cur)});break;
  }
  render();
}
function buy(){const i=G.pendingBuy,p=P(),pr=buyPrice(G.cur,i);if(i==null||p.money<pr)return;
  p.money-=pr;G.props[i].o=G.cur;log(`${p.name} compra ${SP[i].n} por ${money(pr)}.`);toast(`${p.name} compra ${SP[i].n}`,'buy');fxBuy={i,t:Date.now()};G.pendingBuy=null;render()}
function decline(){const i=G.pendingBuy;if(i==null)return;G.pendingBuy=null;startAuction(i)}
function payJail(){const p=P();if(p.money<bail(G.cur))return;pay(G.cur,bail(G.cur),-1);p.jail=false;p.jailTurns=0;log(`${p.name} paga la fianza y sale del calabozo.`);render()}
function useJailCard(){const p=P(),c=p.cards.pop();if(!c)return;G.decks[c.type].push(c.ci);p.jail=false;p.jailTurns=0;log(`${p.name} usa su tarjeta y sale del calabozo.`);render()}
function endTurn(){
  if(busy||P().money<0||G.over)return;
  G.dbl=0;G.pendingBuy=null;G.cpuTried=false;
  do{G.cur=(G.cur+1)%G.players.length}while(P().out);
  G.canRoll=true;log(`— Turno de ${P().name} —`);render();
}
function win(pi){G.over=true;busy=false;render();netEmit({t:'win',pi});showWin(pi)}
function showWin(pi){const w=G.players[pi];
  modal(`<div style="text-align:center"><div class="wintrophy">${ico('trophy','',1.3)}</div><h2>¡${esc(w.name)} gana la partida!</h2><p>${tokMini(w)} ${CREWK[w.crew].n} se queda con todo el botín.</p></div>`,[['Ver tablero'],['Nueva partida',setupScreen,'primary']])}

/* ---------- Subasta ---------- */
function startAuction(i){
  const s=SP[i];
  const order=[];for(let k=1;k<=G.players.length;k++){const j=(G.cur+k)%G.players.length;if(!G.players[j].out)order.push(j)}
  let best=0,bestBy=-1,active=[...order],idx=0,guard=0;
  log(`${P().name} no compra ${s.n}: se subasta.`);
  busy=true;render();
  const finish=()=>{busy=false;
    if(bestBy>=0){G.players[bestBy].money-=best;G.props[i].o=bestBy;log(`🔨 ${G.players[bestBy].name} gana la subasta de ${s.n} por ${money(best)}.`);toast(`${G.players[bestBy].name} gana la subasta · ${money(best)}`,'buy');fxBuy={i,t:Date.now()}}
    else log(`Nadie puja por ${s.n}. Sigue en manos del banco.`);
    render()};
  const step=()=>{
    if(++guard>500||active.length===0||(active.length===1&&bestBy===active[0]))return finish();
    idx%=active.length;const j=active[idx],q=G.players[j],min=Math.max(10,best+10);
    if(q.cpu){const mx=cpuMaxBid(j,i);
      if(min<=mx){best=Math.min(mx,min+10*Math.floor(Math.random()*3));bestBy=j;log(`🤖 ${q.name} puja ${money(best)}.`);idx++}
      else{log(`🤖 ${q.name} se retira de la subasta.`);active.splice(idx,1)}
      return step()}
    ask(j,{kind:'bid',min,max:Math.max(0,q.money),
      html:`<h3>Subasta · ${esc(s.n)}</h3>${deed(i)}<p class="auct">Puja actual: <b>${bestBy>=0?money(best)+' ('+esc(G.players[bestBy].name)+')':'ninguna'}</b></p>
      <p>${tokMini(q)} <b>${esc(q.name)}</b>, tienes ${money(q.money)}. ¿Cuánto pujas?</p>`},
      v=>{if(v==null||v<min||v>q.money){active.splice(idx,1);log(`${q.name} se retira de la subasta.`)}else{best=v;bestBy=j;idx++;log(`${q.name} puja ${money(v)}.`)}step()});
  };
  step();
}

/* ---------- Bancarrota ---------- */
function bankrupt(){
  const p=P(),to=p.debtTo;
  modal(`<h3>¿Declarar bancarrota?</h3><p>${esc(p.name)} queda fuera de la partida. Sus bienes pasan a ${to>=0?esc(G.players[to].name):'el banco'}.</p>`,
   [['Cancelar'],['Sí, me retiro',()=>act('bankrupt'),'danger']]);
}

/* ---------- Negociación (la ejecuta el anfitrión) ---------- */
const tradable=(i,pi)=>G.props[i]&&G.props[i].o===pi&&(SP[i].t!=='prop'||groupIdx(SP[i].g).every(k=>G.props[k].h===0));
function tradeValid(o){const p=P(),q=G.players[o.j];
  return q&&!q.out&&o.j!==G.cur&&o.a.every(i=>tradable(i,G.cur))&&o.b.every(i=>tradable(i,o.j))&&o.am<=p.money&&o.bm<=q.money&&(!o.ac||p.cards.length)&&(!o.bc||q.cards.length)}
function proposeTrade(raw){
  if(busy||!raw)return;
  const o={j:+raw.j,a:(raw.a||[]).map(Number),b:(raw.b||[]).map(Number),am:Math.max(0,+raw.am||0),bm:Math.max(0,+raw.bm||0),ac:!!raw.ac,bc:!!raw.bc};
  if(!tradeValid(o)||(!o.a.length&&!o.b.length&&!o.am&&!o.bm&&!o.ac&&!o.bc))return;
  const p=P(),q=G.players[o.j],from=G.cur;
  const exec=()=>{o.a.forEach(i=>G.props[i].o=o.j);o.b.forEach(i=>G.props[i].o=from);
    p.money+=o.bm-o.am;q.money+=o.am-o.bm;if(o.ac)q.cards.push(p.cards.pop());if(o.bc)p.cards.push(q.cards.pop());
    log(`🤝 Trato cerrado entre ${p.name} y ${q.name}.`);toast(`Trato cerrado: ${p.name} y ${q.name}`,'good')};
  if(q.cpu){if(cpuAccepts(o.j,o.a,o.am,o.ac,o.b,o.bm,o.bc))exec();else{log(`🤖 ${q.name} rechaza el trato.`);toast(`${q.name} rechaza el trato`,'bad')}return render()}
  const desc=(l,m,c)=>[...l.map(i=>SP[i].n),m?money(m):'',c?'tarjeta del calabozo':''].filter(Boolean).join(', ')||'nada';
  log(`${p.name} propone un trato a ${q.name}.`);busy=true;render();
  ask(o.j,{kind:'confirm',yes:'Aceptar',no:'Rechazar',html:`<h3>${tokMini(q)} ${esc(q.name)}, ¿aceptas el trato de ${esc(p.name)}?</h3>
    <div class="tsum"><div><b>Recibes</b><p>${esc(desc(o.a,o.am,o.ac))}</p></div><div><b>Entregas</b><p>${esc(desc(o.b,o.bm,o.bc))}</p></div></div>
    ${NET.role==='local'?`<p class="small">Pasad el ratón a ${esc(q.name)} para que decida.</p>`:''}`},
    ok=>{busy=false;if(ok&&tradeValid(o))exec();else{log(`${q.name} rechaza el trato de ${p.name}.`);toast(`${q.name} rechaza el trato`,'bad')}render()});
}
function doBankrupt(){
  const pi=G.cur,p=P(),to=p.debtTo;
  for(const i in G.props){const pr=G.props[i];if(pr.o!==pi)continue;
    if(pr.h>0){if(to>=0)G.players[to].money+=pr.h*SP[i].h/2;pr.h=0}
    if(to>=0)pr.o=to;else{pr.o=-1;pr.m=false}}
  if(to>=0){const q=G.players[to];q.money+=p.money;q.cards.push(...p.cards);q.ingots+=p.ingots}
  else p.cards.forEach(c=>G.decks[c.type].push(c.ci));
  p.money=0;p.cards=[];p.ingots=0;p.out=true;log(`💀 ${p.name} se declara en bancarrota.`);
  const alive=G.players.map((q,j)=>j).filter(j=>!G.players[j].out);
  if(alive.length===1)return win(alive[0]);
  if(to>=0&&G.goal&&G.players[to].ingots>=G.goal)return win(to);
  G.dbl=0;G.canRoll=false;endTurn();
}

