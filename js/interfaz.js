/* ---------- Gestión de propiedades ---------- */
function deed(i){
  const s=SP[i],pr=G&&G.props[i];
  if(!s.p)return `<div class="card plain"><h3>${spIco(i,'dico')} ${esc(s.n)}</h3><p>${esc(s.sub||'')}${s.amt?'Paga '+money(s.amt)+' al banco.':''}${s.t==='chance'||s.t==='chest'?'Roba una carta del mazo.':''}</p></div>`;
  let rows='';
  if(s.t==='prop'){const lab=['Alquiler','Con 1 casa','Con 2 casas','Con 3 casas','Con 4 casas','Con HOTEL'];
    rows=s.r.map((r,k)=>`<tr class="${pr&&pr.o>=0&&!pr.m&&pr.h===k?'cur':''}"><td>${lab[k]}</td><td>${money(r)}</td></tr>`).join('')+
    `<tr><td colspan=2 style="font-size:11px;text-align:center;padding:4px 14px">Con el grupo completo y sin casas, el alquiler se dobla.</td></tr><tr><td>Casa / hotel</td><td>${money(s.h)} c/u</td></tr>`}
  else if(s.t==='st')rows=[25,50,100,200].map((r,k)=>`<tr><td>Con ${k+1} vehículo${k?'s':''}</td><td>${money(r)}</td></tr>`).join('');
  else rows=`<tr><td>Con 1 instalación</td><td>4 × dados</td></tr><tr><td>Con las 2</td><td>10 × dados</td></tr>`;
  const col=s.t==='prop'?GROUPS[s.g]:'#333';
  return `<div class="deed"><div class="dh" style="background:${col}"><small>TÍTULO DE PROPIEDAD</small>${s.t!=='prop'?spIco(i,'dico'):''}${esc(s.n)}</div>
    <table><tr><td>Precio</td><td>${money(s.p)}</td></tr>${rows}<tr><td>Hipoteca</td><td>${money(s.p/2)}</td></tr></table>
    <div class="own">${pr&&pr.o>=0?`Dueño: <b>${esc(G.players[pr.o].name)}</b>${pr.m?' · HIPOTECADA':''}${pr.h?(pr.h===5?' · hotel':' · casas: '+pr.h):''}`:'Sin dueño'}${G&&G.ingots[i]?' · tiene un lingote encima':''}</div></div>`;
}
const myTurnHuman=()=>G&&!G.over&&!busy&&isMine(G.cur);
/* Jugador cuya mesa se muestra en esta pantalla */
function viewer(){if(!G)return -1;
  if(NET.role!=='local'){const k=G.players.findIndex(p=>p.net===(NET.role==='host'?'host':NET.myId));return k>=0?k:G.cur}
  if(!P().cpu)return G.cur;const h=G.players.findIndex(q=>!q.cpu&&!q.out);return h>=0?h:G.cur}
function openProp(i){
  if(!G)return;
  const s=SP[i],pr=G.props[i],btns=[];
  if(pr&&pr.o===G.cur&&myTurnHuman()){
    const go=a=>()=>{act(a,i);if(NET.role!=='client')openProp(i)};
    if(s.t==='prop'&&ownsGroup(G.cur,s.g))btns.push([`Construir ${pr.h===4?'hotel':'casa'} (${money(houseCost(G.cur,i))})`,go('build'),'primary',!canBuild(i)]);
    if(pr.h>0)btns.push([`Vender ${pr.h===5?'hotel':'casa'} (+${money(s.h/2)})`,go('sell'),'',!canSell(i)]);
    if(!pr.m)btns.push([`Hipotecar (+${money(s.p/2)})`,go('mortgage'),'',!canMortgage(i)]);
    else btns.push([`Deshipotecar (${money(unmortgageCost(i))})`,go('unmortgage'),'',P().money<unmortgageCost(i)]);
  }
  btns.push(['Cerrar']);
  modal(deed(i)+(pr&&pr.o===G.cur&&s.t==='prop'&&!ownsGroup(G.cur,s.g)?'<p class="small" style="text-align:center">Consigue todo el grupo de color para construir.</p>':''),btns);
}
function showMyProps(){
  const vi=viewer();if(vi<0)return;const p=G.players[vi],mine=Object.keys(G.props).map(Number).filter(i=>G.props[i].o===vi);
  modal(`<h3>${tokMini(p)} ${esc(p.name)}</h3>${crewCard(p.crew,true)}
    <div class="plist" style="margin-top:8px">${mine.length?mine.map(i=>{const s=SP[i],pr=G.props[i];
    return `<div onclick="openProp(${i})"><span class="chip" style="background:${s.g?GROUPS[s.g]:'#888'}"></span>${spIco(i,'lico')} ${esc(s.n)}
      <span class="small">${pr.m?'hipotecada':pr.h===5?'hotel':pr.h?'casas: '+pr.h:''}</span></div>`}).join(''):'<p class="small">Aún no tienes propiedades.</p>'}</div>
    <p><span class="gold"></span> Lingotes: <b>${p.ingots}</b> (valen ${money(ingotValue(vi))} c/u) · Tarjetas «Salir del calabozo»: <b>${p.cards.length}</b></p>`,
    [...(p.ingots&&myTurnHuman()&&vi===G.cur?[[`Vender lingote (+${money(ingotValue(vi))})`,()=>{act('sellIngot');if(NET.role!=='client')showMyProps()}]]:[]),['Cerrar']]);
}

