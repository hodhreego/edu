/* RobIox — Mini Golf 3D ⛳ : 12 buracos em 3D (Three.js), mira puxando para trás, força, água e areia.
   Original, sem propaganda. Progresso salvo na conta (RBX_QZKIT.prog) + localStorage. */
(function(){
window.RBX_JOGOS=window.RBX_JOGOS||{};
window.RBX_JOGOS.minigolf={nome:'78 · Mini Golf 3D ⛳',icone:'⛳',destaque:true,servidor:true,numero:78,
desc:'Mini golf em 3D: mire puxando para trás, acerte a força e emburace nos 12 buracos!',
start:function(api){
var K=window.RBX_QZKIT,T=window.THREE;
if(!K||!T){try{api.say('Carregando 3D…',1500)}catch(e){}if(api.onClose)api.onClose();return}
var wrap=K.wrap(),fechado=false,raf=0,last=0;
var PG=K.prog(api,'minigolf'),S=PG.get()||{recorde:null};
function save(){PG.set(S)}
var ren=new T.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio||1,2));
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;wrap.appendChild(ren.domElement);
var sc=new T.Scene();sc.background=new T.Color(0x87c5eb);sc.fog=new T.Fog(0xa8d4f0,70,220);
var cam=new T.PerspectiveCamera(55,1,.1,500);
sc.add(new T.HemisphereLight(0xcfe8ff,0x3f7a3a,.95));
var sol=new T.DirectionalLight(0xffffff,.95);sol.position.set(25,55,25);sol.castShadow=true;
sol.shadow.mapSize.set(1024,1024);sol.shadow.camera.left=-45;sol.shadow.camera.right=45;sol.shadow.camera.top=45;sol.shadow.camera.bottom=-45;sc.add(sol);
function mat(c){return new T.MeshLambertMaterial({color:c})}
for(var n=0;n<18;n++){var nu=new T.Group();for(var b=0;b<4;b++){var e=new T.Mesh(new T.SphereGeometry(3+Math.random()*3,10,8),mat(0xffffff));e.position.set(b*4-6,Math.random()*1.5,Math.random()*3);e.scale.y=.55;nu.add(e)}nu.position.set((Math.random()-.5)*180,32+Math.random()*18,-Math.random()*160+40);sc.add(nu)}
/* 12 buracos (fases): comprimento, par, paredes, água, areia */
var BURACOS=[];
for(var h=0;h<12;h++){BURACOS.push({comp:34+h*5,par:2+Math.floor(h/3),larg:13,
 paredes:h<2?[]:[{z:-(12+h*2),x:(h%2?3.5:-3.5),w:6}],
 agua:h<3?null:{z:-(20+h*3),d:5},
 areia:h<1?null:{z:-(9+h*2),x:(h%2?-3:3),r:3.4}})}
var grupo=null,bola=null,bandeira=null,G=null,drag=null,aguaMesh=null,miraLinha=null,parts=[];

var forca=document.createElement('div');forca.style.cssText='position:absolute;left:50%;transform:translateX(-50%);bottom:96px;width:min(420px,80%);height:26px;background:#0008;border:3px solid #fff;border-radius:14px;overflow:hidden;display:none;z-index:5';
forca.innerHTML='<div style="height:100%;width:0;background:linear-gradient(90deg,#22c55e,#facc15,#ef4444)"></div>';wrap.appendChild(forca);
var tuto=document.createElement('div');tuto.style.cssText='position:absolute;left:50%;transform:translateX(-50%);top:64px;background:#000a;color:#fff;font-weight:900;padding:8px 16px;border-radius:14px;z-index:5;text-align:center;pointer-events:none';
tuto.textContent='👆 Puxe para trás, mire e solte para tacar!';wrap.appendChild(tuto);
function explodir(x,y,z){for(var i=0;i<26;i++){var p=new T.Mesh(new T.SphereGeometry(.2,6,5),new T.MeshBasicMaterial({color:[0xfacc15,0xff6b9d,0x22c55e,0x38bdf8][i%4]}));p.position.set(x,y,z);sc.add(p);
 parts.push({m:p,vx:(Math.random()-.5)*9,vy:6+Math.random()*7,vz:(Math.random()-.5)*9,vida:1.2})}}
var msg=K.msg(wrap),hud=K.hud(wrap);K.btnFechar(wrap,fechar);
function resize(){var W=wrap.clientWidth||innerWidth,H=wrap.clientHeight||innerHeight;ren.setSize(W,H);cam.aspect=W/H;cam.updateProjectionMatrix()}
resize();addEventListener('resize',resize);
function montar(idx){if(grupo)sc.remove(grupo);grupo=new T.Group();sc.add(grupo);
 var B=BURACOS[idx];
 var grama=new T.Mesh(new T.BoxGeometry(B.larg,1,B.comp+16),mat(0x2f9e44));
 grama.position.set(0,-.5,-B.comp/2+4);grama.receiveShadow=true;grupo.add(grama);
 var faixa=new T.Mesh(new T.BoxGeometry(B.larg-3,.06,B.comp+14),mat(0x37b24d));
 faixa.position.set(0,.03,-B.comp/2+4);faixa.receiveShadow=true;grupo.add(faixa);
 for(var fg=0;fg<Math.floor(B.comp/4);fg++){var risca=new T.Mesh(new T.BoxGeometry(B.larg-3,.05,2),mat(fg%2?0x2b8a3e:0x40c057));risca.position.set(0,.07,6-fg*4);grupo.add(risca)}
 for(var fl=0;fl<26;fl++){var flor=new T.Mesh(new T.SphereGeometry(.28,8,6),mat([0xff6b9d,0xfacc15,0xffffff,0xc084fc][fl%4]));flor.position.set((fl%2?1:-1)*(B.larg/2+1.6+Math.random()*2),.35,8-Math.random()*(B.comp+6));grupo.add(flor)}
 /* bordas */
 [[-B.larg/2-.4,-B.comp/2+4,.8,B.comp+16],[B.larg/2+.4,-B.comp/2+4,.8,B.comp+16],[0,12.4,B.larg+1.6,.8],[0,-B.comp-4.4,B.larg+1.6,.8]].forEach(function(p){
  var m=new T.Mesh(new T.BoxGeometry(p[2],1.1,p[3]),mat(0xf8f9fa));m.position.set(p[0],.55,p[1]);m.castShadow=true;m.receiveShadow=true;grupo.add(m)});
 B.paredes.forEach(function(p){var m=new T.Mesh(new T.BoxGeometry(p.w,1.6,1),mat(0xe8590c));m.position.set(p.x,.8,p.z);m.castShadow=true;grupo.add(m)});
 if(B.agua){var ag=new T.Mesh(new T.BoxGeometry(B.larg-2,.18,B.agua.d),new T.MeshLambertMaterial({color:0x1c7ed6,transparent:true,opacity:.88}));
  ag.position.set(0,.1,B.agua.z);grupo.add(ag);aguaMesh=ag}else aguaMesh=null;
 if(B.areia){var ar=new T.Mesh(new T.CylinderGeometry(B.areia.r,B.areia.r,.22,22),mat(0xf1d48a));
  ar.position.set(B.areia.x,.11,B.areia.z);ar.receiveShadow=true;grupo.add(ar)}
 /* árvores */
 for(var t=0;t<10;t++){var tx=(t%2?1:-1)*(B.larg/2+4+Math.random()*4),tz=8-t*(B.comp/9);
  var tronco=new T.Mesh(new T.CylinderGeometry(.35,.45,2.6,8),mat(0x7c4a21));tronco.position.set(tx,1.3,tz);tronco.castShadow=true;grupo.add(tronco);
  var copa=new T.Mesh(new T.SphereGeometry(2.1,12,10),mat(0x1e7a34));copa.position.set(tx,4.2,tz);copa.castShadow=true;grupo.add(copa)}
 /* buraco + bandeira */
 var bur=new T.Mesh(new T.CylinderGeometry(.62,.62,.5,22),mat(0x05070d));bur.position.set(0,-.22,-B.comp);grupo.add(bur);
 var fundo=new T.Mesh(new T.CircleGeometry(.62,22),mat(0x000000));fundo.rotation.x=-Math.PI/2;fundo.position.set(0,-.45,-B.comp);grupo.add(fundo);
 var aro=new T.Mesh(new T.TorusGeometry(.62,.07,8,26),mat(0xf8f9fa));aro.rotation.x=Math.PI/2;aro.position.set(0,.045,-B.comp);grupo.add(aro);
 var mastro=new T.Mesh(new T.CylinderGeometry(.06,.06,4.4,8),mat(0xf8f9fa));mastro.position.set(0,2.2,-B.comp);grupo.add(mastro);
 bandeira=new T.Mesh(new T.BoxGeometry(1.7,.9,.06),mat(0xe11d48));bandeira.position.set(.9,3.9,-B.comp);grupo.add(bandeira);
 bola=new T.Mesh(new T.SphereGeometry(.42,18,14),mat(0xffffff));bola.castShadow=true;grupo.add(bola);
 G={idx:idx,x:0,z:8,vx:0,vz:0,tacadas:G?G.tacadas:0,total:G?G.total:0,estado:'mira',ultimo:{x:0,z:8}};
 bola.position.set(0,.42,8);atualizaHud();
}
function atualizaHud(){var B=BURACOS[G.idx];
 hud(['⛳ Buraco '+(G.idx+1)+'/12 · Par '+B.par,'🏌️ Tacadas '+G.tacadas,'Total '+G.total+(S.recorde?' · 🏆 '+S.recorde:'')])}
function menu(){var el=document.createElement('div');el.className='qzl';
 el.innerHTML='<div class="box"><h2>⛳ Mini Golf 3D</h2><p>12 buracos em 3D! <b>Puxe para trás e solte</b> para tacar — quanto mais puxar, mais forte. Cuidado com a <b>água</b> (+1 tacada) e a <b>areia</b> (freia a bola).</p>'
 +(S.recorde?'<p>🏆 Seu recorde: <b>'+S.recorde+' tacadas</b></p>':'')
 +'<div class="row"><button class="g" data-a="jogar">▶ Jogar!</button></div></div>';
 wrap.appendChild(el);
 el.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;el.remove();G=null;montar(0);msg('⛳ Buraco 1 — puxe e solte!',1600)})}
