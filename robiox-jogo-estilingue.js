/* RobIox — Carrinho Estilingue 3D 🚗 : carrinho miniatura lançado por estilingue num quarto gigante, em 3D (Three.js).
   Puxe para trás e solte, colete moedas, quique nos objetos enormes, melhore estilingue/velocidade/controle.
   Original, sem propaganda. Progresso salvo na conta (RBX_QZKIT.prog) + localStorage. */
(function(){
window.RBX_JOGOS=window.RBX_JOGOS||{};window.RBX_NOVO='estilingue';
window.RBX_JOGOS.estilingue={nome:'77 · Carrinho Estilingue 3D 🚗',icone:'🚗',destaque:true,servidor:true,numero:77,
desc:'Puxe o estilingue em 3D, lance o carrinho pelo quarto gigante, colete moedas e vá o mais longe!',
start:function(api){
var K=window.RBX_QZKIT,T=window.THREE;
if(!K||!T){try{api.say('Carregando 3D…',1500)}catch(e){}if(api.onClose)api.onClose();return}
var wrap=K.wrap(),fechado=false,raf=0,last=0;
var PG=K.prog(api,'estilingue'),S=PG.get()||{moedas:0,recorde:0,est:1,vel:1,ctrl:1,fase:1};if(!S.fase)S.fase=1;
var METAS=[50,80,110,140,175,210,250,290,340,400]; /* 10 fases: meta de distância (m) */;
function save(){PG.set(S)}
/* cena 3D padrão Tower of Sky: céu, neblina, luz, nuvens */
var ren=new T.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio||1,2));
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;wrap.appendChild(ren.domElement);
var sc=new T.Scene();sc.background=new T.Color(0x87c5eb);sc.fog=new T.Fog(0xa8d4f0,60,260);
var cam=new T.PerspectiveCamera(60,1,.1,600);
sc.add(new T.HemisphereLight(0xcfe8ff,0x8a6a4a,.95));
var sol=new T.DirectionalLight(0xffffff,.95);sol.position.set(30,60,20);sol.castShadow=true;
sol.shadow.mapSize.set(1024,1024);sol.shadow.camera.left=-40;sol.shadow.camera.right=40;sol.shadow.camera.top=40;sol.shadow.camera.bottom=-40;sc.add(sol);sc.add(sol.target);
function mat(c){return new T.MeshLambertMaterial({color:c})}
function box(w,h,d,c,x,y,z,ry){var m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);if(ry)m.rotation.y=ry;m.castShadow=true;m.receiveShadow=true;sc.add(m);return m}
/* chão do quarto (madeira) + tapete */
var chao=new T.Mesh(new T.PlaneGeometry(400,1400),mat(0xb07a45));chao.rotation.x=-Math.PI/2;chao.position.set(0,0,-600);chao.receiveShadow=true;sc.add(chao);
for(var i=0;i<40;i++)box(400,.06,2,0x9a6838,0,.03,-i*35);
box(26,.12,1300,0x3b6ea5,0,.06,-600);
/* nuvens */
for(var n=0;n<26;n++){var nu=new T.Group(),cm=mat(0xffffff);for(var b=0;b<4;b++){var e=new T.Mesh(new T.SphereGeometry(3+Math.random()*3,10,8),cm);e.position.set(b*4-6,Math.random()*1.5,Math.random()*3);e.scale.y=.55;nu.add(e)}nu.position.set((Math.random()-.5)*220,34+Math.random()*22,-Math.random()*700);sc.add(nu)}
/* objetos gigantes do quarto + moedas */
var objs=[],coins=[];
var cores=[0xe11d48,0x2563eb,0x16a34a,0xf59e0b,0x9333ea,0x0ea5e9];
for(var j=0;j<70;j++){var z=-60-j*18-Math.random()*8, lado=(j%2?1:-1)*(9+Math.random()*7), h=5+Math.random()*9;
 var o=box(5+Math.random()*5,h,5+Math.random()*4,cores[j%6],lado,h/2,z,Math.random()*.6);objs.push({m:o,x:lado,z:z,h:h,r:4.5});
 if(j%3===0){var lap=new T.Mesh(new T.CylinderGeometry(.7,.7,16,10),mat(0xfacc15));lap.rotation.z=Math.PI/2.3;lap.position.set(-lado,5,z-6);lap.castShadow=true;sc.add(lap)}}
var moedaGeo=new T.CylinderGeometry(1,1,.22,18),moedaMat=new T.MeshLambertMaterial({color:0xffd54f,emissive:0x8a6d00});
for(var c=0;c<160;c++){var cm2=new T.Mesh(moedaGeo,moedaMat);cm2.rotation.x=Math.PI/2;
 cm2.position.set((Math.random()-.5)*14,1+Math.random()*5,-30-c*8-Math.random()*4);sc.add(cm2);
 coins.push({m:cm2,x:cm2.position.x,y:cm2.position.y,z:cm2.position.z,pega:false})}
/* estilingue: dois postes + elástico */
box(.6,7,.6,0x7c4a21,-3.4,3.5,0);box(.6,7,.6,0x7c4a21,3.4,3.5,0);
var elastGeo=new T.BufferGeometry().setFromPoints([new T.Vector3(-3.4,6.8,0),new T.Vector3(0,3,2),new T.Vector3(3.4,6.8,0)]);
var elast=new T.Line(elastGeo,new T.LineBasicMaterial({color:0xdc2626}));sc.add(elast);
/* carrinho 3D */
var car=new T.Group();
var corpo=new T.Mesh(new T.BoxGeometry(2.2,.8,3.6),mat(0xe11d48));corpo.position.y=.7;corpo.castShadow=true;car.add(corpo);
var cab=new T.Mesh(new T.BoxGeometry(1.8,.8,1.7),mat(0x1e3a8a));cab.position.set(0,1.45,.1);cab.castShadow=true;car.add(cab);
[[-1.15,1.25],[1.15,1.25],[-1.15,-1.25],[1.15,-1.25]].forEach(function(p){var r=new T.Mesh(new T.CylinderGeometry(.55,.55,.4,14),mat(0x111827));r.rotation.z=Math.PI/2;r.position.set(p[0],.55,p[1]);r.castShadow=true;car.add(r)});
sc.add(car);

/* objetos gigantes detalhados: caneca, maçã, régua, livros com páginas */
function caneca(x,z,c){var g=new T.Group();var corpo=new T.Mesh(new T.CylinderGeometry(3.2,2.7,7,20),mat(c));corpo.position.y=3.5;corpo.castShadow=true;g.add(corpo);
 var cafe=new T.Mesh(new T.CylinderGeometry(2.9,2.9,.3,20),mat(0x4a2c14));cafe.position.y=6.9;g.add(cafe);
 var asa=new T.Mesh(new T.TorusGeometry(1.9,.45,10,20),mat(c));asa.position.set(3.4,3.6,0);asa.castShadow=true;g.add(asa);g.position.set(x,0,z);sc.add(g)}
function maca(x,z){var g=new T.Group();var f=new T.Mesh(new T.SphereGeometry(3.4,20,16),new T.MeshLambertMaterial({color:0xdc2626,emissive:0x330000}));f.position.y=3.2;f.scale.y=.92;f.castShadow=true;g.add(f);
 var cab2=new T.Mesh(new T.CylinderGeometry(.22,.3,2,8),mat(0x7c4a21));cab2.position.y=6.8;cab2.rotation.z=.3;g.add(cab2);
 var folha=new T.Mesh(new T.SphereGeometry(1.4,10,8),mat(0x16a34a));folha.scale.set(1.4,.25,.7);folha.position.set(1.2,7.4,0);g.add(folha);g.position.set(x,0,z);sc.add(g)}
function regua(x,z){var r=box(2.4,.35,34,0xfde68a,x,.5,z,.25);for(var i=0;i<16;i++)box(1,.42,.18,0x92400e,x-.4,.55,z-15+i*2,.25)}
function livro(x,z,c,h){box(7,h,10,c,x,h/2,z,.15);box(6.4,h*.82,9.4,0xfffbeb,x+.35,h/2,z,.15);box(7.2,.5,10.2,c,x,h+.25,z,.15)}
caneca(-13,-95,0x2563eb);caneca(14,-300,0xe11d48);maca(13,-170);maca(-14,-430);regua(-11,-230);regua(11,-520);
livro(-13,-60,0x16a34a,6);livro(13,-140,0x9333ea,8);livro(-13,-360,0xf59e0b,7);livro(13,-610,0x0ea5e9,9);
/* partículas */
var parts=[];function explodir(x,y,z,cor,n){for(var i=0;i<(n||14);i++){var p=new T.Mesh(new T.SphereGeometry(.22,6,5),new T.MeshBasicMaterial({color:cor}));p.position.set(x,y,z);sc.add(p);
 parts.push({m:p,vx:(Math.random()-.5)*10,vy:Math.random()*9,vz:(Math.random()-.5)*10,vida:1})}}
/* barra de força + tutorial */
var forca=document.createElement('div');forca.style.cssText='position:absolute;left:50%;transform:translateX(-50%);bottom:96px;width:min(420px,80%);height:26px;background:#0008;border:3px solid #fff;border-radius:14px;overflow:hidden;display:none;z-index:5';
forca.innerHTML='<div style="height:100%;width:0;background:linear-gradient(90deg,#22c55e,#facc15,#ef4444)"></div>';wrap.appendChild(forca);
var tuto=document.createElement('div');tuto.style.cssText='position:absolute;left:50%;transform:translateX(-50%);top:64px;background:#000a;color:#fff;font-weight:900;padding:8px 16px;border-radius:14px;z-index:5;text-align:center;pointer-events:none';
tuto.textContent='👆 Puxe para trás e solte para lançar!';wrap.appendChild(tuto);
var msg=K.msg(wrap),hud=K.hud(wrap);K.btnFechar(wrap,fechar);
function resize(){var W=wrap.clientWidth||innerWidth,H=wrap.clientHeight||innerHeight;ren.setSize(W,H);cam.aspect=W/H;cam.updateProjectionMatrix()}
resize();addEventListener('resize',resize);
var G=null,drag=null;
function custo(n){return 20*n*n}
function novo(){G={x:0,y:2.6,z:2,vx:0,vy:0,vz:0,estado:'mira',dist:0,moedas:0,tempo:0,parado:0};
 coins.forEach(function(c){c.pega=false;c.m.visible=true});car.position.set(0,2.6,2);car.rotation.set(0,0,0);
 hud(['🚗 Fase '+S.fase+'/10 · meta '+METAS[S.fase-1]+' m','🪙 '+S.moedas,'🏆 Recorde '+Math.round(S.recorde)+' m'])}
function menu(){var el=document.createElement('div');el.className='qzl';
 el.innerHTML='<div class="box"><h2>🚗 Carrinho Estilingue 3D</h2><p>Você é um carrinho <b>miniatura</b> num quarto gigante! <b>Puxe para trás e solte</b> para voar em 3D. Colete 🪙 e vá o mais longe possível.</p><p>🚗 <b>Fase '+S.fase+'/10</b> — meta: <b>'+METAS[S.fase-1]+' m</b></p><p>🪙 <b>'+S.moedas+'</b> · 🏆 Recorde: <b>'+Math.round(S.recorde)+' m</b></p><div class="row"><button class="g" data-a="jogar">▶ Lançar!</button></div><div class="row">'
 +'<button data-a="est">🪃 Estilingue nv.'+S.est+' ('+custo(S.est)+'🪙)</button><button data-a="vel">🚀 Velocidade nv.'+S.vel+' ('+custo(S.vel)+'🪙)</button><button data-a="ctrl">🎮 Controle nv.'+S.ctrl+' ('+custo(S.ctrl)+'🪙)</button></div><p><small>No voo: segure para planar · arraste para os lados para desviar.</small></p></div>';
 wrap.appendChild(el);
 el.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var a=b.dataset.a;
  if(a==='jogar'){el.remove();novo();return}
  if(S.moedas>=custo(S[a])){S.moedas-=custo(S[a]);S[a]++;save();K.beep(880,.15,'triangle',.05)}el.remove();menu()})}
