/* RobIox — Caça ao Tesouro 🗝️ : labirinto pequeno visto de cima. Cada baú tem uma pergunta; acertou, o baú abre, dá uma chave
   e vira CHECKPOINT. Com as 6 chaves, o baú do tesouro (última pergunta) abre. Errou: o baú tranca por 2 s e vem outra pergunta.
   Poucos caranguejos patrulham (só metade dos corredores longos); encostou, volta ao último baú aberto. Sem vidas.
   Colegas da turma aparecem como fantasmas no MESMO labirinto (mesma semente). Requer robiox-quiz-banco.js e robiox-quiz-kit.js. */
(function () {
  window.RBX_JOGOS = window.RBX_JOGOS || {};
  window.RBX_JOGOS.tesouro = {
    nome: 'Caça ao Tesouro 🗝️', icone: '🗝️', destaque: true, servidor: true,
    desc: 'Explore o labirinto: cada baú é uma pergunta e um checkpoint. Junte as chaves e abra o tesouro!',
    start: function (api) {
      var K = window.RBX_QZKIT, QZ = window.RBX_QZ;
      if (!K || !QZ) { try { api.say('Caça ao Tesouro: carregando…', 1800); } catch (e) {} if (api.onClose) api.onClose(); return; }
      var wrap = K.wrap(), cv = document.createElement('canvas'); cv.className = 'qzc'; wrap.appendChild(cv);
      var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, fechado = false, raf = 0, last = 0, TT = 0;
      function resize() { dpr = Math.min(window.devicePixelRatio || 1, 2); W = wrap.clientWidth || innerWidth; H = wrap.clientHeight || innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
      resize(); window.addEventListener('resize', resize);
      var painel = K.painel(wrap), msg = K.msg(wrap), hud = K.hud(wrap), placar = K.placar(wrap);
      placar.el.style.top = 'auto'; placar.el.style.bottom = '12px'; placar.el.style.left = 'auto'; placar.el.style.right = '8px';
      K.btnFechar(wrap, fechar);
      var av = api.avatarColors || { skin: '#ffcc99', shirt: '#2563eb', pants: '#1e3a8a', hair: '#3f2a14' };
      var ANO = K.ano(api), TIER = api.tier ? api.tier() : 2, FACIL = api.easy ? api.easy() : false;
      var SEL = (api && api.ANO >= 10) ? api.ANO : ANO, MN = QZ.nomeMateria(SEL), MATH = SEL <= 9;
      var PG = K.prog(api, "tesouro-" + (MATH ? "m" : SEL));   /* 💾 progresso salvo */
      var C = 9, NB = 6, RAIO = .27, G = null, S = null, lobby = null, menuEl = null, fimEl = null, pausaEl = null;
      var keys = {}, joy = null, gpPrev = {};

      var pbt = document.createElement('div'); pbt.className = 'qzx'; pbt.style.right = '62px'; pbt.textContent = '⏸'; pbt.title = 'Pausar (Esc)';
      pbt.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); if (G && !G.fim) { if (pausaEl) despausar(); else pausar(); } });
      wrap.appendChild(pbt);
      function kd(e) {
        var k = e.key;
        if (k === 'Escape') { e.preventDefault(); if (G && !G.fim && !lobby && !menuEl) { if (pausaEl) despausar(); else pausar(); } else fechar(); return; }
        if (/^(Arrow(Up|Down|Left|Right)|[wasdWASD])$/.test(k)) { keys[k.toLowerCase()] = true; if (k.indexOf('Arrow') === 0 && !painel.aberto()) e.preventDefault(); }
      }
      function ku(e) { keys[e.key.toLowerCase()] = false; }
      window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
      /* toque/arraste em qualquer lugar da tela = joystick */
      cv.addEventListener('pointerdown', function (e) { e.preventDefault(); joy = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
      cv.addEventListener('pointermove', function (e) { if (!joy || joy.id !== e.pointerId) return; var dx = e.clientX - joy.x0, dy = e.clientY - joy.y0, m = Math.hypot(dx, dy); if (m > 50) { dx *= 50 / m; dy *= 50 / m; } joy.x = dx / 50; joy.y = dy / 50; });
      function jend(e) { if (joy && joy.id === e.pointerId) joy = null; }
      cv.addEventListener('pointerup', jend); cv.addEventListener('pointercancel', jend);

      function pausar() {
        if (pausaEl || !G) return; G.pausa = true;
        pausaEl = document.createElement('div'); pausaEl.className = 'qzl';
        pausaEl.innerHTML = '<div class="box"><h2>⏸ Pausado</h2><p>Esc continua.</p><div class="row"><button class="g" data-a="c">▶ Continuar</button><button class="r" data-a="s">Sair</button></div></div>';
        wrap.appendChild(pausaEl);
        pausaEl.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        pausaEl.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 's') fechar(); else despausar(); });
      }
      function despausar() { if (pausaEl && pausaEl.parentNode) pausaEl.parentNode.removeChild(pausaEl); pausaEl = null; if (G) G.pausa = false; }
      function sk() { return 'ct' + (MATH ? ANO : SEL); }

      function menu() {
        painel.esconder(); placar.mostrar(null); hud([]);
        menuEl = document.createElement('div'); menuEl.className = 'qzl';
        var h = '<div class="box"><h2>🗝️ Caça ao Tesouro · ' + MN + '</h2><p>Ande pelo labirinto e encoste nos baús. ' + (MATH ? 'Resolva a conta' : 'Acerte a pergunta') + ' para abrir: cada baú dá uma 🗝️ e vira checkpoint. Com ' + NB + ' chaves, abra o 💎 tesouro! Cuidado com os 🦀 caranguejos.</p><p>' + (MATH ? 'Ano das contas:' : '') + '</p><div class="row">';
        if (MATH) [6, 7, 8, 9].forEach(function (a) { h += '<button data-a="' + a + '" class="' + (a === ANO ? 'y' : 'k') + '">' + a + 'º ano</button>'; });
        h += '</div>' + K.progBtn(PG, function (d) { return "🗝️ " + d.chaves + "/" + NB + " chaves"; }) + '<div class="row"><button class="g" data-m="j">▶ Jogar</button><button data-m="l">👥 Largada com a turma</button></div><p style="font-size:12px;opacity:.75">Setas/WASD · celular: arraste o dedo na tela · respostas: 1–4 ou toque · Esc pausa.</p></div>';
        menuEl.innerHTML = h; wrap.appendChild(menuEl);
        menuEl.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        menuEl.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return;
          if (b.dataset.a) { ANO = +b.dataset.a; if (MATH) SEL = ANO; [].forEach.call(menuEl.querySelectorAll('[data-a]'), function (x) { x.className = +x.dataset.a === ANO ? 'y' : 'k'; }); return; }
          tira();
          if (b.dataset.m === 'c') { var sv0 = PG.get(); if (sv0) { if (sv0.ano) { ANO = sv0.ano; if (MATH) SEL = ANO; } jogar(null, sv0); } else jogar(null); }
          else if (b.dataset.m === 'j') { PG.del(); jogar(null); }
          else lobby = K.lobby(wrap, { jogo: sk(), titulo: 'Caça ao Tesouro · ' + MN + (MATH ? ' · ' + ANO + 'º ano' : ''), minimo: 2, onSolo: function () { lobby = null; jogar(null); }, onSair: function () { lobby = null; menu(); }, onLargada: function (info) { lobby = null; jogar(info); } });
        });
      }
      function tira() { if (menuEl && menuEl.parentNode) menuEl.parentNode.removeChild(menuEl); menuEl = null; }
      function semDia() { var d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }

      /* ---------- labirinto determinístico ---------- */
      function gerar(seed) {
        var R = QZ.rng(seed), cel = [], x, y;
        for (y = 0; y < C; y++) for (x = 0; x < C; x++) cel.push({ x: x, y: y, w: [1, 1, 1, 1], v: false }); /* paredes N L S O */
        function at(x, y) { return x >= 0 && y >= 0 && x < C && y < C ? cel[y * C + x] : null; }
        var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], pilha = [at(0, 0)]; at(0, 0).v = true;
        while (pilha.length) {
          var c = pilha[pilha.length - 1], op = [];
          for (var d = 0; d < 4; d++) { var n = at(c.x + DX[d], c.y + DY[d]); if (n && !n.v) op.push(d); }
          if (!op.length) { pilha.pop(); continue; }
          var dd = op[Math.floor(R() * op.length)], nn = at(c.x + DX[dd], c.y + DY[dd]);
          c.w[dd] = 0; nn.w[(dd + 2) % 4] = 0; nn.v = true; pilha.push(nn);
        }
        /* alguns atalhos para não ficar difícil demais */
        for (var i = 0; i < 14; i++) { var cc = cel[Math.floor(R() * cel.length)], d2 = Math.floor(R() * 4), n2 = at(cc.x + DX[d2], cc.y + DY[d2]); if (n2 && cc.w[d2]) { cc.w[d2] = 0; n2.w[(d2 + 2) % 4] = 0; } }
        /* distâncias a partir da entrada */
        var dist = {}, fila = [at(0, 0)]; dist['0,0'] = 0;
        while (fila.length) { var u = fila.shift(); for (d = 0; d < 4; d++) if (!u.w[d]) { var v = at(u.x + DX[d], u.y + DY[d]); if (v && dist[v.x + ',' + v.y] == null) { dist[v.x + ',' + v.y] = dist[u.x + ',' + u.y] + 1; fila.push(v); } } }
        var ord = cel.slice().sort(function (a, b) { return dist[b.x + ',' + b.y] - dist[a.x + ',' + a.y]; });
        var tes = ord[0], usados = {}; usados[tes.x + ',' + tes.y] = 1; usados['0,0'] = 1; usados['1,0'] = 1; usados['0,1'] = 1;
        var ends = cel.filter(function (c) { return c.w.reduce(function (a, b) { return a + b; }, 0) === 3 && !usados[c.x + ',' + c.y]; });
        ends = QZ.shuf(ends, R);
        var baus = [];
        function longe(c) { return baus.every(function (b) { return Math.abs(b.x - c.x) + Math.abs(b.y - c.y) >= 3; }) && Math.abs(tes.x - c.x) + Math.abs(tes.y - c.y) >= 2; }
        ends.forEach(function (c) { if (baus.length < NB && longe(c)) { baus.push({ x: c.x, y: c.y }); usados[c.x + ',' + c.y] = 1; } });
        var resto = QZ.shuf(cel.filter(function (c) { return !usados[c.x + ',' + c.y]; }), R);
        while (baus.length < NB && resto.length) { var r = resto.shift(); if (longe(r)) { baus.push({ x: r.x, y: r.y }); usados[r.x + ',' + r.y] = 1; } }
        /* caranguejos: só em metade dos corredores retos longos (≥ 3 casas), longe da entrada */
        var corr = [];
        cel.forEach(function (c) {
          [1, 2].forEach(function (d) {
            var p = at(c.x - DX[d], c.y - DY[d]); if (p && !p.w[d]) return;   /* começo do corredor */
            var len = 1, q = c; while (!q.w[d] && at(q.x + DX[d], q.y + DY[d])) { q = at(q.x + DX[d], q.y + DY[d]); len++; }
            if (len >= 3 && c.x + c.y >= 4) corr.push({ x: c.x, y: c.y, d: d, len: len });
          });
        });
        corr = QZ.shuf(corr, R).filter(function (k, i) { return i % 2 === 0; }).slice(0, 3);
        var moedas = resto.filter(function (c) { return !usados[c.x + ',' + c.y]; }).slice(0, 10).map(function (c) { return { x: c.x + .5, y: c.y + .5, ok: false }; });
        return { cel: cel, at: at, baus: baus, tes: { x: tes.x, y: tes.y }, crabs: corr.map(function (k, i) { return { x0: k.x + .5, y0: k.y + .5, dx: DX[k.d], dy: DY[k.d], len: k.len - 1, t: R() * 6, vel: .55 + i * .08 }; }), moedas: moedas };
      }
      function guarda() { if (!G || G.fim || G.tag !== 'solo') return; PG.set({ seed: G.seed - 9991, ano: ANO, chaves: G.chaves, abertos: G.abertos, ck: G.ck, acertos: G.acertos, moedas: G.moedas }); }
      function jogar(info, ret) {
        despausar();
        var seed = (info ? info.seed : ret ? ret.seed : semDia() + (MATH ? ANO : SEL) * 101) + 9991;
        G = { seed: seed, M: gerar(seed), x: .5, y: .5, ck: { x: .5, y: .5 }, chaves: 0, abertos: {}, trava: {}, tent: {}, acertos: 0, moedas: 0, fim: false, pausa: false, q: false, t0: performance.now(), tag: info ? info.tag : 'solo', anda: 0, dir: 1 };
        if (ret && !info) { G.chaves = ret.chaves || 0; G.abertos = ret.abertos || {}; G.ck = ret.ck || G.ck; G.x = G.ck.x; G.y = G.ck.y; G.acertos = ret.acertos || 0; G.moedas = ret.moedas || 0; }
        if (info) S = info.sala; else { S = K.sala({ jogo: sk() }); if (!S.ativo) S = null; }
        if (S) S.set({ p: 0, v: 0, s: G.tag });
        msg(G.chaves > 0 ? '💾 Continuando com ' + G.chaves + '/' + NB + ' chaves!' : '🗺️ Encontre os ' + NB + ' baús!', 1600);
      }
      function perguntaBau(j) {
        var final = j === NB, t = G.tent[j] = (G.tent[j] || 0) + 1;
        var R = QZ.rng((G.seed * 7 + (j + 1) * 7919 + t * 104729) >>> 0), nv = Math.max(1, Math.min(5, 1 + Math.floor(G.chaves * 4 / NB) + (final ? 1 : 0) + (TIER - 2)));
        var q = QZ.porMateria(MATH ? ANO : SEL, nv, R);
        G.q = true;
        painel.perguntar({ q: q, alts: QZ.alts(q, FACIL ? 3 : 4, R), titulo: final ? '💎 Baú do tesouro' : '🧰 Baú ' + (G.chaves + 1) + '/' + NB, sub: (MATH ? ANO + 'º ano' : MN) + ' · nível ' + nv + (t > 1 ? ' · tentativa ' + t : ''), cor: final ? '#ca8a04' : '#92400e', aguardar: 'erro' }, function (r) {
          painel.esconder(); G.q = false;
          try { api.log(q, r.ok, t); } catch (e) {}
          if (r.ok) {
            G.acertos++; G.abertos[j] = 1; K.beep(990, .15, 'triangle', .05);
            if (final) { api.gain(12, 1); vitoria(); return; }
            G.chaves++; var b = G.M.baus[j]; G.ck = { x: b.x + .5, y: b.y + .5 };
            api.gain(Math.max(4, 10 - (t - 1) * 3), 1);
            msg(G.chaves >= NB ? '🗝️ Todas as chaves!\nVá ao 💎 tesouro!' : '🗝️ Chave ' + G.chaves + '/' + NB + ' · Checkpoint!', 1700);
            envia(); guarda();
          } else {
            G.trava[j] = performance.now() + 2000; K.beep(150, .4, 'sawtooth', .05);
            msg('🔒 Trancado! Tente de novo daqui a pouco', 1500);
            afasta(j === NB ? G.M.tes : G.M.baus[j]);
          }
        });
      }
      function afasta(b) { var dx = G.x - (b.x + .5), dy = G.y - (b.y + .5), m = Math.hypot(dx, dy) || 1; tenta(G.x + dx / m * .25, G.y + dy / m * .25); }
      function vitoria() {
        G.fim = true; if (G.tag === 'solo') PG.del(); envia(); if (S) { S.set({ s: 'fim' }); S.agoraJa(); }
        var t = (performance.now() - G.t0) / 1000;
        api.gain(40, 3); if (G.moedas) api.gain(G.moedas, 0);
        fimEl = document.createElement('div'); fimEl.className = 'qzl';
        fimEl.innerHTML = '<div class="box"><h2>💎 Tesouro encontrado!</h2><p>Tempo: ' + Math.floor(t / 60) + ':' + ('0' + Math.floor(t % 60)).slice(-2) + '</p><p>✅ ' + G.acertos + ' acertos · 🗝️ ' + G.chaves + ' · 🪙 ' + G.moedas + '</p><div class="row"><button class="g" data-a="r">Jogar de novo</button><button class="k" data-a="m">Menu</button><button class="r" data-a="s">Sair</button></div></div>';
        wrap.appendChild(fimEl);
        fimEl.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        fimEl.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; fimEl.parentNode.removeChild(fimEl); fimEl = null; if (S) S.parar(); S = null; G = null; if (b.dataset.a === 's') fechar(); else if (b.dataset.a === 'm') menu(); else jogar(null); });
      }
      function envia() { if (!S || !G) return; S.set({ p: (G.fim ? NB + 1 : G.chaves) * 1000000 + Math.round(G.x * 10) * 1000 + Math.round(G.y * 10), v: G.chaves }); }
      /* movimento com colisão nas paredes da casa atual */
      function tenta(nx, ny) {
        var cx = Math.floor(G.x), cy = Math.floor(G.y), c = G.M.at(cx, cy); if (!c) return;
        nx = Math.max(RAIO, Math.min(C - RAIO, nx)); ny = Math.max(RAIO, Math.min(C - RAIO, ny));
        if (c.w[1] && nx > cx + 1 - RAIO) nx = cx + 1 - RAIO; if (c.w[3] && nx < cx + RAIO) nx = cx + RAIO;
        if (c.w[0] && ny < cy + RAIO) ny = cy + RAIO; if (c.w[2] && ny > cy + 1 - RAIO) ny = cy + 1 - RAIO;
        /* cantos: não atravessar a ponta das paredes vizinhas */
        var fx = nx - cx, fy = ny - cy;
        [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (k) {
          var px = cx + k[0], py = cy + k[1], dx = nx - px, dy = ny - py, d = Math.hypot(dx, dy);
          if (d < RAIO && d > 0) { var temPoste = false, a = G.M.at(px - 1, py - 1), b = G.M.at(px, py);
            if ((a && (a.w[1] || a.w[2])) || (b && (b.w[0] || b.w[3]))) temPoste = true;
            if (temPoste) { nx = px + dx / d * RAIO; ny = py + dy / d * RAIO; } }
        });
        G.x = nx; G.y = ny;
      }
      function step(dt) {
        if (!G) return;
        var sp = dt * (window.RBX_SPEED || 1);
        try {
          var gp = navigator.getGamepads ? navigator.getGamepads()[0] : null;
          if (gp) {
            var st = gp.buttons[9] && gp.buttons[9].pressed; if (st && !gpPrev.st && !G.fim) { if (pausaEl) despausar(); else pausar(); } gpPrev.st = st;
            if (painel.aberto()) { var cur = painel.atual(); for (var bi = 0; bi < 4; bi++) { var pr = gp.buttons[bi] && gp.buttons[bi].pressed; if (pr && !gpPrev['b' + bi]) { if (cur && cur.done) { if (cur.cont) cur.cont(); } else painel.responder(bi); } gpPrev['b' + bi] = pr; } }
          }
        } catch (e) { gp = null; }
        if (G.pausa || G.fim) return;
        /* caranguejos */
        G.M.crabs.forEach(function (k) { k.t += sp * k.vel; var f = (Math.sin(k.t) * .5 + .5) * k.len; k.x = k.x0 + k.dx * f; k.y = k.y0 + k.dy * f; });
        if (G.q) return;
        var ix = 0, iy = 0;
        if (keys.arrowleft || keys.a) ix -= 1; if (keys.arrowright || keys.d) ix += 1; if (keys.arrowup || keys.w) iy -= 1; if (keys.arrowdown || keys.s) iy += 1;
        if (joy) { ix += joy.x; iy += joy.y; }
        if (gp) { if (Math.abs(gp.axes[0]) > .2) ix += gp.axes[0]; if (Math.abs(gp.axes[1]) > .2) iy += gp.axes[1]; if (gp.buttons[14] && gp.buttons[14].pressed) ix -= 1; if (gp.buttons[15] && gp.buttons[15].pressed) ix += 1; if (gp.buttons[12] && gp.buttons[12].pressed) iy -= 1; if (gp.buttons[13] && gp.buttons[13].pressed) iy += 1; }
        var m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; }
        var v = 3 * sp; G.anda = m > .1 ? G.anda + sp * 10 : 0; if (ix) G.dir = ix > 0 ? 1 : -1;
        /* passos pequenos para não atravessar paredes */
        var n = Math.ceil(Math.max(Math.abs(ix * v), Math.abs(iy * v)) / .1) || 1;
        for (var i = 0; i < n; i++) { tenta(G.x + ix * v / n, G.y); tenta(G.x, G.y + iy * v / n); }
        /* baús */
        var agora = performance.now();
        G.M.baus.forEach(function (b, j) { if (!G.q && !G.abertos[j] && !(G.trava[j] > agora) && Math.hypot(G.x - b.x - .5, G.y - b.y - .5) < .5) perguntaBau(j); });
        var tz = G.M.tes;
        if (!G.q && Math.hypot(G.x - tz.x - .5, G.y - tz.y - .5) < .55) {
          if (G.chaves >= NB) { if (!(G.trava[NB] > agora)) perguntaBau(NB); }
          else if (!G.avisoT || agora - G.avisoT > 2500) { G.avisoT = agora; msg('💎 Precisa de ' + NB + ' chaves (' + G.chaves + '/' + NB + ')', 1500); }
        }
        G.M.moedas.forEach(function (c) { if (!c.ok && Math.hypot(G.x - c.x, G.y - c.y) < .4) { c.ok = true; G.moedas++; K.beep(1320, .08, 'triangle', .04); } });
        G.M.crabs.forEach(function (k) { if (Math.hypot(G.x - k.x, G.y - k.y) < .5) { G.x = G.ck.x; G.y = G.ck.y; K.beep(200, .3, 'sawtooth', .04); msg('🦀 Beliscão! De volta ao último baú', 1400); } });
      }
      /* ---------- desenho ---------- */
      function desenha() {
        var sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#0e7490'); sky.addColorStop(1, '#164e63'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
        if (!G) return;
        var top = 52, cs = Math.floor(Math.min((W - 16) / C, (H - top - 12) / C)), ox = Math.floor((W - cs * C) / 2), oy = top + Math.floor((H - top - 12 - cs * C) / 2);
        var X = function (x) { return ox + x * cs; }, Y = function (y) { return oy + y * cs; };
        ctx.fillStyle = '#fde68a'; K.rr(ctx, ox - 6, oy - 6, cs * C + 12, cs * C + 12, 12); ctx.fill();
        ctx.fillStyle = 'rgba(217,119,6,.18)'; for (var y = 0; y < C; y++) for (var x = 0; x < C; x++) if ((x + y) % 2) ctx.fillRect(X(x), Y(y), cs, cs);
        /* checkpoint e entrada */
        ctx.fillStyle = 'rgba(34,197,94,.35)'; ctx.fillRect(X(Math.floor(G.ck.x)), Y(Math.floor(G.ck.y)), cs, cs);
        /* moedas */
        G.M.moedas.forEach(function (c) { if (c.ok) return; ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#a16207'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(X(c.x), Y(c.y), cs * .14 * Math.abs(Math.cos(TT * 3)) + 1, cs * .14, 0, 0, 7); ctx.fill(); ctx.stroke(); });
        /* baús */
        var agora = performance.now();
        G.M.baus.forEach(function (b, j) { bau(X(b.x + .5), Y(b.y + .5), cs * .62, !!G.abertos[j], G.trava[j] > agora, false); });
        bau(X(G.M.tes.x + .5), Y(G.M.tes.y + .5), cs * .78, false, G.chaves < NB || G.trava[NB] > agora, true);
        /* paredes */
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = Math.max(3, cs * .13); ctx.lineCap = 'round'; ctx.beginPath();
        G.M.cel.forEach(function (c) {
          if (c.w[0]) { ctx.moveTo(X(c.x), Y(c.y)); ctx.lineTo(X(c.x + 1), Y(c.y)); }
          if (c.w[3]) { ctx.moveTo(X(c.x), Y(c.y)); ctx.lineTo(X(c.x), Y(c.y + 1)); }
          if (c.y === C - 1 && c.w[2]) { ctx.moveTo(X(c.x), Y(c.y + 1)); ctx.lineTo(X(c.x + 1), Y(c.y + 1)); }
          if (c.x === C - 1 && c.w[1]) { ctx.moveTo(X(c.x + 1), Y(c.y)); ctx.lineTo(X(c.x + 1), Y(c.y + 1)); }
        });
        ctx.stroke();
        /* caranguejos */
        G.M.crabs.forEach(function (k) { crab(X(k.x), Y(k.y), cs * .36); });
        /* fantasmas */
        for (var id in gh) { var g = gh[id]; K.avatar2d(ctx, X(g.x), Y(g.y) + cs * .32, cs * .5, g.c, TT * 8, .4); ctx.save(); ctx.globalAlpha = .8; ctx.font = '800 ' + Math.max(10, cs * .22) + 'px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 3; ctx.strokeText(g.n, X(g.x), Y(g.y) - cs * .45); ctx.fillText(g.n, X(g.x), Y(g.y) - cs * .45); ctx.restore(); }
        /* eu */
        ctx.save(); ctx.translate(X(G.x), Y(G.y) + cs * .32); ctx.scale(G.dir, 1); K.avatar2d(ctx, 0, 0, cs * .52, av, G.anda, 1); ctx.restore();
      }
      function bau(x, y, s, aberto, trancado, tesouro) {
        ctx.save(); ctx.translate(x, y);
        if (tesouro) { ctx.shadowColor = '#facc15'; ctx.shadowBlur = 10 + Math.sin(TT * 4) * 6; }
        ctx.fillStyle = tesouro ? '#a855f7' : '#92400e'; K.rr(ctx, -s / 2, -s * .18, s, s * .55, s * .08); ctx.fill(); ctx.shadowBlur = 0;
        ctx.fillStyle = tesouro ? '#7e22ce' : '#b45309';
        if (aberto) { K.rr(ctx, -s / 2, -s * .62, s, s * .3, s * .08); ctx.fill(); ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, -s * .2, s * .16, 0, 7); ctx.fill(); }
        else { K.rr(ctx, -s / 2, -s * .42, s, s * .28, s * .1); ctx.fill(); }
        ctx.fillStyle = '#facc15'; ctx.fillRect(-s * .08, -s * .2, s * .16, s * .2);
        if (trancado && !aberto) { ctx.font = (s * .45 | 0) + 'px system-ui'; ctx.textAlign = 'center'; ctx.fillText('🔒', 0, -s * .5); }
        if (tesouro && !trancado) { ctx.font = (s * .5 | 0) + 'px system-ui'; ctx.textAlign = 'center'; ctx.fillText('💎', 0, -s * .5); }
        ctx.restore();
      }
      function crab(x, y, s) {
        ctx.save(); ctx.translate(x, y + Math.sin(TT * 10) * 1.5);
        ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.ellipse(0, 0, s * .7, s * .45, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(-s * .8, -s * .35, s * .25, 0, 7); ctx.arc(s * .8, -s * .35, s * .25, 0, 7); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-s * .22, -s * .4, s * .13, 0, 7); ctx.arc(s * .22, -s * .4, s * .13, 0, 7); ctx.fill();
        ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(-s * .22, -s * .4, s * .06, 0, 7); ctx.arc(s * .22, -s * .4, s * .06, 0, 7); ctx.fill();
        ctx.restore();
      }
      var gh = {}, acc = 0;
      function rede(dt) {
        if (!G) { placar.mostrar(null); return; }
        acc += dt; if (acc > .5) { acc = 0; envia(); }
        hud(['🗝️ ' + G.chaves + '/' + NB, '✅ ' + G.acertos, '🪙 ' + G.moedas]);
        if (!S) { placar.mostrar(null); gh = {}; return; }
        var vistos = {}, lin = [{ n: '⭐ ' + S.nick, v: '🗝️ ' + G.chaves, me: true }];
        S.outros().forEach(function (x, i) {
          if (x.s === 'pronto') return;
          var ch = Math.floor(x.p / 1000000), r = x.p % 1000000, px = Math.floor(r / 1000) / 10, py = (r % 1000) / 10;
          lin.push({ n: x.n, v: ch > NB ? '💎' : '🗝️ ' + ch });
          if (px > 0 && py > 0 && px < C && py < C) { var g = gh[x.id]; if (!g) g = gh[x.id] = { x: px, y: py, n: x.n, c: K.botCores(i) }; g.tx = px; g.ty = py; vistos[x.id] = 1; }
        });
        for (var id in gh) { if (!vistos[id]) { delete gh[id]; continue; } var g2 = gh[id]; g2.x += (g2.tx - g2.x) * Math.min(1, dt * 4); g2.y += (g2.ty - g2.y) * Math.min(1, dt * 4); }
        placar.mostrar(lin.slice(0, 8));
      }
      function frame(ts) {
        if (fechado) return; raf = requestAnimationFrame(frame);
        var dt = last ? Math.min(.05, (ts - last) / 1000) : .016; last = ts; TT += dt;
        step(dt); rede(dt); ctx.clearRect(0, 0, W, H); desenha();
      }
      raf = requestAnimationFrame(frame);
      function fechar() {
        if (fechado) return; fechado = true; cancelAnimationFrame(raf);
        if (lobby) try { lobby.fechar(); } catch (e) {}
        if (S) try { S.parar(); } catch (e) {}
        painel.destruir();
        window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('resize', resize);
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        if (api.onClose) api.onClose();
      }
      menu();
    }
  };
})();
