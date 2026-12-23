/* RobIox — 105 · Caça ao Tesouro 3D: ilha, palmeiras, baús e armadilhas engraçadas.
   Pergunta embaixo (RBX3D.rodada): acertar abre o baú do tesouro, errar abre armadilha.
   10 fases: mais tesouros para achar, menos tempo por pergunta, baús antigos na ilha. Original. */
(function(){
var W=(typeof window!=='undefined')?window:globalThis;
W.RBX_JOGOS=W.RBX_JOGOS||{};

/* ---------- física pura (testável sem DOM) ---------- */
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function anguloTampa(t){ /* 0 = fechada, 1 = aberta (~112°), com desaceleração suave */
 t=clamp(+t||0,0,1);var e=1-Math.pow(1-t,3);return 1.95*e}
function resultado(certo,fase){ /* o que sai do baú escolhido */
 fase=clamp(Math.round(fase)||1,1,10);
 if(certo)return{certo:true,tesouro:true,armadilha:false,abre:true,moedas:20+fase*2,pontos:100};
 return{certo:false,tesouro:false,armadilha:true,abre:true,moedas:0,pontos:0}}
function alturaArmadilha(t){ /* pulo da armadilha: sobe rápido e assenta balançando */
 t=clamp(+t||0,0,1);return Math.sin(Math.min(1,t*1.15)*Math.PI*.5)*2.6*(1-.25*t)}
function configFase(fase){
 fase=clamp(Math.round(fase)||1,1,10);
 return{fase:fase,
  meta:2+Math.ceil(fase/2),                 /* tesouros para vencer: 3 → 7 */
  vidas:fase<7?3:2,                          /* armadilhas que pode levar */
  tempo:Math.round((28-(fase-1)*1.6)*10)/10, /* segundos por pergunta: 28 → 13,6 */
  bausAntigos:Math.min(6,fase-1),            /* baús decorativos extras na ilha */
  bonus:30+fase*10}}
var FISICA={anguloTampa:anguloTampa,resultado:resultado,alturaArmadilha:alturaArmadilha,configFase:configFase};

var CORES=['#2563eb','#16a34a','#e11d48'];
var CORES3D=[0x2563eb,0x16a34a,0xe11d48];
var ROTULOS=['🟦 Baú azul','🟩 Baú verde','🟥 Baú vermelho'];
var POSICOES=[[-11,-7],[0,-13],[11,-7]];
var ARMADILHAS=['🦀 Um caranguejo beliscou!','🥊 Luva de mola! Que susto!','🍌 Só uma banana gigante!','🐙 Um polvo fez cócegas!'];

W.RBX_JOGOS.tesouro={nome:'105 · Caça ao Tesouro 3D 🗝️',icone:'🗝️',
 desc:'Ilha do tesouro em 3D: responda embaixo e abra o baú certo — moedas voam! Errar abre armadilha engraçada. Arraste para olhar a ilha.',
 destaque:true,servidor:true,numero:105,fisica:FISICA,
start:function(api){
 if(!W.RBX3D||!W.RBX_QZKIT){if(api.onClose)api.onClose();return}
 var K=W.RBX_QZKIT,PG=K.prog(api,'tesouro3d'),S=PG.get()||{fase:1,moedas:0,recorde:0};
 S.fase=clamp(Math.round(S.fase)||1,1,10);S.moedas=+S.moedas||0;S.recorde=+S.recorde||0;
 function salvar(){PG.set({fase:S.fase,moedas:S.moedas,recorde:S.recorde})}
 function beep(f,d,t,v){try{if(B&&B.K.beep)B.K.beep(f,d,t,v)}catch(e){}}

 var G={estado:'menu',cfg:configFase(S.fase),achados:0,vidas:3,combo:0,pontos:0,moedasFase:0,
  tempoRestante:0,perguntaAberta:false,rodadaId:0,abrindo:null,tempo:0,camYaw:0,arrastando:false};
 var baus=[],grupoBaus=null,mar=null,espuma=null,barco=null,gaivotas=[],moedasVoadoras=[];

 var B=W.RBX3D.base(api,{ceu:0x7ec8f2,neblina:0xbfe3f7,chaoLuz:0xe8d28a,
  camPos:[0,14,28],camLook:[0,2,-10],
  tuto:'🗝️ Toque na resposta do baú certo! Arraste a tela para olhar a ilha 🏝️',
  step:function(dt){passo(dt)}});
 if(!B)return;
 var T=B.T;

 function meshEm(grupo,geo,cor,x,y,z,emissivo){
  var m=new T.Mesh(geo,B.mat(cor,emissivo||0));m.position.set(x||0,y||0,z||0);
  m.castShadow=true;m.receiveShadow=true;grupo.add(m);return m}
 function limparGrupo(g){if(!g)return;B.sc.remove(g);
  g.traverse(function(o){if(o.geometry)o.geometry.dispose();
   if(o.material)o.material.dispose()})}

 /* ---------- cenário: mar, ilha, palmeiras ---------- */
 mar=B.cyl(160,160,1,0x1d8fc9,0,-1.1,-30,40);mar.castShadow=false;
 var marClaro=B.cyl(52,52,.5,0x39b6e8,0,-.75,-10,40);marClaro.castShadow=false;
 espuma=new T.Mesh(new T.TorusGeometry(27.5,.55,8,48),
  new T.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.75}));
 espuma.rotation.x=Math.PI/2;espuma.position.set(0,-.25,-10);B.sc.add(espuma);
 var areia=B.cyl(27,30,2.4,0xf2dd9b,0,-.2,-10,40);areia.castShadow=false;
 var grama=B.cyl(17,19,1.6,0x58b368,0,.75,-16,36);grama.castShadow=false;
 B.sph(6,0x4da75c,-13,1.2,-24).scale.y=.45;
 B.sph(5,0x4da75c,14,1.1,-25).scale.y=.45;

 function palmeira(x,z,s,inclina){
  var g=new T.Group(),i,px=0;
  for(i=0;i<5;i++){var seg=meshEm(g,new T.CylinderGeometry(.34*s,.46*s,1.9*s,8),0x9a6a35,px,(0.9+i*1.7)*s,0);
   seg.rotation.z=inclina;px+=inclina*3.4*s}
  var topoY=8.8*s;
  for(i=0;i<7;i++){var folha=meshEm(g,new T.ConeGeometry(.85*s,5.6*s,6),i%2?0x2f9e44:0x37b24d,px,topoY,0);
   var ang=i/7*Math.PI*2;
   folha.position.x=px+Math.cos(ang)*2.1*s;folha.position.z=Math.sin(ang)*2.1*s;
   folha.position.y=topoY+.5*s;folha.rotation.z=Math.cos(ang)*1.95;folha.rotation.x=-Math.sin(ang)*1.95}
  meshEm(g,new T.SphereGeometry(.55*s,10,8),0x6b4423,px-.6*s,topoY-.5*s,.3*s);
  meshEm(g,new T.SphereGeometry(.55*s,10,8),0x6b4423,px+.6*s,topoY-.5*s,-.2*s);
  g.position.set(x,.8,z);B.sc.add(g);return g}
 palmeira(-19,-20,1.15,.16);palmeira(19,-21,1.05,-.15);palmeira(-22,-4,.9,.22);
 palmeira(22,-5,.95,-.2);palmeira(-8,-27,1.25,.1);palmeira(9,-28,1.1,-.12);
 B.arvore(-15,-30,1.1);B.arvore(16,-31,1.2);
 /* pedras, conchas e estrela-do-mar */
 [[-17,4,1.6],[18,3,2],[-24,-12,1.3],[24,-14,1.5],[6,7,1]].forEach(function(p){
  var pedra=B.sph(p[2],0x9aa5b1,p[0],.5,p[1]);pedra.scale.y=.62});
 [[-6,5],[8,4],[-15,-1],[15,0]].forEach(function(p,i){
  var concha=B.sph(.55,i%2?0xffc9d6:0xfff3bf,p[0],1.15,p[1]);concha.scale.y=.45});
 var estrela=B.cone(1.1,.5,0xfb923c,3,1.2,6);estrela.rotation.x=Math.PI;
 /* barco pirata balançando */
 barco=new T.Group();
 meshEm(barco,new T.BoxGeometry(7,2,3),0x7c4a21,0,1,0);
 meshEm(barco,new T.ConeGeometry(1.6,3.4,4),0x7c4a21,4.6,1,0).rotation.z=-Math.PI/2;
 meshEm(barco,new T.CylinderGeometry(.22,.22,7,8),0x5b3a1a,0,5,0);
 meshEm(barco,new T.BoxGeometry(.18,4.4,3.6),0xffffff,.2,5.4,0);
 meshEm(barco,new T.BoxGeometry(.2,1.1,1.7),0x111827,.25,8.2,0);
 barco.position.set(-34,0,-34);barco.rotation.y=.6;B.sc.add(barco);
 /* gaivotas */
 for(var gi=0;gi<3;gi++){var gaiv=new T.Group();
  meshEm(gaiv,new T.SphereGeometry(.55,10,8),0xffffff,0,0,0).scale.set(1.5,.7,.8);
  var asaE=meshEm(gaiv,new T.BoxGeometry(2.4,.12,.8),0xf1f5f9,-1.4,.15,0);
  var asaD=meshEm(gaiv,new T.BoxGeometry(2.4,.12,.8),0xf1f5f9,1.4,.15,0);
  gaiv.userData={asaE:asaE,asaD:asaD,fase:gi*2.1,raio:26+gi*7,alt:20+gi*3};
  B.sc.add(gaiv);gaivotas.push(gaiv)}
 /* sol */
 var solMesh=B.sph(4,0xffd93b,-52,38,-90);solMesh.material=B.mat(0xffd93b,0xcc9900);solMesh.castShadow=false;

 /* ---------- baús ---------- */
 function fazerBau(corBandeira,escala){
  var g=new T.Group();
  var monte=meshEm(g,new T.SphereGeometry(3.1,16,10),0xe6cd85,0,.1,.6);monte.scale.y=.32;
  /* X do mapa do tesouro na areia */
  var x1=meshEm(g,new T.BoxGeometry(2.6,.16,.55),0xe11d48,0,.95,2.9);x1.rotation.y=.7;
  var x2=meshEm(g,new T.BoxGeometry(2.6,.16,.55),0xe11d48,0,.95,2.9);x2.rotation.y=-.7;
  meshEm(g,new T.BoxGeometry(4.4,2.2,3),0x8a5a2b,0,1.6,0);                    /* corpo */
  meshEm(g,new T.BoxGeometry(4.55,.5,3.15),0x6b4423,0,.65,0);
  [-1.5,1.5].forEach(function(x){meshEm(g,new T.BoxGeometry(.55,2.3,3.1),0xf2b705,x,1.6,0)});
  meshEm(g,new T.BoxGeometry(.9,1.1,.3),0xf2b705,0,2.1,1.6);                  /* fechadura */
  meshEm(g,new T.SphereGeometry(.3,10,8),0x7c4a21,0,2.1,1.8);
  /* tampa com pivô na borda de trás */
  var tampa=new T.Group();tampa.position.set(0,2.7,-1.5);g.add(tampa);
  var geoTampa=new T.CylinderGeometry(1.55,1.55,4.4,14,1,false,0,Math.PI);
  geoTampa.rotateZ(Math.PI/2); /* meia-lua da tampa virada para cima, eixo na largura */
  meshEm(tampa,geoTampa,0x9a6a35,0,0,1.5);
  meshEm(tampa,new T.BoxGeometry(4.4,.45,3),0x8a5a2b,0,.05,1.5);
  [-1.5,1.5].forEach(function(x){meshEm(tampa,new T.BoxGeometry(.55,.5,3.05),0xf2b705,x,.1,1.5)});
  /* tesouro dentro (aparece ao abrir) */
  var tesouro=new T.Group();tesouro.visible=false;g.add(tesouro);
  var pilha=meshEm(tesouro,new T.SphereGeometry(1.8,14,10),0xf2b705,0,2.6,0,0x664d00);pilha.scale.y=.55;
  for(var i=0;i<9;i++){var moeda=meshEm(tesouro,new T.CylinderGeometry(.42,.42,.12,12),0xffd93b,
    (Math.random()-.5)*2.8,3.15+Math.random()*.5,(Math.random()-.5)*1.6,0x776600);
   moeda.rotation.set(Math.random(),Math.random(),Math.random())}
  [[-1,0xe11d48],[.2,0x2563eb],[1.1,0x16a34a]].forEach(function(p){
   meshEm(tesouro,new T.OctahedronGeometry(.5),p[1],p[0],3.5,.4,p[1])});
  meshEm(tesouro,new T.CylinderGeometry(.5,.7,1.1,10),0xf2b705,.9,3.6,-.5,0x664d00); /* cálice */
  /* bandeira da cor do botão */
  meshEm(g,new T.CylinderGeometry(.09,.09,4.6,6),0x6b4423,-2.6,2.6,-.6);
  var bandeira=meshEm(g,new T.BoxGeometry(1.7,1,.1),corBandeira,-1.7,4.5,-.6);
  /* armadilhas engraçadas (uma por baú, gira a cada fase) */
  var armadilha=new T.Group();armadilha.visible=false;g.add(armadilha);
  g.scale.setScalar(escala||1);
  return{grupo:g,tampa:tampa,tesouro:tesouro,armadilha:armadilha,bandeira:bandeira}}
 function montarArmadilha(grupo,tipo){
  while(grupo.children.length){var c=grupo.children[0];grupo.remove(c);
   if(c.geometry)c.geometry.dispose();if(c.material)c.material.dispose()}
  if(tipo===0){ /* caranguejo */
   meshEm(grupo,new T.SphereGeometry(1.15,14,10),0xe8590c,0,0,0).scale.y=.65;
   [-1.5,1.5].forEach(function(x){meshEm(grupo,new T.SphereGeometry(.62,10,8),0xf76707,x,.5,.5);
    meshEm(grupo,new T.CylinderGeometry(.07,.07,1,6),0xe8590c,x*.35,1,.4);
    meshEm(grupo,new T.SphereGeometry(.24,8,8),0x111827,x*.35,1.55,.4)});
  }else if(tipo===1){ /* luva de mola */
   for(var i=0;i<4;i++){var anel=meshEm(grupo,new T.TorusGeometry(.65,.13,8,16),0x94a3b8,0,-1.4+i*.65,0);
    anel.rotation.x=Math.PI/2}
   meshEm(grupo,new T.SphereGeometry(1.05,14,10),0xe11d48,0,1.6,0).scale.set(1,1.15,1);
   meshEm(grupo,new T.SphereGeometry(.55,10,8),0xc9184a,.95,1.1,.3);
  }else if(tipo===2){ /* banana gigante */
   var banana=meshEm(grupo,new T.TorusGeometry(1.7,.55,10,18,Math.PI*1.05),0xffd93b,0,.4,0);
   banana.rotation.z=Math.PI*.95;
   meshEm(grupo,new T.CylinderGeometry(.16,.22,.9,6),0x6b4423,1.65,1.6,0).rotation.z=-.5;
  }else{ /* polvo */
   meshEm(grupo,new T.SphereGeometry(1.2,14,10),0xa855f7,0,.7,0).scale.y=.9;
   for(var j=0;j<6;j++){var ang=j/6*Math.PI*2;
    meshEm(grupo,new T.CylinderGeometry(.2,.3,1.7,7),0x9333ea,Math.cos(ang)*1.05,-.5,Math.sin(ang)*1.05)}
   [-.45,.45].forEach(function(x){meshEm(grupo,new T.SphereGeometry(.22,8,8),0xffffff,x,1,1.05);
    meshEm(grupo,new T.SphereGeometry(.11,8,8),0x111827,x,1,1.24)});
  }}
 function montarBaus(){
  limparGrupo(grupoBaus);grupoBaus=new T.Group();B.sc.add(grupoBaus);baus=[];
  POSICOES.forEach(function(p,i){
   var bau=fazerBau(CORES3D[i],1);bau.grupo.position.set(p[0],.9,p[1]);
   bau.grupo.rotation.y=(i-1)*-.18;grupoBaus.add(bau.grupo);
   montarArmadilha(bau.armadilha,(i+S.fase)%4);baus.push(bau)});
  /* baús antigos decorativos: aumentam com a fase */
  var extras=[[-20,-16],[20,-17],[-15,-27],[15,-28],[-24,-8],[24,-9]];
  for(var i=0;i<G.cfg.bausAntigos;i++){var velho=fazerBau(0x94a3b8,.62);
   velho.grupo.position.set(extras[i][0],.9,extras[i][1]);
   velho.grupo.rotation.y=i*.8;grupoBaus.add(velho.grupo)}}

 /* moedas que voam do baú */
 function voarMoedas(x,y,z,n){
  for(var i=0;i<n;i++){var m=new T.Mesh(new T.CylinderGeometry(.45,.45,.12,12),
    new T.MeshBasicMaterial({color:0xffd93b}));
   m.position.set(x,y,z);B.sc.add(m);
   moedasVoadoras.push({m:m,vx:(Math.random()-.5)*13,vy:10+Math.random()*8,
    vz:(Math.random()-.2)*9,giro:6+Math.random()*8,vida:1.5})}}

 /* ---------- fluxo do jogo ---------- */
 function hud(){
  B.hud(['🗝️ Caça ao Tesouro 3D · Fase '+S.fase+'/10',
   '💎 Tesouros '+G.achados+'/'+G.cfg.meta,
   '❤️'.repeat(Math.max(0,G.vidas))+'  🪙 '+S.moedas,
   G.perguntaAberta?'⏰ '+Math.ceil(Math.max(0,G.tempoRestante))+'s':''])}
 function novaPergunta(){
  if(B.fechado()||G.estado!=='jogando')return;
  baus.forEach(function(b){b.tampa.rotation.x=0;b.tesouro.visible=false;b.armadilha.visible=false});
  G.perguntaAberta=true;G.tempoRestante=G.cfg.tempo;G.rodadaId++;
  var id=G.rodadaId;hud();
  W.RBX3D.rodada(api,B,ROTULOS.map(function(r,i){return{rotulo:r,cor:CORES[i]}}),
   function(i,certo){if(id!==G.rodadaId||!G.perguntaAberta)return;
    G.perguntaAberta=false;abrirBau(i,certo,false)});}
 function abrirBau(i,certo,acabouTempo){
  var r=resultado(certo,S.fase),bau=baus[i];
  G.abrindo={indice:i,certo:certo,t:0,etapa:'abrindo',espera:0,moedasSoltas:false,tipo:(i+S.fase)%4};
  if(certo){G.achados++;G.combo++;
   var ganho=r.moedas+Math.min(20,(G.combo-1)*5);
   G.moedasFase+=ganho;S.moedas+=ganho;G.pontos+=r.pontos+ganho;
   B.msg('💎 TESOURO! +'+ganho+' moedas'+(G.combo>1?' · combo x'+G.combo+' 🔥':''),2200);
   beep(880,.35,'triangle',.06);setTimeout(function(){beep(1174,.3,'triangle',.05)},140);
   if(api.gain)api.gain(10,2);
  }else{G.vidas--;G.combo=0;
   B.msg(acabouTempo?'⏰ O tempo acabou! '+ARMADILHAS[G.abrindo.tipo]:ARMADILHAS[G.abrindo.tipo],2400);
   beep(196,.4,'sawtooth',.045)}
  salvar();hud()}
 function fimDeFase(venceu){
  G.estado='fim';G.perguntaAberta=false;
  B.painel.innerHTML='';B.painel.style.display='none';
  if(G.pontos>S.recorde)S.recorde=G.pontos;
  if(venceu){var bonus=G.cfg.bonus;S.moedas+=bonus;
   B.explodir(0,8,-10,[0xfacc15,0xff6b9d,0x22c55e,0x38bdf8],60);
   voarMoedas(0,5,-10,26);
   if(S.fase<10){S.fase++;B.msg('🏆 Fase vencida! +'+bonus+' moedas de bônus. Próxima: fase '+S.fase+'!',3400)}
   else B.msg('👑 VOCÊ É O REI/RAINHA DO TESOURO! +'+bonus+' moedas!',4000);
   beep(1046,.5,'triangle',.06);if(api.gain)api.gain(25,5);
  }else B.msg('🏴‍☠️ As armadilhas venceram desta vez… tente a fase '+S.fase+' de novo!',3400);
  salvar();hud();
  setTimeout(function(){if(B.fechado())return;mostrarMenu()},3600)}
 function iniciarFase(){
  salvar();G.cfg=configFase(S.fase);G.achados=0;G.vidas=G.cfg.vidas;G.combo=0;
  G.pontos=0;G.moedasFase=0;G.abrindo=null;G.estado='jogando';
  montarBaus();
  B.tuto.textContent='🗝️ Fase '+S.fase+': ache '+G.cfg.meta+' tesouros · '+G.cfg.tempo+'s por pergunta · arraste para olhar';
  B.msg('🏝️ Fase '+S.fase+' — ache '+G.cfg.meta+' tesouros!',2200);hud();
  setTimeout(function(){if(!B.fechado()&&G.estado==='jogando')novaPergunta()},900)}
 function mostrarMenu(){
  G.estado='menu';montarBaus();hud();
  W.RBX3D.menuFases(B,'105 · Caça ao Tesouro 3D 🗝️',
   'Responda embaixo e toque no baú da cor certa: acertar abre o tesouro e as moedas voam 💎. '+
   'Errar (ou deixar o tempo acabar) abre uma armadilha engraçada 🦀. Ache os tesouros da fase para avançar!',
   S,iniciarFase)}

 /* arrastar gira a câmera em volta da ilha */
 var ultimoX=null;
 B.ren.domElement.addEventListener('pointerdown',function(e){ultimoX=e.clientX;G.arrastando=true});
 B.ren.domElement.addEventListener('pointermove',function(e){
  if(!G.arrastando||ultimoX===null)return;
  G.camYaw=clamp(G.camYaw+(e.clientX-ultimoX)*.0035,-.65,.65);ultimoX=e.clientX});
 ['pointerup','pointercancel','pointerleave'].forEach(function(ev){
  B.ren.domElement.addEventListener(ev,function(){G.arrastando=false;ultimoX=null})});

 var hudTimer=0;
 function passo(dt){
  G.tempo+=dt;var t=G.tempo;
  /* mar e espuma respirando, barco e gaivotas */
  if(mar)mar.position.y=-1.1+Math.sin(t*1.1)*.12;
  if(espuma){var pulso=1+Math.sin(t*1.6)*.02;espuma.scale.set(pulso,pulso,1);
   espuma.material.opacity=.55+Math.sin(t*1.6)*.2}
  if(barco){barco.position.y=Math.sin(t*1.3)*.35;barco.rotation.z=Math.sin(t*.9)*.05}
  gaivotas.forEach(function(g){var u=g.userData,ang=t*.22+u.fase;
   g.position.set(Math.cos(ang)*u.raio,u.alt+Math.sin(t*1.7+u.fase)*1.2,-18+Math.sin(ang)*u.raio*.55);
   g.rotation.y=-ang;var bate=Math.sin(t*9+u.fase)*.55;
   u.asaE.rotation.z=bate;u.asaD.rotation.z=-bate});
  baus.forEach(function(b,i){if(b.bandeira)b.bandeira.rotation.y=Math.sin(t*3+i*2)*.28});
  /* moedas voadoras com gravidade */
  for(var i=moedasVoadoras.length-1;i>=0;i--){var mv=moedasVoadoras[i];
   mv.vida-=dt;mv.vy-=22*dt;mv.m.position.x+=mv.vx*dt;mv.m.position.y+=mv.vy*dt;
   mv.m.position.z+=mv.vz*dt;mv.m.rotation.x+=mv.giro*dt;mv.m.rotation.y+=mv.giro*.7*dt;
   if(mv.m.position.y<1.2&&mv.vy<0){mv.m.position.y=1.2;mv.vy*=-.45;mv.vx*=.7;mv.vz*=.7}
   if(mv.vida<=0){B.sc.remove(mv.m);mv.m.geometry.dispose();mv.m.material.dispose();
    moedasVoadoras.splice(i,1)}}
  /* timer da pergunta */
  if(G.estado==='jogando'&&G.perguntaAberta){
   G.tempoRestante-=dt;hudTimer+=dt;
   if(hudTimer>.25){hudTimer=0;hud()}
   if(G.tempoRestante<=0){G.perguntaAberta=false;G.rodadaId++;
    B.painel.innerHTML='';B.painel.style.display='none';
    abrirBau(Math.floor(Math.random()*3),false,true)}}
  /* animação de abrir o baú */
  if(G.abrindo){var a=G.abrindo,bau=baus[a.indice],p=POSICOES[a.indice];
   if(a.etapa==='abrindo'){a.t=Math.min(1,a.t+dt/.85);
    bau.tampa.rotation.x=-anguloTampa(a.t);
    if(a.t>.18){if(a.certo){bau.tesouro.visible=true;
       if(!a.moedasSoltas){a.moedasSoltas=true;voarMoedas(p[0],4.6,p[1],20);
        B.explodir(p[0],5,p[1],[0xfacc15,0xffd93b,0x22c55e],30)}}
     else{bau.armadilha.visible=true;
      bau.armadilha.position.y=2.4+alturaArmadilha(a.t);
      bau.armadilha.rotation.y=Math.sin(a.t*9)*.35*(1-a.t)}} 
    if(a.t>=1){a.etapa='espera';a.espera=1.5}}
   else if(a.etapa==='espera'){a.espera-=dt;
    if(!a.certo)bau.armadilha.position.y=2.4+alturaArmadilha(1)+Math.sin(t*6)*.12;
    if(a.espera<=0){G.abrindo=null;
     if(G.achados>=G.cfg.meta)fimDeFase(true);
     else if(G.vidas<=0)fimDeFase(false);
     else novaPergunta()}}}
  /* câmera: gira com o arrasto e aproxima do baú que abre */
  var alvoX=0,alvoY=14,alvoZ=28,olhaX=0,olhaY=2,olhaZ=-10;
  if(G.abrindo){var bp=POSICOES[G.abrindo.indice];
   alvoX=bp[0]*.55;alvoY=10.5;alvoZ=19;olhaX=bp[0];olhaY=3.4;olhaZ=bp[1]}
  var yaw=G.camYaw,raio=Math.hypot(alvoX,alvoZ+10),angBase=Math.atan2(alvoX,alvoZ+10);
  var cx=Math.sin(angBase+yaw)*raio,cz=-10+Math.cos(angBase+yaw)*raio;
  var k=Math.min(1,dt*2.6);
  B.cam.position.x+=(cx-B.cam.position.x)*k;
  B.cam.position.y+=(alvoY-B.cam.position.y)*k;
  B.cam.position.z+=(cz-B.cam.position.z)*k;
  B.cam.lookAt(olhaX,olhaY,olhaZ)}

 montarBaus();hud();mostrarMenu();
}};
})();
