/* RobIox — qualidade adaptativa compartilhada.
   Responsivo (celular/tablet/PC), FPS medido com redução automática,
   Gamepad API e sensores de inclinação com permissão. Original. */
(function(){
'use strict';
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function dead(v,z){z=z==null?.18:z;return Math.abs(v)<z?0:clamp((Math.abs(v)-z)/(1-z),0,1)*(v<0?-1:1)}
/* tier: 2 alta, 1 média, 0 leve. fps baixo desce rápido; sobe só com folga longa. */
function proximoTier(tier,fps,segundosBons){
 if(fps<26)return Math.max(0,tier-1);
 if(fps<42&&tier===2)return 1;
 if(fps>57&&segundosBons>8)return Math.min(2,tier+1);
 return tier;
}
function perfilTela(w,h){
 var asp=w/Math.max(1,h);
 if(w<620)return{nome:'celular',fov:68,camAlt:17,camDist:25,ui:1};
 if(w<1100)return{nome:'tablet',fov:60,camAlt:14,camDist:21,ui:1.08};
 return{nome:'pc',fov:52,camAlt:11.5,camDist:18,ui:1.15};
}
function mapaGamepad(g){
 if(!g||!g.connected)return{conectado:false,mira:0,forca:0,carregando:false,tacar:false,cancelar:false};
 var ax=dead(g.axes&&g.axes[0]||0),ay=dead(g.axes&&g.axes[1]||0),b=g.buttons||[];
 function p(i){return !!(b[i]&&b[i].pressed)}function v(i){return b[i]?clamp(b[i].value||0,0,1):0}
 var mira=ax+(p(14)?-.7:0)+(p(15)?.7:0);
 var gatilho=Math.max(v(7),v(6));
 return{conectado:true,id:g.id||'gamepad',mira:clamp(mira,-1,1),
  forca:clamp(Math.max(gatilho,ay>0?ay:0),0,1),
  carregando:p(0)||gatilho>.12,tacar:p(0),cancelar:p(1),
  cima:p(12),baixo:p(13)};
}
function mapaInclinacao(beta,gamma,baseBeta,baseGamma){
 if(beta==null||gamma==null)return null;
 return{mira:clamp(((gamma||0)-(baseGamma||0))/28,-1,1),
        forca:clamp(.35+(((beta||0)-(baseBeta||0))/45),.08,1)};
}
window.RBX_QUAL={
 clamp:clamp,dead:dead,perfilTela:perfilTela,
 _test:{proximoTier:proximoTier,mapaGamepad:mapaGamepad,mapaInclinacao:mapaInclinacao,perfilTela:perfilTela},

 /* Liga renderer+câmera ao tamanho real (visualViewport/orientação) e ao FPS.
    decor: [{obj, minTier}] objetos escondidos nos tiers baixos. */
 ligar:function(o){
  var wrap=o.wrap,ren=o.ren,cam=o.cam,sol=o.sol,decor=o.decor||[];
  var tier=(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4)||/Android.*(SM-A0|Galaxy A0)/i.test(navigator.userAgent||'')?1:2;
  var perfil=perfilTela(innerWidth,innerHeight),fps=60,frames=0,tempo=0,bons=0,ultimo=0,fechado=false;
  var badge=document.createElement('div');
  badge.style.cssText='position:absolute;left:calc(8px + env(safe-area-inset-left));bottom:calc(8px + env(safe-area-inset-bottom));z-index:7;background:rgba(2,6,23,.72);color:#fff;border:1px solid #ffffff55;border-radius:999px;padding:4px 10px;font:800 11px Nunito,Arial;pointer-events:none;backdrop-filter:blur(4px)';
  wrap.appendChild(badge);
  function aplicar(){
   var dpr=window.devicePixelRatio||1;
   ren.setPixelRatio(tier===2?Math.min(dpr,2):tier===1?Math.min(dpr,1.35):1);
   if(sol){sol.castShadow=tier>0;
    var sz=tier===2?1024:512;
    if(sol.shadow&&sol.shadow.mapSize&&sol.shadow.mapSize.x!==sz){sol.shadow.mapSize.set(sz,sz);
     if(sol.shadow.map){sol.shadow.map.dispose();sol.shadow.map=null}}}
   ren.shadowMap.enabled=tier>0;
   decor.forEach(function(d){if(d.obj)d.obj.visible=tier>=(d.minTier==null?1:d.minTier)});
   badge.textContent='⚙️ '+['leve','média','alta'][tier]+' · '+Math.round(fps)+' FPS · '+perfil.nome;
   if(o.aoMudar)o.aoMudar(tier,perfil,fps);
  }
  function resize(){
   var vv=window.visualViewport,W=Math.round((vv&&vv.width)||wrap.clientWidth||innerWidth),
       H=Math.round((vv&&vv.height)||wrap.clientHeight||innerHeight);
   perfil=perfilTela(W,H);ren.setSize(W,H);cam.aspect=W/H;cam.fov=perfil.fov;cam.updateProjectionMatrix();aplicar();
  }
  resize();
  addEventListener('resize',resize);addEventListener('orientationchange',resize);
  if(window.visualViewport)visualViewport.addEventListener('resize',resize);
  return{
   perfil:function(){return perfil},tier:function(){return tier},fps:function(){return fps},
   tick:function(ts){
    if(fechado)return;
    if(ultimo){var dt=ts-ultimo;if(dt>0&&dt<250){fps=fps*.92+(1000/dt)*.08;frames++;tempo+=dt;
     if(tempo>=2000){var novo=proximoTier(tier,fps,bons);
      bons=fps>57?bons+tempo/1000:0;
      if(novo!==tier){tier=novo;resize()}else aplicar();
      frames=0;tempo=0}}}
    ultimo=ts;
   },
   forcarTier:function(t){tier=clamp(t,0,2);resize()},
   fechar:function(){fechado=true;removeEventListener('resize',resize);
    removeEventListener('orientationchange',resize);
    if(window.visualViewport)visualViewport.removeEventListener('resize',resize);
    if(badge.parentNode)badge.parentNode.removeChild(badge)}
  };
 },

 /* Poll do gamepad com detecção de borda (soltar = tacar). */
 gamepad:function(aoMudar){
  var anterior={carregando:false,tacar:false,cancelar:false},avisou=false;
  return function(){
   var gs=[];try{gs=navigator.getGamepads?navigator.getGamepads():[]}catch(e){}
   var g=null;for(var i=0;i<gs.length;i++)if(gs[i]&&gs[i].connected){g=gs[i];break}
   var m=mapaGamepad(g);
   m.soltou=anterior.carregando&&!m.carregando;
   m.pressionou=!anterior.tacar&&m.tacar;
   m.cancelou=!anterior.cancelar&&m.cancelar;
   if(m.conectado&&!avisou){avisou=true;if(aoMudar)aoMudar(m)}
   if(!m.conectado)avisou=false;
   anterior=m;return m;
  };
 },

 /* Inclinação: pede permissão no toque (iOS), calibra na posição atual. */
 inclinacao:function(botao,aoMover,aoEstado){
  var ativo=false,base=null,handler=function(e){
   if(!ativo||e.beta==null)return;
   if(!base)base={beta:e.beta,gamma:e.gamma};
   var m=mapaInclinacao(e.beta,e.gamma,base.beta,base.gamma);
   if(m)aoMover(m);
  };
  function ligar(){
   ativo=true;base=null;addEventListener('deviceorientation',handler);
   botao.textContent='📱 Inclinação ligada — toque p/ calibrar';
   if(aoEstado)aoEstado(true);
  }
  botao.addEventListener('click',function(){
   if(ativo){base=null;botao.textContent='📱 Calibrado! Incline p/ mirar';return}
   var D=window.DeviceOrientationEvent;
   if(!D){botao.textContent='📱 Sem sensor — use o toque';if(aoEstado)aoEstado(false);return}
   if(typeof D.requestPermission==='function'){
    D.requestPermission().then(function(r){
     if(r==='granted')ligar();
     else{botao.textContent='📱 Permissão negada — use o toque';if(aoEstado)aoEstado(false)}
    }).catch(function(){botao.textContent='📱 Sensor indisponível — use o toque'});
   }else ligar();
  });
  return{ativo:function(){return ativo},
   fechar:function(){ativo=false;removeEventListener('deviceorientation',handler)}};
 }
};
})();
