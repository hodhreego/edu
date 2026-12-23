/* RobIox — 104 · Rafting das Cachoeiras 3D 🌊 (substitui o 2D, mesma chave "rafting").
   Bote 3D descendo um rio com margens, árvores e pedras: arraste para os lados
   (ou botões ◀ ▶ / setas) para desviar das pedras 🪨, pegue moedas 🪙 e chegue
   à cachoeira no fim do percurso. Bater na pedra perde vida ❤️ e velocidade.
   Pergunta embaixo (RBX3D.rodada) antes da descida: acertar dá remada forte 🚣
   (segure o botão REMAR / arraste para cima / Espaço para acelerar).
   10 fases: rio mais longo e estreito, correnteza mais rápida, mais pedras.
   Progresso salvo via RBX_QZKIT.prog(api,'rafting3d') {fase,moedas,recorde}. Original. */
(function(){
window.RBX_JOGOS=window.RBX_JOGOS||{};

/* ===== Física/objetivo puros (sem DOM) — usados pelo jogo e testáveis ===== */
function clamp(v,a,b){v=+v;if(!isFinite(v))v=0;return v<a?a:(v>b?b:v)}
var COMPRIMENTO_PADRAO=240;
function configFase(fase){
 fase=Math.max(1,Math.min(10,Math.round(fase)||1));
 return{fase:fase,
  comprimento:222+18*fase,                     /* 240 .. 402 un até a cachoeira */
  correnteza:12.5+fase*0.95,                   /* 13.5 .. 22 un/s rio abaixo */
  larguraRio:18-fase*0.6,                      /* rio estreita: 17.4 .. 12 */
  pedras:6+Math.round(fase*1.7),               /* 8 .. 23 pedras (+ pares no fim) */
  moedas:10+2*fase,                            /* 12 .. 30 moedas */
  vidas:fase<=3?4:3,
  remada:5,remadaForte:9};                     /* bônus de velocidade remando */
}
function novoEstado(cfgOuFase){
 var cfg=(cfgOuFase&&typeof cfgOuFase==='object')?cfgOuFase:configFase(cfgOuFase||1);
 return{fase:cfg.fase,x:0,z:0,vx:0,velocidade:6,tempo:0,distancia:0,
  correnteza:cfg.correnteza,larguraRio:cfg.larguraRio,comprimento:cfg.comprimento,
  remada:cfg.remada,remadaForte:cfg.remadaForte,vidas:cfg.vidas,
  invencivel:0,chegou:false,vantagem:false};
}
/* vantagem de acertar a pergunta: remada forte + leme mais firme */
function aplicarVantagem(estado){
 if(estado)estado.vantagem=true;
 return estado;
}
function chegou(z,comprimento){
 if(z&&typeof z==='object'){comprimento=z.comprimento;z=z.z}
 return z<=-((comprimento>0)?comprimento:COMPRIMENTO_PADRAO);
}
function passoBote(estado,dt,controle){
 if(!estado)estado=novoEstado(1);
 var cfg=configFase(estado.fase||1);
 if(estado.x==null)estado.x=0; if(estado.z==null)estado.z=0;
 if(estado.vx==null)estado.vx=0; if(estado.velocidade==null)estado.velocidade=6;
 if(estado.correnteza==null)estado.correnteza=cfg.correnteza;
 if(estado.larguraRio==null)estado.larguraRio=cfg.larguraRio;
 if(estado.comprimento==null)estado.comprimento=cfg.comprimento;
 if(estado.remada==null)estado.remada=cfg.remada;
 if(estado.remadaForte==null)estado.remadaForte=cfg.remadaForte;
 if(estado.vidas==null)estado.vidas=cfg.vidas;
 if(estado.invencivel==null)estado.invencivel=0;
 if(estado.tempo==null)estado.tempo=0;
 controle=controle||{};
 var cx=clamp(controle.x,-1,1);
 dt=clamp(dt,0,30);
 if(dt<=0)return estado;
 var passos=Math.max(1,Math.ceil(dt/(1/60))),h=dt/passos;
 var limiteX=Math.max(1,estado.larguraRio/2-1.7);
 for(var i=0;i<passos;i++){
  var alvoVel;
  if(estado.chegou)alvoVel=0;
  else{
   alvoVel=estado.correnteza+(controle.remar
    ?(estado.vantagem?estado.remadaForte:estado.remada):0);
   if(controle.freio)alvoVel*=0.5;
  }
  estado.velocidade+=(alvoVel-estado.velocidade)*(1-Math.exp(-0.85*h));
  var velLat=(8+estado.velocidade*0.42)*(estado.vantagem?1.25:1);
  estado.vx+=(cx*velLat-estado.vx)*(1-Math.exp(-3.2*h));
  estado.x+=estado.vx*h;
  estado.z-=estado.velocidade*h;
  estado.tempo+=h;
  if(estado.invencivel>0)estado.invencivel=Math.max(0,estado.invencivel-h);
  if(estado.x<-limiteX){estado.x=-limiteX;estado.vx=Math.max(0,estado.vx)}
  if(estado.x> limiteX){estado.x= limiteX;estado.vx=Math.min(0,estado.vx)}
  if(!estado.chegou&&chegou(estado.z,estado.comprimento))estado.chegou=true;
  estado.distancia=-estado.z;
 }
 return estado;
}
/* bateuPedra(estado,pedra) ou bateuPedra(x,z,pedra); pedra={x,z,raio} */
function bateuPedra(a,b,c){
 var x,z,pedra;
 if(a&&typeof a==='object'){x=a.x;z=a.z;pedra=b}
 else{x=a;z=b;pedra=c}
 if(!pedra)return false;
 var dx=x-pedra.x,dz=z-pedra.z,raio=(pedra.raio||1.6)+1.2; /* raio da pedra + bote */
 return dx*dx+dz*dz<raio*raio;
}
/* aplica o choque: perde vida e velocidade, quica para o lado, fica invencível */
function aplicarBatida(estado,pedra){
 if(!estado||estado.invencivel>0||estado.chegou)return false;
 estado.vidas=Math.max(0,(estado.vidas==null?3:estado.vidas)-1);
 estado.velocidade*=0.35;
 estado.vx=(estado.x>=(pedra?pedra.x:0)?1:-1)*8;
 estado.invencivel=1.4;
 return true;
}
function pontuacaoChegada(vidas,moedas,vantagem){
 return 60+Math.max(0,vidas||0)*15+Math.max(0,moedas||0)*5+(vantagem?10:0);
}
var FISICA={configFase:configFase,objetivo:configFase,novoEstado:novoEstado,
 passoBote:passoBote,aplicarVantagem:aplicarVantagem,
 bateuPedra:bateuPedra,aplicarBatida:aplicarBatida,chegou:chegou,
 pontuacaoChegada:pontuacaoChegada,COMPRIMENTO_PADRAO:COMPRIMENTO_PADRAO};
function rng(seed){return function(){seed=(seed*9301+49297)%233280;return seed/233280}}

window.RBX_JOGOS.rafting={nome:'104 · Rafting das Cachoeiras 3D 🌊',icone:'🌊',destaque:true,servidor:true,numero:104,
desc:'Desça o rio de bote em 3D! Arraste para desviar das pedras 🪨, pegue moedas 🪙 e chegue à cachoeira. Acerte a pergunta para remar forte 🚣!',
fisica:FISICA,
start:function(api){
 var K=window.RBX_QZKIT;
 if(!K||!window.THREE||!window.RBX3D){if(api.onClose)api.onClose();return}
 var PG=K.prog(api,'rafting3d');
 var S=(PG&&typeof PG.get==='function')?PG.get():PG;
 if(!S||typeof S!=='object')S={fase:1,moedas:0,recorde:0};
 S.fase=Math.max(1,Math.min(10,S.fase||1));S.moedas=S.moedas||0;S.recorde=S.recorde||0;
 function save(){try{if(PG&&typeof PG.set==='function')PG.set(S)}catch(e){}}
 function beep(f,d,tipo){try{if(B&&B.K.beep)B.K.beep(f,d||0.25,tipo||'triangle',0.05)}catch(e){}}

 var cfg=configFase(S.fase),E=novoEstado(cfg);
 var G={modo:'menu',tempo:0,moedas:0,hudT:0,tremer:0,splashT:0,naufragou:false,remando:false};
 var mundo=null,pedras=[],itens=[],nuvens=[],faixas=[];
 var bote,remoE,remoD,bandeiraBote;
 var controle={dragX:0,btnX:0,teclaX:0,dragRemar:false,dragFreio:false,btnRemar:false,teclaRemar:false,teclaFreio:false};
 function controleAtual(){return{
  x:clamp(controle.dragX+controle.btnX+controle.teclaX,-1,1),
  remar:controle.dragRemar||controle.btnRemar||controle.teclaRemar,
  freio:controle.dragFreio||controle.teclaFreio}}

 var B=window.RBX3D.base(api,{camPos:[10,13,26],camLook:[0,2,-20],ceu:0x7ec8f7,
  neblina:0xa8d4f0,chaoLuz:0x2f6b2f,nuvens:10,
  tuto:'👆 Arraste / ◀ ▶ para desviar das pedras 🪨 · segure 🚣 REMAR para acelerar!',
  step:function(dt){
   if(!bote)return;
   G.tempo+=dt;
   nuvens.forEach(function(n){
    n.position.x+=dt*1.1;
    if(n.position.x>95)n.position.x=-95;
    if(n.position.z>E.z+35){n.position.z-=280;n.position.x=(Math.random()-0.5)*150}});
   var ctrl=controleAtual();
   G.remando=G.modo==='rio'&&ctrl.remar;
   if(G.modo==='rio'){
    passoBote(E,dt,ctrl); /* física 100% da função pura */
    verificarPedras();coletar();
    if(E.chegou)chegar();
    /* respingos na proa */
    G.splashT-=dt;
    if(G.splashT<=0&&E.velocidade>9){G.splashT=0.32;
     B.explodir(E.x+(Math.random()<0.5?-1.7:1.7),0.5,E.z-3.2,
      [0xbfe9ff,0xffffff,0x38bdf8],5)}
   }else if(G.modo==='fim'&&E.chegou){
    passoBote(E,dt,{x:0}); /* bote desliza e para na cachoeira */
   }
   /* faixas de correnteza passando */
   faixas.forEach(function(f){
    f.position.z+=dt*(3.5+E.velocidade*0.5);
    if(f.position.z>E.z+20){f.position.z-=150;
     f.position.x=(Math.random()-0.5)*Math.max(2,cfg.larguraRio-3)}});
   /* bote acompanha o estado físico, balançando nas ondas */
   var onda=Math.sin(G.tempo*3.1+E.z*0.35)*0.13;
   bote.position.set(E.x,0.25+onda,E.z);
   bote.rotation.z=G.naufragou?Math.min(Math.PI,bote.rotation.z+dt*2.2)
    :clamp(-E.vx*0.03,-0.4,0.4)+Math.sin(G.tempo*2.6)*0.045;
   bote.rotation.y=clamp(-E.vx*0.022,-0.35,0.35);
   bote.rotation.x=Math.sin(G.tempo*2.2+E.z*0.3)*0.05+(G.remando?-0.05:0);
   bote.visible=!(E.invencivel>0&&G.modo==='rio'&&Math.floor(G.tempo*12)%2===0);
   var ritmo=G.remando?7.5:3.2,amp=G.remando?0.75:0.35;
   if(remoE)remoE.rotation.x=Math.sin(G.tempo*ritmo)*amp;
   if(remoD)remoD.rotation.x=Math.sin(G.tempo*ritmo+Math.PI)*amp;
   if(bandeiraBote)bandeiraBote.rotation.y=Math.sin(G.tempo*7)*0.5;
   /* câmera */
   var T=B.T,desejo,olhar;
   if(G.modo==='rio'||(G.modo==='fim'&&!G.naufragou)){
    desejo=new T.Vector3(E.x*0.55,13.5,E.z+23);
    olhar=new T.Vector3(E.x*0.8,1,E.z-20);
   }else if(G.modo==='fim'){
    desejo=new T.Vector3(E.x+Math.sin(G.tempo*0.5)*17,9,E.z+Math.cos(G.tempo*0.5)*17);
    olhar=new T.Vector3(E.x,1.5,E.z);
   }else{
    desejo=new T.Vector3(11+Math.sin(G.tempo*0.3)*3,11,27);
    olhar=new T.Vector3(0,2,-18);
   }
   B.cam.position.lerp(desejo,Math.min(1,dt*(G.modo==='rio'?4.2:2)));
   if(G.tremer>0){G.tremer=Math.max(0,G.tremer-dt);
    B.cam.position.x+=(Math.random()-0.5)*G.tremer*2.4;
    B.cam.position.y+=(Math.random()-0.5)*G.tremer*1.8}
   B.cam.lookAt(olhar);
   B.sol.position.set(E.x+30,58,E.z+26);
   B.sol.target.position.set(E.x,0,E.z-10);
   B.sol.target.updateMatrixWorld();
   G.hudT+=dt;if(G.hudT>0.15){G.hudT=0;hud()}
  }});
 if(!B)return;var T=B.T;
 B.painel.style.display='none';

 function m(geo,c,x,y,z,pai){var mesh=new T.Mesh(geo,B.mat(c));
  mesh.position.set(x||0,y||0,z||0);mesh.castShadow=true;mesh.receiveShadow=true;
  (pai||B.sc).add(mesh);return mesh}
 function caixa(w,h,d,c,x,y,z,pai){return m(new T.BoxGeometry(w,h,d),c,x,y,z,pai)}
 function esfera(r,c,x,y,z,pai){return m(new T.SphereGeometry(r,16,12),c,x,y,z,pai)}

 /* ---------- bote 3D com dois remadores ---------- */
 bote=new T.Group();B.sc.add(bote);
 [-1.55,1.55].forEach(function(x){
  var tubo=m(new T.CylinderGeometry(0.85,0.85,6.6,14),0xf97316,x,0.8,0,bote);
  tubo.rotation.x=Math.PI/2;
  var faixa=m(new T.CylinderGeometry(0.88,0.88,0.7,14),0xfacc15,x,0.8,-1.6,bote);
  faixa.rotation.x=Math.PI/2});
 [[-3.1,1.05],[3.1,0.85]].forEach(function(p){
  var tubo=m(new T.CylinderGeometry(0.85,0.85,3.9,14),0xf97316,0,p[1],p[0],bote);
  tubo.rotation.z=Math.PI/2});
 caixa(3.3,0.45,6.3,0x1d4ed8,0,0.5,0,bote);                  /* fundo */
 caixa(3.1,0.4,0.9,0xfde68a,0,0.95,-1.1,bote);               /* bancos */
 caixa(3.1,0.4,0.9,0xfde68a,0,0.95,1.7,bote);
 function remador(z,corColete,corCapacete){
  var g=new T.Group();g.position.set(0,1.15,z);bote.add(g);
  m(new T.CylinderGeometry(0.55,0.68,1.35,12),corColete,0,0.75,0,g); /* colete */
  esfera(0.5,0xffd1a4,0,1.85,0,g);
  var cap=m(new T.SphereGeometry(0.58,14,10,0,Math.PI*2,0,Math.PI/2),corCapacete,0,1.92,0,g);
  cap.scale.y=0.85;
  [-0.75,0.75].forEach(function(x){
   var braco=m(new T.CylinderGeometry(0.19,0.17,1.35,8),corColete,x,0.95,-0.25,g);
   braco.rotation.z=x<0?0.85:-0.85;braco.rotation.x=-0.5});
  return g;
 }
 remador(-1.1,0xfacc15,0xe11d48);
 remador(1.7,0x22c55e,0x2563eb);
 function remo(lado,z){
  var g=new T.Group();g.position.set(lado*1.5,1.9,z);bote.add(g);
  var cabo=m(new T.CylinderGeometry(0.09,0.09,3.4,8),0x92400e,lado*0.85,-0.85,0,g);
  cabo.rotation.z=lado*0.62;
  var pa=caixa(0.55,1.15,0.14,0xf59e0b,lado*1.85,-2.15,0,g);
  pa.rotation.z=lado*0.62;
  return g;
 }
 remoE=remo(-1,-1.1);remoD=remo(1,1.7);
 m(new T.CylinderGeometry(0.07,0.07,3.2,6),0x374151,0,2.4,3.2,bote);
 bandeiraBote=caixa(1.7,1.0,0.1,0x22c55e,0.9,3.7,3.2,bote);

 /* nuvens e faixas de correnteza (recicladas ao longo do rio) */
 for(var ni=0;ni<18;ni++)
  nuvens.push(B.nuvem((Math.random()-0.5)*150,27+Math.random()*18,
   25-Math.random()*270,0.8+Math.random()*1.2));
 for(var fi=0;fi<46;fi++){
  var faixa=new T.Mesh(new T.BoxGeometry(1.4+Math.random()*1.8,0.07,0.55),
   new T.MeshBasicMaterial({color:fi%3?0xbfe9ff:0xffffff,transparent:true,opacity:0.65}));
  faixa.position.set((Math.random()-0.5)*12,0.08,15-Math.random()*150);
  B.sc.add(faixa);faixas.push(faixa)}

 /* ---------- cenário da fase (rio inteiro até a cachoeira) ---------- */
 function limparMundo(){
  if(!mundo)return;
  mundo.traverse(function(o){
   if(o.geometry)o.geometry.dispose();
   if(o.material)o.material.dispose()});
  B.sc.remove(mundo);mundo=null;pedras=[];itens=[];
 }
 function montarMundo(){
  limparMundo();
  mundo=new T.Group();B.sc.add(mundo);
  var R=rng(10400+cfg.fase*91),L=cfg.comprimento,W=cfg.larguraRio;
  var centroZ=-(L/2)+18,compTotal=L+95;
  caixa(W,0.6,compTotal,0x0ea5e9,0,-0.3,centroZ,mundo);       /* água */
  caixa(W*0.55,0.66,compTotal,0x38bdf8,0,-0.3,centroZ,mundo); /* veio claro central */
  [-1,1].forEach(function(lado){
   caixa(3.2,1.1,compTotal,0xf2d492,lado*(W/2+1.6),0.05,centroZ,mundo);   /* areia */
   caixa(52,2.2,compTotal,lado<0?0x37b24d:0x2f9e44,lado*(W/2+29),0.5,centroZ,mundo); /* margem */
   for(var si=0;si<Math.floor(compTotal/18);si++)
    caixa(52,0.1,9,si%2?0x40c057:0x2b8a3e,lado*(W/2+29),1.65,26-si*18,mundo)});
  /* árvores, arbustos, flores e paredões nas margens */
  for(var ai=0;ai<Math.floor(L/11);ai++){
   var ladoA=ai%2?1:-1,az=14-ai*11-R()*6;
   var arv=B.arvore(ladoA*(W/2+6+R()*15),az,0.85+R()*1.0);
   arv.position.y=1.6;mundo.add(arv);
   if(ai%3===0){var arb=esfera(1.15+R(),0x2b8a3e,-ladoA*(W/2+4.2),2.1,az-5,mundo);
    arb.scale.y=0.7}
   if(ai%4===1)esfera(0.4,[0xff6b9d,0xfacc15,0xffffff][ai%3],
    ladoA*(W/2+3.4),1.95,az-3,mundo);
   if(ai%9===4){ /* paredão de pedra na margem */
    caixa(7,9+R()*5,13,0x8a7a68,-ladoA*(W/2+9),4.5,az-8,mundo);
    caixa(5.5,6,10,0x9c8a76,-ladoA*(W/2+7.5),8,az-8,mundo)}
  }
  /* píer e arco de largada */
  caixa(7,0.5,9,0xb07a45,-(W/2+2),0.9,2,mundo);
  [-1,1].forEach(function(lado){
   m(new T.CylinderGeometry(0.35,0.35,10,10),0x92400e,lado*(W/2+1.2),5,4,mundo)});
  caixa(W+4.5,1.7,0.5,0x2563eb,0,9.6,4,mundo);
  for(var bi=0;bi<7;bi++)
   caixa(1.5,1.9,0.16,[0xe11d48,0xfacc15,0x22c55e,0x38bdf8][bi%4],
    -W/2+1.5+bi*(W-3)/6,8.1,4,mundo);
  /* pedras no rio (sempre com passagem livre) */
  pedras=[];
  var n=cfg.pedras;
  for(var pi=0;pi<n;pi++){
   var pz=-38-pi*((L-78)/Math.max(1,n-1))+(R()-0.5)*7;
   var px=(R()-0.5)*2*Math.max(1.5,W/2-2.7);
   var praio=1.3+R()*0.65+cfg.fase*0.02;
   adicionarPedra(px,pz,praio,R);
   if(cfg.fase>=6&&pi%3===2){ /* par de pedras com vão no meio */
    var px2=(px>=0?-1:1)*(W/4+R()*1.2);
    if(Math.abs(px-px2)>6.8)adicionarPedra(px2,pz+(R()-0.5)*3,1.2+R()*0.5,R)}
  }
  function adicionarPedra(x,z,raio,Rr){
   var pedra=m(new T.DodecahedronGeometry(raio,0),
    [0x6b7280,0x7d8590,0x5b6470][Math.floor(Rr()*3)],x,raio*0.32,z,mundo);
   pedra.rotation.set(Rr()*3,Rr()*3,Rr()*3);pedra.scale.y=0.78;
   var espuma=new T.Mesh(new T.TorusGeometry(raio+0.75,0.2,8,22),
    new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.8}));
   espuma.rotation.x=Math.PI/2;espuma.position.set(x,0.1,z);mundo.add(espuma);
   pedras.push({x:x,z:z,raio:raio,mesh:pedra});
  }
  /* moedas em fileiras curvas */
  itens=[];
  for(var mi=0;mi<cfg.moedas;mi++){
   var mz=-26-mi*((L-52)/cfg.moedas);
   var mx=clamp(Math.sin(mi*1.25+cfg.fase*0.7)*(W/2-2.6),-(W/2-1.8),W/2-1.8);
   var moeda=new T.Mesh(new T.CylinderGeometry(1.0,1.0,0.26,20),
    new T.MeshLambertMaterial({color:0xffd93b,emissive:0x8a6408}));
   moeda.rotation.x=Math.PI/2;moeda.position.set(mx,1.35,mz);
   moeda.castShadow=true;mundo.add(moeda);
   itens.push({mesh:moeda,x:mx,z:mz,fase:R()*6,pego:false})}
  /* chegada: boias, arco, cachoeira e arco-íris */
  for(var boi=0;boi<=8;boi++)
   esfera(0.62,boi%2?0xe11d48:0xffffff,-W/2+boi*(W/8),0.45,-L,mundo);
  [-1,1].forEach(function(lado){
   m(new T.CylinderGeometry(0.4,0.4,12,10),0x166534,lado*(W/2+1.4),6,-L,mundo)});
  caixa(W+5.5,2.0,0.55,0x16a34a,0,11.4,-L,mundo);
  for(var bj=0;bj<8;bj++)
   caixa(1.6,2.1,0.16,[0xfacc15,0xe11d48,0x38bdf8,0xffffff][bj%4],
    -W/2+1.2+bj*(W-2.4)/7,9.6,-L,mundo);
  caixa(W+64,20,10,0x8a7a68,0,8,-L-30,mundo);                 /* paredão da cachoeira */
  caixa(W+40,13,8,0x9c8a76,-14,13,-L-31,mundo);
  var queda=new T.Mesh(new T.BoxGeometry(W*0.72,18,0.7),
   new T.MeshBasicMaterial({color:0xbfe9ff,transparent:true,opacity:0.88}));
  queda.position.set(0,8.5,-L-24.4);mundo.add(queda);
  var queda2=new T.Mesh(new T.BoxGeometry(W*0.4,18,0.8),
   new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.75}));
  queda2.position.set(-W*0.14,8.5,-L-24.1);mundo.add(queda2);
  for(var ei=0;ei<16;ei++){
   var esp=esfera(1.1+R()*1.5,0xffffff,(R()-0.5)*W*0.85,0.55,-L-21+R()*4,mundo);
   esp.scale.y=0.55}
  [0xe11d48,0xf59e0b,0xfacc15,0x22c55e,0x38bdf8].forEach(function(cor,i){
   var arco=new T.Mesh(new T.TorusGeometry(24-i*2.1,0.95,8,40,Math.PI),
    new T.MeshBasicMaterial({color:cor,transparent:true,opacity:0.55}));
   arco.position.set(0,4,-L-34);mundo.add(arco)});
  /* árvores no topo da cachoeira */
  for(var ti=0;ti<7;ti++){
   var topo=B.arvore(-W/2-16+ti*((W+32)/6),-L-32,0.9+R()*0.7);
   topo.position.y=17.8;mundo.add(topo)}
 }

 /* ---------- controles: arrastar + botões laterais + REMAR + setas ---------- */
 function botaoLateral(rotulo,lado,valor){
  var b=document.createElement('button');b.textContent=rotulo;
  b.style.cssText='position:absolute;'+lado+':10px;top:50%;transform:translateY(-50%);'
   +'width:66px;height:92px;font-size:32px;font-weight:900;border:0;border-radius:20px;'
   +'background:rgba(0,0,0,.45);color:#fff;z-index:7;touch-action:none;user-select:none;'
   +'-webkit-user-select:none;cursor:pointer';
  b.setAttribute('aria-label',valor<0?'Remar para a esquerda':'Remar para a direita');
  function liga(e){e.preventDefault();controle.btnX=valor;b.style.background='rgba(22,163,74,.8)'}
  function desliga(){if(controle.btnX===valor)controle.btnX=0;b.style.background='rgba(0,0,0,.45)'}
  b.addEventListener('pointerdown',liga);
  b.addEventListener('pointerup',desliga);
  b.addEventListener('pointerleave',desliga);
  b.addEventListener('pointercancel',desliga);
  B.wrap.appendChild(b);return b;
 }
 botaoLateral('◀','left',-1);botaoLateral('▶','right',1);
 var btnRemar=document.createElement('button');
 btnRemar.textContent='🚣 REMAR';
 btnRemar.style.cssText='position:absolute;left:50%;transform:translateX(-50%);bottom:16px;'
  +'width:172px;height:60px;font-size:21px;font-weight:900;border:0;border-radius:18px;'
  +'background:rgba(22,163,74,.85);color:#fff;z-index:7;touch-action:none;user-select:none;'
  +'-webkit-user-select:none;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.35)';
 btnRemar.setAttribute('aria-label','Segurar para remar e acelerar');
 btnRemar.addEventListener('pointerdown',function(e){e.preventDefault();
  controle.btnRemar=true;btnRemar.style.background='rgba(21,128,61,1)'});
 function soltaRemar(){controle.btnRemar=false;btnRemar.style.background='rgba(22,163,74,.85)'}
 btnRemar.addEventListener('pointerup',soltaRemar);
 btnRemar.addEventListener('pointerleave',soltaRemar);
 btnRemar.addEventListener('pointercancel',soltaRemar);
 B.wrap.appendChild(btnRemar);
 var arrasto=null;
 B.ren.domElement.addEventListener('pointerdown',function(e){
  arrasto={x:e.clientX,y:e.clientY}});
 B.ren.domElement.addEventListener('pointermove',function(e){
  if(!arrasto)return;
  controle.dragX=clamp((e.clientX-arrasto.x)/75,-1,1);
  controle.dragRemar=(e.clientY-arrasto.y)<-32;
  controle.dragFreio=(e.clientY-arrasto.y)>48});
 function soltaArrasto(){arrasto=null;controle.dragX=0;
  controle.dragRemar=false;controle.dragFreio=false}
 B.ren.domElement.addEventListener('pointerup',soltaArrasto);
 B.ren.domElement.addEventListener('pointercancel',soltaArrasto);
 function tecla(e,pressionada){
  if(B.fechado()){window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);return}
  var k=e.key;
  if(k==='ArrowLeft'||k==='a'||k==='A'){controle.teclaX=pressionada?-1:(controle.teclaX<0?0:controle.teclaX);e.preventDefault()}
  else if(k==='ArrowRight'||k==='d'||k==='D'){controle.teclaX=pressionada?1:(controle.teclaX>0?0:controle.teclaX);e.preventDefault()}
  else if(k==='ArrowUp'||k==='w'||k==='W'||k===' '){controle.teclaRemar=pressionada;e.preventDefault()}
  else if(k==='ArrowDown'||k==='s'||k==='S'){controle.teclaFreio=pressionada;e.preventDefault()}
 }
 function kd(e){tecla(e,true)} function ku(e){tecla(e,false)}
 window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);

 /* ---------- fluxo do jogo ---------- */
 function hud(){
  var coracoes='';for(var v=0;v<E.vidas;v++)coracoes+='❤️';
  var restante=Math.max(0,Math.round(cfg.comprimento+E.z));
  B.hud(['🌊 Rafting 3D','Fase '+cfg.fase+'/10',coracoes||'💔',
   '🏁 '+restante+' m','🪙 '+G.moedas])}
 function coletar(){
  itens.forEach(function(it){
   if(it.pego)return;
   it.mesh.rotation.z+=0.06;
   it.mesh.position.y=1.35+Math.sin(G.tempo*2.6+it.fase)*0.22;
   var dx=E.x-it.x,dz=E.z-it.z;
   if(dx*dx+dz*dz>7.3)return;
   it.pego=true;it.mesh.visible=false;G.moedas++;
   beep(1320,0.16);
   B.explodir(it.x,1.6,it.z,[0xffd93b,0xffffff],12);
   hud();
  });
 }
 function verificarPedras(){
  for(var i=0;i<pedras.length;i++){
   var pedra=pedras[i];
   if(Math.abs(pedra.z-E.z)>4.5||!bateuPedra(E,pedra))continue;
   if(!aplicarBatida(E,pedra))return; /* invencível: atravessa piscando */
   G.tremer=0.4;beep(150,0.4,'sawtooth');
   B.explodir(E.x,1.2,E.z-2,[0xffffff,0xbfe9ff,0x9ca3af],26);
   if(E.vidas<=0){naufragar();return}
   B.msg('🪨💥 Bateu na pedra! ❤️×'+E.vidas+' · desvie com ◀ ▶',1700);
   hud();return;
  }
 }
 function naufragar(){
  if(G.modo!=='rio')return;
  G.modo='fim';G.naufragou=true;
  S.moedas+=G.moedas;save();
  beep(196,0.6,'sawtooth');
  B.msg('💔 O bote virou! Você pegou '+G.moedas+' 🪙 · Tente a fase '+cfg.fase+' de novo!',3200);
  if(api.gain&&G.moedas>0)api.gain(5,G.moedas);
  hud();
  setTimeout(function(){if(!B.fechado())mostrarMenu()},3000);
 }
 function chegar(){
  if(G.modo!=='rio')return;
  G.modo='fim';
  var pontos=pontuacaoChegada(E.vidas,G.moedas,E.vantagem);
  var moedasGanhas=G.moedas+3;
  S.moedas+=moedasGanhas;
  if(pontos>S.recorde)S.recorde=pontos;
  B.explodir(E.x,5,E.z-4,[0xfacc15,0xff6b9d,0x22c55e,0x38bdf8],48);
  B.explodir(E.x,2,E.z-8,[0xffffff,0xbfe9ff,0x38bdf8],30);
  beep(880,0.35);setTimeout(function(){beep(1174,0.45)},170);
  if(cfg.fase>=10){S.fase=10;
   B.msg('🏆🌊 CAMPEÃO DAS CACHOEIRAS! Você venceu as 10 fases! +'+moedasGanhas+' 🪙 · '+pontos+' pts',3400)}
  else{S.fase=cfg.fase+1;
   B.msg('🏁🌊 CHEGOU À CACHOEIRA! '+pontos+' pts · +'+moedasGanhas
    +' 🪙 · Próxima: fase '+S.fase,3200)}
  save();
  if(api.gain)api.gain(pontos,moedasGanhas);
  hud();
  setTimeout(function(){if(!B.fechado())mostrarMenu()},3100);
 }
 function iniciarFase(){
  cfg=configFase(S.fase);E=novoEstado(cfg);
  G.modo='pergunta';G.moedas=0;G.tremer=0;G.naufragou=false;
  bote.rotation.set(0,0,0);bote.visible=true;
  controle.dragX=0;controle.btnX=0;controle.dragRemar=false;controle.btnRemar=false;
  montarMundo();hud();
  B.cam.position.set(11,11,27);
  B.tuto.textContent='❓ Acerte a pergunta: remada forte 🚣 e leme mais firme!';
  B.msg('🌊 Fase '+cfg.fase+': chegue à cachoeira 🏁 sem bater nas pedras 🪨!',2400);
  window.RBX3D.rodada(api,B,[
   {rotulo:'🚣',cor:'#16a34a'},{rotulo:'🌊',cor:'#2563eb'},{rotulo:'🪨',cor:'#e11d48'}],
   function(i,certo){
    if(B.fechado()||G.modo!=='pergunta')return;
    if(certo){aplicarVantagem(E);beep(880,0.3);
     B.msg('✅ Remada forte! Segure 🚣 REMAR para voar no rio! VAI! 🌊',2100)}
    else{beep(300,0.3,'sawtooth');
     B.msg('🌊 Correnteza normal… desvie das pedras! VAI!',2000)}
    G.modo='rio';
    B.tuto.textContent='👆 Arraste / ◀ ▶ desvia 🪨 · segure 🚣 REMAR (ou arraste p/ cima) acelera!';
    hud();
   });
 }
 function mostrarMenu(){
  if(B.fechado())return;
  B.painel.style.display='none';
  cfg=configFase(S.fase);E=novoEstado(cfg);
  G.modo='menu';G.moedas=0;G.tremer=0;G.naufragou=false;
  bote.rotation.set(0,0,0);bote.visible=true;
  montarMundo();hud();
  B.tuto.textContent='👆 Arraste / ◀ ▶ para desviar das pedras 🪨 · segure 🚣 REMAR para acelerar!';
  window.RBX3D.menuFases(B,'🌊 Rafting das Cachoeiras 3D',
   'Desça o rio de bote! Arraste o dedo (ou segure ◀ ▶) para desviar das pedras 🪨 — '
   +'bater perde ❤️ e velocidade. Pegue moedas 🪙, segure 🚣 REMAR para acelerar e '
   +'chegue à cachoeira 🏁 no fim. Acerte a pergunta antes da descida para ganhar '
   +'remada forte. São 10 fases: rio mais estreito e correnteza mais rápida.',
   S,iniciarFase);
 }
 mostrarMenu();
}};
})();
