/* RobIox — Carrinho Estilingue 🚗🪃 : carrinho miniatura lançado por estilingue num quarto gigante.
   Puxe e solte, colete moedas, desvie/voe sobre objetos enormes, melhore estilingue/velocidade/controle.
   Original, sem propaganda. Progresso salvo na conta (RBX_QZKIT.prog) + localStorage. */
(function(){
window.RBX_JOGOS=window.RBX_JOGOS||{};window.RBX_NOVO='estilingue';
window.RBX_JOGOS.estilingue={nome:'Carrinho Estilingue 🚗',icone:'🚗',destaque:true,servidor:true,
desc:'Puxe o estilingue, lance o carrinho pelo quarto gigante, colete moedas e vá o mais longe!',
start:function(api){
var K=window.RBX_QZKIT;if(!K){try{api.say('Carregando…',1500)}catch(e){}if(api.onClose)api.onClose();return}
var wrap=K.wrap(),cv=document.createElement('canvas');cv.className='qzc';wrap.appendChild(cv);
var ctx=cv.getContext('2d'),W=0,H=0,fechado=false,raf=0,last=0;
function resize(){var d=Math.min(devicePixelRatio||1,2);W=wrap.clientWidth||innerWidth;H=wrap.clientHeight||innerHeight;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0)}
resize();addEventListener('resize',resize);
var msg=K.msg(wrap),hud=K.hud(wrap);K.btnFechar(wrap,fechar);
var PG=K.prog(api,'estilingue'),S=PG.get()||{moedas:0,recorde:0,est:1,vel:1,ctrl:1};
function save(){PG.set(S)}
var G=null,drag=null;
function novo(){G={x:0,y:0,vx:0,vy:0,ang:0,estado:'mira',dist:0,moedas:0,cam:0,tempo:0,coins:[],objs:[]};
 for(var i=0;i<220;i++)G.coins.push({x:120+i*90+Math.random()*40,y:-(30+Math.random()*180),pega:false});
 var tipos=['📚 Livro','☕ Caneca','✏️ Lápis','📏 Régua','🧦 Meia','🍎 Maçã','🎲 Dado','📱 Celular'];
 for(var j=0;j<90;j++)G.objs.push({x:500+j*420+Math.random()*200,t:tipos[j%tipos.length],h:60+Math.random()*110,w:70+Math.random()*80});
 hud(['🪙 '+S.moedas,'🏆 Recorde '+Math.round(S.recorde)+' m','Puxe e solte!'])}
function custo(n){return 20*n*n}
function menu(){
 var el=document.createElement('div');el.className='qzl';el.id='estMenu';
 el.innerHTML='<div class="box"><h2>🚗 Carrinho Estilingue</h2><p>Você é um carrinho <b>miniatura</b> num quarto gigante! <b>Puxe para trás e solte</b> para voar. Colete 🪙, pule nos objetos enormes e vá o mais longe possível.</p><p>🪙 <b>'+S.moedas+'</b> · 🏆 Recorde: <b>'+Math.round(S.recorde)+' m</b></p><div class="row"><button class="g" data-a="jogar">▶ Lançar!</button></div><div class="row">'
 +'<button data-a="est">🪃 Estilingue nv.'+S.est+' ('+custo(S.est)+'🪙)</button><button data-a="vel">🚀 Velocidade nv.'+S.vel+' ('+custo(S.vel)+'🪙)</button><button data-a="ctrl">🎮 Controle nv.'+S.ctrl+' ('+custo(S.ctrl)+'🪙)</button></div><p><small>Durante o voo: toque/segure para planar e controlar.</small></p></div>';
 wrap.appendChild(el);
 el.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var a=b.dataset.a;
  if(a==='jogar'){el.remove();novo();return}
  if(S.moedas>=custo(S[a])){S.moedas-=custo(S[a]);S[a]++;save();K.beep(880,.15,'triangle',.05)}else msg('Moedas insuficientes 🪙',1200);
  el.remove();menu();});
}
function fim(){
 var d=G.dist;S.moedas+=G.moedas;if(d>S.recorde)S.recorde=d;save();
 try{api.gain(Math.min(50,Math.round(d/20)),2)}catch(e){}
 var el=document.createElement('div');el.className='qzl';
 el.innerHTML='<div class="box"><h2>🏁 '+Math.round(d)+' metros!</h2><p>🪙 +'+G.moedas+' moedas · Recorde: '+Math.round(S.recorde)+' m</p><div class="row"><button class="g" data-a="de novo">↻ De novo</button><button data-a="menu">Melhorias</button></div></div>';
 wrap.appendChild(el);
 el.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;el.remove();if(b.dataset.a==='menu')menu();else novo();});
}
cv.addEventListener('pointerdown',function(e){if(!G)return;drag={x:e.clientX,y:e.clientY};if(G.estado==='voo')G.planando=true});
cv.addEventListener('pointermove',function(e){if(drag&&G&&G.estado==='mira'){drag.dx=e.clientX-drag.x;drag.dy=e.clientY-drag.y}});
cv.addEventListener('pointerup',function(e){if(!G)return;G.planando=false;
 if(G.estado==='mira'&&drag){var dx=Math.min(0,drag.dx||0),dy=Math.max(-160,Math.min(160,drag.dy||0));
  var p=(8+S.est*2.2);G.vx=-dx/14*p/8+6+S.vel*1.2;G.vy=dy/10-4;G.estado='voo';K.beep(520,.2,'sawtooth',.04);msg('🚀 Vai!',700)}
 drag=null});
