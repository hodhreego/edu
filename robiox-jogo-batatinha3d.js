/* Batatinha Frita 1, 2, 3 — 3D no motor do Obby (K.obby).
   A boneca fica de costas por uns segundos (pode andar) e vira de frente (não pode se mexer).
   Se o aluno se mexer quando ela está de frente, ele volta duas fases.
   Em cada fase há uma pergunta; só avança com a resposta certa.
   A chamada e os textos seguem a língua da pergunta da fase (português, inglês ou espanhol). */
(function () {
  var J = window.RBX_JOGOS = window.RBX_JOGOS || {};
  var NF = 6, LF = 10, L = NF * LF, GRAU = Math.PI;

  /* textos da brincadeira em cada língua */
  var FRASE = {
    pt: { chama: 'Batatinha frita 1, 2, 3!', anda: '🟢 pode andar', para: '🔴 PARADO!', viu: '👀 A boneca viu você se mexer! Voltou para a fase ', pergunta: 'Fase', certo: '✅ Certo! Pode seguir.', errou: '❌ Era ', chegou: '🏁 Você chegou à bandeira!', ajuda: '👉 Use as setas, WASD ou o analógico para andar.' },
    en: { chama: 'Red light, green light!', anda: '🟢 you can move', para: '🔴 STOP!', viu: '👀 The doll saw you move! Back to level ', pergunta: 'Level', certo: '✅ Correct! Keep going.', errou: '❌ It was ', chegou: '🏁 You reached the flag!', ajuda: '👉 Use the arrows, WASD or the stick to move.' },
    es: { chama: '¡Luz roja, luz verde!', anda: '🟢 puedes avanzar', para: '🔴 ¡ALTO!', viu: '👀 ¡La muñeca te vio moverte! Volviste a la fase ', pergunta: 'Fase', certo: '✅ ¡Correcto! Sigue.', errou: '❌ Era ', chegou: '🏁 ¡Llegaste a la bandera!', ajuda: '👉 Usa las flechas, WASD o el joystick para moverte.' }
  };

  /* matérias do banco e a língua de cada uma: 10 = Inglês, 14 = Espanhol, as demais = português */
  var MAT = [
    { sel: 'ANO', idi: 'pt' }, { sel: 10, idi: 'en' }, { sel: 14, idi: 'es' },
    { sel: 11, idi: 'pt' }, { sel: 12, idi: 'pt' }, { sel: 13, idi: 'pt' }, { sel: 15, idi: 'pt' }
  ];

  function rngS(s) { var a = (s >>> 0) || 1; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hsh(s) { var h = 0; s = String(s); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; }

  function criar(api) {
    api = api || {};
    var K = window.RBX_QZKIT, QZ = window.RBX_QZ;
    if (!K || !window.THREE || !QZ) { try { api.say('Batatinha: carregando…', 1800); } catch (e) {} if (api.onClose) api.onClose(); return; }
    var T = THREE, wrap = K.wrap(), fechado = false, ANO = api.ANO || 6;
    wrap.classList.add('bfw');
    var av = api.avatarColors || { skin: '#ffcc99', shirt: '#2563eb', pants: '#1e3a8a', hair: '#3f2a14' };
    var O = K.obby(wrap, { cores: av, ceu: 0xbfe3ff, semHiper: true, velocidade: 6, pernas: true, extraControles: true });
    if (!O) { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); if (api.onClose) api.onClose(); return; }

    var msg = K.msg(wrap), hud = K.hud(wrap);
    K.btnFechar(wrap, fechar);
    function onEsc(e) { if (e.key === 'Escape') fechar(); }
    window.addEventListener('keydown', onEsc);
    function fechar() {
      if (fechado) return; fechado = true;
      if (lobby) try { lobby.fechar(); } catch (e) {} if (rankT) clearInterval(rankT); if (S) try { S.parar(); } catch (e) {} try { O.fantasmas([]); } catch (e) {}
      window.removeEventListener('keydown', onEsc);
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      if (api.onClose) api.onClose();
    }

    /* ---------- cenário: pista com marcas de fase ---------- */
    O.plat({ x: 0, y: 0, z: -L / 2 + 3, w: 6, d: L + 6, h: .6, cor: 0xd6b48a });
    for (var k = 0; k <= NF; k++) {
      O.plat({ x: 0, y: 0, z: -k * LF, w: 6, d: .5, h: .05, cor: k === NF ? 0xfacc15 : 0x38bdf8 });
    }
    O.plat({ x: 0, y: -.3, z: -L - 8, w: 40, d: 12, h: .6, cor: 0x84cc16 });
    O.bandeira(0, 0, -L - 1, 0xfacc15);

    /* ---------- boneca ---------- */
    var boneca = new T.Group();
    var corpo = new T.Mesh(new T.BoxGeometry(1.6, 3.2, 1.2), new T.MeshLambertMaterial({ color: 0xf472b6 }));
    corpo.position.y = 1.6; boneca.add(corpo);
    var cab = new T.Mesh(new T.BoxGeometry(1.1, 1.1, 1.1), new T.MeshLambertMaterial({ color: 0xfde68a }));
    cab.position.y = 3.7; boneca.add(cab);
    var olho = new T.Mesh(new T.BoxGeometry(.9, .2, .05), new T.MeshLambertMaterial({ color: 0x111111 }));
    olho.position.set(0, 3.75, .58); boneca.add(olho);
    boneca.position.set(0, 0, -L - 6);
    O.scene.add(boneca);
    var luz = new T.Mesh(new T.SphereGeometry(.35, 12, 12), new T.MeshBasicMaterial({ color: 0x22c55e }));
    luz.position.set(0, 5.2, 0); boneca.add(luz);

    /* ---------- estado ---------- */
    var G = { cur: 0, vista: 0, erros: 0, fase: 'verde', tm: 0, idi: 'pt', travado: false, fim: false, perguntando: false, graca: 0, t0: 0 };
    var LV = null, S = null, lobby = null, rankT = 0, sched = null, accEnv = 0, fimEl = null;   /* 👥 LV = largada da turma: todos veem a boneca virar no MESMO instante */
    window.__bfTest = function () { return { O: O, G: G, boneca: boneca }; };   /* só leitura: teste sintético */
    var anterior = { x: null, z: null };
    function tempoVerde() { return 2.5 + Math.random() * 2; }
    function tempoVermelho() { return 2 + Math.random() * 1.2; }
    G.tm = tempoVerde();
    /* 🕒 agenda da boneca (modo turma): a mesma sequência verde/vermelho para todos (semente da largada) e medida pelo relógio do servidor, não pelos quadros de cada aparelho */
    function montaAgenda(seed) {
      var R = rngS(seed * 7919 + 13), ev = [], t = 3;   /* começa verde por 3 s para todos */
      ev.push({ t: 0, f: 'verde' });
      for (var i = 0; i < 400; i++) { ev.push({ t: t, f: 'vermelho' }); t += 2 + R() * 1.2; ev.push({ t: t, f: 'verde' }); t += 2.5 + R() * 2; }
      return ev;
    }
    function faseEm(ts) { var f = 'verde'; for (var i = 0; i < sched.length; i++) { if (sched[i].t <= ts) f = sched[i].f; else break; } return f; }
    boneca.rotation.y = GRAU;   /* de costas: pode andar */

    function txt() { return FRASE[G.idi]; }

    function vira(de) {
      G.fase = de;
      boneca.rotation.y = de === 'vermelho' ? 0 : GRAU;
      luz.material.color.set(de === 'vermelho' ? 0xef4444 : 0x22c55e);
      if (!LV) G.tm = de === 'vermelho' ? tempoVermelho() : tempoVerde();
      if (de === 'vermelho') G.graca = Math.max(G.graca, .45);   /* tempo de reação: ninguém é visto por atraso de rede */
      msg(txt().chama + ' ' + (de === 'vermelho' ? txt().para : txt().anda));
    }

    function voltarFases() {
      var alvo = Math.max(0, G.cur - 2);
      G.cur = alvo;
      O.spawn(0, 1, -alvo * LF + 2);
      G.vista++;
      msg(txt().viu + (alvo + 1) + '.');
      K.beep && K.beep(200, .2, 'sawtooth', .05);
    }

    /* ---------- pergunta da fase ---------- */
    var RQ = null;   /* sorteio da pergunta: igual para a turma (por fase e tentativa) */
    function escolheMateria() {
      var m = MAT[Math.floor((RQ ? RQ() : Math.random()) * MAT.length)];
      return { sel: m.sel === 'ANO' ? ((ANO >= 6 && ANO <= 9) ? ANO : 7) : m.sel, idi: m.idi };
    }

    function pergunta() {
      RQ = LV ? rngS(LV.seed * 31 + G.cur * 17 + G.erros * 5) : null; var mt = escolheMateria(), R = QZ.rng(LV ? ((LV.seed * 131 + G.cur * 17 + G.erros * 5) >>> 0) : (Math.random() * 4e9) >>> 0), q = QZ.porMateria(mt.sel, Math.min(5, 1 + G.cur), R);
      G.idi = mt.idi;
      var al = (QZ.alts(q, 4, R) || []).map(String);
      if (al.indexOf(String(q.a)) < 0) al[0] = String(q.a);
      al = al.slice(0, 4);
      var RO = LV ? rngS(LV.seed * 17 + G.cur * 13 + G.erros * 3) : null, ordem = al.slice().sort(function () { return (RO ? RO() : Math.random()) - .5; });
      var box = document.createElement('div');
      box.className = 'qzl';
      box.innerHTML = '<div class="box"><div style="font-weight:800">🥔 ' + txt().pergunta + ' ' + (G.cur + 1) + '/' + NF + '</div><h3 style="margin:6px 0">' + String(q.q) + '</h3>' +
        '<div class="row" style="flex-wrap:wrap;gap:8px">' + ordem.map(function (t) { return '<button class="k" data-v="' + t.replace(/"/g, '&quot;') + '">' + t + '</button>'; }).join('') + '</div><p class="fb" style="min-height:1.4em"></p></div>';
      wrap.appendChild(box);
      O.pausar(true);
      box.addEventListener('click', function (e) {
        var b = e.target.closest('[data-v]'); if (!b || G.travado) return;
        G.travado = true;
        var ok = b.getAttribute('data-v') === String(q.a);
        b.style.background = ok ? '#16a34a' : '#dc2626';
        box.querySelector('.fb').textContent = ok ? txt().certo : txt().errou + q.a;
        setTimeout(function () {
          if (box.parentNode) box.parentNode.removeChild(box);
          G.travado = false; G.graca = .8;   /* ao voltar da pergunta a boneca pode estar de frente: dá um tempinho */
          if (ok) {
            G.cur++;
            if (G.cur >= NF) { acaba(); return; }
            O.pausar(false);
          } else {
            G.erros++;
            pergunta();
          }
        }, ok ? 800 : 1400);
      });
    }

    function acaba() {
      G.fim = true; O.pausar(true);
      msg(txt().chegou + ' Quedas: ' + G.vista + ' · erros: ' + G.erros);
      try { api.gain(20, 2); } catch (e) {}
      if (LV && S) {   /* 🏁 classificação da turma */
        var seg = Math.round((S.agora() - LV.inicio) / 1000); S.set({ s: 'fim', v: seg });
        fimEl = document.createElement('div'); fimEl.className = 'qzl';
        fimEl.innerHTML = '<div class="box"><h2>🏁 Você chegou à bandeira!</h2><p>Quedas: ' + G.vista + ' · erros: ' + G.erros + '</p><div class="rk"></div><div class="row"><button class="g">Sair</button></div></div>';
        wrap.appendChild(fimEl);
        if (K.rankFim) rankT = K.rankFim(S, fimEl.querySelector('.rk'));
        fimEl.querySelector('button').onclick = fechar;
      } else setTimeout(fechar, 2600);
    }

    /* ---------- loop ---------- */
    O.loop(function (dt) {
      if (fechado || G.fim) return;
      var P = O.P;
      hud([G.fase === 'vermelho' ? txt().para : txt().anda, '🥔 ' + (G.cur + 1) + '/' + NF, '👀 ' + G.vista]);

      if (G.graca > 0) G.graca -= dt;
      if (LV && sched) {   /* modo turma: fase pelo relógio do servidor */
        var f = faseEm(Math.max(0, (S.agora() - LV.inicio) / 1000));
        if (f !== G.fase) vira(f);
      } else { G.tm -= dt; if (G.tm <= 0) vira(G.fase === 'verde' ? 'vermelho' : 'verde'); }

      /* movimento durante o vermelho = visto */
      if (G.fase === 'vermelho' && anterior.x !== null && G.graca <= 0) {
        var mov = Math.abs(P.x - anterior.x) + Math.abs(P.z - anterior.z);
        if (mov > .06) { voltarFases(); if (LV) G.graca = 1; else vira('verde'); }
      }
      anterior.x = P.x; anterior.z = P.z;

      /* chegou ao fim de uma fase: pergunta */
      if (!G.travado && !G.perguntando && G.cur < NF && P.z < -(G.cur + 1) * LF + 1) {
        G.perguntando = true;
        pergunta();
      }
      if (G.perguntando && !wrap.querySelector('.qzl')) G.perguntando = false;
      if (LV && S) {   /* 👥 envia minha posição e mostra os colegas na pista */
        accEnv += dt; if (accEnv > .5) { accEnv = 0; S.set({ p: Math.max(0, Math.round(-P.z * 10)), v: G.cur, s: G.fim ? 'fim' : 'jog' }); }
        var lst = [];
        S.outros().forEach(function (x, i) { if (x.s === 'fim') return; lst.push({ id: x.id, nome: x.n, x: ((hsh(x.id) % 7) - 3) * .6, y: 0, z: -(+x.p || 0) / 10, i: i }); });
        try { O.fantasmas(lst); } catch (e) {}
        hud([G.fase === 'vermelho' ? txt().para : txt().anda, '🥔 ' + (G.cur + 1) + '/' + NF, '👀 ' + G.vista, '👥 ' + (S.outros().length + 1)]);
      }
    });

    /* começo: com login da turma → largada sincronizada (lobby); sem login → jogo solo como antes */
    function comecar(info) {
      lobby = null; LV = info || null;
      if (LV) { S = LV.sala; sched = montaAgenda(LV.seed); S.set({ p: 0, v: 0, s: 'jog' }); G.fase = 'verde'; boneca.rotation.y = GRAU; luz.material.color.set(0x22c55e); }
      G.t0 = Date.now();
      O.spawn(0, 1, 2); O.pausar(false);
      msg(FRASE.pt.chama + ' ' + FRASE.pt.ajuda);
      setTimeout(function () { if (!fechado) msg(FRASE.pt.ajuda); }, 3000);
    }
    var lg = String(window.RBX_LOGIN || ''), vivo = !!(window.EDU_ENDPOINT && /^[A-Za-z0-9]{3,12}$/.test(lg) && lg !== 'mestre' && K.lobby);
    if (vivo) {
      O.spawn(0, 1, 2); O.pausar(true);
      lobby = K.lobby(wrap, { jogo: 'bf' + ANO, titulo: 'Batatinha Frita · largada da turma', minimo: 2, soloTxt: '▶ Jogar sozinho',
        onSolo: function () { comecar(); }, onSair: function () { fechar(); }, onLargada: function (info) { comecar(info); } });
    } else comecar();
    return {};
  }

  J.batatinha = {
    nome: 'Batatinha Frita 1, 2, 3 🥔', icone: '🥔', servidor: true,
    desc: 'Ande quando a boneca estiver de costas. Se ela virar e você se mexer, volta duas fases! Responda para avançar.',
    start: criar
  };
})();
