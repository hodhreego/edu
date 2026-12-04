/* RobIox — DILÚVIO 🌊 : a cidade está alagando! A cada rodada aparece uma pergunta e 4 pisos coloridos (A, B, C, D) com as respostas.
   Corra para o piso da resposta certa antes do tempo acabar: os pisos errados AFUNDAM na água e você perde uma vida 💧.
   10 rodadas, 3 vidas. Com a turma: todos jogam as mesmas perguntas ao mesmo tempo (largada sincronizada, relógio do servidor).
   Sozinho: você joga contra bots. 3D leve: pisos com textura em canvas, água animada, chuva de 200 pontos, cenário de telhados. */
(function () {
  window.RBX_JOGOS = window.RBX_JOGOS || {};
  var NR = 10, ROUND = 15000, ANS = 11000, REV = 13600, TILE = 7, HR = 4.2, HD = 7.9, SZ = 0, NT = 7;
  var POS = [[0, 0]]; for (var kk = 0; kk < 6; kk++) POS.push([Math.cos(kk * Math.PI / 3) * HD, Math.sin(kk * Math.PI / 3) * HD]);   /* colmeia: 1 no centro + 6 em volta */
  var COR = [0x3b82f6, 0xf97316, 0x22c55e, 0xa855f7, 0xef4444, 0x14b8a6, 0xca8a04], CORS = ['#2563eb', '#ea580c', '#16a34a', '#9333ea', '#dc2626', '#0d9488', '#a16207'], LET = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
  var BOTS = ['Bot Lia', 'Bot Zé', 'Bot Mia', 'Bot Rex', 'Bot Duda', 'Bot Leo'];

  function linhas(g, txt, w) {
    var ws = String(txt).split(' '), ln = '', out = [];
    ws.forEach(function (p) { var t = ln ? ln + ' ' + p : p; if (g.measureText(t).width > w && ln) { out.push(ln); ln = p; } else ln = t; });
    if (ln) out.push(ln); return out;
  }
  /* escreve o texto na MAIOR fonte que cabe na caixa (w × h): nunca fica cortado, em qualquer tamanho de tela */
  function ajusta(g, txt, x, y, w, h, fmax, fmin) {
    var fs = fmax, out;
    for (; fs >= fmin; fs -= 2) {
      g.font = '900 ' + fs + 'px system-ui,Arial'; out = linhas(g, txt, w);
      var ok = out.length * fs * 1.15 <= h && out.every(function (l) { return g.measureText(l).width <= w; });
      if (ok) break;
    }
    if (fs < fmin) { fs = fmin; g.font = '900 ' + fs + 'px system-ui,Arial'; out = linhas(g, txt, w); }
    var lh = fs * 1.15, y0 = y + (h - out.length * lh) / 2 + lh * .8;
    out.forEach(function (l, i) { g.fillText(l, x, y0 + i * lh); });
  }

  window.RBX_JOGOS.diluvio = {
    nome: 'Dilúvio 🌊', icone: '🌊', destaque: true, servidor: true,
    desc: 'A água sobe! Corra para o piso da resposta certa: os errados afundam. Sobreviva com a turma!',
    start: function (api) {
      api = api || {};
      var K = window.RBX_QZKIT, QZ = window.RBX_QZ;
      if (!K || !QZ || !window.THREE) { try { api.say('Dilúvio: carregando…', 1800); } catch (e) {} if (api.onClose) api.onClose(); return; }
      var T = THREE, wrap = K.wrap(), fechado = false;
      wrap.classList.add('dlw');
      var av = api.avatarColors || { skin: '#ffcc99', shirt: '#2563eb', pants: '#1e3a8a', hair: '#3f2a14' };
      var O = K.obby(wrap, { cores: av, ceu: 0x7f93ad, semHiper: true });
      if (!O) { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); if (api.onClose) api.onClose(); return; }
      var sc = O.scene, low = (window.RBXM && RBXM.fraco) ? RBXM.fraco() : false;
      try { if (sc.fog) { sc.fog.color.set(0x7f93ad); sc.fog.near = 30; sc.fog.far = 95; } } catch (e) {}
      var msg = K.msg(wrap), hud = K.hud(wrap), placar = K.placar(wrap);
      K.btnFechar(wrap, fechar);
      function onEsc(e) { if (e.key === 'Escape') fechar(); }
      window.addEventListener('keydown', onEsc);
      var ANO = K.ano(api), TIER = api.tier ? api.tier() : 2, FACIL = api.easy ? api.easy() : false;
      var PG = K.prog(api, "diluvio");   /* 💾 progresso salvo */
      var disc = 'mix';
      try { disc = localStorage.getItem('rbx_dl_disc') || 'mix'; } catch (e) {}
      var ddM = QZ.discDe && QZ.discDe(api.ANO); if (ddM) disc = ddM;

      if (!document.getElementById('dl-css')) {
        var cs = document.createElement('style'); cs.id = 'dl-css';
        cs.textContent = '.dlw .qzb{top:auto;bottom:120px}.dlw .qzm{top:46%}.dlw .qzt.touch{display:none}' +
          '.dlc{position:absolute;left:50%;top:44px;transform:translateX(-50%);z-index:30;width:min(calc(680px * var(--qzs,1)),calc(100vw - 24px));background:rgba(15,23,42,.88);color:#fff;border:2px solid rgba(125,211,252,.6);border-radius:16px;padding:8px 14px;font:700 calc(clamp(14px,3.6vw,18px) * var(--qzs,1))/1.35 system-ui,Arial;pointer-events:none;box-shadow:0 6px 18px rgba(0,0,0,.4)}' +
          '.dlf{display:block;margin:6px auto 2px;height:calc(clamp(60px,16vh,110px) * var(--qzs,1));max-width:100%;border:2px solid #fff;border-radius:6px;background:#fff}.dlc .t{font-size:12px;color:#bae6fd;font-weight:800}.dlc .q{margin:2px 0}.dlc .x{margin-top:6px;padding:5px 8px;border-radius:10px;background:rgba(220,38,38,.28);border:1px solid #f87171;color:#fecaca;font-size:13px}.dlc .ok{margin-top:6px;padding:5px 8px;border-radius:10px;background:rgba(22,163,74,.3);border:1px solid #4ade80;color:#bbf7d0;font-size:13px}' +
          '.dlb{height:7px;background:rgba(255,255,255,.18);border-radius:5px;margin-top:6px;overflow:hidden}.dlb i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#22d3ee,#facc15,#ef4444);transform-origin:left;transition:none}' +
          '.dlw .qzl ul{text-align:left;margin:6px 0;padding-left:0;list-style:none;font:700 calc(15px * var(--qzs,1))/1.6 system-ui;color:#e2e8f0}.dlw .qzl li{display:flex;justify-content:space-between;gap:8px}';
        document.head.appendChild(cs);
      }
      var card = document.createElement('div'); card.className = 'dlc'; card.style.display = 'none'; wrap.appendChild(card);

      /* ---------- cenário: água animada, chuva, telhados ---------- */
      var wcv = document.createElement('canvas'); wcv.width = wcv.height = low ? 64 : 128;
      (function () { var g = wcv.getContext('2d'); var gr = g.createLinearGradient(0, 0, 0, wcv.height); gr.addColorStop(0, '#2b6fa8'); gr.addColorStop(1, '#1d4f80'); g.fillStyle = gr; g.fillRect(0, 0, wcv.width, wcv.height); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; for (var i = 0; i < 7; i++) { g.beginPath(); var y = (i + .5) * wcv.height / 7; g.moveTo(0, y); for (var x = 0; x <= wcv.width; x += 8) g.lineTo(x, y + Math.sin(x * .25 + i) * 3); g.stroke(); } })();
      var wtex = new T.CanvasTexture(wcv); wtex.wrapS = wtex.wrapT = T.RepeatWrapping; wtex.repeat.set(24, 24);
      var agua = new T.Mesh(new T.PlaneGeometry(260, 260), new T.MeshLambertMaterial({ map: wtex, transparent: true, opacity: .9, emissive: 0x0a2540 }));
      agua.rotation.x = -Math.PI / 2; agua.position.y = -3; sc.add(agua);
      var chuva = null, NCH = low ? 120 : 260, chP = null;
      (function () { var gg = new T.BufferGeometry(); chP = new Float32Array(NCH * 3); for (var i = 0; i < NCH; i++) { chP[i * 3] = (Math.random() - .5) * 50; chP[i * 3 + 1] = Math.random() * 22; chP[i * 3 + 2] = (Math.random() - .5) * 50; } gg.setAttribute('position', new T.BufferAttribute(chP, 3)); chuva = new T.Points(gg, new T.PointsMaterial({ color: 0xd6ecff, size: .18, transparent: true, opacity: .65 })); chuva.frustumCulled = false; sc.add(chuva); })();
      var GEO = new T.BoxGeometry(1, 1, 1), casas = [];
      (function () {   /* telhados e prédios parcialmente submersos ao redor da arena */
        var mats = [0x8b6f5a, 0xa8795a, 0x6b7b8c, 0x9a8f80], roof = new T.MeshLambertMaterial({ color: 0x7a2e2e }), pg = new T.ConeGeometry(.75, .6, 4);
        for (var i = 0; i < (low ? 10 : 18); i++) {
          var a = Math.random() * 6.283, r = 26 + Math.random() * 34, h = 3 + Math.random() * 6, w = 3 + Math.random() * 3;
          var b = new T.Mesh(GEO, new T.MeshLambertMaterial({ color: mats[i % 4] })); b.scale.set(w, h, w); b.position.set(Math.cos(a) * r, -3 + h / 2 - .5, Math.sin(a) * r); sc.add(b); casas.push(b);
          var t = new T.Mesh(pg, roof); t.scale.set(w * 1.1, 1.2, w * 1.1); t.rotation.y = Math.PI / 4; t.position.set(b.position.x, b.position.y + h / 2 + .3, b.position.z); sc.add(t); casas.push(t);
        }
      })();

      /* ---------- arena: 4 pisos + cruz neutra ---------- */
      var pisos = [], cruz = [], decs = [], G = null, S = null, bots = [], sq = null, tStart = 0, menuEl = null, fimEl = null, lobby = null;
      function limpaArena() { pisos.forEach(function (p) { O.remover(p); if (p.hex) { sc.remove(p.hex); try { p.hex.material.dispose(); } catch (e) {} } if (p.dec) { sc.remove(p.dec); try { p.dec.material.map.dispose(); p.dec.material.dispose(); } catch (e) {} } }); pisos = []; }
      function limpaCruz() { cruz.forEach(function (p) { O.remover(p); if (p.hex) { sc.remove(p.hex); try { p.hex.material.dispose(); } catch (e) {} } }); cruz = []; }
      function renasce() { var a = null; pisos.forEach(function (p) { if (!p.sink && !a) a = p; }); if (a) O.spawn(a.x, .3, a.z); else O.spawn(0, .3, 0); }
      function criaCruz() {
        limpaCruz();
        var cp = O.plat({ x: 0, y: 0, z: 0, w: TILE, d: TILE, h: .5, cor: 0x475569 }); cp.mesh.visible = false;   /* base hexagonal só na contagem inicial */
        var ch = new T.Mesh(HEXG, new T.MeshLambertMaterial({ color: 0x64748b })); ch.position.set(0, -.25, 0); sc.add(ch); cp.hex = ch; cruz = [cp];
      }
      function texPiso(i, txt) {
        var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = low ? 256 : 384; var s = c.width;
        var h = s / 2;
        g.beginPath(); for (var k = 0; k < 6; k++) { var an = Math.PI / 6 + k * Math.PI / 3; g.lineTo(h + Math.cos(an) * h, h - Math.sin(an) * h); } g.closePath();
        var gr = g.createLinearGradient(0, 0, s, s); gr.addColorStop(0, CORS[i]); gr.addColorStop(1, '#0f172a'); g.fillStyle = gr; g.fill();
        g.lineWidth = s * .02; g.strokeStyle = 'rgba(255,255,255,.55)'; g.stroke();
        g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(h, s * .15, s * .07, 0, 7); g.fill();
        g.fillStyle = CORS[i]; g.font = '900 ' + Math.round(s * .09) + 'px system-ui,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(LET[i], h, s * .155);
        g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
        g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 6;
        ajusta(g, txt, h, s * .27, s * .66, s * .5, Math.round(s * .15), 14);   /* maior fonte que cabe: nunca corta */
        return new T.CanvasTexture(c);
      }
      var HEXG = new T.CylinderGeometry(HR, HR, .5, 6);
      /* 7 alternativas: as 4 da pergunta + distratores de outras perguntas da mesma sequência (mesmo sorteio em todos os aparelhos) */
      function alts7(q, r) {
        var R = QZ.rng((((G && G.seed) || 1) ^ (r * 7919 + 13)) >>> 0), vis = {}, out = [];
        function add(x) { x = String(x); if (x && !vis[x]) { vis[x] = 1; out.push(x); } }
        add(q.a); (q.d || []).forEach(add);
        for (var k = 1; k <= 14 && out.length < NT; k++) { var o = sq(r + NR + k); if (!o || o.q === q.q) continue; var pool = [o.a].concat(o.d || []); for (var m = 0; m < pool.length && out.length < NT; m++) add(pool[(m + k) % pool.length]); }
        for (var j = out.length - 1; j > 0; j--) { var t = Math.floor(R() * (j + 1)), tmp = out[j]; out[j] = out[t]; out[t] = tmp; }
        return out;
      }
      function criaPisos(q) {
        limpaArena(); limpaCruz();
        var n = Math.min(NT, G.alts.length);
        for (var i = 0; i < n; i++) {
          var p = O.plat({ x: POS[i][0], y: 0, z: POS[i][1], w: TILE, d: TILE, h: .5, cor: COR[i] }); p.mesh.visible = false;
          var hx = new T.Mesh(HEXG, new T.MeshLambertMaterial({ color: COR[i], emissive: 0x101010 })); hx.position.set(p.x, p.y - .25, p.z); sc.add(hx); p.hex = hx;
          var dec = new T.Mesh(new T.PlaneGeometry(HR * 2 - .3, HR * 2 - .3), new T.MeshLambertMaterial({ map: texPiso(i, G.alts[i]), emissive: 0x202020, transparent: true }));
          dec.rotation.x = -Math.PI / 2; dec.position.set(p.x, p.y + .02, p.z); sc.add(dec);
          p.dec = dec; p.idx = i; p.sink = false; pisos.push(p);
        }
      }

      /* ---------- relógio, rodadas ---------- */
      function clk() { return S ? S.agora() : Date.now(); }
      function menu() {
        O.pausar(true); card.style.display = 'none'; hud([]); placar.mostrar(null);
        var h = '<div class="box"><h2>🌊 Dilúvio</h2><p>A cidade está alagando! Em cada rodada aparece uma pergunta e <b>7 pisos</b> em colmeia (A a G). Corra para o piso da resposta certa antes do tempo acabar — os pisos errados <b>afundam</b>! Você tem <b>3 vidas 💧</b> e ' + NR + ' rodadas.</p><div class="grid">';
        QZ.DISC.forEach(function (d) { h += '<button data-d="' + d.id + '" style="background:' + d.cor + ';' + (d.id === disc ? 'outline:3px solid #facc15;outline-offset:2px' : '') + '"><span>' + d.icone + '</span>' + d.nome + '</button>'; });
        h += '</div>' + K.progBtn(PG, function (d) { return "rodada " + (d.r + 1) + "/" + NR + " · 💧 " + d.vidas; }) + '<div class="row"><button class="g" data-m="j">▶ Jogar (contra bots)</button><button data-m="l">👥 Com a turma</button></div><p style="font-size:12px;opacity:.75">Setas/WASD · no celular: joystick · controle: analógico. Com a turma todos jogam as mesmas perguntas ao mesmo tempo.</p></div>';
        menuEl = document.createElement('div'); menuEl.className = 'qzl'; menuEl.innerHTML = h; wrap.appendChild(menuEl);
        menuEl.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        menuEl.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return;
          if (b.dataset.d) { disc = b.dataset.d; try { localStorage.setItem('rbx_dl_disc', disc); } catch (x) {} [].forEach.call(menuEl.querySelectorAll('[data-d]'), function (x) { x.style.outline = x.dataset.d === disc ? '3px solid #facc15' : ''; }); return; }
          tiraEl(menuEl); menuEl = null;
          if (b.dataset.m === 'c') { var sv0 = PG.get(); if (sv0) { if (sv0.ano) { ANO = sv0.ano; if (typeof MATH !== "undefined" && MATH) SEL = ANO; } jogar(null, sv0); } else jogar(null); }
          else if (b.dataset.m === 'j') { PG.del(); jogar(null); }
          else lobby = K.lobby(wrap, { jogo: 'dl', titulo: 'Dilúvio · largada da turma', minimo: 2, onSolo: function () { lobby = null; jogar(null); }, onSair: function () { lobby = null; menu(); }, onLargada: function (info) { lobby = null; jogar(info); } });
        });
      }
      function tiraEl(el) { if (el && el.parentNode) el.parentNode.removeChild(el); }
      function guarda() { if (!G || G.fim || G.turma) return; PG.set({ seed: G.seed, disc: disc, r: G.r + 1, vidas: G.vidas, acertos: G.acertos }); }
      function jogar(info, ret) {
        if (ret && !info && ret.disc) disc = ret.disc;
        var seed = info ? info.seed : ret ? ret.seed : ((Date.now() / 1000) | 0);
        sq = QZ.sequencia(disc, seed, ANO);
        G = { seed: seed, r: -1, vidas: 3, acertos: 0, fora: false, fim: false, ev: -1, t0: Date.now(), turma: !!info };
        S = info ? info.sala : K.sala({ jogo: 'dl' }); if (S && !S.ativo) S = null;
        if (S) S.set({ p: 0, v: 3, s: 'jog' });
        bots = []; if (!info || !S) { var nb = 5; for (var i = 0; i < nb; i++) bots.push({ n: BOTS[i], v: 3, a: 0, ok: .62 + Math.random() * .22 }); }
        tStart = (info ? info.inicio : Date.now()) + 2600; if (ret && !info && ret.r > 0) { G.vidas = ret.vidas || 3; G.acertos = ret.acertos || 0; tStart -= ret.r * ROUND; msg("💾 Continuando da rodada " + (ret.r + 1) + "!", 1800); }
        limpaArena(); criaCruz(); O.spawn(0, .3, SZ); O.pausar(false); O.camReset(); O.onCair = function () { if (G && !G.fim) renasce(); };
        msg('🌊 Prepare-se…', 1800);
      }
      function mostraCard(q, extra) {
        var h = '<div class="t">🌊 Rodada ' + (G.r + 1) + '/' + NR + ' · 💧 ' + G.vidas + ' vidas</div><div class="q">' + esc(q.q) + '</div>';
        if (q.flag && QZ.flagURL) h += '<img class="dlf" src="' + QZ.flagURL(q.flag) + '" alt="bandeira">';   /* pergunta de bandeira: mostra o desenho */
        if (G.fase === 'resp') h += '<div class="dlb"><i></i></div>';
        if (extra) h += extra; card.innerHTML = h; card.style.display = '';
      }
      function esc(t) { return String(t).replace(/[&<>]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]; }); }
      function novaRodada(r) {
        G.r = r; G.fase = 'resp';
        var q = sq(r), nv = Math.max(1, Math.min(5, 1 + Math.floor(r / 2) + (TIER - 2)));
        G.q = q; q.alts = G.alts = alts7(q, r); criaPisos(q); mostraCard(q);
        O.pausar(G.fora); msg('Rodada ' + (r + 1), 800); K.beep(660, .1, 'triangle', .04);
      }
      function avalia() {
        var q = G.q, ci = G.alts.indexOf(q.a), P = O.P, idx = -1;
        if (P.y > -.8) { var bd = 3.8; for (var ti = 0; ti < G.alts.length && ti < NT; ti++) { var dd = Math.hypot(P.x - POS[ti][0], P.z - POS[ti][1]); if (dd < bd) { bd = dd; idx = ti; } } }
        var certo = idx === ci, extra = '';
        pisos.forEach(function (p) { if (p.idx === ci) { p.hex.material = new T.MeshLambertMaterial({ color: 0x22c55e, emissive: 0x14532d }); } else p.sink = true; });
        K.beep(certo ? 880 : 170, certo ? .15 : .3, certo ? 'triangle' : 'sawtooth', .05);
        if (!G.fora) {
          try { api.log(q, certo, 1); } catch (e) {}
          if (certo) { G.acertos++; extra = '<div class="ok">✅ <b>Certo!</b> ' + esc(q.e || '') + '</div>'; msg('✅ Sobreviveu!', 1200); try { api.gain(5 + G.r, (G.r === 3 || G.r === 7) ? 1 : 0); } catch (e) {} }
          else {
            G.vidas--; extra = '<div class="x">' + (idx < 0 ? '⏰ Sem resposta! ' : '💦 Piso errado! ') + 'Resposta: <b>' + esc(q.a) + '</b>. ' + esc(q.e || '') + '</div>'; msg(idx < 0 ? '⏰ Sem resposta! −1 💧' : '💦 Afundou! −1 💧', 1400);
            if (G.vidas <= 0) { G.fora = true; O.pausar(true); }
          }
        } else extra = '<div class="ok">👀 Resposta: <b>' + esc(q.a) + '</b></div>';
        bots.forEach(function (b) { if (b.v <= 0) return; if (Math.random() < b.ok) b.a++; else b.v--; });
        mostraCard(q, extra); envia(); if (!G.fora) guarda();
      }
      function envia() { if (S && G) S.set({ p: G.acertos, v: Math.max(0, G.vidas), s: G.fim ? 'fim' : (G.fora ? 'fora' : 'jog') }); }
      function fimJogo() {
        if (G.fim) return; G.fim = true; if (!G.turma) PG.del(); O.pausar(true); card.style.display = 'none'; envia(); if (S) S.agoraJa();
        if (!G.fora) { try { api.gain(30, 1); } catch (e) {} }
        var lin = ranking(), pos = 1; lin.forEach(function (l, i) { if (l.me) pos = i + 1; });
        var h = '<div class="box"><h2>' + (G.fora ? '💧 Fim de jogo' : '🏆 Você sobreviveu!') + '</h2><p>' + (G.fora ? 'Suas vidas acabaram na rodada ' + (G.r + 1) + '.' : 'Atravessou as ' + NR + ' rodadas!') + ' Você ficou em <b>' + pos + 'º</b> lugar.</p><p>✅ ' + G.acertos + ' acertos · 💧 ' + Math.max(0, G.vidas) + ' vidas</p><ul>';
        lin.forEach(function (l, i) { h += '<li' + (l.me ? ' style="color:#fde047"' : '') + '><span>' + (i + 1) + 'º ' + esc(l.n) + '</span><span>✅ ' + l.a + ' · 💧 ' + l.v + '</span></li>'; });
        h += '</ul><div class="row"><button class="g" data-a="n">🔁 Jogar de novo</button><button data-a="m">📋 Menu</button><button data-a="s">🚪 Sair</button></div></div>';
        fimEl = document.createElement('div'); fimEl.className = 'qzl'; fimEl.innerHTML = h; wrap.appendChild(fimEl);
        fimEl.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        fimEl.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return; tiraEl(fimEl); fimEl = null; if (S) S.parar(); S = null; G = null; limpaArena();
          if (b.dataset.a === 's') fechar(); else if (b.dataset.a === 'm') menu(); else jogar(null);
        });
      }
      function ranking() {
        var lin = [{ n: '⭐ ' + (S ? S.nick : K.nick()), a: G.acertos, v: Math.max(0, G.vidas), me: true }];
        if (S) S.outros().forEach(function (x) { lin.push({ n: x.n, a: x.p, v: x.v }); });
        bots.forEach(function (b) { lin.push({ n: b.n, a: b.a, v: Math.max(0, b.v) }); });
        lin.sort(function (a, b) { return (b.a - a.a) || (b.v - a.v) || (b.me ? 1 : 0) - (a.me ? 1 : 0); });
        return lin;
      }

      /* ---------- laço ---------- */
      var acc = 0, tt = 0, lastFall = 0;
      O.loop(function (dt) {
        tt += dt; wtex.offset.x = tt * .03; wtex.offset.y = tt * .02;
        for (var i = 0; i < NCH; i++) { chP[i * 3 + 1] -= 22 * dt; if (chP[i * 3 + 1] < -3) { chP[i * 3 + 1] = 22; chP[i * 3] = O.P.x + (Math.random() - .5) * 50; chP[i * 3 + 2] = O.P.z + (Math.random() - .5) * 50; } }
        chuva.geometry.attributes.position.needsUpdate = true;
        if (!G) return;
        pisos.forEach(function (p) { if (p.sink && p.y > -6) p.y -= 4.5 * dt; if (p.hex) { p.hex.position.y = p.y - .25; if (p.sink && p.y < -2.5) p.hex.visible = false; } if (p.dec) { p.dec.position.y = p.y + .02; if (p.sink && p.y < -2.5) p.dec.visible = false; } if (p.sink && p.y <= -5.9) { p.vivo = false; p.mesh.visible = false; } });
        /* caiu na água: volta para a cruz */
        if (!G.fim && !G.fora && O.P.y < -2.4 && tt - lastFall > 1) { lastFall = tt; msg('💦 Splash!', 700); K.beep(300, .2, "sine", .05); renasce(); }
        var now = clk();
        if (!G.fim) {
          if (now < tStart) { var rest = Math.ceil((tStart - now) / 1000); hud(['🌊 Começa em ' + rest]); }
          else {
            var r = Math.floor((now - tStart) / ROUND), o = (now - tStart) - r * ROUND;
            if (r >= NR) { fimJogo(); }
            else {
              if (r !== G.r) { if (G.r >= 0 && G.ev < G.r) { G.ev = G.r; } novaRodada(r); }
              if (o >= ANS && G.ev < r) { G.ev = r; G.fase = 'rev'; avalia(); if (G.fora && !G.turma) setTimeout(function () { if (G && !G.fim) fimJogo(); }, 2600); }
              if (G.fase === 'resp') { var bar = card.querySelector('.dlb i'); if (bar) bar.style.width = Math.max(0, 100 - o / ANS * 100) + '%'; if (o > ANS - 3000 && !G.tick3) { G.tick3 = 1; K.beep(440, .08, 'square', .03); } }
              if (o < 200) G.tick3 = 0;
              hud(['💧'.repeat(Math.max(0, G.vidas)) + '🖤'.repeat(Math.max(0, 3 - G.vidas)), '✅ ' + G.acertos, '🌊 ' + (r + 1) + '/' + NR]);
            }
          }
        }
        acc += dt; if (acc > .6) { acc = 0; envia(); }
        var lin = ranking(); placar.mostrar(lin.map(function (l) { return { n: l.n, v: '✅' + l.a + ' 💧' + l.v, me: l.me }; }));
      });
      function fechar() {
        if (fechado) return; fechado = true;
        if (lobby) try { lobby.fechar(); } catch (e) {}
        if (S) try { S.parar(); } catch (e) {}
        try { limpaArena(); sc.remove(agua); sc.remove(chuva); casas.forEach(function (m) { sc.remove(m); }); wtex.dispose(); } catch (e) {}
        O.destruir(); window.removeEventListener('keydown', onEsc);
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        if (api.onClose) api.onClose();
      }
      menu();
    }
  };
})();
