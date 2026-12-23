/* RobIox — 101 · Estoure o Balão 3D 🎈 (substitui o 2D, mesma chave "baloes").
   3 balões 3D flutuando sobre um prado; a pergunta fica embaixo (RBX3D.rodada) e o
   botão escolhido dispara um dardo com física de projétil (gravidade) até o balão.
   Certo: estoura com partículas e conta acerto. Errado: o balão escapa e perde vida.
   10 fases: balões balançam mais rápido/longe, vento maior, voo do dardo mais curto.
   Progresso salvo via RBX_QZKIT.prog(api,'baloes3d') {fase,moedas,recorde}. Original. */
(function(){
window.RBX_JOGOS=window.RBX_JOGOS||{};

/* ===== Física/objetivo puros (sem DOM) — usados pelo jogo e testáveis ===== */
var GRAVIDADE=22; /* unidades/s², puxando o dardo para baixo */
function configFase(fase){
 fase=Math.max(1,Math.min(10,Math.round(fase)||1));
 return{fase:fase,
  acertosNecessarios:2+Math.ceil(fase/2),          /* 3..7 estouros p/ passar */
  vidas:3,
  amplitude:0.6+fase*0.35,                          /* balanço lateral do balão */
  velocidadeBalao:0.7+fase*0.16,                    /* rad/s do balanço */
  sobeDesce:0.35+fase*0.07,                         /* amplitude vertical */
  vento:(fase-1)*0.55,                              /* desvio lateral (mira compensa) */
  tempoVoo:Math.max(0.55,1.15-fase*0.06),           /* dardo mais rápido nas fases altas */
  raioBalao:Math.max(1.55,2.15-fase*0.06)};         /* balão um pouco menor */
}
function posicaoBalao(t,base,cfg){ /* flutuação senoidal determinística */
 cfg=cfg||configFase(1);base=base||{x:0,y:13,z:-18,fase:0};
 var f=base.fase||0;
 return{x:base.x+Math.sin(t*cfg.velocidadeBalao+f)*cfg.amplitude,
        y:base.y+Math.sin(t*cfg.velocidadeBalao*1.37+f*2.1)*cfg.sobeDesce,
        z:base.z+Math.cos(t*cfg.velocidadeBalao*0.8+f)*0.5};
}
function velocidadeInicial(origem,alvo,tempoVoo,vento){ /* resolve o projétil p/ acertar o alvo */
 var t=Math.max(0.1,tempoVoo||1);
 return{vx:(alvo.x-origem.x)/t-0.5*(vento||0)*t, /* vento acelera +x (½·vento·t²); mira compensa exato */
        vy:(alvo.y-origem.y+0.5*GRAVIDADE*t*t)/t,
        vz:(alvo.z-origem.z)/t};
}
function posicaoDardo(t,origem,vel,vento){ /* posição do projétil no instante t */
 origem=origem||{x:0,y:2.2,z:13};vel=vel||{vx:0,vy:12,vz:-26};t=Math.max(0,t||0);
 return{x:origem.x+vel.vx*t+0.5*(vento||0)*t*t,
        y:origem.y+vel.vy*t-0.5*GRAVIDADE*t*t,
        z:origem.z+vel.vz*t};
}
function velocidadeDardo(t,vel,vento){vel=vel||{vx:0,vy:12,vz:-26};
 return{vx:vel.vx+(vento||0)*Math.max(0,t||0),vy:vel.vy-GRAVIDADE*Math.max(0,t||0),vz:vel.vz}}
function distancia(a,b){var dx=a.x-b.x,dy=a.y-b.y,dz=a.z-b.z;return Math.sqrt(dx*dx+dy*dy+dz*dz)}
function acertouBalao(posDardo,posBalao,raio){return distancia(posDardo,posBalao)<=(raio||2)}
function resultado(certo,cfg){cfg=cfg||configFase(1);
 return certo?{tipo:'estourou',acertosDelta:1,vidasDelta:0,moedas:8+cfg.fase*2,escapa:false}
             :{tipo:'escapou',acertosDelta:0,vidasDelta:-1,moedas:0,escapa:true}}
var FISICA={GRAVIDADE:GRAVIDADE,configFase:configFase,objetivo:configFase,
 posicaoBalao:posicaoBalao,velocidadeInicial:velocidadeInicial,posicaoDardo:posicaoDardo,
 velocidadeDardo:velocidadeDardo,distancia:distancia,acertouBalao:acertouBalao,resultado:resultado};

var CORES=[{nome:'vermelho',hex:0xe11d48,css:'#e11d48',claro:0xff8fab},
           {nome:'azul',hex:0x2563eb,css:'#2563eb',claro:0x93c5fd},
           {nome:'verde',hex:0x16a34a,css:'#16a34a',claro:0x86efac}];
var BASES_X=[-11,0,11];

window.RBX_JOGOS.baloes={nome:'101 · Estoure o Balão 3D 🎈',icone:'🎈',numero:101,
desc:'Estoure o balão com a resposta certa! Responda embaixo e veja o dardo voar em 3D.',
fisica:FISICA,
start:function(api){
 var K=window.RBX_QZKIT;if(!K||!window.THREE||!window.RBX3D){if(api.onClose)api.onClose();return}
 var PG=K.prog(api,'baloes3d'),S=PG.get()||{fase:1,moedas:0,recorde:0};
 S.fase=Math.max(1,Math.min(10,S.fase||1));S.moedas=S.moedas||0;S.recorde=S.recorde||0;
 function save(){S.recorde=Math.max(S.recorde,S.fase);try{PG.set(S)}catch(e){}}
 function beep(f,d){try{if(B&&B.K.beep)B.K.beep(f,d||0.25,'triangle',0.05)}catch(e){}}

 var G={tempo:0,fase:S.fase,acertos:0,vidas:3,cfg:configFase(S.fase),
        dardo:null,balaoEscapando:-1,escapaT:0,esperando:false};
 var baloes=[],dardoMesh,bandeiras=[],nuvensExtras=[];
 var ORIGEM={x:0,y:2.4,z:13};

 var B=window.RBX3D.base(api,{camPos:[0,8.5,27],camLook:[0,9,-18],ceu:0x7ec8f7,
  tuto:'🎈 Toque/clique no botão da cor do balão com a resposta certa — o dardo voa até ele!',
  step:function(dt){
   G.tempo+=dt;
   /* balões flutuando (posição vem da função pura) */
   baloes.forEach(function(b,i){
    if(!b.grupo.visible)return;
    if(G.balaoEscapando===i){G.escapaT+=dt;
     b.grupo.position.y+=dt*(7+G.escapaT*9);b.grupo.position.x+=dt*3.5;
     b.grupo.rotation.z=Math.sin(G.tempo*7)*0.25;return}
    var p=posicaoBalao(G.tempo,b.base,G.cfg);
    b.grupo.position.set(p.x,p.y,p.z);
    b.grupo.rotation.z=Math.sin(G.tempo*G.cfg.velocidadeBalao+b.base.fase)*0.09;
    b.corda.rotation.z=Math.sin(G.tempo*1.8+b.base.fase)*0.16;
   });
   bandeiras.forEach(function(f,i){f.rotation.y=Math.sin(G.tempo*(3+G.cfg.fase*0.5)+i)*0.45});
   nuvensExtras.forEach(function(n){n.position.x+=dt*(0.7+G.cfg.vento*0.35);
    if(n.position.x>95)n.position.x=-95});
   /* voo do dardo: posição 100% da função pura posicaoDardo */
   if(G.dardo&&dardoMesh){
    G.dardo.t+=dt;
    var pos=posicaoDardo(G.dardo.t,ORIGEM,G.dardo.vel,G.cfg.vento);
    var vel=velocidadeDardo(G.dardo.t,G.dardo.vel,G.cfg.vento);
    dardoMesh.position.set(pos.x,pos.y,pos.z);
    dardoMesh.lookAt(pos.x+vel.vx,pos.y+vel.vy,pos.z+vel.vz);
    if(G.dardo.t>=G.dardo.tempoVoo&&!G.dardo.resolvido){G.dardo.resolvido=true;resolverDardo(pos)}
   }
   B.cam.position.x=Math.sin(G.tempo*0.25)*1.4;
   B.cam.lookAt(0,9.5,-18);
  }});
 if(!B)return;var T=B.T;
 B.painel.style.display='none';

 /* ---------- cenário: prado de festa ---------- */
 var grama=B.box(150,1,130,0x37b24d,0,-0.5,-25);
 for(var i=0;i<10;i++)B.box(150,0.07,6,i%2?0x40c057:0x2f9e44,0,0.04,22-i*11);
 /* colinas */
 [[-42,-62,26],[38,-70,32],[0,-92,40]].forEach(function(h){
  var c=B.sph(h[2],0x2b8a3e,h[0],-h[2]*0.62,h[1]);c.scale.y=0.55});
 /* arco-íris ao fundo */
 [0xe11d48,0xf59e0b,0xfacc15,0x22c55e,0x38bdf8].forEach(function(cor,i){
  var arco=new T.Mesh(new T.TorusGeometry(34-i*2.2,1.05,8,40,Math.PI),
   new T.MeshBasicMaterial({color:cor,transparent:true,opacity:0.55}));
  arco.position.set(0,1,-78);B.sc.add(arco)});
 /* sol sorrindo */
 var solMesh=B.sph(4.2,0xffd93b,-34,34,-70);
 solMesh.material=new T.MeshBasicMaterial({color:0xffd93b});
 for(var r=0;r<8;r++){var raio=B.box(0.7,3.4,0.7,0xffc107,
   -34+Math.cos(r*Math.PI/4)*6.4,34+Math.sin(r*Math.PI/4)*6.4,-70);
  raio.material=new T.MeshBasicMaterial({color:0xffc107});raio.rotation.z=r*Math.PI/4+Math.PI/2}
 /* árvores, flores, cerca */
 [[-24,-16,1.2],[25,-20,1.4],[-31,-34,1.6],[32,-38,1.3],[-18,-44,1.1],[19,-48,1.5]]
  .forEach(function(a){B.arvore(a[0],a[1],a[2])});
 var coresFlor=[0xff6b9d,0xfacc15,0xffffff,0xc084fc,0xfb923c];
 for(var f=0;f<90;f++){var fx=(Math.random()-0.5)*86,fz=16-Math.random()*62;
  B.cyl(0.05,0.05,0.7,0x2f9e44,fx,0.35,fz,6);
  B.sph(0.3,coresFlor[f%5],fx,0.85,fz)}
 for(var cerca=-9;cerca<=9;cerca++){if(Math.abs(cerca)<2)continue;
  B.box(0.35,2.2,0.35,0xf8f9fa,cerca*3.4,1.1,7)}
 B.box(64,0.3,0.2,0xf8f9fa,0,1.7,7);B.box(64,0.3,0.2,0xf8f9fa,0,0.8,7);
 /* nuvens que derivam com o vento da fase */
 for(var n=0;n<7;n++)nuvensExtras.push(B.nuvem((Math.random()-0.5)*160,30+Math.random()*14,
   -35-Math.random()*70,0.9+Math.random()*0.9));
 /* bandeirinhas de festa entre postes (mostram o vento) */
 [-17,17].forEach(function(px){B.cyl(0.22,0.28,13,0x7c4a21,px,6.5,-6,10)});
 for(var bnd=0;bnd<13;bnd++){var bx=-16+bnd*2.67,by=12.4-Math.sin(bnd/12*Math.PI)*1.7;
  var tri=B.cone(0.85,1.9,coresFlor[bnd%5],bx,by,-6);tri.rotation.x=Math.PI;
  tri.scale.z=0.18;bandeiras.push(tri)}

 /* ---------- plataforma de lançamento + dardo ---------- */
 B.cyl(3.4,4.1,1.1,0x8a5a2b,0,0.55,14,20);
 B.cyl(2.6,3.2,0.5,0xa66a32,0,1.3,14,20);
 B.box(0.5,2.4,0.5,0x7c4a21,-1.5,2.4,14);B.box(0.5,2.4,0.5,0x7c4a21,1.5,2.4,14);
 B.box(3.6,0.45,0.6,0x7c4a21,0,3.6,14);
 var alvoDecor=B.cyl(1.5,1.5,0.25,0xe11d48,0,3.4,15.2,24);alvoDecor.rotation.x=Math.PI/2;
 var alvoDecor2=B.cyl(0.95,0.95,0.3,0xffffff,0,3.4,15.2,24);alvoDecor2.rotation.x=Math.PI/2;
 var alvoDecor3=B.cyl(0.45,0.45,0.35,0xe11d48,0,3.4,15.2,24);alvoDecor3.rotation.x=Math.PI/2;

 function criarDardo(){
  var g=new T.Group();
  var ponta=new T.Mesh(new T.ConeGeometry(0.3,1.1,12),B.mat(0xd7dde6));
  ponta.rotation.x=Math.PI/2;ponta.position.z=1.15;ponta.castShadow=true;g.add(ponta);
  var haste=new T.Mesh(new T.CylinderGeometry(0.14,0.14,2.1,10),B.mat(0xb07a45));
  haste.rotation.x=Math.PI/2;haste.castShadow=true;g.add(haste);
  [0,Math.PI/2,Math.PI,Math.PI*1.5].forEach(function(a){
   var pena=new T.Mesh(new T.BoxGeometry(0.06,0.95,0.85),B.mat(0xe11d48));
   pena.position.set(Math.cos(a)*0.42,Math.sin(a)*0.42,-1.05);pena.rotation.z=a;g.add(pena)});
  g.position.set(ORIGEM.x,ORIGEM.y,ORIGEM.z);B.sc.add(g);return g;
 }
 dardoMesh=criarDardo();

 /* ---------- os 3 balões detalhados ---------- */
 function criarBalao(i){
  var cor=CORES[i],g=new T.Group();
  var corpo=new T.Mesh(new T.SphereGeometry(2.1,26,20),
   new T.MeshLambertMaterial({color:cor.hex,emissive:cor.hex,emissiveIntensity:0.16}));
  corpo.scale.y=1.16;corpo.castShadow=true;g.add(corpo);
  /* faixa clara + brilho */
  var faixa=new T.Mesh(new T.TorusGeometry(2.02,0.3,10,32),B.mat(cor.claro));
  faixa.rotation.x=Math.PI/2;faixa.scale.y=1;faixa.position.y=0.25;g.add(faixa);
  var brilho=new T.Mesh(new T.SphereGeometry(0.55,12,10),
   new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.75}));
  brilho.position.set(-0.85,1.15,1.75);brilho.scale.set(0.7,1.25,0.35);g.add(brilho);
  /* carinha fofa */
  [-0.62,0.62].forEach(function(ex){
   var olho=new T.Mesh(new T.SphereGeometry(0.21,10,8),B.mat(0x1f2937));
   olho.position.set(ex,0.35,1.98);g.add(olho)});
  var boca=new T.Mesh(new T.TorusGeometry(0.42,0.09,8,16,Math.PI),B.mat(0x1f2937));
  boca.position.set(0,-0.18,2.0);boca.rotation.z=Math.PI;g.add(boca);
  [-1.15,1.15].forEach(function(cx){
   var bochecha=new T.Mesh(new T.SphereGeometry(0.3,10,8),
    new T.MeshBasicMaterial({color:0xffb3c6,transparent:true,opacity:0.8}));
   bochecha.position.set(cx,-0.25,1.8);bochecha.scale.z=0.3;g.add(bochecha)});
  /* nó + corda ondulada + caixinha de presente pendurada */
  var no=new T.Mesh(new T.ConeGeometry(0.42,0.7,10),B.mat(cor.hex));
  no.rotation.x=Math.PI;no.position.y=-2.62;g.add(no);
  var corda=new T.Group();corda.position.y=-2.9;
  for(var sgm=0;sgm<7;sgm++){var seg=new T.Mesh(new T.CylinderGeometry(0.045,0.045,0.72,6),
    B.mat(0x6b4f2a));
   seg.position.set(Math.sin(sgm*1.1)*0.28,-sgm*0.66,0);
   seg.rotation.z=Math.cos(sgm*1.1)*0.42;corda.add(seg)}
  var presente=new T.Mesh(new T.BoxGeometry(1.15,1.0,1.15),B.mat(cor.claro));
  presente.position.y=-5.15;presente.castShadow=true;corda.add(presente);
  var fita1=new T.Mesh(new T.BoxGeometry(1.22,1.06,0.28),B.mat(0xffffff));
  fita1.position.y=-5.15;corda.add(fita1);
  var fita2=new T.Mesh(new T.BoxGeometry(0.28,1.06,1.22),B.mat(0xffffff));
  fita2.position.y=-5.15;corda.add(fita2);
  g.add(corda);B.sc.add(g);
  return{grupo:g,corda:corda,cor:cor,
         base:{x:BASES_X[i],y:13.5,z:-18,fase:i*2.1}};
 }
 baloes=[criarBalao(0),criarBalao(1),criarBalao(2)];

 /* ---------- fluxo do jogo ---------- */
 function hud(){var coracoes='';for(var v=0;v<G.vidas;v++)coracoes+='❤️';
  B.hud(['🎈 Estoure o Balão 3D','Fase '+G.fase+'/10',
         '💥 '+G.acertos+'/'+G.cfg.acertosNecessarios,coracoes||'💔','🪙 '+S.moedas])}
 function prepararBaloes(){
  G.balaoEscapando=-1;G.escapaT=0;
  baloes.forEach(function(b,i){
   b.base.y=12.6+Math.random()*2.4+(G.fase>5?Math.random()*1.6:0);
   b.base.z=-17-Math.random()*4;b.base.fase=Math.random()*Math.PI*2;
   var esc=G.cfg.raioBalao/2.1;b.grupo.scale.set(esc,esc,esc);
   b.grupo.visible=true;b.grupo.rotation.set(0,0,0);
   var p=posicaoBalao(G.tempo,b.base,G.cfg);b.grupo.position.set(p.x,p.y,p.z)});
  if(dardoMesh){dardoMesh.visible=true;dardoMesh.position.set(ORIGEM.x,ORIGEM.y,ORIGEM.z);
   dardoMesh.lookAt(ORIGEM.x,ORIGEM.y+3,ORIGEM.z-10)}
  G.dardo=null;
 }
 function novaRodada(){
  if(B.fechado())return;
  prepararBaloes();hud();G.esperando=false;
  window.RBX3D.rodada(api,B,CORES.map(function(c){
   return{rotulo:'🎈 '+c.nome,cor:c.css}}),function(i,certo){
   if(G.esperando)return;G.esperando=true;
   var cfg=G.cfg,b=baloes[i];
   /* mira onde o balão ESTARÁ quando o dardo chegar (física pura) */
   var alvoFuturo=posicaoBalao(G.tempo+cfg.tempoVoo,b.base,cfg);
   var alvo=certo?alvoFuturo
     :{x:alvoFuturo.x+(i===1?6.5:(i===0?-6.5:6.5)),y:alvoFuturo.y+3.4,z:alvoFuturo.z};
   G.dardo={t:0,tempoVoo:cfg.tempoVoo,certo:certo,indice:i,resolvido:false,
            vel:velocidadeInicial(ORIGEM,alvo,cfg.tempoVoo,cfg.vento)};
   beep(420,0.14);
  });
 }
 function resolverDardo(posFinal){
  var d=G.dardo,b=baloes[d.indice];
  var posBalaoAgora=posicaoBalao(G.tempo,b.base,G.cfg);
  var acertou=acertouBalao(posFinal,posBalaoAgora,G.cfg.raioBalao+0.55);
  var res=resultado(d.certo&&acertou,G.cfg);
  if(d.certo&&acertou){
   b.grupo.visible=false;if(dardoMesh)dardoMesh.visible=false;
   B.explodir(posBalaoAgora.x,posBalaoAgora.y,posBalaoAgora.z,
    [b.cor.hex,b.cor.claro,0xfacc15,0xffffff],44);
   B.explodir(posBalaoAgora.x,posBalaoAgora.y-1.5,posBalaoAgora.z,
    [0xff6b9d,0x38bdf8,0x22c55e],26);
   beep(880,0.35);setTimeout(function(){beep(1174,0.3)},130);
   G.acertos+=res.acertosDelta;S.moedas+=res.moedas;
   if(api.gain)api.gain(10,2);
   B.msg('💥🎈 ESTOUROU o balão '+b.cor.nome+'! +'+res.moedas+' 🪙',1900);save();hud();
   setTimeout(function(){if(B.fechado())return;
    if(G.acertos>=G.cfg.acertosNecessarios)passouFase();else novaRodada()},1650);
  }else{
   G.vidas+=res.vidasDelta;G.balaoEscapando=d.indice;G.escapaT=0;
   if(dardoMesh)dardoMesh.visible=false;
   beep(210,0.35);
   B.msg('😅 Errou! O balão '+b.cor.nome+' escapou voando… ❤️×'+Math.max(0,G.vidas),2000);
   hud();
   setTimeout(function(){if(B.fechado())return;
    if(G.vidas<=0){B.msg('💔 Sem vidas! Recomeçando a fase '+G.fase+'…',2200);
     setTimeout(function(){if(!B.fechado())iniciarFase()},1500)}
    else novaRodada()},1900);
  }
 }
 function passouFase(){
  if(G.fase>=10){S.fase=10;save();
   B.msg('🏆🎈 VOCÊ ESTOUROU TODOS! Fim das 10 fases · 🪙 '+S.moedas,3400);
   beep(1046,0.5);
   setTimeout(function(){if(!B.fechado())mostrarMenu()},2600);return}
  S.fase=G.fase+1;save();
  B.msg('⭐ Fase '+G.fase+' completa! Próxima: fase '+S.fase+' (balões mais agitados!)',2600);
  beep(784,0.4);
  setTimeout(function(){if(!B.fechado())mostrarMenu()},2200);
 }
 function iniciarFase(){
  G.fase=S.fase;G.cfg=configFase(G.fase);G.acertos=0;G.vidas=G.cfg.vidas;
  B.msg('🎈 Fase '+G.fase+': estoure '+G.cfg.acertosNecessarios+' balões!'
   +(G.cfg.vento>0.6?' 💨 Vento forte — a mira compensa sozinha!':''),2300);
  novaRodada();
 }
 function mostrarMenu(){
  B.painel.style.display='none';prepararBaloes();G.fase=S.fase;G.cfg=configFase(S.fase);
  G.acertos=0;G.vidas=G.cfg.vidas;hud();
  window.RBX3D.menuFases(B,'🎈 Estoure o Balão 3D',
   'Responda à pergunta embaixo tocando no botão da cor certa: um dardo voa com gravidade e estoura o balão! Errou, ele escapa e você perde ❤️. Estoure '+configFase(S.fase).acertosNecessarios+' balões para passar de fase.',
   S,iniciarFase);
 }
 mostrarMenu();
}};
})();
