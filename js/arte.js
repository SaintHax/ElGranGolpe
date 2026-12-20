/* ======================= ARTE =======================
   Ilustraciones propias en SVG (trazo de 24×24). Sin imágenes externas. */
const ICONS={
go:'<path d="M21 12H5M11 5l-7 7 7 7"/>',
spray:'<path d="M7 9h8v11a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1z"/><path d="M9 5h4v4H9zM17 4h.01M20 3h.01M19 7h.01M21 10h.01M7 13h8"/>',
sack:'<path d="M6 10c0-2 2-3 6-3s6 1 6 3l1 9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M9 7l1-3h4l1 3M9 13l2 2M14 12l-1 3"/>',
washer:'<rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="13" r="5"/><path d="M7 6h2M14 6h3M10 13a2 2 0 0 1 4 0"/>',
van:'<path d="M2 16V8a2 2 0 0 1 2-2h10l4 4h2a2 2 0 0 1 2 2v4zM14 6v4h4"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l2 2M18 5l2 2"/>',
eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4M12 15v2"/>',
mask:'<path d="M4 5h16v6a8 8 0 0 1-16 0z"/><path d="M7.5 10h3M13.5 10h3M9 15c1.5 1 4.5 1 6 0"/>',
jail:'<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M8 3v18M12 3v18M16 3v18M4 12h16"/>',
crate:'<path d="M3 8l9-4 9 4-9 4zM3 8v9l9 4 9-4V8M12 12v9M7.5 6l9 4"/>',
laptop:'<rect x="4" y="5" width="16" height="11" rx="1"/><path d="M2 19h20M8 9l-2 2 2 2M16 9l2 2-2 2M13 8l-2 6"/>',
stamp:'<path d="M9 3h6v4l-1 3h4a2 2 0 0 1 2 2v3H4v-3a2 2 0 0 1 2-2h4L9 7zM4 19h16"/>',
garage:'<path d="M3 10l9-6 9 6v11H3zM7 21v-8h10v8M7 16h10M7 19h10"/>',
tunnel:'<path d="M3 21v-9a9 9 0 0 1 18 0v9M7 21v-9a5 5 0 0 1 10 0v9M3 21h18M9 17h6"/>',
anchor:'<circle cx="12" cy="5" r="2"/><path d="M12 7v14M8 11h8M5 15a7 7 0 0 0 14 0"/>',
containers:'<rect x="3" y="13" width="18" height="7"/><rect x="6" y="6" width="12" height="7"/><path d="M7 13v7M11 13v7M15 13v7M10 6v7M14 6v7"/>',
cocktail:'<path d="M5 4h14l-7 8zM12 12v8M8 20h8M15 4l3-2M7 6h10"/>',
pin:'<path d="M12 22s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
chip:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
diamond:'<path d="M6 3h12l4 6-10 12L2 9zM2 9h20M9 3 7 9l5 12 5-12-2-6"/>',
painting:'<rect x="3" y="4" width="18" height="14"/><path d="M3 15l5-5 4 4 3-3 6 6M12 18v3M9 21h6"/><circle cx="16" cy="8" r="1.5"/>',
heli:'<path d="M3 5h18M12 5v3M6 12a4 4 0 0 1 4-4h5a4 4 0 0 1 4 4v2a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM6 12H2M9 19h9M11 16v3M16 16v3"/>',
chart:'<path d="M3 3v18h18M7 15l4-4 3 3 6-7M16 7h4v4"/>',
tower:'<path d="M7 21V5l5-3 5 3v16M4 21h16M10 8h1M13 8h1M10 12h1M13 12h1M10 16h1M13 16h1"/>',
printer:'<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7"/><path d="M9 17h6"/>',
bell:'<path d="M4 17h16M3 20h18M5 17a7 7 0 0 1 14 0M12 8V6M10 6h4"/>',
siren:'<path d="M7 18v-6a5 5 0 0 1 10 0v6M5 21h14v-3H5zM12 2v2M4 6l1.5 1.5M20 6l-1.5 1.5M10 12a2 2 0 0 1 2-2"/>',
bank:'<path d="M3 9l9-5 9 5zM5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 21h18M3 18h18"/>',
vault:'<rect x="3" y="3" width="18" height="17" rx="2"/><circle cx="12" cy="11.5" r="5"/><path d="M12 6.5v10M7 11.5h10M6 20v2M18 20v2"/>',
bars:'<path d="M3 20l2-5h6l2 5zM11 20l2-5h6l2 5zM7 15l2-5h6l2 5z"/>',
boat:'<path d="M2 15h17l3-3H8L5 9H3zM2 19c2 1 4 1 6 0s4-1 6 0 4 1 6 0"/>',
chest:'<path d="M3 10a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v10H3zM3 12h18M10 12v3h4v-3"/>',
envelope:'<rect x="3" y="6" width="18" height="13" rx="1"/><path d="M3 7l9 6 9-6"/>',
coins:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v4c0 1.7 3 3 7 3s7-1.3 7-3V6M5 10v4c0 1.7 3 3 7 3s7-1.3 7-3v-4M5 14v4c0 1.7 3 3 7 3s7-1.3 7-3v-4"/>',
bag:'<path d="M9 3h6l-2 4h-2zM8 7h8c3 3 5 6 5 9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4c0-3 2-6 5-9z"/><path d="M14 11.5c-.6-.8-3.6-1-3.6.6s3.6 1 3.6 2.6-3 1.4-3.6.6M12 10v8"/>',
hat:'<path d="M7 17V5h10v12M3 17h18v2H3zM7 13h10"/>',
car:'<path d="M3 16v-3l2-5h14l2 5v3zM3 13h18"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
fox:'<path d="M4 4l4 5h8l4-5v8l-8 8-8-8z"/><path d="M9 13h.01M15 13h.01M11 16h2"/>',
glasses:'<circle cx="7" cy="14" r="3"/><circle cx="17" cy="14" r="3"/><path d="M10 14h4M4 13 3 8M20 13l1-5"/>',
speech:'<path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5"/>',
plane:'<path d="M2 13l20-8-6 15-4-6zM12 14l10-9"/>',
pen:'<path d="M12 2l5 7-5 13-5-13zM12 9v4"/><circle cx="12" cy="14" r="1"/>',
pick:'<path d="M4 9c4-4 12-4 16 0M12 6v15"/>',
cross:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
wrench:'<path d="M15 3a5 5 0 0 0-1 6l-10 10 2 2 10-10a5 5 0 0 0 6-1l-3-1-1-3z"/>',
moon:'<path d="M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z"/>',
trophy:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8M9 18h6"/>',
ingot:'<path d="M5 18l3-8h8l3 8zM8 10l1-3h6l1 3"/>',
handshake:'<path d="M2 11l4-4 4 2 3-2 3 1 4 4M6 15l3 3 2-1 2 2 2-1 2 1 3-4M2 11l4 4M22 11l-4 4"/>',
dice:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 8h.01M16 16h.01M12 12h.01M16 8h.01M8 16h.01" stroke-width="3"/>',
cpu:'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4M10 10h4v4h-4z"/>'
};
const ART=['go','spray','bag','sack','washer','van','key','eye','lock','mask','jail','crate','laptop','stamp','garage','tunnel','anchor','bag','containers','cocktail',
'pin','chip','eye','diamond','painting','heli','chart','tower','printer','bell','siren','bank','vault','bag','bars','boat','eye','chest','envelope','coins'];
const TOKART=['key','hat','car','diamond','anchor','fox'];
const CREWART={estratega:'glasses',cerrajera:'lock',labia:'speech',piloto:'plane',tinta:'pen',topo:'pick',doc:'cross',mecanica:'wrench',sombra:'moon'};