function fechar(){if(fechado)return;fechado=true;cancelAnimationFrame(raf);removeEventListener('resize',resize);if(wrap.parentNode)wrap.parentNode.removeChild(wrap);if(api.onClose)api.onClose()}
addEventListener('keydown',function(e){if(e.key==='Escape'&&!fechado)fechar()});
function desenha(){
 var g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#fde68a');g.addColorStop(.6,'#fef3c7');g.addColorStop(1,'#d97706');
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 var chao=H*0.82,cam=G?G.cam:0;
 // parede / janela gigante
 ctx.fillStyle='#93c5fd';ctx.fillRect(W*0.65-((cam*0.2)%W),40,180,220);ctx.strokeStyle='#fff';ctx.lineWidth=10;ctx.strokeRect(W*0.65-((cam*0.2)%W),40,180,220);
 ctx.fillStyle='#b45309';ctx.fillRect(0,chao,W,H-chao);
 ctx.strokeStyle='rgba(0,0,0,.25)';for(var i=0;i<W;i+=90){ctx.beginPath();ctx.moveTo(i-((cam)%90),chao);ctx.lineTo(i-((cam)%90)-40,H);ctx.stroke()}
 if(!G)return;
 // objetos gigantes
 ctx.textAlign='center';
 G.objs.forEach(function(o){var x=o.x-cam;if(x<-200||x>W+200)return;
  ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(x,chao+8,o.w/2,12,0,0,7);ctx.fill();
  ctx.font=o.h+'px serif';ctx.fillText(o.t.split(' ')[0],x,chao-10);
  ctx.font='700 13px system-ui';ctx.fillStyle='#451a03';ctx.fillText(o.t.split(' ')[1],x,chao+24);});
 // moedas
 G.coins.forEach(function(c){if(c.pega)return;var x=c.x-cam,y=chao+c.y;if(x<-30||x>W+30)return;
  ctx.fillStyle='#facc15';ctx.beginPath();ctx.arc(x,y,13,0,7);ctx.fill();ctx.strokeStyle='#a16207';ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle='#a16207';ctx.font='900 14px system-ui';ctx.fillText('$',x,y+5);});
 // estilingue
 if(G.estado==='mira'){var sx=120,sy=chao-40;ctx.strokeStyle='#78350f';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(sx,chao);ctx.lineTo(sx,sy);ctx.moveTo(sx,sy);ctx.lineTo(sx-28,sy-42);ctx.moveTo(sx,sy);ctx.lineTo(sx+28,sy-42);ctx.stroke();
  if(drag&&drag.dx){ctx.strokeStyle='#dc2626';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(sx-28,sy-42);ctx.lineTo(sx+Math.min(0,drag.dx),sy-42+(drag.dy||0));ctx.lineTo(sx+28,sy-42);ctx.stroke();
   ctx.setLineDash([6,8]);ctx.strokeStyle='rgba(220,38,38,.7)';ctx.beginPath();ctx.moveTo(sx,sy-42);ctx.lineTo(sx-dx2(),sy-42-(drag.dy||0));ctx.stroke();ctx.setLineDash([])}}
 function dx2(){return Math.min(0,drag.dx||0)}
 // carrinho
 var cx=G.estado==='mira'?120+(drag?Math.min(0,drag.dx||0):0):W*0.32,cy=G.estado==='mira'?chao-82+(drag?(drag.dy||0):0):chao+G.y;
 ctx.save();ctx.translate(cx,cy);ctx.rotate(G.ang);
 ctx.fillStyle='rgba(0,0,0,.2)';ctx.beginPath();ctx.ellipse(0,34,44,8,0,0,7);ctx.fill();
 ctx.fillStyle='#dc2626';ctx.beginPath();ctx.roundRect(-42,-18,84,30,12);ctx.fill();
 ctx.fillStyle='#991b1b';ctx.beginPath();ctx.roundRect(-24,-38,48,26,10);ctx.fill();
 ctx.fillStyle='#bae6fd';ctx.fillRect(-18,-34,16,18);ctx.fillRect(4,-34,16,18);
 ctx.fillStyle='#fde047';ctx.beginPath();ctx.arc(40,-4,6,0,7);ctx.fill();
 [-26,26].forEach(function(wx){ctx.fillStyle='#111827';ctx.beginPath();ctx.arc(wx,14,13,0,7);ctx.fill();ctx.fillStyle='#e5e7eb';ctx.beginPath();ctx.arc(wx,14,6,0,7);ctx.fill()});
 ctx.restore();
 ctx.fillStyle='#451a03';ctx.font='900 20px system-ui';ctx.textAlign='left';
 ctx.fillText('📏 '+Math.round(G.dist)+' m   🪙 '+G.moedas,14,34);
}
function loop(t){if(fechado)return;raf=requestAnimationFrame(loop);var dt=Math.min(.033,(t-last)/1000||.016);last=t;
 if(G&&G.estado==='voo'){G.tempo+=dt;
  G.vy+=(G.planando?260:620)*dt; if(G.planando)G.vx+=S.ctrl*14*dt;
  G.vx*=Math.pow(.995,dt*60);G.x+=G.vx*dt*22;G.y+=G.vy*dt;
  var chaoY=-26;if(G.y>chaoY){G.y=chaoY;if(Math.abs(G.vy)>180){G.vy=-G.vy*.45;K.beep(300,.08,'square',.03)}else{G.vy=0;G.vx*=Math.pow(.92,dt*60)}}
  G.ang=Math.max(-.6,Math.min(.6,G.vy/700));G.dist=G.x/22;G.cam=Math.max(0,G.x-W*0.32);
  G.coins.forEach(function(c){if(!c.pega&&Math.abs(c.x-G.x)<46&&Math.abs(c.y-G.y)<56){c.pega=true;G.moedas++;K.beep(1320,.07,'triangle',.03)}});
  G.objs.forEach(function(o){if(Math.abs(o.x-G.x)<o.w/2&&G.y>-o.h&&G.vy>0){G.vy=-420-S.vel*30;G.vx+=4;msg('💥 Quicou no '+o.t+'!',800);K.beep(660,.12,'triangle',.05)}});
  hud(['📏 '+Math.round(G.dist)+' m','🪙 '+G.moedas,'🏆 '+Math.round(S.recorde)+' m']);
  if(G.vx<1.2&&G.y>=chaoY-1&&G.tempo>2){G.estado='fim';fim()}
 }
 desenha();}
menu();raf=requestAnimationFrame(loop);
}};})();
