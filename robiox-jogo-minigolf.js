/* RobIox — Mini Golf 3D ⛳ : 9 buracos originais, mira puxando para trás, paredes/rampas/água/areia.
   Vista com profundidade (pseudo-3D), sem propaganda, progresso/recorde salvos na conta. */
(function(){
window.RBX_JOGOS=window.RBX_JOGOS||{};
window.RBX_JOGOS.minigolf={nome:'Mini Golf 3D ⛳',icone:'⛳',destaque:true,servidor:true,
desc:'9 buracos com rampas, água e areia. Puxe, mire e encaçape em menos tacadas!',
start:function(api){
var K=window.RBX_QZKIT;if(!K){try{api.say('Carregando…',1500)}catch(e){}if(api.onClose)api.onClose();return}
var wrap=K.wrap(),cv=document.createElement('canvas');cv.className='qzc';wrap.appendChild(cv);
var ctx=cv.getContext('2d'),W=0,H=0,fechado=false,raf=0,last=0;
function resize(){var d=Math.min(devicePixelRatio||1,2);W=wrap.clientWidth||innerWidth;H=wrap.clientHeight||innerHeight;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0)}
resize();addEventListener('resize',resize);
var msg=K.msg(wrap),hud=K.hud(wrap);K.btnFechar(wrap,fechar);
var PG=K.prog(api,'minigolf'),S=PG.get()||{recorde:null,jogos:0};
var BURACOS=[
 {par:2,bola:[.15,.8],buraco:[.85,.2],paredes:[[.45,.35,.05,.4]],agua:[],areia:[[.6,.7,.16,.12]]},
 {par:3,bola:[.12,.5],buraco:[.88,.5],paredes:[[.35,.1,.05,.55],[.62,.4,.05,.55]],agua:[[.48,.78,.14,.14]],areia:[]},
 {par:3,bola:[.15,.85],buraco:[.82,.15],paredes:[[.3,.55,.4,.05],[.55,.25,.4,.05]],agua:[],areia:[[.68,.62,.18,.14]]},
 {par:2,bola:[.5,.88],buraco:[.5,.12],paredes:[[.2,.45,.25,.05],[.58,.45,.25,.05]],agua:[[.42,.55,.16,.12]],areia:[]},
 {par:4,bola:[.1,.9],buraco:[.9,.1],paredes:[[.25,.2,.05,.5],[.5,.35,.05,.5],[.72,.1,.05,.5]],agua:[[.38,.82,.16,.12]],areia:[[.8,.7,.15,.13]]},
 {par:3,bola:[.85,.85],buraco:[.15,.15],paredes:[[.45,.45,.12,.12]],agua:[[.3,.65,.18,.14],[.62,.25,.18,.14]],areia:[]},
 {par:3,bola:[.12,.2],buraco:[.88,.8],paredes:[[.4,.0,.05,.6],[.65,.4,.05,.6]],agua:[],areia:[[.5,.75,.2,.15]]},
 {par:4,bola:[.5,.9],buraco:[.5,.1],paredes:[[.15,.3,.3,.05],[.58,.55,.3,.05],[.15,.75,.3,.05]],agua:[[.72,.2,.16,.12]],areia:[[.15,.55,.15,.12]]},
 {par:3,bola:[.1,.5],buraco:[.9,.5],paredes:[[.3,.25,.05,.5],[.5,.1,.05,.35],[.5,.58,.05,.35],[.72,.25,.05,.5]],agua:[[.42,.82,.16,.12]],areia:[[.6,.12,.15,.12]]}
];
var G=null,drag=null;
function campo(){var m=Math.min(W,H)*.06;return{x:m,y:H*.14,w:W-2*m,h:H*.78}}
function novoJogo(){G={buraco:0,tacadas:0,total:0,par:0};carrega()}
function carrega(){var b=BURACOS[G.buraco];G.b=b;G.bx=b.bola[0];G.by=b.bola[1];G.vx=0;G.vy=0;G.tacadas=0;G.par+=b.par;G.movendo=false;G.inicio=[G.bx,G.by];
 hud(['⛳ Buraco '+(G.buraco+1)+'/9','Par '+b.par,'Tacadas '+G.tacadas,'Total '+G.total])}
function menu(){var el=document.createElement('div');el.className='qzl';
 el.innerHTML='<div class="box"><h2>⛳ Mini Golf 3D</h2><p>9 buracos originais com paredes, 💧 água e 🏖️ areia. <b>Puxe para trás e solte</b> para tacar — quanto mais puxar, mais forte!</p><p>'+(S.recorde?'🏆 Seu recorde: <b>'+S.recorde+' tacadas</b>':'Sem recorde ainda — seja o primeiro!')+'</p><div class="row"><button class="g" id="mgGo">▶ Jogar</button></div></div>';
 wrap.appendChild(el);el.querySelector('#mgGo').onclick=function(){el.remove();novoJogo()}}
function fimBuraco(){G.total+=G.tacadas;var d=G.tacadas-G.b.par;
 msg(d<0?'🎉 Abaixo do par!':d===0?'✅ No par!':'Buraco em '+G.tacadas+' tacadas',1600);K.beep(990,.2,'triangle',.05);
 setTimeout(function(){if(fechado)return;G.buraco++;if(G.buraco>=9)fimJogo();else carrega()},1300)}
function fimJogo(){S.jogos++;if(!S.recorde||G.total<S.recorde)S.recorde=G.total;PG.set(S);
 try{api.gain(Math.max(10,60-G.total),3)}catch(e){}
 var el=document.createElement('div');el.className='qzl';
 el.innerHTML='<div class="box"><h2>🏆 Fim do percurso!</h2><p>Total: <b>'+G.total+' tacadas</b> (par '+G.par+')<br>Recorde: '+S.recorde+'</p><div class="row"><button class="g" id="mgAgain">↻ Jogar de novo</button></div></div>';
 wrap.appendChild(el);el.querySelector('#mgAgain').onclick=function(){el.remove();novoJogo()}}
cv.addEventListener('pointerdown',function(e){if(G&&!G.movendo)drag={x:e.clientX,y:e.clientY,dx:0,dy:0}});
cv.addEventListener('pointermove',function(e){if(drag){drag.dx=e.clientX-drag.x;drag.dy=e.clientY-drag.y}});
cv.addEventListener('pointerup',function(){if(!drag||!G)return;var c=campo();
 var vx=-drag.dx/c.w*2.6,vy=-drag.dy/c.h*2.6;drag=null;
 if(Math.hypot(vx,vy)<.04)return;G.vx=vx;G.vy=vy;G.movendo=true;G.tacadas++;G.inicio=[G.bx,G.by];
 hud(['⛳ Buraco '+(G.buraco+1)+'/9','Par '+G.b.par,'Tacadas '+G.tacadas,'Total '+G.total]);K.beep(700,.08,'square',.04)});
function fechar(){if(fechado)return;fechado=true;cancelAnimationFrame(raf);removeEventListener('resize',resize);if(wrap.parentNode)wrap.parentNode.removeChild(wrap);if(api.onClose)api.onClose()}
addEventListener('keydown',function(e){if(e.key==='Escape'&&!fechado)fechar()});
function desenha(){
 var g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#7dd3fc');g.addColorStop(.35,'#bbf7d0');g.addColorStop(1,'#166534');
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#fde047';ctx.beginPath();ctx.arc(W*.88,54,30,0,7);ctx.fill();
 ctx.fillStyle='rgba(255,255,255,.9)';[[.15,46],[.45,34]].forEach(function(n){ctx.beginPath();ctx.ellipse(W*n[0],n[1],52,18,0,0,7);ctx.fill()});
 if(!G)return;var c=campo(),b=G.b;
 // sombra/profundidade do campo
 ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.roundRect(c.x+10,c.y+16,c.w,c.h,26);ctx.fill();
 var fg=ctx.createLinearGradient(c.x,c.y,c.x,c.y+c.h);fg.addColorStop(0,'#4ade80');fg.addColorStop(1,'#16a34a');
 ctx.fillStyle=fg;ctx.beginPath();ctx.roundRect(c.x,c.y,c.w,c.h,26);ctx.fill();
 ctx.save();ctx.beginPath();ctx.roundRect(c.x,c.y,c.w,c.h,26);ctx.clip();
 for(var i=0;i<8;i++){ctx.fillStyle=i%2?'rgba(255,255,255,.07)':'rgba(0,0,0,.05)';ctx.fillRect(c.x+i*c.w/8,c.y,c.w/8,c.h)}
 b.areia.forEach(function(a){ctx.fillStyle='#fde68a';ctx.beginPath();ctx.ellipse(c.x+(a[0]+a[2]/2)*c.w,c.y+(a[1]+a[3]/2)*c.h,a[2]*c.w/2,a[3]*c.h/2,0,0,7);ctx.fill()});
 b.agua.forEach(function(a){ctx.fillStyle='#38bdf8';ctx.beginPath();ctx.ellipse(c.x+(a[0]+a[2]/2)*c.w,c.y+(a[1]+a[3]/2)*c.h,a[2]*c.w/2,a[3]*c.h/2,0,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.5)';ctx.font='16px serif';ctx.fillText('💧',c.x+(a[0]+a[2]/2)*c.w,c.y+(a[1]+a[3]/2)*c.h)});
 b.paredes.forEach(function(p){var x=c.x+p[0]*c.w,y=c.y+p[1]*c.h,w=p[2]*c.w,h=p[3]*c.h;
  ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(x+5,y+8,w,h);
  ctx.fillStyle='#b45309';ctx.fillRect(x,y,w,h);ctx.fillStyle='#d97706';ctx.fillRect(x,y,w,Math.min(10,h));});
 // buraco + bandeira
 var hx=c.x+b.buraco[0]*c.w,hy=c.y+b.buraco[1]*c.h;
 ctx.fillStyle='#052e16';ctx.beginPath();ctx.ellipse(hx,hy,15,10,0,0,7);ctx.fill();
 ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(hx,hy-58);ctx.stroke();
 ctx.fillStyle='#dc2626';ctx.beginPath();ctx.moveTo(hx,hy-58);ctx.lineTo(hx+34,hy-48);ctx.lineTo(hx,hy-38);ctx.fill();
 // mira
 var bx=c.x+G.bx*c.w,by=c.y+G.by*c.h;
 if(drag&&(drag.dx||drag.dy)){ctx.setLineDash([7,7]);ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(bx-drag.dx*1.6,by-drag.dy*1.6);ctx.stroke();ctx.setLineDash([])}
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(bx+3,by+7,13,6,0,0,7);ctx.fill();
 var bg=ctx.createRadialGradient(bx-4,by-5,2,bx,by,14);bg.addColorStop(0,'#fff');bg.addColorStop(1,'#cbd5e1');
 ctx.fillStyle=bg;ctx.beginPath();ctx.arc(bx,by,13,0,7);ctx.fill();
 ctx.restore();
 ctx.strokeStyle='#14532d';ctx.lineWidth=5;ctx.beginPath();ctx.roundRect(c.x,c.y,c.w,c.h,26);ctx.stroke();
}
function dentro(x,y,r){return x>=r[0]&&x<=r[0]+r[2]&&y>=r[1]&&y<=r[1]+r[3]}
function loop(t){if(fechado)return;raf=requestAnimationFrame(loop);var dt=Math.min(.033,(t-last)/1000||.016);last=t;
 if(G&&G.movendo){var b=G.b;
  var atrito=b.areia.some(function(a){return dentro(G.bx,G.by,a)})?2.6:.85;
  G.bx+=G.vx*dt;G.by+=G.vy*dt;var f=Math.pow(.35,dt*atrito);G.vx*=f;G.vy*=f;
  if(G.bx<.02||G.bx>.98){G.vx*=-.75;G.bx=Math.max(.02,Math.min(.98,G.bx))}
  if(G.by<.02||G.by>.98){G.vy*=-.75;G.by=Math.max(.02,Math.min(.98,G.by))}
  b.paredes.forEach(function(p){if(dentro(G.bx,G.by,p)){var dxl=G.bx-p[0],dxr=p[0]+p[2]-G.bx,dyt=G.by-p[1],dyb=p[1]+p[3]-G.by,m=Math.min(dxl,dxr,dyt,dyb);
   if(m===dxl||m===dxr)G.vx*=-.75;else G.vy*=-.75;G.bx+=G.vx*dt*2;G.by+=G.vy*dt*2;K.beep(420,.05,'square',.03)}});
  if(b.agua.some(function(a){return dentro(G.bx,G.by,a)})){msg('💧 Água! +1 tacada, volta ao início da tacada',1500);G.tacadas++;G.bx=G.inicio[0];G.by=G.inicio[1];G.vx=G.vy=0;G.movendo=false;
   hud(['⛳ Buraco '+(G.buraco+1)+'/9','Par '+b.par,'Tacadas '+G.tacadas,'Total '+G.total]);}
  var dh=Math.hypot(G.bx-b.buraco[0],(G.by-b.buraco[1])*.8),vel=Math.hypot(G.vx,G.vy);
  if(dh<.028&&vel<.55){G.movendo=false;G.bx=b.buraco[0];G.by=b.buraco[1];fimBuraco()}
  else if(vel<.015){G.movendo=false;G.vx=G.vy=0}
 }
 desenha();}
menu();raf=requestAnimationFrame(loop);
}};})();