function tacar(dx,dy){var f=Math.min(1,Math.hypot(dx,dy)/240)*42;
 var ang=Math.atan2(dx,Math.max(20,dy)); /* puxar para baixo = tacar para frente (-z), desvio lateral pelo dx */
 G.vx=-Math.sin(ang)*f;G.vz=-Math.cos(ang)*f;G.tacadas++;G.total++;G.estado='rolando';
 G.ultimo={x:G.x,z:G.z};K.beep(500,.1,'triangle',.04);atualizaHud()}
function emburacou(){G.estado='fim';explodir(0,1,-BURACOS[G.idx].comp);K.beep(880,.3,'triangle',.06);
 var B=BURACOS[G.idx],dif=G.tacadas-B.par;
 msg('🎉 Buraco '+(G.idx+1)+' em '+G.tacadas+' tacadas'+(dif<0?' ('+dif+'!)':dif===0?' (par!)':' (+'+dif+')'),2200);
 if(api.gain)api.gain(Math.max(2,8-G.tacadas),5);
 setTimeout(function(){if(fechado)return;
  if(G.idx<11){var tot=G.total;montar(G.idx+1);G.total=tot;G.tacadas=0;atualizaHud();msg('⛳ Buraco '+(G.idx+1),1400)}
  else{if(!S.recorde||G.total<S.recorde)S.recorde=G.total;save();
   msg('🏆 Fim! Total: '+G.total+' tacadas',3200);setTimeout(function(){if(!fechado)menu()},1800)}},1600)}
