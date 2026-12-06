/* RobIox — RAFTING DAS CACHOEIRAS 🛶🌊 (jogo esportivo, estilo "River Rush" do Xbox 360 Kinect)
   Desça o rio de bote: incline para os lados para desviar das pedras, PULE os troncos, pegue moedas.
   A cada cachoeira aparece uma pergunta: escolha a faixa do rio com a resposta certa e despenque! 5 cachoeiras = chegou ao mar.
   Controles: ← → / A D (ou arraste o dedo) · Espaço / ↑ / botão PULAR · e o controle por 📷 câmera / 📱 sensor (robiox-cam.js):
   o painel só envia A / D / Espaço, que é exatamente o que o jogo usa. Requer robiox-quiz-kit.js. */
(function () {
  window.RBX_JOGOS = window.RBX_JOGOS || {};
  var NG = 5, GATE = 520, VIDAS = 3;

  function hsh(n) { var h = Math.sin(n * 127.1 + 311.7) * 43758.5453; return h - Math.floor(h); }
  function embaralha(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }

  function start(api) {
    api = api || {};
    var K = window.RBX_QZKIT;
    if (!K) { try { api.say('Rafting: carregando…', 1800); } catch (e) { } if (api.onClose) api.onClose(); return; }
    var wrap = K.wrap(), fechado = false, cam = null;
    wrap.classList.add('rfw');
    var av = api.avatarColors || { skin: '#ffcc99', shirt: '#2563eb', pants: '#1e3a8a', hair: '#3f2a14' };
    var cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block;touch-action:none'; wrap.insertBefore(cv, wrap.firstChild);
    var g = cv.getContext('2d'), W = 0, H = 0, HY = 0, RY = 0, HW = 0;
    function tam() { W = cv.width = Math.max(320, wrap.clientWidth || window.innerWidth); H = cv.height = Math.max(320, wrap.clientHeight || window.innerHeight); HY = H * .34; RY = H * .8; HW = Math.min(W * .46, H * .62); }
    tam(); window.addEventListener('resize', tam);
    var msg = K.msg(wrap), hud = K.hud(wrap);
    K.btnFechar(wrap, fechar);

    if (!document.getElementById('rf-css')) {
      var cs = document.createElement('style'); cs.id = 'rf-css';
      cs.textContent = '.rfq{position:absolute;left:50%;top:44px;transform:translateX(-50%);z-index:30;width:min(640px,calc(100vw - 24px));background:rgba(15,23,42,.88);color:#fff;border:2px solid #7dd3fc;border-radius:16px;padding:8px 14px;font:800 17px/1.35 system-ui,Arial;text-align:center;pointer-events:none}' +
        '.rfq .t{font-size:12px;color:#bae6fd}.rfq .h{font-size:clamp(20px,5vw,28px);font-weight:900;color:#fde047;margin:2px 0}' +
        '.rfj{position:absolute;right:14px;bottom:20px;z-index:30;width:92px;height:92px;border-radius:50%;border:4px solid #fff;background:#f59e0b;color:#fff;font:900 15px system-ui;box-shadow:0 4px 14px rgba(0,0,0,.4);touch-action:none}';
      document.head.appendChild(cs);
    }
    var card = document.createElement('div'); card.className = 'rfq'; card.style.display = 'none'; wrap.appendChild(card);
    var bj = document.createElement('button'); bj.className = 'rfj'; bj.textContent = '⤒ PULAR'; wrap.appendChild(bj);
    bj.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); pula(); });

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
    var G = null, objs = [], nextZ = 0, keys = {}, tgt = null, raf = 0, last = 0, flash = 0, shake = 0, boxEl = null;
    function novo() {
      G = { d: 0, x: 0, vx: 0, jh: 0, jv: 0, v: 14, vidas: VIDAS, moedas: 0, pts: 0, gate: 1, q: null, opts: null, queda: 0, inv: 0, fim: false, t0: performance.now(), acertos: 0, resultado: null, pausa: false };
      objs = []; nextZ = 22; card.style.display = 'none';
    }
    function spawn() {
      while (nextZ < G.d + 110) {
        var z = nextZ, gz = G.gate * GATE; nextZ += 9 + Math.random() * 8;
        if (G.gate <= NG && z > gz - 100 && z < gz + 8) { nextZ = Math.max(nextZ, gz + 8); continue; }
        var r = Math.random(), x = (Math.random() * 2 - 1) * .8;
        if (r < .34) objs.push({ t: 'rock', x: x, z: z });
        else if (r < .62) objs.push({ t: 'log', x: x * .8, z: z });
        else { for (var i = 0; i < 5; i++) objs.push({ t: 'coin', x: cl(x + Math.sin(i * .9) * .25, -.88, .88), z: z + i * 2.2 }); nextZ = Math.max(nextZ, z + 12); }
      }
    }
    function pula() { if (!G || G.fim || G.pausa || G.queda > 0) return; if (G.jh <= .02) { G.jv = 6.6; K.beep(520, .08, 'triangle', .04); } }

    /* ---------- entrada ---------- */
    function kd(e) {
      var c = e.code;
      if (c === 'Escape') { fechar(); return; }
      if (c === 'KeyA' || c === 'ArrowLeft') keys.L = true; else if (c === 'KeyD' || c === 'ArrowRight') keys.R = true;
      else if (c === 'Space' || c === 'ArrowUp') { if (!e.repeat) pula(); } else return;
      e.preventDefault();
    }
    function ku(e) { var c = e.code; if (c === 'KeyA' || c === 'ArrowLeft') keys.L = false; else if (c === 'KeyD' || c === 'ArrowRight') keys.R = false; }
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    function px(e) { var r = cv.getBoundingClientRect(); return ((e.clientX - r.left) / r.width * W - W / 2) / HW; }
    cv.addEventListener('pointerdown', function (e) { tgt = cl(px(e), -.9, .9); try { cv.setPointerCapture(e.pointerId); } catch (x) { } });
    cv.addEventListener('pointermove', function (e) { if (tgt != null) tgt = cl(px(e), -.9, .9); });
    cv.addEventListener('pointerup', function () { tgt = null; }); cv.addEventListener('pointercancel', function () { tgt = null; });

    /* ---------- projeção ---------- */
    function sc(dd) { return 1 / (1 + dd * .09); }
    function Y(dd) { return HY + (RY - HY) * sc(dd); }
    function X(wx, dd) { return W / 2 + wx * HW * sc(dd); }

    /* ---------- fluxo ---------- */
    function caixa(html) { var el = document.createElement('div'); el.className = 'qzl'; el.innerHTML = '<div class="box">' + html + '</div>'; wrap.appendChild(el); el.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); return el; }
    function tira() { if (boxEl && boxEl.parentNode) boxEl.parentNode.removeChild(boxEl); boxEl = null; }
    function menu() {
      G = null; card.style.display = 'none'; bj.style.display = 'none';
      boxEl = caixa('<h2>🛶 Rafting das Cachoeiras</h2>' +
        '<p>Desça o rio de bote! <b>Incline para os lados</b> para desviar das 🪨 pedras, <b>pule</b> os 🪵 troncos e pegue as 🪙 moedas.</p>' +
        '<p>Em cada <b>cachoeira 🌊</b> aparece uma pergunta: vá para a <b>faixa do rio com a resposta certa</b> antes de despencar! Errou = perde uma vida (❤️ × 3). Passe pelas ' + NG + ' cachoeiras para chegar ao mar.</p>' +
        '<div class="row"><button class="g" data-a="j">▶ Jogar</button>' + (window.RBX_CAM ? '<button class="k" data-a="c">📷 Jogar com câmera / sensor</button>' : '') + '</div>' +
        '<p style="font-size:12px;opacity:.75">← → ou A D · Espaço pula · no celular: arraste o dedo + botão PULAR. Câmera/sensor: corpo, mão, rosto ou inclinar o celular (só usa esquerda/direita e pulo).</p>');
      boxEl.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return; tira();
        if (b.dataset.a === 'c' && window.RBX_CAM && !cam) cam = RBX_CAM.start({ root: wrap, alvo: function () { return !fechado && !!wrap.parentNode; } });
        jogar();
      });
    }
    function jogar() { novo(); bj.style.display = ''; msg('🌊 Rio abaixo! Desvie, pule e junte moedas', 1500); }
    function fim(venceu) {
      G.fim = true; card.style.display = 'none'; bj.style.display = 'none';
      var ganho = Math.floor(G.pts / 10) + G.moedas; try { api.gain(ganho, venceu ? 3 : 0); } catch (e) { }
      var t = (performance.now() - G.t0) / 1000;
      boxEl = caixa('<h2>' + (venceu ? '🏁 Você chegou ao mar!' : '💥 O bote virou!') + '</h2><p>Distância: <b>' + Math.floor(G.d) + ' m</b> · ⏱ ' + Math.floor(t / 60) + ':' + ('0' + Math.floor(t % 60)).slice(-2) + '</p>' +
        '<p>🌊 Cachoeiras acertadas: <b>' + G.acertos + '/' + NG + '</b> · 🪙 Moedas: <b>' + G.moedas + '</b> · ⭐ ' + G.pts + ' pontos</p>' +
        '<div class="row"><button class="g" data-a="n">🔁 Jogar de novo</button><button data-a="s">🚪 Sair</button></div>');
      boxEl.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; tira(); if (b.dataset.a === 's') fechar(); else jogar(); });
    }
    function bate() {
      if (G.inv > 0) return; G.vidas--; G.inv = 1.6; G.v = Math.max(9, G.v * .55); flash = .35; shake = .35; K.beep(150, .25, 'sawtooth', .05);
      msg('💥 Ai! ❤️ ' + Math.max(0, G.vidas), 900); if (G.vidas <= 0) fim(false);
    }
    function lane() { return cl(Math.floor((G.x + 1) / (2 / 3)), 0, 2); }
    function cachoeira() {
      var ok = G.opts[lane()] === String(G.q.a); G.queda = 1.6; G.pausa = false; card.style.display = 'none';
      try { api.log({ q: G.q.q, a: String(G.q.a), topic: G.q.topic, tier: 1 }, ok, 1); } catch (e) { }
      G.resultado = ok; shake = .8; flash = .6; K.beep(ok ? 880 : 170, .3, ok ? 'triangle' : 'sawtooth', .05);
      if (ok) { G.acertos++; G.pts += 60; G.moedas += 5; msg('✅ Resposta certa! +5 🪙', 1400); } else { G.vidas--; msg('❌ Era ' + G.q.a + '. ❤️ ' + Math.max(0, G.vidas), 1800); }
    }

    /* ---------- laço ---------- */
    function passo(dt) {
      var ax = (keys.R ? 1 : 0) - (keys.L ? 1 : 0); if (tgt != null) ax = cl((tgt - G.x) * 3, -1, 1);
      if (G.queda > 0) {   /* despencando na cachoeira */
        G.queda -= dt; G.d += G.v * dt * .5; G.jh = 0;
        if (G.queda <= 0) {
          G.q = null; G.opts = null; G.gate++;
          if (G.vidas <= 0) { fim(false); return; }
          if (G.gate > NG) { G.pts += 100; fim(true); return; }
          G.inv = 1.2; msg('🌊 Seguindo rio abaixo!', 1000);
        }
        return;
      }
      var alvo = 14 + Math.min(9, G.d / 160); G.v += (alvo - G.v) * Math.min(1, dt * .8);
      G.vx += (ax * 2.0 - G.vx) * Math.min(1, dt * 6); G.x += G.vx * dt; if (G.x > .9) { G.x = .9; G.vx = 0; } if (G.x < -.9) { G.x = -.9; G.vx = 0; }
      G.d += G.v * dt; G.pts = Math.max(G.pts, Math.floor(G.d / 5) + G.moedas * 10 + G.acertos * 60);
      if (G.jv !== 0 || G.jh > 0) { G.jv -= 15 * dt; G.jh += G.jv * dt; if (G.jh <= 0) { G.jh = 0; G.jv = 0; } }
      if (G.inv > 0) G.inv -= dt;
      spawn();
      for (var i = objs.length - 1; i >= 0; i--) {
        var o = objs[i], dz = o.z - G.d; if (dz < -6) { objs.splice(i, 1); continue; }
        if (dz > -.7 && dz < .7) {
          var dx = Math.abs(o.x - G.x);
          if (o.t === 'coin') { if (dx < .22) { G.moedas++; K.beep(1100 + (G.moedas % 5) * 80, .06, 'square', .03); objs.splice(i, 1); } }
          else if (o.t === 'rock') { if (dx < .24 && G.jh < .6) { bate(); objs.splice(i, 1); } }
          else if (o.t === 'log') { if (dx < .42 && G.jh < .35) { bate(); objs.splice(i, 1); } }
        }
      }
      if (G.fim) return;
      var gz = G.gate * GATE, dg = gz - G.d;
      if (G.gate <= NG && dg < 100 && !G.q) { G.q = getQ(); G.opts = opcoes(G.q); }
      if (G.q) {
        card.innerHTML = '<div class="t">🌊 Cachoeira ' + G.gate + '/' + NG + ' · faltam ' + Math.max(0, Math.ceil(dg)) + ' m · vá para a faixa da resposta certa!</div><div class="h">' + String(G.q.q).replace(/</g, '&lt;') + '</div>';
        card.style.display = '';
        if (dg <= 0) cachoeira();
      }
    }
    function arvore(dd, lado, h) {
      var s = sc(dd), x = W / 2 + lado * HW * s * (1.35 + h * .9), y = Y(dd), r = 70 * s; if (r < 2) return;
      g.fillStyle = '#5b3a1e'; g.fillRect(x - r * .09, y - r * .35, r * .18, r * .4);
      g.fillStyle = h > .5 ? '#15803d' : '#16a34a'; g.beginPath(); g.moveTo(x - r * .5, y - r * .3); g.lineTo(x, y - r * 1.5); g.lineTo(x + r * .5, y - r * .3); g.closePath(); g.fill();
    }
    function texto(t, x, y, px, cor) { g.font = '900 ' + Math.max(10, px) + 'px system-ui,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = Math.max(3, px * .18); g.strokeStyle = 'rgba(15,23,42,.9)'; g.strokeText(t, x, y); g.fillStyle = cor || '#fff'; g.fillText(t, x, y); }
    function desenha(tt) {
      g.save(); if (shake > 0) g.translate((Math.random() - .5) * 14 * shake, (Math.random() - .5) * 14 * shake);
      var sk = g.createLinearGradient(0, 0, 0, HY); sk.addColorStop(0, '#60a5fa'); sk.addColorStop(1, '#e0f2fe'); g.fillStyle = sk; g.fillRect(-20, -20, W + 40, HY + 20);
      g.fillStyle = '#64748b'; g.beginPath(); g.moveTo(0, HY); for (var m = 0; m <= 8; m++) g.lineTo(m * W / 8, HY - 28 - (m % 2 ? 22 : 8) - hsh(m) * 18); g.lineTo(W, HY); g.closePath(); g.fill();
      g.fillStyle = '#4ade80'; g.fillRect(-20, HY, W + 40, H - HY + 20);   /* margens */
      var sb = (H - HY) / (RY - HY);
      g.fillStyle = '#38bdf8'; g.beginPath(); g.moveTo(W / 2 - 2, HY); g.lineTo(W / 2 + 2, HY); g.lineTo(W / 2 + HW * sb, H); g.lineTo(W / 2 - HW * sb, H); g.closePath(); g.fill();
      var gz = G.gate * GATE, dg = gz - G.d, ativo = G.gate <= NG;
      /* árvores nas margens */
      for (var k = 0; k < 14; k++) { var zi = Math.floor(G.d / 7) + 14 - k, dd = zi * 7 - G.d; if (dd < 0.5) continue; if (ativo && dd > dg - 1) continue; arvore(dd, -1, hsh(zi)); arvore(dd, 1, hsh(zi + 99)); }
      /* listras da água */
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2;
      for (var i = 0; i < 22; i++) { var d2 = (4 - (G.d % 4)) + i * 4 - 4; if (d2 < 0.2 || (ativo && d2 > dg)) continue; var y = Y(d2), s = sc(d2), x0 = X(-1, d2), x1 = X(1, d2), seg = (x1 - x0) / 5; for (var n = 0; n < 5; n++) { if (hsh(i * 7 + n + Math.floor(G.d / 4)) > .55) { g.beginPath(); g.moveTo(x0 + n * seg + seg * .2, y); g.lineTo(x0 + n * seg + seg * .8, y); g.stroke(); } } }
      /* cachoeira: o rio acaba na borda */
      if (ativo && dg < 160) {
        var yg = Y(Math.max(dg, -1));
        var mg = g.createLinearGradient(0, HY, 0, yg); mg.addColorStop(0, '#bfdbfe'); mg.addColorStop(1, '#93c5fd'); g.fillStyle = mg; g.fillRect(0, HY - 1, W, Math.max(0, yg - HY + 1));
        g.fillStyle = '#e0f2fe'; for (var f = 0; f < 6; f++) g.fillRect(X(-1, dg) + f * (X(1, dg) - X(-1, dg)) / 6 + 3, yg - 6 - ((tt * 40 + f * 13) % 18), (X(1, dg) - X(-1, dg)) / 6 - 6, 10);
        g.fillStyle = '#fff'; g.fillRect(X(-1, dg), yg - 5, X(1, dg) - X(-1, dg), 8);
        if (dg > 4) {   /* faixas com as respostas */
          g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.setLineDash([12, 10]);
          [-1 / 3, 1 / 3].forEach(function (lx) { g.beginPath(); g.moveTo(X(lx, Math.max(0, dg - 60)), Y(Math.max(0, dg - 60))); g.lineTo(X(lx, dg), Y(dg)); g.stroke(); }); g.setLineDash([]);
          if (G.opts) G.opts.forEach(function (o, ix) { var dl = Math.max(.5, dg - 8), lx = -2 / 3 + ix * 2 / 3, tx = X(lx, dl), ty = Y(dl), fs = 52 * sc(dl), on = lane() === ix; if (fs < 11) return; g.fillStyle = on ? 'rgba(250,204,21,.85)' : 'rgba(15,23,42,.65)'; g.beginPath(); g.roundRect ? g.roundRect(tx - fs * 1.5, ty - fs * .6, fs * 3, fs * 1.2, fs * .3) : g.rect(tx - fs * 1.5, ty - fs * .6, fs * 3, fs * 1.2); g.fill(); texto(String(o), tx, ty, Math.min(fs, fs * 3 / Math.max(2, String(o).length * .6)), on ? '#0f172a' : '#fff'); });
        }
        if (dg > 30) texto('🌊 CACHOEIRA!', W / 2, HY + 34, Math.min(46, W / 12), '#fde047');
      }
      /* objetos, do mais longe ao mais perto */
      var vis = objs.filter(function (o) { var dz = o.z - G.d; return dz > -1 && dz < 100 && !(ativo && dz > dg - .5); }).sort(function (a, b) { return b.z - a.z; });
      vis.forEach(function (o) {
        var dz = Math.max(0, o.z - G.d), s = sc(dz), x = X(o.x, dz), y = Y(dz);
        if (o.t === 'rock') { g.fillStyle = '#475569'; g.beginPath(); g.ellipse(x, y - 14 * s, 44 * s, 30 * s, 0, 0, 7); g.fill(); g.fillStyle = '#94a3b8'; g.beginPath(); g.ellipse(x - 12 * s, y - 24 * s, 16 * s, 9 * s, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x - 50 * s, y - 2 * s, 100 * s, 4 * s); }
        else if (o.t === 'log') { var w = HW * .5 * s * 2; g.fillStyle = '#92400e'; g.fillRect(x - w / 2, y - 26 * s, w, 24 * s); g.fillStyle = '#b45309'; g.beginPath(); g.ellipse(x - w / 2, y - 14 * s, 8 * s, 12 * s, 0, 0, 7); g.fill(); g.ellipse(x + w / 2, y - 14 * s, 8 * s, 12 * s, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x - w / 2, y - 1, w, 3 * s + 1); }
        else { g.fillStyle = '#facc15'; g.beginPath(); g.arc(x, y - 22 * s, 15 * s + 1, 0, 7); g.fill(); g.strokeStyle = '#a16207'; g.lineWidth = Math.max(1, 3 * s); g.stroke(); g.fillStyle = '#fef08a'; g.beginPath(); g.arc(x - 4 * s, y - 26 * s, 5 * s, 0, 7); g.fill(); }
      });
      /* bote com o avatar */
      var rx = X(G.x, 0), bob = Math.sin(tt * 6) * 2, ry = RY + (G.queda > 0 ? Math.sin(tt * 30) * 6 : bob) - G.jh * 70, pisca = G.inv > 0 && Math.floor(tt * 14) % 2;
      g.fillStyle = 'rgba(15,23,42,.3)'; g.beginPath(); g.ellipse(rx, RY + 10, 64 - G.jh * 14, 14, 0, 0, 7); g.fill();
      var vd = null; try { vd = cam && cam.video ? cam.video() : null; } catch (e) { }
      if (!pisca && vd && vd.videoWidth) {   /* 🙂 você aparece no bote: o quadro da webcam (espelhado, só no seu aparelho) recortado em um retrato */
        var vw = vd.videoWidth, vh = vd.videoHeight, sw = vw * .52, sh = sw / .87, sx = (vw - sw) / 2, sy = Math.max(0, vh * .06);
        g.save(); g.beginPath(); if (g.roundRect) g.roundRect(rx - 66, ry - 138, 132, 152, 22); else g.rect(rx - 66, ry - 138, 132, 152); g.clip();
        g.translate(rx, 0); g.scale(-1, 1); try { g.drawImage(vd, sx, sy, sw, Math.min(sh, vh - sy), -66, ry - 138, 132, 152); } catch (e) { } g.restore();
        g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); if (g.roundRect) g.roundRect(rx - 66, ry - 138, 132, 152, 22); else g.rect(rx - 66, ry - 138, 132, 152); g.stroke();
        g.fillStyle = '#b91c1c'; g.beginPath(); g.moveTo(rx - 78, ry - 4); g.lineTo(rx + 78, ry - 4); g.lineTo(rx + 52, ry + 36); g.lineTo(rx - 52, ry + 36); g.closePath(); g.fill();
        g.fillStyle = '#fecaca'; g.fillRect(rx - 74, ry - 8, 148, 8);
      } else if (!pisca) {
        g.fillStyle = '#b91c1c'; g.beginPath(); g.moveTo(rx - 70, ry - 8); g.lineTo(rx + 70, ry - 8); g.lineTo(rx + 50, ry + 34); g.lineTo(rx - 50, ry + 34); g.closePath(); g.fill();
        g.fillStyle = '#fecaca'; g.fillRect(rx - 66, ry - 12, 132, 7);
        g.fillStyle = av.pants; g.fillRect(rx - 16, ry - 28, 32, 22); g.fillStyle = av.shirt; g.fillRect(rx - 20, ry - 62, 40, 38);
        g.fillStyle = av.skin; g.fillRect(rx - 15, ry - 94, 30, 30); g.fillStyle = av.hair; g.fillRect(rx - 17, ry - 99, 34, 11);
        g.fillStyle = '#111'; g.fillRect(rx - 8, ry - 82, 5, 6); g.fillRect(rx + 4, ry - 82, 5, 6);
        g.strokeStyle = '#78350f'; g.lineWidth = 5; g.beginPath(); g.moveTo(rx + 20 + G.vx * 14, ry - 48); g.lineTo(rx + 56 + G.vx * 26, ry + 24); g.stroke();
      }
      /* salpicos / flash */
      if (flash > 0) { g.fillStyle = 'rgba(255,255,255,' + Math.min(.6, flash) + ')'; g.fillRect(-20, -20, W + 40, H + 40); }
      if (G.queda > 0) { g.fillStyle = 'rgba(255,255,255,' + (.25 + .25 * Math.sin(tt * 20)) + ')'; g.fillRect(-20, -20, W + 40, H + 40); texto(G.resultado ? '🌊 Splash!' : '🌊 Aaaah!', W / 2, H * .45, Math.min(64, W / 8), G.resultado ? '#4ade80' : '#fca5a5'); }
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
      hud(['🛶 ' + Math.floor(G.d) + ' m', '❤️ '.repeat(Math.max(0, G.vidas)) || '💔', '🪙 ' + G.moedas, '🌊 ' + Math.min(G.gate, NG) + '/' + NG]);
    }
    function fechar() {
      if (fechado) return; fechado = true; cancelAnimationFrame(raf);
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('resize', tam);
      try { if (cam) cam.stop(); } catch (e) { }
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      if (api.onClose) api.onClose();
    }
    raf = requestAnimationFrame(loop);
    menu();
  }

  window.RBX_JOGOS.rafting = {
    nome: 'Rafting das Cachoeiras 🌊', icone: '🛶', destaque: true, servidor: true,
    desc: 'Desça o rio de bote: incline para desviar das pedras, pule os troncos e escolha a faixa da resposta certa em cada cachoeira. Dá para jogar com câmera ou sensor do celular!',
    start: start
  };
})();
