/* RobIox — Pênalti 3D (75) e Cesta Certa 3D (76): versões 3D com física, pergunta embaixo. Original. */
(function(){
window.RBX_JOGOS=window.RBX_JOGOS||{};
function pergunta(api){try{var t=api.topics(),tema=t[Math.floor(Math.random()*t.length)];var q=api.B.make(api.ANO,tema,api.tier());
 if(q&&q.opts&&q.opts.length>=2)return q}catch(e){}
 var a=2+Math.floor(Math.random()*9),b=2+Math.floor(Math.random()*9),r=a*b;
 return{txt:a+' × '+b+' = ?',opts:[String(r),String(r+a),String(r-b)],ans:0}}
function base(api,opts){
 var K=window.RBX_QZKIT,T=window.THREE;if(!K||!T){if(api.onClose)api.onClose();return null}
 var wrap=K.wrap(),ren=new T.WebGLRenderer({antialias:true});
 ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
 wrap.appendChild(ren.domElement);
 var sc=new T.Scene();sc.background=new T.Color(0x87c5eb);sc.fog=new T.Fog(0xa8d4f0,60,240);
 var cam=new T.PerspectiveCamera(58,1,.1,500);cam.position.set(0,8,26);cam.lookAt(0,3,-20);
 sc.add(new T.HemisphereLight(0xcfe8ff,0x3f7a3a,.95));
 var sol=new T.DirectionalLight(0xffffff,.95);sol.position.set(25,55,25);sol.castShadow=true;
 sol.shadow.mapSize.set(1024,1024);sol.shadow.camera.left=-45;sol.shadow.camera.right=45;sol.shadow.camera.top=45;sol.shadow.camera.bottom=-45;sc.add(sol);
 function mat(c){return new T.MeshLambertMaterial({color:c})}
 function box(w,h,d,c,x,y,z){var m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;sc.add(m);return m}
 for(var n=0;n<16;n++){var nu=new T.Group();for(var b=0;b<4;b++){var e=new T.Mesh(new T.SphereGeometry(3+Math.random()*3,10,8),mat(0xffffff));e.position.set(b*4-6,Math.random()*1.5,0);e.scale.y=.55;nu.add(e)}nu.position.set((Math.random()-.5)*170,30+Math.random()*16,-60-Math.random()*90);sc.add(nu)}
 var msg=K.msg(wrap),hud=K.hud(wrap),fechado=false,raf=0,last=0,parts=[];
 function explodir(x,y,z){for(var i=0;i<26;i++){var p=new T.Mesh(new T.SphereGeometry(.2,6,5),new T.MeshBasicMaterial({color:[0xfacc15,0xff6b9d,0x22c55e,0x38bdf8][i%4]}));p.position.set(x,y,z);sc.add(p);
  parts.push({m:p,vx:(Math.random()-.5)*10,vy:6+Math.random()*8,vz:(Math.random()-.5)*10,vida:1.2})}}
 var painel=document.createElement('div');
 painel.style.cssText='position:absolute;left:50%;transform:translateX(-50%);bottom:14px;width:min(640px,94%);background:#000c;color:#fff;border-radius:18px;padding:12px;text-align:center;z-index:6';
 wrap.appendChild(painel);
 function resize(){var W=wrap.clientWidth||innerWidth,H=wrap.clientHeight||innerHeight;ren.setSize(W,H);cam.aspect=W/H;cam.updateProjectionMatrix()}
 resize();addEventListener('resize',resize);
 function fechar(){fechado=true;cancelAnimationFrame(raf);removeEventListener('resize',resize);
  try{ren.dispose();if(ren.forceContextLoss)ren.forceContextLoss()}catch(e){}if(api.onClose)api.onClose()}
 K.btnFechar(wrap,fechar);
 function frame(ts){if(fechado)return;raf=requestAnimationFrame(frame);
  var dt=last?Math.min(.05,(ts-last)/1000):.016;last=ts;
  for(var i=parts.length-1;i>=0;i--){var p=parts[i];p.vida-=dt;p.vy-=16*dt;p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;
   if(p.vida<=0){sc.remove(p.m);parts.splice(i,1)}}
  opts.step(dt);ren.render(sc,cam)}
 raf=requestAnimationFrame(frame);
 return{K:K,T:T,sc:sc,cam:cam,mat:mat,box:box,msg:msg,hud:hud,painel:painel,explodir:explodir,fechado:function(){return fechado}};
}
function rodada(api,B,alvos,acao){ /* pergunta embaixo, botões = alvos */
 var q=pergunta(api),ordem=q.opts.map(function(o,i){return[o,i]}).slice(0,alvos.length);
 ordem.sort(function(){return Math.random()-.5});
 B.painel.innerHTML='<div style="font-weight:900;font-size:1.25rem;margin-bottom:8px">'+q.txt+'</div><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">'
  +ordem.map(function(o,i){return '<button data-i="'+i+'" style="font-size:1.15rem;font-weight:900;padding:12px 20px;border-radius:14px;border:0;background:'+alvos[i].cor+';color:#fff;cursor:pointer">'+alvos[i].rotulo+' '+o[0]+'</button>'}).join('')+'</div>';
 B.painel.querySelectorAll('button').forEach(function(btn){btn.onclick=function(){
  var i=+btn.dataset.i,certo=ordem[i][1]===q.ans;B.painel.innerHTML='';
  acao(i,certo,q);}});
 return q;
}
/* ---------- 75 · Pênalti 3D ---------- */
window.RBX_JOGOS.penalti3d={nome:'75 · Pênalti 3D ⚽',icone:'⚽',destaque:true,servidor:true,numero:75,
desc:'Pênalti em 3D: responda embaixo e chute no canto certo, com goleiro!',
start:function(api){var G={x:0,y:.6,z:6,vx:0,vy:0,vz:0,voando:false,gols:0,rodada:0},bola,golX=0;
 var B=base(api,{step:function(dt){if(!bola)return;
  if(G.voando){G.vy-=24*dt;G.x+=G.vx*dt;G.y+=G.vy*dt;G.z+=G.vz*dt;bola.rotation.x-=dt*9;
   if(G.y<.6){G.y=.6;G.vy*=-.45;G.vz*=.8}
   if(G.z<-24&&!G.resolvido){G.resolvido=true;
    if(G.certo){G.gols++;B.explodir(G.x,4,-26);B.msg('⚽ GOOOL! '+G.gols+' gols',2000);B.K.beep(880,.35,'triangle',.06);if(api.gain)api.gain(10,2)}
    else{B.msg('🧤 O goleiro defendeu!',2000);B.K.beep(220,.3,'sawtooth',.04)}
    setTimeout(function(){if(B.fechado())return;if(G.rodada>=10){B.msg('🏆 Fim das 10 fases! '+G.gols+' gols',3000);G.gols=0;G.rodada=0}nova()},1700)}}
  bola.position.set(G.x,G.y,G.z);
  B.cam.position.lerp(new B.T.Vector3(G.x*.4,7.5,26),Math.min(1,dt*3));B.cam.lookAt(0,3.5,-24)}});
 if(!B)return;var T=B.T;
 var grama=new T.Mesh(new T.BoxGeometry(70,1,90),B.mat(0x2f9e44));grama.position.set(0,-.5,-18);grama.receiveShadow=true;B.sc.add(grama);
 for(var i=0;i<9;i++)B.box(70,.06,4,i%2?0x37b24d:0x2b8a3e,0,.05,14-i*8);
 B.box(34,.08,.5,0xffffff,0,.08,-8); /* linha da área */
 /* gol + rede */
 B.box(.6,9,.6,0xffffff,-11,4.5,-26);B.box(.6,9,.6,0xffffff,11,4.5,-26);B.box(22.6,.6,.6,0xffffff,0,9,-26);
 var rede=new T.Mesh(new T.BoxGeometry(22,9,3),new T.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.22}));
 rede.position.set(0,4.5,-27.8);B.sc.add(rede);
 /* goleiro */
 var gk=new T.Group();var corpo=new T.Mesh(new T.BoxGeometry(2.2,3.4,1),B.mat(0xf59e0b));corpo.position.y=2.6;corpo.castShadow=true;gk.add(corpo);
 var cabeca=new T.Mesh(new T.SphereGeometry(.95,14,12),B.mat(0xffd1a4));cabeca.position.y=5.2;gk.add(cabeca);
 [-1.8,1.8].forEach(function(x){var braco=new T.Mesh(new T.BoxGeometry(2.4,.7,.7),B.mat(0xf59e0b));braco.position.set(x,3.8,0);braco.rotation.z=x<0?.6:-.6;gk.add(braco)});
 gk.position.set(0,0,-24.6);B.sc.add(gk);
 /* torcida */
 for(var t=0;t<90;t++)B.box(1.4,1.8,1.4,[0xe11d48,0x2563eb,0xfacc15,0xffffff][t%4],-32+(t%30)*2.2,3+Math.floor(t/30)*2.4,-38);
 bola=new T.Mesh(new T.SphereGeometry(.85,20,16),B.mat(0xffffff));bola.castShadow=true;B.sc.add(bola);
 var mancha=new T.Mesh(new T.SphereGeometry(.87,10,8),B.mat(0x111827));mancha.scale.set(.45,.45,.45);mancha.position.set(.5,.45,.5);bola.add(mancha);
 function nova(){G={x:0,y:.85,z:6,vx:0,vy:0,vz:0,voando:false,gols:G.gols,rodada:G.rodada+1,resolvido:false,certo:false};
  gk.position.x=0;gk.rotation.z=0;B.hud(['⚽ Pênalti 3D','Fase '+Math.min(10,G.rodada)+'/10','🥅 Gols '+G.gols]);
  rodada(api,B,[{rotulo:'⬅️',cor:'#2563eb'},{rotulo:'⬆️',cor:'#16a34a'},{rotulo:'➡️',cor:'#e11d48'}],function(i,certo){
   G.certo=certo;var alvoX=[-8,0,8][i];golX=certo?alvoX:alvoX*.25;
   G.vx=golX/1.05;G.vy=10.5;G.vz=-30;G.voando=true;B.K.beep(300,.15,'sawtooth',.04);
   var dif=1+Math.min(9,G.rodada-1)*.12;gk.position.x=certo?-alvoX*.5*dif:alvoX*.8;gk.rotation.z=certo?.7:-.7;})}
 nova();
 window.RBX_PENALTI3D_DEBUG={estado:function(){return{gols:G.gols,rodada:G.rodada,z:G.z}}};
}};
/* ---------- 76 · Cesta Certa 3D ---------- */
window.RBX_JOGOS.basquete3d={nome:'76 · Cesta Certa 3D 🏀',icone:'🏀',destaque:true,servidor:true,numero:76,
desc:'Basquete em 3D: responda embaixo e arremesse na cesta certa!',
start:function(api){var G={x:0,y:2,z:10,vx:0,vy:0,vz:0,voando:false,cestas:0,rodada:0},bola;
 var CESTAS=[-11,0,11];
 var B=base(api,{step:function(dt){if(!bola)return;
  if(G.voando){G.vy-=22*dt;G.x+=G.vx*dt;G.y+=G.vy*dt;G.z+=G.vz*dt;bola.rotation.x-=dt*7;
   if(G.y<.8){G.y=.8;G.vy*=-.55;G.vz*=.7;G.vx*=.7}
   if(!G.resolvido&&G.z<-17&&G.vy<0){G.resolvido=true;
    if(G.certo&&Math.abs(G.x-G.alvoX)<2.2){G.cestas++;B.explodir(G.alvoX,9,-18);B.msg('🏀 CESTA! '+G.cestas+' cestas',2000);B.K.beep(880,.35,'triangle',.06);if(api.gain)api.gain(10,2)}
    else{B.msg('😅 Bateu no aro!',2000);B.K.beep(220,.3,'sawtooth',.04)}
    setTimeout(function(){if(B.fechado())return;if(G.rodada>=10){B.msg('🏆 Fim das 10 fases! '+G.cestas+' cestas',3000);G.cestas=0;G.rodada=0}nova()},1800)}}
  bola.position.set(G.x,G.y,G.z);
  B.cam.position.lerp(new B.T.Vector3(G.x*.35,9,28),Math.min(1,dt*3));B.cam.lookAt(0,6,-18)}});
 if(!B)return;var T=B.T;
 var quadra=new T.Mesh(new T.BoxGeometry(56,1,70),B.mat(0xc98a4b));quadra.position.set(0,-.5,-8);quadra.receiveShadow=true;B.sc.add(quadra);
 for(var i=0;i<7;i++)B.box(56,.06,1.2,0xa66a32,0,.05,18-i*9);
 CESTAS.forEach(function(cx,ci){
  B.box(.7,11,.7,0x475569,cx,5.5,-21);
  B.box(5.4,3.6,.35,0xf8f9fa,cx,10.6,-19.6);
  B.box(2.2,1.5,.4,[0x2563eb,0x16a34a,0xe11d48][ci],cx,10.1,-19.5);
  var aro=new T.Mesh(new T.TorusGeometry(1.25,.14,10,24),B.mat(0xe8590c));
  aro.rotation.x=Math.PI/2;aro.position.set(cx,8.8,-18);aro.castShadow=true;B.sc.add(aro);
  var rede=new T.Mesh(new T.CylinderGeometry(1.25,.8,1.8,12,1,true),new T.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.5,side:T.DoubleSide}));
  rede.position.set(cx,7.8,-18);B.sc.add(rede)});
 bola=new T.Mesh(new T.SphereGeometry(.95,20,16),B.mat(0xe8590c));bola.castShadow=true;B.sc.add(bola);
 function nova(){G={x:0,y:2,z:10,vx:0,vy:0,vz:0,voando:false,cestas:G.cestas,rodada:G.rodada+1,resolvido:false,certo:false,alvoX:0};
  B.hud(['🏀 Cesta Certa 3D','Fase '+Math.min(10,G.rodada)+'/10','🎯 Cestas '+G.cestas]);
  rodada(api,B,[{rotulo:'⬅️',cor:'#2563eb'},{rotulo:'⬆️',cor:'#16a34a'},{rotulo:'➡️',cor:'#e11d48'}],function(i,certo){
   G.certo=certo;G.alvoX=CESTAS[i]+(certo?0:3.2);
   var tempo=Math.max(.95,1.35-Math.min(9,G.rodada-1)*.04); /* fases: arremesso mais rápido */G.vx=G.alvoX/tempo;G.vz=(-18-10)/tempo;G.vy=(8.8-2+.5*22*tempo*tempo)/tempo;
   G.voando=true;B.K.beep(300,.15,'sawtooth',.04)})}
 nova();
 window.RBX_BASQUETE3D_DEBUG={estado:function(){return{cestas:G.cestas,rodada:G.rodada,z:G.z}}};
}};
})();
