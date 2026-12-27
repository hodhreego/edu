/* Potinho igual ao RobIox nas atividades de alfabetização (9999, 9998, 9997).
   Saldo = MESMA conta do aluno no RobIox: chave robiox_v2_<login>, campo coins
   (login salvo edu_sess/edu_login). Sem saldo duplicado: div32_moedas só é usado
   sem login; ao logar, o saldo antigo migra 1x para a conta e a chave antiga zera.
   Moedas grandes, metade da velocidade, cobrinha uma atrás da outra até o pote. */
(function(){
 var MI=['m1','m50','m25','m10','m5'];
 function login(){try{var s=JSON.parse(localStorage.getItem('edu_sess')||'null');if(s&&s.login&&(!s.exp||s.exp>Date.now()))return s.login}catch(e){}
  try{return localStorage.getItem('edu_login')||''}catch(e){return ''}}
 function chave(){var l=login();return l?'robiox_v2_'+l:null}
 function ler(){var k=chave();
  if(k){try{var st=JSON.parse(localStorage.getItem(k)||'{}');return{st:st,tot:+st.coins||0}}catch(e){return{st:{},tot:0}}}
  try{return{st:null,tot:parseInt(localStorage.getItem('div32_moedas'))||0}}catch(e){return{st:null,tot:0}}}
 var tot=ler().tot;
 /* migração 1x do saldo antigo (div32_moedas) para a conta, sem duplicar */
 (function(){var k=chave();if(!k)return;var antigo=0;
  try{antigo=parseInt(localStorage.getItem('div32_moedas'))||0}catch(e){}
  if(antigo>0){var r=ler();r.st.coins=(+r.st.coins||0)+antigo;
   if(r.st.stat)r.st.stat.ganhas=(+r.st.stat.ganhas||0)+antigo;
   r.st._ts=Date.now();
   try{localStorage.setItem(k,JSON.stringify(r.st));localStorage.setItem('div32_moedas','0')}catch(e){}
   tot=r.st.coins;nuvem(r.st)}})();
 function nuvem(st){var l=login();if(!l||!window.EDU_ENDPOINT)return;
  try{fetch(window.EDU_ENDPOINT,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain'},
   body:JSON.stringify({acao:'rbxsave',login:l,ts:st._ts||Date.now(),st:st}),keepalive:true})}catch(e){}
  try{var s=JSON.parse(localStorage.getItem('edu_sess')||'null');
   if(window.EDU_AUTH&&s&&s.t){var sj=JSON.stringify(st);
    if(sj.length<=40000)EDU_AUTH.api('nuvemsalvar',{login:l,t:s.t,k:'rbx',ts:st._ts||Date.now(),v:sj},{post:true,keepalive:true,tentativas:2})}}catch(e){}}
 function gravar(n){var k=chave();
  if(k){var r=ler();r.st.coins=Math.max(0,(+r.st.coins||0)+n);
   if(n>0&&r.st.stat)r.st.stat.ganhas=(+r.st.stat.ganhas||0)+n;
   r.st._ts=Date.now();tot=r.st.coins;
   try{localStorage.setItem(k,JSON.stringify(r.st))}catch(e){}
   nuvem(r.st)}
  else{tot=Math.max(0,tot+n);try{localStorage.setItem('div32_moedas',tot)}catch(e){}}
  return tot}
 var w=document.createElement('div');w.id='alf-pote-w';w.style.cssText='position:relative;height:0;z-index:60';
 w.innerHTML='<style>#alf-pote{position:fixed;right:8px;top:62px;width:78px;height:92px;z-index:60;pointer-events:none;filter:drop-shadow(0 3px 5px #0004)}#alf-pote svg{position:absolute;inset:0;width:100%;height:100%}#alf-pote .cs{position:absolute;left:12px;right:12px;bottom:10px;height:44px;overflow:hidden}#alf-pote .cs i{position:absolute;width:24px;height:24px;border-radius:50%;background-size:cover;border:1px solid #0005}#alf-pote .n{position:absolute;left:50%;bottom:-8px;transform:translateX(-50%);background:#ffd24d;color:#16213a;border:2px solid #b07a00;border-radius:99px;padding:0 9px;font:900 17px Arial,sans-serif;white-space:nowrap}#alf-pote.pop{animation:alfpop .5s}@keyframes alfpop{40%{transform:scale(1.25) rotate(-6deg)}}.alf-fc{position:fixed;left:0;top:0;width:96px;height:96px;border-radius:50%;background-size:cover;border:2px solid #0006;box-shadow:0 3px 8px #0005;pointer-events:none;z-index:70}</style><div id="alf-pote" aria-label="Potinho de moedas"><svg viewBox="0 0 60 70"><rect x="12" y="2" width="36" height="9" rx="3" fill="#8b5e34" stroke="#5a3a1a" stroke-width="1.5"/><path d="M14 11h32l5 8v40q0 8-8 8H17q-8 0-8-8V19z" fill="#dff3ff" fill-opacity=".55" stroke="#5a86a8" stroke-width="2"/></svg><div class="cs"></div><span class="n">0</span></div>';
 function ins(){document.body.insertBefore(w,document.body.firstChild);fill()}
 function fill(){tot=ler().tot;var cs=w.querySelector('.cs');if(!cs)return;var n=Math.min(18,Math.floor(tot/2)),h='';for(var i=0;i<n;i++)h+='<i style="left:'+((i*13)%34)+'px;bottom:'+(Math.floor(i/3)*5)+'px;background-image:url(img/aula47/'+MI[(i*7+2)%5]+'.webp)"></i>';cs.innerHTML=h;w.querySelector('.n').textContent=tot}
 function pop(){var p=document.getElementById('alf-pote');if(!p)return;p.classList.remove('pop');void p.offsetWidth;p.classList.add('pop')}
 function voar(n,x0,y0){
  var p=document.getElementById('alf-pote');if(!p)return;var r=p.getBoundingClientRect(),tx=r.left+r.width/2-48,ty=r.top+r.height/2-48;
  x0=x0==null?innerWidth/2-48:x0-48;y0=y0==null?innerHeight/2-48:y0-48;var done=0;n=Math.min(8,Math.max(1,n));
  var dx=tx-x0,dy=ty-y0,len=Math.hypot(dx,dy)||1,px=-dy/len,py=dx/len;
  for(var i=0;i<n;i++)(function(i){var el=document.createElement('div');el.className='alf-fc';el.style.backgroundImage='url(img/aula47/'+MI[Math.floor(Math.random()*5)]+'.webp)';w.appendChild(el);
   var frames=[],passos=16;
   for(var k=0;k<=passos;k++){var u=k/passos;
    var onda=Math.sin(u*Math.PI*4+i*0.9)*Math.min(90,len*0.22)*(1-u*0.65);
    var cx=x0+dx*u+px*onda,cy=y0+dy*u+py*onda-Math.sin(u*Math.PI)*36;
    var esc=u<0.12?0.3+u*7:1.15-(u-0.12)*0.85;
    frames.push({transform:'translate('+cx+'px,'+cy+'px) scale('+esc.toFixed(3)+')',opacity:u<0.06?u/0.06:1,offset:u})}
   var a=el.animate(frames,{duration:2600,delay:i*320,easing:'ease-in-out',fill:'both'});
   a.onfinish=function(){el.remove();done++;if(done===n){fill();pop()}}})(i)}
 window.ALF_POTE={sync:function(){fill()},voar:voar,saldo:function(){return ler().tot},
  ganhar:function(n,x,y){gravar(n);voar(Math.abs(n),x,y)}};
 if(document.body)ins();else addEventListener('DOMContentLoaded',ins);
})();