function lancar(puxada){var f=Math.min(1,puxada/220)*(16+S.est*4+S.vel*2);
 G.vz=-f*2.1;G.vy=f*.95;G.vx=0;G.estado='voo';explodir(G.x,G.y,G.z,0xfacc15,22);K.beep(300,.25,'sawtooth',.04);msg('🚀 Lançou!',900)}
function fim(){G.estado='fim';S.moedas+=G.moedas;if(G.dist>S.recorde)S.recorde=G.dist;
 var passou=G.dist>=METAS[S.fase-1];if(passou&&S.fase<10)S.fase++;save();
 if(passou)msg('🎉 Fase cumprida! Próxima: fase '+S.fase+'/10 (meta '+METAS[S.fase-1]+' m)',2600);
 if(api.gain)api.gain(G.moedas,Math.round(G.dist/10));
 msg('🏁 '+Math.round(G.dist)+' m · +'+G.moedas+' 🪙',2600);setTimeout(function(){if(!fechado)menu()},1500)}
var elc=ren.domElement;elc.style.touchAction='none';
elc.addEventListener('pointerdown',function(e){drag={x:e.clientX,y:e.clientY,segurando:true}});
elc.addEventListener('pointermove',function(e){if(!drag||!G)return;
 if(G.estado==='mira'){var p=Math.max(0,e.clientY-drag.y);forca.style.display='block';forca.firstChild.style.width=Math.min(100,p/2.2)+'%';tuto.textContent='💪 Força: '+Math.round(Math.min(100,p/2.2))+'% — solte para lançar!';car.position.z=2+p*.03;car.position.y=2.6-p*.008;
  elastGeo.setFromPoints([new T.Vector3(-3.4,6.8,0),new T.Vector3(0,car.position.y,car.position.z),new T.Vector3(3.4,6.8,0)])}
 else if(G.estado==='voo'){G.vx+=(e.movementX||0)*.02*S.ctrl}});
