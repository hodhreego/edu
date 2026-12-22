/* RobIox — tela cheia responsiva dos mini jogos.
   Pedido de Rodrigo (2026-12-22): os mini jogos estavam com tela bem
   pequenininha; agora a área de jogo preenche a tela do aparelho atual
   (celular em pé/deitado, tablet, Chromebook, PC e TV/4K), com letras e
   controles de toque grandes. Camada compartilhada: observa as camadas
   de jogo que abrem sobre a página e força tamanho de tela cheia sem
   distorcer o canvas, sem mexer em jogabilidade, login ou salvamento. */
(function () {
  'use strict';
  if (window.RBX_TELA_CHEIA) return;
  window.RBX_TELA_CHEIA = true;

  var css = document.createElement('style');
  css.id = 'rbx-tela-cheia-css';
  css.textContent = [
    'html,body{height:100dvh}',
    /* zoom de fonte guardado não encolhe o jogo */
    'body.rbx-jogando{zoom:1!important}',
    /* zoom de fonte guardado (80%-220% em robiox-fonte.js) aplicado no body encolhia a camada fixa do jogo para ~80% da tela, com faixa do mundo principal a direita/embaixo (bug 2026-12-22, Ponte de Vidro): com jogo aberto, zoom do body volta a 1 */
    'body:has(>.rbx-full){zoom:1!important}',
    /* consoles: sem teto de 520-640px, tela usa o aparelho todo */
    '#gw{width:min(100dvw,calc((100dvh - 200px)*1.5))!important}',
    '#gq{width:min(1100px,100dvw)!important;font-size:clamp(18px,4.8vw,28px)!important}',
    '#gq button{min-height:60px!important;font-size:clamp(18px,4.8vw,28px)!important;padding:12px 18px!important}',
    'div:has(>#dc){width:min(100dvw,calc((100dvh - 220px)*1.6))!important}',
    'div:has(>#dqi){width:min(1100px,100dvw)!important;max-width:min(1100px,100dvw)!important}',
    '#dqi{min-height:0!important;font-size:clamp(18px,4.8vw,28px)!important}',
    '#dqi button{min-height:60px!important;font-size:clamp(18px,4.8vw,28px)!important;padding:12px 18px!important}',
    '@media (orientation:landscape) and (max-height:560px){#gw{width:min(72dvw,calc((100dvh - 70px)*1.5))!important}div:has(>#dc){width:min(72dvw,calc((100dvh - 80px)*1.6))!important}}',
    /* camada do jogo: tela inteira do aparelho, respeitando safe-area */
    '.rbx-full{position:fixed!important;inset:0!important;width:100dvw!important;height:100dvh!important;max-width:none!important;max-height:none!important;margin:0!important;border-radius:0!important;transform:none!important}',
    /* congratulações/confete NUNCA viram camada de jogo (bug 2026-12-22:
       painel amarelo gigante cobrindo os jogos) */
    '#rbx3{width:min(92vw,580px)!important;height:auto!important;inset:auto!important;left:50%!important;max-width:92vw!important}',
    '#rbx3.pot{width:min(94vw,640px)!important;max-width:94vw!important}',
    '.rbx3conf{inset:auto!important;max-width:24px!important;max-height:40px!important}',
    /* jogo aberto por cima tem controles próprios: esconde joystick/PULAR
       globais do mundo principal para não duplicar na tela */
    'body:has(>.rbx-full)>#joy,body:has(>.rbx-full)>#jmp{display:none!important}',
    /* canvas preenche sem distorcer */
    '.rbx-full canvas{width:100%!important;height:100%!important;max-width:100%!important;max-height:100%!important;object-fit:contain}',
    /* painéis internos largos, nunca a caixinha pequena no meio */
    '.rbx-full .box,.rbx-full .bx,.rbx-full .painel,.rbx-full .panel{width:min(1200px,calc(100dvw - 16px))!important;max-width:min(1200px,calc(100dvw - 16px))!important;max-height:calc(100dvh - 16px)!important;overflow:auto}',
    /* pergunta embaixo, perto do personagem, larga e legível */
    '.qzp{width:min(980px,calc(100dvw - 16px))!important;bottom:calc(12px + env(safe-area-inset-bottom))!important;max-height:calc(100dvh - 96px)!important}',
    '.qzp .qq{font-size:clamp(20px,5.2vw,34px)!important;line-height:1.25!important}',
    '.qzp .qa button,.qzp button{min-height:64px!important;font-size:clamp(18px,4.6vw,26px)!important;padding:14px 16px!important}',
    /* controles de toque grandes e alcançáveis */
    '.rbx-full button{min-height:52px;font-size:max(16px,1em)}',
    '#joy{width:min(34vw,170px)!important;height:min(34vw,170px)!important;left:calc(14px + env(safe-area-inset-left))!important;bottom:calc(14px + env(safe-area-inset-bottom))!important}',
    '#jmp{width:min(26vw,120px)!important;height:min(26vw,120px)!important;right:calc(16px + env(safe-area-inset-right))!important;bottom:calc(22px + env(safe-area-inset-bottom))!important;font-size:clamp(16px,4.5vw,22px)!important}',
    '#qpop{font-size:clamp(20px,5.5vw,34px)!important;max-width:calc(100dvw - 20px)!important}',
    /* jogos BETA (.qzl): caixa preenche a tela, não cartãozinho no meio */
    '.qzl{padding:8px!important}',
    '.qzl .box{width:min(1100px,100%)!important;height:100%!important;max-height:100%!important;display:flex!important;flex-direction:column!important;padding:clamp(12px,3vw,28px)!important}',
    '.qzl p{font-size:clamp(18px,4.8vw,28px)!important;line-height:1.35!important}',
    '.qzl .row{flex:1!important;align-content:stretch!important;gap:12px!important}',
    '.qzl .row button{flex:1 1 calc(50% - 6px)!important;min-height:clamp(64px,12dvh,120px)!important;font-size:clamp(20px,5.5vw,34px)!important;padding:14px 12px!important;border-radius:16px!important}',
    '.qzl button{min-height:56px!important;font-size:clamp(17px,4.6vw,26px)!important}',
    '@media (orientation:landscape) and (max-height:560px){.qzl .row button{flex-basis:calc(33.3% - 8px)!important;min-height:52px!important;font-size:20px!important}.qzl p{font-size:20px!important}}',
    /* frases embaralhadas: letras e peças grandes para toque */
    '.rbx-frases{font-size:clamp(20px,5.5vw,34px)!important;line-height:1.35!important}',
    '.rbx-frases button{min-height:64px!important;padding:16px 22px!important;margin:6px!important;font-size:clamp(20px,5.5vw,34px)!important;font-weight:900!important;border-radius:16px!important}',
    '.rbx-frases .box,.rbx-frases .bx{width:calc(100dvw - 16px)!important;max-width:calc(100dvw - 16px)!important;height:calc(100dvh - 16px)!important;max-height:calc(100dvh - 16px)!important}',
    /* TV/4K e PC grande: letras acompanham a tela */
    '@media (min-width:1600px){.qzp .qq{font-size:40px!important}.rbx-frases,.rbx-frases button{font-size:40px!important}}',
    /* celular deitado: pergunta compacta para não cobrir o jogo */
    '@media (orientation:landscape) and (max-height:520px){.qzp{bottom:calc(6px + env(safe-area-inset-bottom))!important;max-height:calc(100dvh - 56px)!important}.qzp .qq{font-size:clamp(17px,4vh,24px)!important}.qzp .qa button{min-height:48px!important}}'
  ].join('\n');
  document.head.appendChild(css);

  function ehCamadaDeJogo(el) {
    if (!el || el.nodeType !== 1 || el === document.body) return false;
    if (el.id === 'lgn' || el.id === 'dscm' || el.id === 'hud' || el.id === 'joy' || el.id === 'jmp') return false;
    /* avisos por cima do jogo (congratulações de 3 em 3, confete, toasts)
       usam z-index acima dos jogos: nunca são camada de jogo. Sem isto,
       cada confete virava um painel de tela inteira (bug 2026-12-22). */
    if (el.id && /^rbx3/.test(el.id)) return false;
    if (el.classList && el.classList.contains('rbx3conf')) return false;
    var z = parseInt((el.style && el.style.zIndex) || '', 10);
    /* jogos abrem em 2147483000 (quiz em 2147483590 via classe qzw);
       qualquer z acima disso é aviso, não jogo */
    if (z >= 2147482000 && z <= 2147483001) return true;
    if (el.classList && (el.classList.contains('qzw') || el.classList.contains('obx'))) return true;
    return false;
  }

  function frases(el) {
    try {
      var t = (el.textContent || '').toLowerCase();
      return /frases?\s+embaralhadas?|monte a frase|ordene a frase|ponte de frases/.test(t);
    } catch (e) { return false; }
  }

  function aplicar(el) {
    if (!ehCamadaDeJogo(el)) {
      if (el && el.classList && el.classList.contains('rbx-full')) el.classList.remove('rbx-full');
      return;
    }
    el.classList.add('rbx-full');
    if (frases(el)) el.classList.add('rbx-frases');
    /* painéis com largura fixa pequena em style inline */
    var filhos = el.querySelectorAll('div,section,article');
    for (var i = 0; i < filhos.length; i++) {
      var f = filhos[i], mw = f.style && f.style.maxWidth;
      if (mw && /^\d+px$/.test(mw) && parseInt(mw, 10) <= 720) {
        f.style.maxWidth = 'min(1200px,calc(100dvw - 16px))';
        if (!f.style.width) f.style.width = 'min(1200px,calc(100dvw - 16px))';
      }
    }
    if (frases(el)) el.classList.add('rbx-frases');
  }

  function varrer() {
    var c = document.body ? document.body.children : [], jogando = false;
    for (var i = 0; i < c.length; i++) { aplicar(c[i]); if (c[i].classList && c[i].classList.contains('rbx-full')) jogando = true; }
    if (document.body) document.body.classList.toggle('rbx-jogando', jogando);
  }

  function iniciar() {
    varrer();
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var add = muts[i].addedNodes;
        for (var j = 0; j < add.length; j++) {
          aplicar(add[j]);
          /* o conteúdo do jogo (ex.: frases) pode entrar logo depois */
          if (add[j] && add[j].nodeType === 1) {
            (function (el) { setTimeout(function () { aplicar(el); }, 60); })(add[j]);
          }
        }
      }
      varrer();
    }).observe(document.body, { childList: true });
    var t = null;
    function aoRedimensionar() {
      clearTimeout(t);
      t = setTimeout(function () {
        varrer();
        try { window.dispatchEvent(new Event('resize')); } catch (e) {}
      }, 120);
    }
    window.addEventListener('orientationchange', aoRedimensionar);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', aoRedimensionar);
  }

  if (document.body) iniciar();
  else document.addEventListener('DOMContentLoaded', iniciar);
})();
