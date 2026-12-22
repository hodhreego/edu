/* Guarda da demonstração + carimbo de configuração (instala uma vez, venha de menu.js, edu-login.js ou edu-fx.js):
   - em demonstração (sessionStorage.edu_demo='1'), anota em edu_demo_orig o valor anterior de cada chave
     da conta tocada; EDU_DEMO_RESTAURAR() devolve tudo — demo não contamina progresso/avatar/config;
   - demo abandonada (aba fechada com anotação sobrando) é desfeita na próxima página que carregar isto;
   - fora da demo, mudança de avatar/tema/config carimba edu_cfg_ts (o edu-auth usa para a config mais
     recente vencer a foto antiga da nuvem). edu_demo_orig/edu_cfg_ts nunca sobem para a conta. */
(function(){try{
 if(window.__eduDemoGuard)return;window.__eduDemoGuard=1;
 var PROT=/^(edu_|pc47_|at32_|pm37_|cr38_|apt_|colmeia|vocab_|robiox_v2_)/;
 var EXC={edu_sess:1,edu_login:1,edu_nuvem_ts:1,edu_nuvem_login:1,edu_nome:1,edu_turma:1,edu_escola:1,edu_data:1,edu_rbx_ts:1,edu_auth_teste:1,edu_pendente:1,edu_demo_orig:1,edu_cfg_ts:1,edu_sync_fora:1};
 var CFG={edu_avatar:1,edu_gfx:1,edu_tema:1,edu_qualidade:1,edu_ultimo:1,edu_mudo:1,edu_som:1,edu_kbig:1,edu_ez:1,edu_hc:1,edu_navoff:1,edu_appz:1};
 var _s=Storage.prototype.setItem,_r=Storage.prototype.removeItem,restaurando=false;
 function demo(){try{return sessionStorage.getItem('edu_demo')==='1'}catch(e){return false}}
 function orig(){try{return JSON.parse(localStorage.getItem('edu_demo_orig')||'null')}catch(e){return null}}
 function restaurar(){var o=orig();
  try{sessionStorage.removeItem('edu_demo')}catch(e){}
  if(!o||typeof o!=='object')return false;
  restaurando=true;window.__eduMerging=true;
  try{Object.keys(o).forEach(function(k){if(o[k]===null)localStorage.removeItem(k);else localStorage.setItem(k,o[k])});
   localStorage.removeItem('edu_demo_orig')}catch(e){}
  restaurando=false;window.__eduMerging=false;return true}
 window.EDU_DEMO_RESTAURAR=restaurar;window.EDU_DEMO_ATIVA=demo;
 if(!demo()&&orig())restaurar();
 function antes(k,novoValor,removendo){
  if(restaurando||window.__eduMerging||typeof k!=='string'||EXC[k]||!PROT.test(k))return;
  if(demo()){var o=orig()||{};if(!(k in o)){o[k]=localStorage.getItem(k);
    try{_s.call(localStorage,'edu_demo_orig',JSON.stringify(o))}catch(e){}}}
  else if(CFG[k]&&(removendo||localStorage.getItem(k)!==String(novoValor))){
   var c={};try{c=JSON.parse(localStorage.getItem('edu_cfg_ts')||'{}')}catch(e){}
   c[k]=Date.now();try{_s.call(localStorage,'edu_cfg_ts',JSON.stringify(c))}catch(e){}}}
 Storage.prototype.setItem=function(k,v){try{if(this===localStorage)antes(k,v,false)}catch(e){}return _s.apply(this,arguments)};
 Storage.prototype.removeItem=function(k){try{if(this===localStorage)antes(k,null,true)}catch(e){}return _r.apply(this,arguments)};
}catch(e){}})();
/* edu-fx.js — camada leve de gráficos, física e controles adaptáveis da Ludopédia.
   Canvas 2D, sem bibliotecas. API: EduFX.celebrate(x,y), EduFX.shake(el),
   EduFX.enhanceDrag(el,{targets,onDrop}), EduFX.sound('ok'|'err'|'coin'|'jump'),
   EduFX.avatar(), EduFX.avatarSVG(tamanho).
   Respeita o aparelho: DPR limitado, pausa com aba oculta, reduz efeitos com
   prefers-reduced-motion e quando o FPS cai. Carregado pelo hub e pelo menu.js. */