elc.addEventListener('pointerup',function(e){if(!drag)return;var p=e.clientY-drag.y;drag=null;
 forca.style.display='none';tuto.textContent='🪙 Pegue moedas! Segure para planar, arraste p/ lados p/ desviar';if(G&&G.estado==='mira'&&p>25)lancar(p);else if(G&&G.estado==='mira'){car.position.set(0,2.6,2)}});
function step(dt){if(!G)return;
 coins.forEach(function(c){if(!c.pega)c.m.rotation.z+=dt*3});for(var pi=parts.length-1;pi>=0;pi--){var pp=parts[pi];pp.vida-=dt*1.4;pp.vy-=18*dt;pp.m.position.x+=pp.vx*dt;pp.m.position.y+=pp.vy*dt;pp.m.position.z+=pp.vz*dt;if(pp.vida<=0){sc.remove(pp.m);parts.splice(pi,1)}}
 if(G.estado==='voo'){G.tempo+=dt;var planar=drag&&drag.segurando;
  G.vy-=(planar?7:22)*dt;G.x+=G.vx*dt;G.y+=G.vy*dt;G.z+=G.vz*dt;
  G.vx*=.995;if(G.x>13){G.x=13;G.vx*=-.5}if(G.x<-13){G.x=-13;G.vx*=-.5}
  if(G.y<.6){G.y=.6;if(G.vy<-4){G.vy*=-.45;K.beep(160,.08,'triangle',.03)}else G.vy=0;G.vz*=(1-.55*dt)}
  objs.forEach(function(o){if(Math.abs(G.z-o.z)<o.r&&Math.abs(G.x-o.x)<o.r&&G.y<o.h&&G.vy<0){G.y=o.h+.6;G.vy=Math.abs(G.vy)*.55;G.vz*=1.02}});
  coins.forEach(function(c){if(!c.pega&&Math.abs(G.z-c.z)<2.2&&Math.abs(G.x-c.x)<2.2&&Math.abs(G.y-c.y)<3.2){c.pega=true;c.m.visible=false;G.moedas++;explodir(c.x,c.y,c.z,0xffd54f,10);K.beep(1320,.08,'triangle',.04)}});
  G.dist=Math.max(G.dist,-G.z);
  hud(['🚗 Fase '+S.fase+'/10 · meta '+METAS[S.fase-1]+' m','📏 '+Math.round(G.dist)+' m','🪙 '+G.moedas]);
  if((Math.abs(G.vz)<1.2&&G.y<=.7&&G.tempo>2)||G.tempo>45){G.parado+=dt;if(G.parado>.6)fim()}else G.parado=0;
  car.position.set(G.x,G.y,G.z);car.rotation.x=Math.max(-.7,Math.min(.7,-G.vy*.03));car.rotation.z=-G.vx*.04;
 }
 /* câmera atrás do carrinho */
 var alvo=G?car.position:new T.Vector3(0,2.6,2);
 cam.position.lerp(new T.Vector3(alvo.x*.6,alvo.y+7,alvo.z+17),Math.min(1,dt*4));
 cam.lookAt(alvo.x,alvo.y+1,alvo.z-14);
 sol.position.set(alvo.x+30,60,alvo.z+20);sol.target.position.copy(alvo);
}
function frame(ts){if(fechado)return;raf=requestAnimationFrame(frame);
 var dt=last?Math.min(.05,(ts-last)/1000):.016;last=ts;step(dt);ren.render(sc,cam)}
function fechar(){fechado=true;cancelAnimationFrame(raf);removeEventListener('resize',resize);
 try{ren.dispose();if(ren.forceContextLoss)ren.forceContextLoss()}catch(e){}
 if(api.onClose)api.onClose()}
novo();menu();raf=requestAnimationFrame(frame);
window.RBX_ESTILINGUE_DEBUG={lancar:function(){if(G&&G.estado==='mira')lancar(220)},estado:function(){return G&&{estado:G.estado,dist:G.dist,moedas:G.moedas,z:G.z}}};
}}})();