/* ---------- Negociación ---------- */
function openTrade(){
  if(!myTurnHuman())return;
  const others=G.players.map((q,j)=>j).filter(j=>j!==G.cur&&!G.players[j].out);
  if(!others.length)return;
  const col=(pi,pre)=>{const l=Object.keys(G.props).map(Number).filter(i=>tradable(i,pi));
    return (l.length?l.map(i=>`<label><input type="checkbox" class="${pre}" value="${i}"><span class="chip" style="background:${SP[i].g?GROUPS[SP[i].g]:'#888'}"></span>${esc(SP[i].n)}${G.props[i].m?' (hip.)':''}</label>`).join(''):'<p class="small">Nada que ofrecer</p>')
      +`<label style="margin-top:6px">Dinero: <input type="number" id="${pre}m" min="0" max="${Math.max(0,G.players[pi].money)}" value="0"></label>`
      +(G.players[pi].cards.length?`<label><input type="checkbox" id="${pre}c"> Tarjeta «Salir del calabozo»</label>`:'')};
  const draw=j=>{$('#tradeBody').innerHTML=`<div><h4>${tokMini(P())} ${esc(P().name)} ofrece</h4>${col(G.cur,'ta')}</div><div><h4>${tokMini(G.players[j])} ${esc(G.players[j].name)}${G.players[j].cpu?' <span class="cputag">CPU</span>':''} da</h4>${col(j,'tb')}</div>`};
  modal(`<h3>${ico('handshake')} Negociar</h3><p>Con: <select id="tp">${others.map(j=>`<option value="${j}">${esc(G.players[j].name)}${G.players[j].cpu?' (CPU)':''}</option>`).join('')}</select></p><div class="trade" id="tradeBody"></div>
    <p class="small">Solo se pueden cambiar propiedades de grupos sin casas. Las hipotecadas pasan hipotecadas.</p>`,
   [['Cancelar'],['Proponer',()=>{
     const j=+$('#tp').value,a=[...document.querySelectorAll('.ta:checked')].map(e=>+e.value),b=[...document.querySelectorAll('.tb:checked')].map(e=>+e.value);
     const am=Math.max(0,parseInt($('#tam').value,10)||0),bm=Math.max(0,parseInt($('#tbm').value,10)||0);
     const ac=!!($('#tac')&&$('#tac').checked),bc=!!($('#tbc')&&$('#tbc').checked);
     if(am>P().money||bm>G.players[j].money){alert('No hay dinero suficiente para esa oferta.');return false}
     if(!a.length&&!b.length&&!am&&!bm&&!ac&&!bc){alert('La oferta está vacía.');return false}
     act('trade',{j,a,b,am,bm,ac,bc});
   },'primary']]);
  draw(others[0]);$('#tp').onchange=e=>draw(+e.target.value);
}

/* ======================= RENDER ======================= */
function gridPos(i){if(i===0)return[11,11];if(i<10)return[11,11-i];if(i===10)return[11,1];if(i<20)return[21-i,1];if(i===20)return[1,1];if(i<30)return[1,i-19];if(i===30)return[1,11];return[i-29,11]}
function side(i){if(i%10===0)return'corner';if(i<10)return'bottom';if(i<20)return'left';if(i<30)return'top';return'right'}
const PIPS={1:[4],2:[2,6],3:[2,4,6],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};

/* ---------- Dados 3D ----------
   Cara frontal=1, trasera=6, derecha=3, izquierda=4, arriba=5, abajo=2.
   En reposo el dado queda plano mirando al jugador (solo un leve giro en el plano). */
