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
    var G = { cur: 0, vista: 0, erros: 0, fase: 'verde', tm: 0, idi: 'pt', travado: false, fim: false, perguntando: false };
    window.__bfTest = function () { return { O: O, G: G, boneca: boneca }; };   /* só leitura: teste sintético */
    var anterior = { x: null, z: null };
    function tempoVerde() { return 2.5 + Math.random() * 2; }
    function tempoVermelho() { return 2 + Math.random() * 1.2; }
    G.tm = tempoVerde();
    boneca.rotation.y = GRAU;   /* de costas: pode andar */

    function txt() { return FRASE[G.idi]; }

    function vira(de) {
      G.fase = de;
      boneca.rotation.y = de === 'vermelho' ? 0 : GRAU;
      luz.material.color.set(de === 'vermelho' ? 0xef4444 : 0x22c55e);
      G.tm = de === 'vermelho' ? tempoVermelho() : tempoVerde();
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
    function escolheMateria() {
      var m = MAT[Math.floor(Math.random() * MAT.length)];
      return { sel: m.sel === 'ANO' ? ((ANO >= 6 && ANO <= 9) ? ANO : 7) : m.sel, idi: m.idi };
    }

    function pergunta() {
      var mt = escolheMateria(), R = QZ.rng((Math.random() * 4e9) >>> 0), q = QZ.porMateria(mt.sel, Math.min(5, 1 + G.cur), R);
      G.idi = mt.idi;
      var al = (QZ.alts(q, 4, R) || []).map(String);
      if (al.indexOf(String(q.a)) < 0) al[0] = String(q.a);
      al = al.slice(0, 4);
      var ordem = al.slice().sort(function () { return Math.random() - .5; });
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
          G.travado = false;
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
      setTimeout(fechar, 2600);
    }

    /* ---------- loop ---------- */
    O.loop(function (dt) {
      if (fechado || G.fim) return;
      var P = O.P;
      hud([G.fase === 'vermelho' ? txt().para : txt().anda, '🥔 ' + (G.cur + 1) + '/' + NF, '👀 ' + G.vista]);

      G.tm -= dt;
      if (G.tm <= 0) vira(G.fase === 'verde' ? 'vermelho' : 'verde');

      /* movimento durante o vermelho = visto */
      if (G.fase === 'vermelho' && anterior.x !== null) {
        var mov = Math.abs(P.x - anterior.x) + Math.abs(P.z - anterior.z);
        if (mov > .06) { voltarFases(); vira('verde'); }
      }
      anterior.x = P.x; anterior.z = P.z;

      /* chegou ao fim de uma fase: pergunta */
      if (!G.travado && !G.perguntando && G.cur < NF && P.z < -(G.cur + 1) * LF + 1) {
        G.perguntando = true;
        pergunta();
      }
      if (G.perguntando && !wrap.querySelector('.qzl')) G.perguntando = false;
    });

    /* começo */
    O.spawn(0, 1, 2);
    msg(FRASE.pt.chama + ' ' + FRASE.pt.ajuda);
    setTimeout(function () { if (!fechado) msg(FRASE.pt.ajuda); }, 3000);
    return {};
  }

  J.batatinha = {
    nome: 'Batatinha Frita 1, 2, 3 🥔', icone: '🥔', servidor: true,
    desc: 'Ande quando a boneca estiver de costas. Se ela virar e você se mexer, volta duas fases! Responda para avançar.',
    start: criar
  };
})();