var elc=ren.domElement;elc.style.touchAction='none';
elc.addEventListener('pointerdown',function(e){if(G&&G.estado==='mira')drag={x:e.clientX,y:e.clientY}});
elc.addEventListener('pointermove',function(e){if(!drag||!G||G.estado!=='mira')return;var dx=e.clientX-drag.x,dy=Math.max(0,e.clientY-drag.y);
 forca.style.display='block';forca.firstChild.style.width=Math.min(100,Math.hypot(dx,dy)/2.4)+'%';
 tuto.textContent='💪 Força: '+Math.round(Math.min(100,Math.hypot(dx,dy)/2.4))+'% — solte para tacar!';
 if(miraLinha)sc.remove(miraLinha);var ang=Math.atan2(dx,Math.max(20,dy)),pts=[];
 for(var i=1;i<=10;i++)pts.push(new T.Vector3(G.x-Math.sin(ang)*i*1.6,.5,G.z-Math.cos(ang)*i*1.6));
 miraLinha=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineDashedMaterial({color:0xffffff,dashSize:.7,gapSize:.5}));miraLinha.computeLineDistances();sc.add(miraLinha)});
elc.addEventListener('pointerup',function(e){forca.style.display='none';if(miraLinha){sc.remove(miraLinha);miraLinha=null}if(!drag)return;var dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;
 if(G&&G.estado==='mira'&&dy>18)tacar(dx,dy)});
