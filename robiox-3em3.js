/* RobIox — congratulações de 3 em 3 (pedido do Rodrigo, 2026-12-22)
   A cada 3 acertos/fases da sessão: aviso bonito de "parte completada".
   Nas potências de 3 (3, 9, 27, 81, 243...): parabéns dourado mais elaborado,
   com raios de luz, troféu desenhado e confete em camadas.
   Camada compartilhada: observa o contador central da conta
   (stat.correct salvo em localStorage pelos jogos via ctx.gain/onRight),
   sem zerar nem alterar progresso, login ou salvamento.
   API para jogos futuros: RBX_3EM3.acertou(n), RBX_3EM3.fase(), RBX_3EM3.teste(n). */
(function(){
'use strict';
if(window.RBX_3EM3)return;
var base=null,conta=0,ultimoMarco=0,fila=[],mostrando=false,timer=0;
function ehPotencia3(n){if(n<3)return false;while(n%3===0)n/=3;return n===1}
function leve(){try{if(localStorage.getItem('edu_qualidade')==='leve')return true}catch(e){}
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return true;
  return (navigator.hardwareConcurrency||4)<=2||(navigator.deviceMemory||4)<=2}
function lerTotal(){
  try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);
    if(k&&k.indexOf('robiox_v2')===0){var st=JSON.parse(localStorage.getItem(k)||'{}');
      if(st&&st.stat&&typeof st.stat.correct==='number')return st.stat.correct}}}catch(e){}
  return null}
/* Troféu e estrela desenhados em SVG (sem imagens de terceiros) */
var SVG_TROFEU='<svg viewBox="0 0 64 64" aria-hidden="true"><defs>'+
  '<linearGradient id="rbx3ouro" x1="0" y1="0" x2="0" y2="1">'+
  '<stop offset="0" stop-color="#fff7cc"/><stop offset=".45" stop-color="#facc15"/>'+
  '<stop offset="1" stop-color="#b45309"/></linearGradient></defs>'+
  '<path d="M14 8h36v10c0 12-8 20-18 20S14 30 14 18z" fill="url(#rbx3ouro)" stroke="#92400e" stroke-width="2"/>'+
  '<path d="M14 12H6c0 10 5 16 12 17M50 12h8c0 10-5 16-12 17" fill="none" stroke="#d97706" stroke-width="4" stroke-linecap="round"/>'+
  '<path d="M32 16l2.6 5.3 5.9.9-4.3 4.1 1 5.8L32 29.4l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" fill="#fffbeb" stroke="#b45309"/>'+
  '<rect x="28" y="38" width="8" height="8" fill="#d97706"/>'+
  '<rect x="20" y="46" width="24" height="6" rx="2" fill="#92400e"/>'+
  '<rect x="16" y="52" width="32" height="6" rx="2" fill="#78350f"/></svg>';
function svgEstrela(cor,tam){
  return '<svg viewBox="0 0 24 24" width="'+tam+'" height="'+tam+'" aria-hidden="true">'+
  '<path d="M12 1.8l3.1 6.4 7 .9-5.1 4.9 1.3 7L12 17.7 5.7 21l1.3-7L1.9 9.1l7-.9z" '+
  'fill="'+cor+'" stroke="rgba(0,0,0,.18)" stroke-width="1"/></svg>'}
