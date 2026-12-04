/* RobIox — Corrida de Carrinhos do Quiz 🏎️ : pista 2.5D com 3 ou 4 faixas. Antes de cada arco aparece a pergunta;
   cada faixa do arco tem uma resposta. Passe na faixa certa: NITRO; errada: derrapada. 10 arcos até a bandeira quadriculada.
   Cones e manchas de óleo (obstáculo leve) só no trecho antes de METADE dos arcos; não há como cair (sem vidas).
   Contra bots ou com a turma (carrinhos-fantasma semitransparentes com apelido). Requer robiox-quiz-banco.js e robiox-quiz-kit.js. */
(function () {
  window.RBX_JOGOS = window.RBX_JOGOS || {};
  var CORES = ['#e11d48', '#2563eb', '#ca8a04', '#16a34a'];

  function banner(wrap) {
    var el = document.createElement('div');
    el.style.cssText = 'position:absolute;left:50%;top:56px;transform:translateX(-50%);width:min(760px,calc(100% - 16px));z-index:18;background:linear-gradient(160deg,rgba(17,24,58,.93),rgba(33,20,70,.93));border:2px solid rgba(255,255,255,.2);border-radius:14px;padding:7px 10px 8px;display:none;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.4)';
    el.innerHTML = '<div class="bt" style="font:800 11px system-ui;letter-spacing:.06em;text-transform:uppercase;opacity:.8"></div><div class="bq" style="font:800 clamp(15px,3.8vw,21px)/1.25 system-ui;margin:3px 0 6px;text-shadow:0 2px 0 rgba(0,0,0,.35)"></div><div class="ba" style="display:flex;flex-wrap:wrap;gap:6px"></div>';
    el.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    wrap.appendChild(el);
    var $ = function (s) { return el.querySelector(s); }, chips = [];
    return {
      mostrar: function (tit, q, alts, onChip) {
        $('.bt').textContent = tit; $('.bq').textContent = q; var a = $('.ba'); a.innerHTML = ''; chips = [];
        alts.forEach(function (t, i) {
          var b = document.createElement('button'); b.type = 'button';
          b.style.cssText = 'flex:1 1 40%;min-height:34px;border:0;border-radius:10px;padding:4px 8px;color:#fff;font:800 clamp(13px,3.2vw,16px)/1.15 system-ui;text-align:left;background:' + CORES[i % 4] + ';cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.3)';
          b.textContent = (i + 1) + ') ' + t;
          if (onChip) b.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); onChip(i); });
          a.appendChild(b); chips.push(b);
        });
        el.style.display = 'block';
      },
      sel: function (i) { chips.forEach(function (b, k) { b.style.outline = k === i ? '3px solid #fff' : ''; b.style.outlineOffset = '2px'; }); },
      marcar: function (i, ok) { var b = chips[i]; if (!b) return; if (ok) { b.style.background = '#16a34a'; b.style.outline = '3px solid #bbf7d0'; b.textContent = '✅ ' + b.textContent; } else { b.style.background = '#7f1d1d'; b.style.opacity = '.6'; b.style.textDecoration = 'line-through'; } },
      esconder: function () { el.style.display = 'none'; },
      el: el
    };
  }

  window.RBX_JOGOS.carrinhos = {
    nome: 'Corrida de Carrinhos do Quiz 🏎️', icone: '🏎️', destaque: true, servidor: true,
    desc: 'Pilote na faixa da resposta certa: nitro! Corra contra bots ou com a turma ao vivo.',
    start: function (api) {
      var K = window.RBX_QZKIT, QZ = window.RBX_QZ;
      if (!K || !QZ) { try { api.say('Carrinhos do Quiz: carregando…', 1800); } catch (e) {} if (api.onClose) api.onClose(); return; }
      var wrap = K.wrap(), cv = document.createElement('canvas'); cv.className = 'qzc'; wrap.appendChild(cv);
      var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, fechado = false, raf = 0, last = 0;
      function resize() { dpr = Math.min(window.devicePixelRatio || 1, 2); W = wrap.clientWidth || innerWidth; H = wrap.clientHeight || innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
      resize(); window.addEventListener('resize', resize);
      var msg = K.msg(wrap), hud = K.hud(wrap), placar = K.placar(wrap), ban = banner(wrap);
      placar.el.style.top = 'auto'; placar.el.style.bottom = '150px';
      K.btnFechar(wrap, fechar);
      var av = api.avatarColors || { skin: '#ffcc99', shirt: '#2563eb', pants: '#1e3a8a', hair: '#3f2a14' };
      var ANO = K.ano(api), TIER = api.tier ? api.tier() : 2, FACIL = api.easy ? api.easy() : false;
      var SEL = (api && api.ANO >= 10) ? api.ANO : ANO, MN = QZ.nomeMateria(SEL), MATH = SEL <= 9;
      var PG = K.prog(api, "carrinhos-" + (MATH ? "m" : SEL));   /* 💾 progresso salvo */
      var NG = 10, ESP = 210, S0 = 150, LEN = S0 + (NG - 1) * ESP + 160, NL = FACIL ? 3 : 4, LW = 3.6, HW = NL * LW / 2, VIS = 140, CB = 6, CH = 2.6;
      var G = null, S = null, lobby = null, menuEl = null, fimEl = null, pausaEl = null;
      function laneU(j) { return (j - (NL - 1) / 2) * LW; }

      var pbt = document.createElement('div'); pbt.className = 'qzx'; pbt.style.right = '62px'; pbt.textContent = '⏸'; pbt.title = 'Pausar (Esc)';
      pbt.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); if (G && !G.fim) { if (pausaEl) despausar(); else pausar(); } });
      wrap.appendChild(pbt);
      function tbtn(txt, css, fn) { var b = document.createElement('div'); b.className = 'qzt touch'; b.style.cssText += css; b.textContent = txt; b.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); fn(); }); wrap.appendChild(b); return b; }
      tbtn('◀', 'left:16px;bottom:40px;width:86px;height:86px;font-size:34px', function () { muda(-1); });
      tbtn('▶', 'right:16px;bottom:40px;width:86px;height:86px;font-size:34px', function () { muda(1); });
      var sw = null;
      cv.addEventListener('pointerdown', function (e) { sw = { x: e.clientX, id: e.pointerId }; });
      cv.addEventListener('pointerup', function (e) { if (!sw || sw.id !== e.pointerId) return; var dx = e.clientX - sw.x; if (Math.abs(dx) > 40) muda(dx > 0 ? 1 : -1); else if (e.pointerType !== 'mouse') muda(e.clientX < W / 2 ? -1 : 1); sw = null; });
      function muda(d) { if (!G || G.fim || G.pausa) return; G.lane = Math.max(0, Math.min(NL - 1, G.lane + d)); ban.sel(G.lane); }
      function vai(j) { if (!G || G.fim || G.pausa) return; if (j >= 0 && j < NL) { G.lane = j; ban.sel(j); } }
      function onKey(e) {
        var k = e.key;
        if (k === 'Escape') { e.preventDefault(); if (G && !G.fim && !lobby && !menuEl) { if (pausaEl) despausar(); else pausar(); } else fechar(); return; }
        if (!G || G.fim || pausaEl) return;
        if (k === 'ArrowLeft' || k === 'a' || k === 'A') { e.preventDefault(); muda(-1); }
        else if (k === 'ArrowRight' || k === 'd' || k === 'D') { e.preventDefault(); muda(1); }
        else if (k >= '1' && k <= '4') { e.preventDefault(); vai(+k - 1); }
      }
      window.addEventListener('keydown', onKey);
      function pausar() {
        if (pausaEl || !G) return; G.pausa = true;
        pausaEl = document.createElement('div'); pausaEl.className = 'qzl';
        pausaEl.innerHTML = '<div class="box"><h2>⏸ Pausado</h2><p>Esc continua.</p><div class="row"><button class="g" data-a="c">▶ Continuar</button><button class="r" data-a="s">Sair</button></div></div>';
        wrap.appendChild(pausaEl);
        pausaEl.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        pausaEl.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 's') fechar(); else despausar(); });
      }
      function despausar() { if (pausaEl && pausaEl.parentNode) pausaEl.parentNode.removeChild(pausaEl); pausaEl = null; if (G) G.pausa = false; }
      function sk() { return 'cq' + (MATH ? ANO : SEL); }

      function menu() {
        ban.esconder(); placar.mostrar(null); hud([]);
        menuEl = document.createElement('div'); menuEl.className = 'qzl';
        var h = '<div class="box"><h2>🏎️ Carrinhos do Quiz · ' + MN + '</h2><p>' + (MATH ? 'Resolva a conta' : 'Leia a pergunta') + ' e pilote até a <b>faixa da resposta certa</b> antes do arco. Certa = 🔥 nitro · errada = 🌀 derrapada. ' + NG + ' arcos até a bandeirada!</p><p>' + (MATH ? 'Ano das contas:' : '') + '</p><div class="row">';
        if (MATH) [6, 7, 8, 9].forEach(function (a) { h += '<button data-a="' + a + '" class="' + (a === ANO ? 'y' : 'k') + '">' + a + 'º ano</button>'; });
        h += '</div>' + K.progBtn(PG, function (d) { return "arco " + d.k + "/" + NG; }) + '<div class="row"><button class="g" data-m="j">🤖 Contra bots</button><button data-m="l">👥 Jogar com a turma</button></div><p style="font-size:12px;opacity:.75">← → ou A/D trocam de faixa · 1–4 vai direto à faixa · celular: ◀ ▶, toque nos lados da tela ou na resposta · Esc pausa.</p></div>';
        menuEl.innerHTML = h; wrap.appendChild(menuEl);
        menuEl.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        menuEl.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return;
          if (b.dataset.a) { ANO = +b.dataset.a; if (MATH) SEL = ANO; [].forEach.call(menuEl.querySelectorAll('[data-a]'), function (x) { x.className = +x.dataset.a === ANO ? 'y' : 'k'; }); return; }
          tira();
          if (b.dataset.m === 'c') { var sv0 = PG.get(); if (sv0) { if (sv0.ano) { ANO = sv0.ano; if (typeof MATH !== "undefined" && MATH) SEL = ANO; } jogar(null, sv0); } else jogar(null); }
          else if (b.dataset.m === 'j') { PG.del(); jogar(null); }
          else lobby = K.lobby(wrap, { jogo: sk(), titulo: 'Carrinhos do Quiz · ' + MN + (MATH ? ' · ' + ANO + 'º ano' : ''), minimo: 2, onSolo: function () { lobby = null; jogar(null); }, onSair: function () { lobby = null; menu(); }, onLargada: function (info) { lobby = null; jogar(info); } });
        });
      }
      function tira() { if (menuEl && menuEl.parentNode) menuEl.parentNode.removeChild(menuEl); menuEl = null; }
      function semDia() { var d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }

      function guarda() { if (!G || G.fim || G.live || G.tag !== 'solo') return; PG.set({ seed: G.seed - 6661, ano: ANO, k: G.k, s: G.arcos[G.k - 1] ? G.arcos[G.k - 1].s + 15 : 0, acertos: G.acertos, moedas: G.moedas }); }
      function jogar(info, ret) {
        despausar();
        var seed = (info ? info.seed : ret ? ret.seed : semDia() + (MATH ? ANO : SEL) * 101 + (FACIL ? 7 : 0)) + 6661, R0 = QZ.rng(seed), vistos = {};
        G = { seed: seed, s: 0, u: 0, lane: Math.floor(NL / 2), v: 0, boost: 0, freio: 0, gira: 0, k: 0, acertos: 0, combo: 0, moedas: 0, fim: false, pausa: false, arcos: [], obst: [], coins: [], bots: [], t: 0, live: !!info, tag: info ? info.tag : 'solo', chegada: 0, flash: 0 };
        for (var k = 0; k < NG; k++) {
          var R = QZ.rng((seed * 7 + (k + 1) * 7919) >>> 0), nv = Math.max(1, Math.min(5, 1 + Math.floor(k / 2) + (TIER - 2))), q = null;
          for (var t = 0; t < 6; t++) { q = QZ.porMateria(MATH ? ANO : SEL, nv, R); if (!vistos[q.q]) break; }
          vistos[q.q] = 1;
          var al = QZ.alts(q, NL, R), ci = al.indexOf(q.a); if (ci < 0) ci = 0;
          var gs = S0 + k * ESP;
          G.arcos.push({ s: gs, q: q, alts: al, ci: ci, nv: nv, feito: false, res: -1 });
          if (k % 2 === 1) {   /* obstáculos só antes de METADE dos arcos */
            var nb = k >= 6 ? 3 : 2;
            for (var b = 0; b < nb; b++) G.obst.push({ s: gs - ESP + 50 + b * 45 + R0() * 15, j: Math.floor(R0() * NL), tipo: R0() < .5 ? 'cone' : 'oleo', hit: false });
          } else if (k > 0) {
            var cj = Math.floor(R0() * NL); for (var c = 0; c < 6; c++) G.coins.push({ s: gs - ESP + 60 + c * 8, j: cj, ok: false });
          }
        }
        if (ret && !info && ret.k > 0) {   /* 💾 retoma logo depois do último arco */
          G.k = Math.min(NG - 1, ret.k); G.s = ret.s || (G.arcos[G.k - 1].s + 15); G.acertos = ret.acertos || 0; G.moedas = ret.moedas || 0;
          for (var rk = 0; rk < G.k; rk++) G.arcos[rk].feito = true;
          G.obst.forEach(function (o) { if (o.s < G.s) o.hit = true; }); G.coins.forEach(function (c) { if (c.s < G.s) c.ok = true; });
        }
        G.u = laneU(G.lane);
        if (info) S = info.sala; else {
          S = K.sala({ jogo: sk() }); if (!S.ativo) S = null;
          QZ.shuf(K.BOTS).slice(0, 3).forEach(function (n, i) { G.bots.push({ n: '🤖 ' + n, c: K.botCores(i + 2).shirt, s: G.s - 4 - i * 4, v: 0, lane: i % NL, u: laneU(i % NL), acerto: .62 + i * .08 + (TIER - 2) * .05 - (FACIL ? .08 : 0), boost: 0, freio: 0, k: G.k, chegada: 0 }); });
        }
        if (S) S.set({ p: 0, v: 0, s: G.tag });
        G.largada = performance.now() + (info ? 0 : 2600);
        if (!info) msg('3… 2… 1…', 2400);
        mostraPergunta();
      }
      function mostraPergunta() {
        var a = G.arcos[G.k]; if (!a) { ban.esconder(); return; }
        ban.mostrar('🏎️ Arco ' + (G.k + 1) + '/' + NG + ' · ' + (MATH ? ANO + 'º ano' : MN) + ' · nível ' + a.nv, a.q.q, a.alts, vai);
        ban.sel(G.lane);
      }
      function passou(a) {
        a.feito = true;
        var j = 0, best = 99; for (var i = 0; i < NL; i++) { var d = Math.abs(G.u - laneU(i)); if (d < best) { best = d; j = i; } }
        var ok = j === a.ci; a.res = j;
        try { api.log(a.q, ok, 1); } catch (e) {}
        ban.marcar(j, ok); if (!ok) ban.marcar(a.ci, true);
        if (ok) { G.acertos++; G.combo++; G.boost = 2.4; api.gain(6 + Math.min(G.combo, 10), 1); K.beep(990, .15, 'triangle', .05); msg('🔥 NITRO! Certo!', 1100); }
        else { G.combo = 0; G.freio = 1.5; G.gira = 1; G.flash = .5; K.beep(150, .4, 'sawtooth', .05); msg('🌀 Derrapou! Certa: ' + a.alts[a.ci], 1700); }
        G.k++; guarda();
        setTimeout(function () { if (G && !G.fim) mostraPergunta(); }, ok ? 500 : 1300);
      }
      function chegou() {
        G.fim = true; if (G.tag === 'solo') PG.del(); G.chegada = G.t; ban.esconder(); envia(); if (S) { S.set({ s: 'fim' }); S.agoraJa(); }
        var pos = 1;
        G.bots.forEach(function (b) { if (b.chegada && b.chegada < G.chegada) pos++; });
        if (S) S.outros().forEach(function (x) { if (x.s === 'fim' && x.p >= LEN) pos++; });
        api.gain(25 + G.acertos * 2 + (pos === 1 ? 20 : pos === 2 ? 10 : 0), 3);
        if (G.moedas) api.gain(G.moedas, 0);
        K.beep(1320, .3, 'triangle', .05);
        setTimeout(function () {
          if (fechado || !G) return;
          fimEl = document.createElement('div'); fimEl.className = 'qzl';
          fimEl.innerHTML = '<div class="box"><h2>' + (pos === 1 ? '🏆 1º lugar!' : '🏁 Você chegou em ' + pos + 'º') + '</h2><p>Tempo: ' + Math.floor(G.chegada / 60) + ':' + ('0' + Math.floor(G.chegada % 60)).slice(-2) + '</p><p>✅ ' + G.acertos + '/' + NG + ' faixas certas · 🪙 ' + G.moedas + '</p><div class="row"><button class="g" data-a="r">Correr de novo</button><button class="k" data-a="m">Menu</button><button class="r" data-a="s">Sair</button></div></div>';
          wrap.appendChild(fimEl);
          fimEl.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
          fimEl.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; fimEl.parentNode.removeChild(fimEl); fimEl = null; if (S) S.parar(); S = null; G = null; if (b.dataset.a === 's') fechar(); else if (b.dataset.a === 'm') menu(); else jogar(null); });
        }, 1200);
      }
      function envia() { if (!S || !G) return; S.set({ p: Math.round(Math.min(G.s, LEN)), v: G.acertos }); }
      function velocidade(o, dt) {
        var alvo = 22 + (o.boost > 0 ? 12 : 0) - (o.freio > 0 ? 15 : 0);
        o.v += (alvo - o.v) * Math.min(1, dt * (o.freio > 0 ? 5 : 1.2));
        o.boost = Math.max(0, o.boost - dt); o.freio = Math.max(0, o.freio - dt);
      }
      function hsh(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; }

      /* ---------- desenho ---------- */
      var hor = 0, Fy = 0, Fx = 0, camX = 0, base = 0;
      function curva(s) { return Math.sin(s * .0042) * 1.1 + Math.sin(s * .0013 + 1) * .7; }
      function proj(dz, x) {   /* dz: metros à frente do carrinho; x: lateral em metros */
        var z = dz + CB; if (z < .5) z = .5;
        var off = curva(base + dz) * dz * dz * .0035 - curva(base) * 0;
        return { x: W / 2 + (x + off - camX) * Fx / z, y: hor + CH * Fy / z, k: Fx / z, ky: Fy / z };
      }
      function rr(x, y, w, h, r) { K.rr(ctx, x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }
      function carro(x, y, s, cor, alpha, nome, giro) {
        var w = 1.9 * s, h = w * .62; if (w < 3) return;
        ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); if (giro) ctx.rotate(Math.sin(giro * 18) * .35 * giro);
        ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(0, 0, w * .6, h * .14, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#111'; rr(-w * .52, -h * .42, w * .2, h * .42, w * .04); ctx.fill(); rr(w * .32, -h * .42, w * .2, h * .42, w * .04); ctx.fill();
        ctx.fillStyle = cor; rr(-w * .46, -h * .78, w * .92, h * .6, w * .1); ctx.fill();
        ctx.fillStyle = 'rgba(15,23,42,.85)'; rr(-w * .3, -h * 1.02, w * .6, h * .3, w * .08); ctx.fill();
        ctx.fillStyle = '#fde68a'; ctx.fillRect(-w * .4, -h * .5, w * .14, h * .1); ctx.fillRect(w * .26, -h * .5, w * .14, h * .1);
        ctx.fillStyle = '#ef4444'; ctx.fillRect(-w * .5, -h * .95, w, h * .08);
        ctx.restore();
        if (nome && w > 20) { ctx.save(); ctx.globalAlpha = Math.min(1, alpha + .35); ctx.font = '800 ' + Math.max(10, Math.min(15, w * .22)) + 'px system-ui'; ctx.textAlign = 'center'; var tw = ctx.measureText(nome).width + 10; ctx.fillStyle = 'rgba(0,0,0,.55)'; rr(x - tw / 2, y - h * 1.02 - 22, tw, 18, 7); ctx.fill(); ctx.fillStyle = '#fde68a'; ctx.fillText(nome, x, y - h * 1.02 - 8); ctx.restore(); }
      }
      function texto(t, x, y, maxw, fs) {
        ctx.font = '800 ' + fs + 'px system-ui'; var ws = String(t).split(/\s+/), L = [], cur = '';
        ws.forEach(function (w) { var tt = cur ? cur + ' ' + w : w; if (ctx.measureText(tt).width > maxw && cur) { L.push(cur); cur = w; } else cur = tt; }); if (cur) L.push(cur);
        L = L.slice(0, 3); var lh = fs * 1.1; L.forEach(function (l, i) { ctx.fillText(l, x, y + (i - (L.length - 1) / 2) * lh); });
      }
      function desenha() {
        var bb = ban.el.style.display === 'block' ? ban.el.getBoundingClientRect().bottom - wrap.getBoundingClientRect().top : 50;
        hor = Math.max(H * .34, Math.min(H * .55, bb + 24));
        var yCar = H * .86; Fy = (yCar - hor) * CB / CH; Fx = Math.min(Fy * 1.1, (W * .46) * CB / (HW + .6));
        base = G ? G.s : (performance.now() / 1000 * 14);
        camX = G ? G.u * .55 : 0;
        /* céu e grama */
        var sky = ctx.createLinearGradient(0, 0, 0, hor); sky.addColorStop(0, '#38bdf8'); sky.addColorStop(1, '#bae6fd'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, hor);
        ctx.fillStyle = '#86efac'; ctx.beginPath(); for (var mx = 0; mx <= W; mx += 40) ctx.lineTo(mx, hor - 18 - Math.sin(mx * .01 + base * .002) * 14); ctx.lineTo(W, hor); ctx.lineTo(0, hor); ctx.fill();
        ctx.fillStyle = '#4ade80'; ctx.fillRect(0, hor, W, H - hor);
        /* estrada: faixas de 2 m de trás para frente */
        for (var d = VIS; d > -CB + 1; d -= 2) {
          var a = proj(d, 0), b = proj(d - 2, 0), seg = Math.floor((base + d) / 6) % 2;
          var ha = (HW + .6) * a.k, hb = (HW + .6) * b.k;
          ctx.fillStyle = seg ? '#22c55e' : '#16a34a'; ctx.fillRect(0, a.y, W, b.y - a.y + 1);
          ctx.fillStyle = seg ? '#f8fafc' : '#dc2626'; quad(a.x, a.y, ha * 1.08, b.x, b.y, hb * 1.08);
          ctx.fillStyle = seg ? '#64748b' : '#5b6474'; quad(a.x, a.y, ha, b.x, b.y, hb);
          if (seg) { ctx.fillStyle = 'rgba(255,255,255,.8)'; for (var j = 1; j < NL; j++) { var la = proj(d, -HW + j * LW), lb = proj(d - 2, -HW + j * LW); quad(la.x, la.y, .09 * la.k, lb.x, lb.y, .09 * lb.k); } }
        }
        if (!G) return;
        /* objetos de longe para perto */
        var objs = [];
        G.arcos.forEach(function (a) { var dz = a.s - G.s; if (dz > -2 && dz < VIS) objs.push({ dz: dz, f: function () { arco(a, dz); } }); });
        var fz = LEN - G.s; if (fz > -2 && fz < VIS) objs.push({ dz: fz, f: function () { chegada(fz); } });
        G.obst.forEach(function (o) { var dz = o.s - G.s; if (!o.hit && dz > -2 && dz < VIS) objs.push({ dz: dz, f: function () { obst(o, dz); } }); });
        G.coins.forEach(function (c) { var dz = c.s - G.s; if (!c.ok && dz > -2 && dz < VIS) objs.push({ dz: dz, f: function () { var p = proj(dz, laneU(c.j)); var r = .45 * p.k; ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#a16207'; ctx.lineWidth = Math.max(1, r * .2); ctx.beginPath(); ctx.ellipse(p.x, p.y - 1 * p.ky, r * Math.abs(Math.cos(performance.now() / 200)) + 1, r, 0, 0, 7); ctx.fill(); ctx.stroke(); } }); });
        G.bots.forEach(function (b) { var dz = b.s - G.s; if (dz > -CB + 1.5 && dz < VIS && Math.abs(dz) > .01) objs.push({ dz: dz, f: function () { var p = proj(dz, b.u); carro(p.x, p.y, p.k, b.c, 1, b.n); } }); });
        for (var id in gh) { (function (g) { var dz = g.s - G.s; if (dz > -CB + 1.5 && dz < VIS) objs.push({ dz: dz, f: function () { var p = proj(dz, g.u); carro(p.x, p.y, p.k, g.c, .4, g.n); } }); })(gh[id]); }
        objs.sort(function (a, b) { return b.dz - a.dz; }); objs.forEach(function (o) { o.f(); });
        /* meu carrinho */
        var me = proj(0, G.u); carro(me.x, me.y, me.k, av.shirt || '#2563eb', 1, null, G.gira);
        if (G.boost > 0) { ctx.fillStyle = 'rgba(251,146,60,.85)'; for (var fi = 0; fi < 2; fi++) { ctx.beginPath(); ctx.ellipse(me.x + (fi ? 1 : -1) * me.k * .5, me.y + 4, me.k * .15, me.k * (.25 + Math.random() * .2), 0, 0, 7); ctx.fill(); } }
        if (G.flash > 0) { ctx.fillStyle = 'rgba(239,68,68,' + (G.flash * .5) + ')'; ctx.fillRect(0, 0, W, H); }
      }
      function quad(x1, y1, w1, x2, y2, w2) { ctx.beginPath(); ctx.moveTo(x1 - w1, y1); ctx.lineTo(x1 + w1, y1); ctx.lineTo(x2 + w2, y2 + 1); ctx.lineTo(x2 - w2, y2 + 1); ctx.closePath(); ctx.fill(); }
      function arco(a, dz) {
        var l = proj(dz, -HW - .4), r = proj(dz, HW + .4), top = 4.2 * l.ky;
        ctx.fillStyle = '#1e293b'; ctx.fillRect(l.x - .25 * l.k, l.y - top, .5 * l.k, top); ctx.fillRect(r.x - .25 * r.k, r.y - top, .5 * r.k, top);
        ctx.fillRect(l.x - .25 * l.k, l.y - top - .5 * l.ky, r.x - l.x + .5 * l.k, .6 * l.ky);
        for (var j = 0; j < NL; j++) {
          var p = proj(dz, laneU(j)), w = (LW - .35) * p.k, hh = 2.1 * p.ky, y = p.y - top + .15 * p.ky;
          var cor = a.feito ? (j === a.ci ? '#16a34a' : (j === a.res ? '#7f1d1d' : '#334155')) : CORES[j % 4];
          ctx.globalAlpha = .93; ctx.fillStyle = cor; rr(p.x - w / 2, y, w, hh, 8 * p.k / 20); ctx.fill(); ctx.globalAlpha = 1;
          if (w > 26) {
            ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            var fs = Math.max(9, Math.min(26, w * .16)); texto((j + 1) + ') ' + a.alts[j], p.x, y + hh / 2, w * .92, fs);
          }
        }
      }
      function chegada(dz) {
        var l = proj(dz, -HW - .6), r = proj(dz, HW + .6), top = 4.5 * l.ky, n = 12, cw = (r.x - l.x) / n;
        ctx.fillStyle = '#111'; ctx.fillRect(l.x - .25 * l.k, l.y - top, .5 * l.k, top); ctx.fillRect(r.x - .25 * r.k, r.y - top, .5 * r.k, top);
        for (var i = 0; i < n; i++) for (var k = 0; k < 2; k++) { ctx.fillStyle = (i + k) % 2 ? '#fff' : '#111'; ctx.fillRect(l.x + i * cw, l.y - top + k * .45 * l.ky, cw + 1, .45 * l.ky); }
      }
      function obst(o, dz) {
        var p = proj(dz, laneU(o.j));
        if (o.tipo === 'cone') { var w = .8 * p.k, h = 1.1 * p.ky; ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.moveTo(p.x - w / 2, p.y); ctx.lineTo(p.x + w / 2, p.y); ctx.lineTo(p.x, p.y - h); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(p.x - w * .22, p.y - h * .55, w * .44, h * .12); }
        else { ctx.fillStyle = 'rgba(15,23,42,.85)'; ctx.beginPath(); ctx.ellipse(p.x, p.y - .05 * p.ky, 1.3 * p.k, .35 * p.ky + 1, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(167,139,250,.5)'; ctx.beginPath(); ctx.ellipse(p.x - .3 * p.k, p.y - .1 * p.ky, .4 * p.k, .1 * p.ky + .5, 0, 0, 7); ctx.fill(); }
      }

      /* ---------- laço ---------- */
      var gh = {}, acc = 0, gpPrev = {};
      function step(dt) {
        if (!G) return;
        var d = dt * (window.RBX_SPEED || 1);
        try { var gp = navigator.getGamepads ? navigator.getGamepads()[0] : null; if (gp) { var l = gp.axes[0] < -.5 || (gp.buttons[14] && gp.buttons[14].pressed), r = gp.axes[0] > .5 || (gp.buttons[15] && gp.buttons[15].pressed); if (l && !gpPrev.l) muda(-1); if (r && !gpPrev.r) muda(1); gpPrev.l = l; gpPrev.r = r; for (var bi = 0; bi < 4; bi++) { var pr = gp.buttons[bi] && gp.buttons[bi].pressed; if (pr && !gpPrev['b' + bi]) vai(bi); gpPrev['b' + bi] = pr; } var st = gp.buttons[9] && gp.buttons[9].pressed; if (st && !gpPrev.st) { if (pausaEl) despausar(); else pausar(); } gpPrev.st = st; } } catch (e) {}
        if (G.pausa) return;
        var correndo = performance.now() >= G.largada;
        G.flash = Math.max(0, G.flash - dt); G.gira = Math.max(0, G.gira - dt);
        if (correndo && !G.fim) {
          G.t += d; velocidade(G, d); G.s += G.v * d;
          G.u += (laneU(G.lane) - G.u) * Math.min(1, d * 8);
          var a = G.arcos[G.k]; if (a && !a.feito && G.s >= a.s) passou(a);
          G.obst.forEach(function (o) { if (!o.hit && Math.abs(G.s - o.s) < 1.4 && Math.abs(G.u - laneU(o.j)) < 1.5) { o.hit = true; G.freio = 1; G.gira = .7; G.combo = 0; K.beep(200, .15, 'sawtooth', .04); msg(o.tipo === 'cone' ? '💥 Cone! Troque de faixa' : '🛢️ Óleo! Derrapou', 1100); } });
          G.coins.forEach(function (c) { if (!c.ok && Math.abs(G.s - c.s) < 1.5 && Math.abs(G.u - laneU(c.j)) < 1.4) { c.ok = true; G.moedas++; K.beep(1320, .08, 'triangle', .04); } });
          if (G.s >= LEN) chegou();
        } else if (G.fim) { G.v *= .97; G.s += G.v * d * .5; }
        G.bots.forEach(function (b) {
          if (!correndo) return;
          if (!b.chegada) {
            velocidade(b, d); b.s += b.v * d;
            var ba = G.arcos[b.k];
            if (ba && b.s > ba.s - 45 && b.dec == null) { var ok = Math.random() < b.acerto; b.dec = ok; b.lane = ok ? ba.ci : (ba.ci + 1 + Math.floor(Math.random() * (NL - 1))) % NL; }
            if (ba && b.s >= ba.s) { if (b.dec) b.boost = 2.4; else b.freio = 1.5; b.k++; b.dec = null; }
            if (b.s >= LEN) b.chegada = G.t;
          } else { b.v *= .97; b.s += b.v * d * .3; }
          b.u += (laneU(b.lane) - b.u) * Math.min(1, d * 4);
        });
        /* fantasmas da turma */
        var vistos = {}, lin = [{ n: '⭐ ' + (S ? S.nick : K.nick()), v: Math.round(G.s) + ' m', me: true, s: G.s }];
        G.bots.forEach(function (b) { lin.push({ n: b.n, v: b.chegada ? '🏁' : Math.round(Math.max(0, b.s)) + ' m', s: b.chegada ? LEN + 1000 - b.chegada : b.s }); });
        if (S) S.outros().forEach(function (x, i) {
          if (x.s === 'pronto') return;
          lin.push({ n: x.n, v: x.s === 'fim' ? '🏁' : x.p + ' m', s: x.s === 'fim' ? LEN + 500 : x.p });
          var g = gh[x.id], o = hsh(x.id);
          if (!g) g = gh[x.id] = { s: x.p, u: laneU(o % NL), n: x.n, c: K.botCores(i).shirt };
          g.ts = x.p; g.tu = laneU(o % NL); vistos[x.id] = 1;
        });
        for (var id in gh) { if (!vistos[id]) { delete gh[id]; continue; } var g2 = gh[id]; g2.s += (g2.ts - g2.s) * Math.min(1, dt * 2); g2.u += (g2.tu - g2.u) * Math.min(1, dt * 3); }
        lin.sort(function (a, b) { return b.s - a.s; }); placar.mostrar(lin.slice(0, 8));
        acc += dt; if (acc > .5) { acc = 0; envia(); }
        hud(['🏁 ' + Math.min(100, Math.round(G.s / LEN * 100)) + '%', '🚧 ' + G.k + '/' + NG, '✅ ' + G.acertos, '🔥 ' + G.combo, '🪙 ' + G.moedas, (G.boost > 0 ? '🔥 NITRO' : G.freio > 0 ? '🌀' : '💨 ' + Math.round(G.v * 3.6) + ' km/h')]);
      }
      function frame(ts) {
        if (fechado) return; raf = requestAnimationFrame(frame);
        var dt = last ? Math.min(.05, (ts - last) / 1000) : .016; last = ts;
        step(dt); ctx.clearRect(0, 0, W, H); desenha();
      }
      raf = requestAnimationFrame(frame);
      function fechar() {
        if (fechado) return; fechado = true; cancelAnimationFrame(raf);
        if (lobby) try { lobby.fechar(); } catch (e) {}
        if (S) try { S.parar(); } catch (e) {}
        window.removeEventListener('keydown', onKey); window.removeEventListener('resize', resize);
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        if (api.onClose) api.onClose();
      }
      menu();
    }
  };
})();