(function () {
  'use strict';
  if (window.EduFX) return;
  var RM = matchMedia('(prefers-reduced-motion: reduce)');
  var COARSE = matchMedia('(pointer: coarse)');
  var quality = 1; /* cai para 0.5 se o aparelho estiver lento */

  /* ---------- controles adaptáveis (especificidade baixa) ---------- */
  var css = document.createElement('style');
  css.textContent =
    ':where(button,a,input,select,textarea){touch-action:manipulation}' +
    ':where(img,video,canvas,svg){max-width:100%}' +
    ':where(:focus-visible){outline:3px solid #ff7a1a;outline-offset:2px}' +
    '@media (pointer:coarse){:where(button,[role=button],a.play,.chip,.kod){min-height:44px}' +
    ':where(input,select,textarea){font-size:max(16px,1em)}}' +
    '@media (prefers-reduced-motion:reduce){:where(*,*::before,*::after){animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}' +
    '.edu-fx-lift{box-shadow:0 14px 28px rgba(22,33,58,.35)!important;cursor:grabbing!important;z-index:60;position:relative}' +
    /* profundidade leve dos cartões (baixa especificidade: o jogo pode sobrescrever) */
    ':where(.card,.cartao,.opcao,.alternativa,.item,.peca){box-shadow:0 2px 0 rgba(22,33,58,.18),0 8px 18px rgba(22,33,58,.16)}' +
    ':where(.alvo,.dropzone,[data-drop],.slot,.target){transition:box-shadow .15s ease,outline-color .15s ease,filter .15s ease}' +
    /* alvo de arrastar aceso ao aproximar */
    ':where(.edu-fx-hot){outline:4px solid #ffd24d;outline-offset:3px;box-shadow:0 0 0 7px rgba(255,210,77,.45),0 0 26px rgba(255,170,0,.85);filter:brightness(1.08)}' +
    '@media print{#edu-fx-canvas{display:none!important}}';
  (document.head || document.documentElement).appendChild(css);

  /* ---------- som curto via WebAudio (respeita mudo) ---------- */
  var AC = null;
  function gfxOff(k){try{var g=JSON.parse(localStorage.getItem('edu_gfx')||'{}');return g[k]===false}catch(e){return false}}
function muted() {
    try {
      return gfxOff('sons') || window.EDU_MUDO === true || localStorage.getItem('edu_mudo') === '1' ||
        localStorage.getItem('edu_som') === '0';
    } catch (e) { return false; }
  }
  function sound(kind) {
    if (muted()) return; /* mudo/configurações: edu_mudo, edu_som=0 ou sons desligado */
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
      var t0 = AC.currentTime;
      function tom(f0, f1, ini, dur, tipo, vol) {
        var o = AC.createOscillator(), g = AC.createGain(), t = t0 + ini;
        o.type = tipo || 'sine';
        o.frequency.setValueAtTime(f0, t);
        if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
        g.gain.setValueAtTime(vol || 0.12, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + 0.03);
      }
      if (kind === 'err') { tom(196, 196, 0, 0.18, 'triangle'); tom(147, 130, 0.1, 0.24, 'triangle'); }
      else if (kind === 'coin') { tom(988, 988, 0, 0.09, 'square', 0.055); tom(1319, 1319, 0.09, 0.34, 'square', 0.055); }
      else if (kind === 'jump') { tom(300, 920, 0, 0.2, 'sine', 0.11); }
      else { tom(659, 659, 0, 0.2); tom(880, 880, 0.09, 0.2); tom(1319, 1319, 0.18, 0.26); } /* 'ok' */
    } catch (e) {}
  }

  /* ---------- partículas (confete + moedas) ---------- */
  var cv = null, ctx = null, parts = [], raf = 0, lastT = 0, slowFrames = 0;
  function canvas() {
    if (cv) return cv;
    cv = document.createElement('canvas');
    cv.id = 'edu-fx-canvas';
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147482000';
    document.body.appendChild(cv);
    ctx = cv.getContext('2d');
    resize();
    addEventListener('resize', resize);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { cancelAnimationFrame(raf); raf = 0; parts = []; draw(); }
    });
    return cv;
  }
  function resize() {
    if (!cv) return;
    var dpr = Math.min(window.devicePixelRatio || 1, COARSE.matches ? 1.5 : 2);
    cv.width = Math.round(innerWidth * dpr);
    cv.height = Math.round(innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function draw() {
    if (!ctx) return;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.fillStyle = p.cor;
      if (p.moeda) {
        ctx.beginPath(); ctx.arc(0, 0, p.r, 0, 6.2832); ctx.fill();
        ctx.fillStyle = '#b97d06';
        ctx.font = '800 ' + Math.round(p.r * 1.3) + 'px Arial';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('$', 0, 1);
      } else {
        ctx.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2);
      }
      ctx.restore();
    }
  }
  function loop(t) {
    raf = 0;
    if (!parts.length || document.hidden) { draw(); return; }
    var dt = Math.min(50, t - (lastT || t)) / 16.7;
    lastT = t;
    if (dt > 2.2) { if (++slowFrames > 12) quality = 0.5; } else slowFrames = 0;
    parts = parts.filter(function (p) {
      p.vy += 0.32 * dt;               /* gravidade */
      p.vx *= Math.pow(0.99, dt);       /* arrasto do ar */
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.rot += p.vr * dt;
      p.life -= 0.011 * dt;
      return p.life > 0 && p.y < innerHeight + 40;
    });
    draw();
    if (parts.length) raf = requestAnimationFrame(loop);
  }
  var CORES = ['#1f4fd8', '#6a3df0', '#ff7a1a', '#0f9d58', '#ffd24d', '#e11d48'];
  function celebrate(x, y, opts) {
    opts = opts || {};
    if (x == null) { x = innerWidth / 2; y = innerHeight / 3; }
    sound('ok');
    if (RM.matches || document.hidden || gfxOff('particulas')) return;
    canvas();
    var n = Math.round((opts.n || 46) * quality * (window.__eduQFactor||1));
    for (var i = 0; i < n; i++) {
      var moeda = i % 4 === 0, a = Math.random() * 6.2832, v = 2.5 + Math.random() * 6;
      parts.push({
        x: x, y: y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5.5,
        r: moeda ? 7 + Math.random() * 5 : 4 + Math.random() * 5,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.35,
        cor: moeda ? '#ffd24d' : CORES[i % CORES.length],
        moeda: moeda, life: 1
      });
    }
    if (parts.length > 260) parts.splice(0, parts.length - 260);
    lastT = 0;
    if (!raf) raf = requestAnimationFrame(loop);
  }
  function celebrateEl(el) {
    if (!el || !el.getBoundingClientRect) return celebrate();
    var r = el.getBoundingClientRect();
    celebrate(r.left + r.width / 2, r.top + r.height / 2);
  }

  /* ---------- shake no erro ---------- */
  function shake(el) {
    sound('err');
    if (!el || RM.matches || gfxOff('animacoes') || !el.animate) return;
    el.animate(
      [{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' },
       { transform: 'translateX(7px)' }, { transform: 'translateX(-4px)' },
       { transform: 'translateX(0)' }],
      { duration: 320, easing: 'ease-in-out' });
  }

  /* ---------- arrastar com física ----------
     Uso explícito (não substitui a lógica do jogo): o elemento segue o ponteiro
     com leve escala/inclinação; ao soltar, desliza com inércia; perto de um alvo
     (opts.targets: seletor ou lista) é atraído e encaixa; longe de alvo e com
     opts.springBack, volta com mola. onDrop(alvoOuNull, el) é chamado no fim. */
  function enhanceDrag(el, opts) {
    if (!el || el.__eduFxDrag) return el;
    el.__eduFxDrag = 1;
    opts = opts || {};
    var sx, sy, dx = 0, dy = 0, vx = 0, vy = 0, lx, ly, lt, drag = false, anim = 0;
    el.style.touchAction = 'none';
    function targets() {
      if (!opts.targets) return [];
      return typeof opts.targets === 'string'
        ? [].slice.call(document.querySelectorAll(opts.targets))
        : opts.targets;
    }
    function nearest() {
      var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2,
          best = null, bd = 1e9;
      targets().forEach(function (t) {
        var q = t.getBoundingClientRect(),
            d = Math.hypot(q.left + q.width / 2 - cx, q.top + q.height / 2 - cy);
        if (d < bd) { bd = d; best = { el: t, d: d, cx: q.left + q.width / 2, cy: q.top + q.height / 2 }; }
      });
      return best;
    }
    var hot = null;
    function glow(near, raio) {
      var alvo = near && near.d < raio * 1.7 ? near.el : null;
      if (hot === alvo) return;
      if (hot) hot.classList.remove('edu-fx-hot');
      hot = alvo;
      if (hot) hot.classList.add('edu-fx-hot');
    }
    function apply() {
      var tilt = RM.matches ? 0 : Math.max(-9, Math.min(9, vx * 0.55));
      el.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' +
        (drag && !RM.matches ? 1.07 : 1) + ') rotate(' + tilt + 'deg)';
    }
    function settle(toX, toY, done) {
      cancelAnimationFrame(anim);
      var px = dx, py = dy, ivx = vx, ivy = vy;
      (function step() {
        var k = RM.matches ? 1 : 0.16;             /* mola */
        ivx = (ivx + (toX - px) * k) * 0.72;
        ivy = (ivy + (toY - py) * k) * 0.72;
        px += ivx; py += ivy; dx = px; dy = py; vx = ivx; vy = ivy;
        apply();
        if (Math.abs(toX - px) + Math.abs(toY - py) > 0.6 || Math.abs(ivx) + Math.abs(ivy) > 0.4) {
          anim = requestAnimationFrame(step);
        } else { dx = toX; dy = toY; vx = vy = 0; apply(); if (done) done(); }
      })();
    }
    el.addEventListener('pointerdown', function (e) {
      drag = true; cancelAnimationFrame(anim);
      sx = e.clientX - dx; sy = e.clientY - dy;
      lx = e.clientX; ly = e.clientY; lt = performance.now(); vx = vy = 0;
      el.classList.add('edu-fx-lift');
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      apply();
    });
    el.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var now = performance.now(), dt = Math.max(1, now - lt);
      vx = (e.clientX - lx) / dt * 16.7; vy = (e.clientY - ly) / dt * 16.7;
      lx = e.clientX; ly = e.clientY; lt = now;
      dx = e.clientX - sx; dy = e.clientY - sy;
      var near = nearest(), raio = opts.snapRadius || 90;
      glow(near, raio);
      if (near && near.d < raio) {               /* encaixe magnético */
        var r = el.getBoundingClientRect(), pull = (1 - near.d / raio) * 0.45;
        dx += (near.cx - (r.left + r.width / 2)) * pull;
        dy += (near.cy - (r.top + r.height / 2)) * pull;
      }
      apply();
    });
    function up() {
      if (!drag) return;
      drag = false;
      glow(null, 0);
      el.classList.remove('edu-fx-lift');
      var near = nearest(), raio = opts.snapRadius || 90;
      if (near && near.d < raio) {
        var r = el.getBoundingClientRect();
        settle(dx + (near.cx - (r.left + r.width / 2)),
               dy + (near.cy - (r.top + r.height / 2)),
               function () { celebrateEl(near.el); if (opts.onDrop) opts.onDrop(near.el, el); });
      } else if (opts.springBack) {
        settle(0, 0, function () { shake(el); if (opts.onDrop) opts.onDrop(null, el); });
      } else {
        settle(dx + vx * 7, dy + vy * 7, function () {   /* inércia */
          if (opts.onDrop) opts.onDrop(null, el);
        });
      }
    }
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    return el;
  }

  /* ---------- aprimoramento automático cauteloso ----------
     Não mexe na lógica dos jogos: só observa classes de acerto/erro que os
     jogos já aplicam e celebra/balança; e dá "lift" visual ao segurar
     elementos arrastáveis comuns. */
  var lastFx = 0;
  function auto() {
    document.addEventListener('pointerdown', function (e) {
      var t = e.target.closest && e.target.closest('[draggable="true"],.drag,.arrastavel,[data-drag]');
      if (t && !RM.matches) {
        t.classList.add('edu-fx-lift');
        /* brilho no alvo mais próximo enquanto arrasta (só visual) */
        var alvos = [].slice.call(document.querySelectorAll('.alvo,.dropzone,[data-drop],.slot,.target'))
          .filter(function (a) { return a !== t && !t.contains(a); }).slice(0, 60);
        var aceso = null, pendente = false, ultimo = null;
        function acender() {
          pendente = false;
          if (!ultimo || !alvos.length) return;
          var r = t.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2,
              melhor = null, bd = 130;
          alvos.forEach(function (a) {
            var q = a.getBoundingClientRect(),
                d = Math.hypot(q.left + q.width / 2 - cx, q.top + q.height / 2 - cy);
            if (d < bd) { bd = d; melhor = a; }
          });
          if (aceso !== melhor) {
            if (aceso) aceso.classList.remove('edu-fx-hot');
            aceso = melhor;
            if (aceso) aceso.classList.add('edu-fx-hot');
          }
        }
        function mover(ev) {
          ultimo = ev;
          if (!pendente) { pendente = true; requestAnimationFrame(acender); }
        }
        function soltar() {
          t.classList.remove('edu-fx-lift');
          if (aceso) aceso.classList.remove('edu-fx-hot');
          removeEventListener('pointermove', mover);
          removeEventListener('pointerup', soltar);
          removeEventListener('pointercancel', soltar);
        }
        if (alvos.length) addEventListener('pointermove', mover);
        addEventListener('pointerup', soltar);
        addEventListener('pointercancel', soltar);
      }
    }, true);
    if (!window.MutationObserver) return;
    new MutationObserver(function (muts) {
      var now = Date.now();
      if (now - lastFx < 450) return;
      for (var i = 0; i < muts.length; i++) {
        var el = muts[i].target, antes = muts[i].oldValue || '', agora = el.className || '';
        if (typeof agora !== 'string') continue;
        if (/\b(ok|certo|good|acerto)\b/.test(agora) && !/\b(ok|certo|good|acerto)\b/.test(antes)) {
          lastFx = now; celebrateEl(el); return;
        }
        if (/\b(err|erro|bad|wrong)\b/.test(agora) && !/\b(err|erro|bad|wrong)\b/.test(antes)) {
          lastFx = now; shake(el); return;
        }
      }
    }).observe(document.documentElement,
      { attributes: true, attributeFilter: ['class'], attributeOldValue: true, subtree: true });
  }
  if (document.body) auto();
  else document.addEventListener('DOMContentLoaded', auto);

  window.EduFX = {
    version: 1, celebrate: celebrate, celebrateEl: celebrateEl,
    shake: shake, enhanceDrag: enhanceDrag, sound: sound
  };
})();