function css(){
  if(document.getElementById('rbx3css'))return;
  var s=document.createElement('style');s.id='rbx3css';
  s.textContent=
  '#rbx3{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 12px);z-index:2147483600;'+
  'width:min(92vw,580px);text-align:center;color:#fff;font-family:Nunito,Arial,sans-serif;cursor:pointer;'+
  'opacity:0;visibility:hidden;transform:translate(-50%,-46%) scale(.72);pointer-events:none;'+
  'transition:opacity .35s ease,transform .55s cubic-bezier(.18,1.55,.35,1),visibility 0s linear .6s}'+
  '#rbx3.on{opacity:1;visibility:visible;transform:translate(-50%,0) scale(1);pointer-events:auto;transition:opacity .35s ease,transform .55s cubic-bezier(.18,1.55,.35,1)}'+
  '#rbx3 .raios{position:absolute;left:50%;top:50%;width:150vmax;height:150vmax;'+
  'transform:translate(-50%,-50%);border-radius:50%;pointer-events:none;opacity:0;'+
  'background:repeating-conic-gradient(from 0deg,rgba(250,204,21,.34) 0 7deg,transparent 7deg 16deg);'+
  '-webkit-mask-image:radial-gradient(circle,#000 0 26%,transparent 58%);'+
  'mask-image:radial-gradient(circle,#000 0 26%,transparent 58%)}'+
  '#rbx3.pot.on .raios{opacity:1;animation:rbx3gira 9s linear infinite}'+
  '@keyframes rbx3gira{to{transform:translate(-50%,-50%) rotate(360deg)}}'+
  '#rbx3 .cartao{position:relative;overflow:hidden;border-radius:24px;padding:16px 26px 18px;'+
  'background:linear-gradient(135deg,#1d4ed8,#7c3aed 52%,#db2777);'+
  'border:3px solid rgba(255,255,255,.95);'+
  'box-shadow:0 18px 48px rgba(30,27,75,.5),inset 0 2px 0 rgba(255,255,255,.55),inset 0 -10px 24px rgba(0,0,0,.22)}'+
  '#rbx3.on .cartao{animation:rbx3flutua 2.4s ease-in-out .55s infinite}'+
  '@keyframes rbx3flutua{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}'+
  '#rbx3 .brilho{position:absolute;inset:0;pointer-events:none;'+
  'background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.5) 47%,rgba(255,255,255,.08) 56%,transparent 70%);'+
  'transform:translateX(-130%)}'+
  '#rbx3.on .brilho{animation:rbx3brilho 1.5s ease .25s 2}'+
  '@keyframes rbx3brilho{to{transform:translateX(130%)}}'+
  '#rbx3 .halo{position:absolute;left:50%;top:-46%;width:130%;height:110%;transform:translateX(-50%);'+
  'background:radial-gradient(ellipse,rgba(255,255,255,.42),transparent 65%);pointer-events:none}'+
  '#rbx3 .trofeu{display:none;width:clamp(58px,15vw,86px);margin:0 auto 2px;'+
  'filter:drop-shadow(0 6px 10px rgba(120,53,15,.45))}'+
  '#rbx3 .trofeu svg{width:100%;height:auto;display:block}'+
  '#rbx3.pot .trofeu{display:block;animation:rbx3pula .8s cubic-bezier(.2,1.8,.4,1) both}'+
  '@keyframes rbx3pula{0%{transform:scale(.3) rotate(-14deg)}60%{transform:scale(1.18) rotate(5deg)}100%{transform:scale(1)}}'+
  '#rbx3 .estrelas{display:flex;justify-content:center;gap:8px;margin-bottom:2px}'+
  '#rbx3 .estrelas svg{filter:drop-shadow(0 2px 3px rgba(0,0,0,.3));animation:rbx3estrela .7s cubic-bezier(.2,1.8,.4,1) both}'+
  '#rbx3 .estrelas svg:nth-child(2){animation-delay:.1s}#rbx3 .estrelas svg:nth-child(3){animation-delay:.2s}'+
  '@keyframes rbx3estrela{from{transform:scale(0) rotate(-50deg)}to{transform:scale(1) rotate(0)}}'+
  '#rbx3 .t{font-weight:900;font-size:clamp(22px,5.4vw,34px);line-height:1.12;letter-spacing:.2px;'+
  'text-shadow:0 2px 0 rgba(0,0,0,.28),0 0 18px rgba(255,255,255,.35)}'+
  '#rbx3 .marco{display:inline-block;margin-top:7px;padding:4px 18px;border-radius:999px;'+
  'background:rgba(255,255,255,.96);color:#6d28d9;font-weight:900;'+
  'font-size:clamp(19px,4.8vw,28px);line-height:1.25;box-shadow:0 4px 14px rgba(0,0,0,.25)}'+
  '#rbx3 .s{font-weight:800;font-size:clamp(15px,3.8vw,20px);line-height:1.3;opacity:.98;margin-top:7px;'+
  'text-shadow:0 1px 2px rgba(0,0,0,.3)}'+
  '#rbx3.pot{width:min(94vw,640px)}'+
  '#rbx3.pot .cartao{padding:20px 32px 22px;border-radius:30px;color:#451a03;'+
  'background:linear-gradient(150deg,#92400e,#d97706 22%,#facc15 46%,#fef08a 52%,#f59e0b 72%,#b45309);'+
  'border-color:#fff7d6;box-shadow:0 22px 60px rgba(146,64,14,.6),0 0 0 6px rgba(250,204,21,.35),'+
  'inset 0 2px 0 rgba(255,255,255,.8),inset 0 -12px 26px rgba(120,53,15,.35)}'+
  '#rbx3.pot .t{font-size:clamp(30px,7.6vw,50px);color:#451a03;'+
  'text-shadow:0 2px 0 rgba(255,251,235,.75),0 0 24px rgba(255,255,255,.55)}'+
  '#rbx3.pot .marco{background:#451a03;color:#fde047;font-size:clamp(22px,5.6vw,34px);padding:5px 24px}'+
  '#rbx3.pot .s{font-size:clamp(17px,4.4vw,24px);text-shadow:0 1px 0 rgba(255,251,235,.6)}'+
  '.rbx3conf{position:fixed;top:-5vh;z-index:2147483599;pointer-events:none;will-change:transform;'+
  'animation:rbx3cai linear forwards}'+
  '@keyframes rbx3cai{0%{transform:translate3d(0,-6vh,0) rotate(0)}'+
  '70%{opacity:1}100%{transform:translate3d(var(--dx,0),114vh,0) rotate(var(--giro,540deg));opacity:.1}}'+
  '@media (prefers-reduced-motion: reduce){#rbx3{transition:opacity .2s}#rbx3.on .cartao,#rbx3.pot.on .raios,'+
  '#rbx3 .estrelas svg,#rbx3.pot .trofeu{animation:none}.rbx3conf{display:none}}';
  document.head.appendChild(s)}
