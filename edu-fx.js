/* edu-fx.js — camada leve de gráficos, física e controles adaptáveis da Ludopédia.
   Canvas 2D, sem bibliotecas. API: EduFX.celebrate(x,y), EduFX.shake(el),
   EduFX.enhanceDrag(el,{targets,onDrop}), EduFX.sound('ok'|'err').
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
    '@media print{#edu-fx-canvas{display:none!important}}';
  (document.head || document.documentElement).appendChild(css);

  /* ---------- som curto via WebAudio (respeita mudo) ---------- */
  var AC = null;
  function muted() {
    try {
      return window.EDU_MUDO === true || localStorage.getItem('edu_mudo') === '1' ||
        localStorage.getItem('edu_som') === '0';
    } catch (e) { return false; }
  }
  function sound(kind) {
    if (muted() || RM.matches) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
      var notes = kind === 'err' ? [196, 147] : [659, 880, 1319];
      notes.forEach(function (f, i) {
        var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + i * 0.09;
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.12, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.24);
      });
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
    if (RM.matches || document.hidden) return;
    canvas();
    var n = Math.round((opts.n || 46) * quality);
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
    if (!el || RM.matches || !el.animate) return;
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
        addEventListener('pointerup', function h() {
          t.classList.remove('edu-fx-lift');
          removeEventListener('pointerup', h);
        });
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
