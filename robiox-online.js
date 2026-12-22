/* Põe sala "Jogar com a turma" (largada sincronizada, mesmas perguntas, placar ao vivo) nos minijogos que ainda eram só solo. */
(function () {
  var JA = { 'batatinha-frita': 1 }; /* já têm sala própria */
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function aplica() {
    var K = window.RBX_QZKIT, J = window.RBX_JOGOS; if (!K || !J) return;
    if (J['batatinha-frita']) J['batatinha-frita'].servidor = true;
    Object.keys(J).forEach(function (id) {
      var o = J[id]; if (!o || o._online || o.servidor || JA[id] || typeof o.start !== 'function') return; o._online = true; o.servidor = true;
      var orig = o.start, nome = String(o.nome).replace(/\s*\S*$/, '') || o.nome;
      o.start = function (api) {
        K.css();
        var wrap = document.createElement('div'); wrap.style.cssText = 'position:fixed;inset:0;z-index:2147483400;background:#0b1020;display:flex;align-items:center;justify-content:center';
        document.body.appendChild(wrap);
        function tira() { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }
        K.lobby(wrap, {
          jogo: 'on' + id.replace(/[^a-z0-9]/gi, '').slice(0, 7), titulo: nome, minimo: 2, soloTxt: '🎮 Jogar sozinho',
          onSolo: function () { tira(); orig.call(o, api); },
          onSair: function () { tira(); if (api.onClose) api.onClose(); },
          onLargada: function (info) {
            tira();
            var S = info.sala, rnd = Math.random, t0 = Date.now(), acertos = 0, feito = false;
            Math.random = mulberry(info.seed || 1);
            S.set({ s: 'jogando', p: 0, v: 0 });
            var pw = document.createElement('div'); pw.style.cssText = 'position:fixed;inset:0;z-index:2147483500;pointer-events:none'; document.body.appendChild(pw);
            var pl = K.placar(pw);
            var iv = setInterval(function () {
              var linhas = [{ n: '⭐ ' + S.nick, v: '✅ ' + acertos, me: 1, k: acertos }];
              S.outros().forEach(function (x) { linhas.push({ n: x.n, v: '✅ ' + (+x.p || 0), k: +x.p || 0 }); });
              linhas.sort(function (a, b) { return b.k - a.k; }); pl.mostrar(linhas);
            }, 1000);
            var api2 = {}; for (var k in api) api2[k] = api[k];
            api2.log = function (q, ok, t) { if (ok) { acertos++; S.set({ p: acertos }); } return api.log && api.log(q, ok, t); };
            api2.onClose = function () {
              if (feito) return; feito = true; Math.random = rnd; clearInterval(iv);
              S.set({ s: 'fim', p: acertos, v: Math.round((Date.now() - t0) / 1000) }); S.agoraJa();
              if (pw.parentNode) pw.parentNode.removeChild(pw);
              setTimeout(function () { try { S.parar(); } catch (e) { } }, 2500);
              if (api.onClose) api.onClose();
            };
            try { orig.call(o, api2); } catch (e) { Math.random = rnd; clearInterval(iv); if (pw.parentNode) pw.parentNode.removeChild(pw); throw e; }
          }
        });
      };
    });
  }
  aplica(); window.addEventListener('load', aplica);
})();

/* Tela cheia responsiva dos mini jogos (2026-12-22) */
(function(){var s=document.createElement('script');s.src='robiox-tela-cheia.js?v=1';document.head.appendChild(s);})();
