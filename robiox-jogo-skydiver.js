/* RobIox — SKYDIVER 🪂 (queda livre, estilo Skydiver do celular ~2005)
   Você cai de 3000 m e vê o CHÃO de cima (maquete). Controle a queda para pousar no alvo 🎯:
   · W / S (ou ↑ / ↓) = frente / trás · A / D (ou ← / →) = lados
   · Espaço = ACELERAR (corpo arqueado, cai mais rápido) · Shift = FREAR (abre os braços, cai devagar)
   · Botões ⬇ ACELERAR e ✋ FREAR na tela. Câmera/sensor pelo 📷 (robiox-cam.js): corpo = W/S/A/D, pulo = acelerar.
   Em 4 altitudes aparecem 3 argolas no chão com respostas: sobrevoe a argola certa. Pousar perto do alvo dá mais pontos.
   Requer robiox-quiz-kit.js. */
(function () {
  window.RBX_JOGOS = window.RBX_JOGOS || {};
  var H0 = 3000, NG = 4, GATES = [2500, 1800, 1100, 500], VIDAS = 3;
  var VBASE = 45, VMIN = 22, VMAX = 75, HV = 14;   /* m/s: queda normal, frear, acelerar; velocidade lateral */

  function hsh(n) { var h = Math.sin(n * 127.1 + 311.7) * 43758.5453; return h - Math.floor(h); }
  function embaralha(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }

  function start(api) {
    api = api || {};
    var K = window.RBX_QZKIT;
    if (!K) { try { api.say('Skydiver: carregando…', 1800); } catch (e) { } if (api.onClose) api.onClose(); return; }
    var wrap = K.wrap(), fechado = false, cam = null;
    var av = api.avatarColors || { skin: '#ffcc99', shirt: '#2563eb', pants: '#1e3a8a', hair: '#3f2a14' };
    var cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block;touch-action:none'; wrap.insertBefore(cv, wrap.firstChild);
    var g = cv.getContext('2d'), W = 0, H = 0;
    function tam() { W = cv.width = Math.max(320, wrap.clientWidth || window.innerWidth); H = cv.height = Math.max(320, wrap.clientHeight || window.innerHeight); }
    tam(); window.addEventListener('resize', tam);
    var msg = K.msg(wrap), hud = K.hud(wrap);
    K.btnFechar(wrap, fechar);

    if (!document.getElementById('sk-css')) {
      var cs = document.createElement('style'); cs.id = 'sk-css';
      cs.textContent = '.skq{position:absolute;left:50%;top:44px;transform:translateX(-50%);z-index:30;width:min(640px,calc(100vw - 24px));background:rgba(15,23,42,.88);color:#fff;border:2px solid #7dd3fc;border-radius:16px;padding:8px 14px;font:800 17px/1.35 system-ui,Arial;text-align:center;pointer-events:none}' +
        '.skq .t{font-size:12px;color:#bae6fd}.skq .h{font-size:clamp(20px,5vw,28px);font-weight:900;color:#fde047;margin:2px 0}' +
        '.skj{position:absolute;right:14px;bottom:20px;z-index:30;width:92px;height:92px;border-radius:50%;border:4px solid #fff;background:#0ea5e9;color:#fff;font:900 13px system-ui;box-shadow:0 4px 14px rgba(0,0,0,.4);touch-action:none}' +
        '.skd{position:absolute;right:14px;bottom:122px;z-index:30;width:70px;height:70px;border-radius:50%;border:4px solid #fff;background:#64748b;color:#fff;font:900 12px system-ui;box-shadow:0 4px 14px rgba(0,0,0,.4);touch-action:none}';
      document.head.appendChild(cs);
    }
    var card = document.createElement('div'); card.className = 'skq'; card.style.display = 'none'; wrap.appendChild(card);
    var bj = document.createElement('button'); bj.className = 'skj'; bj.textContent = '⬇ ACELERAR'; wrap.appendChild(bj);
    var bd = document.createElement('button'); bd.className = 'skd'; bd.textContent = '✋ FREAR'; wrap.appendChild(bd);
    var vf = { acc: false, dec: false };
    function segura(b, k) {
      b.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); vf[k] = true; });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { b.addEventListener(ev, function () { vf[k] = false; }); });
    }
    segura(bj, 'acc'); segura(bd, 'dec');

    /* ---------- perguntas ---------- */
    function getQ() {
      var q = null, top = '';
      try { var ts = api.topics ? api.topics() : []; top = ts[Math.floor(Math.random() * ts.length)]; q = api.B.make(api.ANO, top, api.tier ? api.tier() : 2); } catch (e) { q = null; }
      if (!q || q.q == null) { var a = 3 + Math.floor(Math.random() * 7), b = 2 + Math.floor(Math.random() * 8); q = { q: 'Quanto é ' + a + ' × ' + b + '?', a: String(a * b), d: [String(a * b + a), String(a * b - b), String(a * b + 1)] }; }
      q.topic = q.topic || top || 'Matemática'; return q;
    }
    function opcoes(q) {
      var A = String(q.a), seen = {}, ds = []; seen[A] = 1;
      (q.d || []).map(String).forEach(function (x) { if (!seen[x] && ds.length < 2) { seen[x] = 1; ds.push(x); } });
      var n = parseFloat(A), k = 1; while (ds.length < 2) { var f = isFinite(n) ? String(n + k * (k % 2 ? 1 : -2)) : A + '?'.repeat(k); k++; if (!seen[f]) { seen[f] = 1; ds.push(f); } }
      return embaralha([A].concat(ds));
    }

    /* ---------- estado ---------- */
    var G = null, objs = [], nuvens = [], keys = {}, ptr = null, wh = 0, raf = 0, last = 0, flash = 0, shake = 0, boxEl = null;
    function gera() {   /* obstáculos, moedas e nuvens espalhados pelo caminho (mundo em metros) */
      objs = []; nuvens = [];
      for (var i = 0; i < 42; i++) {
        var r = Math.random(), h = 150 + Math.random() * 2700, bad = false;
        GATES.forEach(function (ga) { if (Math.abs(h - ga) < 150) bad = true; }); if (bad) continue;
        var t = r < .42 ? 'bird' : r < .66 ? 'drone' : 'coin';
        objs.push({ t: t, x: (Math.random() * 2 - 1) * 170, y: (Math.random() * 2 - 1) * 170, h: h, vx: (Math.random() * 2 - 1) * 4, got: false });
      }
      for (var j = 0; j < 30; j++) nuvens.push({ x: (Math.random() * 2 - 1) * 400, y: (Math.random() * 2 - 1) * 400, r: 60 + Math.random() * 90 });
    }
    function novo() {
      var ang = Math.random() * Math.PI * 2, dist = 90 + Math.random() * 90;
      G = { h: H0, gx: 0, gy: 0, vx: 0, vy: 0, vz: VBASE, vidas: VIDAS, moedas: 0, pts: 0, gi: 0, q: null, opts: null, hoops: null, galt: 0,
        inv: 0, fim: false, t0: performance.now(), acertos: 0, tx: Math.cos(ang) * dist, ty: Math.sin(ang) * dist, pouso: null };
      gera(); card.style.display = 'none';
    }
    function jogar() { novo(); bj.style.display = ''; bd.style.display = ''; msg('🪂 Saltou! Controle a queda e pouse no alvo 🎯', 2000); }

    /* ---------- entrada ---------- */
    function kd(e) {
      var c = e.code;
      if (c === 'Escape') { fechar(); return; }
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'ShiftLeft', 'ShiftRight'].indexOf(c) < 0) return;
      keys[c] = true; e.preventDefault();
    }
    function ku(e) { keys[e.code] = false; }
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    /* mouse: o boneco vai na direção do ponteiro (sem precisar clicar). Botão esquerdo = acelerar, direito = frear. Roda do mouse = acelera/freia. */
    function ptrMove(e) { var r = cv.getBoundingClientRect(); ptr = { ax: cl((e.clientX - r.left - r.width / 2) / (r.width * .3), -1, 1), ay: cl(-(e.clientY - r.top - r.height / 2) / (r.height * .3), -1, 1), tipo: e.pointerType }; }
    cv.addEventListener('pointermove', ptrMove);
    cv.addEventListener('pointerdown', function (e) { ptrMove(e); if (e.button === 0) vf.acc = true; if (e.button === 2) vf.dec = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { } });
    function soltaPtr(e) { if (e.button === 0) vf.acc = false; if (e.button === 2) vf.dec = false; if (e.pointerType !== 'mouse') ptr = null; }
    cv.addEventListener('pointerup', soltaPtr); cv.addEventListener('pointercancel', soltaPtr);
    cv.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') ptr = null; });
    cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    function roda(e) { if (!G || G.fim) return; e.preventDefault(); wh = cl(wh - e.deltaY / 240, -1, 1); }   /* rolar para cima = acelerar; para baixo = frear */
    window.addEventListener('wheel', roda, { passive: false });
    /* gamepad: analógico esquerdo = direção; A = acelerar; B = frear */
    function pad() {
      var gs = navigator.getGamepads ? navigator.getGamepads() : [], p = null;
      for (var i = 0; i < gs.length; i++) if (gs[i] && gs[i].connected) { p = gs[i]; break; }
      if (!p) return null;
      var dz = function (v) { return Math.abs(v) < .15 ? 0 : v; };
      return { x: dz(p.axes[0] || 0), y: -dz(p.axes[1] || 0), acc: !!(p.buttons[0] && p.buttons[0].pressed), dec: !!(p.buttons[1] && p.buttons[1].pressed) };
    }

    /* ---------- fluxo ---------- */
    function caixa(html) { var el = document.createElement('div'); el.className = 'qzl'; el.innerHTML = '<div class="box">' + html + '</div>'; wrap.appendChild(el); el.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); return el; }
    function tira() { if (boxEl && boxEl.parentNode) boxEl.parentNode.removeChild(boxEl); boxEl = null; }
    function menu() {
      G = null; card.style.display = 'none'; bj.style.display = 'none'; bd.style.display = 'none';
      boxEl = caixa('<h2>🪂 Skydiver</h2>' +
        '<p>Você salta de <b>3000 m</b> e vê o chão de cima. Controle a queda com <b>W S A D</b>: frente, trás e lados. <b>Espaço</b> acelera (arqueia o corpo), <b>Shift</b> freia (abre os braços).</p>' +
        '<p>Em 4 altitudes aparecem <b>3 argolas no chão</b> com respostas: sobrevoe a <b>certa</b>. Errou ou bateu em pássaro/drone = perde uma vida (❤️ × 3). Pouse no <b>🎯 alvo</b> com círculos de pontuação.</p>' +
        '<div class="row"><button class="g" data-a="j">▶ Saltar</button>' + (window.RBX_CAM ? '<button class="k" data-a="c">📷 Saltar com câmera / sensor</button>' : '') + '</div>' +
        '<p style="font-size:12px;opacity:.75">Mouse: o boneco vai na direção do ponteiro · botão esquerdo acelera, direito freia · roda do mouse acelera/freia. Gamepad: analógico esquerdo voa, A acelera, B freia. Celular: arraste o dedo; botões ⬇ e ✋. Câmera: corpo = W/S/A/D; pulo = acelerar.</p>');
      boxEl.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return; tira();
        if (b.dataset.a === 'c' && window.RBX_CAM && !cam) cam = RBX_CAM.start({ root: wrap, auto: false, alvo: function () { return !fechado && !!wrap.parentNode; } });
        jogar();
      });
    }
    function fim(venceu, titulo, extra) {
      G.fim = true; card.style.display = 'none'; bj.style.display = 'none'; bd.style.display = 'none';
      var ganho = Math.floor(G.pts / 10) + G.moedas; try { api.gain(ganho, venceu ? 3 : 0); } catch (e) { }
      var t = (performance.now() - G.t0) / 1000;
      boxEl = caixa('<h2>' + titulo + '</h2>' + (extra || '') +
        '<p>⭕ Argolas certas: <b>' + G.acertos + '/' + NG + '</b> · 🪙 Moedas: <b>' + G.moedas + '</b> · ⭐ ' + G.pts + ' pontos · ⏱ ' + Math.floor(t) + ' s</p>' +
        '<div class="row"><button class="g" data-a="n">🔁 Saltar de novo</button><button data-a="s">🚪 Sair</button></div>');
      boxEl.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; tira(); if (b.dataset.a === 's') fechar(); else jogar(); });
    }
    function bate() {
      if (G.inv > 0) return; G.vidas--; G.inv = 1.6; flash = .35; shake = .35; K.beep(150, .25, 'sawtooth', .05);
      msg('💥 Bateu! ❤️ ' + Math.max(0, G.vidas), 900); if (G.vidas <= 0) fim(false, '💥 Sem paraquedas!', '<p>Batidas demais no caminho.</p>');
    }
    function resolveArgola() {
      var i = -1; G.hoops.forEach(function (ho, k) { if (i < 0 && Math.hypot(G.gx - ho.x, G.gy - ho.y) < 14) i = k; });
      var ok = i >= 0 && G.opts[i] === String(G.q.a);
      try { api.log({ q: G.q.q, a: String(G.q.a), topic: G.q.topic, tier: 1 }, ok, 1); } catch (e) { }
      flash = .5; K.beep(ok ? 880 : 170, .3, ok ? 'triangle' : 'sawtooth', .05);
      if (ok) { G.acertos++; G.pts += 60; G.moedas += 5; msg('✅ Argola certa! +5 🪙', 1400); }
      else { G.vidas--; shake = .5; msg(i < 0 ? '⏱ Não passou por nenhuma argola!' : '❌ Era ' + G.q.a + '. ❤️ ' + Math.max(0, G.vidas), 1800); }
      G.q = null; G.opts = null; G.hoops = null; G.gi++; card.style.display = 'none';
      if (G.vidas <= 0) fim(false, '💥 Sem vidas!', '<p>Erros nas argolas acabaram com o paraquedas.</p>');
    }
    function pousa() {
      var d = Math.hypot(G.gx - G.tx, G.gy - G.ty), base = d < 10 ? 100 : d < 25 ? 60 : d < 50 ? 30 : 0;
      G.pts += base; G.pouso = { d: d, base: base };
      var tit = base >= 60 ? '🎯 Pouso no centro!' : base > 0 ? '🪂 Pouso perto do alvo' : '🪂 Pouso longe do alvo';
      fim(true, tit, '<p>Distância do alvo: <b>' + Math.round(d) + ' m</b> · pontos do pouso: <b>+' + base + '</b></p>');
    }

    /* ---------- laço ---------- */
    function passo(dt) {
      var ax = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
      var ay = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
      if (ptr) { ax = ptr.ax; ay = ptr.ay; }
      var acc = keys.Space || vf.acc, dec = keys.ShiftLeft || keys.ShiftRight || vf.dec;
      var p = pad();
      if (p) { if (p.x) ax = p.x; if (p.y) ay = p.y; if (p.acc) acc = true; if (p.dec) dec = true; }
      wh *= Math.max(0, 1 - dt * 1.2);   /* roda do mouse: rolou, acelera ou freia até voltar ao normal */
      /* velocidade vertical (queda) */
      var alvoZ = wh > .02 ? VBASE + wh * (VMAX - VBASE) : wh < -.02 ? VBASE + wh * (VBASE - VMIN) : acc ? VMAX : dec ? VMIN : VBASE;
      G.vz += (alvoZ - G.vz) * Math.min(1, dt * 1.6);      /* velocidade no chão (frente/trás/lados) */
      G.vx += (ax * HV - G.vx) * Math.min(1, dt * 3); G.vy += (ay * HV - G.vy) * Math.min(1, dt * 3);
      G.gx += G.vx * dt; G.gy += G.vy * dt; G.h -= G.vz * dt;
      G.pts = Math.max(G.pts, Math.floor((H0 - G.h) / 10) + G.moedas * 10 + G.acertos * 60);
      if (G.inv > 0) G.inv -= dt;
      for (var i = 0; i < objs.length; i++) {
        var o = objs[i];
        if (o.t !== 'coin') o.x += o.vx * dt;
        var dz = Math.abs(o.h - G.h), dd = Math.hypot(o.x - G.gx, o.y - G.gy);
        if (o.t === 'coin') { if (!o.got && dz < 8 && dd < 10) { o.got = true; G.moedas++; K.beep(1100 + (G.moedas % 5) * 80, .06, 'square', .03); } }
        else if (dz < 7 && dd < 8) bate();
      }
      if (G.q && G.h <= G.galt) resolveArgola();
      if (!G.fim && !G.q && G.gi < NG && G.h <= GATES[G.gi]) {
        G.q = getQ(); G.opts = opcoes(G.q); G.galt = GATES[G.gi] - 300;
        G.hoops = [{ x: G.gx - 46, y: G.gy }, { x: G.gx, y: G.gy }, { x: G.gx + 46, y: G.gy }];
      }
      if (G.q) {
        card.innerHTML = '<div class="t">⭕ Argola ' + (G.gi + 1) + '/' + NG + ' · sobrevoe a argola da resposta certa (esquerda / meio / direita)</div><div class="h">' + String(G.q.q).replace(/</g, '&lt;') + '</div>';
        card.style.display = '';
      }
      if (!G.fim && G.h <= 0) { G.h = 0; pousa(); }
    }

    /* ---------- desenho: visão de cima, o chão (maquete) cresce ao cair ---------- */
    function desenha(tt) {
      g.save(); if (shake > 0) g.translate((Math.random() - .5) * 14 * shake, (Math.random() - .5) * 14 * shake);
      var k = .12 + .9 * (1 - G.h / H0), cx = W / 2, cy = H / 2;
      function sx(x) { return cx + (x - G.gx) * k; } function sy(y) { return cy - (y - G.gy) * k; }
      /* chão */
      g.fillStyle = '#4ade80'; g.fillRect(0, 0, W, H);
      var span = W / (2 * k), y0 = G.gy - H / (2 * k), y1 = G.gy + H / (2 * k), x0 = G.gx - span, x1 = G.gx + span;
      g.strokeStyle = 'rgba(21,128,61,.55)'; g.lineWidth = 1;
      for (var gx = Math.floor(x0 / 100) * 100; gx <= x1; gx += 100) { g.beginPath(); g.moveTo(sx(gx), 0); g.lineTo(sx(gx), H); g.stroke(); }
      for (var gy = Math.floor(y0 / 100) * 100; gy <= y1; gy += 100) { g.beginPath(); g.moveTo(0, sy(gy)); g.lineTo(W, sy(gy)); g.stroke(); }
      /* rios e casas para dar escala */
      /* paisagem vista de cima: rio, estradas, casas e árvores (sempre iguais no mesmo lugar do mundo) */
      var cs = k < .2 ? 400 : k < .4 ? 200 : 100;
      g.strokeStyle = '#38bdf8'; g.lineCap = 'round'; g.lineWidth = Math.max(4, 60 * k); g.beginPath();
      for (var rxw = x0; rxw <= x1; rxw += 20) { var ryw = 500 + 90 * Math.sin(rxw / 170); if (rxw === x0) g.moveTo(sx(rxw), sy(ryw)); else g.lineTo(sx(rxw), sy(ryw)); }
      g.stroke();
      g.fillStyle = '#d6d3d1';
      for (var ex = Math.floor(x0 / 200) * 200; ex <= x1; ex += 200) g.fillRect(sx(ex) - Math.max(2, 10 * k), 0, Math.max(4, 20 * k), H);
      for (var ey = Math.floor(y0 / 200) * 200; ey <= y1; ey += 200) g.fillRect(0, sy(ey) - Math.max(2, 10 * k), W, Math.max(4, 20 * k));
      var roof = ['#ef4444', '#f59e0b', '#a16207', '#7c3aed', '#0ea5e9'];
      for (var cxi = Math.floor(x0 / cs); cxi * cs <= x1; cxi++) for (var cyi = Math.floor(y0 / cs); cyi * cs <= y1; cyi++) {
        var mx = cxi * cs + cs / 2, my = cyi * cs + cs / 2, rv = hsh(cxi * 17 + cyi * 31);
        if (rv > .62) { var hs = Math.max(3, cs * .3 * k); g.fillStyle = roof[Math.floor(hsh(cxi + cyi * 7) * roof.length)]; g.fillRect(sx(mx) - hs / 2, sy(my) - hs / 2, hs, hs); }
        else if (rv > .3) { var tr = Math.max(2, cs * .14 * k); g.fillStyle = '#166534'; g.beginPath(); g.arc(sx(mx + cs * .2), sy(my - cs * .2), tr, 0, 7); g.fill(); }
      }
      /* alvo com círculos de pontuação */
      var tX = sx(G.tx), tY = sy(G.ty);
      [[50, 'rgba(239,68,68,.45)'], [25, 'rgba(250,204,21,.6)'], [10, 'rgba(255,255,255,.85)']].forEach(function (c) { g.fillStyle = c[1]; g.beginPath(); g.arc(tX, tY, Math.max(3, c[0] * k), 0, 7); g.fill(); });
      g.fillStyle = '#dc2626'; g.beginPath(); g.arc(tX, tY, Math.max(2, 2 * k), 0, 7); g.fill();
      g.font = '800 12px system-ui,Arial'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.strokeStyle = 'rgba(15,23,42,.9)'; g.lineWidth = 3; g.strokeText('🎯 alvo  10 · 25 · 50 pts', tX, tY - Math.max(14, 50 * k) - 6); g.fillText('🎯 alvo  10 · 25 · 50 pts', tX, tY - Math.max(14, 50 * k) - 6);
      /* moedas e obstáculos no ar (aparecem conforme a altitude) */
      objs.forEach(function (o) {
        var dh = o.h - G.h; if (o.got || o.t === 'coin' && dh > 900) return;
        var x = sx(o.x), y = sy(o.y), a = cl(1 - Math.abs(dh) / 900, .15, 1);
        g.globalAlpha = a;
        if (o.t === 'coin') { g.fillStyle = '#facc15'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.strokeStyle = '#a16207'; g.lineWidth = 2; g.stroke(); }
        else if (o.t === 'bird') { var fl = Math.sin(tt * 10 + o.h) * 6; g.strokeStyle = '#1f2937'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 14, y - fl); g.lineTo(x, y); g.lineTo(x + 14, y - fl); g.stroke(); }
        else { g.fillStyle = '#334155'; g.beginPath(); g.ellipse(x, y, 13, 6, 0, 0, 7); g.fill(); g.fillStyle = '#ef4444'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
        g.globalAlpha = 1;
      });
      /* argolas da pergunta */
      if (G.hoops) G.hoops.forEach(function (ho, i) {
        var x = sx(ho.x), y = sy(ho.y), r = Math.max(12, 12 * k);
        g.strokeStyle = '#f97316'; g.lineWidth = Math.max(3, 4 * k); g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
        var t = String(G.opts[i]); g.font = '900 15px system-ui,Arial'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(15,23,42,.9)'; g.strokeText(t, x, y - r - 6); g.fillStyle = '#fde047'; g.fillText(t, x, y - r - 6);
      });
      /* nuvens: somem quando estamos perto do chão */
      var va = cl((G.h - 300) / 1500, 0, .55);
      g.fillStyle = 'rgba(255,255,255,' + va + ')'; nuvens.forEach(function (n) { g.beginPath(); g.arc(sx(n.x), sy(n.y), n.r * k, 0, 7); g.fill(); });
      /* névoa de altitude */
      g.fillStyle = 'rgba(186,230,253,' + cl((G.h - 1200) / 2400, 0, .35) + ')'; g.fillRect(0, 0, W, H);
      /* seta para o alvo quando ele sai da tela */
      var tdx = G.tx - G.gx, tdy = G.ty - G.gy, tdist = Math.hypot(tdx, tdy);
      if (tX < 0 || tX > W || tY < 0 || tY > H) {
        var ang = Math.atan2(-tdy, tdx), ex = cx + Math.cos(ang) * Math.min(W, H) * .42, ey = cy + Math.sin(ang) * Math.min(W, H) * .42;
        g.fillStyle = '#fde047'; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex - 14 * Math.cos(ang - .4), ey - 14 * Math.sin(ang - .4)); g.lineTo(ex - 14 * Math.cos(ang + .4), ey - 14 * Math.sin(ang + .4)); g.closePath(); g.fill();
      }
      /* você: visto de cima, em queda de barriga para baixo */
      var acc = keys.Space || vf.acc, dec = keys.ShiftLeft || keys.ShiftRight || vf.dec, sp = dec ? .45 : acc ? .75 : 1;
      var pisca = G.inv > 0 && Math.floor(tt * 14) % 2, vd = null; try { vd = cam && cam.video ? cam.video() : null; } catch (e) { }
      if (!pisca) {
        g.strokeStyle = av.shirt; g.lineWidth = 9; g.lineCap = 'round';
        g.beginPath(); g.moveTo(cx - 8, cy - 4); g.lineTo(cx - 34 * sp, cy - 12 * sp); g.moveTo(cx + 8, cy - 4); g.lineTo(cx + 34 * sp, cy - 12 * sp); g.stroke();
        g.strokeStyle = av.pants; g.beginPath(); g.moveTo(cx - 5, cy + 12); g.lineTo(cx - 16 * sp, cy + 34 * sp); g.moveTo(cx + 5, cy + 12); g.lineTo(cx + 16 * sp, cy + 34 * sp); g.stroke();
        g.fillStyle = av.shirt; g.beginPath(); g.ellipse(cx, cy + 2, 12, 20, 0, 0, 7); g.fill();
        if (vd && vd.videoWidth) {   /* 🙂 seu rosto na cabeça (só no seu aparelho) */
          var vw = vd.videoWidth, vh = vd.videoHeight, sw = vw * .46, sxv = (vw - sw) / 2, syv = Math.max(0, vh * .08);
          g.save(); g.beginPath(); g.arc(cx, cy - 22, 11, 0, 7); g.clip(); g.translate(cx, 0); g.scale(-1, 1);
          try { g.drawImage(vd, sxv, syv, sw, Math.min(sw, vh - syv), -11, cy - 33, 22, 22); } catch (e) { } g.restore();
          g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy - 22, 11, 0, 7); g.stroke();
        } else { g.fillStyle = av.skin; g.beginPath(); g.arc(cx, cy - 22, 10, 0, 7); g.fill(); g.fillStyle = av.hair; g.beginPath(); g.arc(cx, cy - 24, 10, Math.PI, 0); g.fill(); }
      }
      if (G.pouso) { /* nada: a tela de fim cuida disso */ }
      if (flash > 0) { g.fillStyle = 'rgba(255,255,255,' + Math.min(.5, flash) + ')'; g.fillRect(-20, -20, W + 40, H + 40); }
      g.restore();
    }
    function loop(ts) {
      if (fechado) return; raf = requestAnimationFrame(loop);
      var dt = Math.max(0, Math.min(.05, (ts - (last || ts)) / 1000)); last = ts; var tt = ts / 1000;
      if (flash > 0) flash -= dt; if (shake > 0) shake -= dt;
      if (!G) { g.fillStyle = '#7dd3fc'; g.fillRect(0, 0, W, H); hud([]); return; }
      if (!G.fim) passo(dt);
      if (!G) return;
      desenha(tt);
      hud(['⛅ ' + Math.max(0, Math.round(G.h)) + ' m', '❤️ '.repeat(Math.max(0, G.vidas)) || '💔', '🪙 ' + G.moedas, '⭕ ' + Math.min(G.gi, NG) + '/' + NG, '🎯 ' + Math.round(Math.hypot(G.tx - G.gx, G.ty - G.gy)) + ' m']);
    }
    function fechar() {
      if (fechado) return; fechado = true; cancelAnimationFrame(raf);
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('resize', tam); window.removeEventListener('wheel', roda);
      try { if (cam) cam.stop(); } catch (e) { }
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      if (api.onClose) api.onClose();
    }
    window.__skyTest = function () { return G; };   /* gancho de teste sintético */
    raf = requestAnimationFrame(loop);
    menu();
  }

  window.RBX_JOGOS.skydiver = {
    nome: 'Skydiver 🪂', icone: '🪂', destaque: true, servidor: true,
    desc: 'Queda livre de 3000 m: controle frente, trás, lados, acelerar e frear, sobrevoe a argola da resposta certa e pouse no alvo. Dá para jogar com câmera ou sensor do celular!',
    start: start
  };
})();
