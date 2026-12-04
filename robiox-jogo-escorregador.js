/* RobIox — Escorregador do Saber 🛝 : descida 3D num tobogã gigante. A cada trecho aparece uma pergunta e, lá na frente,
   um portal com uma porta por resposta. Mude de faixa e passe pela porta certa: ganha TURBO; a errada é uma gelatina que freia.
   10 portais; boias (obstáculo leve) só no trecho antes de METADE dos portais; não dá para cair (sem vidas).
   Corrida contra bots ou com a turma (fantasmas semitransparentes com apelido). Requer robiox-quiz-banco.js e robiox-quiz-kit.js. */
(function () {
  window.RBX_JOGOS = window.RBX_JOGOS || {};
  var CORES = ['#e11d48', '#2563eb', '#ca8a04', '#16a34a'], CORI = [0xe11d48, 0x2563eb, 0xca8a04, 0x16a34a];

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
  function placa(T, txt, cor, larg) {
    var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 512; c.height = 168;
    var fs = 50, lines = [];
    function quebra() { var ws = String(txt).split(/\s+/), L = [], cur = ''; ws.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > 470 && cur) { L.push(cur); cur = w; } else cur = t; }); if (cur) L.push(cur); return L; }
    do { g.font = '800 ' + fs + 'px system-ui,Arial'; lines = quebra(); fs -= 4; } while ((lines.length > 2 || lines.some(function (l) { return g.measureText(l).width > 480; })) && fs > 20);
    g.fillStyle = cor; g.globalAlpha = .92; g.beginPath(); if (g.roundRect) g.roundRect(4, 4, 504, 160, 26); else g.rect(4, 4, 504, 160); g.fill(); g.globalAlpha = 1;
    g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.85)'; g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 6;
    var lh = fs + 8, y0 = 84 - (lines.length - 1) * lh / 2; lines.slice(0, 2).forEach(function (l, i) { g.fillText(l, 256, y0 + i * lh); });
    var sp = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthTest: false })); sp.renderOrder = 5; var w = larg || 3; sp.scale.set(w, w * .33, 1); return sp;
  }

  window.RBX_JOGOS.escorregador = {
    nome: 'Escorregador do Saber 🛝', icone: '🛝', destaque: true, servidor: true,
    desc: 'Desça o tobogã gigante e passe pela porta da resposta certa para ganhar turbo!',
    start: function (api) {
      var K = window.RBX_QZKIT, QZ = window.RBX_QZ, T = window.THREE;
      if (!K || !QZ || !T) { try { api.say('Escorregador do Saber: carregando…', 1800); } catch (e) {} if (api.onClose) api.onClose(); return; }
      var wrap = K.wrap(), fechado = false;
      var av = api.avatarColors || { skin: '#ffcc99', shirt: '#2563eb', pants: '#1e3a8a', hair: '#3f2a14' };
      var ANO = K.ano(api), TIER = api.tier ? api.tier() : 2, FACIL = api.easy ? api.easy() : false;
      var SEL = (api && api.ANO >= 10) ? api.ANO : ANO, MN = QZ.nomeMateria(SEL), MATH = SEL <= 9;
      var PG = K.prog(api, "escorregador-" + (MATH ? "m" : SEL));   /* 💾 progresso salvo */
      var NG = 10, ESP = 95, S0 = 60, LEN = S0 + (NG - 1) * ESP + 70, NL = FACIL ? 3 : 4, LW = 3.2, HW = NL * LW / 2;
      var G = null, S = null, lobby = null, menuEl = null, fimEl = null, pausaEl = null;

      /* ---------- cena ---------- */
      var cv = document.createElement('canvas'); cv.className = 'qzc'; wrap.insertBefore(cv, wrap.firstChild);
      var ren = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
      var lowEnd = (navigator.hardwareConcurrency || 4) <= 4 || Math.min(screen.width, screen.height) < 500;
      ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowEnd ? 1 : 1.5));
      var sc = new T.Scene(), sky = new T.Color(0xfde68a); sc.background = sky; sc.fog = new T.Fog(sky, 60, 170);
      var cam = new T.PerspectiveCamera(64, 1, .1, 400);
      sc.add(new T.HemisphereLight(0xffffff, 0x556677, .9)); var sun = new T.DirectionalLight(0xffffff, .6); sun.position.set(10, 30, 8); sc.add(sun);
      function resize() { var W = wrap.clientWidth || innerWidth, H = wrap.clientHeight || innerHeight; ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowEnd ? 1 : 1.5, Math.sqrt(2.1e6 / Math.max(1, W * H)))); ren.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
      resize(); window.addEventListener('resize', resize);
      var BOX = new T.BoxGeometry(1, 1, 1), MC = {}; function mat(c) { return MC[c] || (MC[c] = new T.MeshLambertMaterial({ color: c })); }
      var mundo = new T.Group(); sc.add(mundo);
      /* eixo do tobogã: s = distância percorrida */
      function cx(s) { return Math.sin(s * .012) * 7 + Math.sin(s * .031) * 2; }
      function dcx(s) { return Math.cos(s * .012) * .084 + Math.cos(s * .031) * .062; }
      var INC = .28;
      function yaw(s) { return -Math.atan(dcx(s)); }
      function ponto(s, u, h) { var a = yaw(s); return new T.Vector3(cx(s) + Math.cos(a) * u, -s * INC + (h || 0), -s - Math.sin(a) * u); }
      function orienta(o, s) { o.rotation.order = 'YXZ'; o.rotation.y = yaw(s); o.rotation.x = -Math.atan(INC); }
      function laneU(j) { return (j - (NL - 1) / 2) * LW; }
      /* tobogã fixo (mesmo para todos) */
      (function () {
        for (var s = -12; s < LEN + 30; s += 6) {
          var g = new T.Group(), sm = s + 3, p = ponto(sm, 0, 0); g.position.copy(p); orienta(g, sm);
          var f = new T.Mesh(BOX, mat(((s / 6) | 0) % 2 ? 0x7dd3fc : 0xe0f2fe)); f.scale.set(HW * 2 + .6, .4, 6.3); f.position.y = -.2; g.add(f);
          [-1, 1].forEach(function (sd) { var w = new T.Mesh(BOX, mat(0xf97316)); w.scale.set(.4, 1.3, 6.3); w.position.set(sd * (HW + .5), .45, 0); g.add(w); });
          if (((s / 6) | 0) % 5 === 0) { var pl = new T.Mesh(BOX, mat(0xa16207)); pl.scale.set(.6, 30, .6); pl.position.set(-(HW + 3), -15.4, 0); g.add(pl); }
          mundo.add(g);
        }
        var pool = new T.Mesh(BOX, new T.MeshLambertMaterial({ color: 0x0ea5e9, transparent: true, opacity: .85 })); pool.scale.set(HW * 2 + 14, 1, 30); var pp = ponto(LEN + 18, 0, -.8); pool.position.copy(pp); pool.rotation.y = yaw(LEN); mundo.add(pool);
        var cg = new T.SphereGeometry(1, 7, 5), cm = new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0x555555 });
        for (var i = 0; i < 26; i++) { var nv = new T.Group(); for (var j = 0; j < 3; j++) { var m = new T.Mesh(cg, cm); m.position.set(j * 1.7 - 1.7, Math.random() * .6, Math.random()); m.scale.setScalar(1.3 + Math.random()); nv.add(m); } var sz = Math.random() * LEN; nv.position.set(cx(sz) + (Math.random() < .5 ? -1 : 1) * (20 + Math.random() * 30), -sz * INC + 6 + Math.random() * 18, -sz); mundo.add(nv); }
      })();
      /* bonequinhos */
      function boneco(c, alpha) {
        var gr = new T.Group(), mk = function (col) { return alpha ? new T.MeshLambertMaterial({ color: col, transparent: true, opacity: alpha, depthWrite: false }) : mat(col); };
        var hx = function (s, d) { try { return new T.Color(s || d).getHex(); } catch (e) { return d; } };
        function pt(w, h, d, col, x, y, z) { var m = new T.Mesh(BOX, mk(col)); m.scale.set(w, h, d); m.position.set(x, y, z || 0); gr.add(m); return m; }
        pt(.42, .4, .9, hx(c.pants, 0x1e3a8a), -.24, .3, -.2); pt(.42, .4, .9, hx(c.pants, 0x1e3a8a), .24, .3, -.2);   /* sentado */
        pt(1, .85, .55, hx(c.shirt, 0x2563eb), 0, .9, .15);
        pt(.3, .8, .3, hx(c.skin, 0xffcc99), -.66, 1.25, .15).rotation.z = -2.6; pt(.3, .8, .3, hx(c.skin, 0xffcc99), .66, 1.25, .15).rotation.z = 2.6;
        pt(.7, .7, .7, hx(c.skin, 0xffcc99), 0, 1.7, .15); pt(.74, .2, .74, hx(c.hair, 0x3f2a14), 0, 2.07, .15);
        return gr;
      }
      var eu = boneco(av); sc.add(eu);

      var msg = K.msg(wrap), hud = K.hud(wrap), placar = K.placar(wrap), ban = banner(wrap);
      placar.el.style.top = 'auto'; placar.el.style.bottom = '150px';
      K.btnFechar(wrap, fechar);
      var pbt = document.createElement('div'); pbt.className = 'qzx'; pbt.style.right = '62px'; pbt.textContent = '⏸'; pbt.title = 'Pausar (Esc)';
      pbt.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); if (G && !G.fim) { if (pausaEl) despausar(); else pausar(); } });
      wrap.appendChild(pbt);
      /* botões de toque */
      function tbtn(txt, css, fn) { var b = document.createElement('div'); b.className = 'qzt touch'; b.style.cssText += css; b.textContent = txt; b.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); fn(); }); wrap.appendChild(b); return b; }
      tbtn('◀', 'left:16px;bottom:40px;width:86px;height:86px;font-size:34px', function () { muda(-1); });
      tbtn('▶', 'right:16px;bottom:40px;width:86px;height:86px;font-size:34px', function () { muda(1); });
      (function () { var nb = tbtn('🚀', 'right:112px;bottom:40px;width:86px;height:86px;font-size:34px', function () { keys.nitro = true; }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { nb.addEventListener(ev, function () { keys.nitro = false; }); }); })();
      /* deslizar o dedo na tela também muda de faixa */
      var sw = null;
      cv.addEventListener('pointerdown', function (e) { sw = { x: e.clientX, id: e.pointerId }; });
      cv.addEventListener('pointerup', function (e) { if (!sw || sw.id !== e.pointerId) return; var dx = e.clientX - sw.x; if (Math.abs(dx) > 40) muda(dx > 0 ? 1 : -1); sw = null; });

      var keys = {};
      function muda(d) { if (!G || G.fim || G.pausa) return; G.free = false; G.lane =Math.max(0, Math.min(NL - 1, G.lane + d)); ban.sel(G.lane); }
      function vai(j) { if (!G || G.fim || G.pausa) return; if (j >= 0 && j < NL) { G.free = false; G.lane = j; ban.sel(j); } }
      function onKey(e) {
        var k = e.key;
        if (k === 'Escape') { e.preventDefault(); if (G && !G.fim && !lobby && !menuEl) { if (pausaEl) despausar(); else pausar(); } else fechar(); return; }
        if (!G || G.fim || pausaEl) return;
        if (k === 'ArrowLeft' || k === 'a' || k === 'A') { e.preventDefault(); muda(-1); }
        else if (k === 'ArrowRight' || k === 'd' || k === 'D') { e.preventDefault(); muda(1); }
        else if (k >= '1' && k <= '4') { e.preventDefault(); vai(+k - 1); }
      }
      window.addEventListener('keydown', onKey);
      function kk(e, v) { var k = e.key; if (k === 'ArrowUp' || k === 'w' || k === 'W') keys.up = v; else if (k === 'ArrowDown' || k === 's' || k === 'S') keys.down = v; else if (k === ' ' || k === 'Shift') keys.nitro = v; else return; if (v && (k === ' ' || k.indexOf('Arrow') === 0)) e.preventDefault(); }
      function kd(e) { kk(e, true); } function ku(e) { kk(e, false); }
      window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
      function pausar() {
        if (pausaEl || !G) return; G.pausa = true;
        pausaEl = document.createElement('div'); pausaEl.className = 'qzl';
        pausaEl.innerHTML = '<div class="box"><h2>⏸ Pausado</h2><p>Esc continua.</p><div class="row"><button class="g" data-a="c">▶ Continuar</button><button class="r" data-a="s">Sair</button></div></div>';
        wrap.appendChild(pausaEl);
        pausaEl.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        pausaEl.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 's') fechar(); else despausar(); });
      }
      function despausar() { if (pausaEl && pausaEl.parentNode) pausaEl.parentNode.removeChild(pausaEl); pausaEl = null; if (G) G.pausa = false; }
      function sk() { return 'es' + (MATH ? ANO : SEL); }

      function menu() {
        ban.esconder();
        menuEl = document.createElement('div'); menuEl.className = 'qzl';
        var h = '<div class="box"><h2>🛝 Escorregador do Saber · ' + MN + '</h2><p>Desça o tobogã! ' + (MATH ? 'Resolva a conta' : 'Leia a pergunta') + ' e vá para a faixa da <b>porta certa</b> antes do portal. Certa = ⚡ turbo · errada = 🟥 gelatina que freia. ' + NG + ' portais até a piscina!</p><p>' + (MATH ? 'Ano das contas:' : '') + '</p><div class="row">';
        if (MATH) [6, 7, 8, 9].forEach(function (a) { h += '<button data-a="' + a + '" class="' + (a === ANO ? 'y' : 'k') + '">' + a + 'º ano</button>'; });
        h += '</div>' + K.progBtn(PG, function (d) { return "portal " + d.k + "/" + NG; }) + '<div class="row"><button class="g" data-m="j">🤖 Contra bots</button><button data-m="l">👥 Jogar com a turma</button></div><p style="font-size:12px;opacity:.75">← → ou A/D mudam de faixa · 1–4 vai direto à porta · celular: botões ◀ ▶, deslize o dedo ou toque na resposta · Esc pausa.</p></div>';
        menuEl.innerHTML = h; wrap.appendChild(menuEl);
        menuEl.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        menuEl.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return;
          if (b.dataset.a) { ANO = +b.dataset.a; if (MATH) SEL = ANO; [].forEach.call(menuEl.querySelectorAll('[data-a]'), function (x) { x.className = +x.dataset.a === ANO ? 'y' : 'k'; }); return; }
          tira();
          if (b.dataset.m === 'c') { var sv0 = PG.get(); if (sv0) { if (sv0.ano) { ANO = sv0.ano; if (typeof MATH !== "undefined" && MATH) SEL = ANO; } jogar(null, sv0); } else jogar(null); }
          else if (b.dataset.m === 'j') { PG.del(); jogar(null); }
          else lobby = K.lobby(wrap, { jogo: sk(), titulo: 'Escorregador do Saber · ' + MN + (MATH ? ' · ' + ANO + 'º ano' : ''), minimo: 2, onSolo: function () { lobby = null; jogar(null); }, onSair: function () { lobby = null; menu(); }, onLargada: function (info) { lobby = null; jogar(info); } });
        });
      }
      function tira() { if (menuEl && menuEl.parentNode) menuEl.parentNode.removeChild(menuEl); menuEl = null; }
      function semDia() { var d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }

      /* ---------- partida ---------- */
      var pista = new T.Group(); sc.add(pista);
      function limparPista() { while (pista.children.length) { var c = pista.children[0]; pista.remove(c); c.traverse(function (n) { if (n.material && n.material.map) n.material.map.dispose(); }); } }
      function guarda() { if (!G || G.fim || G.live || G.tag !== 'solo') return; PG.set({ seed: G.seed - 3331, ano: ANO, k: G.k, s: G.gates[G.k - 1] ? G.gates[G.k - 1].s + 12 : 0, acertos: G.acertos, moedas: G.moedas }); }
      function jogar(info, ret) {
        limparPista(); despausar();
        var seed = (info ? info.seed : ret ? ret.seed : semDia() + (MATH ? ANO : SEL) * 101 + (FACIL ? 7 : 0)) + 3331, R0 = QZ.rng(seed), vistos = {};
        G = { seed: seed, nitro: 25, acel: 0, free: false, uT: 0, s: 0, u: 0, lane: Math.floor(NL / 2), v: 0, boost: 0, freio: 0, k: 0, acertos: 0, combo: 0, moedas: 0, fim: false, pausa: false, gates: [], boias: [], coins: [], bots: [], t: 0, live: !!info, tag: info ? info.tag : 'solo', chegada: 0 };
        for (var k = 0; k < NG; k++) {
          var R = QZ.rng((seed * 7 + (k + 1) * 7919) >>> 0), nv = Math.max(1, Math.min(5, 1 + Math.floor(k / 2) + (TIER - 2))), q = null;
          for (var t = 0; t < 6; t++) { q = QZ.porMateria(MATH ? ANO : SEL, nv, R); if (!vistos[q.q]) break; }
          vistos[q.q] = 1;
          var al = QZ.alts(q, NL, R), ci = al.indexOf(q.a); if (ci < 0) ci = 0;
          var gs = S0 + k * ESP, gr = new T.Group(); gr.position.copy(ponto(gs, 0, 0)); orienta(gr, gs);
          for (var j = 0; j <= NL; j++) { var po = new T.Mesh(BOX, mat(0x334155)); po.scale.set(.35, 4, .35); po.position.set(-HW + j * LW, 2, 0); gr.add(po); }
          var tb = new T.Mesh(BOX, mat(0x1e293b)); tb.scale.set(HW * 2 + .6, .5, .5); tb.position.y = 4.1; gr.add(tb);
          var cort = [], lbs = [];
          for (j = 0; j < NL; j++) {
            var cm = new T.Mesh(BOX, new T.MeshLambertMaterial({ color: CORI[j % 4], transparent: true, opacity: .55, depthWrite: false })); cm.scale.set(LW - .4, 3.6, .15); cm.position.set(laneU(j), 1.9, 0); gr.add(cm); cort.push(cm);
            var lb = placa(T, (j + 1) + ') ' + al[j], CORES[j % 4], 3.05); lb.position.set(laneU(j), 5.2 + (j % 2) * 1.05, 0); gr.add(lb); lbs.push(lb);
          }
          pista.add(gr);
          G.gates.push({ s: gs, q: q, alts: al, ci: ci, nv: nv, cort: cort, lbs: lbs, g: gr, feito: false });
          /* trecho antes do portal: boias em METADE dos trechos (portais ímpares); moedas nos outros */
          if (k % 2 === 1) {
            var nb = k >= 6 ? 3 : 2;
            for (var b = 0; b < nb; b++) { var bs = gs - ESP + 25 + b * 22 + R0() * 8, bj = Math.floor(R0() * NL), bm = new T.Mesh(new T.SphereGeometry(.9, 10, 8), mat(0xec4899)); bm.position.copy(ponto(bs, laneU(bj), .9)); pista.add(bm); G.boias.push({ s: bs, u: laneU(bj), m: bm, hit: false }); }
          } else if (k > 0) {
            var cj = Math.floor(R0() * NL);
            for (var c = 0; c < 5; c++) { var cs = gs - ESP + 30 + c * 6, mm = window.RBXM && RBXM.moeda50 ? RBXM.moeda50(T, .5) : new T.Mesh(new T.CylinderGeometry(.45, .45, .12, 14), new T.MeshLambertMaterial({ color: 0xfacc15, emissive: 0x664400 })); mm.rotation.x = Math.PI / 2; mm.position.copy(ponto(cs, laneU(cj), 1)); pista.add(mm); G.coins.push({ s: cs, u: laneU(cj), m: mm, ok: false }); }
          }
        }
        if (ret && !info && ret.k > 0) {   /* 💾 retoma logo depois do último portal */
          G.k = Math.min(NG - 1, ret.k); G.s = ret.s || (G.gates[G.k - 1].s + 12); G.acertos = ret.acertos || 0; G.moedas = ret.moedas || 0;
          for (var rk = 0; rk < G.k; rk++) G.gates[rk].feito = true;
          G.boias.forEach(function (b) { if (b.s < G.s) b.hit = true; }); G.coins.forEach(function (c) { if (c.s < G.s) { c.ok = true; c.m.visible = false; } });
        }
        G.u = laneU(G.lane);
        if (info) S = info.sala; else {
          S = K.sala({ jogo: sk() }); if (!S.ativo) S = null;
          var nomes = QZ.shuf(K.BOTS).slice(0, 3);
          nomes.forEach(function (n, i) { var bm = boneco(K.botCores(i + 2)); pista.add(bm); G.bots.push({ n: '🤖 ' + n, s: G.s - 3 - i * 2.5, k: G.k, v: 0, u: laneU(i % NL), lane: i % NL, acerto: .62 + i * .08 + (TIER - 2) * .05 - (FACIL ? .08 : 0), boost: 0, freio: 0, m: bm, chegada: 0 }); });
        }
        if (S) S.set({ p: 0, v: 0, s: G.tag });
        G.largada = performance.now() + (info ? 0 : 2600);
        if (!info) msg('3… 2… 1…', 2400);
        mostraPergunta();
      }
      function mostraPergunta() {
        var g = G.gates[G.k]; if (!g) { ban.esconder(); return; }
        ban.mostrar('🛝 Portal ' + (G.k + 1) + '/' + NG + ' · ' + (MATH ? ANO + 'º ano' : MN) + ' · nível ' + g.nv, g.q.q, g.alts, vai);
        ban.sel(G.lane);
      }
      function passou(g) {
        g.feito = true;
        var j = 0, best = 99; for (var i = 0; i < NL; i++) { var d = Math.abs(G.u - laneU(i)); if (d < best) { best = d; j = i; } }
        var ok = j === g.ci;
        try { api.log(g.q, ok, 1); } catch (e) {}
        ban.marcar(j, ok); if (!ok) ban.marcar(g.ci, true);
        g.cort.forEach(function (c, i) { c.material.opacity = i === g.ci ? .85 : .2; if (i === g.ci) c.material.color.set(0x22c55e); });
        if (ok) { G.acertos++; G.combo++; G.boost = 2.2 + Math.min(G.combo, 6) * .3; G.nitro = Math.min(100, G.nitro + 25); api.gain(6 + Math.min(G.combo, 10), 1); K.beep(990, .15, 'triangle', .05); msg('⚡ TURBO! Certo!', 1100); }
        else { G.combo = 0; G.freio = 1.6; K.beep(150, .4, 'sawtooth', .05); msg('🟥 Gelatina! Certa: ' + g.alts[g.ci], 1700); }
        G.k++; guarda();
        setTimeout(function () { if (G && !G.fim) mostraPergunta(); }, ok ? 500 : 1300);
      }
      function chegou() {
        G.fim = true; if (G.tag === 'solo') PG.del(); G.chegada = G.t; ban.esconder(); envia(); if (S) { S.set({ s: 'fim' }); S.agoraJa(); }
        var pos = 1;
        G.bots.forEach(function (b) { if (b.chegada && b.chegada < G.chegada) pos++; else if (!b.chegada && b.s > G.s) pos++; });
        if (S) S.outros().forEach(function (x) { if (x.s === 'fim' && x.p >= LEN) pos++; });
        api.gain(25 + G.acertos * 2 + (pos === 1 ? 20 : pos === 2 ? 10 : 0), 3);
        if (G.moedas) api.gain(G.moedas, 0);
        K.beep(1320, .3, 'triangle', .05);
        setTimeout(function () {
          if (fechado || !G) return;
          fimEl = document.createElement('div'); fimEl.className = 'qzl';
          fimEl.innerHTML = '<div class="box"><h2>' + (pos === 1 ? '🏆 1º lugar! Splash!' : '🌊 Splash! Você chegou em ' + pos + 'º') + '</h2><p>Tempo: ' + Math.floor(G.chegada / 60) + ':' + ('0' + Math.floor(G.chegada % 60)).slice(-2) + '</p><p>✅ ' + G.acertos + '/' + NG + ' portas certas · 🪙 ' + G.moedas + '</p><div class="row"><button class="g" data-a="r">Descer de novo</button><button class="k" data-a="m">Menu</button><button class="r" data-a="s">Sair</button></div></div>';
          wrap.appendChild(fimEl);
          fimEl.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
          fimEl.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; fimEl.parentNode.removeChild(fimEl); fimEl = null; if (S) S.parar(); S = null; G = null; if (b.dataset.a === 's') fechar(); else if (b.dataset.a === 'm') { limparPista(); menu(); } else jogar(null); });
        }, 1200);
      }
      function envia() { if (!S || !G) return; S.set({ p: Math.round(Math.min(G.s, LEN)), v: G.acertos }); }

      /* fantasmas dos colegas */
      var ghosts = {};
      function fantasmas(lst) {
        var vistos = {};
        lst.forEach(function (f) {
          var g = ghosts[f.id];
          if (!g) { var m = boneco(K.botCores(f.i || 0), .4), lb = placa(T, f.nome, '#7c3aed', 2.4); lb.position.y = 3; m.add(lb); sc.add(m); g = ghosts[f.id] = { m: m, s: f.s, u: f.u }; }
          g.ts = f.s; g.tu = f.u; vistos[f.id] = 1;
        });
        for (var k in ghosts) if (!vistos[k]) { sc.remove(ghosts[k].m); delete ghosts[k]; }
      }
      function hsh(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; }

      /* ---------- laço ---------- */
      var raf = 0, last = 0, acc = 0, gpPrev = { l: false, r: false }, vivo = true;
      function velocidade(o, dt) {
        var alvo = 11 + (o.boost > 0 ? 7 : 0) - (o.freio > 0 ? 8 : 0) + (o.acel || 0) * 4.5 + (o.nitroAtivo ? 8 : 0) + (o.catchup || 0);
        alvo = Math.max(3, alvo);
        o.v += (alvo - o.v) * Math.min(1, dt * (o.freio > 0 ? 6 : 1.6));
        o.boost = Math.max(0, o.boost - dt); o.freio = Math.max(0, o.freio - dt);
      }
      function step(dt) {
        var sp = window.RBX_SPEED || 1, d = dt * sp;
        if (!G) { var s0 = (performance.now() / 1000 * 6) % 60; cam.position.copy(ponto(s0 - 10, 0, 7)); cam.lookAt(ponto(s0 + 12, 0, 0)); eu.position.copy(ponto(s0, 0, 0)); orienta(eu, s0); return; }
        /* gamepad */
        G.acel = 0; G.nitroOn = !!keys.nitro; if (keys.up) G.acel += 1; if (keys.down) G.acel -= 1;
        try { var gp = navigator.getGamepads ? (navigator.getGamepads()[0] || [].find.call(navigator.getGamepads(), function (x) { return x; })) : null; if (gp) {
          /* ANALÓGICO: esquerda/direita = move o boneco livremente; para cima/baixo (ou gatilhos) = acelera/freia; R1/B5 = nitro */
          var ax = gp.axes[0] || 0, ay = gp.axes[1] || 0; if (Math.abs(ax) < .15) ax = 0; if (Math.abs(ay) < .15) ay = 0;
          if (ax && !G.pausa && !G.fim) { if (!G.free) { G.free = true; G.uT = G.u; } G.uT = Math.max(laneU(0), Math.min(laneU(NL - 1), G.uT + ax * 13 * d)); var nl = Math.max(0, Math.min(NL - 1, Math.round(G.uT / LW + (NL - 1) / 2))); if (nl !== G.lane) { G.lane = nl; ban.sel(nl); } }
          if (ay) G.acel += -ay; var rt = gp.buttons[7] ? gp.buttons[7].value : 0, lt = gp.buttons[6] ? gp.buttons[6].value : 0; G.acel += rt - lt;
          if ((gp.buttons[5] && gp.buttons[5].pressed) || (gp.buttons[7] && gp.buttons[7].pressed && rt > .9 && false)) G.nitroOn = true;
          var l = gp.buttons[14] && gp.buttons[14].pressed, r = gp.buttons[15] && gp.buttons[15].pressed; if (l && !gpPrev.l) muda(-1); if (r && !gpPrev.r) muda(1); gpPrev.l = l; gpPrev.r = r; for (var bi = 0; bi < 4; bi++) if (gp.buttons[bi] && gp.buttons[bi].pressed && !gpPrev['b' + bi]) { vai([0, 1, 2, 3][bi]); gpPrev['b' + bi] = true; } else if (gp.buttons[bi] && !gp.buttons[bi].pressed) gpPrev['b' + bi] = false; if (gp.buttons[9] && gp.buttons[9].pressed && !gpPrev.st) { if (pausaEl) despausar(); else pausar(); } gpPrev.st = gp.buttons[9] && gp.buttons[9].pressed; } } catch (e) {}
        if (G.pausa) return;
        var correndo = performance.now() >= G.largada;
        if (correndo && !G.fim) {
          G.acel = Math.max(-1, Math.min(1, G.acel));
          G.nitroAtivo = G.nitroOn && G.nitro > 0; if (G.nitroAtivo) { G.nitro = Math.max(0, G.nitro - d * 28); if (G.nitro <= 0) msg('🔋 Nitro acabou!', 900); }
          G.t += d; velocidade(G, d); G.s += G.v * d;
          G.u += ((G.free ? G.uT : laneU(G.lane)) - G.u) * Math.min(1, d * (G.free ? 14 : 9));
          var g = G.gates[G.k]; if (g && !g.feito && G.s >= g.s) passou(g);
          G.gates.forEach(function (gg) { var vis = gg.s - G.s > 13; gg.lbs.forEach(function (l) { l.visible = vis; }); });
          G.boias.forEach(function (b) { if (!b.hit && Math.abs(G.s - b.s) < 1.1 && Math.abs(G.u - b.u) < 1.5) { b.hit = true; G.freio = 1.1; G.combo = 0; b.m.visible = false; K.beep(200, .15, 'sawtooth', .04); msg('💥 Boia! Desvie trocando de faixa', 1200); } });
          G.coins.forEach(function (c) { if (!c.ok && Math.abs(G.s - c.s) < 1.2 && Math.abs(G.u - c.u) < 1.3) { c.ok = true; c.m.visible = false; G.moedas++; G.nitro = Math.min(100, G.nitro + 8); G.boost = Math.max(G.boost, .6); K.beep(1320, .08, 'triangle', .04); } c.m.rotation.z += d * 3; });
          if (G.s >= LEN) chegou();
        } else if (G.fim) { G.v *= .96; G.s += G.v * d * .4; }
        /* bots */
        G.bots.forEach(function (b) {
          if (!correndo) return;
          if (!b.chegada) {
            b.catchup = Math.max(-2.5, Math.min(3, (G.s - b.s) * .06));   /* corrida apertada: quem fica para trás ganha um empurrãozinho */
            velocidade(b, d); b.s += b.v * d;
            var bg = G.gates[b.k];
            if (bg && b.s > bg.s - 25 && b.dec == null) { var ok = Math.random() < b.acerto; b.dec = ok; b.lane = ok ? bg.ci : (bg.ci + 1 + Math.floor(Math.random() * (NL - 1))) % NL; }
            if (bg && b.s >= bg.s) { if (b.dec) b.boost = 2.2; else b.freio = 1.6; b.k++; b.dec = null; }
            if (b.s >= LEN) b.chegada = G.t;
          } else { b.v *= .96; b.s += b.v * d * .3; }
          b.u += (laneU(b.lane) - b.u) * Math.min(1, d * 5);
          b.m.position.copy(ponto(b.s, b.u, 0)); orienta(b.m, b.s); b.m.visible = !(b.s < G.s - .6 && b.s > G.s - 10);
        });
        /* eu + câmera */
        var me = ponto(G.s, G.u, 0); eu.position.copy(me); orienta(eu, G.s); eu.rotation.z = (laneU(G.lane) - G.u) * -.06;
        var cp = ponto(G.s - 9, G.u * .5, 7.4); cam.position.lerp(cp, Math.min(1, dt * 6)); cam.lookAt(ponto(G.s + 10, G.u * .4, 0));
        /* fantasmas */
        for (var k in ghosts) { var gh = ghosts[k]; gh.s += (gh.ts - gh.s) * Math.min(1, dt * 2.5); gh.u += (gh.tu - gh.u) * Math.min(1, dt * 3); gh.m.position.copy(ponto(gh.s, gh.u, 0)); orienta(gh.m, gh.s); gh.m.visible = !(gh.s < G.s - .6 && gh.s > G.s - 10); }
        acc += dt; if (acc > .5) { acc = 0; envia(); }
        hud(['🛝 ' + Math.min(100, Math.round(G.s / LEN * 100)) + '%', '🚪 ' + G.k + '/' + NG, '✅ ' + G.acertos, '🔥 ' + G.combo, '🪙 ' + G.moedas, (G.nitroAtivo ? '🚀 NITRO ' : G.boost > 0 ? '⚡ TURBO ' : G.freio > 0 ? '🐢 ' : '💨 ') + Math.round(G.v * 3.6) + ' km/h', '🔋 ' + Math.round(G.nitro) + '%']);
        var lin = [{ n: '⭐ ' + (S ? S.nick : K.nick()), v: Math.round(G.s) + ' m', me: true, s: G.s }];
        G.bots.forEach(function (b) { lin.push({ n: b.n, v: b.chegada ? '🏁' : Math.round(Math.max(0, b.s)) + ' m', s: b.chegada ? LEN + 1000 - b.chegada : b.s }); });
        var lst = [];
        if (S) S.outros().forEach(function (x, i) {
          if (x.s === 'pronto') return;
          lin.push({ n: x.n, v: x.s === 'fim' ? '🏁' : x.p + ' m', s: x.s === 'fim' ? LEN + 500 : x.p });
          var o = hsh(x.id); lst.push({ id: x.id, nome: x.n, s: Math.min(LEN, x.p), u: laneU(o % NL) + ((o % 3) - 1) * .4, i: i });
        });
        fantasmas(lst);
        lin.sort(function (a, b) { return b.s - a.s; });
        placar.mostrar(lin.slice(0, 8));
      }
      function frame(ts) {
        if (!vivo) return; raf = requestAnimationFrame(frame);
        var dt = last ? Math.min(.05, (ts - last) / 1000) : .016; last = ts;
        step(dt); ren.render(sc, cam);
      }
      raf = requestAnimationFrame(frame);
      function fechar() {
        if (fechado) return; fechado = true; vivo = false; cancelAnimationFrame(raf);
        if (lobby) try { lobby.fechar(); } catch (e) {}
        if (S) try { S.parar(); } catch (e) {}
        window.removeEventListener('keydown', onKey); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('resize', resize);
        try { sc.traverse(function (n) { if (n.geometry && n.geometry !== BOX) n.geometry.dispose(); if (n.material && n.material.map) n.material.map.dispose(); }); BOX.dispose(); ren.dispose(); if (ren.forceContextLoss) ren.forceContextLoss(); } catch (e) {}
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        if (api.onClose) api.onClose();
      }
      menu();
    }
  };
})();