function confete(n,pot){
  var fraco=leve();
  if(fraco)n=Math.min(n,10);
  var cores=pot?['#facc15','#f59e0b','#fff7cc','#ffffff','#fde047','#fb923c']
               :['#38bdf8','#a78bfa','#f472b6','#facc15','#4ade80','#ffffff'];
  var formas=['50%','3px','50% 0 50% 0','2px'];
  function onda(qtd,atraso){
    for(var i=0;i<qtd;i++){var d=document.createElement('div');d.className='rbx3conf';
      var tam=7+Math.random()*9;
      d.style.left=(Math.random()*97)+'vw';
      d.style.width=tam+'px';d.style.height=(tam*(Math.random()<.4?2.1:1))+'px';
      d.style.background=cores[i%cores.length];
      d.style.borderRadius=formas[i%formas.length];
      d.style.boxShadow='0 1px 3px rgba(0,0,0,.25)';
      d.style.setProperty('--dx',((Math.random()*26)-13)+'vw');
      d.style.setProperty('--giro',(360+Math.random()*540)+'deg');
      d.style.animationDuration=(1.9+Math.random()*1.7)+'s';
      d.style.animationDelay=(atraso+Math.random()*.45)+'s';
      document.body.appendChild(d);
      (function(el){setTimeout(function(){el.remove()},4600)})(d)}}
  onda(n,0);
  if(pot&&!fraco)setTimeout(function(){onda(Math.round(n*.65),0)},520)}
