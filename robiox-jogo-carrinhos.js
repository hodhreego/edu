/* RobIox — 106 · Corrida de Carrinhos do Quiz 3D: pista, arquibancada, 2 rivais e cones.
   Pergunta embaixo (RBX3D.rodada): acertar = TURBO 🚀, errar = freio 🛑.
   Arraste ◀ ▶ (ou setas/botões) para trocar de faixa e desviar dos cones.
   10 fases: rivais cada vez mais rápidos e mais cones. Original. */
(function(){
var W=(typeof window!=='undefined')?window:globalThis;
W.RBX_JOGOS=W.RBX_JOGOS||{};

/* ---------- física pura (testável sem DOM) ---------- */
var CHEGADA_Z=-450; /* linha de chegada (a pista corre para -z) */
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function passoCarro(estado,dt,acelera){
 /* estado {z,v,...} → NOVO estado (não mexe no original).
    acelera: true = turbo, false = freio, número = aceleração direta (m/s²).
    Arrasto do ar limita a velocidade máxima; v nunca fica negativa. */
 var e={},chave;for(chave in estado)e[chave]=estado[chave];
 dt=clamp(+dt||0,0,.1);
 var a=(typeof acelera==='number')?acelera:(acelera?11:-9);
 var v=(+e.v||0)+(a-.45*(+e.v||0))*dt;
 e.v=clamp(v,0,21);
 e.z=(+e.z||0)-e.v*dt;
 return e}
function cruzouChegada(z){return (+z)<=CHEGADA_Z}
function venceu(meuZ,rivalZ){
 /* rivalZ pode ser um número ou a lista de rivais; empate na linha conta como vitória */
 if(!cruzouChegada(meuZ))return false;
 var rivais=Array.isArray(rivalZ)?rivalZ:[rivalZ];
 for(var i=0;i<rivais.length;i++)if((+meuZ)>(+rivais[i]))return false;
 return true}
function configFase(fase){
 fase=clamp(Math.round(fase)||1,1,10);
 return{fase:fase,
  rivalBase:6.8+fase*.38,           /* velocidade dos rivais: ~7,2 → ~10,6 */
  cones:6+fase,                     /* cones na pista: 7 → 16 */
  bonus:30+fase*10}}
function velocidadeRival(fase,indice,t){
 /* rivais andam em ritmo próprio, com leve balanço (determinístico) */
 var cfg=configFase(fase);
 return cfg.rivalBase+indice*.45+Math.sin(t*.9+indice*2.4)*.5}
var FISICA={passoCarro:passoCarro,cruzouChegada:cruzouChegada,venceu:venceu,
 configFase:configFase,velocidadeRival:velocidadeRival,CHEGADA_Z:CHEGADA_Z};

var FAIXAS=[-5.2,0,5.2];
var CORES_BOTAO=['#2563eb','#16a34a','#e11d48'];

W.RBX_JOGOS.carrinhos={nome:'106 · Corrida de Carrinhos do Quiz 3D 🏎️',icone:'🏎️',
 desc:'Corrida 3D contra 2 rivais: responda embaixo — certo é TURBO, errado é freio! Arraste para trocar de faixa e desviar dos cones.',
 destaque:true,servidor:true,numero:106,fisica:FISICA,
start:function(api){
 if(!W.RBX3D||!W.RBX_QZKIT){if(api.onClose)api.onClose();return}
 var K=W.RBX_QZKIT,PG=K.prog(api,'carrinhos3d'),S=PG.get()||{fase:1,moedas:0,recorde:0};
 S.fase=clamp(Math.round(S.fase)||1,1,10);S.moedas=+S.moedas||0;S.recorde=+S.recorde||0;
 function salvar(){PG.set({fase:S.fase,moedas:S.moedas,recorde:S.recorde})}
 function beep(f,d,t,v){try{if(B&&B.K.beep)B.K.beep(f,d,t,v)}catch(e){}}

 var G={estado:'menu',cfg:configFase(S.fase),tempo:0,tempoCorrida:0,
  eu:{z:0,v:0,x:0,faixa:1},rivais:[{z:0,v:0,x:FAIXAS[0]},{z:0,v:0,x:FAIXAS[2]}],
  turbo:0,freio:0,perguntaAberta:false,proximaPergunta:0,acertos:0,erros:0,
  pontos:0,moedasCorrida:0,invencivel:0,contagem:0};
 var cones=[],grupoCones=null,bandeiras=[];

 var B=W.RBX3D.base(api,{ceu:0x87c5eb,neblina:0xa8d4f0,chaoLuz:0x3f7a3a,
  camPos:[0,10,17],camLook:[0,2,-24],
  tuto:'🏎️ Responda embaixo: certo = TURBO 🚀 · errado = freio 🛑 · arraste ◀ ▶ p/ trocar de faixa',
  step:function(dt){passo(dt)}});
 if(!B)return;
 var T=B.T;

 function meshEm(grupo,geo,cor,x,y,z,emissivo){
  var m=new T.Mesh(geo,B.mat(cor,emissivo||0));m.position.set(x||0,y||0,z||0);
  m.castShadow=true;m.receiveShadow=true;grupo.add(m);return m}
 function limparGrupo(g){if(!g)return;B.sc.remove(g);
  g.traverse(function(o){if(o.geometry)o.geometry.dispose();
   if(o.material)o.material.dispose()})}

 /* ---------- pista ---------- */
 var grama=B.box(240,1,620,0x37a24b,0,-.55,-215);grama.castShadow=false;
 var pista=B.box(19,.22,492,0x3b4252,0,.02,-220);pista.castShadow=false;
 for(var z=18;z>=CHEGADA_Z-14;z-=8){ /* faixas tracejadas */
  B.box(.45,.1,4,0xffffff,-2.6,.16,z).castShadow=false;
  B.box(.45,.1,4,0xffffff,2.6,.16,z).castShadow=false}
 for(var z2=20;z2>=CHEGADA_Z-16;z2-=6){ /* zebras vermelhas/brancas nas bordas */
  var corZebra=((z2/6)%2===0)?0xe11d48:0xffffff;
  B.box(1.4,.24,6,corZebra,-10.2,.06,z2).castShadow=false;
  B.box(1.4,.24,6,corZebra,10.2,.06,z2).castShadow=false}
 /* largada e chegada quadriculadas */
 function quadriculado(zc){for(var ix=0;ix<10;ix++)for(var iz=0;iz<2;iz++)
  B.box(1.9,.12,1.9,(ix+iz)%2?0x111827:0xffffff,-8.55+ix*1.9,.17,zc-iz*1.9).castShadow=false}
 quadriculado(2.5);quadriculado(CHEGADA_Z+2);
 /* arco de chegada com bandeiras */
 [-11,11].forEach(function(x){B.cyl(.55,.7,13,0x475569,x,6.5,CHEGADA_Z)});
 B.box(23.5,2.6,1,0x111827,0,13,CHEGADA_Z);
 for(var bx=0;bx<12;bx++)B.box(1.8,1.1,.2,bx%2?0xffffff:0xfacc15,-10.2+bx*1.85,13,CHEGADA_Z+.6);
 [-11,11].forEach(function(x,i){
  var bandeira=B.box(3.4,2,.14,i?0xe11d48:0x2563eb,x+(i?-1.8:1.8),11.2,CHEGADA_Z);
  bandeiras.push(bandeira)});
 /* arquibancadas com torcida na largada e na chegada */
 function arquibancada(x,zc,virada){
  var g=new T.Group();
  for(var degrau=0;degrau<4;degrau++)
   meshEm(g,new T.BoxGeometry(6,1.1,34),degrau%2?0xcbd5e1:0xe2e8f0,
    (virada?-1:1)*degrau*1.5,1+degrau*1.5,0);
  var cores=[0xe11d48,0x2563eb,0xfacc15,0x22c55e,0xff6b9d,0xffffff];
  for(var i=0;i<72;i++){var fila=i%4;
   meshEm(g,new T.BoxGeometry(.95,1.25,.95),cores[i%6],
    (virada?-1:1)*fila*1.5,2.2+fila*1.5,-15+(Math.floor(i/4)%18)*1.75)}
  meshEm(g,new T.BoxGeometry(8,.4,36),0xe11d48,(virada?-1:1)*2.2,8.6,0);
  [-16,16].forEach(function(dz){meshEm(g,new T.CylinderGeometry(.3,.3,8.6,8),0x64748b,
   (virada?-1:1)*4.6,4.3,dz)});
  g.position.set(x,0,zc);B.sc.add(g)}
 arquibancada(-19,2,false);arquibancada(19,2,true);
 arquibancada(-19,CHEGADA_Z,false);arquibancada(19,CHEGADA_Z,true);
 /* árvores, montanhas e placas ao longo da pista */
 for(var az=14;az>=CHEGADA_Z-10;az-=17){
  B.arvore(-16-Math.random()*7,az-Math.random()*6,.9+Math.random()*.7);
  B.arvore(16+Math.random()*7,az-8-Math.random()*6,.9+Math.random()*.7)}
 [[-55,CHEGADA_Z-42,34],[0,CHEGADA_Z-68,44],[58,CHEGADA_Z-44,36],[-85,-190,30],[88,-180,32],[-80,-330,30],[84,-320,32]].forEach(function(m){
  var mont=B.cone(m[2],m[2]*.95,0x6d9e78,m[0],m[2]*.42,m[1]);mont.castShadow=false;
  var neve=B.cone(m[2]*.34,m[2]*.32,0xffffff,m[0],m[2]*.8,m[1]);neve.castShadow=false});
 for(var pz=-40;pz>=CHEGADA_Z+30;pz-=40){ /* placas de distância */
  B.cyl(.18,.18,3.4,0x64748b,12.6,1.7,pz);
  B.box(3,1.7,.25,0x2563eb,12.6,3.9,pz)}

 /* ---------- carrinhos ---------- */
 function fazerCarro(cor,corCapacete){
  var g=new T.Group();
  var corpo=meshEm(g,new T.BoxGeometry(2.7,1,4.8),cor,0,.95,0);
  meshEm(g,new T.BoxGeometry(2.5,.55,1.5),cor,0,.72,-2.7).rotation.x=.18;      /* bico */
  meshEm(g,new T.BoxGeometry(1.9,.95,2.1),0x1e293b,0,1.75,.35);               /* cabine */
  meshEm(g,new T.SphereGeometry(.62,14,10),corCapacete,0,2.05,.55);           /* capacete */
  meshEm(g,new T.BoxGeometry(2.9,.28,.9),cor,0,1.85,2.55);                    /* aerofólio */
  [-1.15,1.15].forEach(function(x){meshEm(g,new T.BoxGeometry(.3,.9,.3),0x334155,x,1.35,2.5)});
  meshEm(g,new T.BoxGeometry(2.2,.5,.25),0xffffff,0,1.15,-3.25);              /* para-choque */
  [-.85,.85].forEach(function(x){
   meshEm(g,new T.SphereGeometry(.3,10,8),0xfff3bf,x,.95,-3.35,0x776600)});   /* faróis */
  var rodas=[];
  [[-1.45,-1.7],[1.45,-1.7],[-1.45,1.7],[1.45,1.7]].forEach(function(p){
   var geoRoda=new T.CylinderGeometry(.72,.72,.55,16);geoRoda.rotateZ(Math.PI/2);
   var roda=meshEm(g,geoRoda,0x111827,p[0],.72,p[1]);
   var geoCalota=new T.CylinderGeometry(.34,.34,.6,10);geoCalota.rotateZ(Math.PI/2);
   meshEm(roda,geoCalota,0xfacc15,0,0,0);rodas.push(roda)});
  var chama=meshEm(g,new T.ConeGeometry(.62,2.6,10),0xfb923c,0,.85,3.9,0x7c2d12);
  chama.rotation.x=-Math.PI/2;chama.visible=false;
  var chama2=meshEm(g,new T.ConeGeometry(.36,1.8,10),0xffd93b,0,.85,3.6,0x776600);
  chama2.rotation.x=-Math.PI/2;chama2.visible=false;
  B.sc.add(g);
  return{grupo:g,rodas:rodas,chamas:[chama,chama2],corpo:corpo}}
 var carroEu=fazerCarro(0xe11d48,0xfacc15);
 var carrosRivais=[fazerCarro(0x2563eb,0xffffff),fazerCarro(0x16a34a,0x111827)];

 /* cones (quantidade e posição mudam por fase, sempre desviáveis) */
 function montarCones(){
  limparGrupo(grupoCones);grupoCones=new T.Group();B.sc.add(grupoCones);cones=[];
  var semente=S.fase*7919;
  function aleatorio(){semente=(semente*1103515245+12345)%2147483648;return semente/2147483648}
  for(var i=0;i<G.cfg.cones;i++){
   var faixa=Math.floor(aleatorio()*3);
   var z=-34-i*((Math.abs(CHEGADA_Z)-52)/Math.max(1,G.cfg.cones-1))-(aleatorio()*6-3);
   var g=new T.Group();
   meshEm(g,new T.BoxGeometry(1.5,.22,1.5),0xea580c,0,.12,0);
   meshEm(g,new T.ConeGeometry(.78,1.9,14),0xf76707,0,1.15,0);
   meshEm(g,new T.CylinderGeometry(.52,.64,.45,14),0xffffff,0,1.15,0);
   g.position.set(FAIXAS[faixa],.1,z);grupoCones.add(g);
   cones.push({grupo:g,x:FAIXAS[faixa],z:z,batido:false,vx:0,vy:0,vz:0,giro:0})}}

 /* ---------- fluxo ---------- */
 function posicao(){
  var p=1;G.rivais.forEach(function(r){if(r.z<G.eu.z)p++});return p}
 function hud(){
  var progresso=clamp(Math.round(G.eu.z/CHEGADA_Z*100),0,100);
  B.hud(['🏎️ Corrida do Quiz · Fase '+S.fase+'/10',
   G.estado==='corrida'?('🏁 '+posicao()+'º lugar · '+progresso+'%'):'🏁 Prepare-se!',
   '💨 '+Math.round(G.eu.v*6)+' km/h'+(G.turbo>0?' 🚀 TURBO!':G.freio>0?' 🛑':'' ),
   '🪙 '+S.moedas])}
 function novaPergunta(){
  if(B.fechado()||G.estado!=='corrida'||G.perguntaAberta)return;
  G.perguntaAberta=true;
  W.RBX3D.rodada(api,B,[{rotulo:'🚀',cor:CORES_BOTAO[0]},{rotulo:'🚀',cor:CORES_BOTAO[1]},{rotulo:'🚀',cor:CORES_BOTAO[2]}],
   function(i,certo){
    G.perguntaAberta=false;
    if(G.estado!=='corrida')return;
    if(certo){G.acertos++;G.turbo=2.4;G.freio=0;
     var ganho=10+S.fase;G.moedasCorrida+=ganho;S.moedas+=ganho;G.pontos+=100+ganho;
     B.msg('🚀 TURBO! +'+ganho+' moedas',1500);beep(740,.3,'triangle',.055);
     B.explodir(G.eu.x,2,G.eu.z+3,[0xfb923c,0xfacc15,0xe11d48],16);
     if(api.gain)api.gain(10,2);
    }else{G.erros++;G.freio=1.7;G.turbo=0;
     B.msg('🛑 Ops! Freio acionado…',1600);beep(196,.35,'sawtooth',.045)}
    salvar();G.proximaPergunta=.8;hud()})}
 function fimDeCorrida(){
  G.estado='fim';G.perguntaAberta=false;
  B.painel.innerHTML='';B.painel.style.display='none';
  var ganhou=venceu(G.eu.z,G.rivais.map(function(r){return r.z}));
  if(G.pontos>S.recorde)S.recorde=G.pontos;
  if(ganhou){var bonus=G.cfg.bonus;S.moedas+=bonus;
   B.explodir(G.eu.x,6,CHEGADA_Z,[0xfacc15,0xff6b9d,0x22c55e,0x38bdf8],70);
   if(S.fase<10){S.fase++;B.msg('🏆 VOCÊ VENCEU! +'+bonus+' moedas. Próxima: fase '+S.fase+' (rivais mais rápidos!)',3800)}
   else B.msg('👑 CAMPEÃO/Ã DA PISTA DO QUIZ! +'+bonus+' moedas!',4200);
   beep(1046,.5,'triangle',.06);if(api.gain)api.gain(30,5);
  }else B.msg('🏁 O rival chegou primeiro… responda mais rápido e tente a fase '+S.fase+' de novo!',3800);
  salvar();hud();
  setTimeout(function(){if(B.fechado())return;mostrarMenu()},4000)}
 function iniciarCorrida(){
  salvar();G.cfg=configFase(S.fase);
  G.eu={z:0,v:6,x:0,faixa:1};
  G.rivais=[{z:0,v:0,x:FAIXAS[0]},{z:0,v:0,x:FAIXAS[2]}];
  G.turbo=0;G.freio=0;G.acertos=0;G.erros=0;G.pontos=0;G.moedasCorrida=0;
  G.tempoCorrida=0;G.perguntaAberta=false;G.proximaPergunta=0;G.invencivel=0;
  G.estado='contagem';G.contagem=2.2;montarCones();
  B.tuto.textContent='🏎️ Fase '+S.fase+': cruze a chegada antes dos rivais! Arraste ◀ ▶ p/ desviar dos cones 🚧';
  B.msg('🏁 Preparar…',1100);hud()}
 function mostrarMenu(){
  G.estado='menu';G.eu={z:0,v:0,x:0,faixa:1};
  G.rivais=[{z:0,v:0,x:FAIXAS[0]},{z:0,v:0,x:FAIXAS[2]}];
  montarCones();hud();
  W.RBX3D.menuFases(B,'106 · Corrida de Carrinhos do Quiz 3D 🏎️',
   'Você contra 2 rivais 🏁. Responda embaixo durante a corrida: acertar liga o TURBO 🚀, '+
   'errar aciona o freio 🛑. Arraste ◀ ▶ para trocar de faixa e desviar dos cones 🚧. '+
   'Cruze a linha de chegada em 1º para avançar de fase!',
   S,iniciarCorrida)}

 /* ---------- controles de toque/teclado ---------- */
 function trocarFaixa(dir){
  if(G.estado!=='corrida'&&G.estado!=='contagem')return;
  var nova=clamp(G.eu.faixa+dir,0,2);
  if(nova!==G.eu.faixa){G.eu.faixa=nova;beep(520,.08,'sine',.03)}}
 var ultimoX=null;
 B.ren.domElement.addEventListener('pointerdown',function(e){ultimoX=e.clientX});
 B.ren.domElement.addEventListener('pointermove',function(e){
  if(ultimoX===null)return;var dx=e.clientX-ultimoX;
  if(dx>42){trocarFaixa(1);ultimoX=e.clientX}
  else if(dx<-42){trocarFaixa(-1);ultimoX=e.clientX}});
 ['pointerup','pointercancel','pointerleave'].forEach(function(ev){
  B.ren.domElement.addEventListener(ev,function(){ultimoX=null})});
 function aoTeclar(e){
  if(B.fechado()){document.removeEventListener('keydown',aoTeclar);return}
  if(e.key==='ArrowLeft'||e.key==='a')trocarFaixa(-1);
  if(e.key==='ArrowRight'||e.key==='d')trocarFaixa(1)}
 document.addEventListener('keydown',aoTeclar);
 /* botões grandes ◀ ▶ nas laterais (toque claro) */
 [[-1,'◀','left:10px'],[1,'▶','right:10px']].forEach(function(cfgBtn){
  var btn=document.createElement('button');btn.textContent=cfgBtn[1];
  btn.setAttribute('aria-label',cfgBtn[0]<0?'Trocar para a faixa da esquerda':'Trocar para a faixa da direita');
  btn.style.cssText='position:absolute;'+cfgBtn[2]+';top:46%;width:62px;height:62px;border-radius:50%;'+
   'border:0;background:rgba(0,0,0,.5);color:#fff;font-size:1.7rem;font-weight:900;z-index:7;cursor:pointer;touch-action:none';
  btn.addEventListener('pointerdown',function(e){e.preventDefault();trocarFaixa(cfgBtn[0])});
  B.wrap.appendChild(btn)});

 /* ---------- passo da simulação ---------- */
 var hudTimer=0,fumacaTimer=0;
 function passo(dt){
  G.tempo+=dt;var t=G.tempo;
  bandeiras.forEach(function(b,i){b.rotation.y=Math.sin(t*4+i*2)*.35});

  if(G.estado==='contagem'){
   G.contagem-=dt;
   if(G.contagem<=1.1&&G.contagem+dt>1.1)B.msg('🏎️ Vai!',900);
   if(G.contagem<=0){G.estado='corrida';G.proximaPergunta=.4;beep(880,.3,'triangle',.06)}}
  else if(G.estado==='corrida'){
   G.tempoCorrida+=dt;
   if(G.turbo>0)G.turbo-=dt;
   if(G.freio>0)G.freio-=dt;
   if(G.invencivel>0)G.invencivel-=dt;
   /* meu carrinho: turbo / freio / cruzeiro */
   var aceleracao=G.turbo>0?true:(G.freio>0?false:3.2);
   var zAntes=G.eu.z;
   var novo=passoCarro(G.eu,dt,aceleracao);
   G.eu.z=novo.z;G.eu.v=novo.v;
   /* rivais em ritmo da fase, com leve perseguição para a corrida ficar emocionante */
   G.rivais.forEach(function(r,i){
    var vAlvo=velocidadeRival(S.fase,i,G.tempoCorrida);
    var distancia=r.z-G.eu.z; /* >0: rival atrás de mim */
    if(distancia>18)vAlvo+=1.4;else if(distancia<-22)vAlvo-=1;
    r.v+=(vAlvo-r.v)*Math.min(1,dt*1.4);
    r.z-=r.v*dt;
    r.x=FAIXAS[i===0?0:2]+Math.sin(G.tempoCorrida*.7+i*2.8)*.55});
   /* cones: bater reduz a velocidade e joga o cone longe */
   cones.forEach(function(cone){
    if(cone.batido){cone.vy-=24*dt;cone.grupo.position.x+=cone.vx*dt;
     cone.grupo.position.y=Math.max(.1,cone.grupo.position.y+cone.vy*dt);
     cone.grupo.position.z+=cone.vz*dt;cone.grupo.rotation.x+=cone.giro*dt;return}
    if(G.invencivel<=0&&zAntes>cone.z&&G.eu.z<=cone.z&&Math.abs(G.eu.x-cone.x)<1.75){
     cone.batido=true;cone.vx=(G.eu.x<cone.x?1:-1)*7;cone.vy=9;cone.vz=-G.eu.v*.5;cone.giro=9;
     G.eu.v*=.42;G.turbo=0;G.invencivel=1.2;
     B.msg('🚧 Bateu no cone! Desvie arrastando ◀ ▶',1700);beep(160,.3,'sawtooth',.05);
     B.explodir(cone.x,1.6,cone.z,[0xf76707,0xffffff],14)}});
   /* perguntas em sequência enquanto corre */
   if(!G.perguntaAberta){G.proximaPergunta-=dt;
    if(G.proximaPergunta<=0)novaPergunta()}
   /* fumaça do turbo */
   if(G.turbo>0){fumacaTimer-=dt;
    if(fumacaTimer<=0){fumacaTimer=.16;
     B.explodir(G.eu.x,1,G.eu.z+3.4,[0xfb923c,0xfacc15],4)}}
   hudTimer+=dt;if(hudTimer>.2){hudTimer=0;hud()}
   /* chegada: eu ou algum rival cruzou? */
   var rivalChegou=G.rivais.some(function(r){return cruzouChegada(r.z)});
   if(cruzouChegada(G.eu.z)||rivalChegou)fimDeCorrida();
  }
  else if(G.estado==='fim'){ /* carros desaceleram depois da linha */
   var freando=passoCarro(G.eu,dt,false);G.eu.z=freando.z;G.eu.v=freando.v;
   G.rivais.forEach(function(r){r.v=Math.max(0,r.v-9*dt);r.z-=r.v*dt})}

  /* posição visual dos carros + rodas girando + inclinação na troca de faixa */
  var alvoX=FAIXAS[G.eu.faixa];
  G.eu.x+=(alvoX-G.eu.x)*Math.min(1,dt*6.5);
  carroEu.grupo.position.set(G.eu.x,.12+Math.abs(Math.sin(t*22))*.03*(G.eu.v>1?1:0),G.eu.z);
  carroEu.grupo.rotation.z=clamp((G.eu.x-alvoX)*.05,-.16,.16);
  carroEu.grupo.rotation.y=clamp((alvoX-G.eu.x)*.045,-.2,.2);
  carroEu.chamas.forEach(function(c,i){
   c.visible=G.turbo>0&&G.estado==='corrida';
   if(c.visible)c.scale.set(1,1,.8+Math.sin(t*34+i)*.35)});
  carroEu.rodas.forEach(function(r){r.rotation.x-=G.eu.v*dt/.72});
  carrosRivais.forEach(function(carro,i){
   var r=G.rivais[i];
   carro.grupo.position.set(r.x,.12,r.z);
   carro.grupo.rotation.y=Math.sin(t*.7+i*2.8)*.04;
   carro.rodas.forEach(function(roda){roda.rotation.x-=r.v*dt/.72})});

  /* câmera atrás do meu carrinho, olhando a pista */
  var k=Math.min(1,dt*4.5);
  B.cam.position.x+=(G.eu.x*.55-B.cam.position.x)*k;
  B.cam.position.y+=(10.5-B.cam.position.y)*k;
  B.cam.position.z+=(G.eu.z+17-B.cam.position.z)*k;
  B.cam.lookAt(G.eu.x*.8,2.2,G.eu.z-26);
  /* sol e sombras acompanham a corrida */
  B.sol.position.set(G.eu.x+28,60,G.eu.z+24);
  B.sol.target.position.set(G.eu.x,0,G.eu.z-14);
  B.sol.target.updateMatrixWorld()}

 montarCones();hud();mostrarMenu();
}};
})();
