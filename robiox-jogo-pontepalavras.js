/* RobIox — PONTE DE PALAVRAS 🔤 (2 servidores)
   - pontepalavras : Inglês. Aparece a palavra em português; o aluno DIGITA em inglês. Cada letra certa vira uma tábua da ponte.
                     Vocabulário bem fácil (alunos brasileiros iniciantes), separado por ano: 6º, 7º, 8º e 9º
                     (cada turma recebe mais do seu ano e um pouco dos anos anteriores).
                     Celular sem teclado / controle: botão "🔤 Opções" mostra 3 alternativas (vale metade das tábuas).
   - pontedisc     : Disciplinas. Pergunta de múltipla escolha da disciplina escolhida; acerto = 5 tábuas.
   O avatar anda sozinho até a ponta da ponte. Chegou à ilha do outro lado = venceu. Colegas da turma no placar.
   Requer robiox-quiz-kit.js (e robiox-quiz-banco.js para as disciplinas) e THREE. */
(function () {
  window.RBX_JOGOS = window.RBX_JOGOS || {};

  /* vocabulário: "português=inglês|alternativa" separados por ';' */
  var VOC = {
    6: 'vermelho=red;azul=blue;verde=green;amarelo=yellow;preto=black;branco=white;rosa (cor)=pink;laranja (cor)=orange;um=one;dois=two;três=three;quatro=four;cinco=five;seis=six;sete=seven;oito=eight;nove=nine;dez=ten;' +
       'cachorro=dog;gato=cat;peixe=fish;pássaro=bird;vaca=cow;porco=pig;pato=duck;rato=mouse;leão=lion;urso=bear;mãe=mother|mom;pai=father|dad;irmão=brother;irmã=sister;bebê=baby;menino=boy;menina=girl;' +
       'livro=book;caneta=pen;lápis=pencil;cadeira=chair;escola=school;professor(a)=teacher;maçã=apple;leite=milk;água=water;pão=bread;ovo=egg;bolo=cake;olá=hello|hi;tchau=bye|goodbye;sim=yes;não=no;obrigado=thank you|thanks;casa=house|home;sol=sun;lua=moon',
    7: 'cabeça=head;mão=hand;pé=foot;olho=eye;nariz=nose;boca=mouth;orelha=ear;braço=arm;perna=leg;cabelo=hair;camisa=shirt|t-shirt;sapato=shoe;chapéu=hat;vestido=dress;meia=sock;calça=pants|trousers;saia=skirt;' +
       'cozinha=kitchen;quarto=bedroom;banheiro=bathroom;porta=door;janela=window;cama=bed;segunda-feira=monday;sexta-feira=friday;sábado=saturday;domingo=sunday;chuva=rain;neve=snow;quente=hot;frio=cold;nuvem=cloud;vento=wind;' +
       'correr=run;comer=eat;beber=drink;dormir=sleep;nadar=swim;ler=read;escrever=write;cantar=sing;dançar=dance;jogar / brincar=play;andar=walk;ver=see',
    8: 'médico(a)=doctor;enfermeiro(a)=nurse;policial=police officer|policeman|police;cozinheiro(a)=cook|chef;motorista=driver;fazendeiro(a)=farmer;dentista=dentist;hospital=hospital;mercado=market|supermarket;banco (dinheiro)=bank;' +
       'parque=park;praia=beach;igreja=church;restaurante=restaurant;biblioteca=library;rua=street;futebol=soccer|football;natação=swimming;carro=car;ônibus=bus;avião=plane|airplane;trem=train;bicicleta=bike|bicycle;barco=boat|ship;' +
       'feliz=happy;triste=sad;bravo(a)=angry|mad;cansado(a)=tired;com medo=scared|afraid;com fome=hungry;grande=big|large;pequeno(a)=small|little;novo(a)=new;velho(a)=old;bonito(a)=beautiful|pretty;rápido(a)=fast|quick;lento(a)=slow;amigo(a)=friend',
    9: 'celular=cell phone|phone|mobile phone|smartphone|cellphone;computador=computer;teclado=keyboard;tela=screen;senha=password;árvore=tree;rio=river;mar=sea|ocean;montanha=mountain;floresta=forest;lixo=trash|garbage|rubbish;reciclar=recycle;' +
       'mala=suitcase;passaporte=passport;viagem=trip|travel|journey;mapa=map;ingresso / bilhete=ticket;remédio=medicine;doente=sick|ill;saudável=healthy;dor de cabeça=headache;aprender=learn;ensinar=teach;comprar=buy;vender=sell;' +
       'viajar=travel;ajudar=help;trabalhar=work;estudar=study;pensar=think;saber / conhecer=know;amanhã=tomorrow;ontem=yesterday;hoje=today;semana=week;mês=month;ano=year;dinheiro=money;mundo=world'
  };
  var LISTA = {};
  Object.keys(VOC).forEach(function (a) { LISTA[a] = VOC[a].split(';').map(function (s) { var p = s.split('='); return { pt: p[0], en: p[1].split('|'), ano: +a }; }); });
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]/g, ''); }
  function embaralha(a, R) { R = R || Math.random; for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function criar(DISC) {
    return function (api) {
      api = api || {};
      var K = window.RBX_QZKIT, QZ = window.RBX_QZ;
      if (!K || !window.THREE || (DISC && !QZ)) { try { api.say('Ponte de Palavras: carregando…', 1800); } catch (e) {} if (api.onClose) api.onClose(); return; }
      var T = THREE, wrap = K.wrap(), fechado = false;
      wrap.classList.add('ppw');
      var av = api.avatarColors || { skin: '#ffcc99', shirt: '#2563eb', pants: '#1e3a8a', hair: '#3f2a14' };
      var O = K.obby(wrap, { cores: av, ceu: 0x9fd8ff, semHiper: true });
      if (!O) { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); if (api.onClose) api.onClose(); return; }
      var msg = K.msg(wrap), hud = K.hud(wrap), placar = K.placar(wrap), painel = DISC ? K.painel(wrap) : null;
      K.btnFechar(wrap, fechar);
      function onEsc(e) { if (e.key === 'Escape') fechar(); }
      window.addEventListener('keydown', onEsc);
      var ANO = K.ano(api), TIER = api.tier ? api.tier() : 2, FACIL = api.easy ? api.easy() : false;
      var META = 60, NOME = DISC ? 'Ponte de Palavras: Disciplinas' : 'Ponte de Palavras: Inglês';
      var disc = 'mix';
      var PG = K.prog(api, DISC ? "pontedisc" : "pontepalavras");   /* 💾 progresso salvo */
      if (DISC) { try { disc = localStorage.getItem('rbx_pp_disc') || 'mix'; } catch (e) {} var dd = QZ.discDe && QZ.discDe(api.ANO); if (dd) disc = dd; }
      function dInfo(id) { for (var i = 0; i < QZ.DISC.length; i++) if (QZ.DISC[i].id === id) return QZ.DISC[i]; return QZ.DISC[0]; }

      if (!document.getElementById('pp-css')) {
        var cs = document.createElement('style'); cs.id = 'pp-css';
        cs.textContent = '.ppw .qzt,.ppw .rbx-moeda1{display:none!important}.ppw .qzb{top:auto;bottom:230px}.ppw .qzm{top:34%}' +
          '.ppc{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);z-index:30;width:min(560px,calc(100vw - 24px));background:rgba(15,23,42,.9);color:#fff;border:2px solid rgba(250,204,21,.6);border-radius:18px;padding:10px 14px;font:700 calc(15px * var(--qzs,1))/1.35 system-ui,Arial;box-shadow:0 6px 18px rgba(0,0,0,.4)}' +
          '.ppc .t{font-size:13px;color:#bae6fd;font-weight:800}.ppc .h{font-size:clamp(22px,6vw,32px);font-weight:900;color:#fde047;margin:2px 0;overflow-wrap:anywhere}' +
          '.ppc .d{font:800 calc(18px * var(--qzs,1)) ui-monospace,Consolas,monospace;letter-spacing:4px;color:#e2e8f0;margin-bottom:6px}' +
          '.ppc form{display:flex;gap:8px;min-width:0}.ppc input{flex:1;min-width:0;font:800 calc(22px * var(--qzs,1)) system-ui;padding:8px 12px;border-radius:12px;border:3px solid #38bdf8;background:#fff;color:#0f172a;outline:none}' +
          '.ppc input.no{border-color:#ef4444;animation:ppx .3s}.ppc button{font:900 calc(16px * var(--qzs,1)) system-ui;border:0;border-radius:12px;padding:8px 14px;cursor:pointer;color:#fff;background:#16a34a;min-height:44px}' +
          '.ppc .r{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.ppc .r button{background:#475569;font-size:14px}.ppc .ops{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}.ppc .ops button{background:#2563eb;font-size:18px;min-height:52px;overflow-wrap:anywhere}' +
          '.ppc .x{margin-top:6px;color:#fecaca;font-size:14px}@keyframes ppx{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}' +
          '.ppw .qzl ul{text-align:left;margin:4px 0;padding-left:20px;font:600 calc(14px * var(--qzs,1))/1.45 system-ui;color:#e2e8f0}.ppw .qzl h3{margin:6px 0;color:#fde047;font:900 calc(18px * var(--qzs,1)) system-ui}';
        document.head.appendChild(cs);
      }
      var card = document.createElement('div'); card.className = 'ppc'; card.style.display = 'none'; wrap.appendChild(card);
      ['keydown', 'keyup', 'keypress'].forEach(function (t) { card.addEventListener(t, function (e) { if (e.key !== 'Escape') e.stopPropagation(); }); });
      card.addEventListener('pointerdown', function (e) { e.stopPropagation(); });

      /* ---------- baralho de inglês: ~70% do ano da turma, ~30% dos anos anteriores ---------- */
      var deck = [];
      function puxaPalavra() {
        if (!deck.length) {
          var RS = LV ? QZ.rng(LV.seed) : null;   /* 👥 largada da turma: mesma ordem de palavras para todos */
          var a = Math.max(6, Math.min(9, ANO)), meu = embaralha(LISTA[a].slice(), RS), ant = [];
          for (var y = 6; y < a; y++) ant = ant.concat(LISTA[y]);
          embaralha(ant, RS);
          var n = Math.round(meu.length * .43); deck = embaralha(meu.concat(ant.slice(0, n)), RS);
        }
        return deck.shift();
      }

      /* ---------- cenário ---------- */
      var G = null, start = null, fimP = null, tabuas = [], spr = [], deco = [];
      var WOOD = [0xb45309, 0xa16207, 0x92400e, 0xc2410c];
      function construir() {
        O.limpar(); deco.forEach(function (m) { O.scene.remove(m); }); deco = []; spr.forEach(function (s) { O.scene.remove(s); }); spr = []; tabuas = [];
        start = O.plat({ x: 0, y: 0, z: 0, w: 10, d: 8, cor: 0x22c55e });
        fimP = O.plat({ x: 0, y: 0, z: -4 - META - 5, w: 12, d: 10, cor: 0xfacc15 });
        deco.push(O.bandeira(-4, 0, -3, 0x22c55e)); deco.push(O.bandeira(0, 0, fimP.z - 3, 0xef4444));
        var GEO = new T.BoxGeometry(1, 1, 1), MR = new T.MeshLambertMaterial({ color: 0x78350f });
        /* postes de corda nas pontas */
        [[-1.8, -4], [1.8, -4], [-1.8, fimP.z + 5], [1.8, fimP.z + 5]].forEach(function (q) { var m = new T.Mesh(GEO, MR); m.scale.set(.3, 1.6, .3); m.position.set(q[0], .8, q[1]); O.scene.add(m); deco.push(m); });
        /* marcos de 1/3 e 2/3 */
        [1, 2].forEach(function (k) { var sp = letra(Math.round(k * 100 / 3) + '%', '#0ea5e9'); sp.position.set(-2.6, 1.1, -4 - META * k / 3); sp.scale.set(1.3, 1.3, 1); O.scene.add(sp); deco.push(sp); });
      }
      var TEXC = {};
      function letra(ch, cor) {
        var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 64;
        g.fillStyle = cor || 'rgba(255,255,255,.92)'; K.rr(g, 4, 4, 56, 56, 12); g.fill();
        g.fillStyle = cor ? '#fff' : '#7c2d12'; g.font = '900 ' + (ch.length > 2 ? 24 : 40) + 'px system-ui,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 32, 35);
        var sp = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true })); sp.scale.set(.75, .75, 1); return sp;
      }
      function addTabua(ch) {
        var i = tabuas.length; if (i >= META) return;
        var p = O.plat({ x: 0, y: 0, z: -4 - .5 - i, w: 3, d: .96, h: .35, cor: WOOD[i % 4] });
        tabuas.push(p);
        if (ch) { var sp = letra(ch.toUpperCase()); sp.position.set(0, .55, p.z); O.scene.add(sp); spr.push(sp); }
      }
      function cresce(txt, n) {   /* anima as tábuas uma a uma */
        var letras = txt ? txt.replace(/[^a-z]/gi, '').split('') : [], k = 0;
        (function um() {
          if (!G || k >= n) return;
          addTabua(letras[k] || ''); k++; K.beep(500 + k * 40, .04, 'square', .02);
          if (tabuas.length >= META) { setTimeout(chegou, 400); return; }
          setTimeout(um, 70);
        })();
      }

      /* ---------- fluxo ---------- */
      var menuEl = null, fimEl = null, S = null, LV = null, lobby = null, rankT = 0;
      function caixa(html) { var el = document.createElement('div'); el.className = 'qzl'; el.innerHTML = '<div class="box">' + html + '</div>'; wrap.appendChild(el); el.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); return el; }
      function tiraEl(el) { if (el && el.parentNode) el.parentNode.removeChild(el); }
      function menu() {
        O.pausar(true); card.style.display = 'none';
        var h = '<h2>' + (DISC ? '📚 ' : '🔤 ') + NOME + '</h2><p>' + (DISC ? 'Responda certo e a sua ponte ganha 5 tábuas. Chegue à ilha do outro lado antes dos colegas!' :
          'Aparece uma palavra em português: <b>digite em inglês</b>. Cada letra certa vira uma tábua da ponte. Chegue à ilha do outro lado antes dos colegas!') + '</p>';
        if (DISC) {
          h += '<div class="grid">'; QZ.DISC.forEach(function (d) { h += '<button data-d="' + d.id + '" style="background:' + d.cor + ';' + (d.id === disc ? 'outline:3px solid #facc15;outline-offset:2px' : '') + '"><span>' + d.icone + '</span>' + d.nome + '</button>'; }); h += '</div>';
        } else h += '<p>Vocabulário do <b>' + Math.max(6, Math.min(9, ANO)) + 'º ano</b>' + (ANO > 6 ? ' + revisão dos anos anteriores' : '') + '.</p>';
        h += K.progBtn(PG, function (d) { return "ponte " + Math.round(d.tab * 100 / META) + "%"; }) + '<div class="row"><button class="g" data-m="j">▶ Jogar</button>' + (DISC ? '' : '<button data-m="r">📖 Lista de palavras</button>') + '</div><div class="row"><button data-m="l" style="background:#2563eb">👥 Largada com a turma</button></div>';
        h += '<p style="font-size:12px;opacity:.75">' + (DISC ? 'Escolha a alternativa com o mouse, o dedo, as teclas 1–4 ou o controle.' : 'Digite e aperte Enter. Sem teclado ou no controle: botão 🔤 Opções (vale metade das tábuas).') + '</p>';
        menuEl = caixa(h);
        menuEl.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return;
          if (b.dataset.d) { disc = b.dataset.d; try { localStorage.setItem('rbx_pp_disc', disc); } catch (x) {} [].forEach.call(menuEl.querySelectorAll('[data-d]'), function (x) { x.style.outline = x.dataset.d === disc ? '3px solid #facc15' : ''; }); return; }
          tiraEl(menuEl); menuEl = null;
          if (b.dataset.m === 'c') { var sv0 = PG.get(); if (sv0 && sv0.disc) disc = sv0.disc; jogar(sv0); } else if (b.dataset.m === 'j') { PG.del(); jogar(); }
          else if (b.dataset.m === 'l') {   /* 👥 sala da turma: largada simultânea, mesmas palavras/perguntas para todos */
            lobby = K.lobby(wrap, { jogo: (DISC ? 'ppd' + disc : 'ppi' + ANO), titulo: NOME + ' · largada da turma', minimo: 2, soloTxt: '▶ Jogar sozinho',
              onSolo: function () { lobby = null; jogar(); }, onSair: function () { lobby = null; menu(); }, onLargada: function (info) { lobby = null; jogar(null, info); } });
          } else lista();
        });
      }
      function lista() {
        var a = Math.max(6, Math.min(9, ANO)), h = '<h3>📖 Palavras do ' + a + 'º ano</h3><ul>';
        LISTA[a].forEach(function (w) { h += '<li>' + w.pt + ' = <b>' + w.en.join(' / ') + '</b></li>'; });
        h += '</ul>' + (a > 6 ? '<p style="font-size:12px">Também caem algumas palavras dos anos anteriores.</p>' : '') + '<div class="row"><button class="g">↩ Voltar</button></div>';
        var el = caixa(h); el.querySelector('ul').style.columns = '2 180px';
        el.addEventListener('click', function (e) { if (e.target.closest('button')) { tiraEl(el); menu(); } });
      }
      function guarda() { if (!G || G.fim || LV) return; if (tabuas.length > 0 && tabuas.length < META) PG.set({ tab: tabuas.length, disc: disc, acertos: G.acertos, erros: G.erros, pago: G.pago }); }
      function jogar(ret, info) {
        LV = info || null; if (rankT) { clearInterval(rankT); rankT = 0; }
        G = { acertos: 0, erros: 0, t0: performance.now(), fim: false, pago: 0, chegando: false, qi: 0 };
        deck = []; construir();
        if (S && !info) { try { S.parar(); } catch (e) { } }
        if (info) { S = info.sala; S.set({ p: 0, v: 0, s: info.tag }); } else { S = K.sala({ jogo: DISC ? 'ppd' : 'ppi' }); if (!S.ativo) S = null; if (S) S.set({ p: 0, v: 0, s: 'jog' }); }
        O.onCair = function () { O.spawn(0, .3, ponta() + .4); };
        if (ret && ret.tab > 0) { for (var ti = 0; ti < ret.tab; ti++) addTabua(""); G.acertos = ret.acertos || 0; G.erros = ret.erros || 0; G.pago = ret.pago || 0; msg("💾 Continuando a ponte!", 1400); }
        O.spawn(0, .2, ret && ret.tab > 0 ? ponta() + .4 : 1); O.pausar(true); O.camReset();
        msg('🔤 Construa a sua ponte!', 1300);
        setTimeout(proxima, 700);
      }
      function ponta() { return tabuas.length ? tabuas[tabuas.length - 1].z : -3.2; }
      function proxima() {
        if (!G || G.fim || G.chegando) return;
        guarda();
        if (DISC) perguntaDisc(); else perguntaIng();
      }
      function pagar() {   /* só trecho concluído rende: 1/3, 2/3 e chegada */
        var t = Math.floor(tabuas.length * 3 / META);
        while (G.pago < Math.min(2, t)) { G.pago++; try { api.gain(10, 1); } catch (e) {} msg('🚩 ' + Math.round(G.pago * 100 / 3) + '% da ponte!', 1300); }
      }
      /* --- inglês (digitando) --- */
      function perguntaIng() {
        var w = puxaPalavra(), tent = 0, opcoes = false;
        var gp = document.documentElement.classList.contains('gp-on');
        function render(erro) {
          var dica = w.en[0].split('').map(function (c, i) { return c === ' ' ? '  ' : (i === 0 ? c : '_'); }).join(' ');
          var h = '<div class="t">🇧🇷 → 🇺🇸 Escreva em inglês:</div><div class="h">' + w.pt + '</div><div class="d">' + dica + '  (' + norm(w.en[0]).length + ' letras)</div>';
          if (!opcoes) h += '<form><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" placeholder="digite aqui…"><button type="submit">✔</button></form><div class="r"><button type="button" data-o="1">🔤 Opções</button><button type="button" data-p="1">⏭ Pular</button></div>';
          else {
            var ops = [w.en[0]], pool = LISTA[Math.max(6, Math.min(9, ANO))].concat(LISTA[6]); var tt = 0;
            while (ops.length < 3 && tt++ < 50) { var o = pool[Math.floor(Math.random() * pool.length)].en[0]; if (ops.indexOf(o) < 0) ops.push(o); }
            h += '<div class="ops">' + embaralha(ops).map(function (o) { return '<button type="button" data-a="' + o + '">' + o + '</button>'; }).join('') + '</div>';
          }
          if (erro) h += '<div class="x">' + erro + '</div>';
          card.innerHTML = h; card.style.display = '';
          var inp = card.querySelector('input');
          if (inp) { setTimeout(function () { try { inp.focus(); } catch (e) {} }, 30); card.querySelector('form').onsubmit = function (e) { e.preventDefault(); confere(inp.value, false); }; }
          var bo = card.querySelector('[data-o]'); if (bo) bo.onclick = function () { opcoes = true; render(); };
          var bp = card.querySelector('[data-p]'); if (bp) bp.onclick = function () { erro2('⏭ Era <b>' + w.en[0] + '</b>.'); };
          [].forEach.call(card.querySelectorAll('[data-a]'), function (b) { b.onclick = function () { confere(b.dataset.a, true); }; });
        }
        function confere(txt, op) {
          var v = norm(txt); if (!v) return;
          var ok = w.en.some(function (e) { return norm(e) === v; });
          try { api.log({ q: 'Inglês: ' + w.pt, a: w.en[0], topic: 'Vocabulário (' + w.ano + 'º ano)', tier: 1 }, ok, tent + 1); } catch (e) {}
          if (ok) {
            G.acertos++; card.style.display = 'none';
            var n = Math.max(3, v.length); if (op) n = Math.ceil(n / 2);
            K.beep(880, .1, 'triangle', .05); msg('✅ ' + w.en[0].toUpperCase() + '  +' + n + ' tábuas', 1100);
            cresce(op ? '' : v, n); setTimeout(function () { pagar(); proxima(); }, 140 + n * 75);
          } else {
            tent++; G.erros++; K.beep(170, .25, 'sawtooth', .04);
            if (tent >= 2 || op) { erro2('❌ A resposta era <b>' + w.en[0] + '</b>.'); return; }
            render('❌ Ainda não. Tente de novo! Comece com “' + w.en[0][0] + '”.'); var i = card.querySelector('input'); if (i) { i.classList.add('no'); i.value = txt; i.select(); }
          }
        }
        function erro2(t) {
          card.innerHTML = '<div class="t">' + w.pt + '</div><div class="h">' + w.en[0] + '</div><div class="x">' + t + '</div>'; card.style.display = '';
          setTimeout(proxima, 1900);
        }
        if (gp) opcoes = true;
        render();
      }
      /* --- disciplinas (múltipla escolha) --- */
      function perguntaDisc() {
        var nv = Math.max(1, Math.min(5, 1 + Math.floor(tabuas.length * 3 / META) + (TIER - 2)));
        var RQ = LV ? QZ.rng(LV.seed * 131 + (G.qi++) * 7) : null;   /* 👥 mesma pergunta e mesma ordem de alternativas para todos */
        var q = QZ.pergunta(disc, nv, RQ, ANO), di = dInfo(q.disc || disc);
        painel.perguntar({ q: q, alts: QZ.alts(q, FACIL ? 3 : 4, RQ), titulo: di.icone + ' ' + di.nome, sub: 'Ponte ' + Math.round(tabuas.length * 100 / META) + '%', cor: di.cor, aguardar: 'erro', semExplicacao: true }, function (r) {
          painel.esconder();
          try { api.log(q, r.ok, 1); } catch (e) {}
          if (r.ok) { G.acertos++; msg('✅ +5 tábuas', 900); cresce('', 5); setTimeout(function () { pagar(); proxima(); }, 600); }
          else { G.erros++; setTimeout(proxima, 300); }
        });
      }
      function chegou() {
        if (!G || G.fim || G.chegando) return; G.chegando = true; card.style.display = 'none'; if (painel) painel.esconder();
        msg('🏃 Corre para a ilha!', 1200);
        setTimeout(vitoria, 1600);
      }
      function vitoria() {
        if (!G || G.fim) return; G.fim = true;
        if (!LV) PG.del();
        while (G.pago < 2) { G.pago++; try { api.gain(10, 1); } catch (e) {} }
        try { api.gain(30, 1); } catch (e) {}
        var t = (performance.now() - G.t0) / 1000; G.tfim = t;
        envia(); if (S) { S.set({ s: 'fim' }); S.agoraJa(); }
        fimEl = caixa('<h2>🏆 Ponte completa!</h2><p>Você atravessou em ' + Math.floor(t / 60) + ':' + ('0' + Math.floor(t % 60)).slice(-2) + '.</p><p>✅ ' + G.acertos + ' acertos · ❌ ' + G.erros + ' erros</p>' + (LV && S ? '<div class="rk"></div>' : '') +
          '<div class="row"><button class="g" data-a="n">🔁 Jogar de novo</button><button data-a="m">📋 Menu</button><button data-a="s">🚪 Sair</button></div>');
        if (LV && S && K.rankFim) rankT = K.rankFim(S, fimEl.querySelector('.rk'));
        fimEl.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return; tiraEl(fimEl); fimEl = null; if (rankT) { clearInterval(rankT); rankT = 0; } if (S) S.parar(); S = null; G = null; LV = null;
          if (b.dataset.a === 's') fechar(); else if (b.dataset.a === 'm') menu(); else jogar();
        });
      }
      function envia() { if (S && G) S.set({ p: G.fim ? 1000 : Math.round(tabuas.length * 999 / META), v: G.fim ? Math.round(G.tfim || 0) : G.acertos }); }

      /* ---------- laço: o avatar anda sozinho até a ponta ---------- */
      var acc = 0;
      function hsh(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; }
      O.loop(function (dt) {
        if (!G) { hud([]); placar.mostrar(null); return; }
        var alvo = G.chegando ? fimP.z + 1 : ponta() + .3;
        O.P.x += (0 - O.P.x) * Math.min(1, dt * 4); O.P.z += (alvo - O.P.z) * Math.min(1, dt * 2.2);
        acc += dt; if (acc > .5) { acc = 0; envia(); }
        var t = G.fim ? 0 : (performance.now() - G.t0) / 1000;
        hud(['🌉 ' + Math.round(tabuas.length * 100 / META) + '%', '✅ ' + G.acertos, '⏱ ' + Math.floor(t / 60) + ':' + ('0' + Math.floor(t % 60)).slice(-2)]);
        if (!S) { placar.mostrar(null); O.fantasmas([]); return; }
        var lin = [{ n: '⭐ ' + S.nick, v: G.fim ? '🏆' : Math.round(tabuas.length * 100 / META) + '%', me: true }], lst = [];
        S.outros().forEach(function (x, i) {
          var pc = Math.min(100, Math.round(x.p / 10));
          lin.push({ n: x.n, v: x.s === 'fim' || x.p >= 1000 ? '🏆' : pc + '%' });
          lst.push({ id: x.id, nome: x.n, x: (hsh(x.id) % 2 ? -1 : 1) * (2.6 + (hsh(x.id) % 3) * .8), y: 0, z: -4 - META * pc / 100, i: i });
        });
        lin.sort(function (a, b) { return (parseInt(b.v) || (b.v === '🏆' ? 101 : 0)) - (parseInt(a.v) || (a.v === '🏆' ? 101 : 0)); });
        O.fantasmas(lst); placar.mostrar(lin);
      });
      function fechar() {
        if (fechado) return; fechado = true;
        if (S) try { S.parar(); } catch (e) {}
        if (lobby) try { lobby.fechar(); } catch (e) { } if (rankT) clearInterval(rankT);
        try { if (painel) painel.destruir(); } catch (e) {}
        O.destruir(); window.removeEventListener('keydown', onEsc);
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        if (api.onClose) api.onClose();
      }
      menu();
    };
  }

  window.RBX_JOGOS.pontepalavras = {
    nome: 'Ponte de Palavras: Inglês 🔤', icone: '🔤', destaque: true, servidor: true,
    desc: 'Digite a palavra em inglês e cada letra vira uma tábua da sua ponte. Vocabulário fácil do seu ano!',
    start: criar(false)
  };
  window.RBX_JOGOS.pontedisc = {
    nome: 'Ponte de Palavras: Disciplinas 📚', icone: '📚', destaque: true, servidor: true,
    desc: 'Acerte as perguntas da disciplina e construa a ponte até a ilha. Escolha a matéria!',
    start: criar(true)
  };
})();
