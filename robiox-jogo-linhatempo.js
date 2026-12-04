/* RobIox — LINHA DO TEMPO 🕰️ : pedras ao redor de uma praça. Pise nelas NA ORDEM CERTA (do mais antigo ao mais novo, do menor ao maior,
   passo a passo...). Acertou: a pedra fica verde e mostra o ano/valor. Errou: pisca vermelho, você volta à praça e perde 3s.
   5 rodadas, conteúdos de História, Ciências, Matemática, Português e Inglês. 3D leve: pedras com textura em canvas, céu dourado. */
(function () {
  window.RBX_JOGOS = window.RBX_JOGOS || {};
  /* [titulo, dica de ordem, disciplina, [[rotulo, valorMostrado], ...] já na ordem certa] */
  var SETS = [
    ['Brasil: do mais antigo ao mais novo', 'antigo → novo', 'His', [['Chegada de Cabral', '1500'], ['Chegada da Família Real', '1808'], ['Independência', '1822'], ['Lei Áurea', '1888'], ['Proclamação da República', '1889'], ['Constituição Cidadã', '1988']]],
    ['Brasil: presidentes e fatos do século XX', 'antigo → novo', 'His', [['Início da República Velha', '1889'], ['Revolução de 1930', '1930'], ['Brasília inaugurada', '1960'], ['Fim da ditadura militar', '1985'], ['Plano Real', '1994']]],
    ['Mundo: do mais antigo ao mais novo', 'antigo → novo', 'His', [['Queda de Roma', '476'], ['Descoberta da América', '1492'], ['Revolução Francesa', '1789'], ['1ª Guerra Mundial', '1914'], ['2ª Guerra Mundial', '1939'], ['Queda do Muro de Berlim', '1989']]],
    ['Eras da História', 'antigo → novo', 'His', [['Pré-História', 'Era 1'], ['Antiguidade', 'Era 2'], ['Idade Média', 'Era 3'], ['Idade Moderna', 'Era 4'], ['Idade Contemporânea', 'Era 5']]],
    ['Sistema Solar: do mais perto do Sol ao mais longe', 'perto → longe', 'Cie', [['Mercúrio', '1º'], ['Vênus', '2º'], ['Terra', '3º'], ['Marte', '4º'], ['Júpiter', '5º'], ['Saturno', '6º'], ['Netuno', '8º']]],
    ['Ciclo da água', 'etapa → etapa', 'Cie', [['Evaporação', '1ª etapa'], ['Condensação', '2ª etapa'], ['Precipitação', '3ª etapa'], ['Infiltração', '4ª etapa']]],
    ['Camadas da Terra: de fora para dentro', 'fora → dentro', 'Cie', [['Crosta', '1ª'], ['Manto superior', '2ª'], ['Manto inferior', '3ª'], ['Núcleo externo', '4ª'], ['Núcleo interno', '5ª']]],
    ['Cadeia alimentar', 'produtor → consumidor', 'Cie', [['Capim (produtor)', '1º nível'], ['Gafanhoto', '2º nível'], ['Sapo', '3º nível'], ['Cobra', '4º nível'], ['Gavião', '5º nível']]],
    ['Números do menor ao maior', 'menor → maior', 'Mat', [['−7', '−7'], ['−0,5', '−0,5'], ['0,2', '0,2'], ['3/4', '0,75'], ['1,5', '1,5'], ['√16', '4']]],
    ['Frações do menor ao maior', 'menor → maior', 'Mat', [['1/8', '0,125'], ['1/5', '0,2'], ['1/4', '0,25'], ['1/2', '0,5'], ['3/4', '0,75']]],
    ['Medidas do menor ao maior', 'menor → maior', 'Mat', [['1 mm', '0,001 m'], ['1 cm', '0,01 m'], ['1 dm', '0,1 m'], ['1 m', '1 m'], ['1 km', '1000 m']]],
    ['Potências de 2', 'menor → maior', 'Mat', [['2⁰', '1'], ['2²', '4'], ['2³', '8'], ['2⁵', '32'], ['2⁷', '128']]],
    ['Partes de uma narrativa', 'começo → fim', 'Por', [['Apresentação', '1ª parte'], ['Complicação', '2ª parte'], ['Clímax', '3ª parte'], ['Desfecho', '4ª parte']]],
    ['Ordem alfabética', 'A → Z', 'Por', [['abacaxi', 'A'], ['banana', 'B'], ['cereja', 'C'], ['laranja', 'L'], ['uva', 'U']]],
    ['Meses do ano (English)', 'Jan → Dec', 'Ing', [['January', '1'], ['March', '3'], ['June', '6'], ['September', '9'], ['December', '12']]],
    ['Days of the week', 'Mon → Sun', 'Ing', [['Monday', '1'], ['Wednesday', '3'], ['Friday', '5'], ['Saturday', '6'], ['Sunday', '7']]],
    ['Numbers (English)', 'small → big', 'Ing', [['three', '3'], ['seven', '7'], ['twelve', '12'], ['forty', '40'], ['one hundred', '100']]],
    ['Dinheiro: do menor ao maior valor', 'menor → maior', 'Mat', [['moeda de 5 centavos', 'R$ 0,05'], ['moeda de 25 centavos', 'R$ 0,25'], ['moeda de 50 centavos', 'R$ 0,50'], ['moeda de 1 real', 'R$ 1,00'], ['cédula de 5 reais', 'R$ 5,00']]]
  ];
  var DISC = [['mix', '🎲 Misturado'], ['His', '📜 História'], ['Cie', '🔬 Ciências'], ['Mat', '➗ Matemática'], ['Por', '📖 Português'], ['Ing', '🇬🇧 Inglês']];
  var NR = 5, PEN = 3;
  var CORES = [0x3b82f6, 0xf97316, 0xa855f7, 0xec4899, 0x14b8a6, 0xeab308, 0x6366f1];

  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
  function wrapTxt(g, txt, x, y, w, lh, maxL) {
    var ws = String(txt).split(' '), ln = '', out = [];
    ws.forEach(function (p) { var t = ln ? ln + ' ' + p : p; if (g.measureText(t).width > w && ln) { out.push(ln); ln = p; } else ln = t; });
    if (ln) out.push(ln); out.slice(0, maxL || 3).forEach(function (l, i) { g.fillText(l, x, y + i * lh); });
  }

  window.RBX_JOGOS.linhatempo = {
    nome: 'Linha do Tempo 🕰️', icone: '🕰️', destaque: true, servidor: true,
    desc: 'Pise nas pedras na ordem certa: do mais antigo ao mais novo, do menor ao maior… Errou? Volta pra praça!',
    start: function (api) {
      api = api || {};
      var K = window.RBX_QZKIT;
      if (!K || !window.THREE) { if (api.onClose) api.onClose(); return; }
      var T = THREE, wrap = K.wrap(), fechado = false;
      var PG = K.prog(api, 'linhatempo');   /* 💾 progresso salvo */
      var av = api.avatarColors || { skin: '#ffcc99', shirt: '#2563eb', pants: '#1e3a8a', hair: '#3f2a14' };
      var O = K.obby(wrap, { cores: av, ceu: 0xf3d9a4, semHiper: true });
      if (!O) { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); if (api.onClose) api.onClose(); return; }
      var sc = O.scene, low = (window.RBXM && RBXM.fraco) ? RBXM.fraco() : false;
      try { if (sc.fog) { sc.fog.color.set(0xf3d9a4); sc.fog.near = 35; sc.fog.far = 110; } } catch (e) {}
      var msg = K.msg(wrap), hud = K.hud(wrap), placar = K.placar(wrap);
      K.btnFechar(wrap, fechar);
      function onEsc(e) { if (e.key === 'Escape') fechar(); }
      window.addEventListener('keydown', onEsc);
      var discAtual = 'mix';
      try { discAtual = localStorage.getItem('rbx_lt_disc') || 'mix'; } catch (e) {}

      if (!document.getElementById('lt-css')) {
        var cs = document.createElement('style'); cs.id = 'lt-css';
        cs.textContent = '.ltc{position:absolute;left:50%;top:44px;transform:translateX(-50%);z-index:30;width:min(calc(640px * var(--qzs,1)),calc(100vw - 24px));background:rgba(60,36,10,.88);color:#fff;border:2px solid #f5c26b;border-radius:16px;padding:8px 14px;font:700 calc(clamp(14px,3.6vw,18px) * var(--qzs,1))/1.35 system-ui,Arial;pointer-events:none;box-shadow:0 6px 18px rgba(0,0,0,.4)}.ltc small{display:block;color:#fcd9a0;font-size:12px}' +
          '.ltm{position:absolute;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:rgba(40,24,6,.7);padding:12px}.ltm .b{background:#fff8e7;color:#3b2a10;border-radius:18px;padding:16px;max-width:520px;width:100%;max-height:92%;overflow:auto;text-align:center;font:600 calc(15px * var(--qzs,1))/1.45 system-ui,Arial}.ltm h2{margin:0 0 6px}.ltm .g{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:10px 0}.ltm button{border:0;border-radius:12px;padding:10px;font:800 calc(15px * var(--qzs,1)) system-ui;background:#d97706;color:#fff;cursor:pointer}.ltm button.s{outline:3px solid #3b2a10}.ltm .r{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.ltm .r button{flex:1;min-width:130px}';
        document.head.appendChild(cs);
      }
      var card = document.createElement('div'); card.className = 'ltc'; card.style.display = 'none'; wrap.appendChild(card);

      /* cenário: chão de areia com textura, colunas e nuvens — poucos objetos */
      var gcv = document.createElement('canvas'); gcv.width = gcv.height = 128; (function () { var g = gcv.getContext('2d'); g.fillStyle = '#e6c88a'; g.fillRect(0, 0, 128, 128); for (var i = 0; i < 220; i++) { g.fillStyle = 'rgba(' + (120 + Math.random() * 60 | 0) + ',90,40,' + (.08 + Math.random() * .1) + ')'; g.fillRect(Math.random() * 128, Math.random() * 128, 2 + Math.random() * 3, 2 + Math.random() * 3); } g.strokeStyle = 'rgba(100,70,30,.25)'; g.strokeRect(0, 0, 128, 128); })();
      var gt = new T.CanvasTexture(gcv); gt.wrapS = gt.wrapT = T.RepeatWrapping; gt.repeat.set(30, 30);
      var chao = new T.Mesh(new T.PlaneGeometry(240, 240), new T.MeshLambertMaterial({ map: gt })); chao.rotation.x = -Math.PI / 2; chao.position.y = -4; sc.add(chao);
      var deco = [], cg = new T.CylinderGeometry(1.1, 1.3, 9, 10), cm = new T.MeshLambertMaterial({ color: 0xf1e4c3 });
      for (var i = 0; i < (low ? 8 : 14); i++) { var a = i / (low ? 8 : 14) * 6.283, c = new T.Mesh(cg, cm); c.position.set(Math.cos(a) * 24, .5, Math.sin(a) * 24); sc.add(c); deco.push(c); }

      /* estado */
      var rodada = 0, seq = [], nxt = 0, st = [], hub = null, G = null, penal = 0, errosTot = 0, acertosTot = 0, tempoTot = 0, S = null, menuEl = null, tt = 0, lastErr = 0, rounds = [];
      function esc(t) { return String(t).replace(/[&<>]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]; }); }
      function tiraEl(el) { if (el && el.parentNode) el.parentNode.removeChild(el); }
      function limpa() { st.forEach(function (s) { O.remover(s.p); sc.remove(s.dec); try { s.dec.material.map.dispose(); s.dec.material.dispose(); } catch (e) {} }); st = []; if (hub) { O.remover(hub); hub = null; } }
      function tex(lbl, cor, val, ok) {
        var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = low ? 192 : 256; var s = c.width;
        g.fillStyle = ok ? '#16a34a' : cor; g.fillRect(0, 0, s, s);
        var gr = g.createRadialGradient(s / 2, s / 2, 10, s / 2, s / 2, s * .75); gr.addColorStop(0, 'rgba(255,255,255,.28)'); gr.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = gr; g.fillRect(0, 0, s, s);
        g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 6; g.strokeRect(6, 6, s - 12, s - 12);
        g.fillStyle = '#fff'; g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 5;
        var fs = Math.round(s * .15); g.font = '900 ' + fs + 'px system-ui,Arial'; var y0 = ok ? s * .36 : s * .45;
        wrapTxt(g, lbl, s / 2, y0, s * .84, fs * 1.12, 3);
        if (ok) { g.font = '900 ' + Math.round(s * .2) + 'px system-ui,Arial'; g.fillStyle = '#fef08a'; g.fillText(val, s / 2, s * .85); }
        return new T.CanvasTexture(c);
      }
      function setTex(s, ok, bad) {
        var old = s.dec.material.map; s.dec.material.map = tex(s.lbl, bad ? 0xdc2626 : CORES[s.cor % 7] ? '#' + CORES[s.cor % 7].toString(16).padStart(6, '0') : '#888', s.val, ok); s.dec.material.needsUpdate = true; try { old.dispose(); } catch (e) {}
      }
      function menu() {
        O.pausar(true); card.style.display = 'none'; hud([]); placar.mostrar(null);
        var h = '<div class="b"><h2>🕰️ Linha do Tempo</h2><p>Pise nas pedras na <b>ordem certa</b>! Cada rodada tem um desafio (do mais antigo ao mais novo, do menor ao maior…). Acertou: a pedra fica <b style="color:#16a34a">verde</b> e mostra o valor. Errou: você volta à praça e perde <b>' + PEN + 's</b>. São ' + NR + ' rodadas.</p><div class="g">';
        DISC.forEach(function (d) { h += '<button data-d="' + d[0] + '" class="' + (d[0] === discAtual ? 's' : '') + '">' + d[1] + '</button>'; });
        h += '</div><div class="r">' + (PG.get() ? '<button data-a="c">▶ Continuar · rodada ' + (PG.get().rodada + 1) + '/' + NR + '</button>' : '') + '<button data-a="go">▶ Jogar</button></div></div>';
        menuEl = document.createElement('div'); menuEl.className = 'ltm'; menuEl.innerHTML = h; wrap.appendChild(menuEl);
        menuEl.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        menuEl.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return;
          if (b.dataset.d) { discAtual = b.dataset.d; try { localStorage.setItem('rbx_lt_disc', discAtual); } catch (x) {} [].forEach.call(menuEl.querySelectorAll('[data-d]'), function (z) { z.className = z.dataset.d === discAtual ? 's' : ''; }); return; }
          tiraEl(menuEl); menuEl = null;
          if (b.dataset.a === 'c') { var sv0 = PG.get(); if (sv0) { comeca(sv0); return; } }
          PG.del(); comeca();
        });
      }
      function guarda() { if (!rounds.length || rodada >= NR) return; PG.set({ disc: discAtual, idx: rounds.map(function (s) { return SETS.indexOf(s); }), rodada: rodada, erros: errosTot, acertos: acertosTot, tempo: tempoTot, penal: penal }); }
      function comeca(ret) {
        rodada = 0; errosTot = 0; acertosTot = 0; tempoTot = 0; rounds = [];
        if (ret && ret.idx && ret.idx.length === NR && ret.idx.every(function (i) { return SETS[i]; })) {   /* 💾 retoma: mesmas rodadas, a partir da salva */
          discAtual = ret.disc || discAtual; rounds = ret.idx.map(function (i) { return SETS[i]; }); rodada = Math.min(NR - 1, ret.rodada || 0); errosTot = ret.erros || 0; acertosTot = ret.acertos || 0; tempoTot = ret.tempo || 0; if (ret.penal) penal = ret.penal;
        } else {
        var pool = SETS.filter(function (s) { return discAtual === 'mix' || s[2] === discAtual; });
        var bag = pool.slice().sort(function () { return Math.random() - .5; });
        while (bag.length < NR) bag = bag.concat(pool.slice().sort(function () { return Math.random() - .5; }));
        rounds = bag.slice(0, NR);
        }
        S = K.sala({ jogo: 'lt' }); if (S && !S.ativo) S = null;
        if (S) S.set({ p: 0, e: 0, s: 'jog' });
        O.pausar(false); novaRodada();
      }
      function novaRodada() {
        limpa();
        var set = rounds[rodada], items = set[3].map(function (x, i) { return { l: x[0], v: x[1], r: i }; });
        var n = Math.min(items.length, 5 + (rodada >= 2 ? 1 : 0));
        while (items.length > n) items.splice(1 + Math.floor(Math.random() * (items.length - 2)), 1);   /* tira itens do meio, mantém a ordem */
        var ord = items.map(function (x, i) { return i; }), emb = ord.slice().sort(function () { return Math.random() - .5; });
        var R = 5.4 + n * .3;
        hub = O.plat({ x: 0, y: 0, z: 0, w: 5.2, d: 5.2, h: .5, cor: 0x92400e });
        emb.forEach(function (rank, k) {
          var a = k / n * Math.PI * 2 + .3, it = items[rank];
          var p = O.plat({ x: Math.cos(a) * R, y: 0, z: Math.sin(a) * R, w: 3.6, d: 3.6, h: .5, cor: CORES[k % 7] });
          var dec = new T.Mesh(new T.PlaneGeometry(3.4, 3.4), new T.MeshLambertMaterial({ map: null })); dec.rotation.x = -Math.PI / 2; dec.position.set(p.x, p.y + .03, p.z); sc.add(dec);
          var s = { p: p, dec: dec, rank: rank, lbl: it.l, val: it.v, cor: k, ok: false, flash: 0 }; st.push(s); setTex(s, false, false);
        });
        seq = items; nxt = 0; G = { t0: Date.now(), erros: 0, fim: false };
        O.spawn(0, .3, 0); O.camReset(); O.onCair = function () { if (G && !G.fim) O.spawn(0, .3, 0); };
        card.innerHTML = '<small>🕰️ Rodada ' + (rodada + 1) + '/' + NR + '</small>' + esc(set[0]) + '<small>Ordem: <b>' + esc(set[1]) + '</b> · vá pisando nas pedras do 1º ao último</small>'; card.style.display = '';
        msg('Rodada ' + (rodada + 1), 900); K.beep(520, .1, 'triangle', .04);
      }
      function pisou(s) {
        if (G.fim || s.ok) return;
        if (s.rank === nxt) {
          s.ok = true; nxt++; setTex(s, true, false); K.beep(700 + nxt * 90, .12, 'triangle', .05);
          if (nxt === seq.length) fimRodada();
        } else {
          G.erros++; errosTot++; penal += PEN; s.flash = .9; setTex(s, false, true); K.beep(170, .28, 'sawtooth', .05);
          msg('❌ Ordem errada! +' + PEN + 's · volta à praça', 1400); O.spawn(0, .3, 0);
          try { api.log({ q: rounds[rodada][0] + ' → ' + s.lbl, a: '' }, false, 1); } catch (e) {}
        }
      }
      function fimRodada() {
        G.fim = true; var seg = (Date.now() - G.t0) / 1000 + G.erros * PEN; tempoTot += seg; acertosTot++;
        try { api.log({ q: rounds[rodada][0], a: 'ok' }, G.erros === 0, 1); } catch (e) {}
        try { api.gain(6 + (G.erros === 0 ? 4 : 0), rodada === 1 || rodada === 3 ? 1 : 0); } catch (e) {}
        msg('🎉 Ordem certa! ' + seg.toFixed(1) + 's' + (G.erros ? ' (' + G.erros + ' erro' + (G.erros > 1 ? 's' : '') + ')' : ' · sem erros!'), 2200); K.beep(900, .2, 'triangle', .06);
        if (S) S.set({ p: rodada + 1, e: errosTot, s: 'jog' });
        setTimeout(function () { if (fechado) return; rodada++; if (rodada >= NR) fimJogo(); else { guarda(); novaRodada(); } }, 2400);
      }
      function fimJogo() {
        PG.del(); O.pausar(true); card.style.display = 'none'; limpa();
        try { api.gain(30, 1); } catch (e) {}
        if (S) { S.set({ p: NR, e: errosTot, s: 'fim' }); S.agoraJa(); }
        var h = '<div class="b"><h2>🏆 Linha do Tempo concluída!</h2><p>' + NR + ' rodadas · ⏱ ' + tempoTot.toFixed(1) + 's no total · ❌ ' + errosTot + ' erro' + (errosTot === 1 ? '' : 's') + '</p><div class="r"><button data-a="n">🔁 Jogar de novo</button><button data-a="m">📋 Menu</button><button data-a="s">🚪 Sair</button></div></div>';
        menuEl = document.createElement('div'); menuEl.className = 'ltm'; menuEl.innerHTML = h; wrap.appendChild(menuEl);
        menuEl.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        menuEl.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return; tiraEl(menuEl); menuEl = null; if (S) S.parar(); S = null;
          if (b.dataset.a === 's') fechar(); else if (b.dataset.a === 'm') menu(); else comeca();
        });
      }
      O.loop(function (dt) {
        tt += dt;
        if (!G) return;
        st.forEach(function (s) { if (s.flash > 0) { s.flash -= dt; if (s.flash <= 0) setTex(s, false, false); } });
        var c = O.P.chao;
        if (!G.fim && c && tt - lastErr > .35) { for (var i = 0; i < st.length; i++) if (st[i].p === c && c !== G.last) { G.last = c; pisou(st[i]); break; } }
        if (c === hub) G.last = null;
        if (!G.fim) { var s2 = ((Date.now() - G.t0) / 1000 + G.erros * PEN); hud(['🕰️ ' + (rodada + 1) + '/' + NR, '⏱ ' + s2.toFixed(0) + 's', '❌ ' + errosTot, '➡ próxima: ' + (nxt + 1) + 'ª']); }
        if (S) { var lin = [{ n: '⭐ ' + (S.nick || K.nick()), v: '🏁' + (G.fim ? rodada + 1 : rodada) + ' ❌' + errosTot, me: true }]; S.outros().forEach(function (x) { lin.push({ n: x.n, v: '🏁' + (x.p || 0) + ' ❌' + (x.e || 0) }); }); placar.mostrar(lin); }
      });
      function fechar() {
        if (fechado) return; fechado = true;
        if (S) try { S.parar(); } catch (e) {}
        try { limpa(); sc.remove(chao); deco.forEach(function (m) { sc.remove(m); }); gt.dispose(); } catch (e) {}
        O.destruir(); window.removeEventListener('keydown', onEsc);
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        if (api.onClose) api.onClose();
      }
      if (window.__RBX_DBG) window.__lt = { O: O, st: function () { return st; }, nxt: function () { return nxt; } };
      menu();
    }
  };
})();
