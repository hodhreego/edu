/* Nuvenzinha/balãozinho de gibi 3D com a palavra acertada em LETRA MAIÚSCULA.
   Compartilhado: alfabetização 9999, 9998, 9997. Sem desenho de comemoração. */
(function(){
 var css='#alf-nuvem{position:fixed;left:50%;top:16%;transform:translateX(-50%);z-index:90;pointer-events:none;opacity:0;transition:opacity .25s}'
 +'#alf-nuvem.on{opacity:1}'
 +'#alf-nuvem .nuv{position:relative;background:linear-gradient(180deg,#ffffff,#dff1ff);border:4px solid #7db8e8;border-radius:60px;padding:22px 40px;box-shadow:0 14px 0 rgba(70,130,190,.35),0 26px 34px rgba(0,0,0,.28),inset 0 -12px 18px rgba(125,184,232,.35),inset 0 10px 14px #fff;animation:alfFlutua 1.6s ease-in-out infinite alternate}'
 +'#alf-nuvem .nuv:before,#alf-nuvem .nuv:after{content:"";position:absolute;background:inherit;border:4px solid #7db8e8;border-radius:50%;z-index:-1}'
 +'#alf-nuvem .nuv:before{width:74px;height:74px;left:18px;top:-42px;border-bottom:none}'
 +'#alf-nuvem .nuv:after{width:96px;height:96px;right:16px;top:-56px;border-bottom:none}'
 +'#alf-nuvem .pal{font:900 clamp(34px,9vw,64px) Verdana,Arial,sans-serif;letter-spacing:3px;color:#16406e;text-shadow:0 3px 0 #bcdcf7;white-space:nowrap}'
 +'#alf-nuvem .rab{position:absolute;left:50%;bottom:-34px;width:26px;height:26px;background:#eef7ff;border-right:4px solid #7db8e8;border-bottom:4px solid #7db8e8;transform:translateX(-50%) rotate(45deg);border-bottom-right-radius:8px}'
 +'@keyframes alfFlutua{from{transform:translateY(0) rotate(-1deg)}to{transform:translateY(-16px) rotate(1deg)}}'
 +'@media (prefers-reduced-motion:reduce){#alf-nuvem .nuv{animation:none}}';
 var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 var el=document.createElement('div');el.id='alf-nuvem';el.setAttribute('aria-hidden','true');
 el.innerHTML='<div class="nuv"><span class="pal"></span><span class="rab"></span></div>';
 function ins(){if(!el.parentNode)document.body.appendChild(el)}
 if(document.body)ins();else addEventListener('DOMContentLoaded',ins);
 window.ALF_NUVEM={mostrar:function(palavra){
   if(!palavra)return;ins();
   el.querySelector('.pal').textContent=String(palavra).toUpperCase();
   el.classList.remove('on');void el.offsetWidth;el.classList.add('on');
   clearTimeout(el._t);el._t=setTimeout(function(){el.classList.remove('on')},2400);
 }};
})();
