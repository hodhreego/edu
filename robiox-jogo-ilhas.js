/* RobIox — Ilhas Flutuantes 🏝️ : a cada ilha aparece uma pergunta e um leque de ilhas com as respostas.
   Pule na ilha da resposta certa: ela segura você, cresce e vira checkpoint; as erradas afundam (−1 vida) e você volta à ilha anterior.
   12 ilhas, 3 vidas, cair do céu não custa vida. Obstáculo leve (ilhas que sobem e descem) só em METADE das perguntas.
   Usa o motor 3D do kit (pulo turbo 3º/6º/7º, hiper pulo, câmera livre). Fantasmas dos colegas da turma; largada simultânea opcional.
   Requer robiox-quiz-banco.js e robiox-quiz-kit.js. */
(function () {
  window.RBX_JOGOS = window.RBX_JOGOS || {};
  var CORES = ['#e11d48', '#2563eb', '#ca8a04', '#16a34a'];

  /* faixa com a pergunta e as alternativas numeradas (as mesmas cores das placas no cenário) */
  function banner(wrap) {
    var el = document.createElement('div');
    el.style.cssText = 'position:absolute;left:50%;top:56px;transform:translateX(-50%);width:min(calc(760px * var(--qzs,1)),calc(100% - 16px));z-index:18;background:linear-gradient(160deg,rgba(17,24,58,.93),rgba(33,20,70,.93));border:2px solid rgba(255,255,255,.2);border-radius:14px;padding:7px 10px 8px;display:none;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.4)';
    el.innerHTML = '<div class="bt" style="font:800 calc(11px * var(--qzs,1)) system-ui;letter-spacing:.06em;text-transform:uppercase;opacity:.8"></div><div class="bq" style="font:800 calc(clamp(15px,3.8vw,21px) * var(--qzs,1))/1.25 system-ui;margin:3px 0 6px;text-shadow:0 2px 0 rgba(0,0,0,.35)"></div><div class="ba" style="display:flex;flex-wrap:wrap;gap:6px"></div>';
    el.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    wrap.appendChild(el);
    var $ = function (s) { return el.querySelector(s); }, chips = [];
    return {
      mostrar: function (tit, q, alts, onChip) {
        $('.bt').textContent = tit; $('.bq').textContent = q; var a = $('.ba'); a.innerHTML = ''; chips = [];
        alts.forEach(function (t, i) {
          var b = document.createElement('button'); b.type = 'button';
          b.style.cssText = 'flex:1 1 40%;min-height:34px;border:0;border-radius:10px;padding:4px 8px;color:#fff;font:800 calc(clamp(13px,3.2vw,16px) * var(--qzs,1))/1.15 system-ui;text-align:left;background:' + CORES[i % 4] + ';cursor:' + (onChip ? 'pointer' : 'default') + ';box-shadow:0 3px 0 rgba(0,0,0,.3)';
          b.textContent = (i + 1) + ') ' + t;
          if (onChip) b.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); onChip(i); });
          a.appendChild(b); chips.push(b);
        });
        el.style.display = 'block';
      },
      marcar: function (i, ok) { var b = chips[i]; if (!b) return; if (ok) { b.style.background = '#16a34a'; b.style.outline = '3px solid #bbf7d0'; b.textContent = '✅ ' + b.textContent; } else { b.style.background = '#7f1d1d'; b.style.opacity = '.6'; b.style.textDecoration = 'line-through'; } },
      esconder: function () { el.style.display = 'none'; },
      el: el
    };
  }
  /* placa com texto (quebra em até 2 linhas e diminui a fonte se precisar) */
  function placa(T, txt, cor) {
    var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 512; c.height = 168;
    var fs = 50, lines = [];
    function quebra() {
      var ws = String(txt).split(/\s+/), L = [], cur = '';
      ws.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > 470 && cur) { L.push(cur); cur = w; } else cur = t; });
      if (cur) L.push(cur); return L;
    }
    do { g.font = '800 ' + fs + 'px system-ui,Arial'; lines = quebra(); fs -= 4; } while ((lines.length > 2 || lines.some(function (l) { return g.measureText(l).width > 480; })) && fs > 20);
    g.fillStyle = cor; g.globalAlpha = .92; g.beginPath(); if (g.roundRect) g.roundRect(4, 4, 504, 160, 26); else g.rect(4, 4, 504, 160); g.fill(); g.globalAlpha = 1;
    g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.85)'; g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 6;
    var lh = fs + 8, y0 = 84 - (lines.length - 1) * lh / 2; lines.slice(0, 2).forEach(function (l, i) { g.fillText(l, 256, y0 + i * lh); });
    var sp = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthTest: false })); sp.renderOrder = 5; sp.scale.set(4.4, 1.45, 1); return sp;
  }

  /* texto escrito NO CHÃO da ilha (plano com canvas): cor de fundo, número opcional, fonte que se ajusta ao espaço */
  function pisoTexto(T, txt, W, H, cor, num, quebra) {
    var c = document.createElement('canvas'), g = c.getContext('2d'), P = 160; c.width = Math.round(W * P); c.height = Math.round(H * P);
    g.fillStyle = cor; g.globalAlpha = .93; g.beginPath(); if (g.roundRect) g.roundRect(6, 6, c.width - 12, c.height - 12, 40); else g.rect(6, 6, c.width - 12, c.height - 12); g.fill(); g.globalAlpha = 1;
    g.lineWidth = 8; g.strokeStyle = 'rgba(255,255,255,.9)'; g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.65)'; g.shadowBlur = 8;
    var fs = quebra ? 130 : 300, lines, mw = c.width - 60;
    function wr() { g.font = '900 ' + fs + 'px system-ui,Arial'; var ws = String(txt).split(/\s+/), L = [], cur = ''; ws.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > mw && cur) { L.push(cur); cur = w; } else cur = t; }); if (cur) L.push(cur); return L; }
    lines = wr();
    while ((lines.length * fs * 1.15 > c.height - 50 || lines.some(function (l) { return g.measureText(l).width > mw; })) && fs > 26) { fs -= 4; lines = wr(); }
    var y0 = c.height / 2 - (lines.length - 1) * fs * .575; lines.forEach(function (l, i) { g.fillText(l, c.width / 2, y0 + i * fs * 1.15); });
    if (num) { g.font = '900 ' + Math.round(c.height * .17) + 'px system-ui'; g.textAlign = 'left'; g.fillText(num, 30, c.height * .14); }
    var m = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 3; return m;
  }

  window.RBX_JOGOS.ilhas = {
    nome: 'Ilhas Flutuantes 🏝️', icone: '🏝️', destaque: true, servidor: true,
    desc: 'Pule na ilha da resposta certa: ela segura você, as erradas afundam!',
    start: function (api) {
      var K = window.RBX_QZKIT, QZ = window.RBX_QZ, T = window.THREE;
      if (!K || !QZ || !T) { try { api.say('Ilhas Flutuantes: carregando…', 1800); } catch (e) {} if (api.onClose) api.onClose(); return; }
      var wrap = K.wrap(), fechado = false;
      var av = api.avatarColors || { skin: '#ffcc99', shirt: '#2563eb', pants: '#1e3a8a', hair: '#3f2a14' };
      var O = K.obby(wrap, { cores: av, ceu: 0x93c5fd });
      if (!O) { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); if (api.onClose) api.onClose(); return; }
      var msg = K.msg(wrap), hud = K.hud(wrap), placar = K.placar(wrap), ban = banner(wrap);
      placar.el.style.top = 'auto'; placar.el.style.bottom = '200px';
      K.btnFechar(wrap, fechar);
      var ANO = K.ano(api), TIER = api.tier ? api.tier() : 2, FACIL = api.easy ? api.easy() : false;
      var SEL = (api && api.ANO >= 10) ? api.ANO : ANO, MN = QZ.nomeMateria(SEL), MATH = SEL <= 9;
      var PH = 12, BONUS = [100, 200], G = null, S = null, lobby = null, menuEl = null, fimEl = null, pausaEl = null;
      var PG = K.prog(api, "ilhas-" + (MATH ? "m" : SEL));   /* 💾 progresso salvo */
      var ROCK = new T.ConeGeometry(1, 1, 7), ROCKM = new T.MeshLambertMaterial({ color: 0x8b5a2b }), TRK = new T.MeshLambertMaterial({ color: 0x92400e }), FOL = new T.MeshLambertMaterial({ color: 0x15803d });
      var CORI = [0xe11d48, 0x2563eb, 0xca8a04, 0x16a34a];
      function sk() { return 'il' + (MATH ? ANO : SEL); }

      function onKey(e) {
        if (e.key !== 'Escape') return; e.preventDefault();
        if (G && !G.fim && !lobby && !menuEl) { if (pausaEl) despausar(); else pausar(); } else fechar();
      }
      window.addEventListener('keydown', onKey);
      function pausar() {
        if (pausaEl) return; O.pausar(true); if (G) G.pausa = true;
        pausaEl = document.createElement('div'); pausaEl.className = 'qzl';
        pausaEl.innerHTML = '<div class="box"><h2>⏸ Pausado</h2><p>Esc continua.</p><div class="row"><button class="g" data-a="c">▶ Continuar</button><button class="r" data-a="s">Sair</button></div></div>';
        wrap.appendChild(pausaEl);
        pausaEl.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        pausaEl.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 's') fechar(); else despausar(); });
      }
      function despausar() { if (pausaEl && pausaEl.parentNode) pausaEl.parentNode.removeChild(pausaEl); pausaEl = null; if (G) G.pausa = false; O.pausar(false); }
      var pbt = document.createElement('div'); pbt.className = 'qzx'; pbt.style.right = '62px'; pbt.textContent = '⏸'; pbt.title = 'Pausar (Esc)';
      pbt.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); if (G && !G.fim) { if (pausaEl) despausar(); else pausar(); } });
      wrap.appendChild(pbt);

      function menu() {
        ban.esconder();
        menuEl = document.createElement('div'); menuEl.className = 'qzl';
        var h = '<div class="box"><h2>🏝️ Ilhas Flutuantes · ' + MN + '</h2><p>' + (MATH ? 'Resolva a conta' : 'Leia a pergunta') + ' e <b>pule na ilha com a resposta certa</b>. A certa segura você e vira checkpoint; a errada afunda (−1 vida). Cada 12 ilhas abrem uma fase nova, com 1 vida extra e uma nota de bônus! Vá o mais longe que puder.</p><p>' + (MATH ? 'Ano das contas:' : '') + '</p><div class="row">';
        if (MATH) [6, 7, 8, 9].forEach(function (a) { h += '<button data-a="' + a + '" class="' + (a === ANO ? 'y' : 'k') + '">' + a + 'º ano</button>'; });
        h += '</div>' + K.progBtn(PG, function (d) { return "fase " + (Math.floor(d.i / PH) + 1) + " · ilha " + d.i + " · ❤️ " + d.vidas; }) + '<div class="row"><button class="g" data-m="j">▶ Jogar</button><button data-m="l">👥 Largada com a turma</button></div><p style="font-size:12px;opacity:.75">Setas/WASD + Espaço (3º pulo seguido = turbo) · celular: joystick + PULAR · arraste para girar a câmera · Esc pausa.</p></div>';
        menuEl.innerHTML = h; wrap.appendChild(menuEl);
        menuEl.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        menuEl.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return;
          if (b.dataset.a) { ANO = +b.dataset.a; if (MATH) SEL = ANO; [].forEach.call(menuEl.querySelectorAll('[data-a]'), function (x) { x.className = +x.dataset.a === ANO ? 'y' : 'k'; }); return; }
          tira();
          if (b.dataset.m === 'c') { var sv0 = PG.get(); if (sv0) { if (sv0.ano) { ANO = sv0.ano; if (MATH) SEL = ANO; } jogar(null, sv0); } else jogar(null); }
          else if (b.dataset.m === 'j') { PG.del(); jogar(null); }
          else lobby = K.lobby(wrap, { jogo: sk(), titulo: 'Ilhas Flutuantes · ' + MN + (MATH ? ' · ' + ANO + 'º ano' : ''), minimo: 2, onSolo: function () { lobby = null; jogar(null); }, onSair: function () { lobby = null; menu(); }, onLargada: function (info) { lobby = null; jogar(info); } });
        });
        O.pausar(true);
      }
      function tira() { if (menuEl && menuEl.parentNode) menuEl.parentNode.removeChild(menuEl); menuEl = null; }
      function semDia() { var d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }

      /* trajeto inteiro determinístico pela semente (todos da turma veem as mesmas ilhas e perguntas) */
      function gerar(seed) {
        var R0 = QZ.rng(seed), hx = 0, hy = 0, hz = 0, vistos = {}, n = FACIL ? 3 : 4, M = { steps: [], fim: { x: 0, y: 0, z: 0 } };
        M.ext = function (ate) {
          for (var i = M.steps.length; i < ate; i++) {
            var R = QZ.rng((seed * 7 + (i + 1) * 7919) >>> 0), nv = Math.max(1, Math.min(5, 1 + Math.floor(i / 3) + (TIER - 2))), q = null;
            for (var t = 0; t < 8; t++) { q = QZ.porMateria(MATH ? ANO : SEL, nv, R); if (!vistos[q.q]) break; }
            vistos[q.q] = 1; if (Object.keys(vistos).length > 400) vistos = {};
            var al = QZ.alts(q, n, R), ci = al.indexOf(q.a), isl = [], rad = 8.2, da = n === 4 ? .62 : .78;
            if (ci < 0) ci = 0;
            for (var j = 0; j < n; j++) { var ang = (j - (n - 1) / 2) * da; isl.push({ x: hx + Math.sin(ang) * rad, y: hy + (R0() - .5) * .8, z: hz - Math.cos(ang) * rad, txt: al[j], ok: j === ci }); }
            M.steps.push({ q: q, alts: al, ci: ci, nv: nv, hub: { x: hx, y: hy, z: hz }, isl: isl, obst: i % 2 === 1 || (i >= PH * 2 && i % 3 !== 0), fase: R0() * 6 });
            hx = isl[ci].x; hy = isl[ci].y; hz = isl[ci].z;
          }
          M.fim = { x: hx, y: hy, z: hz };
        };
        M.ext(PH * 2); return M;
      }
      /* ---------- fases infinitas: a cada 12 ilhas, +1 vida e nota de bônus (R$ 100; a cada 3ª fase, R$ 200); no meio da fase, +1 vida ---------- */
      function hoje() { var d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
      function bonusHoje() { try { var o = JSON.parse(localStorage.getItem('rbx_ilhas_bonus') || '{}'); return o.d === hoje() ? o.v : 0; } catch (e) { return 0; } }
      function guardaBonus(v) { try { localStorage.setItem('rbx_ilhas_bonus', JSON.stringify({ d: hoje(), v: v })); } catch (e) {} }
      function cedula(valor, p) {   /* nota 3D que sobe da ilha */
        var im = new Image(); im.src = 'img/din/n' + valor + '.jpg';
        var tx = new T.Texture(im); im.onload = function () { tx.needsUpdate = true; };
        var m = new T.Mesh(new T.PlaneGeometry(2.6, 1.2), new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide })); m.position.set(p.x, p.y + 2, p.z); extra(m);
        var t0 = performance.now(); (function anim() { if (!G || fechado || !m.parent) return; var t = (performance.now() - t0) / 1000; m.position.y = p.y + 2 + t * 1.2; m.rotation.y = t * 3; if (t < 3) requestAnimationFrame(anim); else O.scene.remove(m); })();
      }
      function vidaExtra() {
        if (G.vidas < 5) { G.vidas++; msg('❤️ +1 vida! (meio da fase)', 1800); K.beep(1100, .15, 'triangle', .05); setTimeout(function () { K.beep(1480, .15, 'triangle', .05); }, 120); envia(); }
      }
      function fasePronta() {
        var fase = G.i / PH, valor = fase % 3 === 0 ? BONUS[1] : BONUS[0], p = G.hub, pago = false;
        try { api.gain(40 + fase * 5, 1); } catch (e) {}
        if (G.vidas < 5) G.vidas++;
        if (api.pay && bonusHoje() + valor <= 600) { try { api.pay(valor * 100); pago = true; guardaBonus(bonusHoje() + valor); } catch (e) {} }
        cedula(valor, p); K.beep(1320, .2, 'triangle', .06);
        msg('🎉 FASE ' + (fase + 1) + '! +1 ❤️' + (pago ? ' · 💵 +R$ ' + valor + ' de bônus' : (api.pay ? ' · (limite de bônus de hoje atingido)' : '')), 3000);
        G.fasePend = false; envia();
      }
      function extra(m) { O.scene.add(m); G.extras.push(m); return m; }
      function enfeitar(p, arvore) {   /* rocha embaixo e (nas ilhas-checkpoint) uma árvore */
        var r = extra(new T.Mesh(ROCK, ROCKM)); r.rotation.x = Math.PI; p.rock = r;
        if (arvore) { var tg = new T.Group(), tr = new T.Mesh(new T.BoxGeometry(.35, 1.4, .35), TRK); tr.position.y = .7; tg.add(tr); var fo = new T.Mesh(new T.SphereGeometry(.9, 7, 5), FOL); fo.position.y = 1.8; tg.add(fo); extra(tg); p.tree = tg; }
        G.ilhas.push(p);
      }
      function guarda() { if (!G || G.fim || G.tag !== 'solo') return; PG.set({ seed: G.seed, ano: ANO, i: G.i, vidas: G.vidas, acertos: G.acertos, moedas: G.moedas }); }
      function jogar(info, ret) {
        O.limpar(); despausar();
        var seed = info ? info.seed : ret ? ret.seed : semDia() + (MATH ? ANO : SEL) * 101 + (FACIL ? 7 : 0);
        G = { seed: seed, M: gerar(seed), i: 0, vidas: 3, acertos: 0, moedas: 0, combo: 0, tent: 1, fim: false, pausa: false, ilhas: [], extras: [], resp: [], hub: null, t0: performance.now(), tag: info ? info.tag : 'solo' };
        var h0 = { x: 0, y: 0, z: 0 };
        if (ret && !info && ret.i > 0) {   /* 💾 retoma na ilha-checkpoint salva */
          G.i = ret.i; G.vidas = ret.vidas || 3; G.acertos = ret.acertos || 0; G.moedas = ret.moedas || 0; G.M.ext(G.i + PH + 2); h0 = G.M.steps[G.i].hub;
        }
        var p0 = O.plat({ x: h0.x, y: h0.y, z: h0.z, w: 7, d: 7, cor: 0x84cc16 }); enfeitar(p0, true); G.hub = p0; G.extras.push(O.bandeira(h0.x + 3, h0.y, h0.z + 3, 0x22c55e));
        if (info) S = info.sala; else { S = K.sala({ jogo: sk() }); if (!S.ativo) S = null; }
        if (S) S.set({ p: 0, v: 3, s: G.tag });
        O.onMoeda = function () { G.moedas++; };
        O.onCair = cair;
        O.spawn(h0.x, h0.y + .3, h0.z + 3.1); O.pausar(false);
        if (G.i > 0) msg('💾 Continuando da ilha ' + G.i + '!', 1600);
        setTimeout(function () { etapa(); }, 500);
      }
      function etapa() {
        if (!G || G.fim || fechado) return;
        G.M.ext(G.i + PH + 2); var st = G.M.steps[G.i]; G.tent = 1; G.resp = [];
        st.isl.forEach(function (d, j) {
          var p = O.plat({ x: d.x, y: d.y, z: d.z, w: 3.4, d: 3.4, cor: CORI[j % 4], tipo: st.obst ? 'sobe' : 'fixa', amp: 1.1, vel: .9 + st.nv * .06, fase: st.fase + j * 1.7 });
          p.resp = j; p.ok = d.ok; enfeitar(p, false);
          var lb = extra(pisoTexto(T, d.txt, 3.3, 3.3, CORES[j % 4], '', false)); p.lb = lb;
          G.resp.push(p);
        });
        var hb = G.hub; O.moeda(hb.x, hb.y + 1.3, hb.z - 1.6);
        if (G.qp) { O.scene.remove(G.qp); G.qp = null; }
        var qt = String(st.q.q).replace(/\s*[:?]?\s*$/, ''); qt = qt + (/[?]$/.test(String(st.q.q).trim()) ? ' ' : ' ') + '____';
        G.qp = extra(pisoTexto(T, qt, 5.6, 2.5, '#1e293b', '', true)); G.qp.position.set(hb.x, hb.y + .06, hb.z - 1.2);
        ban.mostrar('🏝️ Fase ' + (Math.floor(G.i / PH) + 1) + ' · ilha ' + (G.i % PH + 1) + '/' + PH + ' · ' + (MATH ? ANO + 'º ano' : MN) + (st.obst ? ' · ilhas que sobem e descem!' : ''), st.q.q, [], null);
        if (G.i === 0) msg('Pule na ilha da resposta certa!', 1800);
      }
      function pousou(p) {
        var st = G.M.steps[G.i];
        if (p.ok) {
          p.resolvida = true; G.acertos++; G.combo++;
          try { api.log(st.q, true, G.tent); } catch (e) {}
          api.gain(Math.max(3, 8 + Math.min(G.combo, 8) - (G.tent - 1) * 3), 1);
          ban.marcar(p.resp, true); K.beep(990, .15, 'triangle', .05);
          msg(G.tent === 1 ? '✅ Certo! Checkpoint!' : '✅ Agora sim! Checkpoint!', 1200);
          G.resp.forEach(function (o) { if (o !== p && !o.afunda) { o.afunda = 1; o.sumir = true; } });
          p.tipo = 'fixa'; p.y = p.y0 = st.isl[p.resp].y; p.cresce = 1; G.hub = p; if (p.lb) p.lb.visible = false;
          var tg = new T.Group(), tr = new T.Mesh(new T.BoxGeometry(.35, 1.4, .35), TRK); tr.position.y = .7; tg.add(tr); var fo = new T.Mesh(new T.SphereGeometry(.9, 7, 5), FOL); fo.position.y = 1.8; tg.add(fo); extra(tg); p.tree = tg;
          G.i++; envia();
          if (G.i % PH === 0) fasePronta(); else if (G.i % PH === PH / 2) vidaExtra();
          guarda();
          setTimeout(function () { if (G && !G.fim) etapa(); }, 1100);
        } else {
          p.afunda = 1; p.mesh.material = new T.MeshLambertMaterial({ color: 0x7f1d1d }); p.tipo = 'fixa';
          G.combo = 0; G.vidas--; ban.marcar(p.resp, false); K.beep(150, .4, 'sawtooth', .05);
          try { api.log(st.q, false, G.tent); } catch (e) {}
          G.tent++; envia(); guarda();
          if (G.vidas <= 0) { setTimeout(function () { if (G && !G.fim) fimJogo(false); }, 900); return; }
          msg('💔 Ilha errada! Ela afunda… −1 vida', 1500);
        }
      }
      function cair() {
        if (!G || G.fim) return;
        var h = G.hub; G.combo = Math.max(0, G.combo - 1);
        O.spawn(h.x, h.y + .3, h.z + 2.3); msg('↩️ De volta à ilha ' + G.i, 1000);
      }
      function envia() { if (!S || !G) return; S.set({ p: G.i * 1000 + Math.min(999, G.acertos), v: G.vidas }); }
      function fimJogo(venceu) {
        G.fim = true; if (G.tag === 'solo') PG.del(); O.pausar(true); ban.esconder(); envia(); if (S) { S.set({ s: 'fim' }); S.agoraJa(); }
        if (G.moedas) api.gain(G.moedas, 0);
        var t = (performance.now() - G.t0) / 1000;
        fimEl = document.createElement('div'); fimEl.className = 'qzl';
        fimEl.innerHTML = '<div class="box"><h2>' + (venceu ? '🏆 Você atravessou tudo!' : '💀 Fim de jogo — Fase ' + (Math.floor(G.i / PH) + 1)) + '</h2><p>' + (venceu ? 'Tempo: ' + Math.floor(t / 60) + ':' + ('0' + Math.floor(t % 60)).slice(-2) : 'Você chegou à ilha ' + G.i + '.') + '</p><p>✅ ' + G.acertos + ' acertos · 🪙 ' + G.moedas + ' · ❤️ ' + G.vidas + '</p><div class="row"><button class="g" data-a="r">Jogar de novo</button><button class="k" data-a="m">Menu</button><button class="r" data-a="s">Sair</button></div></div>';
        wrap.appendChild(fimEl);
        fimEl.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        fimEl.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; fimEl.parentNode.removeChild(fimEl); fimEl = null; if (S) S.parar(); S = null; limparExtras(); G = null; if (b.dataset.a === 's') fechar(); else if (b.dataset.a === 'm') { O.limpar(); menu(); } else jogar(null); });
      }
      function limparExtras() { if (!G) return; G.extras.forEach(function (m) { O.scene.remove(m); }); G.extras = []; }
      function hsh(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; }

      var acc = 0;
      O.loop(function (dt) {
        if (!G) { hud([]); placar.mostrar(null); return; }
        var sp = (window.RBX_SPEED || 1) * dt;
        /* ilhas: rocha e árvore acompanham; erradas afundam; a certa cresce */
        for (var k = G.ilhas.length - 1; k >= 0; k--) {
          var p = G.ilhas[k];
          if (p.afunda) {
            p.afunda += sp; p.y -= sp * (p.sumir ? 6 : 3);
            if (p.afunda > (p.sumir ? .9 : 1.4) && p.vivo) { p.vivo = false; p.mesh.visible = false; if (p.lb) p.lb.visible = false; if (p.rock) p.rock.visible = false; }
          }
          if (p.cresce && p.cresce < 2) { p.cresce = Math.min(2, p.cresce + sp * 2.5); var w = 3.4 + (6 - 3.4) * (p.cresce - 1); p.w = p.d = w; p.mesh.scale.set(w, p.h, w); }
          if (p.rock) { p.rock.position.set(p.x, p.y - p.h - p.w * .55, p.z); p.rock.scale.set(p.w * .55, p.w * 1.1, p.w * .55); }
          if (p.tree) { p.tree.position.set(p.x - p.w * .38, p.y, p.z + p.w * .38); p.tree.scale.setScalar(.75); }
          if (p.lb) p.lb.position.set(p.x, p.y + .06, p.z);
          if (!p.vivo && p.afunda > 2.5) G.ilhas.splice(k, 1);
        }
        if (!G.fim && !G.pausa) {
          var c = O.P.chao;
          if (c && c.resp != null && !c.resolvida && !c.afunda && G.resp.indexOf(c) >= 0) pousou(c);
        }
        acc += dt; if (acc > .5) { acc = 0; envia(); }
        hud(['❤️'.repeat(Math.max(0, G.vidas)) + '🖤'.repeat(Math.max(0, 3 - G.vidas)), '🏝️ Fase ' + (Math.floor(G.i / PH) + 1) + ' · ' + G.i, '🔥 ' + G.combo, '🪙 ' + G.moedas]);
        if (!S) { placar.mostrar(null); O.fantasmas([]); return; }
        var lst = [], lin = [{ n: '⭐ ' + S.nick, v: 'Ilha ' + G.i, me: true }];
        S.outros().forEach(function (x, i) {
          var st = Math.floor(x.p / 1000);
          lin.push({ n: x.n, v: 'Ilha ' + st });
          G.M.ext(Math.min(st + 2, 2000)); var h = G.M.steps[st] && G.M.steps[st].hub;
          if (h && Math.abs(st - G.i) <= 2) { var o = hsh(x.id); lst.push({ id: x.id, nome: x.n, x: h.x + ((o % 5) - 2) * .6, y: h.y, z: h.z + ((o % 3) - 1) * .6, i: i }); }
        });
        O.fantasmas(lst); placar.mostrar(lin);
      });
      function fechar() {
        if (fechado) return; fechado = true;
        if (lobby) try { lobby.fechar(); } catch (e) {}
        if (S) try { S.parar(); } catch (e) {}
        window.removeEventListener('keydown', onKey);
        try { O.destruir(); } catch (e) {}
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        if (api.onClose) api.onClose();
      }
      if (window.__RBX_DBG) window.__il = { O: O, G: function () { return G; }, pousou: function (p) { pousou(p); } };
      menu();
    }
  };
})();
