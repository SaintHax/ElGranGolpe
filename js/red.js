/* ======================= RED: partidas online =======================
   Sin servidor propio: el anfitrión ejecuta la partida en su navegador y los
   amigos se conectan con WebRTC usando PeerJS (servidor público de emparejamiento).
   El anfitrión manda; los invitados solo envían acciones y reciben el estado. */
const NET={role:'local',peer:null,conns:{},host:null,myId:null,code:'',seats:[],goal:0,asks:{},askN:0,pending:0,started:false,cardTimer:null,seen:{},lastHost:0,beat:null};
const BEAT=2000,DEAD=9000;
const PREFIX='elgrangolpe-v1-';
const CPU_NAMES=['Ganzúa','Bigotes','Relojero','Perla','Capitana','Lince'];

/* ¿Controla esta pantalla al jugador pi? */
function isMine(pi){const p=G&&G.players[pi];if(!p||p.cpu)return false;
  if(NET.role==='local')return true;return p.net===(NET.role==='host'?'host':NET.myId)}

/* ---------- Acciones: el anfitrión (o el modo local) las ejecuta ---------- */
const ACTIONS={
  roll:()=>roll(),buy:()=>buy(),decline:()=>decline(),payJail:()=>payJail(),useJailCard:()=>useJailCard(),endTurn:()=>endTurn(),
  bankrupt:()=>{if(P().money<0)doBankrupt()},
  build:i=>{if(G.props[i]&&G.props[i].o===G.cur&&canBuild(i)){build(i);render()}},
  sell:i=>{if(G.props[i]&&G.props[i].o===G.cur&&canSell(i)){sellHouse(i);render()}},
  mortgage:i=>{if(G.props[i]&&G.props[i].o===G.cur&&canMortgage(i)){mortgage(i);render()}},
  unmortgage:i=>{const pr=G.props[i];if(pr&&pr.o===G.cur&&pr.m&&P().money>=unmortgageCost(i)){unmortgage(i);render()}},
  sellIngot:()=>{if(P().ingots>0){sellIngot(G.cur);render()}},
  trade:o=>proposeTrade(o)
};
function act(a,...args){
  if(NET.role==='client'){if(NET.host&&NET.host.open)NET.host.send({t:'act',a,args});return}
  const f=ACTIONS[a];if(f)f(...args);
}

/* ---------- Preguntas a un jugador concreto (subastas, tratos) ---------- */
function ask(pi,spec,cb){
  NET.pending++;
  let answered=false;
  const done=v=>{if(answered)return;answered=true;NET.pending=Math.max(0,NET.pending-1);cb(v)};
  const p=G.players[pi],def=spec.kind==='bid'?null:false;
  if(NET.role==='host'&&p.net&&p.net!=='host'){
    const c=NET.conns[p.net];
    if(!c||!c.open)return done(def);
    const id=++NET.askN;NET.asks[id]={done,pi,def};
    c.send({t:'ask',id,spec});renderControls();return;
  }
  showAsk(spec,done);
}
function showAsk(spec,cb){
  if(spec.kind==='bid'){
    modal(spec.html+`<input id="bid" class="bidin" type="number" min="${spec.min}" max="${spec.max}" step="10" value="${Math.min(spec.min,spec.max)}">`,
      [['Retirarse',()=>cb(null)],['Pujar',()=>{const v=parseInt($('#bid').value,10);
        if(!(v>=spec.min)||v>spec.max){alert(`Puja entre ${money(spec.min)} y ${money(spec.max)}.`);return false}cb(v)},'primary',spec.min>spec.max]]);
    setTimeout(()=>{const b=$('#bid');if(b){b.focus();b.select()}},50);
  } else modal(spec.html,[[spec.no||'No',()=>cb(false)],[spec.yes||'Sí',()=>cb(true),'primary']]);
}

