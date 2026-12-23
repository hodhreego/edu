/* RobIox — 102 · Portas Misteriosas 3D 🚪 (substitui o 2D, mesma chave "portas").
   Corredor de castelo em 3D com 3 portas detalhadas (moldura em arco, tábuas, faixas
   de metal, argola, tochas). A pergunta fica embaixo (RBX3D.rodada); o cavaleiro anda
   até a porta escolhida, ela abre girando na dobradiça e revela tesouro (certo) ou
   armadilha engraçada (errado). 10 fases/salas temáticas, mais salas por fase, tochas
   mais agitadas e portas que dançam trocando de lugar nas fases altas.
   Progresso salvo via RBX_QZKIT.prog(api,'portas3d') {fase,moedas,recorde}. Original. */
(function(){
window.RBX_JOGOS=window.RBX_JOGOS||{};

/* ===== Física/objetivo puros (sem DOM) — usados pelo jogo e testáveis ===== */
var ANGULO_MAX=1.95; /* rad (~112°) que a porta abre na dobradiça */
function configFase(fase){
 fase=Math.max(1,Math.min(10,Math.round(fase)||1));
 var temas=['Entrada do Castelo','Biblioteca','Cozinha Real','Torre do Relógio',
  'Masmorra Amiga','Salão dos Espelhos','Jardim Secreto','Cripta dos Reis',
  'Torre do Mago','Sala do Tesouro'];
 return{fase:fase,tema:temas[fase-1],
  salasNecessarias:2+Math.ceil(fase/2),            /* 3..7 portas certas p/ passar */
  vidas:3,
  duracaoAbertura:Math.max(0.65,1.35-fase*0.07),   /* porta abre mais rápido */
  velocidadeAndar:2.6+fase*0.28,                   /* cavaleiro anda mais rápido */
  tremorTocha:0.25+fase*0.09,                      /* chamas mais agitadas */
  portasDancam:fase>=4,                            /* portas trocam de lugar antes da pergunta */
  dancaSegundos:fase>=4?Math.min(2.2,0.9+fase*0.13):0};
}
function suavizar(u){u=Math.max(0,Math.min(1,u));return 1-Math.pow(1-u,3)} /* easeOutCubic */
function suavizarIdaVolta(u){u=Math.max(0,Math.min(1,u));
 return u<0.5?2*u*u:1-Math.pow(-2*u+2,2)/2}                               /* easeInOutQuad */
function anguloPorta(t,duracao,anguloMax){ /* ângulo da dobradiça no instante t */
 var d=duracao||1.2;return (anguloMax==null?ANGULO_MAX:anguloMax)*suavizar(t/d)}
function posicaoAndando(t,de,para,duracao){ /* cavaleiro/câmera avançando com balanço de passo */
 var u=suavizarIdaVolta(t/(duracao||1.4));
 var andando=(t>0&&u<1)?1:0;
 return{x:de.x+(para.x-de.x)*u,
        y:(de.y||0)+((para.y||0)-(de.y||0))*u+andando*Math.abs(Math.sin(t*9))*0.16,
        z:de.z+(para.z-de.z)*u,progresso:u};
}
function posicaoCamera(t,de,para,duracao){var p=posicaoAndando(t,de,para,duracao);
 return{x:p.x,y:p.y,z:p.z,progresso:p.progresso}}
function trocaPortas(t,duracao){ /* dança: deslocamento lateral senoidal que volta a 0 */
 if(!duracao||t<=0||t>=duracao)return 0;
 return Math.sin(t/duracao*Math.PI*2)*2.2}
function resultado(certo,cfg){cfg=cfg||configFase(1);
 return certo?{tipo:'tesouro',salasDelta:1,vidasDelta:0,moedas:10+cfg.fase*3,avanca:true}
             :{tipo:'armadilha',salasDelta:0,vidasDelta:-1,moedas:0,avanca:false}}
var ARMADILHAS=['torta','balde','fantasma','mola','banana','dragaozinho'];
function armadilhaDaFase(fase,sala){ /* determinística: gira pelas 6 armadilhas */
 return ARMADILHAS[Math.abs(((fase||1)-1)*2+(sala||0))%ARMADILHAS.length]}
var FISICA={ANGULO_MAX:ANGULO_MAX,configFase:configFase,objetivo:configFase,
 suavizar:suavizar,suavizarIdaVolta:suavizarIdaVolta,anguloPorta:anguloPorta,
 posicaoAndando:posicaoAndando,posicaoCamera:posicaoCamera,trocaPortas:trocaPortas,
 resultado:resultado,armadilhaDaFase:armadilhaDaFase,ARMADILHAS:ARMADILHAS};

var PORTAS_X=[-9.5,0,9.5];
var CORES_PORTA=[{nome:'esquerda',madeira:0x8a4b2a,gema:0xe11d48,css:'#e11d48',rotulo:'🚪⬅️ esquerda'},
                 {nome:'meio',madeira:0x6d4c2f,gema:0x22c55e,css:'#16a34a',rotulo:'🚪⬆️ meio'},
                 {nome:'direita',madeira:0x7c3aed,gema:0x38bdf8,css:'#2563eb',rotulo:'🚪➡️ direita'}];
var PALETAS=[0x8d99ae,0x9a7b4f,0xa26769,0x6d8ea0,0x5f6c7b,0x7f8c9b,0x6a994e,0x77685d,0x5e548e,0xb08968];

window.RBX_JOGOS.portas={nome:'102 · Portas Misteriosas 3D 🚪',icone:'🚪',numero:102,
desc:'Escolha a porta certa no castelo 3D: tesouro ou armadilha engraçada atrás dela!',
fisica:FISICA,
start:function(api){
 var K=window.RBX_QZKIT;if(!K||!window.THREE||!window.RBX3D){if(api.onClose)api.onClose();return}
 var PG=K.prog(api,'portas3d'),S=PG.get()||{fase:1,moedas:0,recorde:0};
 S.fase=Math.max(1,Math.min(10,S.fase||1));S.moedas=S.moedas||0;S.recorde=S.recorde||0;
 function save(){S.recorde=Math.max(S.recorde,S.fase);try{PG.set(S)}catch(e){}}
 function beep(f,d,tipo){try{if(B&&B.K.beep)B.K.beep(f,d||0.25,tipo||'triangle',0.05)}catch(e){}}

 var G={tempo:0,fase:S.fase,salas:0,vidas:3,cfg:configFase(S.fase),
        anim:null,dancaT:-1,esperando:false,escolhida:-1};
 var portas=[],tochas=[],bandeiras=[],cavaleiro,pernas=[],bracos=[],capa;
 var INICIO={x:0,y:0,z:11};

 var B=window.RBX3D.base(api,{camPos:[0,7.5,24],camLook:[0,5,-14],ceu:0x2b3a67,
  neblina:0x3b4a73,chaoLuz:0x4a4038,nuvens:6,
  tuto:'🚪 Toque/clique no botão da porta com a resposta certa — o cavaleiro abre ela!',
  step:function(dt){
   G.tempo+=dt;
   /* tochas tremulando (intensidade cresce com a fase) */
   tochas.forEach(function(tc,i){
    var f=1+Math.sin(G.tempo*11+i*2.4)*G.cfg.tremorTocha*0.55
           +Math.sin(G.tempo*23+i)*G.cfg.tremorTocha*0.25;
    tc.chama.scale.set(f,1.25*f,f);
    if(tc.luz)tc.luz.intensity=0.85*f;
    tc.chama.rotation.y=G.tempo*3+i});
   bandeiras.forEach(function(bd,i){bd.rotation.x=Math.sin(G.tempo*1.7+i*1.3)*0.13});
   /* dança das portas (fases 4+): trocam de lugar e voltam */
   if(G.dancaT>=0){G.dancaT+=dt;var dx=trocaPortas(G.dancaT,G.cfg.dancaSegundos);
    portas.forEach(function(p,i){p.grupo.position.x=PORTAS_X[i]+(i===1?0:(i===0?dx:-dx))});
    if(G.dancaT>=G.cfg.dancaSegundos){G.dancaT=-1;
     portas.forEach(function(p,i){p.grupo.position.x=PORTAS_X[i]})}}
   /* animação principal: andar -> abrir -> revelar (funções puras) */
   if(G.anim){var a=G.anim;a.t+=dt;
    if(a.etapa==='andar'){
     var p=posicaoAndando(a.t,INICIO,a.destino,a.durAndar);
     cavaleiro.position.set(p.x,p.y,p.z);
     var passo=Math.sin(a.t*9)*0.75;
     pernas[0].rotation.x=passo;pernas[1].rotation.x=-passo;
     bracos[0].rotation.x=-passo*0.8;bracos[1].rotation.x=passo*0.8;
     capa.rotation.x=0.28+Math.sin(a.t*9)*0.08;
     var cam=posicaoCamera(a.t,{x:0,y:7.5,z:24},
       {x:a.destino.x*0.55,y:6.2,z:15},a.durAndar);
     B.cam.position.set(cam.x,cam.y,cam.z);B.cam.lookAt(a.destino.x*0.7,4.6,-14);
     if(p.progresso>=1){a.etapa='abrir';a.t=0;
      pernas[0].rotation.x=pernas[1].rotation.x=0;beep(160,0.4,'sawtooth')}}
    else if(a.etapa==='abrir'){
     var porta=portas[a.indice];
     porta.dobradica.rotation.y=-anguloPorta(a.t,G.cfg.duracaoAbertura);
     /* luz do tesouro / susto cresce com a abertura */
     var aberto=anguloPorta(a.t,G.cfg.duracaoAbertura)/ANGULO_MAX;
     if(porta.brilho)porta.brilho.material.opacity=aberto*0.85;
     if(a.t>=G.cfg.duracaoAbertura&&!a.revelado){a.revelado=true;revelar(a)}}
    else if(a.etapa==='revelado'){
     animarRevelacao(a,dt);
     if(a.t>=2.1&&!a.fim){a.fim=true;depoisDaRevelacao(a)}}
   }else{
    /* câmera respirando atrás do cavaleiro parado */
    B.cam.position.x=Math.sin(G.tempo*0.3)*1.1;B.cam.position.y=7.5+Math.sin(G.tempo*0.5)*0.25;
    B.cam.position.z=24;B.cam.lookAt(0,5,-14);
    if(cavaleiro)cavaleiro.position.y=Math.sin(G.tempo*2.2)*0.06;
   }
  }});
 if(!B)return;var T=B.T;
 B.painel.style.display='none';

 /* ---------- corredor do castelo ---------- */
 var paredeMat=B.mat(PALETAS[G.fase-1]);
 function blocoParede(w,h,d,x,y,z,cor){var m=B.box(w,h,d,cor||PALETAS[G.fase-1],x,y,z);return m}
 /* piso xadrez de pedra + tapete vermelho */
 for(var px=-5;px<=5;px++)for(var pz=0;pz<9;pz++)
  B.box(3.1,0.3,3.1,(px+pz)%2?0x6b7280:0x9ca3af,px*3.15,-0.15,15-pz*3.15);
 B.box(5.4,0.14,30,0xb91c1c,0,0.08,1);
 B.box(4.6,0.16,30,0x991b1b,0,0.1,1);
 for(var faixa=0;faixa<8;faixa++)B.box(4.6,0.18,0.5,0xfacc15,0,0.11,13-faixa*3.6);
 /* paredes laterais com tijolos, pilares e janelas em arco com céu noturno */
 [-16.5,16.5].forEach(function(lx){
  blocoParede(2.4,17,44,lx,8.5,-2);
  for(var ty=0;ty<6;ty++)for(var tz=0;tz<10;tz++)
   B.box(0.25,1.15,2.7,(ty+tz)%2?0x000000:0xffffff,lx+(lx<0?1.25:-1.25),1.6+ty*2.6,15-tz*3.6)
    .material=new T.MeshLambertMaterial({color:PALETAS[G.fase-1],
      emissive:(ty+tz)%2?0x111111:0x2a2a2a});
  [-11,0,11].forEach(function(pz2){
   B.cyl(1.15,1.35,17,0x78716c,lx+(lx<0?1.7:-1.7),8.5,pz2,12);
   B.box(3,1.1,3,0x57534e,lx+(lx<0?1.7:-1.7),16.6,pz2);
   B.box(3,1.1,3,0x57534e,lx+(lx<0?1.7:-1.7),0.55,pz2)});
  [-5.5,5.5].forEach(function(jz){
   var janela=B.box(0.3,6.4,3.4,0x1e3a5f,lx+(lx<0?1.28:-1.28),10.5,jz);
   janela.material=new T.MeshBasicMaterial({color:0x274b73});
   var lua=B.sph(0.75,0xfef9c3,lx+(lx<0?1.5:-1.5),12.3,jz-0.7);
   lua.material=new T.MeshBasicMaterial({color:0xfef9c3});
   B.box(0.35,6.4,0.35,0x44403c,lx+(lx<0?1.35:-1.35),10.5,jz)});
 });
 /* teto com vigas + lustre */
 blocoParede(36,1.6,46,0,17.6,-2,0x57534e);
 for(var viga=0;viga<6;viga++)B.box(33,0.9,1.1,0x6d4c2f,0,16.5,15-viga*6.4);
 var lustre=new T.Group();
 var argolaL=new T.Mesh(new T.TorusGeometry(2.6,0.22,10,28),B.mat(0x92400e));
 argolaL.rotation.x=Math.PI/2;lustre.add(argolaL);
 for(var vela=0;vela<8;vela++){var va=vela/8*Math.PI*2;
  var cv=new T.Mesh(new T.CylinderGeometry(0.16,0.2,1.1,8),B.mat(0xfff7ed));
  cv.position.set(Math.cos(va)*2.6,0.65,Math.sin(va)*2.6);lustre.add(cv);
  var chamaV=new T.Mesh(new T.ConeGeometry(0.24,0.75,8),
   new T.MeshBasicMaterial({color:0xffb020}));
  chamaV.position.set(Math.cos(va)*2.6,1.55,Math.sin(va)*2.6);lustre.add(chamaV);
  tochas.push({chama:chamaV,luz:null})}
 var corrente=new T.Mesh(new T.CylinderGeometry(0.09,0.09,3.4,6),B.mat(0x44403c));
 corrente.position.y=2.4;lustre.add(corrente);
 lustre.position.set(0,13.4,2);B.sc.add(lustre);
 /* parede do fundo: segmentos ao redor das 3 portas (aberturas reais) */
 var ZP=-14;
 blocoParede(36,5.2,2,0,14.4,ZP);                       /* acima das portas */
 [-14.6,-4.75,4.75,14.6].forEach(function(sx){blocoParede(4.4,11.8,2,sx,5.9,ZP)});
 for(var tij=0;tij<26;tij++)
  B.box(2.6,1.05,0.3,tij%2?0x78716c:0x8d8579,-16+(tij%13)*2.66,12.6+Math.floor(tij/13)*2.2,ZP+1.05);
 /* estandartes entre as portas */
 [-4.75,4.75].forEach(function(bx,i){
  var est=new T.Group();
  var pano=new T.Mesh(new T.BoxGeometry(2.3,5.6,0.18),B.mat(i?0x1d4ed8:0xb91c1c));
  pano.position.y=-2.8;pano.castShadow=true;est.add(pano);
  var pontaE=new T.Mesh(new T.ConeGeometry(1.62,1.7,4),B.mat(i?0x1d4ed8:0xb91c1c));
  pontaE.rotation.x=Math.PI;pontaE.rotation.y=Math.PI/4;pontaE.scale.z=0.12;
  pontaE.position.y=-6.4;est.add(pontaE);
  var brasao=new T.Mesh(new T.CylinderGeometry(0.78,0.78,0.24,20),B.mat(0xfacc15));
  brasao.rotation.x=Math.PI/2;brasao.position.set(0,-2.5,0.16);est.add(brasao);
  var barra=new T.Mesh(new T.CylinderGeometry(0.12,0.12,3,8),B.mat(0x92400e));
  barra.rotation.z=Math.PI/2;est.add(barra);
  est.position.set(bx,11.6,ZP+1.35);B.sc.add(est);bandeiras.push(est)});
 /* tochas nas paredes */
 function tocha(x,y,z,comLuz){
  var g=new T.Group();
  var cabo=new T.Mesh(new T.CylinderGeometry(0.17,0.24,2.3,8),B.mat(0x6d4c2f));
  cabo.rotation.z=x<0?-0.35:0.35;cabo.castShadow=true;g.add(cabo);
  var copo=new T.Mesh(new T.CylinderGeometry(0.55,0.3,0.7,10),B.mat(0x44403c));
  copo.position.set(x<0?0.42:-0.42,1.25,0);g.add(copo);
  var chama=new T.Mesh(new T.ConeGeometry(0.52,1.7,10),
   new T.MeshBasicMaterial({color:0xff8c1a}));
  chama.position.set(x<0?0.42:-0.42,2.3,0);g.add(chama);
  var chama2=new T.Mesh(new T.ConeGeometry(0.3,1.15,8),
   new T.MeshBasicMaterial({color:0xffd93b}));
  chama2.position.copy(chama.position);chama2.position.y-=0.15;g.add(chama2);
  var luz=null;
  if(comLuz){luz=new T.PointLight(0xffa040,0.9,26);luz.position.copy(chama.position);g.add(luz)}
  g.position.set(x,y,z);B.sc.add(g);
  tochas.push({chama:chama,luz:luz});tochas.push({chama:chama2,luz:null});
 }
 tocha(-14.6,6.4,-9,true);tocha(14.6,6.4,-9,true);
 tocha(-14.6,6.4,4,false);tocha(14.6,6.4,4,false);
 tocha(-4.75,8.6,ZP+1.6,true);tocha(4.75,8.6,ZP+1.6,true);

 /* ---------- tesouro e armadilhas atrás de cada porta ---------- */
 function criarTesouro(){
  var g=new T.Group();
  var bau=new T.Mesh(new T.BoxGeometry(3.4,1.7,2.3),B.mat(0x7c4a21));
  bau.position.y=0.85;bau.castShadow=true;g.add(bau);
  var tampa=new T.Group();tampa.position.set(0,1.7,-1.15);
  var tampaMesh=new T.Mesh(new T.CylinderGeometry(1.18,1.18,3.4,14,1,false,0,Math.PI),
   B.mat(0x8a5a2b));
  tampaMesh.rotation.z=Math.PI/2;tampaMesh.rotation.y=Math.PI/2;
  tampaMesh.position.z=1.15;tampaMesh.castShadow=true;tampa.add(tampaMesh);g.add(tampa);
  [-1.2,0,1.2].forEach(function(bx){
   var faixaB=new T.Mesh(new T.BoxGeometry(0.42,1.78,2.38),B.mat(0xfacc15));
   faixaB.position.set(bx,0.85,0);g.add(faixaB)});
  var fechadura=new T.Mesh(new T.BoxGeometry(0.7,0.9,0.25),B.mat(0xfacc15));
  fechadura.position.set(0,1.35,1.22);g.add(fechadura);
  var ouro=new T.Mesh(new T.SphereGeometry(1.55,16,12),
   new T.MeshLambertMaterial({color:0xffd54f,emissive:0x8a6d00}));
  ouro.scale.set(1.05,0.42,0.68);ouro.position.y=1.85;g.add(ouro);
  for(var m=0;m<26;m++){var moeda=new T.Mesh(new T.CylinderGeometry(0.34,0.34,0.1,12),
    new T.MeshLambertMaterial({color:0xffe066,emissive:0x8a6d00}));
   moeda.position.set((Math.random()-0.5)*5.4,0.12+Math.random()*0.35,
    1.4+Math.random()*1.8);moeda.rotation.set(Math.random(),Math.random(),0);g.add(moeda)}
  [[-2.2,1.9,0xe11d48],[2.3,2.1,0x38bdf8],[0.4,2.6,0x22c55e]].forEach(function(j){
   var joia=new T.Mesh(new T.OctahedronGeometry(0.5),
    new T.MeshLambertMaterial({color:j[2],emissive:j[2],emissiveIntensity:0.45}));
   joia.position.set(j[0],0.55,j[1]);g.add(joia)});
  var coroa=new T.Group();
  var aroC=new T.Mesh(new T.CylinderGeometry(0.85,0.95,0.55,14,1,true),
   new T.MeshLambertMaterial({color:0xffd54f,emissive:0x8a6d00,side:T.DoubleSide}));
  coroa.add(aroC);
  for(var cp=0;cp<6;cp++){var pontaC=new T.Mesh(new T.ConeGeometry(0.24,0.7,6),B.mat(0xffd54f));
   var ca=cp/6*Math.PI*2;pontaC.position.set(Math.cos(ca)*0.88,0.6,Math.sin(ca)*0.88);
   coroa.add(pontaC)}
  coroa.position.set(0,3.1,0.4);g.add(coroa);
  g.userData={tampa:tampa,coroa:coroa};
  return g;
 }
 function criarArmadilha(tipo){
  var g=new T.Group();g.userData={tipo:tipo};
  if(tipo==='torta'||tipo==='banana'){
   var mesa=new T.Mesh(new T.BoxGeometry(3.2,0.35,2),B.mat(0x7c4a21));
   mesa.position.y=1.5;g.add(mesa);
   [-1.35,1.35].forEach(function(lx){var pe=new T.Mesh(new T.BoxGeometry(0.35,1.5,1.7),
     B.mat(0x6d4c2f));pe.position.set(lx,0.75,0);g.add(pe)});
   if(tipo==='torta'){
    var torta=new T.Group();
    var baseT=new T.Mesh(new T.CylinderGeometry(1.25,1.05,0.55,18),B.mat(0xd9a05b));
    torta.add(baseT);
    var creme=new T.Mesh(new T.SphereGeometry(1.12,16,10),B.mat(0xffffff));
    creme.scale.y=0.42;creme.position.y=0.38;torta.add(creme);
    var cereja=new T.Mesh(new T.SphereGeometry(0.32,12,10),B.mat(0xe11d48));
    cereja.position.y=0.85;torta.add(cereja);
    torta.position.set(0,2.05,0.3);g.add(torta);g.userData.projetil=torta;
   }else{
    for(var bn=0;bn<7;bn++){var banana=new T.Mesh(new T.TorusGeometry(0.85,0.26,8,12,2.1),
      B.mat(0xfde047));
     banana.position.set((Math.random()-0.5)*2.2,1.95,(Math.random()-0.5)*1.2);
     banana.rotation.set(Math.random()*3,Math.random()*3,0);g.add(banana)}
    var casca=new T.Mesh(new T.ConeGeometry(0.9,0.7,8),B.mat(0xfacc15));
    casca.position.set(0,0.35,2.4);g.add(casca);g.userData.projetil=casca;
   }
  }else if(tipo==='balde'){
   var balde=new T.Group();
   var corpoB=new T.Mesh(new T.CylinderGeometry(1.05,0.8,1.5,16,1,true),
    new T.MeshLambertMaterial({color:0x94a3b8,side:T.DoubleSide}));
   balde.add(corpoB);
   var agua=new T.Mesh(new T.CylinderGeometry(0.98,0.98,0.18,16),
    new T.MeshLambertMaterial({color:0x38bdf8,emissive:0x075985}));
   agua.position.y=0.62;balde.add(agua);
   balde.position.set(0,6.8,0.6);balde.rotation.z=0.5;g.add(balde);
   g.userData.projetil=balde;
   var poca=new T.Mesh(new T.CylinderGeometry(1.9,2.1,0.12,18),
    new T.MeshLambertMaterial({color:0x38bdf8,emissive:0x075985,transparent:true,opacity:0.8}));
   poca.position.set(0,0.08,2.2);g.add(poca);
  }else if(tipo==='fantasma'){
   var fant=new T.Group();
   var corpoF=new T.Mesh(new T.SphereGeometry(1.5,18,14),
    new T.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:0.92}));
   corpoF.scale.y=1.25;fant.add(corpoF);
   var saia=new T.Mesh(new T.CylinderGeometry(1.42,1.75,1.6,14,1,true),
    new T.MeshLambertMaterial({color:0xf1f5f9,transparent:true,opacity:0.9,side:T.DoubleSide}));
   saia.position.y=-1.9;fant.add(saia);
   [-0.5,0.5].forEach(function(ex){var olho=new T.Mesh(new T.SphereGeometry(0.24,10,8),
     B.mat(0x1f2937));olho.position.set(ex,0.45,1.32);fant.add(olho)});
   var bocaF=new T.Mesh(new T.SphereGeometry(0.34,10,8),B.mat(0x1f2937));
   bocaF.scale.y=1.4;bocaF.position.set(0,-0.35,1.38);fant.add(bocaF);
   [-1.7,1.7].forEach(function(ax){var bracoF=new T.Mesh(new T.SphereGeometry(0.55,10,8),
     B.mat(0xffffff));bracoF.scale.set(1.5,0.55,0.55);bracoF.position.set(ax,0.2,0.4);
     bracoF.rotation.z=ax<0?-0.6:0.6;fant.add(bracoF)});
   fant.position.set(0,4.4,0.4);g.add(fant);g.userData.projetil=fant;
  }else if(tipo==='mola'){
   var caixa=new T.Mesh(new T.BoxGeometry(2.6,2.2,2.6),B.mat(0x9333ea));
   caixa.position.y=1.1;caixa.castShadow=true;g.add(caixa);
   var estrela=new T.Mesh(new T.OctahedronGeometry(0.75),B.mat(0xfacc15));
   estrela.position.set(0,1.2,1.35);g.add(estrela);
   var palhaco=new T.Group();
   for(var anel=0;anel<6;anel++){var mola=new T.Mesh(new T.TorusGeometry(0.55,0.11,8,16),
     B.mat(0x94a3b8));mola.rotation.x=Math.PI/2;mola.position.y=anel*0.34;palhaco.add(mola)}
   var cabecaP=new T.Mesh(new T.SphereGeometry(0.95,16,12),B.mat(0xffe4c7));
   cabecaP.position.y=2.9;palhaco.add(cabecaP);
   var nariz=new T.Mesh(new T.SphereGeometry(0.34,12,10),B.mat(0xe11d48));
   nariz.position.set(0,2.85,0.9);palhaco.add(nariz);
   [-0.38,0.38].forEach(function(ex){var olhoP=new T.Mesh(new T.SphereGeometry(0.15,8,8),
     B.mat(0x1f2937));olhoP.position.set(ex,3.25,0.82);palhaco.add(olhoP)});
   var chapeu=new T.Mesh(new T.ConeGeometry(0.72,1.5,12),B.mat(0x22c55e));
   chapeu.position.y=4.15;chapeu.rotation.z=0.18;palhaco.add(chapeu);
   palhaco.position.set(0,2.1,0);palhaco.scale.y=0.12;g.add(palhaco);
   g.userData.projetil=palhaco;
  }else{ /* dragaozinho */
   var drag=new T.Group();
   var corpoD=new T.Mesh(new T.SphereGeometry(1.45,18,14),B.mat(0x22c55e));
   corpoD.scale.set(1,0.95,1.15);corpoD.position.y=1.7;drag.add(corpoD);
   var barriga=new T.Mesh(new T.SphereGeometry(1.05,14,10),B.mat(0xfef3c7));
   barriga.scale.set(0.8,0.95,0.55);barriga.position.set(0,1.55,1.05);drag.add(barriga);
   var cabecaD=new T.Mesh(new T.SphereGeometry(1.0,16,12),B.mat(0x22c55e));
   cabecaD.position.set(0,3.5,0.55);drag.add(cabecaD);
   var focinho=new T.Mesh(new T.BoxGeometry(1.15,0.7,1.05),B.mat(0x4ade80));
   focinho.position.set(0,3.25,1.5);drag.add(focinho);
   [-0.42,0.42].forEach(function(ex){var olhoD=new T.Mesh(new T.SphereGeometry(0.2,10,8),
     B.mat(0x1f2937));olhoD.position.set(ex,3.9,1.32);drag.add(olhoD);
    var chifre=new T.Mesh(new T.ConeGeometry(0.24,0.85,8),B.mat(0xfef3c7));
    chifre.position.set(ex*1.5,4.55,0.3);chifre.rotation.z=ex<0?0.35:-0.35;drag.add(chifre)});
   [-1.75,1.75].forEach(function(ax){var asa=new T.Mesh(new T.ConeGeometry(1.15,2.6,4),
     B.mat(0x86efac));asa.scale.z=0.16;asa.position.set(ax,3.1,-0.4);
     asa.rotation.z=ax<0?1.15:-1.15;drag.add(asa)});
   var fumaca=new T.Mesh(new T.SphereGeometry(0.55,10,8),
    new T.MeshLambertMaterial({color:0xcbd5e1,transparent:true,opacity:0.75}));
   fumaca.position.set(0,3.2,2.5);drag.add(fumaca);g.userData.projetil=fumaca;
   g.add(drag);g.userData.dragao=drag;
  }
  return g;
 }

 /* ---------- as 3 portas detalhadas com dobradiça ---------- */
 function criarPorta(i){
  var cor=CORES_PORTA[i],g=new T.Group();g.position.set(PORTAS_X[i],0,ZP);
  /* salinha atrás da porta */
  var fundo=B.box(6.4,11.8,0.6,0x3f3a36,0,5.9,0);fundo.position.set(PORTAS_X[i],5.9,ZP-5.4);
  B.box(0.6,11.8,5.4,0x4a443f,PORTAS_X[i]-3.1,5.9,ZP-2.7);
  B.box(0.6,11.8,5.4,0x4a443f,PORTAS_X[i]+3.1,5.9,ZP-2.7);
  B.box(6.4,0.5,5.6,0x57534e,PORTAS_X[i],11.9,ZP-2.7);
  /* brilho que vaza quando abre */
  var brilho=new T.Mesh(new T.PlaneGeometry(5.6,10.6),
   new T.MeshBasicMaterial({color:0xffd93b,transparent:true,opacity:0}));
  brilho.position.set(0,5.6,-4.9);g.add(brilho);
  /* moldura de pedra + arco */
  [-2.95,2.95].forEach(function(mx){
   var pilastra=new T.Mesh(new T.BoxGeometry(1.15,11.4,1.5),B.mat(0x78716c));
   pilastra.position.set(mx,5.7,0.55);pilastra.castShadow=true;g.add(pilastra);
   for(var bloco=0;bloco<5;bloco++){var friso=new T.Mesh(new T.BoxGeometry(1.3,0.34,1.62),
     B.mat(0x57534e));friso.position.set(mx,1.3+bloco*2.25,0.55);g.add(friso)}
   var capitel=new T.Mesh(new T.BoxGeometry(1.55,0.85,1.8),B.mat(0x8d8579));
   capitel.position.set(mx,11.35,0.55);g.add(capitel)});
  var arco=new T.Mesh(new T.TorusGeometry(2.95,0.62,10,26,Math.PI),B.mat(0x78716c));
  arco.position.set(0,11.35,0.55);arco.castShadow=true;g.add(arco);
  for(var pedra=0;pedra<7;pedra++){var pa=pedra/6*Math.PI;
   var pedrinha=new T.Mesh(new T.BoxGeometry(0.95,1.25,1.35),
    B.mat(pedra%2?0x8d8579:0x6b6660));
   pedrinha.position.set(Math.cos(pa)*2.95,11.35+Math.sin(pa)*2.95,0.55);
   pedrinha.rotation.z=pa-Math.PI/2;g.add(pedrinha)}
  /* gema colorida + placa com símbolo */
  var gema=new T.Mesh(new T.OctahedronGeometry(0.72),
   new T.MeshLambertMaterial({color:cor.gema,emissive:cor.gema,emissiveIntensity:0.55}));
  gema.position.set(0,13.1,0.9);g.add(gema);
  var placa=new T.Mesh(new T.CylinderGeometry(0.85,0.85,0.22,20),B.mat(0xfacc15));
  placa.rotation.x=Math.PI/2;placa.position.set(0,10.15,0.85);g.add(placa);
  /* folha da porta na dobradiça (pivô na lateral esquerda) */
  var dobradica=new T.Group();dobradica.position.set(-2.35,0,0.35);g.add(dobradica);
  var folha=new T.Group();folha.position.x=2.35;dobradica.add(folha);
  for(var tabua=0;tabua<5;tabua++){
   var tMesh=new T.Mesh(new T.BoxGeometry(0.9,10.6,0.42),
    B.mat(tabua%2?cor.madeira:cor.madeira+0x0a0603));
   tMesh.position.set(-1.88+tabua*0.94,5.3,0);tMesh.castShadow=true;
   tMesh.receiveShadow=true;folha.add(tMesh)}
  [1.6,5.3,9.0].forEach(function(fy){
   var faixaM=new T.Mesh(new T.BoxGeometry(4.85,0.72,0.2),B.mat(0x374151));
   faixaM.position.set(0,fy,0.3);folha.add(faixaM);
   for(var rebite=0;rebite<6;rebite++){var rb=new T.Mesh(new T.SphereGeometry(0.14,8,6),
     B.mat(0x9ca3af));rb.position.set(-2.05+rebite*0.82,fy,0.44);folha.add(rb)}});
  /* argola-maçaneta + fechadura */
  var baseArgola=new T.Mesh(new T.CylinderGeometry(0.42,0.42,0.2,14),B.mat(0x92400e));
  baseArgola.rotation.x=Math.PI/2;baseArgola.position.set(1.72,5.3,0.34);folha.add(baseArgola);
  var argola=new T.Mesh(new T.TorusGeometry(0.52,0.11,10,22),B.mat(0xf59e0b));
  argola.position.set(1.72,4.78,0.5);folha.add(argola);
  var buraco=new T.Mesh(new T.CylinderGeometry(0.17,0.17,0.24,10),B.mat(0x111827));
  buraco.rotation.x=Math.PI/2;buraco.position.set(1.72,6.15,0.34);folha.add(buraco);
  /* dobradiças de metal */
  [2.2,8.4].forEach(function(hy){
   var dob=new T.Mesh(new T.CylinderGeometry(0.24,0.24,1.5,10),B.mat(0x374151));
   dob.position.set(-2.42,hy,0.35);g.add(dob)});
  /* tesouro + armadilha (só um aparece, conforme o resultado) */
  var tesouro=criarTesouro();tesouro.position.set(0,0.1,-3.1);tesouro.visible=false;g.add(tesouro);
  var armadilha=null; /* criada na revelação, conforme a fase */
  B.sc.add(g);
  return{grupo:g,dobradica:dobradica,folha:folha,gema:gema,brilho:brilho,
         tesouro:tesouro,armadilha:armadilha,cor:cor};
 }
 portas=[criarPorta(0),criarPorta(1),criarPorta(2)];

 /* ---------- cavaleiro explorador (de costas p/ câmera) ---------- */
 function criarCavaleiro(){
  var g=new T.Group();
  pernas=[];bracos=[];
  [-0.42,0.42].forEach(function(lx){
   var perna=new T.Group();perna.position.set(lx,2.15,0);
   var coxa=new T.Mesh(new T.BoxGeometry(0.62,1.55,0.72),B.mat(0x475569));
   coxa.position.y=-0.78;coxa.castShadow=true;perna.add(coxa);
   var bota=new T.Mesh(new T.BoxGeometry(0.68,0.55,1.15),B.mat(0x6d4c2f));
   bota.position.set(0,-1.9,-0.18);perna.add(bota);
   g.add(perna);pernas.push(perna)});
  var torso=new T.Mesh(new T.BoxGeometry(1.9,2.3,1.15),B.mat(0x2563eb));
  torso.position.y=3.35;torso.castShadow=true;g.add(torso);
  var peitoral=new T.Mesh(new T.BoxGeometry(2.0,1.5,0.3),B.mat(0xcbd5e1));
  peitoral.position.set(0,3.65,-0.62);g.add(peitoral);
  var cinto=new T.Mesh(new T.BoxGeometry(1.98,0.42,1.22),B.mat(0x6d4c2f));
  cinto.position.y=2.35;g.add(cinto);
  var fivela=new T.Mesh(new T.BoxGeometry(0.55,0.45,0.16),B.mat(0xfacc15));
  fivela.position.set(0,2.35,0.66);g.add(fivela);
  capa=new T.Mesh(new T.BoxGeometry(1.85,3.1,0.16),B.mat(0xb91c1c));
  capa.position.set(0,3.1,0.72);capa.rotation.x=0.16;capa.castShadow=true;g.add(capa);
  [-1.28,1.28].forEach(function(ax,ai){
   var braco=new T.Group();braco.position.set(ax,4.25,0);
   var ombro=new T.Mesh(new T.SphereGeometry(0.55,12,10),B.mat(0xcbd5e1));
   braco.add(ombro);
   var ante=new T.Mesh(new T.BoxGeometry(0.55,1.7,0.62),B.mat(0x2563eb));
   ante.position.y=-0.95;ante.castShadow=true;braco.add(ante);
   var mao=new T.Mesh(new T.SphereGeometry(0.34,10,8),B.mat(0xffd1a4));
   mao.position.y=-1.95;braco.add(mao);
   if(ai===1){ /* espada na mão direita */
    var lamina=new T.Mesh(new T.BoxGeometry(0.16,2.5,0.42),B.mat(0xe2e8f0));
    lamina.position.set(0,-3.1,0);braco.add(lamina);
    var guarda=new T.Mesh(new T.BoxGeometry(0.85,0.18,0.5),B.mat(0xfacc15));
    guarda.position.set(0,-1.9,0);braco.add(guarda)}
   else{ /* escudo no braço esquerdo */
    var escudo=new T.Mesh(new T.CylinderGeometry(1.05,1.05,0.22,20),B.mat(0xb91c1c));
    escudo.rotation.z=Math.PI/2;escudo.position.set(-0.45,-1.25,0);braco.add(escudo);
    var centroE=new T.Mesh(new T.SphereGeometry(0.4,12,10),B.mat(0xfacc15));
    centroE.position.set(-0.62,-1.25,0);braco.add(centroE)}
   g.add(braco);bracos.push(braco)});
  var cabeca=new T.Mesh(new T.SphereGeometry(0.88,18,14),B.mat(0xffd1a4));
  cabeca.position.y=5.35;cavaleiroCabeca=cabeca;g.add(cabeca);
  var elmo=new T.Mesh(new T.SphereGeometry(0.98,18,12,0,Math.PI*2,0,Math.PI*0.55),
   B.mat(0xcbd5e1));
  elmo.position.y=5.48;elmo.castShadow=true;g.add(elmo);
  var crista=new T.Mesh(new T.BoxGeometry(0.2,0.85,1.7),B.mat(0xe11d48));
  crista.position.y=6.45;g.add(crista);
  g.position.set(INICIO.x,0,INICIO.z);B.sc.add(g);return g;
 }
 var cavaleiroCabeca=null;
 cavaleiro=criarCavaleiro();

 /* ---------- fluxo do jogo ---------- */
 function hud(){var coracoes='';for(var v=0;v<G.vidas;v++)coracoes+='❤️';
  B.hud(['🚪 Portas Misteriosas 3D','Fase '+G.fase+'/10 · '+G.cfg.tema,
         '🗝️ '+G.salas+'/'+G.cfg.salasNecessarias,coracoes||'💔','🪙 '+S.moedas])}
 function resetarSala(){
  G.anim=null;G.escolhida=-1;
  portas.forEach(function(p,i){
   p.grupo.position.x=PORTAS_X[i];p.dobradica.rotation.y=0;
   p.tesouro.visible=false;
   if(p.armadilha){p.grupo.remove(p.armadilha);p.armadilha=null}
   if(p.brilho)p.brilho.material.opacity=0});
  cavaleiro.position.set(INICIO.x,0,INICIO.z);cavaleiro.rotation.set(0,0,0);
  pernas.forEach(function(p){p.rotation.x=0});bracos.forEach(function(b){b.rotation.x=0});
  if(cavaleiroCabeca)cavaleiroCabeca.material=B.mat(0xffd1a4);
 }
 function novaRodada(){
  if(B.fechado())return;
  resetarSala();hud();G.esperando=false;
  function perguntar(){
   if(B.fechado())return;
   window.RBX3D.rodada(api,B,CORES_PORTA.map(function(c){
    return{rotulo:c.rotulo,cor:c.css}}),function(i,certo){
    if(G.esperando)return;G.esperando=true;G.escolhida=i;
    var destino={x:PORTAS_X[i],y:0,z:ZP+4.6};
    var dist=Math.sqrt(Math.pow(destino.x-INICIO.x,2)+Math.pow(destino.z-INICIO.z,2));
    G.anim={etapa:'andar',t:0,indice:i,certo:certo,destino:destino,
            durAndar:dist/G.cfg.velocidadeAndar,revelado:false,fim:false};
    beep(330,0.15);
   });
  }
  if(G.cfg.portasDancam){ /* portas dançam trocando de lugar, depois a pergunta */
   G.dancaT=0;beep(523,0.2);
   B.msg('🌀 As portas estão dançando e trocando de lugar!',Math.round(G.cfg.dancaSegundos*1000));
   setTimeout(perguntar,Math.round(G.cfg.dancaSegundos*1000)+120);
  }else perguntar();
 }
 function revelar(a){
  var porta=portas[a.indice],res=resultado(a.certo,G.cfg);
  a.etapa='revelado';a.t=0;a.res=res;
  if(a.certo){
   porta.tesouro.visible=true;
   if(porta.brilho)porta.brilho.material.color.setHex(0xffd93b);
   B.explodir(PORTAS_X[a.indice],5.5,ZP-1.5,[0xfacc15,0xffe066,0xffffff,porta.cor.gema],46);
   beep(880,0.35);setTimeout(function(){beep(1174,0.3)},140);
   setTimeout(function(){beep(1568,0.4)},300);
   G.salas+=res.salasDelta;S.moedas+=res.moedas;
   if(api.gain)api.gain(10,2);
   B.msg('💰 TESOURO atrás da porta '+porta.cor.nome+'! +'+res.moedas+' 🪙',2100);
   save();hud();
  }else{
   var tipo=armadilhaDaFase(G.fase,G.salas+G.vidas);
   a.tipoArmadilha=tipo;
   porta.armadilha=criarArmadilha(tipo);
   porta.armadilha.position.set(0,0.1,-3.0);porta.grupo.add(porta.armadilha);
   if(porta.brilho)porta.brilho.material.color.setHex(0x94a3b8);
   beep(196,0.45,'sawtooth');
   var sustos={torta:'🥧 Uma torta na cara!',balde:'🪣 Balde de água gelada!',
    fantasma:'👻 BUUU! Um fantasminha!',mola:'🤡 Palhaço de mola!',
    banana:'🍌 Casca de banana! Escorregou!',dragaozinho:'🐉 Um dragãozinho espirrou fumaça!'};
   G.vidas+=res.vidasDelta;
   B.msg(sustos[tipo]+' ❤️×'+Math.max(0,G.vidas),2100);hud();
  }
 }
 function animarRevelacao(a,dt){
  var porta=portas[a.indice],u=Math.min(1,a.t/1.1);
  if(a.certo){
   var tampa=porta.tesouro.userData.tampa;
   tampa.rotation.x=-suavizar(u)*1.85;
   var coroa=porta.tesouro.userData.coroa;
   coroa.position.y=3.1+Math.sin(G.tempo*3.2)*0.35;coroa.rotation.y=G.tempo*1.6;
   cavaleiro.position.y=Math.abs(Math.sin(a.t*7))*0.55; /* pulinhos de alegria */
   bracos[0].rotation.x=-2.7;bracos[1].rotation.x=-2.7;
   if(Math.random()<0.35)B.explodir(PORTAS_X[a.indice]+(Math.random()-0.5)*4,
    3.5+Math.random()*3,ZP-2,[0xfacc15,0xffe066],5);
  }else if(porta.armadilha){
   var proj=porta.armadilha.userData.projetil;
   if(a.tipoArmadilha==='torta'&&proj){ /* torta voa até a cara do cavaleiro */
    var voo=suavizarIdaVolta(Math.min(1,a.t/0.85));
    proj.position.set(0,2.05+voo*3.1+Math.sin(voo*Math.PI)*1.1,0.3+voo*6.4);
    proj.rotation.x=voo*7;
    if(voo>=1&&cavaleiroCabeca)cavaleiroCabeca.material=B.mat(0xffffff)}
   else if(a.tipoArmadilha==='balde'&&proj){
    proj.rotation.z=0.5+suavizar(u)*2.1;proj.position.y=6.8-suavizar(u)*1.6;
    if(Math.random()<0.6)B.explodir(PORTAS_X[a.indice],5.2,ZP+3.4,[0x38bdf8,0xbae6fd],6)}
   else if(a.tipoArmadilha==='fantasma'&&proj){
    proj.position.z=0.4+suavizar(u)*4.6;
    proj.position.y=4.4+Math.sin(G.tempo*6)*0.4;
    cavaleiro.position.z=a.destino.z+suavizar(u)*1.6; /* recua de susto */}
   else if(a.tipoArmadilha==='mola'&&proj){
    proj.scale.y=0.12+suavizar(Math.min(1,a.t/0.5))*0.95;
    proj.rotation.z=Math.sin(G.tempo*9)*0.14}
   else if(a.tipoArmadilha==='banana'){
    cavaleiro.rotation.x=-suavizar(Math.min(1,a.t/0.55))*1.25; /* cai de costas */
    cavaleiro.position.y=suavizar(Math.min(1,a.t/0.55))*0.4}
   else if(a.tipoArmadilha==='dragaozinho'){
    var drag=porta.armadilha.userData.dragao;
    if(drag)drag.position.y=Math.abs(Math.sin(G.tempo*5))*0.3;
    if(proj){proj.position.z=2.5+u*3.4;var esc=1+u*2.6;proj.scale.set(esc,esc,esc);
     proj.material.opacity=0.75*(1-u)}}
  }
 }
 function depoisDaRevelacao(a){
  if(B.fechado())return;
  if(a.certo&&G.salas>=G.cfg.salasNecessarias){passouFase();return}
  if(!a.certo&&G.vidas<=0){
   B.msg('💔 Sem vidas! Recomeçando a fase '+G.fase+' ('+G.cfg.tema+')…',2300);
   setTimeout(function(){if(!B.fechado())iniciarFase()},1600);return}
  novaRodada();
 }
 function passouFase(){
  if(G.fase>=10){S.fase=10;save();
   B.msg('🏆🚪 VOCÊ ABRIU A SALA DO TESOURO! Fim das 10 fases · 🪙 '+S.moedas,3600);
   beep(1046,0.5);
   setTimeout(function(){if(!B.fechado())mostrarMenu()},2800);return}
  S.fase=G.fase+1;save();
  B.msg('⭐ Fase '+G.fase+' completa! Próxima: '+configFase(S.fase).tema,2700);
  beep(784,0.4);
  setTimeout(function(){if(!B.fechado())mostrarMenu()},2300);
 }
 function iniciarFase(){
  G.fase=S.fase;G.cfg=configFase(G.fase);G.salas=0;G.vidas=G.cfg.vidas;
  B.msg('🚪 Fase '+G.fase+' — '+G.cfg.tema+': ache '+G.cfg.salasNecessarias+' tesouros!',2400);
  novaRodada();
 }
 function mostrarMenu(){
  B.painel.style.display='none';resetarSala();
  G.fase=S.fase;G.cfg=configFase(S.fase);G.salas=0;G.vidas=G.cfg.vidas;hud();
  window.RBX3D.menuFases(B,'🚪 Portas Misteriosas 3D',
   'Responda à pergunta embaixo tocando no botão da porta certa: o cavaleiro anda até ela e abre na dobradiça. Tesouro 💰 se acertar, armadilha engraçada 🥧 se errar (perde ❤️). Ache '+configFase(S.fase).salasNecessarias+' tesouros na '+configFase(S.fase).tema+' para passar de fase.',
   S,iniciarFase);
 }
 mostrarMenu();
}};
})();