const FACE_ROT={1:[0,0],2:[90,0],3:[0,-90],4:[0,90],5:[-90,0],6:[0,180]};
let spinN=0,diceSpinning=false,fxBuy=null,prevMoney=null,prevG=null;
const restRot=(k,v)=>{const [fx,fy]=FACE_ROT[v];return `rotateZ(${k?7:-6}deg) rotateX(${spinN*720+fx}deg) rotateY(${spinN*(k?-720:720)+fy}deg)`};
const faceHTML=v=>`<div class="face f${v}">${[...Array(9).keys()].map(k=>`<i class="${PIPS[v].includes(k)?'on':''}"></i>`).join('')}</div>`;
const cubeHTML=(k,v)=>`<div class="die3" data-v="${v}"><div class="cube" style="transform:${restRot(k,v)}">${[1,2,3,4,5,6].map(faceHTML).join('')}</div><div class="dshadow"></div></div>`;
const canClickRoll=()=>G&&myTurnHuman()&&G.canRoll&&G.pendingBuy==null&&P().money>=0&&!diceSpinning;
function rollFromDice(){if(canClickRoll())act('roll')}
function diceSum(){const [a,b]=G.dice;if(canClickRoll())return `${G.rolled?`<span>${a}</span> + <span>${b}</span> = <b>${a+b}</b> · `:''}<b class="tap">Clic para tirar</b>`;return G.rolled?`<span>${a}</span> + <span>${b}</span> = <b>${a+b}</b>${a===b?' <em>¡dobles!</em>':''}`:'Lanza los dados'}
function renderDice(){const d=$('#dice');if(!d||!G||diceSpinning)return;
  const box=d.parentElement;box.classList.toggle('canroll',!!canClickRoll());box.title=canClickRoll()?'Lanzar los dados':'';
  d.innerHTML=cubeHTML(0,G.dice[0])+cubeHTML(1,G.dice[1]);const s=$('#dsum');if(s){s.innerHTML=diceSum();s.classList.remove('hide')}}
function spinDice(){
  spinN++;diceSpinning=true;const bx=$('.dicebox');if(bx)bx.classList.remove('canroll');
  const dies=[...document.querySelectorAll('#dice .die3')],sum=$('#dsum');if(sum)sum.classList.add('hide');
  dies.forEach(d=>{d.classList.remove('toss');void d.offsetWidth;d.classList.add('toss')});
  requestAnimationFrame(()=>dies.forEach((d,k)=>{d.dataset.v=G.dice[k];d.querySelector('.cube').style.transform=restRot(k,G.dice[k])}));
  setTimeout(()=>{diceSpinning=false;const s=$('#dsum');if(s){s.innerHTML=diceSum();s.classList.remove('hide')}},1120);
}
/* ---------- Fichas animadas ---------- */
function layer(id){let L=document.getElementById(id);if(!L){L=document.createElement('div');L.id=id;$('#board').appendChild(L)}return L}
function placeTokens(hop){
  if(!G)return;const L=layer('toklayer'),B=$('#board');
  G.players.forEach((p,j)=>{
    let el=L.querySelector(`[data-p="${j}"]`);
    if(p.out){if(el)el.remove();return}
    if(!el){el=document.createElement('div');el.className='ptok';el.dataset.p=j;L.appendChild(el)}
    const key=p.jail+'|'+p.col;if(el.dataset.k!==key){el.innerHTML=tokHTML(p);el.dataset.k=key}
    const cell=B.querySelector(`.cell[data-i="${p.pos}"]`);if(!cell)return;
    const same=G.players.filter(q=>!q.out&&q.pos===p.pos),k=same.indexOf(p),n=same.length,sd=side(p.pos);
    const R=Math.min(cell.offsetWidth,cell.offsetHeight)*(n>3?.26:.2),ang=k/n*2*Math.PI-Math.PI/2;
    const fy=sd==='bottom'?.6:sd==='top'?.42:.5,fx=sd==='left'?.44:sd==='right'?.56:.5;
    const x=cell.offsetLeft+cell.offsetWidth*fx+(n>1?Math.cos(ang)*R:0),y=cell.offsetTop+cell.offsetHeight*fy+(n>1?Math.sin(ang)*R:0);
    el.style.transform=`translate(${x}px,${y}px)`;el.style.zIndex=10+(j===G.cur?10:0);
    el.classList.toggle('active',j===G.cur&&!G.over);
    if(hop===j){el.classList.remove('hop');void el.offsetWidth;el.classList.add('hop')}
  });
}
addEventListener('resize',()=>placeTokens());
/* ---------- Avisos sobre el tablero ---------- */
function toast(text,kind=''){
  const L=layer('fx');const t=document.createElement('div');t.className='toast '+kind;t.textContent=text;
  L.appendChild(t);while(L.children.length>3)L.firstChild.remove();
  setTimeout(()=>t.remove(),2600);
  netEmit({t:'toast',text,kind});
}
const CORNER={
  0:`<div class="cn go"><div class="cn-t">SALIDA</div>${ico('go','big',2.6)}<div class="cn-s">Cobra $200 al pasar</div></div>`,
  10:`<div class="cn jail"><div class="jailbox">${ico('jail','',1.5)}<span>EN EL<br>CALABOZO</span></div><div class="cn-s">· solo de visita ·</div></div>`,
  20:`<div class="cn free">${ico('pin','big',1.7)}<div class="cn-t">PUNTO DE<br>ENCUENTRO</div></div>`,
  30:`<div class="cn gojail">${ico('siren','big',1.7)}<div class="cn-t">¡OS HAN<br>PILLADO!</div><div class="cn-s">Ve al calabozo</div></div>`};