function step(dt){if(!G)return;var B=BURACOS[G.idx];
 if(bandeira)bandeira.rotation.y=Math.sin(performance.now()*.003)*.25;
 if(aguaMesh){aguaMesh.position.y=.1+Math.sin(performance.now()*.004)*.05;aguaMesh.material.opacity=.78+Math.sin(performance.now()*.005)*.14}
 for(var pi=parts.length-1;pi>=0;pi--){var pp=parts[pi];pp.vida-=dt;pp.vy-=16*dt;pp.m.position.x+=pp.vx*dt;pp.m.position.y+=pp.vy*dt;pp.m.position.z+=pp.vz*dt;if(pp.vida<=0){sc.remove(pp.m);parts.splice(pi,1)}}
 if(G.estado==='rolando'){G.x+=G.vx*dt;G.z+=G.vz*dt;
  var naAreia=B.areia&&Math.hypot(G.x-B.areia.x,G.z-B.areia.z)<B.areia.r;
  var atrito=naAreia?2.6:.55,sp=Math.hypot(G.vx,G.vz);
  if(sp>0){var ns=Math.max(0,sp-atrito*9*dt);G.vx*=ns/sp;G.vz*=ns/sp}
  var lim=B.larg/2-.45;
  if(G.x>lim){G.x=lim;G.vx*=-.72;K.beep(220,.06,'triangle',.03)}
  if(G.x<-lim){G.x=-lim;G.vx*=-.72;K.beep(220,.06,'triangle',.03)}
  if(G.z>11.6){G.z=11.6;G.vz*=-.72}
  if(G.z<-B.comp-3.6){G.z=-B.comp-3.6;G.vz*=-.72}
  B.paredes.forEach(function(p){if(Math.abs(G.z-p.z)<.9&&Math.abs(G.x-p.x)<p.w/2+.4){G.z=p.z+(G.vz<0?.95:-.95);G.vz*=-.72;K.beep(220,.06,'triangle',.03)}});
  if(B.agua&&Math.abs(G.z-B.agua.z)<B.agua.d/2){G.total++;msg('💧 Água! +1 tacada',1800);K.beep(300,.25,'sine',.05);
   G.x=G.ultimo.x;G.z=G.ultimo.z;G.vx=G.vz=0;G.estado='mira';atualizaHud()}
  else if(Math.hypot(G.x-0,G.z+B.comp)<.85&&sp<11){G.x=0;G.z=-B.comp;G.vx=G.vz=0;G.afundando=1;emburacou()}
  else if(sp<.25){G.vx=G.vz=0;G.estado='mira'}
  bola.position.set(G.x,G.afundando?Math.max(-.35,.42-G.afundando*.9):.42,G.z);if(G.afundando)G.afundando+=dt*2.2;
 }
 /* câmera atrás da bola olhando para o buraco */
 cam.position.lerp(new T.Vector3(G.x*.55,13,G.z+19),Math.min(1,dt*3.5));
 cam.lookAt(G.x*.7,0,G.z-13);
}
function frame(ts){if(fechado)return;raf=requestAnimationFrame(frame);
 var dt=last?Math.min(.05,(ts-last)/1000):.016;last=ts;step(dt);ren.render(sc,cam)}
function fechar(){fechado=true;cancelAnimationFrame(raf);removeEventListener('resize',resize);
 try{ren.dispose();if(ren.forceContextLoss)ren.forceContextLoss()}catch(e){}
 if(api.onClose)api.onClose()}
montar(0);menu();raf=requestAnimationFrame(frame);
window.RBX_MINIGOLF_DEBUG={tacar:function(){if(G&&G.estado==='mira')tacar(0,200)},estado:function(){return G&&{idx:G.idx,estado:G.estado,x:G.x,z:G.z,tacadas:G.tacadas,total:G.total}}};
}}})();
