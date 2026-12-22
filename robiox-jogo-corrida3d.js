/* RobIox — Corrida 3D das Contas 🏎️ (jogo estilo PlayStation 2, DENTRO do RobIox)
   Registra o jogo na lista de servidores do RobIox, ativo e clicável lá dentro.
   Ao clicar, abre o jogo (corrida-3d-contas-jogo.html, modos Parede de Tijolos e
   Pista de Corrida) em tela cheia dentro do RobIox, com botão de voltar.
   Não fica na página inicial da Ludopédia (pedido de Rodrigo, 2026-12-21).
   Progresso/moedas do jogo usam o salvamento da conta do aluno já existente. */
(function () {
  'use strict';
  var ROOT = (typeof window !== 'undefined') ? window : globalThis;
  var URL_JOGO = 'corrida-3d-contas-jogo.html?v=20261221f';

  ROOT.RBX_JOGOS = ROOT.RBX_JOGOS || {};
  ROOT.RBX_JOGOS.corrida3d = {
    nome: 'Corrida 3D das Contas 🏎️', icone: '🏎️', destaque: true, servidor: true,
    console: 'ps2',
    desc: 'Jogo 3D estilo PlayStation 2: escolha Parede de Tijolos ou Pista de Corrida, corra para frente e acerte as contas!',
    start: function (api) {
      api = api || {};
      try { abrir(api); }
      catch (e) {
        try { console.error(e); } catch (x) {}
        fechar(api);
      }
    }
  };

  function fechar(api) {
    var w = document.querySelector('.c3d-wrap');
    if (w && w.parentNode) w.parentNode.removeChild(w);
    document.removeEventListener('keydown', aoTeclar, true);
    if (api && api.onClose) { try { api.onClose(); } catch (e) {} }
  }
  var apiAtual = null;
  function aoTeclar(e) {
    if (e.key === 'Escape' && apiAtual) { e.stopPropagation(); fechar(apiAtual); }
  }

  function abrir(api) {
    apiAtual = api;
    var wrap = document.createElement('div');
    wrap.className = 'c3d-wrap';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-label', 'Corrida 3D das Contas');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#0b0d18;display:flex;flex-direction:column';
    wrap.innerHTML =
      '<div style="display:flex;align-items:center;gap:10px;padding:8px 12px;background:linear-gradient(90deg,#1e1b4b,#312e81);color:#fff;font:900 16px Arial,sans-serif">' +
        '<button type="button" class="c3d-voltar" style="border:0;border-radius:12px;background:#ffd24d;color:#16213a;font:900 15px Arial,sans-serif;padding:10px 16px;cursor:pointer">← Voltar ao RobIox</button>' +
        '<span>🏎️ Corrida 3D das Contas</span>' +
        '<small style="font-weight:700;opacity:.85">escolha o modo: Parede de Tijolos ou Pista de Corrida</small>' +
      '</div>' +
      '<iframe title="Corrida 3D das Contas" src="' + URL_JOGO + '" style="flex:1;width:100%;border:0;background:#0b0d18" allow="autoplay; fullscreen"></iframe>';
    document.body.appendChild(wrap);
    wrap.querySelector('.c3d-voltar').onclick = function () { fechar(api); };
    document.addEventListener('keydown', aoTeclar, true);
    try { if (api.say) api.say('Corrida 3D das Contas: escolha o modo e jogue!', 2200); } catch (e) {}
  }
})();
