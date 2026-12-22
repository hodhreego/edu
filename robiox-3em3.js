/* RobIox — aviso de 3 em 3 (pedido do Rodrigo, 2026-12-22)
   A cada 3 acertos/fases da sessão: aviso bonito de "parte completada".
   Nas potências de 3 (3, 9, 27, 81, 243...): parabéns mais elaborado.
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
function css(){
  if(document.getElementById('rbx3css'))return;
  var s=document.createElement('style');s.id='rbx3css';
  s.textContent=
  '#rbx3{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 10px);transform:translate(-50%,-140%);z-index:2147483600;'+
  'max-width:min(92vw,560px);text-align:center;color:#fff;font-family:Nunito,Arial,sans-serif;cursor:pointer;'+
  'background:linear-gradient(135deg,#2563eb,#7c3aed 55%,#db2777);border:3px solid #fff;border-radius:20px;'+
  'box-shadow:0 10px 34px rgba(30,27,75,.45);padding:12px 22px;transition:transform .45s cubic-bezier(.2,1.6,.4,1);pointer-events:auto}'+
  '#rbx3.on{transform:translate(-50%,0)}'+
  '#rbx3 .t{font-weight:900;font-size:clamp(19px,4.6vw,30px);line-height:1.15;text-shadow:0 2px 0 rgba(0,0,0,.25)}'+
  '#rbx3 .s{font-weight:700;font-size:clamp(14px,3.4vw,19px);opacity:.96;margin-top:2px}'+
  '#rbx3.pot{background:linear-gradient(135deg,#b45309,#f59e0b 30%,#facc15 50%,#f59e0b 70%,#b45309);color:#451a03;'+
  'border-color:#fff7d6;padding:18px 30px;border-radius:26px;box-shadow:0 14px 44px rgba(146,64,14,.55)}'+
  '#rbx3.pot .t{font-size:clamp(26px,6.5vw,44px)}'+
  '#rbx3.pot .s{font-size:clamp(16px,4vw,23px)}'+
  '#rbx3 .estrelas{font-size:clamp(18px,4vw,26px);letter-spacing:6px}'+
  '.rbx3conf{position:fixed;top:-4vh;z-index:2147483599;pointer-events:none;font-size:22px;animation:rbx3cai linear forwards}'+
  '@keyframes rbx3cai{to{transform:translateY(112vh) rotate(540deg);opacity:.15}}'+
  '@media (prefers-reduced-motion: reduce){#rbx3{transition:none}.rbx3conf{display:none}}';
  document.head.appendChild(s)}
function confete(n){
  if(leve())n=Math.min(n,8);
  var em=['⭐','🎉','✨','🏆','💫','🪙'];
  for(var i=0;i<n;i++){var d=document.createElement('div');d.className='rbx3conf';
    d.textContent=em[i%em.length];d.style.left=(Math.random()*96)+'vw';
    d.style.animationDuration=(1.6+Math.random()*1.4)+'s';
    d.style.animationDelay=(Math.random()*.5)+'s';
    document.body.appendChild(d);
    (function(el){setTimeout(function(){el.remove()},3600)})(d)}}
function som(pot){
  try{if(localStorage.getItem('edu_mudo')==='1'||localStorage.getItem('edu_som')==='0')return}catch(e){}
  try{var A=som.a||(som.a=new(window.AudioContext||window.webkitAudioContext)());
    (pot?[523,659,784,1047,1319]:[784,1047]).forEach(function(f,i){
      var o=A.createOscillator(),g=A.createGain();o.type='triangle';o.frequency.value=f;
      g.gain.value=.05;o.connect(g);g.connect(A.destination);
      o.start(A.currentTime+i*.11);g.gain.exponentialRampToValueAtTime(.0001,A.currentTime+i*.11+.35);
      o.stop(A.currentTime+i*.11+.4)})}catch(e){}}
function mostrar(n){
  css();
  var pot=ehPotencia3(n),el=document.getElementById('rbx3');
  if(!el){el=document.createElement('div');el.id='rbx3';el.setAttribute('role','status');
    el.onclick=function(){esconder()};document.body.appendChild(el)}
  el.className=pot?'pot':'';
  el.innerHTML=pot
    ?'<div class="estrelas">⭐⭐⭐</div><div class="t">🏆 PARABÉNS! '+n+'!</div>'+
     '<div class="s">Você completou '+n+' acertos/fases. Que marca incrível, continue assim! 🎉</div>'
    :'<div class="t">⭐ Parte completada!</div>'+
     '<div class="s">'+n+' acertos/fases nesta rodada. Mandou bem, continue! 💪</div>';
  mostrando=true;
  requestAnimationFrame(function(){el.classList.add('on')});
  confete(pot?42:14);som(pot);
  clearTimeout(timer);timer=setTimeout(esconder,pot?4200:2600)}
function esconder(){
  var el=document.getElementById('rbx3');if(el)el.classList.remove('on');
  mostrando=false;clearTimeout(timer);
  if(fila.length)setTimeout(function(){mostrar(fila.shift())},350)}
function registrar(n){
  conta+=Math.max(0,n|0);
  var marco=Math.floor(conta/3)*3;
  if(marco>ultimoMarco&&marco>=3){
    /* se pulou vários marcos de uma vez, comemora o maior (potência tem prioridade) */
    var alvo=marco;
    for(var m=ultimoMarco+3;m<=marco;m+=3)if(ehPotencia3(m))alvo=m;
    ultimoMarco=marco;
    if(document.hidden){fila.push(alvo);return}
    if(mostrando)fila.push(alvo);else mostrar(alvo)}}
function vigiar(){
  var t=lerTotal();if(t==null)return;
  if(base==null){base=t;return}
  if(t>base){var d=t-base;base=t;registrar(d)}
  else if(t<base)base=t; /* troca de conta/recomeço: nunca zera o aluno, só reancora */}
setInterval(vigiar,600);vigiar();
document.addEventListener('visibilitychange',function(){
  if(!document.hidden&&fila.length&&!mostrando)mostrar(fila.shift())});
window.RBX_3EM3={
  acertou:function(n){registrar(n==null?1:n)},
  fase:function(){registrar(1)},
  conta:function(){return conta},
  teste:function(n){registrar(Math.max(0,(n|0)-conta))} /* ex.: RBX_3EM3.teste(9) */
};
/* teste rápido: robiox.html?rbx3teste=9 mostra o parabéns de 9 */
try{var q=new URLSearchParams(location.search).get('rbx3teste');
  if(q)setTimeout(function(){window.RBX_3EM3.teste(+q||3)},900)}catch(e){}
})();