/* ---------- Emisión desde el anfitrión ---------- */
function netEmit(m){if(NET.role!=='host')return;for(const c of Object.values(NET.conns))if(c.open)try{c.send(m)}catch(e){}}
let stateQueued=false;
function netState(){
  if(NET.role!=='host'||!NET.started||stateQueued)return;stateQueued=true;
  queueMicrotask(()=>{stateQueued=false;if(!G)return;
    netEmit({t:'state',G:{...G,log:G.log.slice(0,60)},busy,fx:fxBuy&&Date.now()-fxBuy.t<1200?fxBuy.i:null})});
}

/* ---------- Anfitrión ---------- */
const genCode=()=>Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('');
function hostCreate(name,crew,goal){
  if(!window.Peer)return netError('No se ha podido cargar la librería de red. Comprueba tu conexión a internet.');
  netReset();NET.role='host';NET.code=genCode();NET.goal=goal;NET.seats=[{name,crew,kind:'host',net:'host'}];
  const peer=NET.peer=new Peer(PREFIX+NET.code);
  modal('<h3>Creando la sala…</h3><p class="small">Conectando con el servidor de emparejamiento.</p>',[['Cancelar',()=>{netReset();setupScreen()}]]);
  peer.on('open',()=>renderLobby());
  clearInterval(NET.beat);
  NET.beat=setInterval(()=>{const now=Date.now();
    for(const c of Object.values(NET.conns)){
      if(now-(NET.seen[c.peer]||now)>DEAD){try{c.close()}catch(e){}hostOnClose(c);continue}
      if(c.open)try{c.send({t:'ping'})}catch(e){}
    }},BEAT);
  peer.on('connection',conn=>{
    conn.on('open',()=>{NET.conns[conn.peer]=conn;NET.seen[conn.peer]=Date.now()});
    conn.on('data',m=>{NET.seen[conn.peer]=Date.now();hostOnData(conn,m)});
    conn.on('close',()=>hostOnClose(conn));
    conn.on('error',()=>{});
  });
  peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}});
  peer.on('error',e=>{
    if(e.type==='unavailable-id'&&!NET.started){peer.destroy();return hostCreate(name,crew,goal)}
    if(e.type==='peer-unavailable')return;
    if(!NET.started)netError('Error de red ('+e.type+'). Inténtalo de nuevo.');
  });
}
function uniqueName(n){let name=n,k=2;const names=new Set(NET.seats.map(s=>s.name));while(names.has(name))name=n+' '+k++;return name}
function hostOnData(conn,m){
  if(!m||typeof m!=='object')return;
  if(m.t==='ping')return;
  if(m.t==='bye'){try{conn.close()}catch(e){}hostOnClose(conn);return}
  if(m.t==='hello'){
    const name=String(m.name||'Jugador').trim().slice(0,16)||'Jugador',crew=CREWK[m.crew]?m.crew:'rand';
    if(NET.started){
      const pi=G.players.findIndex(p=>p.left&&!p.out&&p.name===name);
      if(pi<0){conn.send({t:'error',msg:'La partida ya ha empezado. Solo pueden volver a entrar los jugadores que se desconectaron (con el mismo nombre).'});return}
      const p=G.players[pi];p.net=conn.peer;p.cpu=false;p.left=false;
      log(`${p.name} vuelve a la partida.`);toast(`${p.name} ha vuelto`,'good');render();return;
    }
    if(NET.seats.length>=6){conn.send({t:'error',msg:'La sala está llena (máximo 6 jugadores).'});return}
    NET.seats.push({name:uniqueName(name),crew,kind:'remote',net:conn.peer});renderLobby();return;
  }
  if(!G||!NET.started)return;
  if(m.t==='act'){
    if(G.over||busy||G.players[G.cur].net!==conn.peer)return;
    const f=ACTIONS[m.a];if(f)f(...(Array.isArray(m.args)?m.args:[]));return;
  }
  if(m.t==='answer'){
    const a=NET.asks[m.id];if(!a||G.players[a.pi].net!==conn.peer)return;
    delete NET.asks[m.id];a.done(m.v);
  }
}
function hostOnClose(conn){
  if(conn._gone)return;conn._gone=true;
  delete NET.conns[conn.peer];delete NET.seen[conn.peer];
  if(NET.role!=='host')return;
  if(!NET.started){NET.seats=NET.seats.filter(s=>s.net!==conn.peer);renderLobby();return}
  const pi=G.players.findIndex(p=>p.net===conn.peer);if(pi<0)return;
  const p=G.players[pi];
  if(!p.out){p.cpu=true;p.left=true;log(`${p.name} se ha desconectado. La CPU juega por ${p.name} hasta que vuelva.`);toast(`${p.name} se ha desconectado`,'bad')}
  for(const [id,a] of Object.entries(NET.asks))if(a.pi===pi){delete NET.asks[id];a.done(a.def)}
  render();
}
function renderLobby(){
  if(NET.role!=='host'||NET.started)return;
  const link=location.origin+location.pathname+'?sala='+NET.code;
  netEmit({t:'lobby',seats:NET.seats.map(s=>({name:s.name,crew:s.crew,kind:s.kind})),goal:NET.goal,code:NET.code});
  modal(`<div class="setup lobby"><h2><span>SALA ${NET.code}</span></h2>
    <p class="small">Pasa el código o el enlace a tus amigos. Cuando estéis todos, empieza la partida.</p>
    <div class="share"><div class="bigcode">${NET.code}</div><input readonly value="${esc(link)}" id="lk"><button id="cp">Copiar enlace</button></div>
    ${lobbyList(NET.seats,true)}
    <label class="goalsel">Cómo se gana: ${goalSelect(NET.goal)}</label></div>`,
    [['Cerrar sala',()=>{netReset();setupScreen()}],
     ['Añadir CPU',()=>{if(NET.seats.length<6)NET.seats.push({name:uniqueName(CPU_NAMES[NET.seats.length%6]),crew:'rand',kind:'cpu'});renderLobby()},'',NET.seats.length>=6],
     ['Empezar partida',hostStart,'primary',NET.seats.length<2]]);
  $('#cp').onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(link);$('#cp').textContent='¡Copiado!'};
  $('#goal').onchange=e=>{NET.goal=+e.target.value;renderLobby()};
  document.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{NET.seats.splice(+b.dataset.rm,1);renderLobby()});
}
const goalSelect=g=>`<select id="goal">${[[0,'Clásico: último que no quiebre'],[5,'Rápido: 5 lingotes de oro'],[8,'Medio: 8 lingotes de oro']].map(([v,t])=>`<option value="${v}" ${+g===v?'selected':''}>${t}</option>`).join('')}</select>`;
function lobbyList(seats,canRemove){
  return `<div class="lseats">${seats.map((s,k)=>`<div class="lrow">${tokHTML({col:COLORS[k],seat:k,name:s.name})}
    <b>${esc(s.name)}</b><span class="ltag ${s.kind}">${s.kind==='host'?'Anfitrión':s.kind==='cpu'?'CPU':'Online'}</span>
    <span class="small">${s.crew==='rand'?'Personaje al azar':CREWK[s.crew].n}</span>
    ${canRemove&&s.kind==='cpu'?`<button data-rm="${k}">Quitar</button>`:'<span></span>'}</div>`).join('')}
    ${seats.length<6?'<div class="lrow empty"><span class="thinking"><i></i><i></i><i></i></span> Esperando jugadores…</div>':''}</div>`;
}
function hostStart(){
  if(NET.seats.length<2)return false;
  const seats=NET.seats.map(s=>({...s})),used=new Set();
  seats.forEach(s=>{if(s.crew!=='rand'&&used.has(s.crew))s.crew='rand';if(s.crew!=='rand')used.add(s.crew)});
  const pool=shuffle(CREW.map(c=>c.k).filter(k=>!used.has(k)));seats.forEach(s=>{if(s.crew==='rand')s.crew=pool.pop()});
  NET.started=true;
  newGame(seats.map(s=>({name:s.name,cpu:s.kind==='cpu',crew:s.crew,net:s.kind==='cpu'?null:s.net})),NET.goal);
}

