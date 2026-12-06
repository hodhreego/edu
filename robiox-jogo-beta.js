/* RobIox — servidores BETA (versões simples, sem gráficos pesados) das 10 ideias que estavam "Em breve".
   Cada jogo é um quiz temático sobre um motor comum (caixa .qzl do quiz-kit). Mostram "🧪 BETA" no menu e na tela. */
(function () {
  var J = window.RBX_JOGOS = window.RBX_JOGOS || {};
  function R(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[R(a.length)]; }
  function sh(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function rep(s, n) { var o = ''; for (var i = 0; i < n; i++) o += s; return o; }
  function money(v) { v = Math.round(v * 100) / 100; return 'R$ ' + (v % 1 ? v.toFixed(2) : v).toString().replace('.', ','); }
  function opcoes(certo, perto) {   /* 4 números diferentes; o certo vem primeiro */
    var s = {}, out = [certo], t = 0; s[certo] = 1;
    while (out.length < 4 && t++ < 60) { var v = certo + perto[R(perto.length)]; if (v > 0 && !s[v]) { s[v] = 1; out.push(v); } }
    while (out.length < 4) { var w = certo + out.length * 7; out.push(w); }
    return out;
  }
  function tq(a) { return { txt: a[0], opts: [a[1], a[2], a[3], a[4]], ans: 0, tema: 'História e Ciências' }; }
  var TRIV = [
    ['Quem proclamou a Independência do Brasil, em 1822?', 'Dom Pedro I', 'Tiradentes', 'Getúlio Vargas', 'Deodoro da Fonseca'],
    ['Em que ano foi assinada a Lei Áurea?', '1888', '1822', '1889', '1930'],
    ['Qual planeta é o mais próximo do Sol?', 'Mercúrio', 'Vênus', 'Marte', 'Terra'],
    ['Qual gás as plantas absorvem na fotossíntese?', 'Gás carbônico', 'Oxigênio', 'Nitrogênio', 'Hélio'],
    ['Quem chegou ao Brasil em 1500?', 'Pedro Álvares Cabral', 'Cristóvão Colombo', 'Dom João VI', 'Américo Vespúcio'],
    ['A República do Brasil foi proclamada em...', '1889', '1822', '1500', '1945'],
    ['Qual órgão bombeia o sangue pelo corpo?', 'Coração', 'Pulmão', 'Fígado', 'Rim'],
    ['A água ferve a quantos °C ao nível do mar?', '100 °C', '50 °C', '0 °C', '200 °C'],
    ['Qual é o maior oceano da Terra?', 'Pacífico', 'Atlântico', 'Índico', 'Ártico'],
    ['A Terra gira em torno de qual astro?', 'Sol', 'Lua', 'Marte', 'Júpiter'],
    ['Qual povo construiu as pirâmides de Gizé?', 'Egípcios', 'Romanos', 'Gregos', 'Maias'],
    ['Quem pintou a Mona Lisa?', 'Leonardo da Vinci', 'Michelangelo', 'Picasso', 'Van Gogh'],
    ['Qual camada da atmosfera nos protege dos raios UV?', 'Camada de ozônio', 'Troposfera', 'Exosfera', 'Ionosfera'],
    ['Em qual continente fica o Egito?', 'África', 'Ásia', 'Europa', 'América']
  ];
  var GEO = [
    ['Capital do Paraná?', 'Curitiba', 'Londrina', 'Maringá', 'Foz do Iguaçu'], ['Capital da Bahia?', 'Salvador', 'Recife', 'Fortaleza', 'Natal'],
    ['Capital do Amazonas?', 'Manaus', 'Belém', 'Porto Velho', 'Macapá'], ['Capital de Pernambuco?', 'Recife', 'Salvador', 'Maceió', 'João Pessoa'],
    ['Capital de Rondônia?', 'Porto Velho', 'Manaus', 'Rio Branco', 'Cuiabá'], ['Capital da França?', 'Paris', 'Lyon', 'Marselha', 'Bruxelas'],
    ['Capital do Japão?', 'Tóquio', 'Kyoto', 'Osaka', 'Seul'], ['Capital da Argentina?', 'Buenos Aires', 'Córdoba', 'Montevidéu', 'Santiago'],
    ['Capital do Canadá?', 'Ottawa', 'Toronto', 'Vancouver', 'Montreal'], ['Capital do Egito?', 'Cairo', 'Alexandria', 'Luxor', 'Túnis'],
    ['Capital da Itália?', 'Roma', 'Milão', 'Veneza', 'Nápoles'], ['Capital da Austrália?', 'Camberra', 'Sydney', 'Melbourne', 'Perth'],
    ['Capital de Portugal?', 'Lisboa', 'Porto', 'Madri', 'Faro'], ['Capital do Chile?', 'Santiago', 'Lima', 'Bogotá', 'Quito'],
    ['Capital do Peru?', 'Lima', 'Cusco', 'La Paz', 'Quito'], ['Capital do Brasil?', 'Brasília', 'Rio de Janeiro', 'São Paulo', 'Salvador']
  ];
  var ORT = [['exceção', 'excessão'], ['privilégio', 'previlégio'], ['beneficente', 'beneficiente'], ['discussão', 'discução'], ['necessário', 'necesário'], ['excursão', 'excurssão'], ['ansioso', 'ancioso'], ['pesquisa', 'pesquiza']];

  /* ---------- motor comum ---------- */
  function criar(def) {
    return function (api) {
      api = api || {}; var K = window.RBX_QZKIT;
      if (!K) { try { api.say('Carregando…', 1600); } catch (e) {} if (api.onClose) api.onClose(); return; }
      var wrap = K.wrap(), fechado = false, el = document.createElement('div');
      el.className = 'qzl'; el.innerHTML = '<div class="box"></div>'; wrap.appendChild(el);
      var box = el.firstChild;
      function fechar() { if (fechado) return; fechado = true; window.removeEventListener('keydown', onEsc); if (wrap.parentNode) wrap.parentNode.removeChild(wrap); if (api.onClose) api.onClose(); }
      function onEsc(e) { if (e.key === 'Escape') fechar(); }
      window.addEventListener('keydown', onEsc); K.btnFechar(wrap, fechar);
      var C = { api: api, ano: api.ANO || 6, pick: null, act: null, erros: 0, acertos: 0, K: K, fechou: function () { return fechado; } };
      box.addEventListener('click', function (e) {
        var b = e.target.closest('[data-i]'); if (b && C.pick) { C.pick(+b.dataset.i, b); return; }
        var a = e.target.closest('[data-a]'); if (a && C.act) C.act(a.dataset.a, a);
      });
      C.tela = function (h) { C.pick = null; box.innerHTML = h; };
      C.log = function (q, a, ok, tema) { try { api.log({ q: String(q).replace(/<[^>]*>/g, ''), a: String(a), topic: tema || def.tema, tier: 1 }, ok, 1); } catch (e) {} };
      C.perg = function (topo, q, cb) {
        var os = sh(q.opts.map(function (t, i) { return { t: t, ok: i === q.ans }; }));
        C.tela('<div style="font-weight:800;margin-bottom:6px">' + topo + '</div><h3 style="margin:6px 0">' + q.txt + '</h3>' + (q.vis || '') +
          '<div class="row" style="flex-wrap:wrap;gap:8px">' + os.map(function (o, i) { return '<button class="k" data-i="' + i + '" style="min-width:110px">' + o.t + '</button>'; }).join('') + '</div><p class="fb" style="min-height:1.6em;margin:8px 0 0"></p>');
        C.pick = function (i, b) {
          C.pick = null; var ok = os[i].ok, bs = box.querySelectorAll('[data-i]');
          for (var k = 0; k < bs.length; k++) if (os[k].ok) bs[k].style.background = '#16a34a';
          if (!ok) b.style.background = '#dc2626';
          var d = ok ? (q.dicaOk || q.dica) : (q.dicaErr || q.dica);
          box.querySelector('.fb').innerHTML = (ok ? '✅ Certo! ' : '❌ Era <b>' + q.opts[q.ans] + '</b>. ') + (d || '');
          if (ok) C.acertos++; else C.erros++;
          C.log(q.txt, q.opts[q.ans], ok, q.tema);
          K.beep(ok ? 880 : 220, .1, ok ? 'triangle' : 'sawtooth', .04);
          setTimeout(function () { if (!fechado) cb(ok); }, ok ? 900 : 1900);
        };
      };
      C.fim = function (ganhou, texto, xp, co) {
        var est = C.erros <= 1 ? 3 : C.erros <= 4 ? 2 : 1;
        if (ganhou) { try { api.gain(xp || 10, co || 0); } catch (e) {} }
        C.tela('<h2>' + (ganhou ? '🏆 Muito bem!' : '😅 Quase lá!') + '</h2><p style="font-size:28px;margin:2px 0">' + (ganhou ? rep('⭐', est) + rep('☆', 3 - est) : '') + '</p>' + (texto || '') +
          '<p style="font-size:12px;opacity:.75">🧪 Servidor BETA: conte ao professor o que achou!</p><div class="row"><button class="g" data-a="j">🔁 Jogar de novo</button><button data-a="s">🚪 Sair</button></div>');
        C.act = function (a) { if (a === 's') fechar(); else comecar(); };
      };
      function comecar() { C.erros = 0; C.acertos = 0; def.jogar(C); }
      C.tela('<h2>' + def.icone + ' ' + def.titulo + ' <small style="background:#f59e0b;color:#fff;border-radius:6px;padding:1px 6px;font-size:12px">🧪 BETA</small></h2><p>' + def.intro + '</p><div class="row"><button class="g" data-a="j">▶ Jogar</button><button data-a="s">🚪 Sair</button></div><p style="font-size:12px;opacity:.75">Versão de teste simples: pode mudar e ter erros.</p>');
      C.act = function (a) { if (a === 's') fechar(); else comecar(); };
    };
  }
  function reg(id, nome, icone, titulo, desc, intro, tema, jogar) {
    J[id] = { nome: nome, icone: icone, servidor: true, desc: '🧪 BETA · ' + desc, start: criar({ titulo: titulo, icone: icone, intro: intro, tema: tema, jogar: jogar }) };
  }

  /* 1 ───────── Restaurante da Tabuada */
  reg('restaurante', 'Restaurante da Tabuada 🍽️', '🍽️', 'Restaurante da Tabuada', 'Anote o pedido, some a conta e dê o troco com o dinheiro do real.',
    'Atenda 8 clientes: calcule a conta do pedido e depois o troco. Cada acerto rende gorjeta!', 'Tabuada e dinheiro', function (C) {
      var n = 0, gorj = 0;
      (function cliente() {
        if (n >= 8) return C.fim(C.erros <= 5, '<p>Gorjetas: <b>' + money(gorj) + '</b></p>', 15, C.erros <= 5 ? 2 : 0);
        n++; var a = 2 + R(4), p = pick([6, 8, 9, 12, 15]), b = 1 + R(4), q = pick([3, 4, 5, 7]), total = a * p + b * q, topo = '🍽️ Cliente ' + n + '/8 · gorjetas ' + money(gorj);
        C.perg(topo, { txt: 'Pedido: ' + a + '× 🍕 pizza (' + money(p) + ') + ' + b + '× 🥤 suco (' + money(q) + '). Quanto é a conta?', opts: opcoes(total, [-q, q, -p, p, 10, -10]).map(money), ans: 0, tema: 'Tabuada e dinheiro' }, function (ok1) {
          if (ok1) gorj += 2; var pay = Math.ceil((total + 1) / 10) * 10 + pick([0, 10]);
          C.perg(topo, { txt: 'O cliente pagou com ' + money(pay) + '. Qual é o troco?', opts: opcoes(pay - total, [-1, 1, -5, 5, 10, -10]).map(money), ans: 0, tema: 'Tabuada e dinheiro' }, function (ok2) { if (ok2) gorj += 3; cliente(); });
        });
      })();
    });

  /* 2 ───────── Defesa da Torre */
  reg('torre', 'Defesa da Torre: Tabuada e Ortografia 🏰', '🏰', 'Defesa da Torre', 'Responda certo para lançar flechas e segurar a invasão de monstros.',
    'Cada resposta certa derrota um monstro 👾. Cada erro faz a torre perder um coração. Derrote 8 monstros!', 'Tabuada e ortografia', function (C) {
      var vidas = 3, mortos = 0, ALVO = 8;
      (function turno() {
        if (vidas <= 0) return C.fim(false, '<p>Monstros derrotados: ' + mortos + '/' + ALVO + '</p>');
        if (mortos >= ALVO) return C.fim(true, '<p>A torre resistiu! 👾×' + mortos + '</p>', 15, 2);
        var topo = '🏰 ' + rep('❤️', vidas) + ' &nbsp; ' + rep('👾', ALVO - mortos), q;
        if (R(10) < 7) { var a = 2 + R(8), b = 2 + R(8); q = { txt: a + ' × ' + b + ' = ?', opts: opcoes(a * b, [-a, a, -b, b, 10, -10]).map(String), ans: 0, tema: 'Tabuada' }; }
        else { var w = pick(ORT); q = { txt: 'Qual palavra está escrita certa?', opts: [w[0], w[1]], ans: 0, tema: 'Ortografia' }; }
        q.dicaOk = '🏹 A flecha acertou o monstro!'; q.dicaErr = '👾 O monstro chegou perto da torre!';
        C.perg(topo, q, function (ok) { if (ok) mortos++; else vidas--; turno(); });
      })();
    });

  /* 3 ───────── Detetive da Cidade */
  reg('detetive', 'Detetive da Cidade 🕵️', '🕵️', 'Detetive da Cidade', 'Pistas de História e Ciências levam ao culpado.',
    'Responda 4 perguntas de História e Ciências: cada acerto revela uma pista sobre o culpado. No fim, aponte quem foi!', 'História e Ciências', function (C) {
      var ATR = [['de chapéu', 'sem chapéu'], ['de óculos', 'sem óculos'], ['de camisa vermelha', 'de camisa azul'], ['com barba', 'sem barba']];
      var todos = []; for (var m = 0; m < 16; m++) todos.push([m & 1, (m >> 1) & 1, (m >> 2) & 1, (m >> 3) & 1]);
      var nomes = sh(['Ana', 'Bruno', 'Carla', 'Davi', 'Elisa', 'Fábio', 'Gina', 'Hugo']).slice(0, 5);
      var sus = sh(todos).slice(0, 5).map(function (c, i) { return { nome: nomes[i], c: c }; }), culp = pick(sus), banco = sh(TRIV), reveladas = [], k = 0;
      function desc(s) { return ATR.map(function (a, i) { return a[s.c[i] ? 0 : 1]; }).join(', '); }
      function pistas() { return reveladas.length ? '🔎 Pistas: ' + reveladas.map(function (i) { return 'o culpado estava <b>' + ATR[i][culp.c[i] ? 0 : 1] + '</b>'; }).join('; ') : '🔎 Nenhuma pista ainda.'; }
      (function pergunta() {
        if (k >= 4) {
          C.tela('<h2>🕵️ Quem foi?</h2><p style="font-size:13px">' + pistas() + '</p><div style="display:flex;flex-direction:column;gap:6px">' + sus.map(function (s, i) { return '<button class="k" data-i="' + i + '" style="text-align:left"><b>' + s.nome + '</b> — ' + desc(s) + '</button>'; }).join('') + '</div>');
          C.pick = function (i) { var ok = sus[i] === culp; C.log('Detetive: quem é o culpado?', culp.nome, ok, 'Dedução'); if (!ok) C.erros += 2; C.fim(ok, '<p>' + (ok ? '🎉 Você prendeu o culpado: ' : 'O culpado era ') + '<b>' + culp.nome + '</b> (' + desc(culp) + ').</p>', 15, 2); };
          return;
        }
        var q = tq(banco[k]), idx = k; q.dicaOk = '🔎 Pista revelada!'; q.dicaErr = 'Sem pista dessa vez.';
        C.perg('🕵️ Pergunta ' + (k + 1) + '/4 · ' + pistas(), q, function (ok) { if (ok) reveladas.push(idx); k++; pergunta(); });
      })();
    });

  /* 4 ───────── Batalha Naval Cartesiana */
  reg('naval', 'Batalha Naval Cartesiana ⚓', '⚓', 'Batalha Naval Cartesiana', 'Acerte os navios usando coordenadas do plano cartesiano.',
    'Toque no ponto (x, y) pedido para atirar: x é a coluna (horizontal) e y é a linha (vertical). Afunde 5 navios com até 18 tiros!', 'Plano cartesiano', function (C) {
      var N = 7, H = 3, navios = {}, afund = 0, tiros = 0, MAX = 18, vis = {}, msg = '';
      while (Object.keys(navios).length < 5) navios[(R(N) - H) + ',' + (R(N) - H)] = 1;
      function grade() {
        var h = '<table style="border-collapse:collapse;margin:6px auto">', x, y;
        for (y = H; y >= -H; y--) { h += '<tr><td style="font-size:11px;padding-right:4px">' + y + '</td>'; for (x = -H; x <= H; x++) { var k = x + ',' + y, s = vis[k] || '', id = (x + H) * 10 + (y + H); h += '<td><button data-i="' + id + '" style="width:34px;height:32px;margin:1px;border-radius:6px;border:1px solid #334155;background:' + (s === 'h' ? '#ef4444' : s === 'm' ? '#93c5fd' : (x === 0 || y === 0 ? '#e2e8f0' : '#f8fafc')) + '">' + (s === 'h' ? '💥' : s === 'm' ? '•' : '') + '</button></td>'; } h += '</tr>'; }
        h += '<tr><td></td>'; for (x = -H; x <= H; x++) h += '<td style="font-size:11px">' + x + '</td>'; return h + '</tr></table>';
      }
      (function turno() {
        if (afund >= 5) return C.fim(true, '<p>Frota inimiga afundada em ' + tiros + ' tiros!</p>', 15, 2);
        if (tiros >= MAX) return C.fim(false, '<p>Acabaram os tiros: ' + afund + '/5 navios.</p>');
        var livres = [], vivos = [], x, y;
        for (x = -H; x <= H; x++) for (y = -H; y <= H; y++) { var k = x + ',' + y; if (!vis[k]) { livres.push([x, y]); if (navios[k]) vivos.push([x, y]); } }
        var al = (vivos.length && R(10) < 6) ? pick(vivos) : pick(livres);
        C.tela('<div style="font-weight:800">⚓ Navios: ' + afund + '/5 · Tiros: ' + tiros + '/' + MAX + '</div><h3 style="margin:4px 0">Atire em <b>(' + al[0] + ', ' + al[1] + ')</b></h3><div style="min-height:1.4em">' + msg + '</div>' + grade());
        C.pick = function (id) {
          C.pick = null; var cx = Math.floor(id / 10) - H, cy = id % 10 - H, k = cx + ',' + cy;
          if (vis[k]) { turno(); return; }
          if (cx === al[0] && cy === al[1]) { tiros++; var hit = !!navios[k]; vis[k] = hit ? 'h' : 'm'; if (hit) afund++; C.acertos++; msg = hit ? '💥 Acertou um navio!' : '💧 Água.'; C.log('Atire em (' + al[0] + ', ' + al[1] + ')', 'x=' + al[0] + ', y=' + al[1], true, 'Plano cartesiano'); }
          else { tiros++; C.erros++; msg = '❌ Essa casa é (' + cx + ', ' + cy + '). Lembre: primeiro x (horizontal), depois y (vertical).'; C.log('Atire em (' + al[0] + ', ' + al[1] + ')', 'x=' + al[0] + ', y=' + al[1], false, 'Plano cartesiano'); }
          C.K.beep(cx === al[0] && cy === al[1] ? 880 : 220, .08, 'triangle', .04); turno();
        };
      })();
    });

  /* 5 ───────── Tycoon da Educação Financeira */
  reg('tycoon', 'Tycoon da Educação Financeira 🏪', '🏪', 'Tycoon da Educação Financeira', 'Monte sua loja, controle caixa, lucro e juros com dinheiro do real.',
    'Gerencie sua loja por 10 dias: acerte as contas de lucro, desconto e juros para aumentar o caixa até a meta. Errar custa R$ 15!', 'Educação financeira', function (C) {
      var dia = 0, caixa = 100, META = 300, DIAS = 10;
      (function turno() {
        if (dia >= DIAS || caixa >= META) return C.fim(caixa >= META, '<p>Caixa final: <b>' + money(caixa) + '</b> (meta ' + money(META) + ')</p>', 20, caixa >= META ? 3 : 0);
        dia++; var t = R(3), q, ganho, topo = '🏪 Dia ' + dia + '/' + DIAS + ' · Caixa ' + money(caixa) + ' · meta ' + money(META);
        if (t === 0) { var c = pick([3, 4, 5, 6]), v = c + pick([2, 3, 4]), n = pick([10, 12, 15, 20]), l = (v - c) * n; ganho = l; q = { txt: 'Você comprou ' + n + ' produtos a ' + money(c) + ' cada e vendeu todos a ' + money(v) + ' cada. Qual foi o lucro?', opts: opcoes(l, [-n, n, -2 * n, 10, -10]).map(money), ans: 0 }; }
        else if (t === 1) { var p = pick([50, 80, 120, 200]), d = pick([10, 20, 25, 50]), np = p * (100 - d) / 100; ganho = p - np; q = { txt: 'Seu fornecedor deu ' + d + '% de desconto em um produto de ' + money(p) + '. Quanto você paga?', opts: opcoes(np, [-10, 10, -5, 5, p * d / 100]).map(money), ans: 0 }; }
        else { var cap = pick([200, 300, 400, 500]), tx = pick([2, 5, 10]), j = cap * tx / 100; ganho = j; q = { txt: 'Você aplicou ' + money(cap) + ' a juros simples de ' + tx + '% ao mês. Quanto rende em 1 mês?', opts: opcoes(j, [-tx, tx, -10, 10, -2 * tx]).map(money), ans: 0 }; }
        q.tema = 'Educação financeira'; ganho = Math.max(ganho, 12); q.dicaOk = '+' + money(ganho) + ' no caixa!'; q.dicaErr = '−R$ 15 no caixa.';
        C.perg(topo, q, function (ok) { if (ok) caixa += ganho; else caixa = Math.max(0, caixa - 15); turno(); });
      })();
    });

  /* 6 ───────── Explorador: Brasil e Mundo */
  reg('explorador', 'Explorador: Brasil e Mundo 🗺️', '🗺️', 'Explorador: Brasil e Mundo', 'Ache estados, capitais e países seguindo pelo mapa.',
    'Avance 10 paradas no mapa acertando capitais de estados e países. Você tem combustível para 4 erros!', 'Geografia', function (C) {
      var pos = 0, comb = 4, banco = sh(GEO), k = 0;
      (function turno() {
        if (pos >= 10) return C.fim(true, '<p>Você completou a expedição! 🏁</p>', 15, 2);
        if (comb <= 0) return C.fim(false, '<p>O combustível acabou na parada ' + pos + '/10.</p>');
        var q = { txt: banco[k % banco.length][0], opts: banco[k % banco.length].slice(1), ans: 0, tema: 'Geografia' }; k++;
        C.perg('🗺️ ' + rep('🟩', pos) + '🧭' + rep('⬜', 10 - pos) + '🏁 · ⛽ ' + comb, q, function (ok) { if (ok) pos++; else comb--; turno(); });
      })();
    });

  /* 7 ───────── Laboratório de Ciências */
  reg('laboratorio', 'Laboratório de Ciências 🧪', '🧪', 'Laboratório de Ciências', 'Misture, meça e descubra: experimentos virtuais passo a passo.',
    'Faça 8 experimentos: leia instrumentos, misture cores e identifique as mudanças de estado da matéria.', 'Ciências', function (C) {
      var CORES = [['azul + amarelo', 'verde'], ['vermelho + branco', 'rosa'], ['vermelho + amarelo', 'laranja'], ['azul + vermelho', 'roxo'], ['preto + branco', 'cinza']];
      var EST = [['Gelo derretendo', 'fusão'], ['Água fervendo', 'vaporização'], ['Vapor virando gotinhas', 'condensação'], ['Água virando gelo', 'solidificação']];
      function barra(pct, cor, un) { return '<div style="display:flex;align-items:flex-end;gap:8px;justify-content:center;margin:6px 0"><div style="width:44px;height:140px;border:3px solid #64748b;border-radius:0 0 12px 12px;position:relative;background:#f1f5f9;overflow:hidden"><div style="position:absolute;bottom:0;left:0;right:0;height:' + pct + '%;background:' + cor + '"></div></div><small>0 ' + un + '<br>⋮<br>100 ' + un + '</small></div>'; }
      var n = 0;
      (function passo() {
        if (n >= 8) return C.fim(C.erros <= 3, '<p>Experimentos certos: ' + C.acertos + '/8</p>', 15, C.erros <= 3 ? 2 : 0);
        n++; var t = R(4), q, topo = '🧪 Experimento ' + n + '/8';
        if (t === 0) { var v = 5 * (2 + R(17)); q = { txt: 'Qual é o volume de água no tubo?', vis: barra(v, '#38bdf8', 'mL'), opts: opcoes(v, [-10, 10, -5, 5, -15]).map(function (x) { return x + ' mL'; }), ans: 0 }; }
        else if (t === 1) { var g = 5 * (2 + R(17)); q = { txt: 'Que temperatura marca o termômetro?', vis: barra(g, '#ef4444', '°C'), opts: opcoes(g, [-10, 10, -5, 5, -15]).map(function (x) { return x + ' °C'; }), ans: 0 }; }
        else if (t === 2) { var c = pick(CORES); q = { txt: 'Misturando tinta ' + c[0] + ', qual cor aparece?', opts: [c[1]].concat(sh(CORES.filter(function (x) { return x !== c; })).slice(0, 3).map(function (x) { return x[1]; })), ans: 0 }; }
        else { var e = pick(EST); q = { txt: e[0] + ': como se chama essa mudança de estado?', opts: [e[1]].concat(sh(EST.filter(function (x) { return x !== e; })).map(function (x) { return x[1]; })), ans: 0 }; }
        q.tema = 'Ciências'; C.perg(topo, q, function () { passo(); });
      })();
    });

  /* 8 ───────── Aluno Professor */
  var EXPL = [
    ['Fotossíntese', 'As plantas usam luz, água e gás carbônico para produzir o seu alimento.', 'As plantas comem terra para crescer.', 'As plantas só respiram à noite e não precisam de luz.'],
    ['Fração 1/2', 'É a metade: um inteiro dividido em 2 partes iguais, pegando 1.', 'É dois inteiros juntos.', 'É 1 parte de um inteiro dividido em 3 partes.'],
    ['Independência do Brasil', 'Em 1822 o Brasil deixou de ser colônia de Portugal.', 'Em 1500 o Brasil virou república.', 'Foi quando a escravidão acabou, em 1888.'],
    ['Presente contínuo em inglês', 'Usa am/is/are + verbo com -ing para uma ação acontecendo agora.', 'Usa will + verbo para falar do passado.', 'Usa have + verbo com -ing para o futuro distante.'],
    ['Porcentagem', '50% é o mesmo que a metade.', '50% é o dobro do valor.', '50% é igual a 5.'],
    ['Estados da água', 'Gelo, água líquida e vapor são a mesma substância em estados diferentes.', 'Gelo e vapor são substâncias totalmente diferentes da água.', 'A água só existe no estado líquido.'],
    ['Plano cartesiano', 'No ponto (x, y), x é a posição na horizontal e y na vertical.', 'No ponto (x, y), y é a horizontal e x é a vertical.', 'O plano cartesiano só tem o eixo x.'],
    ['Juros simples', 'Juros = capital × taxa × tempo.', 'Juros = capital ÷ taxa.', 'Juros = taxa − tempo.']
  ];
  reg('alunoprof', 'Aluno Professor 🎓', '🎓', 'Aluno Professor', 'Explique o conteúdo para a turma e ganhe pontos quando acertarem.',
    'Você é o professor! Escolha a melhor explicação para cada conteúdo e veja como a turma reage. Acerte pelo menos 6 de 8.', 'Explicar o conteúdo', function (C) {
      var banco = sh(EXPL), k = 0;
      (function aula() {
        if (k >= 8) return C.fim(C.acertos >= 6, '<p>A turma entendeu ' + C.acertos + ' de 8 aulas.</p>', 15, C.acertos >= 6 ? 2 : 0);
        var e = banco[k++], q = { txt: 'Como você explica “' + e[0] + '” para a turma?', opts: [e[1], e[2], e[3]], ans: 0, tema: 'Explicar: ' + e[0], dicaOk: '🙂🙂🙂🙂🙂 A turma entendeu tudo!', dicaErr: '😕😕🤔😕🙂 A turma ficou confusa.' };
        C.perg('🎓 Aula ' + k + '/8 · acertos ' + C.acertos, q, function () { aula(); });
      })();
    });

  /* 9 ───────── Ponte de Vidro: outras matérias */
  reg('pontemix', 'Ponte de Vidro: outras matérias 🪟', '🪟', 'Ponte de Vidro: outras matérias', 'A ponte de vidro com Matemática, História, Ciências e Geografia.',
    'Em cada degrau há 2 placas de vidro: só a resposta certa aguenta! Errou? O vidro quebra e você volta ao checkpoint (a cada 4 degraus).', 'Matérias variadas', function (C) {
      var pos = 0, TOT = 12, quedas = 0, tri = sh(TRIV), geo = sh(GEO), i = 0;
      function nova() {
        var t = R(3), q; i++;
        if (t === 0) { var a = 3 + R(8), b = 3 + R(8), r = a * b; q = { txt: a + ' × ' + b + ' = ?', opts: [String(r), String(r + pick([-a, a, -b, b, 10]))], ans: 0, tema: 'Matemática' }; if (q.opts[0] === q.opts[1]) q.opts[1] = String(r + 11); }
        else if (t === 1) { var x = tri[i % tri.length]; q = { txt: x[0], opts: [x[1], x[2]], ans: 0, tema: 'História e Ciências' }; }
        else { var g = geo[i % geo.length]; q = { txt: g[0], opts: [g[1], g[2]], ans: 0, tema: 'Geografia' }; }
        return q;
      }
      (function degrau() {
        if (pos >= TOT) return C.fim(true, '<p>Você atravessou! Quedas: ' + quedas + '</p>', 15, 2);
        var q = nova(); q.dicaErr = '💥 O vidro quebrou!';
        C.perg('🌉 ' + rep('🟦', pos) + '🧍' + rep('⬜', TOT - pos) + '🏁 · quedas ' + quedas, q, function (ok) { if (ok) pos++; else { quedas++; pos = Math.floor(pos / 4) * 4; } degrau(); });
      })();
    });

  /* 10 ───────── Frases Embaralhadas */
  var FRS = ['I am reading a book now', 'She is going to travel tomorrow', 'They will play football on Sunday', 'We have many friends here', 'He does not like coffee', 'Can you help me please', 'My brother is taller than me', 'There are three apples on the table',
    'O gato está dormindo no sofá', 'Eu gosto de estudar matemática', 'A professora explicou a lição ontem', 'Nós vamos ao parque amanhã'];
  reg('frasesemb', 'Frases Embaralhadas 🧩', '🧩', 'Frases Embaralhadas', 'Corra pelas palavras e monte a frase na ordem certa.',
    'Toque nas palavras na ordem certa para montar 8 frases em inglês e português.', 'Ordem das palavras', function (C) {
      var banco = sh(FRS), k = 0;
      (function frase() {
        if (k >= 8) return C.fim(C.erros <= 8, '<p>Frases montadas: 8/8 · erros: ' + C.erros + '</p>', 15, C.erros <= 8 ? 2 : 0);
        if (C.erros >= 15) return C.fim(false, '<p>Muitos erros. Tente de novo!</p>');
        var f = banco[k++], pal = f.split(' '), emb = sh(pal.map(function (w, i) { return { w: w, i: i }; })), usado = {}, pos = 0, num = k;
        function desenha(msg) {
          C.tela('<div style="font-weight:800">🧩 Frase ' + num + '/8 · erros ' + C.erros + '</div><p style="min-height:2.2em;font-size:1.15em;margin:8px 0"><b>' + pal.slice(0, pos).join(' ') + '</b> ' + rep('▢ ', pal.length - pos) + '</p><div class="row" style="flex-wrap:wrap;gap:8px">' +
            emb.map(function (o, j) { return '<button class="k" data-i="' + j + '"' + (usado[j] ? ' disabled style="opacity:.3"' : '') + '>' + o.w + '</button>'; }).join('') + '</div><p style="min-height:1.4em">' + (msg || '') + '</p>');
          C.pick = function (j) {
            if (emb[j].w === pal[pos]) { usado[j] = 1; pos++; C.K.beep(880, .06, 'triangle', .04); if (pos >= pal.length) { C.acertos++; C.log('Monte a frase', f, true, 'Ordem das palavras'); C.tela('<h3>✅ ' + f + '</h3>'); setTimeout(function () { if (!C.fechou()) frase(); }, 900); } else desenha(); }
            else { C.erros++; C.K.beep(220, .1, 'sawtooth', .04); desenha('❌ Não é essa palavra agora.'); }
          };
        }
        desenha();
      })();
    });
  /* Ponte de Vidro: outras matérias — usa o motor da Ponte de Vidro com perguntas de todas as matérias do banco */
  J.pontemix = {
    nome: 'Ponte de Vidro: outras matérias 🪟', icone: '🪟', servidor: true,
    desc: 'Ponte de vidro com perguntas de todas as matérias do banco. Só a placa certa aguenta!',
    start: function (api) {
      api = api || {};
      window.RBX_PV_MIX = 1;
      var oc = api.onClose;
      api.onClose = function () { window.RBX_PV_MIX = 0; if (oc) oc(); };
      return J.pontevidro.start(api);
    }
  };
})();
