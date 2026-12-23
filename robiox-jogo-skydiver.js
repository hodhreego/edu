/* RobIox — 103 · Skydiver 3D 🪂 (substitui o 2D, mesma chave "skydiver").
   Personagem 3D saltando de avião entre nuvens: arraste para os lados (ou botões
   ◀ ▶ / setas) para desviar, atravessar argolas, pegar moedas e pousar no alvo
   circular no campo. O paraquedas abre sozinho perto do chão; o vento empurra
   de lado e fica mais forte a cada fase. Pergunta embaixo (RBX3D.rodada) antes
   do salto: acertar dá vento a favor + paraquedas abrindo mais cedo.
   10 fases: queda mais rápida, vento maior, alvo menor e mais longe do centro.
   Progresso salvo via RBX_QZKIT.prog(api,'skydiver3d') {fase,moedas,recorde}. Original. */
(function(){
window.RBX_JOGOS=window.RBX_JOGOS||{};

/* ===== Física/objetivo puros (sem DOM) — usados pelo jogo e testáveis ===== */
function clamp(v,a,b){v=+v;if(!isFinite(v))v=0;return v<a?a:(v>b?b:v)}
var ALVO_PADRAO={x:0,z:0,raio:10};
function configFase(fase){
 fase=Math.max(1,Math.min(10,Math.round(fase)||1));
 var dir=(fase%4===2||fase%4===3)?-1:1; /* vento troca de lado entre fases */
 return{fase:fase,
  altitudeInicial:115,
  velQueda:15+fase*0.85,                       /* 15.9 .. 23.5 un/s em queda livre */
  descidaParaquedas:5.2+fase*0.12,             /* descida suave com paraquedas */
  alturaParaquedas:31-fase*0.8,                /* abre mais baixo nas fases altas */
  vento:dir*(1.2+(fase-1)*0.65),               /* empurrão lateral (un/s) */
  alvo:{x:clamp(Math.round(Math.sin(fase*2.39)*(5+fase*0.9)),-15,15),
        z:clamp(Math.round(Math.cos(fase*1.71)*(3+fase*0.55)),-11,11),
        raio:10.5-fase*0.5},                   /* alvo encolhe: 10 .. 5.5 */
  limiteX:34,limiteZ:30,
  argolas:4+Math.ceil(fase/2),                 /* 5 .. 9 argolas no caminho */
  moedas:8+fase};                              /* 9 .. 18 moedas */
}
function novoEstado(cfgOuFase){
 var cfg=(cfgOuFase&&typeof cfgOuFase==='object')?cfgOuFase:configFase(cfgOuFase||1);
 return{fase:cfg.fase,x:0,y:cfg.altitudeInicial,z:0,vx:0,vy:-3,vz:0,tempo:0,
  vento:cfg.vento,velQueda:cfg.velQueda,descidaParaquedas:cfg.descidaParaquedas,
  alturaParaquedas:cfg.alturaParaquedas,limiteX:cfg.limiteX,limiteZ:cfg.limiteZ,
  paraquedas:false,pousou:false,vantagem:false,vantagemAplicada:false};
}
/* vantagem de acertar a pergunta: vento a favor + paraquedas abre mais cedo */
function aplicarVantagem(estado){
 if(!estado||estado.vantagemAplicada)return estado;
 estado.vantagem=true;estado.vantagemAplicada=true;
 estado.vento=(estado.vento||0)*0.3;
 estado.alturaParaquedas=(estado.alturaParaquedas||28)+9;
 return estado;
}
function passoQueda(estado,dt,controle){
 if(!estado)estado=novoEstado(1);
 var cfg=configFase(estado.fase||1);
 if(estado.x==null)estado.x=0; if(estado.y==null)estado.y=cfg.altitudeInicial;
 if(estado.z==null)estado.z=0; if(estado.vx==null)estado.vx=0;
 if(estado.vy==null)estado.vy=-3; if(estado.vz==null)estado.vz=0;
 if(estado.vento==null)estado.vento=cfg.vento;
 if(estado.velQueda==null)estado.velQueda=cfg.velQueda;
 if(estado.descidaParaquedas==null)estado.descidaParaquedas=cfg.descidaParaquedas;
 if(estado.alturaParaquedas==null)estado.alturaParaquedas=cfg.alturaParaquedas;
 if(estado.limiteX==null)estado.limiteX=cfg.limiteX;
 if(estado.limiteZ==null)estado.limiteZ=cfg.limiteZ;
 if(estado.tempo==null)estado.tempo=0;
 if(estado.vantagem&&!estado.vantagemAplicada)aplicarVantagem(estado);
 controle=controle||{};
 var cx=clamp(controle.x,-1,1),cz=clamp(controle.z,-1,1);
 dt=clamp(dt,0,30);
 if(estado.pousou||dt<=0)return estado;
 var passos=Math.max(1,Math.ceil(dt/(1/60))),h=dt/passos;
 for(var i=0;i<passos;i++){
  if(!estado.paraquedas&&estado.y<=estado.alturaParaquedas)estado.paraquedas=true;
  var velLat=estado.paraquedas?10.5:15;
  var alvoVx=cx*velLat+estado.vento*(estado.paraquedas?0.75:1);
  var alvoVz=cz*velLat*0.8;
  var alvoVy=-(estado.paraquedas?estado.descidaParaquedas:estado.velQueda);
  var kLat=1-Math.exp(-(estado.paraquedas?2.4:1.8)*h);
  var kVy=1-Math.exp(-(estado.paraquedas?2.0:0.75)*h);
  estado.vx+=(alvoVx-estado.vx)*kLat;
  estado.vz+=(alvoVz-estado.vz)*kLat;
  estado.vy+=(alvoVy-estado.vy)*kVy;
  estado.x+=estado.vx*h;estado.z+=estado.vz*h;estado.y+=estado.vy*h;
  estado.tempo+=h;
  if(estado.x<-estado.limiteX){estado.x=-estado.limiteX;estado.vx=Math.max(0,estado.vx)}
  if(estado.x> estado.limiteX){estado.x= estado.limiteX;estado.vx=Math.min(0,estado.vx)}
  if(estado.z<-estado.limiteZ){estado.z=-estado.limiteZ;estado.vz=Math.max(0,estado.vz)}
  if(estado.z> estado.limiteZ){estado.z= estado.limiteZ;estado.vz=Math.min(0,estado.vz)}
  if(estado.y<=0){estado.y=0;estado.vy=0;estado.pousou=true;break}
 }
 return estado;
}
function distanciaAlvo(x,z,alvo){
 if(x&&typeof x==='object'){alvo=z;x=x.x;z=arguments[0].z}
 alvo=alvo||ALVO_PADRAO;
 var dx=x-alvo.x,dz=z-alvo.z;return Math.sqrt(dx*dx+dz*dz);
}
function pousouNoAlvo(x,z,alvo){
 alvo=(alvo&&typeof alvo==='object')?alvo:ALVO_PADRAO;
 return distanciaAlvo(x,z,alvo)<=(alvo.raio||ALVO_PADRAO.raio);
}
/* 50..100 dentro do alvo (100 = centro), cai rápido fora dele */
function pontuacaoPouso(x,z,alvo){
 alvo=(alvo&&typeof alvo==='object')?alvo:ALVO_PADRAO;
 var d=distanciaAlvo(x,z,alvo),r=alvo.raio||ALVO_PADRAO.raio;
 if(d<=r)return Math.round(50+50*(1-d/r));
 return Math.max(0,Math.round(25-(d-r)*2));
}
var FISICA={configFase:configFase,objetivo:configFase,novoEstado:novoEstado,
 passoQueda:passoQueda,aplicarVantagem:aplicarVantagem,
 distanciaAlvo:distanciaAlvo,pousouNoAlvo:pousouNoAlvo,pontuacaoPouso:pontuacaoPouso,
 ALVO_PADRAO:ALVO_PADRAO};
function rng(seed){return function(){seed=(seed*9301+49297)%233280;return seed/233280}}

window.RBX_JOGOS.skydiver={nome:'103 · Skydiver 3D 🪂',icone:'🪂',destaque:true,servidor:true,numero:103,
desc:'Salte de paraquedas em 3D! Arraste para mirar, atravesse argolas, pegue moedas e pouse no alvo 🎯. Acerte a pergunta para ter vento a favor!',
fisica:FISICA,
start:function(api){
 var K=window.RBX_QZKIT;
 if(!K||!window.THREE||!window.RBX3D){if(api.onClose)api.onClose();return}
 var PG=K.prog(api,'skydiver3d');
 var S=(PG&&typeof PG.get==='function')?PG.get():PG;
 if(!S||typeof S!=='object')S={fase:1,moedas:0,recorde:0};
 S.fase=Math.max(1,Math.min(10,S.fase||1));S.moedas=S.moedas||0;S.recorde=S.recorde||0;
 function save(){try{if(PG&&typeof PG.set==='function')PG.set(S)}catch(e){}}
 function beep(f,d,tipo){try{if(B&&B.K.beep)B.K.beep(f,d||0.25,tipo||'triangle',0.05)}catch(e){}}

 var cfg=configFase(S.fase),E=novoEstado(cfg);
 var G={modo:'menu',tempo:0,argolas:0,moedas:0,hudT:0,abertura:0,aviaoX:-80};
 var mundo=null,itens=[],nuvens=[],linhas=[];
 var pers,bracoE,bracoD,pernaE,pernaD,paraquedasG,aviao,bandeira;
 var controle={dragX:0,dragZ:0,btnX:0,teclaX:0,teclaZ:0};
 function controleAtual(){return{x:clamp(controle.dragX+controle.btnX+controle.teclaX,-1,1),
                                 z:clamp(controle.dragZ+controle.teclaZ,-1,1)}}

 var B=window.RBX3D.base(api,{camPos:[16,122,30],camLook:[0,112,0],ceu:0x6db9f2,
  neblina:0xbfe3f7,chaoLuz:0x3f7a3a,nuvens:14,
  tuto:'👆 Arraste para os lados (ou segure ◀ ▶) para mirar no alvo 🎯 no campo!',
  step:function(dt){
   if(!pers)return;
   G.tempo+=dt;
   nuvens.forEach(function(n){n.position.x+=dt*(1.2+cfg.vento*0.35);
    if(n.position.x>105)n.position.x=-105;if(n.position.x<-105)n.position.x=105});
   if(aviao){if(G.modo==='menu'||G.modo==='pergunta'||aviao.position.x<95){
     aviao.position.x+=dt*16;if(aviao.position.x>95&&G.modo!=='caindo')aviao.position.x=-95;
     aviao.visible=aviao.position.x<95}}
   if(bandeira)bandeira.rotation.y=Math.sin(G.tempo*6)*0.5+cfg.vento*0.08;
   itens.forEach(function(it){if(it.pego)return;
    if(it.tipo==='moeda'){it.mesh.rotation.z+=dt*3.2;it.mesh.position.y=it.y+Math.sin(G.tempo*2.4+it.fase)*0.35}
    else{it.mesh.rotation.z+=dt*0.9;var s=1+Math.sin(G.tempo*3+it.fase)*0.05;it.mesh.scale.set(s,s,s)}});

   if(G.modo==='caindo'){
    var eraParaquedas=E.paraquedas;
    passoQueda(E,dt,controleAtual()); /* física 100% da função pura */
    if(E.paraquedas&&!eraParaquedas){
     B.msg('🪂 Paraquedas aberto! Mire no centro do alvo 🎯',1800);beep(660,0.3);
     B.tuto.textContent='🪂 Arraste / ◀ ▶ para corrigir a mira no alvo 🎯';}
    coletar();
    if(E.pousou)pousar();
   }
   /* personagem acompanha o estado físico */
   var bob=(G.modo==='menu'||G.modo==='pergunta')?Math.sin(G.tempo*2.2)*0.5:0;
   pers.position.set(E.x,E.y+2.3+bob,E.z);
   var alvoAbertura=E.paraquedas?1:0;
   if(G.modo==='fim')alvoAbertura=0.22;
   G.abertura+=(alvoAbertura-G.abertura)*Math.min(1,dt*(E.paraquedas?3.2:1.6));
   if(paraquedasG){paraquedasG.visible=G.abertura>0.03;
    var esc=Math.max(0.03,G.abertura)*(1+Math.sin(Math.min(1,G.abertura)*Math.PI)*0.12);
    paraquedasG.scale.set(esc,esc,esc);
    paraquedasG.rotation.z=G.modo==='fim'?0.7:Math.sin(G.tempo*1.7)*0.05}
   var a=G.abertura;
   bracoE.rotation.z=-2.2*(1-a)-2.68*a;bracoD.rotation.z=2.2*(1-a)+2.68*a;
   pernaE.rotation.z=-0.5*(1-a)-0.12*a+Math.sin(G.tempo*2.1)*0.08*a;
   pernaD.rotation.z= 0.5*(1-a)+0.12*a-Math.sin(G.tempo*2.1)*0.08*a;
   pers.rotation.x=(-0.55*(1-a)+clamp(E.vz*0.015,-0.25,0.25)*a)*(G.modo==='fim'?0:1);
   pers.rotation.z=clamp(-E.vx*0.028,-0.45,0.45);
   /* linhas de velocidade na queda livre */
   var veloz=G.modo==='caindo'&&!E.paraquedas;
   linhas.forEach(function(l){l.visible=veloz;if(!veloz)return;
    l.position.y+=dt*(26+E.vy*0.4);
    if(l.position.y>E.y+16){l.position.y=E.y-16;
     l.position.x=E.x+(Math.random()-0.5)*34;l.position.z=E.z+(Math.random()-0.5)*26}});
   /* câmera */
   var T=B.T,desejo,olhar;
   if(G.modo==='caindo'){
    desejo=new T.Vector3(E.x*0.8,E.y+(E.paraquedas?6.5:9.5),E.z+(E.paraquedas?21:25));
    olhar=new T.Vector3(E.x,E.y-4,E.z-5);
   }else if(G.modo==='fim'){
    desejo=new T.Vector3(E.x+Math.sin(G.tempo*0.5)*19,9,E.z+Math.cos(G.tempo*0.5)*19);
    olhar=new T.Vector3(E.x,2.5,E.z);
   }else{
    desejo=new T.Vector3(E.x+15+Math.sin(G.tempo*0.3)*3,E.y+6,E.z+27);
    olhar=new T.Vector3(E.x,E.y+1,E.z);
   }
   B.cam.position.lerp(desejo,Math.min(1,dt*(G.modo==='caindo'?3.6:2)));
   B.cam.lookAt(olhar);
   B.sol.position.set(E.x+30,E.y+58,E.z+26);
   B.sol.target.position.set(E.x,Math.max(0,E.y-30),E.z);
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

 /* ---------- personagem 3D ---------- */
 pers=new T.Group();B.sc.add(pers);
 caixa(1.25,1.7,0.8,0x2563eb,0,0,0,pers);                    /* tronco/macacão */
 caixa(1.3,0.35,0.85,0xfacc15,0,-0.55,0,pers);               /* cinto */
 esfera(0.58,0xffd1a4,0,1.35,0,pers);                        /* cabeça */
 var capacete=m(new T.SphereGeometry(0.66,16,10,0,Math.PI*2,0,Math.PI/2),0xe11d48,0,1.42,0,pers);
 capacete.scale.y=0.85;
 caixa(0.85,0.3,0.22,0x111827,0,1.38,0.5,pers);              /* óculos */
 caixa(1.0,1.3,0.5,0xf59e0b,0,0.15,-0.68,pers);              /* mochila do paraquedas */
 function membro(x,y,cor,corPonta){var g=new T.Group();g.position.set(x,y,0);pers.add(g);
  var seg=m(new T.CylinderGeometry(0.23,0.2,1.55,10),cor,0,-0.72,0,g);
  esfera(0.27,corPonta,0,-1.52,0,g);return g}
 bracoE=membro(-0.78,0.68,0x2563eb,0xffd1a4);
 bracoD=membro( 0.78,0.68,0x2563eb,0xffd1a4);
 pernaE=membro(-0.36,-0.85,0x1e3a8a,0x111827);
 pernaD=membro( 0.36,-0.85,0x1e3a8a,0x111827);
 /* paraquedas listrado + cordas */
 paraquedasG=new T.Group();paraquedasG.position.y=2.1;pers.add(paraquedasG);
 for(var sgi=0;sgi<6;sgi++){
  var gomo=m(new T.SphereGeometry(3.5,8,8,sgi*Math.PI/3,Math.PI/3,0,Math.PI/2),
   sgi%2?0xffffff:0xf97316,0,0.6,0,paraquedasG);
  gomo.scale.y=0.58;gomo.material.side=T.DoubleSide}
 [[-3.1,0.7,0],[3.1,0.7,0],[-1.6,0.7,2.6],[1.6,0.7,2.6],[-1.6,0.7,-2.6],[1.6,0.7,-2.6]]
 .forEach(function(p){
  var a=new T.Vector3(p[0],p[1],p[2]),b=new T.Vector3(p[0]<0?-0.7:0.7,-1.5,0);
  var dir=new T.Vector3().subVectors(b,a),len=dir.length();
  var corda=m(new T.CylinderGeometry(0.035,0.035,len,5),0x374151,0,0,0,paraquedasG);
  corda.position.copy(a).addScaledVector(dir,0.5);
  corda.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
  corda.castShadow=false});
 paraquedasG.visible=false;

 /* aviãozinho do salto */
 aviao=new T.Group();B.sc.add(aviao);
 var fus=m(new T.CylinderGeometry(1.5,1.5,13,14),0xf8f9fa,0,0,0,aviao);
 fus.rotation.z=Math.PI/2;
 caixa(3.2,0.28,11,0x2563eb,-0.5,-0.4,0,aviao);              /* asa */
 caixa(2.2,2.6,0.28,0xe11d48,-6.2,1.4,0,aviao);              /* cauda */
 caixa(4.5,0.9,0.2,0x38bdf8,2.6,0.55,1.42,aviao);            /* janelas */
 caixa(1.6,1.1,2.2,0x38bdf8,5.6,0.7,0,aviao);                /* cabine */
 aviao.position.set(-80,cfg.altitudeInicial+5,-9);

 /* nuvens próprias ao redor do caminho da queda */
 for(var ni=0;ni<26;ni++){
  var lado=ni%2?1:-1;
  var nu=B.nuvem(lado*(20+Math.random()*55),12+Math.random()*100,-55+Math.random()*85,
   0.8+Math.random()*1.3);
  nuvens.push(nu)}
 /* linhas de velocidade */
 for(var li=0;li<34;li++){
  var linha=new T.Mesh(new T.BoxGeometry(0.09,2.6,0.09),
   new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.5}));
  linha.position.set((Math.random()-0.5)*34,Math.random()*32,(Math.random()-0.5)*26);
  linha.visible=false;B.sc.add(linha);linhas.push(linha)}

 /* ---------- cenário da fase (campo + alvo + itens) ---------- */
 function limparMundo(){
  if(!mundo)return;
  mundo.traverse(function(o){
   if(o.geometry)o.geometry.dispose();
   if(o.material)o.material.dispose()});
  B.sc.remove(mundo);mundo=null;itens=[];bandeira=null;
 }
 function montarMundo(){
  limparMundo();
  mundo=new T.Group();B.sc.add(mundo);
  var R=rng(10300+cfg.fase*77),alvo=cfg.alvo;
  caixa(260,1,220,0x37b24d,0,-0.5,-10,mundo);                /* campo */
  var verdes=[0x40c057,0x2f9e44,0x94d82d,0xf2c94c,0x66a80f];
  for(var fx=-5;fx<6;fx++)for(var fz=-4;fz<5;fz++){
   if(Math.abs(fx*22-alvo.x)<16&&Math.abs(fz*22-alvo.z)<16)continue;
   caixa(21,0.08,21,verdes[Math.floor(R()*verdes.length)],fx*22,0.04,fz*22-6,mundo)}
  var rio=caixa(9,0.14,230,0x38bdf8,-52,0.07,-10,mundo);rio.rotation.y=0.22;
  var estrada=caixa(7,0.12,230,0x6b7280,48,0.06,-10,mundo);estrada.rotation.y=-0.14;
  for(var di=0;di<16;di++){var faixa=caixa(0.6,0.16,4,0xffffff,48-Math.sin(0.14)*(di*14-105),0.1,di*14-115,mundo);
   faixa.rotation.y=-0.14}
  /* colinas e montanhas ao fundo */
  [[-85,-95,34],[75,-105,42],[0,-125,52]].forEach(function(h){
   var c=esfera(h[2],0x2b8a3e,h[0],-h[2]*0.66,h[1],mundo);c.scale.y=0.55});
  [[-60,-120],[55,-130]].forEach(function(mt){
   m(new T.ConeGeometry(20,34,7),0x64748b,mt[0],15,mt[1],mundo);
   m(new T.ConeGeometry(8.5,14,7),0xffffff,mt[0],25,mt[1],mundo)});
  /* casinhas e árvores */
  for(var ci=0;ci<6;ci++){
   var hx=(ci%2?1:-1)*(30+R()*38),hz=-58+ci*19+R()*8;
   caixa(6,4.5,6,[0xfde68a,0xfecaca,0xbfdbfe][ci%3],hx,2.25,hz,mundo);
   var telhado=m(new T.ConeGeometry(5.2,3.2,4),0xb45309,hx,6.1,hz,mundo);
   telhado.rotation.y=Math.PI/4;
   caixa(1.4,2.4,0.3,0x7c4a21,hx,1.2,hz+3.05,mundo)}
  for(var ai=0;ai<34;ai++){
   var ang=R()*Math.PI*2,rad=30+R()*62;
   var ax=Math.cos(ang)*rad,az=Math.sin(ang)*rad*0.8-8;
   if(Math.hypot(ax-alvo.x,az-alvo.z)<alvo.raio+7)continue;
   var arv=B.arvore(ax,az,0.8+R()*0.9);mundo.add(arv)}
  /* alvo circular: anéis + feixe de luz + bandeira do vento */
  [[alvo.raio,0xffffff],[alvo.raio*0.72,0xe11d48],[alvo.raio*0.45,0xffffff],[alvo.raio*0.22,0xfacc15]]
  .forEach(function(anel,i){
   m(new T.CylinderGeometry(anel[0],anel[0],0.14+i*0.05,36),anel[1],alvo.x,0.1+i*0.03,alvo.z,mundo)});
  var feixe=new T.Mesh(new T.CylinderGeometry(alvo.raio*0.92,alvo.raio*0.92,90,28,1,true),
   new T.MeshBasicMaterial({color:0xfde047,transparent:true,opacity:0.1,
    side:T.DoubleSide,depthWrite:false}));
  feixe.position.set(alvo.x,45,alvo.z);mundo.add(feixe);
  m(new T.CylinderGeometry(0.12,0.12,7,8),0x374151,alvo.x+alvo.raio+1.5,3.5,alvo.z,mundo);
  bandeira=caixa(2.6,1.5,0.12,0xe11d48,alvo.x+alvo.raio+2.9,6.2,alvo.z,mundo);
  for(var pi=0;pi<14;pi++){var pa=pi/14*Math.PI*2;
   esfera(0.42,[0xff6b9d,0xfacc15,0xffffff][pi%3],
    alvo.x+Math.cos(pa)*(alvo.raio+2.6),0.45,alvo.z+Math.sin(pa)*(alvo.raio+2.6),mundo)}
  /* argolas e moedas no caminho da queda */
  itens=[];
  for(var gi=0;gi<cfg.argolas;gi++){
   var gy=cfg.altitudeInicial-14-gi*((cfg.altitudeInicial-34)/Math.max(1,cfg.argolas-1));
   var gx=clamp(alvo.x*(gi/cfg.argolas)+(R()-0.5)*20,-24,24);
   var gz=clamp(alvo.z*(gi/cfg.argolas)+(R()-0.5)*15,-18,18);
   var argola=new T.Mesh(new T.TorusGeometry(2.5,0.3,10,28),
    new T.MeshLambertMaterial({color:0xfacc15,emissive:0x92600a}));
   argola.rotation.x=Math.PI/2;argola.position.set(gx,gy,gz);
   argola.castShadow=true;mundo.add(argola);
   itens.push({tipo:'argola',mesh:argola,x:gx,y:gy,z:gz,fase:R()*6,pego:false})}
  for(var mi=0;mi<cfg.moedas;mi++){
   var my=cfg.altitudeInicial-10-mi*((cfg.altitudeInicial-26)/cfg.moedas);
   var mx=clamp(Math.sin(mi*1.35+cfg.fase)*15+(R()-0.5)*6,-26,26);
   var mz=clamp(Math.cos(mi*1.1)*11+(R()-0.5)*5,-19,19);
   var moeda=new T.Mesh(new T.CylinderGeometry(1.05,1.05,0.26,20),
    new T.MeshLambertMaterial({color:0xffd93b,emissive:0x8a6408}));
   moeda.rotation.x=Math.PI/2;moeda.position.set(mx,my,mz);
   moeda.castShadow=true;mundo.add(moeda);
   itens.push({tipo:'moeda',mesh:moeda,x:mx,y:my,z:mz,fase:R()*6,pego:false})}
 }

 /* ---------- controles: arrastar + botões laterais + setas ---------- */
 function botaoLateral(rotulo,lado,valor){
  var b=document.createElement('button');b.textContent=rotulo;
  b.style.cssText='position:absolute;'+lado+':10px;top:50%;transform:translateY(-50%);'
   +'width:66px;height:92px;font-size:32px;font-weight:900;border:0;border-radius:20px;'
   +'background:rgba(0,0,0,.45);color:#fff;z-index:7;touch-action:none;user-select:none;'
   +'-webkit-user-select:none;cursor:pointer';
  b.setAttribute('aria-label',valor<0?'Ir para a esquerda':'Ir para a direita');
  function liga(e){e.preventDefault();controle.btnX=valor;b.style.background='rgba(37,99,235,.75)'}
  function desliga(){if(controle.btnX===valor)controle.btnX=0;b.style.background='rgba(0,0,0,.45)'}
  b.addEventListener('pointerdown',liga);
  b.addEventListener('pointerup',desliga);
  b.addEventListener('pointerleave',desliga);
  b.addEventListener('pointercancel',desliga);
  B.wrap.appendChild(b);return b;
 }
 botaoLateral('◀','left',-1);botaoLateral('▶','right',1);
 var arrasto=null;
 B.ren.domElement.addEventListener('pointerdown',function(e){
  arrasto={x:e.clientX,y:e.clientY}});
 B.ren.domElement.addEventListener('pointermove',function(e){
  if(!arrasto)return;
  controle.dragX=clamp((e.clientX-arrasto.x)/75,-1,1);
  controle.dragZ=clamp((e.clientY-arrasto.y)/75,-1,1)});
 function soltaArrasto(){arrasto=null;controle.dragX=0;controle.dragZ=0}
 B.ren.domElement.addEventListener('pointerup',soltaArrasto);
 B.ren.domElement.addEventListener('pointercancel',soltaArrasto);
 function tecla(e,pressionada){
  if(B.fechado()){window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);return}
  var k=e.key;
  if(k==='ArrowLeft'||k==='a'||k==='A'){controle.teclaX=pressionada?-1:(controle.teclaX<0?0:controle.teclaX);e.preventDefault()}
  else if(k==='ArrowRight'||k==='d'||k==='D'){controle.teclaX=pressionada?1:(controle.teclaX>0?0:controle.teclaX);e.preventDefault()}
  else if(k==='ArrowUp'||k==='w'||k==='W'){controle.teclaZ=pressionada?-1:(controle.teclaZ<0?0:controle.teclaZ);e.preventDefault()}
  else if(k==='ArrowDown'||k==='s'||k==='S'){controle.teclaZ=pressionada?1:(controle.teclaZ>0?0:controle.teclaZ);e.preventDefault()}
 }
 function kd(e){tecla(e,true)} function ku(e){tecla(e,false)}
 window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);

 /* ---------- fluxo do jogo ---------- */
 function hud(){
  var ventoTxt=Math.abs(E.vento)<0.4?'💨 calmo'
   :'💨 '+(E.vento>0?'→':'←')+' '+Math.abs(E.vento).toFixed(0);
  B.hud(['🪂 Skydiver 3D','Fase '+cfg.fase+'/10',
   '⬆️ '+Math.max(0,Math.round(E.y))+' m',ventoTxt,
   '⭕ '+G.argolas+'/'+cfg.argolas,'🪙 '+G.moedas])}
 function coletar(){
  var cy=E.y+2.3;
  itens.forEach(function(it){
   if(it.pego)return;
   var dx=E.x-it.x,dy=cy-it.y,dz=E.z-it.z;
   var pegou=it.tipo==='argola'
    ?(Math.hypot(dx,dz)<2.7&&Math.abs(dy)<2.4)
    :(dx*dx+dy*dy+dz*dz<9.5);
   if(!pegou)return;
   it.pego=true;it.mesh.visible=false;
   if(it.tipo==='argola'){G.argolas++;beep(990,0.22);
    B.explodir(it.x,it.y,it.z,[0xfacc15,0xffffff,0x38bdf8],18);
    B.msg('⭕ Argola! '+G.argolas+'/'+cfg.argolas,1100)}
   else{G.moedas++;beep(1320,0.16);
    B.explodir(it.x,it.y,it.z,[0xffd93b,0xffffff],12)}
   hud();
  });
 }
 function pousar(){
  if(G.modo!=='caindo')return;
  G.modo='fim';
  var alvo=cfg.alvo,dist=distanciaAlvo(E.x,E.z,alvo);
  var dentro=pousouNoAlvo(E.x,E.z,alvo);
  var centro=dist<=alvo.raio*0.3;
  var pontos=pontuacaoPouso(E.x,E.z,alvo)+G.argolas*10+G.moedas*5;
  var moedasGanhas=G.moedas+(centro?5:(dentro?2:0));
  S.moedas+=moedasGanhas;
  if(pontos>S.recorde)S.recorde=pontos;
  B.explodir(E.x,1.2,E.z,[0xd6c7a8,0xffffff,0x9ca3af],22);
  if(dentro){
   B.explodir(E.x,4,E.z,[0xfacc15,0xff6b9d,0x22c55e,0x38bdf8],46);
   beep(880,0.35);setTimeout(function(){beep(1174,0.4)},160);
   if(cfg.fase>=10){S.fase=10;
    B.msg('🏆🪂 CAMPEÃO DO CÉU! Você pousou no alvo nas 10 fases! +'+moedasGanhas+' 🪙 · '+pontos+' pts',3400)}
   else{S.fase=cfg.fase+1;
    B.msg((centro?'🎯 NO CENTRO! ':'🎯 POUSOU NO ALVO! ')+pontos+' pts · +'+moedasGanhas
     +' 🪙 · Próxima: fase '+S.fase,3200)}
  }else{
   beep(220,0.4,'sawtooth');
   B.msg('😅 Pousou a '+Math.round(dist-alvo.raio)+' m do alvo… '+pontos+' pts · +'
    +moedasGanhas+' 🪙 · Tente a fase '+cfg.fase+' de novo!',3200);
  }
  save();
  if(api.gain)api.gain(Math.max(1,pontos),moedasGanhas);
  hud();
  setTimeout(function(){if(!B.fechado())mostrarMenu()},3000);
 }
 function iniciarFase(){
  cfg=configFase(S.fase);E=novoEstado(cfg);
  G.modo='pergunta';G.argolas=0;G.moedas=0;G.abertura=0;
  controle.dragX=0;controle.dragZ=0;controle.btnX=0;
  montarMundo();hud();
  B.cam.position.set(E.x+15,E.y+6,E.z+27);
  B.tuto.textContent='❓ Acerte a pergunta: vento a favor + paraquedas abre mais cedo!';
  B.msg('🪂 Fase '+cfg.fase+': pouse no alvo 🎯'
   +(Math.abs(cfg.vento)>3?' · 💨 vento forte '+(cfg.vento>0?'→':'←')+'!':''),2400);
  window.RBX3D.rodada(api,B,[
   {rotulo:'🪂',cor:'#2563eb'},{rotulo:'💨',cor:'#16a34a'},{rotulo:'☁️',cor:'#e11d48'}],
   function(i,certo){
    if(B.fechado()||G.modo!=='pergunta')return;
    if(certo){aplicarVantagem(E);beep(880,0.3);
     B.msg('✅ Vento a favor! Paraquedas abre mais cedo. VAI! 🪂',2000)}
    else{beep(300,0.3,'sawtooth');
     B.msg('💨 Vento normal da fase… mire bem no alvo! VAI! 🪂',2000)}
    G.modo='caindo';
    B.tuto.textContent='👆 Arraste / ◀ ▶ / setas: atravesse argolas ⭕ e mire no alvo 🎯';
    hud();
   });
 }
 function mostrarMenu(){
  if(B.fechado())return;
  B.painel.style.display='none';
  cfg=configFase(S.fase);E=novoEstado(cfg);
  G.modo='menu';G.argolas=0;G.moedas=0;G.abertura=0;
  montarMundo();hud();
  B.tuto.textContent='👆 Arraste para os lados (ou segure ◀ ▶) para mirar no alvo 🎯 no campo!';
  window.RBX3D.menuFases(B,'🪂 Skydiver 3D',
   'Salte do avião entre as nuvens! Arraste o dedo (ou segure ◀ ▶) para desviar, '
   +'atravessar as argolas ⭕, pegar moedas 🪙 e pousar no alvo 🎯. O paraquedas abre '
   +'sozinho perto do chão — cuidado com o vento 💨! Acerte a pergunta antes do salto '
   +'para ganhar vento a favor. São 10 fases: queda mais rápida e alvo menor.',
   S,iniciarFase);
 }
 mostrarMenu();
}};
})();