function cardFront(type,text,p){const s=type==='chance';
  return `<div class="cardf ${type}"><div class="cf-head">${ico(s?'eye':'bag','',1.8)}<span>${s?'SOPLO':'BOTÍN'}</span></div>
    <div class="cf-body">${text}</div><div class="cf-foot">${p?tokMini(p)+' '+esc(p.name):''}</div></div>`}
function renderBoard(){
  let h='';
  SP.forEach((s,i)=>{
    const [r,c]=gridPos(i),sd=side(i),pr=G&&G.props[i];
    const gold=G&&G.ingots[i];
    const icon=cls=>`<div class="icw">${spIco(i,cls)}</div>`;
    let body;
    if(sd==='corner')body=CORNER[i];
    else if(s.t==='prop'){const hs=pr&&pr.h?(pr.h===5?'<div class="hotel"></div>':'<div class="house"></div>'.repeat(pr.h)):'';
      body=`<div class="band" style="background-color:${GROUPS[s.g]}">${hs}</div><div class="nm">${esc(s.n)}</div>${icon('cico')}<div class="pr">${money(s.p)}</div>`}
    else body=`<div class="nm">${esc(s.n)}</div>${icon('cico big')}<div class="pr">${s.p?money(s.p):s.amt?'Paga '+money(s.amt):''}</div>`;
    if(pr&&pr.o>=0){const nw=fxBuy&&fxBuy.i===i&&Date.now()-fxBuy.t<1500?' new':'';
      body+=`<div class="ostrip${nw}" style="--oc:${G.players[pr.o].col}" title="De ${esc(G.players[pr.o].name)}"></div>`}
    const here=G&&!G.over&&!busy&&P().pos===i?' here':'';
    h+=`<div class="cell ${sd} ${s.t}${pr&&pr.m?' mort':''}${here}${gold?' hasgold':''}" data-i="${i}" ${gold?'title="Aquí hay un lingote de oro"':''} style="grid-row:${r};grid-column:${c}" onclick="openProp(${i})">${gold?'<i class="gframe"></i>':''}<div class="in">${body}</div></div>`;
  });
  const cp=G&&P();
  h+=`<div class="center"><div class="vaultbg">${ico('vault','',.7)}</div>
    <div class="zone z1"><div class="pile chance">${ico('eye','',1.6)}<span>SOPLO</span></div></div>
    <div class="zone z2"><div class="pile chest">${ico('bag','',1.6)}<span>BOTÍN</span></div></div>
    <div class="title"><div class="tape">EL GRAN GOLPE</div><div class="titlesub">compra · construye · desplúmalos</div></div>
    <div class="dicebox" onclick="rollFromDice()"><div class="dice" id="dice"></div><div class="dsum" id="dsum"></div></div>
    ${cp?`<div class="turnbig">${tokMini(cp)} Turno de <b style="color:${cp.col}">${esc(cp.name)}</b>${NET.code?`<span class="roomtag">Sala ${NET.code}</span>`:''}</div>`:''}</div>`;
  const B=$('#board'),oldDice=diceSpinning&&$('#dice');
  [...B.children].forEach(c=>{if(c.id!=='toklayer'&&c.id!=='fx')c.remove()});
  B.insertAdjacentHTML('afterbegin',h);
  if(oldDice){$('#dice').replaceWith(oldDice);$('#dsum').classList.add('hide')}
  if(!G&&$('#toklayer'))$('#toklayer').innerHTML='';
  renderDice();placeTokens();
}
function renderPlayers(){
  const before=prevG===G.id&&prevMoney&&prevMoney.length===G.players.length?prevMoney:null;
  $('#players').innerHTML=G.players.map((p,j)=>{
    const chips=Object.keys(G.props).map(Number).filter(i=>G.props[i].o===j).map(i=>`<span class="chip${G.props[i].m?' m':''}" title="${esc(SP[i].n)}" style="background:${SP[i].g?GROUPS[SP[i].g]:'#8a8f99'}"></span>`).join('');
    const c=CREWK[p.crew],tag=p.cpu?(p.left?'<span class="cputag off">DESCONECTADO</span>':'<span class="cputag">CPU</span>'):(NET.role!=='local'&&isMine(j)?'<span class="cputag you">TÚ</span>':'');
    const badges=(p.jail?`<span class="badge">${ico('jail')}calabozo</span>`:'')+(p.cards.length?`<span class="badge">${ico('key')}${p.cards.length}</span>`:'')+(p.ingots?`<span class="badge gold-b">${ico('ingot')}${p.ingots}</span>`:'');
    return `<div class="pl${j===G.cur?' cur':''}${p.out?' out':''}" style="--pc:${p.col}">${tokHTML(p)}
      <div class="n" title="${esc(c.n+': '+c.d)}"><div class="nn">${esc(p.name)} ${tag}</div><div class="ns">${c.n}${badges}</div><div class="chips">${chips}</div></div>
      <div class="m${p.money<0?' neg':''}">${money(before?before[j]:p.money)}</div></div>`}).join('');
  if(before)G.players.forEach((p,j)=>{const d=p.money-before[j];if(!d)return;
    const row=$('#players').children[j],m=row.querySelector('.m');
    const f=document.createElement('span');f.className='floater '+(d>0?'pos':'neg');f.textContent=(d>0?'+':'−')+money(Math.abs(d));row.appendChild(f);
    setTimeout(()=>f.remove(),1500);
    const a=before[j],b=p.money,t0=performance.now();m.classList.add(d>0?'up':'down');
    const st=now=>{const k=Math.min(1,(now-t0)/650),e=1-Math.pow(1-k,3);m.textContent=money(Math.round(a+(b-a)*e));if(k<1)requestAnimationFrame(st);else m.classList.remove('up','down')};
    requestAnimationFrame(st)});
  prevG=G.id;prevMoney=G.players.map(p=>p.money);
}
function renderControls(){
  const p=P(),mine=isMine(G.cur);
  let h=`<div class="who">${tokMini(p)} Turno de <b>${esc(p.name)}</b>${p.cpu?' <span class="cputag">CPU</span>':''}${NET.role!=='local'&&mine?' <span class="cputag you">TÚ</span>':''}</div>`;
  if(G.over)h+='<div class="hint">La partida ha terminado.</div><button class="primary" onclick="setupScreen()">Nueva partida</button>';
  else if(p.cpu)h+=`<div class="hint"><span class="thinking"><i></i><i></i><i></i></span> ${esc(p.name)} está pensando su jugada</div>`;
  else if(!mine)h+=`<div class="hint"><span class="thinking"><i></i><i></i><i></i></span> Esperando a ${esc(p.name)}…</div>`;
  else if(busy)h+=`<div class="hint"><span class="thinking"><i></i><i></i><i></i></span> ${NET.pending?'Esperando respuesta…':'Moviendo…'}</div>`;
  else if(p.money<0)h+=`<div class="warn">Debes ${money(-p.money)}. Vende lingotes o casas, o hipoteca (clic en tus propiedades o en «Mis cosas»).</div><button class="danger" onclick="bankrupt()">Declararse en bancarrota</button>`;
  else if(G.pendingBuy!=null){const s=SP[G.pendingBuy],pr=buyPrice(G.cur,G.pendingBuy);
    h+=`<div class="offer">${spIco(G.pendingBuy,'oico')}<div><b>${esc(s.n)}</b><br><span class="small">Está libre. Si no la compras, se subasta.</span></div></div>
      <button id="primary" onclick="act('buy')" ${p.money<pr?'disabled':''}>Comprar por ${money(pr)}</button><div class="row2"><button onclick="openProp(${G.pendingBuy})">Ver título</button><button onclick="act('decline')">No comprar</button></div>`}
  else if(G.canRoll){
    if(p.jail)h+=`<div class="warn">Estás en el calabozo (intento ${p.jailTurns+1} de 3).</div><button id="primary" onclick="act('roll')">${ico('dice')} Tirar buscando dobles</button>
      <div class="row2"><button onclick="act('payJail')" ${p.money<bail(G.cur)?'disabled':''}>Pagar fianza (${money(bail(G.cur))})</button>${p.cards.length?'<button onclick="act(\'useJailCard\')">Usar tarjeta</button>':''}</div>`;
    else h+=`<button id="primary" onclick="act('roll')">${ico('dice')} Lanzar dados${G.dbl?' otra vez (dobles)':''}</button>`;
  } else h+=`<button id="primary" onclick="act('endTurn')">Terminar turno ➜</button>`;
  if(!G.over){const dis=myTurnHuman()&&G.pendingBuy==null&&p.money>=0?'':'disabled';
    h+=`<div class="row2"><button onclick="openTrade()" ${dis}>${ico('handshake')} Negociar</button><button onclick="showMyProps()">${ico('chest')} Mis cosas</button></div>`}
  $('#controls').innerHTML=h;
}
function wallet(n){const out=[];let m=Math.max(0,n);for(const [v,c] of BILLS){const k=Math.floor(m/v);m-=k*v;if(k)out.push([v,c,k])}return out}
function renderTable(){
  const pi=viewer(),p=G.players[pi],mine=Object.keys(G.props).map(Number).filter(i=>G.props[i].o===pi);
  $('#table').innerHTML=`<h4>${NET.role!=='local'?'Tu mesa':'Mesa de '+esc(p.name)}</h4>
   ${crewCard(p.crew)}
   <h4>Billetes y botín</h4><div class="wallet">${wallet(p.money).map(([v,col,k])=>billHTML(v,col,k)).join('')||'<span class="small">Sin billetes</span>'}
     ${p.ingots?`<span class="goldrow">${'<span class="gold"></span>'.repeat(Math.min(p.ingots,8))}${p.ingots>8?'+'+(p.ingots-8):''}</span>`:''}</div>
   <h4>Títulos de propiedad (${mine.length})</h4><div class="hand">${mine.map((i,k)=>{const s=SP[i];return `<div class="mini${G.props[i].m?' m':''}" style="--r:${((k-(mine.length-1)/2)*Math.min(5,40/Math.max(1,mine.length))).toFixed(1)}deg" onclick="openProp(${i})" title="${esc(s.n)}"><div class="mh" style="background-color:${s.g?GROUPS[s.g]:'#222'}"></div>${spIco(i,'mico')}<div class="mn">${esc(s.n)}</div></div>`}).join('')||'<span class="small">Sin títulos de propiedad todavía.</span>'}</div>`;
}
function renderGroups(){
  const el=$('#groups');if(!el)return;
  const sq=i=>{const pr=G.props[i],o=pr&&pr.o>=0?G.players[pr.o]:null,s=SP[i];
    return `<div class="gsq${o?' own':''}${pr&&pr.m?' m':''}${G.ingots[i]?' au':''}" style="${o?`--oc:${o.col}`:''}" onclick="openProp(${i})" title="${esc(s.n)}${o?' · de '+esc(o.name):' · libre'}">
      ${spIco(i,'gico')}${pr&&pr.h?`<span class="gh">${pr.h===5?'H':pr.h}</span>`:''}</div>`};
  const row=(lab,col,ids)=>{const own=ids.map(i=>G.props[i]&&G.props[i].o).filter(o=>o>=0);
    const full=own.length===ids.length&&own.every(o=>o===own[0]);
    return `<div class="grow${full?' full':''}"><span class="gdot" style="background:${col}"></span><span class="glab">${lab}</span><div class="gsqs">${ids.map(sq).join('')}</div></div>`};
  const names={brown:'Marrón',lightblue:'Celeste',pink:'Rosa',orange:'Naranja',red:'Rojo',yellow:'Amarillo',green:'Verde',darkblue:'Azul'};
  el.innerHTML=`<h4>El tablero de un vistazo</h4>`+Object.keys(GROUPS).map(g=>row(names[g]||g,GROUPS[g],groupIdx(g))).join('')
    +row('Huida','#8a8f99',SP.map((s,i)=>s.t==='st'?i:-1).filter(i=>i>=0))
    +row('Servicios','#8a8f99',SP.map((s,i)=>s.t==='ut'?i:-1).filter(i=>i>=0))
    +`<p class="small glegend"><span class="gsq own" style="--oc:#999"></span> con dueño · <span class="gsq au"></span> lingote · ★ grupo completo</p>`;
}
function renderLog(){$('#log').innerHTML=G.log.slice(0,80).map(l=>`<div>${esc(l)}</div>`).join('')}
function render(){
  renderBoard();renderPlayers();renderControls();renderTable();renderGroups();renderLog();
  if(NET.role!=='client'){save();scheduleCPU()}
  netState();
}

