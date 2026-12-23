/* RobIox — botão ✕ e botão Voltar do aparelho (Android/iPhone).
   Dentro de um jogo: ✕ fecha o jogo e volta ao catálogo do RobIox;
   Voltar do aparelho também sai só do jogo (history.pushState/popstate),
   sem sair da página nem fechar o Chrome. Fora de jogo, nada muda. */
(function(){
'use strict';
var empurrado=false,ignorarPop=false,fechando=false;
function camadas(){
 var out=[],c=document.body?document.body.children:[];
 for(var i=0;i<c.length;i++){var e=c[i];
  if(e.id==='lgn'||e.id==='dscm'||e.id==='ovS'||e.id==='ovW')continue;
  if((e.style&&e.style.zIndex==='2147483000')||
     (e.classList&&(e.classList.contains('qzw')||e.classList.contains('obx')||e.classList.contains('rbx-full'))))
   out.push(e)}
 return out}
function jogoAberto(){return camadas().length>0}
function mostrarCatalogo(){
 var ov=document.getElementById('ovS');
 if(ov)ov.style.display='flex';
 document.body.classList.remove('rbx-jogando');
 window.RBX_ATUAL=null}
function limparCamadas(){
 camadas().forEach(function(e){if(e.parentNode)e.parentNode.removeChild(e)})}
function sairDoJogo(origem){
 if(fechando)return;fechando=true;
 /* 1) deixa o próprio jogo encerrar (para o loop, salva progresso) clicando no ✕ dele */
 var xs=document.querySelectorAll('.qzx'),clicou=false;
 for(var i=0;i<xs.length;i++){
  if(/✕|×/.test(xs[i].textContent)&&!/⏸/.test(xs[i].textContent)){
   if(origem!=='x'){try{xs[i].dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}))}catch(e){
     try{xs[i].click()}catch(e2){}}clicou=true}
   break}}
 /* 2) garante a remoção da camada (era o bug: fechar não removia o wrap) */
 setTimeout(function(){
  limparCamadas();mostrarCatalogo();fechando=false;
  /* 3) se saímos pelo ✕, consome o estado empurrado p/ o Voltar não sair da página */
  if(origem==='x'&&empurrado){empurrado=false;ignorarPop=true;
   try{history.back()}catch(e){ignorarPop=false}}
 },clicou?80:30)}
/* ao abrir um jogo, empurra um estado: o Voltar cai aqui, não fora da página */
function vigiar(){
 if(jogoAberto()&&!empurrado){
  try{history.pushState({rbxJogo:1},'',location.href);empurrado=true}catch(e){}}
 else if(!jogoAberto()&&empurrado&&!fechando){
  /* jogo fechou por outro caminho: consome o estado */
  empurrado=false;ignorarPop=true;try{history.back()}catch(e){ignorarPop=false}}}
window.addEventListener('popstate',function(){
 if(ignorarPop){ignorarPop=false;return}
 if(jogoAberto()){empurrado=false;sairDoJogo('voltar')}});
/* ✕ de qualquer jogo: captura e garante o retorno ao catálogo */
document.addEventListener('pointerdown',function(e){
 var t=e.target&&e.target.closest?e.target.closest('.qzx'):null;
 if(t&&/✕|×/.test(t.textContent)&&!/⏸/.test(t.textContent)&&jogoAberto())
  sairDoJogo('x')},true);
/* Esc também sai do jogo */
document.addEventListener('keydown',function(e){
 if(e.key==='Escape'&&jogoAberto())sairDoJogo('x')},true);
if(document.body)new MutationObserver(vigiar).observe(document.body,{childList:true});
vigiar();
window.RBX_VOLTAR={sairDoJogo:sairDoJogo,jogoAberto:jogoAberto,
 _estado:function(){return{empurrado:empurrado,aberto:jogoAberto()}}};
})();