/* ===== edu-fx v2: qualidade adaptativa, texturas procedurais, temas de console, ícones ===== */
(function(){
'use strict';
var RM=matchMedia('(prefers-reduced-motion: reduce)');
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
/* --- qualidade adaptativa --- */
function detect(){
 var score=0,info={cores:navigator.hardwareConcurrency||2,mem:navigator.deviceMemory||null,dpr:window.devicePixelRatio||1,coarse:matchMedia('(pointer:coarse)').matches,saveData:!!(navigator.connection&&navigator.connection.saveData),gpu:''};
 score+=info.cores>=8?2:info.cores>=4?1:0;
 if(info.mem)score+=info.mem>=8?2:info.mem>=4?1:-1;
 if(!info.coarse)score+=1;
 if(info.dpr>=2)score+=1;
 try{var c=document.createElement('canvas'),gl=c.getContext('webgl');if(gl){var ext=gl.getExtension('WEBGL_debug_renderer_info');info.gpu=ext?String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)):'webgl';
  if(/rtx|radeon rx|geforce|apple m|arc/i.test(info.gpu))score+=3;else if(/mali|adreno|powervr|intel.*(uhd|hd graphics)/i.test(info.gpu))score+=0;else score+=1;}}catch(e){}
 if(info.saveData)score-=2;
 var nivel=score>=6?'alto':score>=3?'medio':'leve';
 var manual=ls('edu_qualidade');if(manual&&/^(leve|medio|alto)$/.test(manual))nivel=manual;
 return {nivel:nivel,score:score,info:info,fator:nivel==='alto'?1.6:nivel==='medio'?1:0.45,
  dprMax:nivel==='alto'?2:nivel==='medio'?1.5:1,sombras:nivel!=='leve',texturas:nivel!=='leve',manual:!!manual};
}
var Q=detect();
window.__eduQFactor=RM.matches?0.3:Q.fator;
document.documentElement.dataset.eduQualidade=Q.nivel;
/* FPS real: se cair, reduz efeitos; se sobrar, restaura até o teto do aparelho */
(function(){var frames=0,last=performance.now(),base=window.__eduQFactor;
 function loop(t){frames++;if(t-last>=2000){var fps=frames*1000/(t-last);frames=0;last=t;
   if(fps<28&&window.__eduQFactor>0.25){window.__eduQFactor=Math.max(0.25,window.__eduQFactor*0.6);Q.fpsBaixo=true}
   else if(fps>50&&window.__eduQFactor<base){window.__eduQFactor=Math.min(base,window.__eduQFactor*1.25)}}
  if(!document.hidden)requestAnimationFrame(loop);else setTimeout(function(){last=performance.now();requestAnimationFrame(loop)},1000)}
 requestAnimationFrame(loop)})();