/* ======================= MODAL ======================= */
function closeModal(){$('#modal').classList.remove('show')}
function modal(html,btns){
  const m=$('#modal');m.querySelector('.mbody').innerHTML=html;const b=m.querySelector('.mbtns');b.innerHTML='';
  btns.forEach(([t,f,cls,dis])=>{const e=document.createElement('button');e.textContent=t;if(cls)e.className=cls;if(dis)e.disabled=true;
    e.onclick=()=>{m.classList.remove('show');const r=f&&f();if(r===false)m.classList.add('show')};b.appendChild(e)});
  m.classList.remove('show');void m.offsetWidth;m.classList.add('show');
}
const modalOpen=()=>$('#modal').classList.contains('show');

/* ======================= INICIO ======================= */
function setupScreen(mode0,code0){
  if(NET.role!=='local'&&G&&!G.over&&NET.started&&!confirm('¿Salir de la partida online?'))return;
  netReset();
  let saved=null;try{saved=JSON.parse(localStorage.getItem(SAVE_KEY))}catch(e){}
  const def=['Jugador 1','Jugador 2','Jugador 3','Jugador 4','Jugador 5','Jugador 6'];
  let mode=mode0||'cpu',n=4;
  const myName=localStorage.getItem('granGolpe.nombre')||'';
  const crewSel=(id,v='rand')=>`<select id="${id}" class="cr"><option value="rand">Personaje al azar</option>${CREW.map(c=>`<option value="${c.k}" ${v===c.k?'selected':''}>${c.n}</option>`).join('')}</select>`;
  modal(`<div class="setup"><h2><span>EL GRAN GOLPE</span></h2>
    <p>Juego de propiedades para 2–6 jugadores. Compra los lugares del golpe, construye escondites, recoge lingotes y deja sin blanca al resto de la banda.</p>
    <div class="modes"><button id="m-cpu">${ico('cpu')} Contra la máquina</button><button id="m-local">${ico('handshake')} En este PC</button><button id="m-online">${ico('pin')} Online con amigos</button></div>
    <div id="pane-local">
      <div class="opts"><label>Jugadores ${`<select id="np">${[2,3,4,5,6].map(k=>`<option ${k===4?'selected':''}>${k}</option>`).join('')}</select>`}</label>
        <label>Cómo se gana ${goalSelect(0).replace('id="goal"','id="goalL"')}</label></div>
      <div id="seats"></div>
    </div>
    <div id="pane-online" hidden>
      <div class="opts"><label>Tu nombre <input id="on-name" maxlength="16" value="${esc(myName)}" placeholder="Cómo te verán"></label><label>Personaje ${crewSel('on-crew')}</label></div>
      <div class="onl">
        <div class="onbox"><h4>Crear una sala</h4><p class="small">Tú eres el anfitrión: la partida corre en tu navegador. No cierres la pestaña mientras jugáis.</p>
          <label>Cómo se gana ${goalSelect(0).replace('id="goal"','id="goalO"')}</label><button class="primary" id="on-create">Crear sala</button></div>
        <div class="onbox"><h4>Unirse a una sala</h4><p class="small">Escribe el código que te pase el anfitrión.</p>
          <input id="on-code" maxlength="8" placeholder="Código, p. ej. K7QX2" value="${esc(code0||'')}" style="text-transform:uppercase;letter-spacing:.2em;font-weight:700"><button class="primary" id="on-join">Unirse</button></div>
      </div>
      <p class="small">La conexión es directa entre navegadores (WebRTC) con el servidor público de PeerJS para encontraros. En algunas redes muy cerradas (de empresa o de universidad) puede no conectar.</p>
    </div>
    <details><summary class="small">Ver las cartas de personaje</summary><div class="crewgrid">${CREW.map(c=>crewCard(c.k)).join('')}</div></details>
    </div>`,
    [...(saved&&!saved.over&&saved.players?[['Continuar partida guardada',()=>{
        saved.players.forEach(p=>{if(p.net&&p.net!=='host'&&!p.out){p.cpu=true}p.net=null;p.left=false});G=saved;busy=false;render()}]]:[]),
     ['Empezar',()=>{
       const seats=[...document.querySelectorAll('.seatrow')].map((row,k)=>{
         const cpu=row.querySelector('.st').value==='cpu';
         return {name:row.querySelector('.pn').value.trim()||(cpu?CPU_NAMES[k]:def[k]),cpu,crew:row.querySelector('.cr').value}});
       if(!seats.some(s=>!s.cpu)&&!confirm('No hay ningún jugador humano: las CPU jugarán solas. ¿Seguir?'))return false;
       const used=new Set(seats.map(s=>s.crew).filter(c=>c!=='rand'));
       if(seats.filter(s=>s.crew!=='rand').length!==used.size){alert('Cada personaje solo puede elegirlo un jugador.');return false}
       const pool=shuffle(CREW.map(c=>c.k).filter(k=>!used.has(k)));
       seats.forEach(s=>{if(s.crew==='rand')s.crew=pool.pop()});
       newGame(seats,+$('#goalL').value)},'primary']]);
  const startBtn=[...document.querySelectorAll('.mbtns button')].find(b=>b.textContent==='Empezar');
  const draw=()=>{
    ['cpu','local','online'].forEach(k=>$('#m-'+k).className=mode===k?'sel':'');
    $('#pane-local').hidden=mode==='online';$('#pane-online').hidden=mode!=='online';startBtn.hidden=mode==='online';
    if(mode==='online')return;
    n=+$('#np').value;
    $('#seats').innerHTML=[...Array(n).keys()].map(k=>{const cpu=mode==='cpu'&&k>0;
      return `<div class="seat seatrow">${tokHTML({col:COLORS[k],seat:k,name:TOKNAMES[k]})}
      <input class="pn" maxlength="16" placeholder="${cpu?CPU_NAMES[k]:def[k]}" ${k===0&&myName?`value="${esc(myName)}"`:''}>
      <select class="st"><option value="human" ${cpu?'':'selected'}>Humano</option><option value="cpu" ${cpu?'selected':''}>CPU</option></select>
      ${crewSel('cr'+k)}</div>`}).join('')};
  ['cpu','local','online'].forEach(k=>$('#m-'+k).onclick=()=>{mode=k;draw()});
  $('#np').onchange=draw;draw();
  const nameOK=()=>{const v=$('#on-name').value.trim();if(!v){$('#on-name').focus();$('#on-name').classList.add('bad');return null}localStorage.setItem('granGolpe.nombre',v);return v};
  $('#on-create').onclick=()=>{const nm=nameOK();if(nm)hostCreate(nm,$('#on-crew').value,+$('#goalO').value)};
  $('#on-join').onclick=()=>{const nm=nameOK();if(nm)clientJoin($('#on-code').value,nm,$('#on-crew').value)};
  $('#on-code').onkeydown=e=>{if(e.key==='Enter')$('#on-join').click()};
}
function showRules(){
  modal(`<h3>Reglas rápidas</h3><ul class="rules">
   <li>Todos empiezan con <b>$1500</b> y una <b>carta de personaje</b> con una habilidad especial. Al pasar por la Salida cobras <b>$200</b>.</li>
   <li>Al empezar hay <b>${INGOTS} lingotes de oro</b> repartidos por el tablero. Si caes en una casilla con lingote, te lo llevas. Puedes venderlo al banco por $100 cuando quieras (en «Mis cosas»). En los modos rápidos gana quien junte 5 u 8.</li>
   <li>Lanza los dados y avanza. Si caes en una propiedad libre puedes comprarla; si no, se <b>subasta</b> entre todos.</li>
   <li>Si otro jugador cae en tu propiedad, te paga alquiler. Con el <b>grupo de color completo</b> el alquiler se dobla y puedes construir casas (de forma pareja) y luego un hotel.</li>
   <li>Vehículos de huida: $25 / 50 / 100 / 200 según cuántos tengas. Instalaciones: 4× o 10× los dados.</li>
   <li><b>Dobles</b>: vuelves a tirar. Tres dobles seguidos = calabozo.</li>
   <li>Calabozo: paga la fianza, usa una tarjeta o intenta sacar dobles (máximo 3 intentos).</li>
   <li>Si te quedas en negativo, vende lingotes o casas, o hipoteca. Si no puedes pagar, bancarrota.</li>
   <li>La franja de color en el borde de una casilla indica quién es su dueño.</li>
   <li><b>Online:</b> uno crea la sala y pasa el código; el resto se une. Si alguien se cae, la CPU juega por esa persona hasta que vuelva a entrar con el mismo nombre.</li></ul>`,[['Entendido','','primary']]);
}
document.addEventListener('keydown',e=>{
  if(e.code==='Space'&&!modalOpen()&&G&&myTurnHuman()&&document.activeElement.tagName!=='INPUT'){const b=$('#primary');if(b&&!b.disabled){e.preventDefault();b.click()}}
});
renderBoard();
{const q=new URLSearchParams(location.search).get('sala');setupScreen(q?'online':'cpu',q||'')}