function som(pot){
  try{if(localStorage.getItem('edu_mudo')==='1'||localStorage.getItem('edu_som')==='0')return}catch(e){}
  try{var A=som.a||(som.a=new(window.AudioContext||window.webkitAudioContext)());
    if(A.state==='suspended')A.resume();
    var notas=pot?[523,659,784,1047,784,1047,1319,1568]:[784,988,1175];
    notas.forEach(function(f,i){
      var t=A.currentTime+i*(pot?.12:.1);
      [f,f*2].forEach(function(fr,j){
        var o=A.createOscillator(),g=A.createGain();
        o.type=j?'sine':'triangle';o.frequency.value=fr;
        g.gain.setValueAtTime(j?.016:.055,t);
        g.gain.exponentialRampToValueAtTime(.0001,t+.42);
        o.connect(g);g.connect(A.destination);o.start(t);o.stop(t+.46)})});
    if(pot)[523,659,784,1047].forEach(function(f){
      var t=A.currentTime+notas.length*.12,o=A.createOscillator(),g=A.createGain();
      o.type='triangle';o.frequency.value=f;
      g.gain.setValueAtTime(.04,t);g.gain.exponentialRampToValueAtTime(.0001,t+.7);
      o.connect(g);g.connect(A.destination);o.start(t);o.stop(t+.74)})}catch(e){}}
function mostrar(n){
  css();
  var pot=ehPotencia3(n),el=document.getElementById('rbx3');
  if(!el){el=document.createElement('div');el.id='rbx3';el.setAttribute('role','status');
    el.onclick=function(){esconder()};document.body.appendChild(el)}
  el.className=pot?'pot':'';
  var estrelas='<div class="estrelas">'+svgEstrela('#fde047',30)+svgEstrela('#ffffff',38)+svgEstrela('#fde047',30)+'</div>';
  el.innerHTML='<div class="raios"></div><div class="cartao"><div class="halo"></div><div class="brilho"></div>'+
    (pot?'<div class="trofeu">'+SVG_TROFEU+'</div>':estrelas)+
    '<div class="t">'+(pot?'PARABÉNS!':'Parte completada!')+'</div>'+
    '<div class="marco">'+n+' acertos</div>'+
    '<div class="s">'+(pot
      ?'Que marca incrível: '+n+' é potência de 3! Continue assim, campeão! 🎉'
      :'Você completou mais uma parte da fase. Mandou bem, continue! 💪')+'</div></div>';
  mostrando=true;
  requestAnimationFrame(function(){requestAnimationFrame(function(){el.classList.add('on')})});
  confete(pot?54:20,pot);som(pot);
  clearTimeout(timer);timer=setTimeout(esconder,pot?4400:2700)}
function esconder(){
  var el=document.getElementById('rbx3');if(el)el.classList.remove('on');
  mostrando=false;clearTimeout(timer);
  if(fila.length)setTimeout(function(){mostrar(fila.shift())},380)}
function registrar(n){
  conta+=Math.max(0,n|0);
  var marco=Math.floor(conta/3)*3;
  if(marco>ultimoMarco&&marco>=3){
    var alvo=marco;
    for(var m=ultimoMarco+3;m<=marco;m+=3)if(ehPotencia3(m))alvo=m;
    ultimoMarco=marco;
    if(document.hidden){fila.push(alvo);return}
    if(mostrando)fila.push(alvo);else mostrar(alvo)}}
function vigiar(){
  var t=lerTotal();if(t==null)return;
  if(base==null){base=t;return}
  if(t>base){var d=t-base;base=t;registrar(d)}
  else if(t<base)base=t}
setInterval(vigiar,600);vigiar();
document.addEventListener('visibilitychange',function(){
  if(!document.hidden&&fila.length&&!mostrando)mostrar(fila.shift())});
window.RBX_3EM3={
  acertou:function(n){registrar(n==null?1:n)},
  fase:function(){registrar(1)},
  conta:function(){return conta},
  teste:function(n){registrar(Math.max(0,(n|0)-conta))}
};
try{var q=new URLSearchParams(location.search).get('rbx3teste');
  if(q)setTimeout(function(){window.RBX_3EM3.teste(+q||3)},900)}catch(e){}
})();
