/* ======================= DATOS ======================= */
const GROUPS={brown:'#8b5a2b',lightblue:'#6cc8ea',pink:'#d6409f',orange:'#f08a1c',red:'#e0272b',yellow:'#e9d31a',green:'#1f9e48',darkblue:'#1c4fa0'};
const SP=[
{t:'go',n:'SALIDA',ic:'➡️',sub:'Cobra 200€ al pasar'},
{t:'prop',n:'Callejón del Grafitero',g:'brown',p:60,h:50,r:[2,10,30,90,160,250]},
{t:'chest',n:'Botín',ic:'💰'},
{t:'prop',n:'Plaza del Trapero',g:'brown',p:60,h:50,r:[4,20,60,180,320,450]},
{t:'tax',n:'Impuesto de blanqueo',ic:'💸',amt:200},
{t:'st',n:'Furgoneta de huida',ic:'🚐',p:200},
{t:'prop',n:'Calle del Cerrajero',g:'lightblue',p:100,h:50,r:[6,30,90,270,400,550]},
{t:'chance',n:'Soplo',ic:'❓'},
{t:'prop',n:'Avenida de las Ganzúas',g:'lightblue',p:100,h:50,r:[6,30,90,270,400,550]},
{t:'prop',n:'Paseo del Disfraz',g:'lightblue',p:120,h:50,r:[8,40,100,300,450,600]},
{t:'jail',n:'CALABOZO',ic:'🔒',sub:'o solo de visita'},
{t:'prop',n:'Mercado Negro',g:'pink',p:140,h:100,r:[10,50,150,450,625,750]},
{t:'ut',n:'Centralita hackeada',ic:'💻',p:150},
{t:'prop',n:'Taller de Falsificación',g:'pink',p:140,h:100,r:[10,50,150,450,625,750]},
{t:'prop',n:'Garaje Clandestino',g:'pink',p:160,h:100,r:[12,60,180,500,700,900]},
{t:'st',n:'Túnel secreto',ic:'🕳️',p:200},
{t:'prop',n:'Muelle de Contrabando',g:'orange',p:180,h:100,r:[14,70,200,550,750,950]},
{t:'chest',n:'Botín',ic:'💰'},
{t:'prop',n:'Almacén del Puerto',g:'orange',p:180,h:100,r:[14,70,200,550,750,950]},
{t:'prop',n:'Club Nocturno',g:'orange',p:200,h:100,r:[16,80,220,600,800,1000]},
{t:'free',n:'PUNTO DE ENCUENTRO',ic:'🤝',sub:'Descansa'},
{t:'prop',n:'Casino Imperial',g:'red',p:220,h:150,r:[18,90,250,700,875,1050]},
{t:'chance',n:'Soplo',ic:'❓'},
{t:'prop',n:'Joyería Esmeralda',g:'red',p:220,h:150,r:[18,90,250,700,875,1050]},
{t:'prop',n:'Galería de Arte',g:'red',p:240,h:150,r:[20,100,300,750,925,1100]},
{t:'st',n:'Helipuerto',ic:'🚁',p:200},
{t:'prop',n:'Bolsa de Valores',g:'yellow',p:260,h:150,r:[22,110,330,800,975,1150]},
{t:'prop',n:'Torre de Cristal',g:'yellow',p:260,h:150,r:[22,110,330,800,975,1150]},
{t:'ut',n:'Imprenta clandestina',ic:'🖨️',p:150},
{t:'prop',n:'Hotel Palacio',g:'yellow',p:280,h:150,r:[24,120,360,850,1025,1200]},
{t:'gojail',n:'¡OS HAN PILLADO!',ic:'🚨',sub:'Ve al calabozo'},
{t:'prop',n:'Banco del Norte',g:'green',p:300,h:200,r:[26,130,390,900,1100,1275]},
{t:'prop',n:'Cámara Acorazada',g:'green',p:300,h:200,r:[26,130,390,900,1100,1275]},
{t:'chest',n:'Botín',ic:'💰'},
{t:'prop',n:'Depósito de Lingotes',g:'green',p:320,h:200,r:[28,150,450,1000,1200,1400]},
{t:'st',n:'Lancha rápida',ic:'🚤',p:200},
{t:'chance',n:'Soplo',ic:'❓'},
{t:'prop',n:'Bóveda del Tesoro',g:'darkblue',p:350,h:200,r:[35,175,500,1100,1300,1500]},
{t:'tax',n:'Soborno',ic:'🤫',amt:100},
{t:'prop',n:'Reserva de Oro',g:'darkblue',p:400,h:200,r:[50,200,600,1400,1700,2000]}
];
const CHANCE=[
{x:'Avanza hasta la Salida y cobra 200€.',k:'to',v:0},
{x:'Un contacto te cita en la Galería de Arte. Si pasas por la Salida, cobra 200€.',k:'to',v:24},
{x:'Avanza hasta el Mercado Negro. Si pasas por la Salida, cobra 200€.',k:'to',v:11},
{x:'Avanza hasta la Reserva de Oro.',k:'to',v:39},
{x:'Ve a la Furgoneta de huida. Si pasas por la Salida, cobra 200€.',k:'to',v:5},
{x:'Ve al vehículo de huida más cercano. Si tiene dueño, paga el doble del alquiler.',k:'nearSt'},
{x:'Ve al vehículo de huida más cercano. Si tiene dueño, paga el doble del alquiler.',k:'nearSt'},
{x:'Ve a la instalación más cercana. Si tiene dueño, paga 10 veces lo que sacaste en los dados.',k:'nearUt'},
{x:'Un guardia se distrae: cobra 50€.',k:'money',v:50},
{x:'SALIR DEL CALABOZO GRATIS. Guárdala hasta que la necesites.',k:'jailCard'},
{x:'Retrocede 3 casillas.',k:'back',v:3},
{x:'Os han pillado. Ve directamente al calabozo sin pasar por la Salida.',k:'jail'},
{x:'Reformas en tus escondites: paga 25€ por casa y 100€ por hotel.',k:'repairs',v:[25,100]},
{x:'Multa por exceso de velocidad: paga 15€.',k:'money',v:-15},
{x:'Te eligen jefe de la banda: paga 50€ a cada jugador.',k:'payEach',v:50},
{x:'Encuentras un lingote olvidado en el túnel. ¡Quédatelo!',k:'ingot'}];
const CHEST=[
{x:'Avanza hasta la Salida y cobra 200€.',k:'to',v:0},
{x:'Error del banco a tu favor: cobra 200€.',k:'money',v:200},
{x:'Honorarios del abogado: paga 50€.',k:'money',v:-50},
{x:'Vendes el material sobrante: cobra 50€.',k:'money',v:50},
{x:'SALIR DEL CALABOZO GRATIS. Guárdala hasta que la necesites.',k:'jailCard'},
{x:'Os han pillado. Ve directamente al calabozo sin pasar por la Salida.',k:'jail'},
{x:'Es tu cumpleaños: cada jugador te da 10€.',k:'collectEach',v:10},
{x:'Devolución de impuestos: cobra 20€.',k:'money',v:20},
{x:'Gastos médicos: paga 100€.',k:'money',v:-100},
{x:'Vence tu seguro de vida: cobra 100€.',k:'money',v:100},
{x:'Pagas al falsificador: 50€.',k:'money',v:-50},
{x:'Asesoras a otra banda: cobra 25€.',k:'money',v:25},
{x:'Reparaciones en la guarida: paga 40€ por casa y 115€ por hotel.',k:'repairs',v:[40,115]},
{x:'Un soplón te vende un lingote: recibes 1 lingote de oro.',k:'ingot'},
{x:'Recibes una herencia: cobra 100€.',k:'money',v:100},
{x:'Recuperas unos ahorros escondidos: cobra 100€.',k:'money',v:100}];
const CREW=[
{k:'estratega',n:'La Estratega',ic:'🧠',d:'Cobra 250€ (en vez de 200€) al pasar por la Salida.'},
{k:'cerrajera',n:'La Cerrajera',ic:'🔐',d:'Su fianza para salir del calabozo es solo 20€.'},
{k:'labia',n:'Pico de Oro',ic:'🗣️',d:'Compra propiedades al banco con un 10% de descuento.'},
{k:'piloto',n:'El Piloto',ic:'🛩️',d:'Paga la mitad del alquiler en los vehículos de huida.'},
{k:'tinta',n:'Tinta',ic:'🖋️',d:'Paga la mitad en las casillas de impuestos.'},
{k:'topo',n:'El Topo',ic:'⛏️',d:'Cada lingote le vale 150€ al venderlo (en vez de 100€).'},
{k:'doc',n:'Doc',ic:'🩺',d:'Paga la mitad en las cartas que le cobran dinero.'},
{k:'mecanica',n:'Llave Inglesa',ic:'🔧',d:'Construye casas y hoteles un 20% más barato.'},
{k:'sombra',n:'La Sombra',ic:'🌑',d:'Al caer en «¡Os han pillado!» tiene un 50% de escapar.'}];
const CREWK=Object.fromEntries(CREW.map(c=>[c.k,c]));
const TOKENS=['🗝️','🎩','🚗','💎','⚓','🦊'];
const TOKNAMES=['Llave','Chistera','Coche','Diamante','Ancla','Zorro'];
const COLORS=['#e63946','#2a9d8f','#f4a261','#6a4cff','#d4b106','#ff66c4'];
const BILLS=[[500,'#f2a65a'],[100,'#efe3a0'],[50,'#c7a6e8'],[20,'#9fd8a4'],[10,'#a6d3f2'],[5,'#f4b6c8'],[1,'#ffffff']];
const SAVE_KEY='granGolpe.v3';
const INGOTS=22;

