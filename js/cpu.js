/* ======================= CPU ======================= */
function scheduleCPU(){clearTimeout(cpuTimer);if(G&&!G.over&&P().cpu)cpuTimer=setTimeout(cpuAct,800)}
const completes=(pi,i)=>SP[i].g&&groupIdx(SP[i].g).every(k=>k===i||G.props[k].o===pi);
const blocks=(pi,i)=>SP[i].g&&G.players.some((q,j)=>j!==pi&&completes(j,i));
function cpuWantsBuy(pi,i){const pr=buyPrice(pi,i),m=G.players[pi].money;
  if(m<pr)return false;
  if(completes(pi,i)||blocks(pi,i))return m-pr>=30;
  return m-pr>=(SP[i].t==='ut'?250:140)}
function cpuMaxBid(j,i){const base=SP[i].p,f=completes(j,i)?1.6:blocks(j,i)?1.3:.85;
  return Math.min(Math.floor(base*f/10)*10,G.players[j].money-60)}
function cpuRaise(pi){
  const p=G.players[pi],mine=()=>Object.keys(G.props).map(Number).filter(i=>G.props[i].o===pi);
  while(p.money<0&&p.ingots>0)sellIngot(pi);
  while(p.money<0){const c=mine().filter(canSell).sort((a,b)=>G.props[b].h-G.props[a].h)[0];if(c==null)break;sellHouse(c)}
  while(p.money<0){const c=mine().filter(canMortgage).sort((a,b)=>(completes(pi,a)-completes(pi,b))||SP[a].p-SP[b].p)[0];if(c==null)break;mortgage(c)}
}
function cpuManage(pi){
  const p=G.players[pi],mine=()=>Object.keys(G.props).map(Number).filter(i=>G.props[i].o===pi);
  for(const i of mine())if(G.props[i].m&&p.money-unmortgageCost(i)>450)unmortgage(i);
  for(let n=0;n<15;n++){const c=mine().filter(i=>canBuild(i)&&p.money-houseCost(pi,i)>=300).sort((a,b)=>G.props[a].h-G.props[b].h||SP[b].p-SP[a].p)[0];
    if(c==null)break;build(c)}
}
function cpuAccepts(j,a,am,ac,b,bm,bc){
  const val=l=>l.reduce((t,i)=>t+SP[i].p*(G.props[i].m?.5:1),0);
  let gin=val(a)+am+(ac?50:0),gout=val(b)+bm+(bc?50:0);
  a.forEach(i=>{if(completes(j,i))gin+=300});
  b.forEach(i=>{if(completes(G.cur,i))gout+=500});
  return gin>0&&gin>=gout*1.15;
}
// La CPU intenta comprar a otro jugador la única propiedad que le falta para completar un grupo.
function cpuTrade(pi){
  const p=G.players[pi];
  for(const g of Object.keys(GROUPS)){
    const gi=groupIdx(g),missing=gi.filter(i=>G.props[i].o!==pi);
    if(missing.length!==1)continue;
    const i=missing[0],j=G.props[i].o;
    if(j<0||G.players[j].out||!tradable(i,j))continue;
    const offer=Math.min(p.money-150,Math.round((SP[i].p+500)*1.2/10)*10);
    if(offer<SP[i].p*1.5)continue;
    const q=G.players[j];
    const exec=()=>{G.props[i].o=pi;p.money-=offer;q.money+=offer;log(`🤝 ${p.name} compra ${SP[i].n} a ${q.name} por ${money(offer)}.`)};
    if(q.cpu){
      if(cpuAccepts(j,[],offer,false,[i],0,false)){exec();render();return true}
      continue;
    }
    log(`🤖 ${p.name} ofrece ${money(offer)} a ${q.name} por ${SP[i].n}.`);render();
    ask(j,{kind:'confirm',yes:'Aceptar',no:'Rechazar',html:`<h3>Oferta de ${esc(p.name)}</h3>${deed(i)}<p style="text-align:center">${esc(q.name)}, ${esc(p.name)} te ofrece <b>${money(offer)}</b> por <b>${esc(SP[i].n)}</b>.<br><span class="small">Con ella completaría el grupo y podría construir.</span></p>`},
      ok=>{if(ok&&tradable(i,j)&&p.money>=offer){exec();toast(`${q.name} vende ${SP[i].n} a ${p.name}`,'good')}else log(`${q.name} rechaza la oferta de ${p.name}.`);render()});
    return true;
  }
  return false;
}
function cpuAct(){
  if(!G||G.over||!P().cpu)return;
  if(busy||NET.pending>0)return scheduleCPU();
  const p=P(),pi=G.cur;
  if(p.money<0){cpuRaise(pi);if(p.money<0)return doBankrupt();return render()}
  if(G.pendingBuy!=null)return cpuWantsBuy(pi,G.pendingBuy)?buy():decline();
  if(G.canRoll){
    if(p.jail){if(p.cards.length)return useJailCard();
      const free=Object.values(G.props).filter(x=>x.o<0).length;
      if(free>8&&p.money>=bail(pi)+300)return payJail()}
    if(!G.cpuTried){G.cpuTried=true;if(cpuTrade(pi))return}
    cpuManage(pi);return roll();
  }
  cpuManage(pi);endTurn();
}