if(navigator.getBattery)navigator.getBattery().then(function(b){function chk(){if(!b.charging&&b.level<0.2){window.__eduQFactor=Math.min(window.__eduQFactor,0.4);Q.bateriaBaixa=true}}b.addEventListener('levelchange',chk);chk()}).catch(function(){});
/* --- texturas procedurais (criadas em código, sem imagens externas) --- */
var texCache={};
function textura(nome){
 if(texCache[nome])return texCache[nome];
 var s=Q.nivel==='alto'?128:64,c=document.createElement('canvas');c.width=c.height=s;var x=c.getContext('2d');
 function linhas(cor,passo,larg){x.strokeStyle=cor;x.lineWidth=larg||1;for(var i=0;i<=s;i+=passo){x.beginPath();x.moveTo(i,0);x.lineTo(i,s);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(s,i);x.stroke()}}
 if(nome==='quadriculado'){x.fillStyle='#fdfdf8';x.fillRect(0,0,s,s);linhas('#b9d2f2',s/8);x.strokeStyle='#f2a9b8';x.beginPath();x.moveTo(s/4,0);x.lineTo(s/4,s);x.stroke()}
 else if(nome==='lousa'){x.fillStyle='#24503c';x.fillRect(0,0,s,s);for(var i=0;i<260;i++){x.fillStyle='rgba(255,255,255,'+(Math.random()*0.09)+')';x.fillRect(Math.random()*s,Math.random()*s,2,1)}}
 else if(nome==='madeira'){x.fillStyle='#9a6a38';x.fillRect(0,0,s,s);for(var j=0;j<s;j+=3){x.fillStyle='rgba(70,40,10,'+(0.12+0.14*Math.abs(Math.sin(j)))+')';x.fillRect(0,j,s,1.4)}x.fillStyle='rgba(60,32,8,.5)';x.fillRect(0,s/2,s,2)}
 else if(nome==='metal'){var g=x.createLinearGradient(0,0,s,s);g.addColorStop(0,'#c9ced6');g.addColorStop(.5,'#8f97a5');g.addColorStop(1,'#c9ced6');x.fillStyle=g;x.fillRect(0,0,s,s);linhas('rgba(40,45,60,.35)',s/4,2)}
 else if(nome==='pixel'){var cores=['#20304d','#2b4a73','#3f7fbf','#9bd36a'];var p=s/8;for(var a=0;a<8;a++)for(var b=0;b<8;b++){x.fillStyle=cores[(a*7+b*3)%4];x.fillRect(a*p,b*p,p,p)}}
 else if(nome==='ceu'){var g2=x.createLinearGradient(0,0,0,s);g2.addColorStop(0,'#6ec6ff');g2.addColorStop(1,'#dff4ff');x.fillStyle=g2;x.fillRect(0,0,s,s);x.fillStyle='rgba(255,255,255,.9)';[[.25,.3],[.65,.2],[.45,.6]].forEach(function(n){x.beginPath();x.ellipse(n[0]*s,n[1]*s,s*.16,s*.07,0,0,7);x.fill()})}
 else if(nome==='neon'){x.fillStyle='#0b0620';x.fillRect(0,0,s,s);linhas('rgba(255,45,149,.55)',s/6,1.4);linhas('rgba(45,226,255,.35)',s/3,1)}
 else if(nome==='blocos'){var cs=['#7a5230','#5d8a3c','#8a8a8a','#6b4a2b'];var q=s/4;for(var a2=0;a2<4;a2++)for(var b2=0;b2<4;b2++){x.fillStyle=cs[(a2+b2)%4];x.fillRect(a2*q,b2*q,q,q);x.strokeStyle='rgba(0,0,0,.45)';x.strokeRect(a2*q+.5,b2*q+.5,q-1,q-1);x.fillStyle='rgba(255,255,255,.14)';x.fillRect(a2*q,b2*q,q,3)}}
 else{x.fillStyle='#eef2fa';x.fillRect(0,0,s,s)}
 return texCache[nome]=c.toDataURL();
}
function aplicaTexturas(){
 if(Q.nivel==='leve'&&!ls('edu_tema'))return;
 var r=document.documentElement.style;
 ['quadriculado','lousa','madeira','metal','pixel','ceu','neon','blocos'].forEach(function(n){r.setProperty('--edu-tex-'+n,'url('+textura(n)+')')});
}
/* --- ícones originais dos consoles de referência --- */
var ICONES={
 gb:{nome:'Game Boy',svg:'<rect x="14" y="2" width="20" height="44" rx="4" fill="#cfd2d6" stroke="#555" stroke-width="2"/><rect x="18" y="6" width="12" height="12" fill="#9bbc0f" stroke="#306230" stroke-width="2"/><rect x="18" y="26" width="10" height="3" fill="#333"/><rect x="21.5" y="22.5" width="3" height="10" fill="#333"/><circle cx="32" cy="30" r="2.6" fill="#a4266b"/><circle cx="27" cy="35" r="2.6" fill="#a4266b"/>'},
 gbc:{nome:'Game Boy Color',svg:'<rect x="14" y="2" width="20" height="44" rx="5" fill="#7b4fd0" stroke="#3c2370" stroke-width="2"/><rect x="18" y="6" width="12" height="12" fill="#7fd4ff" stroke="#223" stroke-width="2"/><rect x="18" y="26" width="10" height="3" fill="#221133"/><rect x="21.5" y="22.5" width="3" height="10" fill="#221133"/><circle cx="32" cy="30" r="2.6" fill="#ffd24d"/><circle cx="27" cy="35" r="2.6" fill="#ff5a5a"/>'},
 gba:{nome:'Game Boy Advance',svg:'<rect x="2" y="8" width="44" height="26" rx="10" fill="#6a5acd" stroke="#2d2566" stroke-width="2"/><rect x="15" y="12" width="18" height="15" fill="#9bd36a" stroke="#1c1c2e" stroke-width="2"/><rect x="5" y="19" width="7" height="2.6" fill="#2d2566"/><rect x="7.2" y="16.8" width="2.6" height="7" fill="#2d2566"/><circle cx="39" cy="22" r="2.6" fill="#d6c6ff"/><circle cx="43" cy="17" r="2.6" fill="#d6c6ff"/>'},
 ds:{nome:'Nintendo DS',svg:'<rect x="10" y="2" width="28" height="19" rx="4" fill="#d9dde3" stroke="#555a63" stroke-width="2"/><rect x="15" y="5" width="18" height="12" fill="#7fc4ff"/><rect x="10" y="23" width="28" height="19" rx="4" fill="#d9dde3" stroke="#555a63" stroke-width="2"/><rect x="15" y="26" width="18" height="12" fill="#ffd27f"/>'},
 '3ds':{nome:'Nintendo 3DS',svg:'<rect x="5" y="3" width="38" height="18" rx="4" fill="#2aa8d8" stroke="#0d5578" stroke-width="2"/><rect x="9" y="6" width="30" height="12" fill="#9ee0ff"/><rect x="5" y="23" width="38" height="18" rx="4" fill="#2aa8d8" stroke="#0d5578" stroke-width="2"/><rect x="15" y="26" width="18" height="12" fill="#ffd27f"/><circle cx="10" cy="32" r="2.6" fill="#0d5578"/>'},
 psp:{nome:'PSP',svg:'<rect x="1" y="9" width="46" height="24" rx="10" fill="#23262d" stroke="#000" stroke-width="2"/><rect x="12" y="12" width="24" height="18" fill="#6fb7ff"/><circle cx="41" cy="23" r="2" fill="#7fe08a"/><circle cx="44" cy="19" r="2" fill="#ff7f7f"/><circle cx="44" cy="27" r="2" fill="#7fb7ff"/>'},
 'switch':{nome:'Nintendo Switch',svg:'<rect x="1" y="8" width="11" height="28" rx="5" fill="#2fc4e8" stroke="#0b6a85" stroke-width="2"/><rect x="36" y="8" width="11" height="28" rx="5" fill="#ff5a5a" stroke="#8a1d1d" stroke-width="2"/><rect x="11" y="9" width="26" height="26" fill="#8fd0ff" stroke="#15171c" stroke-width="2"/><circle cx="6.5" cy="17" r="2.2" fill="#0b6a85"/><circle cx="41.5" cy="27" r="2.2" fill="#8a1d1d"/>'},
 ps1:{nome:'PlayStation 1',svg:'<rect x="4" y="14" width="40" height="16" rx="3" fill="#c9c9c9" stroke="#666" stroke-width="2"/><circle cx="24" cy="22" r="7" fill="#a9a9a9" stroke="#666" stroke-width="2"/><circle cx="24" cy="22" r="2" fill="#666"/><rect x="7" y="17" width="6" height="3" fill="#888"/><circle cx="40" cy="20" r="2" fill="#c33"/><circle cx="40" cy="26" r="2" fill="#37a"/>'},
 ps2:{nome:'PlayStation 2',svg:'<rect x="3" y="12" width="42" height="20" rx="3" fill="#23262d" stroke="#000" stroke-width="2"/><rect x="8" y="16" width="26" height="3" fill="#3a3f4a"/><rect x="8" y="21" width="26" height="2.4" fill="#3a3f4a"/><rect x="8" y="25" width="26" height="2.4" fill="#3a3f4a"/><circle cx="40" cy="19" r="2.4" fill="#57d977"/><circle cx="40" cy="26" r="2" fill="#ff5a5a"/>'},
 '16bit':{nome:'Console 16-bit',svg:'<rect x="4" y="14" width="40" height="16" rx="6" fill="#3a3f4a" stroke="#111" stroke-width="2"/><rect x="14" y="9" width="20" height="8" rx="2" fill="#22262e" stroke="#111" stroke-width="2"/><rect x="8" y="20" width="9" height="3" fill="#111"/><rect x="11" y="17" width="3" height="9" fill="#111"/><circle cx="35" cy="20" r="2.6" fill="#ffd24d"/><circle cx="40" cy="25" r="2.6" fill="#ff5a5a"/>'},
 arcade:{nome:'Arcade (fliperama)',svg:'<path d="M14 44V14l6-9h8l6 9v30z" fill="#7b2ff7" stroke="#2b1055" stroke-width="2"/><rect x="17" y="12" width="14" height="13" fill="#2de2ff" stroke="#2b1055" stroke-width="2"/><rect x="16" y="29" width="16" height="4" fill="#ffd24d"/><circle cx="20" cy="38" r="2.4" fill="#ff2e63"/><circle cx="28" cy="38" r="2.4" fill="#2de2ff"/>'},
 servidor:{nome:'Servidor (blocos, estilo Roblox/Minecraft)',svg:'<rect x="8" y="8" width="32" height="32" fill="#5d8a3c" stroke="#2e4a1e" stroke-width="2"/><rect x="8" y="8" width="32" height="10" fill="#7a5230"/><rect x="8" y="24" width="32" height="4" fill="#2e4a1e" opacity=".55"/><rect x="22" y="8" width="4" height="32" fill="#2e4a1e" opacity=".4"/>'},
 pc:{nome:'Computador',svg:'<rect x="6" y="8" width="36" height="24" rx="3" fill="#20304d" stroke="#0d1626" stroke-width="2"/><rect x="9" y="11" width="30" height="18" fill="#7fd4ff"/><rect x="20" y="34" width="8" height="4" fill="#20304d"/><rect x="13" y="38" width="22" height="3" rx="1.5" fill="#20304d"/>'}
};
function icon(tipo,w){var i=ICONES[tipo]||ICONES.pc;w=w||40;
 return '<svg viewBox="0 0 48 48" width="'+w+'" height="'+w+'" role="img" aria-label="'+i.nome+'" style="vertical-align:middle;flex:none"><title>'+i.nome+'</title>'+i.svg+'</svg>'}
