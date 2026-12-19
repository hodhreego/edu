/* RobIox — Corrida do Saber 🏃 (🧪 BETA): corrida sem fim estilo "Temple Run", 3 pistas, em canvas 2D leve.
   Pule 🔼, deslize 🔽 e troque de pista ◀ ▶ para fugir dos obstáculos. A cada ~250 m há um PORTÃO com 3 respostas
   (perguntas do banco: robiox-quiz-banco.js): passe correndo pela pista da resposta certa! Errou: −1 vida.
   Sala ao vivo (K.lobby/K.sala): mesma semente = mesmas perguntas e obstáculos; colegas aparecem como fantasmas e no placar. */
(function () {
  window.RBX_JOGOS = window.RBX_JOGOS || {};
  var TOTAL = 10, GAP = 250, LW = 2.2, F0 = 40;
  var COR = ['#2563eb', '#16a34a', '#f59e0b'];
  window.RBX_JOGOS.corridaquiz = {
    nome: 'Corrida do Saber 🏃', icone: '🏃', servidor: true,
    desc: '🧪 BETA · Corra em 3 pistas, pule e deslize — e passe pela pista da resposta certa nos portões!',
    start: function (api) {
      api = api || {};
      var K = window.RBX_QZKIT, QZ = window.RBX_QZ;
      if (!K || !QZ) { try { api.say('Corrida do Saber: carregando…', 1800); } catch (e) {} if (api.onClose) api.onClose(); return; }
      var wrap = K.wrap(), fechado = false, G = null, S = null, lobby = null, menuEl = null, fimEl = null, raf = 0;
      var av = api.avatarColors || { skin: '#ffcc99', shirt: '#2563eb', pants: '#1e3a8a', hair: '#3f2a14' };
      var cv = document.createElement('canvas'); cv.className = 'qzc'; cv.style.touchAction = 'none'; wrap.insertBefore(cv, wrap.firstChild);
      var ctx = cv.getContext('2d'), W = 0, H = 0, F = 1, HY = 0;
      var msg = K.msg(wrap), hud = K.hud(wrap), placar = K.placar(wrap);
      var ban = document.createElement('div');
      ban.style.cssText = 'position:absolute;left:50%;top:88px;transform:translateX(-50%);max-width:92%;background:rgba(15,23,42,.82);color:#fff;border-radius:12px;padding:6px 12px;font:800 clamp(13px,3.4vw,18px)/1.25 system-ui,sans-serif;text-align:center;pointer-events:none;z-index:3;display:none';
      wrap.appendChild(ban);
      K.btnFechar(wrap, fechar);
      var ANO = K.ano(api), TIER = api.tier ? api.tier() : 2, FACIL = api.easy ? api.easy() : false;
      var SEL = (api.ANO >= 10) ? api.ANO : ANO, MN = QZ.nomeMateria(SEL), MATH = SEL <= 9;

      function resize() { W = wrap.clientWidth || innerWidth; H = wrap.clientHeight || innerHeight; cv.width = W; cv.height = H; F = Math.min(W * 1.1, H * 1.3) * .62; HY = H * .36; }
      resize(); window.addEventListener('resize', resize);
      function onEsc(e) { if (e.key === 'Escape') fechar(); }
      var KEYS = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ' ': 'u', ArrowDown: 'd', s: 'd', S: 'd' };
      function onKey(e) { var a = KEYS[e.key]; if (a && G && !G.fim) { e.preventDefault(); acao(a); } }
      window.addEventListener('keydown', onEsc); window.addEventListener('keydown', onKey);
      var tx = 0, ty = 0, tt = 0;
      cv.addEventListener('pointerdown', function (e) { tx = e.clientX; ty = e.clientY; tt = performance.now(); });
      cv.addEventListener('pointerup', function (e) {
        var dx = e.clientX - tx, dy = e.clientY - ty;
        if (Math.abs(dx) < 18 && Math.abs(dy) < 18) { acao('u'); return; }   /* toque curto = pular */
        if (Math.abs(dx) > Math.abs(dy)) acao(dx < 0 ? 'l' : 'r'); else acao(dy < 0 ? 'u' : 'd');
      });
      function acao(a) {
        if (!G || G.fim) return;
        if (a === 'l') G.lane = Math.max(-1, G.lane - 1); else if (a === 'r') G.lane = Math.min(1, G.lane + 1);
        else if (a === 'u' && G.y <= .01) { G.vy = 9.2; G.slide = 0; K.beep(520, .06, 'triangle', .03); }
        else if (a === 'd') { G.slide = .7; if (G.y > .01) G.vy = Math.min(G.vy, -12); }
      }

      function semDia() { var d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
      function menu() {
        menuEl = document.createElement('div'); menuEl.className = 'qzl';
        var h = '<div class="box"><h2>🏃 Corrida do Saber <small style="background:#f59e0b;color:#fff;border-radius:6px;padding:1px 6px;font-size:12px">🧪 BETA</small></h2><p>Corra em 3 pistas! Pule, deslize e desvie. Nos <b>portões</b>, passe pela pista da <b>resposta certa</b> (' + MN + '). Errou: −1 vida. ' + TOTAL + ' portões até a linha de chegada!</p>';
        if (MATH) { h += '<div class="row">'; [6, 7, 8, 9].forEach(function (a) { h += '<button data-a="' + a + '" class="' + (a === ANO ? 'y' : 'k') + '">' + a + 'º ano</button>'; }); h += '</div>'; }
        h += '<div class="row"><button class="g" data-m="j">▶ Jogar</button><button data-m="l">👥 Largada com a turma</button></div><p style="font-size:12px;opacity:.75">◀ ▶ ou A/D: pista · ▲/W/Espaço: pular · ▼/S: deslizar · celular: deslize o dedo (toque = pular).</p></div>';
        menuEl.innerHTML = h; wrap.appendChild(menuEl);
        menuEl.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        menuEl.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return;
          if (b.dataset.a) { ANO = +b.dataset.a; [].forEach.call(menuEl.querySelectorAll('[data-a]'), function (x) { x.className = +x.dataset.a === ANO ? 'y' : 'k'; }); return; }
          tira();
          if (b.dataset.m === 'j') jogar(null);
          else lobby = K.lobby(wrap, { jogo: 'cq' + (MATH ? ANO : SEL), titulo: 'Corrida do Saber · ' + MN + (MATH ? ' · ' + ANO + 'º ano' : ''), minimo: 2, onSolo: function () { lobby = null; jogar(null); }, onSair: function () { lobby = null; menu(); }, onLargada: function (info) { lobby = null; jogar(info); } });
        });
      }
      function tira() { if (menuEl && menuEl.parentNode) menuEl.parentNode.removeChild(menuEl); menuEl = null; }

      /* mundo determinístico: portões com perguntas + obstáculos + moedas */
      function mundo(seed) {
        var R = QZ.rng(seed >>> 0), obs = [], gates = [], moedas = [];
        for (var i = 0; i < TOTAL; i++) {
          var gz = F0 + (i + 1) * GAP, RQ = QZ.rng(((seed ^ QZ.hash('cq' + i)) >>> 0)), nv = Math.max(1, Math.min(5, 1 + Math.floor(i / 2) + (TIER - 2)));
          var q = QZ.porMateria(SEL, nv, RQ), al = QZ.alts(q, 3, RQ);
          gates.push({ z: gz, q: q, al: al, ok: al.indexOf(q.a), feito: false });
          var z0 = gz - GAP + 28;   /* obstáculos entre este portão e o anterior; nada nos 45 m antes do portão */
          for (var z = z0; z < gz - 45; z += 13 + R() * 11) {
            var t = R(), ln = Math.floor(R() * 3) - 1, tipo = t < .34 ? 'bar' : t < .62 ? 'arc' : 'blk';
            obs.push({ z: z, lane: ln, tipo: tipo, hit: false });
            if (tipo === 'blk' && R() < .5) obs.push({ z: z, lane: ln === 1 ? -1 : ln + 1, tipo: 'blk', hit: false });   /* duas pistas bloqueadas: sobra uma */
            else { var cl = Math.floor(R() * 3) - 1; for (var k = 0; k < 4; k++) moedas.push({ z: z + 3 + k * 2.2, lane: cl, y: tipo === 'bar' && cl === ln ? 1.9 : 1, pego: false }); }
          }
        }
        return { obs: obs, gates: gates, moedas: moedas, fim: F0 + (TOTAL + 1) * GAP + 30 };
      }
      function jogar(info) {
        var seed = info ? info.seed : semDia() + ANO + Math.floor(Math.random() * 1000);
        var M = mundo(seed);
        G = { M: M, z: 0, x: 0, lane: 0, y: 0, vy: 0, slide: 0, vel: 14, vidas: 3, moedas: 0, acertos: 0, combo: 0, g: 0, inv: 0, tropeco: 0, fim: false, t0: performance.now(), ph: 0, tag: info ? info.tag : 'solo', largada: info ? info.inicio : 0, shake: 0 };
        if (info) S = info.sala; else { S = K.sala({ jogo: 'cq' + ANO }); if (!S.ativo) S = null; }
        if (S) S.set({ p: 0, v: 0, s: G.tag });
        msg('🏃 Corra! Passe pela resposta certa!', 1800);
        if (info && G.largada && Date.now() < G.largada) G.z = 0;
        last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
      }
      function envia() { if (!S || !G) return; S.set({ p: Math.round(G.z) * 4 + G.lane + 1 }); }
      function perde(motivo) {
        G.vidas--; G.combo = 0; G.inv = 1.8; G.shake = .4; G.vel = Math.max(11, G.vel * .75); K.beep(150, .35, 'sawtooth'); msg(motivo, 1500);
        if (G.vidas <= 0) fimJogo(false);
      }
      function passaPortao(g) {
        g.feito = true; G.g++;
        var ln = G.lane + 1, ok = ln === g.ok;
        try { api.log(g.q, ok, 1); } catch (e) {}
        if (ok) { G.acertos++; G.combo++; G.vel = Math.min(24, G.vel + .8); try { api.gain(6 + Math.min(G.combo, 10), 1); } catch (e) {} msg('✅ Certo! ' + (G.combo > 1 ? '🔥 ' + G.combo + ' seguidas!' : ''), 1100); K.beep(990, .15, 'triangle'); }
        else { perde('❌ Era “' + g.q.a + '”' + (g.q.e ? ' — ' + String(g.q.e).slice(0, 70) : '')); }
        envia();
      }
      function passo(dt) {
        var M = G.M;
        G.ph += dt * G.vel * .6;
        if (G.largada && Date.now() < G.largada) return;   /* largada sincronizada */
        G.z += G.vel * dt; G.vel += dt * .05;
        G.x += (G.lane * LW - G.x) * Math.min(1, dt * 14);
        if (G.y > 0 || G.vy > 0) { G.vy -= 26 * dt; G.y += G.vy * dt; if (G.y <= 0) { G.y = 0; G.vy = 0; } }
        if (G.slide > 0) G.slide -= dt;
        if (G.inv > 0) G.inv -= dt; if (G.shake > 0) G.shake -= dt;
        var lane = Math.round(G.x / LW), perto = Math.abs(G.x - lane * LW) < .9;
        M.obs.forEach(function (o) {
          if (o.hit || o.z < G.z - .6 || o.z > G.z + .5 || !perto || o.lane !== lane) return;
          var bate = o.tipo === 'blk' || (o.tipo === 'bar' && G.y < .85) || (o.tipo === 'arc' && G.slide <= 0);
          if (bate && G.inv <= 0) { o.hit = true; G.vel = Math.max(10, G.vel * .6); G.combo = 0; G.inv = 1.2; G.shake = .3; K.beep(180, .2, 'square', .05); msg('💥 Tropeçou!', 700); }
        });
        M.moedas.forEach(function (c) { if (!c.pego && Math.abs(c.z - G.z) < .9 && c.lane === lane && perto && Math.abs(c.y - 1 - G.y) < 1.1) { c.pego = true; G.moedas++; K.beep(1300, .05, 'triangle', .03); } });
        M.gates.forEach(function (g) { if (!g.feito && G.z >= g.z) passaPortao(g); });
        if (!G.fim && G.z >= M.fim) fimJogo(true);
        envia();
      }
      function fimJogo(venceu) {
        if (G.fim) return; G.fim = true;
        var t = (performance.now() - G.t0) / 1000;
        if (venceu) { try { api.gain(40 + G.vidas * 10, 3); } catch (e) {} }
        if (G.moedas) try { api.gain(G.moedas, 0); } catch (e) {}
        if (S) { S.set({ s: 'fim', v: venceu ? Math.round(t) : 9999 }); S.agoraJa(); }
        fimEl = document.createElement('div'); fimEl.className = 'qzl';
        fimEl.innerHTML = '<div class="box"><h2>' + (venceu ? '🏆 Linha de chegada!' : '💀 Fim de jogo') + '</h2><p>' + (venceu ? 'Tempo: ' + Math.floor(t / 60) + ':' + ('0' + Math.floor(t % 60)).slice(-2) : 'Você passou por ' + G.g + ' de ' + TOTAL + ' portões.') + '</p><p>✅ ' + G.acertos + '/' + TOTAL + ' respostas certas · 🪙 ' + G.moedas + ' · ❤️ ' + Math.max(0, G.vidas) + '</p><div class="rk"></div><div class="row"><button class="g" data-a="r">Jogar de novo</button><button class="k" data-a="m">Menu</button><button class="r" data-a="s">Sair</button></div><p style="font-size:12px;opacity:.75">🧪 Servidor BETA: conte ao professor o que achou!</p></div>';
        wrap.appendChild(fimEl);
        var tk = S ? K.rankFim(S, fimEl.querySelector('.rk')) : 0;
        fimEl.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        fimEl.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return; clearInterval(tk);
          fimEl.parentNode.removeChild(fimEl); fimEl = null; if (S) S.parar(); S = null; G = null; ban.style.display = 'none';
          if (b.dataset.a === 's') fechar(); else if (b.dataset.a === 'm') menu(); else jogar(null);
        });
      }

      /* ---------- desenho (pseudo-3D) ---------- */
      function P3(x, y, z, cx, cz) { var dz = z - cz; if (dz < .3) return null; var s = F / dz; return { x: W / 2 + (x - cx) * s, y: HY + (3.1 - y) * s, s: s }; }
      function quad(a, b, c, d, cor) { ctx.fillStyle = cor; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath(); ctx.fill(); }
      function caixa(x0, x1, y0, y1, z, cx, cz, cor, borda) { var a = P3(x0, y1, z, cx, cz), b = P3(x1, y0, z, cx, cz); if (!a || !b) return null; ctx.fillStyle = cor; ctx.fillRect(a.x, a.y, b.x - a.x, b.y - a.y); if (borda) { ctx.strokeStyle = borda; ctx.lineWidth = Math.max(1, a.s * .06); ctx.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y); } return { a: a, b: b }; }
      function texto(t, x, y, w, px, cor) { ctx.font = '900 ' + px + 'px system-ui,sans-serif'; var m = ctx.measureText(t).width; if (m > w) { px = Math.max(8, px * w / m); ctx.font = '900 ' + px + 'px system-ui,sans-serif'; } ctx.fillStyle = cor || '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y); }
      function draw() {
        var M = G.M, cz = G.z - 5.5, cx = G.x * .55, sh = G.shake > 0 ? (Math.random() - .5) * 8 : 0;
        ctx.save(); ctx.translate(sh, 0);
        var g = ctx.createLinearGradient(0, 0, 0, HY + 20); g.addColorStop(0, '#60a5fa'); g.addColorStop(1, '#fde68a'); ctx.fillStyle = g; ctx.fillRect(-10, 0, W + 20, HY + 20);
        ctx.fillStyle = '#4ade80'; ctx.fillRect(-10, HY, W + 20, H - HY);
        /* pista em faixas */
        var z0 = Math.floor(cz / 6) * 6, i, half = LW * 1.5 + .2;
        for (i = 16; i >= 0; i--) {
          var za = z0 + i * 6, zb = za + 6, a1 = P3(-half, 0, za, cx, cz), a2 = P3(half, 0, za, cx, cz), b1 = P3(-half, 0, zb, cx, cz), b2 = P3(half, 0, zb, cx, cz);
          if (!a1 || !b1) continue;
          quad(a1, a2, b2, b1, (Math.floor(za / 6) & 1) ? '#a8774a' : '#b9855a');
          var l1 = P3(-LW / 2, 0, za, cx, cz), l2 = P3(-LW / 2 + .06, 0, za, cx, cz), l3 = P3(-LW / 2 + .06, 0, zb, cx, cz), l4 = P3(-LW / 2, 0, zb, cx, cz), r1 = P3(LW / 2, 0, za, cx, cz), r2 = P3(LW / 2 + .06, 0, za, cx, cz), r3 = P3(LW / 2 + .06, 0, zb, cx, cz), r4 = P3(LW / 2, 0, zb, cx, cz);
          if (l1 && l3) { quad(l1, l2, l3, l4, 'rgba(255,255,255,.35)'); quad(r1, r2, r3, r4, 'rgba(255,255,255,.35)'); }
          if (!((Math.floor(za / 6)) % 2)) { var p1 = P3(-half - 1.3, 0, za, cx, cz), p2 = P3(-half - 1.3, 3, za, cx, cz); if (p1) { ctx.fillStyle = '#166534'; ctx.fillRect(p1.x - p1.s * .3, p2.y, p1.s * .6, p1.y - p2.y); } var q1 = P3(half + 1.3, 0, za, cx, cz), q2 = P3(half + 1.3, 3, za, cx, cz); if (q1) { ctx.fillStyle = '#166534'; ctx.fillRect(q1.x - q1.s * .3, q2.y, q1.s * .6, q1.y - q2.y); } }
        }
        /* objetos de trás para frente */
        var lista = [], zmax = cz + 95;
        M.obs.forEach(function (o) { if (o.z > cz + .5 && o.z < zmax) lista.push({ z: o.z, t: 0, o: o }); });
        M.moedas.forEach(function (c) { if (!c.pego && c.z > cz + .5 && c.z < zmax) lista.push({ z: c.z, t: 1, o: c }); });
        M.gates.forEach(function (gt) { if (gt.z > cz + .5 && gt.z < zmax + 20) lista.push({ z: gt.z, t: 2, o: gt }); });
        if (M.fim > cz + .5 && M.fim < zmax + 20) lista.push({ z: M.fim, t: 3 });
        var fant = [];
        if (S) S.outros().forEach(function (x) { var z = Math.floor(x.p / 4), ln = (x.p % 4) - 1; if (z > cz + 2 && z < zmax) lista.push({ z: z, t: 4, o: { ln: ln, n: x.n, id: x.id } }); });
        lista.push({ z: G.z, t: 5 });
        lista.sort(function (a, b) { return b.z - a.z; });
        lista.forEach(function (it) {
          var o = it.o, X;
          if (it.t === 0) {
            X = o.lane * LW; var b = Math.abs(o.hit ? 0 : 1);
            if (o.tipo === 'blk') caixa(X - LW * .45, X + LW * .45, 0, 2.2, it.z, cx, cz, o.hit ? '#fca5a5' : '#7c3aed', '#4c1d95');
            else if (o.tipo === 'bar') caixa(X - LW * .48, X + LW * .48, 0, .8, it.z, cx, cz, '#ef4444', '#7f1d1d');
            else { caixa(X - LW * .48, X + LW * .48, 1.3, 2.3, it.z, cx, cz, '#f97316', '#7c2d12'); caixa(X - LW * .48, X - LW * .4, 0, 1.3, it.z, cx, cz, '#78350f'); caixa(X + LW * .4, X + LW * .48, 0, 1.3, it.z, cx, cz, '#78350f'); }
          } else if (it.t === 1) {
            var p = P3(o.lane * LW, o.y, it.z, cx, cz); if (p) { ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.s * .28 * Math.abs(Math.cos(G.ph + it.z)), p.s * .28, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#a16207'; ctx.lineWidth = Math.max(1, p.s * .04); ctx.stroke(); }
          } else if (it.t === 2) {
            var n = 0, j; for (j = 0; j < 3; j++) { var r = caixa(-half + j * (LW) + .04 + (j ? .0 : 0) - 0, -half + (j + 1) * LW + .2 - .04, .1, 2.7, it.z, cx, cz, COR[j], '#fff'); if (r) { var w = r.b.x - r.a.x, px = Math.max(9, r.a.s * .42); texto(o.al[j], (r.a.x + r.b.x) / 2, (r.a.y + r.b.y) / 2, w * .92, px); } }
            var pa = P3(-half - .2, 4.2, it.z, cx, cz), pb = P3(half + .2, 2.7, it.z, cx, cz); if (pa && pb) { ctx.fillStyle = '#0f172a'; ctx.fillRect(pa.x, pa.y, pb.x - pa.x, pb.y - pa.y); texto('PORTÃO ' + (M.gates.indexOf(o) + 1) + '/' + TOTAL, (pa.x + pb.x) / 2, (pa.y + pb.y) / 2, pb.x - pa.x, Math.max(10, pa.s * .5), '#fde047'); }
          } else if (it.t === 3) {
            var fa = P3(-half, 0, it.z, cx, cz), fb = P3(half, 0.0, it.z, cx, cz), fc = P3(half, 3.2, it.z, cx, cz); if (fa && fc) { for (var u = 0; u < 12; u++) { ctx.fillStyle = (u & 1) ? '#fff' : '#111'; ctx.fillRect(fa.x + (fb.x - fa.x) * u / 12, fc.y, (fb.x - fa.x) / 12 + 1, (fc.y - fc.y) + Math.max(6, fa.s * .5)); } texto('🏁 CHEGADA', (fa.x + fb.x) / 2, fc.y - fa.s * .3, fb.x - fa.x, Math.max(12, fa.s * .6), '#fde047'); }
          } else if (it.t === 4) {
            var gp = P3(o.ln * LW, 0, it.z, cx, cz); if (gp) { var h = 1; for (var q = 0; q < o.id.length; q++) h = (h * 31 + o.id.charCodeAt(q)) % 360; K.avatar2d(ctx, gp.x, gp.y, gp.s * 1.1, { shirt: 'hsl(' + h + ',70%,50%)', pants: '#334155', skin: '#ffcc99', hair: '#222' }, G.ph * 2, .55); ctx.fillStyle = '#fff'; ctx.font = '700 ' + Math.max(9, gp.s * .3) + 'px system-ui'; ctx.textAlign = 'center'; ctx.fillText(o.n, gp.x, gp.y - gp.s * 1.9); }
          } else if (it.t === 5) {
            var pp = P3(G.x, G.y, G.z, cx, cz); if (pp) {
              ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(pp.x, P3(G.x, 0, G.z, cx, cz).y, pp.s * .4, pp.s * .12, 0, 0, 7); ctx.fill();
              if (G.inv > 0 && Math.floor(G.inv * 12) % 2) return;
              ctx.save(); ctx.translate(pp.x, pp.y); if (G.slide > 0) ctx.scale(1, .55); K.avatar2d(ctx, 0, 0, pp.s * 1.15, av, G.y > .01 ? 1.3 : G.ph * 3); ctx.restore();
            }
          }
        });
        ctx.restore();
      }
      var last = 0, acc = 0;
      function loop(t) {
        if (fechado || !G) return;
        var dt = Math.min(.05, (t - last) / 1000); last = t;
        if (!G.fim) passo(dt); else G.ph += dt * 3;
        draw();
        var prox = G.M.gates.filter(function (x) { return !x.feito; })[0];
        if (prox && !G.fim && prox.z - G.z < 230) { ban.style.display = 'block'; ban.innerHTML = '🚪 ' + (G.g + 1) + '/' + TOTAL + ' · ' + String(prox.q.q).replace(/[<>]/g, ''); } else ban.style.display = 'none';
        hud(['❤️'.repeat(Math.max(0, G.vidas)) + '🖤'.repeat(Math.max(0, 3 - G.vidas)), '🚪 ' + G.g + '/' + TOTAL, '🔥 ' + G.combo, '🪙 ' + G.moedas, '📏 ' + Math.round(G.z) + ' m']);
        if (S) { var lin = [{ n: '⭐ ' + S.nick, v: Math.min(100, Math.round(G.z / G.M.fim * 100)) + '%', me: true }]; S.outros().forEach(function (x) { lin.push({ n: x.n, v: x.s === 'fim' ? '🏁' : Math.min(100, Math.round(Math.floor(x.p / 4) / G.M.fim * 100)) + '%' }); }); placar.mostrar(lin); } else placar.mostrar(null);
        raf = requestAnimationFrame(loop);
      }
      function fechar() {
        if (fechado) return; fechado = true; cancelAnimationFrame(raf);
        if (lobby) try { lobby.fechar(); } catch (e) {}
        if (S) try { S.parar(); } catch (e) {}
        window.removeEventListener('keydown', onEsc); window.removeEventListener('keydown', onKey); window.removeEventListener('resize', resize);
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        if (api.onClose) api.onClose();
      }
      menu();
    }
  };
})();
