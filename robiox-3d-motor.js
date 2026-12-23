/* RobIox — motor 3D compartilhado das levas (Three.js, padrão Tower of Sky).
   Céu gradiente via neblina, nuvens, sombras, pergunta embaixo, partículas. Original. */
(function(){
window.RBX3D=window.RBX3D||{};
function pergunta(api){try{var t=api.topics(),tema=t[Math.floor(Math.random()*t.length)];var q=api.B.make(api.ANO,tema,api.tier());
 if(q&&q.opts&&q.opts.length>=2&&q.txt)return q}catch(e){}
 var a=2+Math.floor(Math.random()*9),b=2+Math.floor(Math.random()*9),r=a*b;
 return{txt:a+' × '+b+' = ?',opts:[String(r),String(r+a),String(r-b)],ans:0}}
window.RBX3D.pergunta=pergunta;
window.RBX3D.base=function(api,opts){
 opts=opts||{};
 var K=window.RBX_QZKIT,T=window.THREE;if(!K||!T){if(api.onClose)api.onClose();return null}
 var wrap=K.wrap(),ren=new T.WebGLRenderer({antialias:true});
 ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
 ren.domElement.style.touchAction='none';wrap.appendChild(ren.domElement);
 var sc=new T.Scene();sc.background=new T.Color(opts.ceu||0x87c5eb);sc.fog=new T.Fog(opts.neblina||0xa8d4f0,70,280);
 var cam=new T.PerspectiveCamera(58,1,.1,700);
 cam.position.set.apply(cam.position,opts.camPos||[0,10,30]);cam.lookAt.apply(cam,opts.camLook||[0,3,-20]);
 sc.add(new T.HemisphereLight(0xcfe8ff,opts.chaoLuz||0x3f7a3a,.95));
 var sol=new T.DirectionalLight(0xffffff,.95);sol.position.set(28,60,24);sol.castShadow=true;
 sol.shadow.mapSize.set(1024,1024);sol.shadow.camera.left=-50;sol.shadow.camera.right=50;
 sol.shadow.camera.top=50;sol.shadow.camera.bottom=-50;sc.add(sol);sc.add(sol.target);
 function mat(c,e){return new T.MeshLambertMaterial({color:c,emissive:e||0x000000})}
 function mesh(geo,c,x,y,z){var m=new T.Mesh(geo,mat(c));m.position.set(x||0,y||0,z||0);m.castShadow=true;m.receiveShadow=true;sc.add(m);return m}
 function box(w,h,d,c,x,y,z){return mesh(new T.BoxGeometry(w,h,d),c,x,y,z)}
 function sph(r,c,x,y,z){return mesh(new T.SphereGeometry(r,18,14),c,x,y,z)}
 function cyl(rt,rb,h,c,x,y,z,seg){return mesh(new T.CylinderGeometry(rt,rb,h,seg||16),c,x,y,z)}
 function cone(r,h,c,x,y,z){return mesh(new T.ConeGeometry(r,h,16),c,x,y,z)}
 function arvore(x,z,s){s=s||1;var g=new T.Group();
  var tronco=new T.Mesh(new T.CylinderGeometry(.45*s,.6*s,3.4*s,10),mat(0x7c4a21));tronco.position.y=1.7*s;tronco.castShadow=true;g.add(tronco);
  [[0,5.2,0,2.6],[1.4,4.2,.6,1.8],[-1.4,4.4,-.5,1.9]].forEach(function(p){var f=new T.Mesh(new T.SphereGeometry(p[3]*s,14,11),mat(0x2f9e44));f.position.set(p[0]*s,p[1]*s,p[2]*s);f.castShadow=true;g.add(f)});
  g.position.set(x,0,z);sc.add(g);return g}
 function nuvem(x,y,z,s){var g=new T.Group();for(var b=0;b<4;b++){var e=new T.Mesh(new T.SphereGeometry((2.6+Math.random()*2.4)*s,12,9),mat(0xffffff));
  e.position.set((b*3.6-5.4)*s,Math.random()*1.2*s,Math.random()*2*s);e.scale.y=.55;g.add(e)}g.position.set(x,y,z);sc.add(g);return g}
 for(var n=0;n<(opts.nuvens==null?18:opts.nuvens);n++)nuvem((Math.random()-.5)*220,32+Math.random()*20,-40-Math.random()*180,1+Math.random());
 var msg=K.msg(wrap),hud=K.hud(wrap),fechado=false,raf=0,last=0,parts=[];
 function explodir(x,y,z,cores,n){cores=cores||[0xfacc15,0xff6b9d,0x22c55e,0x38bdf8];
  for(var i=0;i<(n||26);i++){var p=new T.Mesh(new T.SphereGeometry(.22,6,5),new T.MeshBasicMaterial({color:cores[i%cores.length]}));
  p.position.set(x,y,z);sc.add(p);parts.push({m:p,vx:(Math.random()-.5)*11,vy:5+Math.random()*9,vz:(Math.random()-.5)*11,vida:1.2})}}
 var painel=document.createElement('div');
 painel.style.cssText='position:absolute;left:50%;transform:translateX(-50%);bottom:14px;width:min(680px,94%);background:rgba(0,0,0,.82);color:#fff;border-radius:18px;padding:12px;text-align:center;z-index:6';
 wrap.appendChild(painel);
 var tuto=document.createElement('div');
 tuto.style.cssText='position:absolute;left:50%;transform:translateX(-50%);top:58px;background:rgba(0,0,0,.65);color:#fff;font-weight:900;padding:7px 15px;border-radius:14px;z-index:5;text-align:center;pointer-events:none;max-width:94%';
 if(opts.tuto)tuto.textContent=opts.tuto;wrap.appendChild(tuto);
 function resize(){var W=wrap.clientWidth||window.innerWidth,H=wrap.clientHeight||window.innerHeight;
  ren.setSize(W,H);cam.aspect=W/H;cam.updateProjectionMatrix()}
 resize();window.addEventListener('resize',resize);
 function fechar(){fechado=true;cancelAnimationFrame(raf);window.removeEventListener('resize',resize);
  try{ren.dispose();if(ren.forceContextLoss)ren.forceContextLoss()}catch(e){}if(wrap.parentNode)wrap.parentNode.removeChild(wrap);if(api.onClose)api.onClose()}
 K.btnFechar(wrap,fechar);
 function frame(ts){if(fechado)return;raf=requestAnimationFrame(frame);
  var dt=last?Math.min(.05,(ts-last)/1000):.016;last=ts;
  for(var i=parts.length-1;i>=0;i--){var p=parts[i];p.vida-=dt;p.vy-=16*dt;
   p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;
   if(p.vida<=0){sc.remove(p.m);parts.splice(i,1)}}
  if(opts.step)opts.step(dt);ren.render(sc,cam)}
 raf=requestAnimationFrame(frame);
 return{K:K,T:T,sc:sc,cam:cam,wrap:wrap,ren:ren,mat:mat,mesh:mesh,box:box,sph:sph,cyl:cyl,cone:cone,
  arvore:arvore,nuvem:nuvem,msg:msg,hud:hud,painel:painel,tuto:tuto,explodir:explodir,sol:sol,
  fechado:function(){return fechado}};
};
/* pergunta embaixo; alvos=[{rotulo,cor}]; acao(indice,certo,q) */
window.RBX3D.rodada=function(api,B,alvos,acao){
 var q=pergunta(api),ordem=q.opts.map(function(o,i){return[o,i]}).slice(0,alvos.length);
 ordem.sort(function(){return Math.random()-.5});
 B.painel.style.display='block';
 B.painel.innerHTML='<div style="font-weight:900;font-size:1.3rem;margin-bottom:9px">'+q.txt+'</div>'
  +'<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">'
  +ordem.map(function(o,i){return '<button data-i="'+i+'" style="font-size:1.15rem;font-weight:900;padding:13px 20px;border-radius:14px;border:0;background:'+alvos[i].cor+';color:#fff;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.35)">'+alvos[i].rotulo+' '+o[0]+'</button>'}).join('')+'</div>';
 B.painel.querySelectorAll('button').forEach(function(btn){btn.onclick=function(){
  var i=+btn.dataset.i,certo=ordem[i][1]===q.ans;B.painel.innerHTML='';B.painel.style.display='none';
  acao(i,certo,q)}});
 return q;
};
/* menu de fases padrão: 10 fases, progresso salvo */
window.RBX3D.menuFases=function(B,titulo,desc,S,aoJogar){
 var el=document.createElement('div');el.className='qzl';
 el.innerHTML='<div class="box"><h2>'+titulo+'</h2><p>'+desc+'</p>'
  +'<p>🎮 <b>Fase '+S.fase+'/10</b> · 🪙 <b>'+(S.moedas||0)+'</b> · 🏆 Recorde: <b>'+(S.recorde||0)+'</b></p>'
  +'<div class="row"><button class="g" data-a="jogar">▶ Jogar fase '+S.fase+'</button>'
  +(S.fase>1?'<button class="y" data-a="reiniciar">↺ Voltar à fase 1</button>':'')+'</div></div>';
 B.wrap.appendChild(el);
 el.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  if(b.dataset.a==='reiniciar'){S.fase=1;el.remove();window.RBX3D.menuFases(B,titulo,desc,S,aoJogar);return}
  el.remove();aoJogar()});
 return el;
};
})();