function consoleOf(href,tema){
 href=String(href||'');tema=String(tema||'');
 if(/portatil-verde|cobra-contas/.test(href))return 'gb';
 if(/portatil-colorido/.test(href))return 'gbc';
 if(/gba|advance/.test(href))return 'gba';
 if(/hibrido|switch/.test(href))return 'switch';
 if(/corrida-3d|3d-contas/.test(href))return 'ps2';
 if(/robiox/.test(href))return 'servidor';
 if(tema==='consoles')return 'arcade';
 return 'pc';
}
/* --- temas fiéis aos consoles de referência --- */
var TEMAS=[
 {id:'padrao',nome:'Ludopédia (padrão)',ref:'pc',vars:{}},
 {id:'gb',nome:'Game Boy',ref:'gb',vars:{'--bg':'#9bbc0f','--surface':'#cfe08a','--ink':'#0f380f','--muted':'#306230','--line':'#306230','--brand':'#306230','--brand2':'#8bac0f'},fonte:'"Courier New",monospace',tex:'pixel'},
 {id:'gbc',nome:'Game Boy Color',ref:'gbc',vars:{'--bg':'#2b1b4d','--surface':'#fff6e5','--ink':'#2b1b4d','--muted':'#6b5b95','--line':'#c9b8ff','--brand':'#7b4fd0','--brand2':'#ff5a5a'},fonte:'Verdana,Arial,sans-serif',tex:'pixel'},
 {id:'gba',nome:'Game Boy Advance',ref:'gba',vars:{'--bg':'#1c1c3a','--surface':'#f4f1ff','--ink':'#241b4d','--muted':'#5d5490','--line':'#b9aef0','--brand':'#6a5acd','--brand2':'#ffb703'},fonte:'Verdana,Arial,sans-serif',tex:'ceu'},
 {id:'16bit',nome:'Console 16-bit',ref:'16bit',vars:{'--bg':'#14142b','--surface':'#23233f','--ink':'#f4f4ff','--muted':'#a9a9d0','--line':'#3f3f6b','--brand':'#ffd24d','--brand2':'#ff2e63'},fonte:'"Courier New",monospace',tex:'neon'},
 {id:'switch',nome:'Nintendo Switch',ref:'switch',vars:{'--bg':'#e8f6fb','--surface':'#ffffff','--ink':'#1a1a2e','--muted':'#5a6b7a','--line':'#bfe3f2','--brand':'#e60012','--brand2':'#00b7eb'},fonte:'"Segoe UI",Arial,sans-serif',tex:'ceu'},
 {id:'ps2',nome:'PlayStation 2',ref:'ps2',vars:{'--bg':'#0b0d18','--surface':'#1a1e30','--ink':'#eef2ff','--muted':'#9aa7c7','--line':'#2e3654','--brand':'#2e6bff','--brand2':'#57d977'},fonte:'Arial,sans-serif',tex:'metal'},
 {id:'arcade',nome:'Arcade (fliperama)',ref:'arcade',vars:{'--bg':'#12002e','--surface':'#24004d','--ink':'#ffe9ff','--muted':'#c9a9ff','--line':'#5b21b6','--brand':'#ff2e63','--brand2':'#2de2ff'},fonte:'"Courier New",monospace',tex:'neon'},
 {id:'lousa',nome:'Lousa da escola',ref:'pc',vars:{'--bg':'#1e4232','--surface':'#fdfdf8','--ink':'#17301f','--muted':'#4a6b55','--line':'#b9d2c2','--brand':'#24503c','--brand2':'#ffb703'},fonte:'Georgia,serif',tex:'lousa'},
 {id:'servidor',nome:'Servidor de blocos (Roblox/Minecraft)',ref:'servidor',vars:{'--bg':'#87ceeb','--surface':'#f3e9d2','--ink':'#2e2418','--muted':'#6b5a44','--line':'#c9b18c','--brand':'#5d8a3c','--brand2':'#8a5a2b'},fonte:'"Courier New",monospace',tex:'blocos'}
];
function applyTheme(id){
 var t=TEMAS.filter(function(x){return x.id===id})[0]||TEMAS[0];
 var r=document.documentElement;
 ['--bg','--surface','--ink','--muted','--line','--brand','--brand2'].forEach(function(v){r.style.removeProperty(v)});
 Object.keys(t.vars).forEach(function(v){r.style.setProperty(v,t.vars[v])});
 document.body.dataset.eduTema=t.id;
 document.body.style.fontFamily=t.fonte||'';
 if(t.tex&&Q.nivel!=='leve'){document.body.style.backgroundImage='url('+textura(t.tex)+')';document.body.style.backgroundSize=t.id==='gb'?'96px':'160px'}
 else document.body.style.backgroundImage='';
 ls('edu_tema',t.id);
 document.querySelectorAll('[data-edu-tema-btn]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.eduTemaBtn===t.id?'true':'false');b.style.outline=b.dataset.eduTemaBtn===t.id?'3px solid var(--brand2)':''});
 return t;
}

/* --- avatar (boneco): cores salvas em edu_avatar {pele,cabelo,roupa} --- */
var AV_PADRAO={pele:'#f2c79b',cabelo:'#3b2416',roupa:'#1f4fd8'};
var AV_CORES={
 pele:['#ffe0bd','#f2c79b','#e0ac69','#c68642','#8d5524','#5c3a21'],
 cabelo:['#161616','#3b2416','#6b4423','#a9742f','#e8c476','#b5522a','#8a8f98','#7b4fd0'],
 roupa:['#1f4fd8','#0f9d58','#e11d48','#ff7a1a','#7b4fd0','#0891b2','#ffd24d','#374151']};
function avHex(v,padrao){return /^#[0-9a-f]{6}$/i.test(v||'')?String(v).toLowerCase():padrao}
function avatar(){var a={};try{a=JSON.parse(localStorage.getItem('edu_avatar')||'{}')}catch(e){}
 return {pele:avHex(a.pele,AV_PADRAO.pele),cabelo:avHex(a.cabelo,AV_PADRAO.cabelo),roupa:avHex(a.roupa,AV_PADRAO.roupa)}}
function setAvatar(parte,cor){if(!AV_PADRAO[parte])return avatar();
 var a=avatar();a[parte]=avHex(cor,a[parte]);
 try{localStorage.setItem('edu_avatar',JSON.stringify(a))}catch(e){}
 refreshAvatarEls();return a}
function avatarSVG(tamanho){var a=avatar(),t=Math.max(24,Math.min(512,+tamanho||96));
 /* boneco original desenhado: rosto, cabelo, roupa, braços e tênis */
 return '<svg viewBox="0 0 120 140" width="'+t+'" height="'+Math.round(t*140/120)+'" role="img" aria-label="Meu boneco" style="vertical-align:middle;flex:none">'
 +'<ellipse cx="60" cy="132" rx="30" ry="6" fill="#000" opacity="0.18"/>'
 +'<rect x="44" y="100" width="13" height="24" rx="5" fill="#2b3550"/><rect x="63" y="100" width="13" height="24" rx="5" fill="#232c44"/>'
 +'<path d="M40 124h20v7H38a4 4 0 0 1 2-7z" fill="#fff" stroke="#c7cede" stroke-width="2"/><path d="M61 124h20a4 4 0 0 1 2 7H61z" fill="#fff" stroke="#c7cede" stroke-width="2"/>'
 +'<path d="M40 124h20v3H40zM61 124h20v3H61z" fill="'+a.roupa+'"/>'
 +'<path d="M34 66q-13 16-9 36l11 3q1-17 7-27z" fill="'+a.roupa+'"/><path d="M86 66q13 16 9 36l-11 3q-1-17-7-27z" fill="'+a.roupa+'"/>'
 +'<circle cx="29" cy="107" r="7" fill="'+a.pele+'"/><circle cx="91" cy="107" r="7" fill="'+a.pele+'"/>'
 +'<path d="M38 60q22-9 44 0l5 46q-27 8-54 0z" fill="'+a.roupa+'"/>'
 +'<path d="M38 60q22-9 44 0l2 14q-24-8-48 0z" fill="#fff" opacity="0.16"/>'
 +'<path d="M60 78l3.2 6.6 7.3 1-5.3 5.1 1.3 7.2L60 94.5l-6.5 3.4 1.3-7.2-5.3-5.1 7.3-1z" fill="#ffd24d" stroke="#d8920f" stroke-width="1.6" stroke-linejoin="round"/>'
 +'<rect x="52" y="48" width="16" height="14" rx="5" fill="'+a.pele+'"/><rect x="52" y="56" width="16" height="6" fill="#000" opacity="0.10"/>'
 +'<circle cx="31" cy="36" r="6" fill="'+a.pele+'"/><circle cx="89" cy="36" r="6" fill="'+a.pele+'"/>'
 +'<ellipse cx="60" cy="34" rx="29" ry="30" fill="'+a.pele+'"/>'
 +'<path d="M31 34q-3-32 29-33 32 1 29 33-3-15-13-19-4 6-16 6t-16-6q-10 4-13 19z" fill="'+a.cabelo+'"/>'
 +'<path d="M31 34q0 12 4 18l6-3q-4-8-4-17zM89 34q0 12-4 18l-6-3q4-8 4-17z" fill="'+a.cabelo+'"/>'
 +'<path d="M42 30q6-3 11 0M67 30q6-3 11 0" fill="none" stroke="'+a.cabelo+'" stroke-width="3" stroke-linecap="round"/>'
 +'<ellipse cx="48" cy="38" rx="5.4" ry="6.4" fill="#fff"/><ellipse cx="72" cy="38" rx="5.4" ry="6.4" fill="#fff"/>'
 +'<circle cx="48" cy="39" r="3.1" fill="#221a14"/><circle cx="72" cy="39" r="3.1" fill="#221a14"/>'
 +'<circle cx="49.2" cy="37.6" r="1.1" fill="#fff"/><circle cx="73.2" cy="37.6" r="1.1" fill="#fff"/>'
 +'<path d="M60 42q3 5 0 8" fill="none" stroke="#00000033" stroke-width="2.4" stroke-linecap="round"/>'
 +'<ellipse cx="41" cy="49" rx="5.5" ry="3.4" fill="#ff9d9d" opacity="0.55"/><ellipse cx="79" cy="49" rx="5.5" ry="3.4" fill="#ff9d9d" opacity="0.55"/>'
 +'<path d="M50 53q10 8 20 0" fill="none" stroke="#7a3b2e" stroke-width="3.2" stroke-linecap="round"/>'
 +'<path d="M48 62q12 8 24 0l-4 9q-8 5-16 0z" fill="#fff" opacity="0.9"/>'
 +'</svg>'}
function refreshAvatarEls(){document.querySelectorAll('[data-edu-avatar]').forEach(function(el){
 var n=parseInt(el.getAttribute('data-edu-avatar'),10)||64;
 var rot=el.getAttribute('data-edu-avatar-label');
 el.innerHTML=avatarSVG(n)+(rot?'<span>'+rot+'</span>':'')})}
function avatarSelector(host){
 var a=avatar(),rot={pele:'Pele',cabelo:'Cabelo',roupa:'Roupa'};
 host.insertAdjacentHTML('beforeend','<div style="margin-top:14px"><b>🧑 Meu boneco</b>'
 +'<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin-top:8px">'
 +'<div data-edu-av-prev style="background:radial-gradient(circle at 50% 32%,#ffffffcc,transparent 70%),linear-gradient(160deg,#7fd4ff,#c9f2d8);border:2px solid var(--line);border-radius:18px;padding:10px 16px 4px">'+avatarSVG(104)+'</div>'
 +'<div style="flex:1;min-width:min(280px,100%)">'
 +['pele','cabelo','roupa'].map(function(parte){
   return '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin:0 0 9px" role="group" aria-label="Cor: '+rot[parte]+'">'
   +'<b style="width:58px">'+rot[parte]+'</b>'
   +AV_CORES[parte].map(function(cor){var on=a[parte]===cor;
     return '<button type="button" data-edu-av="'+parte+':'+cor+'" aria-pressed="'+on+'" aria-label="'+rot[parte]+' '+cor+'" title="'+cor+'" style="width:44px;height:44px;border-radius:50%;background:'+cor+';cursor:pointer;border:3px solid '+(on?'#ffd24d':'var(--line)')+';box-shadow:'+(on?'0 0 0 3px var(--brand),':'')+'0 3px 8px rgba(0,0,0,.25);color:#fff;font-weight:900">'+(on?'✔':'')+'</button>'}).join('')
   +'<label title="Outra cor" style="display:inline-flex;align-items:center;gap:5px;font-weight:700;cursor:pointer">🎨<input type="color" data-edu-av-custom="'+parte+'" value="'+a[parte]+'" aria-label="Outra cor de '+rot[parte].toLowerCase()+'" style="width:44px;height:44px;border:2px solid var(--line);border-radius:12px;background:transparent;cursor:pointer;padding:2px"></label>'
   +'</div>'}).join('')
 +'<small style="color:var(--muted)">Fica salvo na sua conta e aparece nos jogos.</small>'
 +'</div></div></div>');
 host.querySelectorAll('[data-edu-av]').forEach(function(b){b.onclick=function(){
  var p=b.dataset.eduAv.split(':');setAvatar(p[0],p[1]);
  if(window.EduFX)EduFX.sound('coin');themeSelectorRefresh(host)}});
 host.querySelectorAll('[data-edu-av-custom]').forEach(function(inp){
  inp.addEventListener('input',function(){setAvatar(inp.dataset.eduAvCustom,inp.value);
   var pv=host.querySelector('[data-edu-av-prev]');if(pv)pv.innerHTML=avatarSVG(104)});
  inp.addEventListener('change',function(){themeSelectorRefresh(host)})});
}

function themeSelectorRefresh(host){host.dataset.pronto='';host.innerHTML='';themeSelector(host)}
function themeSelector(host){
 if(!host||host.dataset.pronto)return;host.dataset.pronto='1';
 var atual=ls('edu_tema')||'padrao';
 host.innerHTML='<b style="display:block;margin:0 0 8px">🎨 Tema do console de referência</b><div style="display:flex;flex-wrap:wrap;gap:8px" role="group" aria-label="Escolher tema do console de referência">'+
  TEMAS.map(function(t){return '<button type="button" data-edu-tema-btn="'+t.id+'" aria-pressed="'+(t.id===atual)+'" title="'+t.nome+'" style="display:inline-flex;align-items:center;gap:7px;border:2px solid var(--line);background:var(--surface);color:var(--ink);border-radius:14px;padding:7px 12px;font-weight:800;cursor:pointer;min-height:44px">'+icon(t.ref,34)+t.nome+'</button>'}).join('')+
  '</div><small style="display:block;margin-top:8px;color:var(--muted)">Qualidade neste aparelho: <b>'+Q.nivel+'</b> (automática). '+
  ['leve','medio','alto'].map(function(n){return '<button type="button" data-edu-qual="'+n+'" style="border:1.5px solid var(--line);background:transparent;color:var(--ink);border-radius:99px;padding:3px 11px;font-weight:700;cursor:pointer">'+n+'</button>'}).join(' ')+
  ' <button type="button" data-edu-qual="" style="border:1.5px solid var(--line);background:transparent;color:var(--ink);border-radius:99px;padding:3px 11px;font-weight:700;cursor:pointer">automática</button></small>';
 var cfg={};try{cfg=JSON.parse(localStorage.getItem('edu_gfx')||'{}')}catch(e){}
 var ops=[['particulas','Partículas'],['sombras','Sombras'],['texturas','Texturas'],['sons','Sons'],['animacoes','Animações']];
 host.insertAdjacentHTML('beforeend','<div style="margin-top:10px"><b>⚙️ Configurações gráficas</b><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px">'+
  ops.map(function(o){var on=cfg[o[0]]!==false;return '<button type="button" data-edu-gfx="'+o[0]+'" aria-pressed="'+on+'" style="border:2px solid var(--line);background:var(--surface);color:var(--ink);border-radius:99px;padding:6px 14px;font-weight:800;cursor:pointer;min-height:40px">'+(on?'✔ ':'✖ ')+o[1]+'</button>'}).join('')+'</div></div>');
 host.querySelectorAll('[data-edu-gfx]').forEach(function(b){b.onclick=function(){var g={};try{g=JSON.parse(localStorage.getItem('edu_gfx')||'{}')}catch(e){}
  g[b.dataset.eduGfx]=g[b.dataset.eduGfx]===false?true:false;try{localStorage.setItem('edu_gfx',JSON.stringify(g))}catch(e){}
  if(window.EduFX)EduFX.config=g;themeSelectorRefresh(host)}});
 avatarSelector(host);
 host.querySelectorAll('[data-edu-tema-btn]').forEach(function(b){b.onclick=function(){applyTheme(b.dataset.eduTemaBtn);if(window.EduFX)EduFX.celebrate()}});
 host.querySelectorAll('[data-edu-qual]').forEach(function(b){b.onclick=function(){try{if(b.dataset.eduQual)localStorage.setItem('edu_qualidade',b.dataset.eduQual);else localStorage.removeItem('edu_qualidade')}catch(e){}location.reload()}});
}
function init(){
 aplicaTexturas();
 var salvo=ls('edu_tema');if(salvo&&salvo!=='padrao')applyTheme(salvo);
 var host=document.getElementById('edu-temas');if(host)themeSelector(host);
 refreshAvatarEls();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
/* nuvem chegou depois da pagina abrir (login pelo modal): avatar/tema/config novos aparecem sem recarregar */
window.addEventListener('edu-sync-aplicado',function(){try{
  try{if(window.EduFX)EduFX.config=JSON.parse(localStorage.getItem('edu_gfx')||'{}')}catch(e){}
  var t=ls('edu_tema');if(t&&document.body&&document.body.dataset.eduTema!==t)applyTheme(t);
  refreshAvatarEls();
  var host=document.getElementById('edu-temas');if(host&&host.dataset.pronto)themeSelectorRefresh(host);
 }catch(e){}});
if(window.EduFX){
 EduFX.version=2;try{EduFX.config=JSON.parse(localStorage.getItem('edu_gfx')||'{}')}catch(e){EduFX.config={}}EduFX.quality=Q;EduFX.textura=textura;EduFX.icon=icon;EduFX.icones=ICONES;
 EduFX.consoleOf=consoleOf;EduFX.temas=TEMAS;EduFX.applyTheme=applyTheme;EduFX.themeSelector=themeSelector;
 EduFX.avatar=avatar;EduFX.avatarSVG=avatarSVG;EduFX.setAvatar=setAvatar;EduFX.avatarCores=AV_CORES;
}
window.EduQualidade=Q;
})();

/* ===== Exercícios da SEED: visual e legibilidade (frente seed) =====
   Camada compartilhada SÓ para os 153 jogos exercicios-{en6,en8,rec6,rec9,fin3em}-aulas-*-jogo.html
   (temas ex-* do catalogo.js). Todos têm o mesmo molde inline (#av/.cab/#pergunta/.alts/.alt/.fb/.btn)
   e carregam menu.js, que carrega este edu-fx.js — por isso NÃO é preciso editar os 153 HTML.
   Não mexe em conteúdo, códigos, URLs, lista suspensa (só o tamanho dela) nem em salvamento/conta:
   é CSS injetado + shake no erro (o acerto já celebra com som/confete no bloco acima).
   Leve para o Galaxy A03: gradientes estáticos, sem blur/filtro/imagem nova, animação só transform/opacity
   e desligada com prefers-reduced-motion. Alto contraste (html.edu-hc do menu.js) continua vencendo:
   aqui não há !important. */
(function () {
  'use strict';
  var m = /\/exercicios-(en6|en8|rec6|rec9|fin3em)-aulas-[^/]+-jogo\.html$/.exec(location.pathname);
  if (!m || window.__eduSeedVisual) return;
  var CORES = { /* mesma cor do tema no catalogo.js (rec9 roxo, como no catálogo) */
    en6: ['#c62828', '#7f1d1d'], en8: ['#b91c1c', '#7f1d1d'],
    rec6: ['#0e7490', '#164e63'], rec9: ['#6d28d9', '#3b1470'],
    fin3em: ['#4338ca', '#1e1b4b']
  };
  function aplicar() {
    if (window.__eduSeedVisual) return;
    if (!document.querySelector('#av #pergunta') || !document.querySelector('#av .alts')) return;
    window.__eduSeedVisual = 1;
    var cor = CORES[m[1]];
    var raiz = document.documentElement;
    raiz.classList.add('edu-seed');
    raiz.dataset.eduSeed = m[1];
    raiz.style.setProperty('--seed-cor', cor[0]);
    raiz.style.setProperty('--seed-cor2', cor[1]);
    var st = document.createElement('style');
    st.id = 'edu-seed-css';
    st.textContent = [
      /* fundo com profundidade leve (gradientes estáticos, sem custo por quadro) */
      'html.edu-seed body{background-color:#e7edf8;background-image:radial-gradient(circle at 12% -6%,rgba(255,255,255,.95),rgba(255,255,255,0) 42%),radial-gradient(circle at 105% 12%,var(--seed-cor) 0,rgba(255,255,255,0) 34%),linear-gradient(180deg,#eef3fc,#dde7f6);color:#141d38}',
      'html.edu-seed #av{max-width:940px;padding:clamp(12px,3vw,22px) clamp(10px,3vw,20px) 48px}',
      /* cabeçalho do exercício */
      'html.edu-seed #av .cab{position:relative;overflow:hidden;border-radius:20px;padding:clamp(16px,4vw,24px) clamp(16px,4.5vw,28px);margin-bottom:16px;background:linear-gradient(128deg,var(--seed-cor) 0%,var(--seed-cor2) 78%);box-shadow:0 10px 24px rgba(20,29,56,.28),inset 0 2px 0 rgba(255,255,255,.35)}',
      'html.edu-seed #av .cab::before{content:"";position:absolute;right:-44px;top:-58px;width:170px;height:170px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.34),rgba(255,255,255,0) 68%)}',
      'html.edu-seed #av .cab::after{content:"✏️ SEED";position:absolute;right:14px;bottom:12px;background:rgba(255,255,255,.94);color:#141d38;font:900 12px "Segoe UI",Roboto,Arial,sans-serif;letter-spacing:.08em;padding:5px 11px;border-radius:99px;box-shadow:0 2px 8px rgba(0,0,0,.25)}',
      'html.edu-seed #av .cab h1{position:relative;font-size:clamp(21px,5.4vw,31px);line-height:1.22;letter-spacing:.01em;text-shadow:0 2px 6px rgba(0,0,0,.35);padding-right:86px}',
      'html.edu-seed #av .cab p{position:relative;font-size:clamp(15px,3.9vw,17.5px);line-height:1.4;font-weight:700;opacity:1;margin-top:7px;padding-right:86px}',
      /* barra de progresso e pontos */
      'html.edu-seed #av .barra{font-size:clamp(16px,4.2vw,18.5px);font-weight:900;gap:12px;margin-bottom:14px;color:#141d38}',
      'html.edu-seed #av .prog{height:17px;background:#c3d0e8;border:2px solid #9db1d4;box-shadow:inset 0 2px 4px rgba(20,29,56,.25)}',
      'html.edu-seed #av .prog i{background:repeating-linear-gradient(45deg,var(--seed-cor) 0 14px,var(--seed-cor2) 14px 28px);border-radius:99px;transition:width .45s ease}',
      'html.edu-seed #edu-nav .en-coin{background:#fff7d6;border:2px solid #e3b505;color:#5c4300;border-radius:99px;padding:6px 14px;font-size:16px;font-weight:900;zoom:1}',
      /* cartão e pergunta bem legíveis */
      'html.edu-seed #av .card{background:#fff;border:2px solid #c9d6ee;border-radius:22px;padding:clamp(17px,4.4vw,28px);box-shadow:0 4px 0 rgba(20,29,56,.12),0 16px 34px rgba(20,29,56,.16)}',
      'html.edu-seed #av #pergunta{font-size:clamp(19.5px,4.9vw,25px);line-height:1.55;font-weight:700;color:#101830;margin-bottom:18px;overflow-wrap:break-word}',
      'html.edu-seed #av #pergunta img,html.edu-seed #av .alt img,html.edu-seed #av .fb img{border-radius:14px;border:2px solid #c9d6ee;max-height:62vh;object-fit:contain;background:#fff}',
      'html.edu-seed #av .tb{font-size:.92em;max-width:100%}',
      'html.edu-seed #av .tb td{border:2px solid #8ea3c8;padding:8px 13px;font-weight:800;background:#f4f8ff}',
      /* alternativas: alvo de toque grande, letra em círculo colorido */
      'html.edu-seed #av .alts{gap:13px}',
      'html.edu-seed #av .alt{align-items:center;gap:14px;min-height:60px;border:3px solid #a9bce0;border-radius:17px;padding:15px 17px;font-size:clamp(17.5px,4.5vw,20.5px);line-height:1.45;font-weight:700;color:#101830;background:linear-gradient(180deg,#fff,#f2f6ff);box-shadow:0 3px 0 rgba(20,29,56,.16);transition:transform .12s ease,border-color .12s ease,background .12s ease}',
      'html.edu-seed #av .alt:hover:not(:disabled),html.edu-seed #av .alt:focus-visible{border-color:var(--seed-cor);background:#fff;transform:translateY(-2px)}',
      'html.edu-seed #av .alt:active:not(:disabled){transform:translateY(1px);box-shadow:0 1px 0 rgba(20,29,56,.16)}',
      'html.edu-seed #av .alt>b{width:40px;height:40px;font-size:18px;font-weight:900;color:#fff;background:linear-gradient(150deg,var(--seed-cor),var(--seed-cor2));box-shadow:0 3px 8px rgba(20,29,56,.32),inset 0 2px 0 rgba(255,255,255,.4)}',
      'html.edu-seed #av .alt.ok{border-color:#087f43;background:#d9f4e4;box-shadow:0 3px 0 rgba(8,127,67,.45)}',
      'html.edu-seed #av .alt.ok>b{background:linear-gradient(150deg,#12b76a,#087f43)}',
      'html.edu-seed #av .alt.no{border-color:#c81e1e;background:#ffe1de;box-shadow:0 3px 0 rgba(200,30,30,.4)}',
      'html.edu-seed #av .alt.no>b{background:linear-gradient(150deg,#f04438,#b42318)}',
      'html.edu-seed #av .alt:disabled{opacity:1}',
      /* explicação */
      'html.edu-seed #av .fb{margin-top:16px;border-radius:17px;padding:16px 18px;font-size:clamp(17px,4.3vw,19.5px);line-height:1.58;color:#101830}',
      'html.edu-seed #av .fb.c{background:#d9f4e4;border:3px solid #087f43}',
      'html.edu-seed #av .fb.e{background:#fff1cf;border:3px solid #b77900}',
      'html.edu-seed #av .fb h3{font-size:clamp(19px,4.8vw,22px);margin-bottom:7px}',
      /* botões Próxima / Fazer de novo */
      'html.edu-seed #av .nav{margin-top:18px}',
      'html.edu-seed #av .btn{min-height:58px;border-radius:16px;padding:14px 28px;font-size:clamp(17.5px,4.6vw,20px);font-weight:900;color:#fff;background:linear-gradient(150deg,var(--seed-cor),var(--seed-cor2));box-shadow:0 5px 0 rgba(20,29,56,.35),0 12px 22px rgba(20,29,56,.22)}',
      'html.edu-seed #av .btn:active:not(:disabled){transform:translateY(3px);box-shadow:0 2px 0 rgba(20,29,56,.35)}',
      'html.edu-seed #av .btn:disabled{opacity:.45;box-shadow:none}',
      'html.edu-seed #av .btn.sec{background:#dbe5f5;color:#141d38}',
      '@media(max-width:560px){html.edu-seed #av .nav .btn{flex:1 1 100%}}',
      /* tela final */
      'html.edu-seed #av #jg-fim h2{font-size:clamp(24px,6vw,34px);line-height:1.2}',
      'html.edu-seed #av .nota{font-size:clamp(46px,12vw,72px);color:#087f43;text-shadow:0 3px 0 rgba(8,127,67,.22)}',
      'html.edu-seed #av #nota2{font-size:clamp(17.5px,4.6vw,20px);font-weight:800}',
      'html.edu-seed #av .fonte{font-size:14.5px;font-weight:700;color:#35426b;margin-top:18px}',
      /* lista suspensa do cabeçalho (Matéria/Tema/Jogo): alvo e letra maiores nestes jogos */
      'html.edu-seed #edu-nav .sels{gap:8px;padding:6px;border:2px solid #c9d6ee;border-radius:17px;background:#eef3fc}',
      'html.edu-seed #edu-nav .sels label span{font-size:11px;color:#35426b;padding-left:12px}',
      'html.edu-seed #edu-nav select{min-height:50px;max-width:230px;border:2px solid #a9bce0;background-color:#fff;border-radius:13px;padding:10px 36px 10px 13px;font-size:16.5px;font-weight:800;color:#101830;background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'15\' height=\'9\'%3E%3Cpath d=\'M1.5 1.5l6 6 6-6\' fill=\'none\' stroke=\'%23141830\' stroke-width=\'2.4\' stroke-linecap=\'round\'/%3E%3C/svg%3E");background-position:right 11px center}',
      'html.edu-seed #edu-nav select:focus{outline:3px solid var(--seed-cor);outline-offset:1px;background-color:#fff}',
      'html.edu-seed #edu-nav a.n,html.edu-seed #edu-nav button.ac{min-height:48px;min-width:48px;font-size:16px}',
      'html.edu-seed #edu-nav form.cod button{min-height:44px;font-size:15px;padding:8px 16px}',
      'html.edu-seed #edu-nav form.cod input{font-size:17px;padding:8px 0}',
      '@media(max-width:900px){html.edu-seed #edu-nav select{max-width:none}html.edu-seed #edu-nav .sels label:last-of-type{flex:1.7 1 0}}',
      /* celular estreito: Matéria e Tema lado a lado, Jogo (título longo) na linha inteira */
      '@media(max-width:620px){html.edu-seed #edu-nav .sels{display:grid;grid-template-columns:1fr 1fr;width:100%}html.edu-seed #edu-nav .sels .div{display:none}html.edu-seed #edu-nav .sels label{min-width:0}html.edu-seed #edu-nav .sels label:last-of-type{grid-column:1/-1}}',
      /* modo escuro do aparelho: mantém contraste forte sem clarear a tela toda */
      '@media(prefers-color-scheme:dark){' +
        'html.edu-seed body{background-color:#0e1530;background-image:linear-gradient(180deg,#131c3d,#0b1128);color:#f2f5ff}' +
        'html.edu-seed #av .card{background:#182242;border-color:#3d4f85}' +
        'html.edu-seed #av #pergunta,html.edu-seed #av .fb{color:#f7f9ff}' +
        'html.edu-seed #av .barra{color:#f2f5ff}html.edu-seed #av .prog{background:#2a3763;border-color:#4a5d99}' +
        'html.edu-seed #av .alt{background:linear-gradient(180deg,#22305c,#1b2750);border-color:#5268a8;color:#f7f9ff}' +
        'html.edu-seed #av .alt:hover:not(:disabled),html.edu-seed #av .alt:focus-visible{background:#2a3a6e}' +
        'html.edu-seed #av .alt.ok{background:#0d3d27;border-color:#2fbf71}html.edu-seed #av .alt.no{background:#4a1714;border-color:#ff6b5e}' +
        'html.edu-seed #av .fb.c{background:#0d3d27;border-color:#2fbf71}html.edu-seed #av .fb.e{background:#453207;border-color:#e3b505}' +
        'html.edu-seed #av .tb td{background:#22305c;border-color:#5268a8;color:#f7f9ff}' +
        'html.edu-seed #av .fonte{color:#c3cfee}html.edu-seed #av .nota{color:#4ade80}' +
        'html.edu-seed #edu-nav .sels{background:#131c3d;border-color:#3d4f85}' +
        'html.edu-seed #edu-nav .sels label span{color:#c3cfee}' +
        'html.edu-seed #edu-nav select{background-color:#22305c;border-color:#5268a8;color:#f7f9ff}' +
        'html.edu-seed #edu-nav select{background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'15\' height=\'9\'%3E%3Cpath d=\'M1.5 1.5l6 6 6-6\' fill=\'none\' stroke=\'%23f7f9ff\' stroke-width=\'2.4\' stroke-linecap=\'round\'/%3E%3C/svg%3E")}html.edu-seed #edu-nav select:focus{background-color:#2a3a6e}}',
      '@media(prefers-reduced-motion:reduce){html.edu-seed #av .alt,html.edu-seed #av .prog i{transition:none}html.edu-seed #av .alt:hover:not(:disabled){transform:none}}',
      '@media print{html.edu-seed body{background:#fff}html.edu-seed #av .cab::after{display:none}html.edu-seed #av .card,html.edu-seed #av .alt{box-shadow:none}}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
    /* erro também balança e soa (acerto já celebra no EduFX); não altera a resposta salva */
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest && e.target.closest('#av .alt');
      if (!b) return;
      setTimeout(function () {
        if (b.classList.contains('no') && window.EduFX && EduFX.shake) EduFX.shake(b);
      }, 0);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aplicar);
  else aplicar();
})();