/* ---------- Invitado ---------- */
function clientJoin(code,name,crew){
  if(!window.Peer)return netError('No se ha podido cargar la librería de red. Comprueba tu conexión a internet.');
  code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(code.length<4)return netError('Escribe el código de la sala que te ha pasado el anfitrión.');
  netReset();NET.role='client';NET.code=code;
  modal(`<h3>Entrando en la sala ${esc(code)}…</h3><p class="small">Conectando con el anfitrión.</p>`,[['Cancelar',()=>{netReset();setupScreen()}]]);
  const peer=NET.peer=new Peer();
  peer.on('open',id=>{
    NET.myId=id;
    const c=NET.host=peer.connect(PREFIX+code,{reliable:true,serialization:'json'});
    c.on('open',()=>{c.send({t:'hello',name,crew});NET.lastHost=Date.now();
      clearInterval(NET.beat);
      NET.beat=setInterval(()=>{if(NET.role!=='client')return;
        if(Date.now()-NET.lastHost>DEAD+3000){netError('El anfitrión no responde: puede que haya cerrado el navegador o perdido la conexión.');return}
        if(c.open)try{c.send({t:'ping'})}catch(e){}},BEAT)});
    c.on('data',clientOnData);
    c.on('close',()=>{if(NET.role==='client')netError('Se ha perdido la conexión con el anfitrión. Si fue un corte, vuelve a entrar con el mismo nombre.')});
  });
  peer.on('error',e=>netError(e.type==='peer-unavailable'?'No hay ninguna sala abierta con ese código.':'Error de red ('+e.type+').'));
}
function clientOnData(m){
  if(!m||typeof m!=='object')return;
  NET.lastHost=Date.now();if(m.t==='ping')return;
  switch(m.t){
    case 'lobby':
      if(NET.started)return;
      modal(`<div class="setup lobby"><h2><span>SALA ${esc(m.code)}</span></h2><p class="small">Estás dentro. El anfitrión empezará la partida cuando estéis todos.</p>
        ${lobbyList(m.seats,false)}<p class="small">Modo: ${m.goal?`gana quien junte ${m.goal} lingotes`:'clásico'}</p></div>`,
        [['Salir',()=>{netReset();setupScreen()}]]);break;
    case 'state':{
      const first=!NET.started;NET.started=true;G=m.G;busy=!!m.busy;
      if(m.fx!=null)fxBuy={i:m.fx,t:Date.now()};
      if(first)closeModal();render();break}
    case 'dice':if(G){G.dice=m.dice;spinDice()}break;
    case 'mv':if(G&&G.players[m.pi]){G.players[m.pi].pos=m.pos;placeTokens(m.pi)}break;
    case 'toast':toast(m.text,m.kind);break;
    case 'card':if(G){clearTimeout(NET.cardTimer);modal(cardFront(m.type,m.text,G.players[m.pi]),[]);
      NET.cardTimer=setTimeout(()=>{if($('#modal .cardf'))closeModal()},2600)}break;
    case 'ask':showAsk(m.spec,v=>{if(NET.host&&NET.host.open)NET.host.send({t:'answer',id:m.id,v})});break;
    case 'win':showWin(m.pi);break;
    case 'error':netError(m.msg);break;
  }
}

/* ---------- Común ---------- */
function netReset(){
  const p=NET.peer;
  Object.assign(NET,{role:'local',peer:null,seen:{},lastHost:0,conns:{},host:null,myId:null,code:'',seats:[],asks:{},pending:0,started:false});
  clearTimeout(NET.cardTimer);clearTimeout(cpuTimer);clearInterval(NET.beat);
  try{p&&p.destroy()}catch(e){}
}
function netError(msg){
  const wasClient=NET.role==='client';
  if(wasClient){netReset()}
  modal(`<h3>Partida online</h3><p>${esc(msg)}</p>`,[['Volver al menú',()=>{netReset();setupScreen()},'primary']]);
}
addEventListener('beforeunload',e=>{if(NET.role==='host'&&NET.started&&G&&!G.over){e.preventDefault();e.returnValue=''}});
addEventListener('pagehide',()=>{try{if(NET.role==='client'&&NET.host&&NET.host.open)NET.host.send({t:'bye'})}catch(e){}});