const ico=(name,cls='',sw=1.6)=>`<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]||''}</svg>`;
const spIco=(i,cls)=>ico(ART[i],cls);

/* Ficha metálica grabada */
function tokHTML(p,cls=''){
  const k=TOKART[p.seat??0];
  return `<div class="tok ${cls}${p.jail?' jailed':''}" title="${esc(p.name)}"><svg viewBox="0 0 40 40">
    <ellipse cx="20" cy="35" rx="15" ry="4" fill="#0006"/>
    <circle cx="20" cy="20" r="17" fill="url(#metal)" stroke="${p.col}" stroke-width="3.5"/>
    <circle cx="20" cy="20" r="13" fill="none" stroke="#fff6" stroke-width="1"/>
    <g transform="translate(8.6 8.6)" fill="none" stroke="#fffa" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</g>
    <g transform="translate(8 8)" fill="none" stroke="#2c2f35" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</g>
  </svg></div>`;
}
const tokMini=p=>tokHTML(p,'inline');

/* Carta de personaje */
function crewCard(k,big){const c=CREWK[k];
  return `<div class="crew${big?' big':''}"><div class="crewart">${ico(CREWART[k],'',1.4)}</div><div><div class="crewname">${c.n}</div><div class="crewtxt">${c.d}</div></div></div>`}

/* Billete */
const billHTML=(v,col,k)=>`<div class="bill${k>1?' stack':''}" style="--bc:${col}" title="${k} billete(s) de $${v}"><span class="bv">${v}</span><span class="bt">BANCO DEL GOLPE</span>${k>1?`<em>×${k}</em>`:''}</div>`;
