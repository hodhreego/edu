/* RobIox — Reino das Cinzas — RPG ⚔️ (jogo NOVO dentro do RobIox)
   RPG de ação 3D original, sombrio e bonito: ruínas ao entardecer, fogueiras de
   descanso, esqueletos e guerreiros sombrios, um chefão no fim da área, moedas,
   experiência e perguntas educativas que dão vantagem na luta.
   Tudo desenhado em código (sem marcas/personagens/músicas de terceiros e sem
   assets externos). Requer THREE (three.js r128 já carregado pelo robiox.html).
   Usa RBX_QZ/RBX_QZKIT e EduFX quando presentes, com reserva própria se faltarem.
   Progresso em localStorage: edu_rpgcinzas_<login|geral> (prefixo edu_ entra no
   espelho da conta do aluno do edu-auth.js) + api.prog quando disponível.
   Qualidade adaptativa: leve (Galaxy A03: sem sombras, pixelRatio 1, poucas
   partículas), medio, alto (PC forte: sombras, pixelRatio até 2). */
(function () {
  'use strict';
  var ROOT = (typeof window !== 'undefined') ? window : globalThis;

  /* ================= lógica pura (testável em Node, sem DOM) ================= */
  var DIFICULDADES = {
    facil:   { id: 'facil',   nome: 'Fácil',   icone: '🌱', vidaInimigo: 0.7, danoInimigo: 0.5, velInimigo: 0.85, recompensa: 1,
               desc: 'Inimigos com 0,7× de vida e 0,5× de dano. Recompensa 1×.' },
    medio:   { id: 'medio',   nome: 'Médio',   icone: '⚔️', vidaInimigo: 1,   danoInimigo: 1,   velInimigo: 1,    recompensa: 1.5,
               desc: 'Inimigos normais (1× vida e dano). Recompensa 1,5×.' },
    dificil: { id: 'dificil', nome: 'Difícil', icone: '💀', vidaInimigo: 1.6, danoInimigo: 1.8, velInimigo: 1.18, recompensa: 2.5,
               desc: 'Inimigos com 1,6× de vida, 1,8× de dano e mais rápidos. Recompensa 2,5×!' }
  };
  var TIPOS_INIMIGO = {
    esqueleto: { nome: 'Esqueleto Errante',   vida: 42,  dano: 9,  velocidade: 2.7, alcance: 2.1, moedas: 12,  xp: 18,  raio: 0.55, escala: 1 },
    guerreiro: { nome: 'Guerreiro Sombrio',   vida: 78,  dano: 14, velocidade: 2.4, alcance: 2.3, moedas: 22,  xp: 32,  raio: 0.6,  escala: 1.08 },
    chefao:    { nome: 'Guardião das Cinzas', vida: 360, dano: 23, velocidade: 2.1, alcance: 3.5, moedas: 160, xp: 200, raio: 1.05, escala: 1.85 }
  };
  var CUSTOS = { leve: 18, pesado: 35, rolamento: 25, defesa: 18, pulo: 0 };
  var SAVE_PADRAO = { nivel: 1, xp: 0, moedas: 0, dificuldade: 'medio', chefaoDerrotado: false,
                      checkpoint: 0, acertos: 0, derrotados: 0, _ts: 0 };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dif(id) { return DIFICULDADES[id] || DIFICULDADES.medio; }
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function vidaMaxima(nivel) { return 100 + (Math.max(1, nivel | 0) - 1) * 18; }
  function energiaMaxima(nivel) { return 100 + (Math.max(1, nivel | 0) - 1) * 6; }
  function xpParaSubir(nivel) { return 80 + (Math.max(1, nivel | 0) - 1) * 50; } /* XP p/ sair deste nível */
  /* Dano que o jogador causa: base 16, +12% por nível, pesado 1,9×, bônus da pergunta 1,5×. */
  function dano(nivel, pesado, comBonus) {
    return Math.max(1, Math.round(16 * (1 + (Math.max(1, nivel | 0) - 1) * 0.12) * (pesado ? 1.9 : 1) * (comBonus ? 1.5 : 1)));
  }
  /* Dano que o jogador recebe: rolamento = 0 (invencível), defesa = 30%, dificuldade multiplica. */
  function danoRecebido(base, dificuldadeId, defendendo, rolando) {
    if (rolando) return 0;
    return Math.max(0, Math.round(base * dif(dificuldadeId).danoInimigo * (defendendo ? 0.3 : 1)));
  }
  function recompensa(base, dificuldadeId) { return Math.round(base * dif(dificuldadeId).recompensa); }
  function perdaAoMorrer(moedas) { return Math.floor(Math.max(0, moedas | 0) * 0.10); } /* perde 10% */
  function custoEnergia(acao) { return CUSTOS[acao] || 0; }
  /* Estatísticas de um inimigo já escaladas pela dificuldade. */
  function statsInimigo(tipo, dificuldadeId) {
    var b = TIPOS_INIMIGO[tipo] || TIPOS_INIMIGO.esqueleto, d = dif(dificuldadeId);
    return { tipo: tipo, nome: b.nome, vida: Math.round(b.vida * d.vidaInimigo), dano: b.dano,
             velocidade: b.velocidade * d.velInimigo, alcance: b.alcance,
             moedas: recompensa(b.moedas, dificuldadeId), xp: recompensa(b.xp, dificuldadeId),
             raio: b.raio, escala: b.escala };
  }
  /* Aplica XP sem mutar a entrada: devolve {nivel, xp, subiu (quantos níveis)}. */
  function aplicarXp(nivel, xp, ganho) {
    nivel = Math.max(1, nivel | 0); xp = Math.max(0, xp | 0) + Math.max(0, ganho | 0);
    var subiu = 0;
    while (xp >= xpParaSubir(nivel)) { xp -= xpParaSubir(nivel); nivel++; subiu++; }
    return { nivel: nivel, xp: xp, subiu: subiu };
  }
  /* O golpe acerta? distância dentro do alcance e alvo dentro do arco da frente (dot > 0,15). */
  function golpeAcerta(distancia, alcance, dotFrente) {
    return distancia <= alcance && (distancia < 1.2 || dotFrente > 0.15);
  }
  /* Empurra (x,z) para fora dos círculos de obstáculo [{x,z,r}]; devolve {x,z} novo. */
  function colisaoCirculos(x, z, obstaculos, raioJogador) {
    var rj = raioJogador == null ? 0.55 : raioJogador;
    for (var i = 0; i < (obstaculos || []).length; i++) {
      var o = obstaculos[i], dx = x - o.x, dz = z - o.z, min = o.r + rj, d2 = dx * dx + dz * dz;
      if (d2 < min * min) {
        var d = Math.sqrt(d2);
        if (d < 0.001) { x = o.x + min; continue; }
        x = o.x + dx / d * min; z = o.z + dz / d * min;
      }
    }
    return { x: x, z: z };
  }
  /* Mescla dois saves pelo MAIOR progresso (local × api.prog): nada se perde. */
  function mesclarSave(a, b) {
    var r = {}, k;
    for (k in SAVE_PADRAO) r[k] = SAVE_PADRAO[k];
    a = a && typeof a === 'object' ? a : {}; b = b && typeof b === 'object' ? b : {};
    var progA = (a.nivel || 1) * 100000 + (a.xp || 0), progB = (b.nivel || 1) * 100000 + (b.xp || 0);
    var maior = progB > progA ? b : a, maisNovo = (b._ts || 0) > (a._ts || 0) ? b : a;
    r.nivel = Math.max(1, maior.nivel | 0 || 1); r.xp = Math.max(0, maior.xp | 0);
    r.moedas = Math.max(a.moedas | 0, b.moedas | 0, 0);
    r.acertos = Math.max(a.acertos | 0, b.acertos | 0, 0);
    r.derrotados = Math.max(a.derrotados | 0, b.derrotados | 0, 0);
    r.chefaoDerrotado = !!(a.chefaoDerrotado || b.chefaoDerrotado);
    r.checkpoint = clamp(maior.checkpoint | 0, 0, 1);
    r.dificuldade = DIFICULDADES[maisNovo.dificuldade] ? maisNovo.dificuldade : 'medio';
    r._ts = Math.max(a._ts || 0, b._ts || 0);
    return r;
  }
  /* Pergunta reserva de contas (se o RBX_QZ não estiver presente). R = função 0..1. */
  function perguntaReserva(R) {
    R = R || Math.random;
    var tipo = Math.floor(R() * 3), a, b, resp, txt;
    if (tipo === 0) { a = 4 + Math.floor(R() * 40); b = 3 + Math.floor(R() * 35); resp = a + b; txt = 'Quanto é ' + a + ' + ' + b + '?'; }
    else if (tipo === 1) { a = 9 + Math.floor(R() * 45); b = 2 + Math.floor(R() * (a - 3)); resp = a - b; txt = 'Quanto é ' + a + ' − ' + b + '?'; }
    else { a = 3 + Math.floor(R() * 8); b = 3 + Math.floor(R() * 8); resp = a * b; txt = 'Quanto é ' + a + ' × ' + b + '?'; }
    var erradas = [resp + 2, resp - 1].filter(function (v) { return v !== resp && v >= 0; });
    while (erradas.length < 2) erradas.push(resp + 5 + erradas.length);
    return { q: txt, a: String(resp), d: erradas.map(String),
             e: txt.replace('Quanto é ', '').replace('?', '') + ' = ' + resp + '.', topic: 'Contas', tier: 1 };
  }
  function loginAtual() {
    try {
      var l = (ROOT.EDU_LOGIN && ROOT.EDU_LOGIN()) || ROOT.RBX_LOGIN ||
        (typeof localStorage !== 'undefined' && localStorage.getItem('edu_login')) || '';
      l = String(l || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24);
      return l || 'geral';
    } catch (e) { return 'geral'; }
  }
  function chaveSave(login) { return 'edu_rpgcinzas_' + (login || loginAtual()); }

  ROOT.RBX_RPG_CINZAS = { DIFICULDADES: DIFICULDADES, TIPOS_INIMIGO: TIPOS_INIMIGO, CUSTOS: CUSTOS,
    SAVE_PADRAO: SAVE_PADRAO, clamp: clamp, dif: dif, vidaMaxima: vidaMaxima, energiaMaxima: energiaMaxima,
    xpParaSubir: xpParaSubir, dano: dano, danoRecebido: danoRecebido, recompensa: recompensa,
    perdaAoMorrer: perdaAoMorrer, custoEnergia: custoEnergia, statsInimigo: statsInimigo,
    aplicarXp: aplicarXp, golpeAcerta: golpeAcerta, colisaoCirculos: colisaoCirculos,
    mesclarSave: mesclarSave, perguntaReserva: perguntaReserva, chaveSave: chaveSave };
  if (typeof module !== 'undefined' && module.exports) module.exports = ROOT.RBX_RPG_CINZAS;

  /* ================= registro no RobIox ================= */
  ROOT.RBX_JOGOS = ROOT.RBX_JOGOS || {};
  ROOT.RBX_JOGOS.rpgcinzas = {
    nome: 'Reino das Cinzas — RPG ⚔️', icone: '⚔️', destaque: true, servidor: true,
    console: 'ps2',
    desc: 'RPG de ação sombrio: explore as ruínas, descanse nas fogueiras, derrote esqueletos e o Guardião das Cinzas!',
    start: function (api) {
      try { jogar(api || {}); }
      catch (e) {
        try { console.error(e); } catch (x) {}
        var w = document.querySelector('.rpgc-wrap'); if (w && w.parentNode) w.parentNode.removeChild(w);
        if (api && api.onClose) api.onClose();
      }
    }
  };

  function jogar(api) {
    var T = ROOT.THREE, K = ROOT.RBX_QZKIT, QZ = ROOT.RBX_QZ;
    if (!T) { try { api.say && api.say('Reino das Cinzas: carregando…', 1800); } catch (e) {} if (api.onClose) api.onClose(); return; }
    var fechado = false, ouvintes = [], timers = [];
    function on(alvo, ev, fn, opts) { alvo.addEventListener(ev, fn, opts); ouvintes.push([alvo, ev, fn, opts]); }
    function depois(ms, fn) { var id = setTimeout(function () { if (!fechado) fn(); }, ms); timers.push(id); return id; }

    /* ---------- qualidade adaptativa (Galaxy A03 = leve; PC forte = alto) ---------- */
    var nivelQ = 'medio', gfxCfg = {};
    try {
      nivelQ = (ROOT.EduFX && EduFX.quality && EduFX.quality.nivel) ||
        (ROOT.EduQualidade && EduQualidade.nivel) || localStorage.getItem('edu_qualidade') || nivelQ;
      if (!/^(leve|medio|alto)$/.test(nivelQ)) nivelQ = 'medio';
      gfxCfg = JSON.parse(localStorage.getItem('edu_gfx') || '{}');
    } catch (e) {}
    var Q = {
      nivel: nivelQ,
      sombras: nivelQ === 'alto' && gfxCfg.sombras !== false, /* sombras só no alto */
      sombraMapa: 2048,
      dpr: nivelQ === 'alto' ? 2 : nivelQ === 'medio' ? 1.5 : 1,
      particulas: nivelQ === 'alto' ? 150 : nivelQ === 'medio' ? 85 : 38,
      estrelas: nivelQ === 'alto' ? 450 : nivelQ === 'medio' ? 260 : 120,
      cinzas: nivelQ === 'alto' ? 220 : nivelQ === 'medio' ? 130 : 55,
      fogo: nivelQ === 'alto' ? 60 : nivelQ === 'medio' ? 38 : 18,
      decoracao: nivelQ === 'alto' ? 1 : nivelQ === 'medio' ? 0.75 : 0.5,
      tex: nivelQ === 'leve' ? 128 : 256
    };

    /* ---------- cores do avatar: EduFX.avatar() > api.avatarColors > padrão ---------- */
    var av = { pele: '#f2c79b', cabelo: '#3b2416', roupa: '#7a1f2b', calca: '#2b2f3a' };
    try {
      var ea = (ROOT.EduFX && EduFX.avatar) ? EduFX.avatar() : JSON.parse(localStorage.getItem('edu_avatar') || 'null');
      if (ea && ea.pele) { av.pele = ea.pele; av.cabelo = ea.cabelo; av.roupa = ea.roupa; }
      else if (api.avatarColors) { av.pele = api.avatarColors.skin; av.cabelo = api.avatarColors.hair; av.roupa = api.avatarColors.shirt; av.calca = api.avatarColors.pants; }
    } catch (e) {}

    /* ---------- progresso salvo (espelho edu_* da conta + api.prog, maior progresso) ---------- */
    var CHAVE = chaveSave();
    var save = mesclarSave(null, null);
    try {
      var lido = JSON.parse(localStorage.getItem(CHAVE) || 'null');
      var viaApi = api.prog && api.prog.get && api.prog.get('rpgcinzas');
      save = mesclarSave(lido, viaApi);
    } catch (e) {}
    function salvar() {
      save._ts = Date.now();
      try { localStorage.setItem(CHAVE, JSON.stringify(save)); } catch (e) {}
      try { if (api.prog && api.prog.set) api.prog.set('rpgcinzas', save); } catch (e) {}
    }

    /* ---------- DOM: overlay fullscreen, HUD, pergunta embaixo, toque ---------- */
    var wrap;
    if (K && K.wrap) wrap = K.wrap(); else { wrap = document.createElement('div'); document.body.appendChild(wrap); }
    wrap.classList.add('rpgc-wrap');
    var css = document.createElement('style');
    css.textContent =
      '.rpgc-wrap{position:fixed;inset:0;z-index:2147483590;overflow:hidden;background:#17101f;touch-action:none;user-select:none;-webkit-user-select:none;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#f5ead9}' +
      '.rpgc-wrap canvas.rpgc-c{position:absolute;inset:0;width:100%;height:100%;display:block}' +
      '.rpgc-hud{position:absolute;left:12px;top:12px;z-index:15;width:min(330px,58vw);pointer-events:none;text-shadow:0 2px 3px rgba(0,0,0,.8)}' +
      '.rpgc-barra{height:17px;border:2px solid rgba(245,234,217,.75);border-radius:9px;background:rgba(10,6,16,.72);overflow:hidden;margin-bottom:5px;box-shadow:0 3px 10px rgba(0,0,0,.5)}' +
      '.rpgc-barra i{display:block;height:100%;width:100%;transition:width .18s}' +
      '.rpgc-vida i{background:linear-gradient(90deg,#8f1d2c,#e0344a)}' +
      '.rpgc-energia{height:12px}.rpgc-energia i{background:linear-gradient(90deg,#1d7a4a,#3ddc84)}' +
      '.rpgc-chips{display:flex;gap:6px;flex-wrap:wrap}.rpgc-chips span{background:rgba(10,6,16,.68);border:2px solid rgba(245,234,217,.4);border-radius:11px;padding:3px 10px;font-weight:900;font-size:14px}' +
      '.rpgc-chefao{position:absolute;left:50%;bottom:26px;transform:translateX(-50%);z-index:14;width:min(620px,86vw);text-align:center;pointer-events:none;display:none;text-shadow:0 2px 4px #000}' +
      '.rpgc-chefao .nome{font-weight:900;letter-spacing:.14em;text-transform:uppercase;font-size:clamp(13px,2.6vw,18px);color:#ffd9a0}' +
      '.rpgc-chefao .barra{height:13px;border:2px solid rgba(255,217,160,.85);border-radius:7px;background:rgba(10,6,16,.75);overflow:hidden;margin-top:3px}' +
      '.rpgc-chefao .barra i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#7a1020,#ff5a3d);transition:width .2s}' +
      '.rpgc-toast{position:absolute;left:50%;top:19%;transform:translate(-50%,-50%) scale(.88);z-index:25;max-width:92vw;text-align:center;font-weight:900;font-size:clamp(19px,4.6vw,36px);line-height:1.25;text-shadow:0 3px 0 rgba(0,0,0,.6),0 0 20px rgba(0,0,0,.6);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;white-space:pre-line}' +
      '.rpgc-toast.on{opacity:1;transform:translate(-50%,-50%) scale(1)}' +
      '.rpgc-prompt{position:absolute;left:50%;bottom:118px;transform:translateX(-50%);z-index:16;background:rgba(10,6,16,.78);border:2px solid #ffb03d;border-radius:13px;padding:7px 16px;font-weight:900;font-size:15px;display:none;pointer-events:none;white-space:nowrap}' +
      '.rpgc-dano{position:absolute;inset:0;z-index:12;pointer-events:none;box-shadow:inset 0 0 90px 30px rgba(200,20,40,.0);transition:box-shadow .12s}' +
      '.rpgc-pergunta{position:absolute;left:50%;bottom:14px;transform:translate(-50%,150%);z-index:30;width:min(640px,calc(100% - 350px));min-width:min(300px,94vw);background:linear-gradient(160deg,rgba(26,16,38,.97),rgba(66,26,30,.97));border:3px solid #ffb03d;border-radius:18px;padding:10px 14px 12px;box-shadow:0 14px 44px rgba(0,0,0,.6);transition:transform .28s ease;text-align:center}' +
      '.rpgc-pergunta.on{transform:translate(-50%,0)}' +
      '.rpgc-pergunta .tit{font-weight:900;font-size:12px;letter-spacing:.07em;text-transform:uppercase;color:#ffb03d}' +
      '.rpgc-pergunta .q{font-weight:900;font-size:clamp(17px,3.6vw,24px);line-height:1.25;margin:4px 0 8px}' +
      '.rpgc-pergunta .alts{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}' +
      '.rpgc-pergunta .alts button{border:0;border-radius:12px;min-height:50px;padding:8px 16px;font-weight:900;font-size:16px;color:#fff;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.45)}' +
      '.rpgc-pergunta .dica{font-size:12.5px;opacity:.88;margin-top:7px;font-weight:700}' +
      '.rpgc-pergunta .depois{background:none;border:0;color:#ffd9a0;font-weight:800;font-size:13px;cursor:pointer;margin-top:6px;text-decoration:underline}' +
      '.rpgc-joy{position:absolute;left:16px;bottom:58px;z-index:20;width:124px;height:124px;border-radius:50%;background:rgba(255,255,255,.12);border:2px solid rgba(255,255,255,.45);display:none;align-items:center;justify-content:center;touch-action:none}' +
      '.rpgc-joy i{width:54px;height:54px;border-radius:50%;background:rgba(255,255,255,.55);pointer-events:none}' +
      '.rpgc-botoes{position:absolute;right:12px;bottom:44px;z-index:20;display:none;width:196px;height:196px}' +
      '.rpgc-botoes button{position:absolute;border-radius:50%;border:3px solid rgba(255,255,255,.65);color:#fff;font-weight:900;touch-action:none;box-shadow:0 5px 0 rgba(0,0,0,.45),0 8px 16px rgba(0,0,0,.4);text-shadow:0 1px 2px rgba(0,0,0,.6)}' +
      '.rpgc-b-atk{right:0;bottom:52px;width:88px;height:88px;font-size:17px;background:radial-gradient(circle at 35% 30%,#ff9a5a,#c33d1d 65%,#7a1f10)}' +
      '.rpgc-b-pesado{right:96px;bottom:118px;width:66px;height:66px;font-size:12px;background:radial-gradient(circle at 35% 30%,#c98aff,#6d28d9 65%,#3b1478)}' +
      '.rpgc-b-rolar{right:104px;bottom:30px;width:66px;height:66px;font-size:12px;background:radial-gradient(circle at 35% 30%,#7dd3fc,#2563eb 65%,#173a7a)}' +
      '.rpgc-b-defesa{right:22px;bottom:150px;width:62px;height:62px;font-size:11px;background:radial-gradient(circle at 35% 30%,#a7f3d0,#059669 65%,#064e3b)}' +
      '.rpgc-b-pular{right:0;bottom:0;width:58px;height:58px;font-size:11px;background:radial-gradient(circle at 35% 30%,#ffe27a,#d97706 65%,#7c3a06)}' +
      '.rpgc-b-fogo{position:absolute;left:50%;bottom:196px;transform:translateX(-50%);z-index:21;display:none;border-radius:99px;border:3px solid #ffb03d;background:rgba(66,26,10,.92);color:#ffe9c9;font-weight:900;font-size:16px;padding:12px 22px;touch-action:none;box-shadow:0 6px 18px rgba(0,0,0,.5)}' +
      '.rpgc-wrap.touch .rpgc-joy{display:flex}.rpgc-wrap.touch .rpgc-botoes{display:block}' +
      '@media (max-width:760px){.rpgc-pergunta{width:calc(100% - 16px);bottom:216px}.rpgc-prompt{bottom:212px}.rpgc-chefao{bottom:auto;top:96px}}' +
      '.rpgc-menu{position:absolute;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;padding:14px;background:radial-gradient(circle at 50% 16%,rgba(122,42,30,.55),rgba(8,5,16,.9) 74%)}' +
      '.rpgc-menu .box{width:min(640px,100%);max-height:100%;overflow:auto;background:rgba(16,10,26,.86);border:2px solid rgba(255,176,61,.5);border-radius:20px;padding:18px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.6)}' +
      '.rpgc-menu h2{margin:2px 0 4px;font-size:clamp(24px,5.4vw,38px);letter-spacing:.02em;color:#ffe9c9;text-shadow:0 3px 0 rgba(0,0,0,.55)}' +
      '.rpgc-menu p{margin:6px 0;font-weight:700;line-height:1.45;color:#e8dcc8}' +
      '.rpgc-difs{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin:13px 0 4px}' +
      '.rpgc-difs button{border:3px solid rgba(255,255,255,.25);border-radius:16px;padding:12px 6px;font-weight:900;font-size:16px;color:#fff;cursor:pointer;min-height:78px;box-shadow:0 5px 0 rgba(0,0,0,.4)}' +
      '.rpgc-difs button small{display:block;font-weight:700;font-size:11.5px;opacity:.92;margin-top:4px;line-height:1.3}' +
      '.rpgc-difs button.on{border-color:#ffd24d;outline:3px solid rgba(255,210,77,.55);transform:scale(1.03)}' +
      '.rpgc-comecar{border:0;border-radius:16px;padding:15px 34px;font-weight:900;font-size:19px;color:#2a1408;background:linear-gradient(180deg,#ffd24d,#f59e0b);cursor:pointer;box-shadow:0 6px 0 #7c3a06;margin-top:12px}' +
      '.rpgc-denovo{background:none;border:2px solid rgba(255,217,160,.6);border-radius:13px;color:#ffe9c9;font-weight:800;padding:9px 16px;cursor:pointer;margin-top:10px}';
    wrap.appendChild(css);
    var isTouch = ('ontouchstart' in ROOT) || (navigator.maxTouchPoints || 0) > 0;
    if (isTouch) wrap.classList.add('touch');

    var hudEl = document.createElement('div'); hudEl.className = 'rpgc-hud';
    hudEl.innerHTML = '<div class="rpgc-barra rpgc-vida"><i></i></div>' +
      '<div class="rpgc-barra rpgc-energia"><i></i></div><div class="rpgc-chips"></div>';
    wrap.appendChild(hudEl);
    var vidaBar = hudEl.querySelector('.rpgc-vida i'), energiaBar = hudEl.querySelector('.rpgc-energia i'),
        chipsEl = hudEl.querySelector('.rpgc-chips');
    var chefaoEl = document.createElement('div'); chefaoEl.className = 'rpgc-chefao';
    chefaoEl.innerHTML = '<div class="nome">👑 Guardião das Cinzas</div><div class="barra"><i></i></div>';
    wrap.appendChild(chefaoEl);
    var chefaoBar = chefaoEl.querySelector('.barra i');
    var toastEl = document.createElement('div'); toastEl.className = 'rpgc-toast'; wrap.appendChild(toastEl);
    var toastT = 0;
    function toast(txt, ms) { toastEl.textContent = txt; toastEl.classList.add('on'); clearTimeout(toastT); toastT = depois(ms || 1900, function () { toastEl.classList.remove('on'); }); }
    var promptEl = document.createElement('div'); promptEl.className = 'rpgc-prompt'; wrap.appendChild(promptEl);
    var danoEl = document.createElement('div'); danoEl.className = 'rpgc-dano'; wrap.appendChild(danoEl);
    var perguntaEl = document.createElement('div'); perguntaEl.className = 'rpgc-pergunta'; wrap.appendChild(perguntaEl);
    var fogoBtn = document.createElement('button'); fogoBtn.type = 'button'; fogoBtn.className = 'rpgc-b-fogo';
    fogoBtn.textContent = '🔥 Descansar na fogueira'; wrap.appendChild(fogoBtn);

    /* som curto próprio (WebAudio, respeita o mudo global edu_mudo) */
    var AC = null;
    function som(f, d, tipo, vol, desliza) {
      try {
        if (localStorage.getItem('edu_mudo') === '1' || localStorage.getItem('edu_som') === '0' || gfxCfg.sons === false) return;
        AC = AC || new (ROOT.AudioContext || ROOT.webkitAudioContext)();
        if (AC.state === 'suspended') AC.resume();
        var o = AC.createOscillator(), g = AC.createGain(), t0 = AC.currentTime;
        o.type = tipo || 'triangle'; o.frequency.setValueAtTime(f, t0);
        if (desliza) o.frequency.exponentialRampToValueAtTime(Math.max(30, desliza), t0 + d);
        g.gain.setValueAtTime(vol || 0.05, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
        o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + d + 0.02);
      } catch (e) {}
    }
    function ruido(d, vol, freq) { /* impacto: ruído filtrado */
      try {
        if (localStorage.getItem('edu_mudo') === '1' || localStorage.getItem('edu_som') === '0' || gfxCfg.sons === false) return;
        AC = AC || new (ROOT.AudioContext || ROOT.webkitAudioContext)();
        if (AC.state === 'suspended') AC.resume();
        var n = Math.floor(AC.sampleRate * d), buf = AC.createBuffer(1, n, AC.sampleRate), ch = buf.getChannelData(0);
        for (var i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
        var src = AC.createBufferSource(); src.buffer = buf;
        var flt = AC.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = freq || 900;
        var g = AC.createGain(); g.gain.setValueAtTime(vol || 0.09, AC.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + d);
        src.connect(flt); flt.connect(g); g.connect(AC.destination); src.start();
      } catch (e) {}
    }

    /* ---------- cena 3D ---------- */
    var ren = new T.WebGLRenderer({ antialias: Q.nivel !== 'leve', powerPreference: 'high-performance' });
    ren.domElement.className = 'rpgc-c';
    var dprAtual = Math.min(ROOT.devicePixelRatio || 1, Q.dpr);
    ren.setPixelRatio(dprAtual);
    if (T.sRGBEncoding) ren.outputEncoding = T.sRGBEncoding;
    ren.shadowMap.enabled = Q.sombras;
    if (Q.sombras) ren.shadowMap.type = T.PCFSoftShadowMap;
    wrap.insertBefore(ren.domElement, wrap.firstChild);
    var sc = new T.Scene();
    sc.fog = new T.Fog(0x2e1d2b, Q.nivel === 'leve' ? 24 : 30, Q.nivel === 'leve' ? 78 : 105);
    var cam = new T.PerspectiveCamera(60, 1, 0.1, 420);
    function resize() {
      var w = wrap.clientWidth || innerWidth, h = wrap.clientHeight || innerHeight;
      ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    }
    resize(); on(ROOT, 'resize', resize);
    function corSRGB(hex) { var c = new T.Color(hex); if (c.convertSRGBToLinear) c.convertSRGBToLinear(); return c; }
    sc.add(new T.HemisphereLight(0x8a7bd8, 0x3a2418, 0.62));
    var luaLuz = new T.DirectionalLight(0xbdd0ff, 0.85);
    luaLuz.position.set(-26, 38, -18); luaLuz.castShadow = Q.sombras;
    if (Q.sombras) {
      luaLuz.shadow.mapSize.set(Q.sombraMapa, Q.sombraMapa);
      luaLuz.shadow.camera.left = -30; luaLuz.shadow.camera.right = 30;
      luaLuz.shadow.camera.top = 30; luaLuz.shadow.camera.bottom = -30;
      luaLuz.shadow.camera.near = 1; luaLuz.shadow.camera.far = 110; luaLuz.shadow.bias = -0.0006;
    }
    sc.add(luaLuz); sc.add(luaLuz.target);
    var porDoSol = new T.DirectionalLight(0xff8a4d, 0.5); porDoSol.position.set(30, 9, -45); sc.add(porDoSol);

    /* céu gradiente entardecer/noite + lua + estrelas */
    (function ceu() {
      var geo = new T.SphereGeometry(330, Q.nivel === 'leve' ? 14 : 24, 14);
      var cores = new Float32Array(geo.attributes.position.count * 3);
      var topo = corSRGB(0x0d1230), meio = corSRGB(0x4a2448), baixo = corSRGB(0xc95a2e), tmp = new T.Color();
      for (var i = 0; i < geo.attributes.position.count; i++) {
        var k = clamp(geo.attributes.position.getY(i) / 330 * 0.5 + 0.5, 0, 1);
        if (k < 0.52) tmp.copy(baixo).lerp(meio, clamp(k / 0.52, 0, 1));
        else tmp.copy(meio).lerp(topo, Math.pow((k - 0.52) / 0.48, 1.2));
        cores[i * 3] = tmp.r; cores[i * 3 + 1] = tmp.g; cores[i * 3 + 2] = tmp.b;
      }
      geo.setAttribute('color', new T.BufferAttribute(cores, 3));
      var m = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false }));
      m.renderOrder = -10; sc.add(m);
      var lua = new T.Mesh(new T.CircleGeometry(13, 28),
        new T.MeshBasicMaterial({ color: corSRGB(0xf4ecd8), fog: false }));
      lua.position.set(-95, 108, -240); lua.lookAt(0, 0, 0); sc.add(lua);
      var haloC = document.createElement('canvas'); haloC.width = haloC.height = 128;
      var hg = haloC.getContext('2d'), gr = hg.createRadialGradient(64, 64, 4, 64, 64, 64);
      gr.addColorStop(0, 'rgba(244,236,216,.75)'); gr.addColorStop(1, 'rgba(244,236,216,0)');
      hg.fillStyle = gr; hg.fillRect(0, 0, 128, 128);
      var halo = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(haloC), transparent: true, fog: false, depthWrite: false }));
      halo.position.copy(lua.position); halo.scale.set(95, 95, 1); sc.add(halo);
      var pos = new Float32Array(Q.estrelas * 3), R = rng(4242);
      for (var s = 0; s < Q.estrelas; s++) {
        var a = R() * Math.PI * 2, e = 0.22 + R() * 1.25, r = 300;
        pos[s * 3] = Math.cos(a) * Math.cos(e) * r;
        pos[s * 3 + 1] = Math.sin(e) * r;
        pos[s * 3 + 2] = Math.sin(a) * Math.cos(e) * r;
      }
      var sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(pos, 3));
      sc.add(new T.Points(sg, new T.PointsMaterial({ color: 0xdfe8ff, size: 1.7, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 })));
    })();

    /* ---------- materiais / texturas procedurais ---------- */
    function matCor(hex, emissivo) {
      var m = new T.MeshLambertMaterial({ color: corSRGB(hex) });
      if (emissivo) m.emissive = corSRGB(emissivo);
      m.userData.emissivoBase = emissivo || 0;
      return m;
    }
    function texturaChao() {
      var s = Q.tex, c = document.createElement('canvas'); c.width = c.height = s;
      var g = c.getContext('2d'), R = rng(777);
      g.fillStyle = '#3d3340'; g.fillRect(0, 0, s, s);
      for (var i = 0; i < 260; i++) { /* manchas de cinza e terra */
        g.fillStyle = ['rgba(24,18,28,.35)', 'rgba(96,80,88,.3)', 'rgba(64,48,40,.35)', 'rgba(140,128,130,.18)'][i % 4];
        g.beginPath(); g.arc(R() * s, R() * s, 3 + R() * s * 0.09, 0, 7); g.fill();
      }
      g.strokeStyle = 'rgba(16,12,20,.55)'; g.lineWidth = 1.6;
      for (var j = 0; j < 9; j++) { /* rachaduras */
        g.beginPath(); var px = R() * s, py = R() * s; g.moveTo(px, py);
        for (var q = 0; q < 5; q++) { px += (R() - 0.5) * s * 0.24; py += (R() - 0.5) * s * 0.24; g.lineTo(px, py); }
        g.stroke();
      }
      for (var e = 0; e < 46; e++) { /* brasinhas apagadas */
        g.fillStyle = e % 5 ? 'rgba(255,140,60,.5)' : 'rgba(255,200,90,.8)';
        g.fillRect(R() * s, R() * s, 2.2, 2.2);
      }
      for (var p = 0; p < 60; p++) { g.fillStyle = 'rgba(180,170,175,.35)'; g.fillRect(R() * s, R() * s, 2.6, 1.8); }
      var t = new T.CanvasTexture(c);
      t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(16, 16);
      if (T.sRGBEncoding) t.encoding = T.sRGBEncoding;
      t.anisotropy = Q.nivel === 'alto' ? 4 : 1;
      return t;
    }
    function spriteTexto(txt, corFundo, corTexto) {
      var c = document.createElement('canvas'); c.width = 384; c.height = 112;
      var g = c.getContext('2d');
      g.fillStyle = corFundo || 'rgba(16,10,26,.88)';
      g.beginPath();
      if (g.roundRect) g.roundRect(6, 12, 372, 88, 24); else g.rect(6, 12, 372, 88);
      g.fill(); g.strokeStyle = '#ffb03d'; g.lineWidth = 5; g.stroke();
      g.fillStyle = corTexto || '#ffe9c9'; g.textAlign = 'center'; g.textBaseline = 'middle';
      var fonte = 42; g.font = '900 ' + fonte + 'px system-ui,Arial';
      while (g.measureText(txt).width > 340 && fonte > 18) { fonte -= 4; g.font = '900 ' + fonte + 'px system-ui,Arial'; }
      g.fillText(txt, 192, 58);
      var t = new T.CanvasTexture(c); if (T.sRGBEncoding) t.encoding = T.sRGBEncoding;
      var sp = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
      sp.scale.set(4.4, 1.28, 1);
      return sp;
    }

    /* ---------- mundo: chão, ruínas, árvores mortas, rochas, fogueiras ---------- */
    var obstaculos = []; /* {x,z,r,h} círculos de colisão simples */
    var mundo = new T.Group(); sc.add(mundo);
    var R = rng(20261221);
    (function construirMundo() {
      var chao = new T.Mesh(new T.CircleGeometry(58, Q.nivel === 'leve' ? 28 : 44),
        new T.MeshLambertMaterial({ map: texturaChao() }));
      chao.rotation.x = -Math.PI / 2; chao.receiveShadow = Q.sombras; mundo.add(chao);
      var trilha = new T.Mesh(new T.PlaneGeometry(7, 82), matCor(0x55464a));
      trilha.rotation.x = -Math.PI / 2; trilha.position.set(0, 0.02, -2); trilha.receiveShadow = Q.sombras; mundo.add(trilha);
      var praca = new T.Mesh(new T.CircleGeometry(10.5, 30), matCor(0x4c3f4c));
      praca.rotation.x = -Math.PI / 2; praca.position.set(0, 0.03, -36); praca.receiveShadow = Q.sombras; mundo.add(praca);
      var anel = new T.Mesh(new T.RingGeometry(9.2, 10.1, 40),
        new T.MeshBasicMaterial({ color: corSRGB(0xff8a3d), transparent: true, opacity: 0.35, side: T.DoubleSide }));
      anel.rotation.x = -Math.PI / 2; anel.position.set(0, 0.06, -36); mundo.add(anel);

      var pedra = matCor(0x6e6472), pedraEscura = matCor(0x4c4353), madeira = matCor(0x4a3220),
          troncoMat = matCor(0x2e2226), rochaMat = matCor(0x59505e);
      function caixa(w, h, d, m, x, y, z, ry) {
        var me = new T.Mesh(new T.BoxGeometry(w, h, d), m);
        me.position.set(x, y, z); if (ry) me.rotation.y = ry;
        me.castShadow = Q.sombras; me.receiveShadow = Q.sombras; mundo.add(me); return me;
      }
      function pilar(x, z, altura, tombado) {
        var g = new T.Group(); g.position.set(x, 0, z); mundo.add(g);
        var base = new T.Mesh(new T.BoxGeometry(1.7, 0.7, 1.7), pedraEscura);
        base.position.y = 0.35; base.castShadow = Q.sombras; base.receiveShadow = Q.sombras; g.add(base);
        var fuste = new T.Mesh(new T.CylinderGeometry(0.58, 0.68, altura, Q.nivel === 'leve' ? 9 : 14), pedra);
        fuste.position.y = 0.7 + altura / 2; fuste.castShadow = Q.sombras; fuste.receiveShadow = Q.sombras; g.add(fuste);
        if (altura > 3.4) {
          var cap = new T.Mesh(new T.BoxGeometry(1.6, 0.55, 1.6), pedraEscura);
          cap.position.y = 0.95 + altura; cap.castShadow = Q.sombras; g.add(cap);
        }
        if (tombado) { g.rotation.z = 0.16; }
        obstaculos.push({ x: x, z: z, r: 1.0, h: 9 });
      }
      /* fileiras de pilares das ruínas (alguns quebrados/tombados) */
      [-13, 13].forEach(function (x) {
        for (var z = 26; z >= -18; z -= 11) pilar(x + (R() - 0.5) * 1.5, z + (R() - 0.5) * 2, 2 + R() * 4.6, R() < 0.3);
      });
      pilar(-8, 6, 5.8, false); pilar(9, -2, 2.4, true); pilar(-10, -20, 4.2, false); pilar(11, 18, 3.1, false);
      /* portal do chefão + muralha quebrada (passagem no meio) */
      pilar(-4.4, -24, 6.4, false); pilar(4.4, -24, 6.4, false);
      caixa(11.5, 1.1, 1.7, pedraEscura, 0, 7.6, -24);
      caixa(3.2, 1.6, 1.9, pedra, 0, 8.9, -24);
      var cristalPortal = new T.Mesh(new T.OctahedronGeometry(0.85),
        matCor(0x8a3df0, 0x4a1480));
      cristalPortal.position.set(0, 10.6, -24); mundo.add(cristalPortal);
      mundo.userData.cristalPortal = cristalPortal;
      for (var wx = -36; wx <= 36; wx += 4) {
        if (Math.abs(wx) < 5) continue;
        var wh = Math.max(1.1, 4.4 - Math.abs(wx) * 0.07 + (R() - 0.5) * 1.4);
        caixa(4.1, wh, 1.6, Math.abs(wx) % 8 < 4 ? pedra : pedraEscura, wx, wh / 2, -24 + (R() - 0.5) * 0.5, (R() - 0.5) * 0.05);
        obstaculos.push({ x: wx, z: -24, r: 2.1, h: 9 });
      }
      /* muros laterais caídos, escadaria e estátua quebrada */
      caixa(9, 2.2, 1.4, pedraEscura, -18, 1.1, 10, 0.5); obstaculos.push({ x: -18, z: 10, r: 3.4, h: 9 });
      caixa(8, 1.7, 1.4, pedra, 18, 0.85, -8, -0.4); obstaculos.push({ x: 18, z: -8, r: 3, h: 9 });
      for (var st = 0; st < 3; st++) caixa(6 - st, 0.35, 1.6, pedra, 0, 0.18 + st * 0.3, -21.5 - st * 0.9);
      var estatua = new T.Group(); estatua.position.set(-7.5, 0, -30); estatua.rotation.y = 0.5; mundo.add(estatua);
      var ped = new T.Mesh(new T.BoxGeometry(2.2, 1.6, 2.2), pedraEscura); ped.position.y = 0.8; ped.castShadow = Q.sombras; estatua.add(ped);
      var corpoEst = new T.Mesh(new T.BoxGeometry(1.3, 2.6, 0.9), pedra); corpoEst.position.y = 2.9; corpoEst.castShadow = Q.sombras; estatua.add(corpoEst);
      var cabEst = new T.Mesh(new T.BoxGeometry(0.85, 0.85, 0.85), pedra); cabEst.position.set(0.9, 1.15, 0.7); cabEst.rotation.z = 0.7; estatua.add(cabEst);
      obstaculos.push({ x: -7.5, z: -30, r: 1.7, h: 9 });

      function arvoreMorta(x, z, esc) {
        var g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(esc); mundo.add(g);
        var tronco = new T.Mesh(new T.CylinderGeometry(0.22, 0.55, 4.6, 7), troncoMat);
        tronco.position.y = 2.3; tronco.rotation.z = (R() - 0.5) * 0.22; tronco.castShadow = Q.sombras; g.add(tronco);
        for (var i = 0; i < 5; i++) {
          var galho = new T.Mesh(new T.CylinderGeometry(0.05, 0.16, 2.2 + R() * 1.4, 6), troncoMat);
          galho.position.set((R() - 0.5) * 1.4, 3.6 + R() * 1.5, (R() - 0.5) * 1.4);
          galho.rotation.set((R() - 0.5) * 1.7, R() * 6.28, 0.7 + R() * 0.9);
          galho.castShadow = Q.sombras; g.add(galho);
        }
        obstaculos.push({ x: x, z: z, r: 0.75 * esc, h: 9 });
      }
      var arvores = [[-19, 24], [20, 28], [-23, 2], [24, 6], [-17, -14], [19, -18], [-26, -32], [25, -34], [15, 34], [-15, 36]];
      arvores.slice(0, Math.max(5, Math.round(arvores.length * Q.decoracao))).forEach(function (p) { arvoreMorta(p[0], p[1], 0.85 + R() * 0.6); });

      var nRochas = Math.round(26 * Q.decoracao);
      for (var i2 = 0; i2 < nRochas; i2++) {
        var a2 = R() * Math.PI * 2, d2 = 9 + R() * 34, rx = Math.cos(a2) * d2, rz = Math.sin(a2) * d2;
        if (Math.abs(rx) < 5.5 && rz > -26) continue; /* não fechar a trilha */
        var esc2 = 0.5 + R() * 1.5;
        var rocha = new T.Mesh(new T.DodecahedronGeometry(esc2, 0), rochaMat);
        rocha.position.set(rx, esc2 * 0.42, rz); rocha.rotation.set(R() * 3, R() * 3, R() * 3);
        rocha.scale.y = 0.72; rocha.castShadow = Q.sombras; rocha.receiveShadow = Q.sombras; mundo.add(rocha);
        if (esc2 > 0.95) obstaculos.push({ x: rx, z: rz, r: esc2 * 0.95, h: esc2 });
      }
      /* cristais roxos brilhantes + tufos escuros + ossos */
      var cristalMat = matCor(0x9a4dff, 0x3d0f78);
      for (var ci = 0; ci < Math.round(12 * Q.decoracao); ci++) {
        var ca = R() * Math.PI * 2, cd = 11 + R() * 30;
        var cr = new T.Mesh(new T.OctahedronGeometry(0.32 + R() * 0.5), cristalMat);
        cr.position.set(Math.cos(ca) * cd, 0.5, Math.sin(ca) * cd);
        cr.rotation.set((R() - 0.5) * 0.7, R() * 3, (R() - 0.5) * 0.7); mundo.add(cr);
      }
      var tufoMat = matCor(0x2c3a2e);
      for (var ti = 0; ti < Math.round(70 * Q.decoracao); ti++) {
        var ta = R() * Math.PI * 2, td = 4 + R() * 42;
        var tufo = new T.Mesh(new T.ConeGeometry(0.34, 0.85 + R() * 0.7, 5), tufoMat);
        tufo.position.set(Math.cos(ta) * td, 0.4, Math.sin(ta) * td); mundo.add(tufo);
      }
      var ossoMat = matCor(0xe8e2d2);
      for (var oi = 0; oi < 8; oi++) {
        var osso = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 1.1, 6), ossoMat);
        osso.position.set((R() - 0.5) * 36, 0.1, 24 - R() * 52);
        osso.rotation.set(Math.PI / 2, 0, R() * 3); mundo.add(osso);
      }
      /* montanhas e castelo ao longe (silhuetas) */
      var montMat = matCor(0x241a30);
      for (var mi = 0; mi < 9; mi++) {
        var ma = (mi / 9) * Math.PI * 2 + 0.35;
        var mont = new T.Mesh(new T.ConeGeometry(34 + R() * 22, 30 + R() * 26, 6), montMat);
        mont.position.set(Math.cos(ma) * 150, 8, Math.sin(ma) * 150); mundo.add(mont);
      }
      var castelo = new T.Group(); castelo.position.set(38, 0, -128); mundo.add(castelo);
      [[0, 0, 16, 26], [-13, 0, 8, 36], [13, 0, 8, 31], [0, 6, 9, 44]].forEach(function (t) {
        var torre = new T.Mesh(new T.BoxGeometry(t[2], t[3], t[2]), montMat);
        torre.position.set(t[0], t[3] / 2, t[1]); castelo.add(torre);
        var telhado = new T.Mesh(new T.ConeGeometry(t[2] * 0.78, 9, 4), matCor(0x171021));
        telhado.position.set(t[0], t[3] + 4.5, t[1]); telhado.rotation.y = Math.PI / 4; castelo.add(telhado);
      });
      /* tochas do portal */
      [-3.4, 3.4].forEach(function (tx) {
        var poste = new T.Mesh(new T.CylinderGeometry(0.09, 0.12, 2.6, 7), madeira);
        poste.position.set(tx, 1.3, -22.6); poste.castShadow = Q.sombras; mundo.add(poste);
        var chama = new T.Mesh(new T.ConeGeometry(0.34, 0.95, 8), matCor(0xffa63d, 0xb34d00));
        chama.position.set(tx, 3.05, -22.6); mundo.add(chama);
        (mundo.userData.tochas = mundo.userData.tochas || []).push(chama);
        if (Q.nivel !== 'leve') {
          var tl = new T.PointLight(0xff8a3d, 0.75, 13); tl.position.set(tx, 3.1, -22.6); mundo.add(tl);
        }
        obstaculos.push({ x: tx, z: -22.6, r: 0.4, h: 9 });
      });
    })();

    /* fogueiras (checkpoint/descanso): pedras, troncos, chamas, partículas e luz */
    var fogueiras = [];
    function criarFogueira(x, z, indice) {
      var g = new T.Group(); g.position.set(x, 0, z); mundo.add(g);
      var pedraM = matCor(0x5d5464), troncoM = matCor(0x3d2817);
      for (var i = 0; i < 9; i++) {
        var a = i / 9 * Math.PI * 2;
        var p = new T.Mesh(new T.DodecahedronGeometry(0.34, 0), pedraM);
        p.position.set(Math.cos(a) * 1.05, 0.2, Math.sin(a) * 1.05); p.castShadow = Q.sombras; g.add(p);
      }
      for (var j = 0; j < 5; j++) {
        var tr = new T.Mesh(new T.CylinderGeometry(0.11, 0.14, 1.5, 6), troncoM);
        tr.position.y = 0.22; tr.rotation.set(Math.PI / 2.4, 0, j / 5 * Math.PI * 2); g.add(tr);
      }
      var espada = new T.Group(); espada.position.set(0.15, 0, 0); espada.rotation.z = 0.14; g.add(espada);
      var lamina = new T.Mesh(new T.BoxGeometry(0.09, 1.5, 0.2), matCor(0xc9d4e4, 0x222a38));
      lamina.position.y = 0.75; espada.add(lamina);
      var guarda = new T.Mesh(new T.BoxGeometry(0.55, 0.09, 0.16), matCor(0xd8a83d));
      guarda.position.y = 1.45; espada.add(guarda);
      var cabo = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.42, 7), matCor(0x2b1c10));
      cabo.position.y = 1.68; espada.add(cabo);
      var chamas = [];
      [[0.62, 1.5, 0xff7a26, 0xa83d00], [0.42, 1.15, 0xffa63d, 0xb35c00], [0.24, 0.8, 0xffd24d, 0xa87800]].forEach(function (f, fi) {
        var chama = new T.Mesh(new T.ConeGeometry(f[0], f[1], 9), matCor(f[2], f[3]));
        chama.position.y = 0.35 + f[1] / 2; chama.userData.fase = fi * 2.1; g.add(chama); chamas.push(chama);
      });
      var luz = new T.PointLight(0xff8a3d, 1.35, 17); luz.position.y = 1.7; g.add(luz);
      var rotulo = spriteTexto('🔥 Fogueira'); rotulo.position.y = 3.3; rotulo.scale.set(3.2, 0.94, 1); g.add(rotulo);
      /* partículas de faísca subindo */
      var pos = new Float32Array(Q.fogo * 3), vel = [];
      for (var s = 0; s < Q.fogo; s++) {
        pos[s * 3] = (Math.random() - 0.5) * 0.9; pos[s * 3 + 1] = Math.random() * 2.6; pos[s * 3 + 2] = (Math.random() - 0.5) * 0.9;
        vel.push(0.9 + Math.random() * 1.5);
      }
      var pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3));
      var pontos = new T.Points(pg, new T.PointsMaterial({ color: 0xffb03d, size: 0.14, transparent: true, opacity: 0.95, depthWrite: false }));
      g.add(pontos);
      obstaculos.push({ x: x, z: z, r: 1.15, h: 9 });
      fogueiras.push({ x: x, z: z, indice: indice, grupo: g, chamas: chamas, luz: luz, pontos: pontos, vel: vel });
    }
    criarFogueira(3.6, 31.5, 0);
    criarFogueira(-6, -16.5, 1);

    /* cinzas caindo no ar (ambiente) */
    var cinzas = (function () {
      var pos = new Float32Array(Q.cinzas * 3);
      for (var i = 0; i < Q.cinzas; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 90; pos[i * 3 + 1] = Math.random() * 22; pos[i * 3 + 2] = (Math.random() - 0.5) * 90;
      }
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
      var p = new T.Points(g, new T.PointsMaterial({ color: 0xcbb8c8, size: 0.13, transparent: true, opacity: 0.65, depthWrite: false }));
      sc.add(p); return p;
    })();

    /* partículas de impacto (pool de caixinhas) + números flutuantes */
    var particulas = [], partIdx = 0;
    (function () {
      var geo = new T.BoxGeometry(0.17, 0.17, 0.17);
      for (var i = 0; i < Q.particulas; i++) {
        var m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }));
        m.visible = false; sc.add(m);
        particulas.push({ m: m, vida: 0, vx: 0, vy: 0, vz: 0, vr: 0, grav: 9 });
      }
    })();
    function explodir(x, y, z, n, cor, forca, grav) {
      for (var i = 0; i < n; i++) {
        var p = particulas[partIdx++ % particulas.length], a = Math.random() * 6.28, v = (0.35 + Math.random() * 0.85) * (forca || 4.5);
        p.vida = 0.55 + Math.random() * 0.5;
        p.vx = Math.cos(a) * v; p.vz = Math.sin(a) * v; p.vy = 2 + Math.random() * (forca || 4.5);
        p.vr = (Math.random() - 0.5) * 14; p.grav = grav == null ? 10 : grav;
        p.m.position.set(x, y, z); p.m.visible = true;
        p.m.material.color = corSRGB(cor); p.m.material.opacity = 1;
        var s = 0.7 + Math.random() * 1.1; p.m.scale.set(s, s, s);
      }
    }
    var flutuantes = [], flutIdx = 0;
    (function () {
      for (var i = 0; i < 12; i++) {
        var c = document.createElement('canvas'); c.width = 256; c.height = 96;
        var tex = new T.CanvasTexture(c); if (T.sRGBEncoding) tex.encoding = T.sRGBEncoding;
        var sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 }));
        sp.scale.set(2.3, 0.86, 1); sp.visible = false; sc.add(sp);
        flutuantes.push({ sp: sp, c: c, tex: tex, vida: 0 });
      }
    })();
    function flutuar(txt, x, y, z, cor) {
      var f = flutuantes[flutIdx++ % flutuantes.length], g = f.c.getContext('2d');
      g.clearRect(0, 0, 256, 96);
      g.font = '900 52px system-ui,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 9; g.strokeStyle = 'rgba(8,4,14,.9)'; g.strokeText(txt, 128, 50);
      g.fillStyle = cor || '#ffe9c9'; g.fillText(txt, 128, 50);
      f.tex.needsUpdate = true;
      f.sp.position.set(x, y, z); f.sp.visible = true; f.sp.material.opacity = 1; f.vida = 1.05;
    }
    function flash(mats, corHex, ms) {
      mats.forEach(function (m) { m.emissive = corSRGB(corHex); });
      depois(ms || 110, function () {
        mats.forEach(function (m) { m.emissive = corSRGB(m.userData.emissivoBase || 0); });
      });
    }

    /* ---------- boneco do aluno (cores dele) com espada e escudo ---------- */
    function caixaEm(pai, w, h, d, m, x, y, z) {
      var me = new T.Mesh(new T.BoxGeometry(w, h, d), m);
      me.position.set(x, y, z); me.castShadow = Q.sombras; pai.add(me); return me;
    }
    function montarEspada(escala, corLamina, corGuarda) {
      var g = new T.Group();
      var lamina = caixaEm(g, 0.09, 1.35, 0.22, matCor(corLamina, 0x1c2432), 0, 0.86, 0);
      lamina.geometry.translate(0, 0, 0);
      var ponta = new T.Mesh(new T.ConeGeometry(0.13, 0.34, 4), matCor(corLamina, 0x1c2432));
      ponta.position.y = 1.7; ponta.rotation.y = Math.PI / 4; ponta.scale.z = 0.55; g.add(ponta);
      caixaEm(g, 0.6, 0.1, 0.18, matCor(corGuarda), 0, 0.16, 0);
      var cabo = new T.Mesh(new T.CylinderGeometry(0.065, 0.075, 0.4, 7), matCor(0x2b1c10));
      cabo.position.y = -0.08; g.add(cabo);
      var pomo = new T.Mesh(new T.SphereGeometry(0.11, 9, 7), matCor(corGuarda));
      pomo.position.y = -0.32; g.add(pomo);
      g.scale.setScalar(escala || 1);
      return g;
    }
    var boneco = new T.Group(), bonecoCorpo = new T.Group();
    boneco.add(bonecoCorpo); sc.add(boneco);
    var M = {}; /* membros articulados */
    var matsJogador = [];
    (function montarJogador() {
      var pele = matCor(av.pele), cabelo = matCor(av.cabelo), roupa = matCor(av.roupa),
          calca = matCor(av.calca), aco = matCor(0x9aa7ba, 0x141a24), couro = matCor(0x4a2f1c),
          ouro = matCor(0xd8a83d), branco = matCor(0xffffff), preto = matCor(0x14141c),
          capa = matCor(0x5e1622);
      matsJogador = [pele, cabelo, roupa, calca, aco, couro];
      [-0.24, 0.24].forEach(function (x, i) {
        var quadril = new T.Group(); quadril.position.set(x, 0.84, 0); bonecoCorpo.add(quadril);
        caixaEm(quadril, 0.4, 0.62, 0.42, calca, 0, -0.3, 0);
        caixaEm(quadril, 0.44, 0.34, 0.46, aco, 0, -0.62, 0);          /* greva */
        caixaEm(quadril, 0.46, 0.18, 0.66, couro, 0, -0.8, -0.09);    /* bota */
        M[i ? 'pernaR' : 'pernaL'] = quadril;
      });
      caixaEm(bonecoCorpo, 1.0, 0.9, 0.58, roupa, 0, 1.28, 0);         /* torso na cor do aluno */
      caixaEm(bonecoCorpo, 1.06, 0.62, 0.2, aco, 0, 1.42, -0.3);      /* peitoral */
      caixaEm(bonecoCorpo, 0.34, 0.34, 0.08, ouro, 0, 1.46, -0.43);    /* brasão */
      caixaEm(bonecoCorpo, 1.04, 0.2, 0.62, couro, 0, 0.88, 0);       /* cinto */
      caixaEm(bonecoCorpo, 0.26, 0.16, 0.08, ouro, 0, 0.88, -0.34);    /* fivela */
      var capaMesh = caixaEm(bonecoCorpo, 1.05, 1.55, 0.09, capa, 0, 1.05, 0.42);
      capaMesh.rotation.x = 0.1; M.capa = capaMesh;
      [-0.66, 0.66].forEach(function (x, i) {
        var ombro = new T.Group(); ombro.position.set(x, 1.64, 0); bonecoCorpo.add(ombro);
        var ombreira = new T.Mesh(new T.SphereGeometry(0.31, 10, 8), aco);
        ombreira.position.y = -0.04; ombreira.castShadow = Q.sombras; ombro.add(ombreira);
        caixaEm(ombro, 0.34, 0.4, 0.36, roupa, 0, -0.3, 0);           /* manga */
        caixaEm(ombro, 0.3, 0.44, 0.32, aco, 0, -0.68, 0);            /* braçal */
        var mao = new T.Mesh(new T.SphereGeometry(0.18, 10, 8), pele);
        mao.position.y = -0.96; mao.castShadow = Q.sombras; ombro.add(mao);
        M[i ? 'bracoR' : 'bracoL'] = ombro;
      });
      /* espada na mão direita, escudo no braço esquerdo */
      M.espada = montarEspada(1, 0xd7e2f2, 0xd8a83d);
      M.espada.position.set(0, -0.98, -0.05); M.espada.rotation.x = Math.PI / 2.25;
      M.bracoR.add(M.espada);
      var escudo = new T.Group(); escudo.position.set(-0.3, -0.72, -0.18); escudo.rotation.y = 0.35;
      caixaEm(escudo, 0.16, 1.15, 0.88, matCor(0x6e1f2b), 0, 0, 0);
      caixaEm(escudo, 0.08, 1.0, 0.2, ouro, -0.1, 0, 0);
      caixaEm(escudo, 0.08, 0.2, 0.74, ouro, -0.1, 0.12, 0);
      var umbo = new T.Mesh(new T.SphereGeometry(0.17, 10, 8), aco);
      umbo.position.x = -0.14; escudo.add(umbo);
      M.bracoL.add(escudo); M.escudo = escudo;
      /* cabeça: rosto, orelhas, cabelo, faixa */
      caixaEm(bonecoCorpo, 0.34, 0.24, 0.34, pele, 0, 1.84, 0);
      caixaEm(bonecoCorpo, 0.78, 0.76, 0.74, pele, 0, 2.28, 0);
      caixaEm(bonecoCorpo, 0.12, 0.24, 0.2, pele, -0.45, 2.26, 0);
      caixaEm(bonecoCorpo, 0.12, 0.24, 0.2, pele, 0.45, 2.26, 0);
      caixaEm(bonecoCorpo, 0.84, 0.3, 0.8, cabelo, 0, 2.6, 0.02);
      caixaEm(bonecoCorpo, 0.84, 0.64, 0.18, cabelo, 0, 2.38, 0.34);
      caixaEm(bonecoCorpo, 0.84, 0.22, 0.14, cabelo, 0, 2.52, -0.34);
      caixaEm(bonecoCorpo, 0.14, 0.52, 0.76, cabelo, -0.4, 2.4, 0);
      caixaEm(bonecoCorpo, 0.14, 0.52, 0.76, cabelo, 0.4, 2.4, 0);
      caixaEm(bonecoCorpo, 0.86, 0.14, 0.82, matCor(0xb02a37), 0, 2.44, 0); /* faixa */
      [-0.18, 0.18].forEach(function (x) {
        caixaEm(bonecoCorpo, 0.13, 0.17, 0.05, branco, x, 2.32, -0.39);
        caixaEm(bonecoCorpo, 0.07, 0.1, 0.05, preto, x, 2.31, -0.42);
        caixaEm(bonecoCorpo, 0.16, 0.05, 0.05, cabelo, x, 2.45, -0.4);
      });
      caixaEm(bonecoCorpo, 0.3, 0.06, 0.05, matCor(0x7a3b2e), 0, 2.08, -0.39);
    })();
    var sombraBlob = new T.Mesh(new T.CircleGeometry(0.62, 18),
      new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: Q.sombras ? 0.18 : 0.34, depthWrite: false }));
    sombraBlob.rotation.x = -Math.PI / 2; sombraBlob.position.y = 0.04; sc.add(sombraBlob);

    /* ---------- inimigos desenhados em blocos ---------- */
    function montarInimigo(tipo) {
      var g = new T.Group(), corpo = new T.Group(); g.add(corpo);
      var mats = [], membros = {};
      function mm(hex, em) { var m = matCor(hex, em); mats.push(m); return m; }
      var osso = mm(0xe6dfca), escuro = mm(0x23202e), roxo = mm(0x3d2a5e, 0x120826),
          acoE = mm(0x707a8c), olho = mm(0xff3d2e, 0x8a0f04), couroE = mm(0x33241a);
      [-0.24, 0.24].forEach(function (x, i) {
        var quadril = new T.Group(); quadril.position.set(x, 0.84, 0); corpo.add(quadril);
        if (tipo === 'esqueleto') {
          caixaEm(quadril, 0.2, 0.66, 0.2, osso, 0, -0.32, 0);
          caixaEm(quadril, 0.3, 0.14, 0.5, osso, 0, -0.8, -0.08);
        } else {
          caixaEm(quadril, 0.42, 0.66, 0.44, escuro, 0, -0.3, 0);
          caixaEm(quadril, 0.46, 0.3, 0.48, acoE, 0, -0.62, 0);
          caixaEm(quadril, 0.48, 0.18, 0.68, couroE, 0, -0.8, -0.09);
        }
        membros[i ? 'pernaR' : 'pernaL'] = quadril;
      });
      if (tipo === 'esqueleto') {
        caixaEm(corpo, 0.72, 0.8, 0.4, escuro, 0, 1.28, 0);
        for (var ri = 0; ri < 4; ri++) caixaEm(corpo, 0.86, 0.11, 0.5, osso, 0, 1.02 + ri * 0.2, 0); /* costelas */
        caixaEm(corpo, 0.16, 0.85, 0.16, osso, 0, 1.3, -0.24);
      } else {
        caixaEm(corpo, 1.08, 0.95, 0.62, tipo === 'chefao' ? roxo : escuro, 0, 1.3, 0);
        caixaEm(corpo, 1.14, 0.66, 0.22, acoE, 0, 1.44, -0.32);
        if (tipo === 'chefao') {
          var nucleo = new T.Mesh(new T.OctahedronGeometry(0.3), mm(0xff7a26, 0xa83d00));
          nucleo.position.set(0, 1.48, -0.5); corpo.add(nucleo); membros.nucleo = nucleo;
          var capaC = caixaEm(corpo, 1.3, 2.0, 0.1, mm(0x2a0f1e), 0, 0.95, 0.46);
          capaC.rotation.x = 0.12;
        }
      }
      [-0.68, 0.68].forEach(function (x, i) {
        var ombro = new T.Group(); ombro.position.set(x, 1.66, 0); corpo.add(ombro);
        if (tipo === 'esqueleto') {
          caixaEm(ombro, 0.18, 0.78, 0.18, osso, 0, -0.42, 0);
          var maoE = new T.Mesh(new T.SphereGeometry(0.16, 8, 7), osso);
          maoE.position.y = -0.88; ombro.add(maoE);
        } else {
          var omb = new T.Mesh(new T.SphereGeometry(tipo === 'chefao' ? 0.4 : 0.33, 10, 8), acoE);
          omb.position.y = -0.04; omb.castShadow = Q.sombras; ombro.add(omb);
          if (tipo === 'chefao') {
            var espinho = new T.Mesh(new T.ConeGeometry(0.14, 0.55, 6), acoE);
            espinho.position.set(x > 0 ? 0.22 : -0.22, 0.3, 0); espinho.rotation.z = x > 0 ? -0.5 : 0.5; ombro.add(espinho);
          }
          caixaEm(ombro, 0.36, 0.72, 0.38, tipo === 'chefao' ? roxo : escuro, 0, -0.52, 0);
          var maoG = new T.Mesh(new T.SphereGeometry(0.19, 9, 7), escuro);
          maoG.position.y = -0.96; ombro.add(maoG);
        }
        membros[i ? 'bracoR' : 'bracoL'] = ombro;
      });
      var esp = montarEspada(tipo === 'chefao' ? 1.55 : tipo === 'guerreiro' ? 1.12 : 0.95,
                             tipo === 'esqueleto' ? 0xa89a80 : 0xb9c6da, 0x5e4a22);
      esp.position.set(0, -0.92, -0.05); esp.rotation.x = Math.PI / 2.25;
      membros.bracoR.add(esp); membros.espada = esp;
      if (tipo === 'guerreiro') {
        var esc = new T.Group(); esc.position.set(-0.3, -0.72, -0.18); esc.rotation.y = 0.35;
        caixaEm(esc, 0.15, 1.05, 0.8, escuro, 0, 0, 0);
        caixaEm(esc, 0.07, 0.9, 0.16, roxo, -0.09, 0, 0);
        membros.bracoL.add(esc);
      }
      /* cabeça */
      if (tipo === 'esqueleto') {
        caixaEm(corpo, 0.72, 0.7, 0.68, osso, 0, 2.24, 0);
        caixaEm(corpo, 0.5, 0.24, 0.5, osso, 0, 1.82, -0.06); /* mandíbula */
        [-0.17, 0.17].forEach(function (x) {
          caixaEm(corpo, 0.2, 0.24, 0.06, escuro, x, 2.3, -0.35);
          caixaEm(corpo, 0.09, 0.12, 0.05, olho, x, 2.3, -0.39);
        });
        for (var di = -2; di <= 2; di++) caixaEm(corpo, 0.07, 0.16, 0.04, escuro, di * 0.11, 1.92, -0.32);
      } else {
        caixaEm(corpo, 0.72, 0.7, 0.68, escuro, 0, 2.26, 0);
        caixaEm(corpo, 0.82, 0.42, 0.78, acoE, 0, 2.52, 0);      /* elmo */
        caixaEm(corpo, 0.6, 0.1, 0.06, olho, 0, 2.3, -0.36);     /* visor aceso */
        [-0.5, 0.5].forEach(function (x) {                        /* chifres */
          var chifre = new T.Mesh(new T.ConeGeometry(0.13, 0.72, 7), osso);
          chifre.position.set(x, 2.72, 0); chifre.rotation.z = x > 0 ? -0.85 : 0.85;
          chifre.castShadow = Q.sombras; corpo.add(chifre);
        });
        if (tipo === 'chefao') for (var ci2 = -2; ci2 <= 2; ci2++) { /* coroa de espinhos */
          var esp2 = new T.Mesh(new T.ConeGeometry(0.11, 0.6 - Math.abs(ci2) * 0.09, 6), mm(0xd8a83d, 0x4a3200));
          esp2.position.set(ci2 * 0.2, 2.95, 0); corpo.add(esp2);
        }
      }
      /* barra de vida sobre a cabeça (sprites) */
      var barraFundo = new T.Sprite(new T.SpriteMaterial({ color: 0x120a18, transparent: true, opacity: 0.78, depthWrite: false }));
      barraFundo.scale.set(1.5, 0.2, 1); barraFundo.position.y = 3.05; g.add(barraFundo);
      var barraVida = new T.Sprite(new T.SpriteMaterial({ color: 0xe0344a, transparent: true, opacity: 0.95, depthWrite: false }));
      barraVida.scale.set(1.42, 0.13, 1); barraVida.position.y = 3.05; g.add(barraVida);
      /* anel de aviso (telegraph) no chão */
      var anelAviso = new T.Mesh(new T.RingGeometry(0.8, 1, 26),
        new T.MeshBasicMaterial({ color: 0xff3d2e, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }));
      anelAviso.rotation.x = -Math.PI / 2; anelAviso.position.y = 0.07; g.add(anelAviso);
      return { grupo: g, corpo: corpo, membros: membros, mats: mats,
               barraVida: barraVida, barraFundo: barraFundo, anelAviso: anelAviso };
    }

    var LUGARES_INIMIGOS = [
      ['esqueleto', -8, 18], ['esqueleto', 7.5, 11], ['esqueleto', -3.5, 1],
      ['esqueleto', 10, -5], ['esqueleto', -11, -8],
      ['guerreiro', 5.5, -10.5], ['guerreiro', 6.5, -18.5], ['guerreiro', -2.5, -20],
      ['chefao', 0, -36]
    ];
    var inimigos = [];
    LUGARES_INIMIGOS.forEach(function (l) {
      var visual = montarInimigo(l[0]);
      visual.grupo.scale.setScalar(TIPOS_INIMIGO[l[0]].escala);
      sc.add(visual.grupo);
      inimigos.push({ tipo: l[0], casaX: l[1], casaZ: l[2], x: l[1], z: l[2], y: 0, ry: 0,
        vx: 0, vz: 0, vida: 1, vidaMax: 1, estado: 'patrulha', tEstado: Math.random() * 2,
        alvoX: l[1], alvoZ: l[2], recarga: 0, golpeFeito: false, faseAndar: Math.random() * 6,
        morto: false, tMorte: 0, visual: visual, stats: null, slamRecarga: 4, furia: false });
    });
    var chefao = inimigos[inimigos.length - 1];
    /* anel do golpe em área do chefão (no mundo, não no grupo dele) */
    var anelSlam = new T.Mesh(new T.RingGeometry(0.92, 1, 40),
      new T.MeshBasicMaterial({ color: 0xff5a3d, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }));
    anelSlam.rotation.x = -Math.PI / 2; anelSlam.position.y = 0.09; anelSlam.visible = false; sc.add(anelSlam);

    /* ---------- estado do jogador / partida ---------- */
    var P = { x: 0, y: 0, z: 36, vy: 0, vx: 0, vz: 0, ry: 0, chao: true,
              vida: vidaMaxima(save.nivel), energia: energiaMaxima(save.nivel),
              ataqueT: -1, ataquePesado: false, golpeFeito: false, recargaAtaque: 0,
              rolamentoT: -1, rolDirX: 0, rolDirZ: -1, invencivelAte: 0,
              defendendo: false, atordoadoAte: 0, faseAndar: 0, velocidadeAtual: 0,
              bonusAte: 0, ultimaEnergiaGasta: -9, morto: false };
    var G = { t: 0, comecou: false, pausado: true, pergunta: null, perguntaDesde: 0,
              proximaPergunta: 75, ultimaPergunta: -99, perguntouChefao: false,
              lutarDeNovo: false, chefaoAtivo: false, abalo: 0, semEnergiaAviso: -9 };
    var camYaw = 0, camAlt = 5.6, camDist = 10.5, camPos = new T.Vector3(0, 6, 47);

    function atualizarHud() {
      var vMax = vidaMaxima(save.nivel), eMax = energiaMaxima(save.nivel);
      vidaBar.style.width = clamp(P.vida / vMax * 100, 0, 100) + '%';
      energiaBar.style.width = clamp(P.energia / eMax * 100, 0, 100) + '%';
      var bonus = G.t < P.bonusAte ? ' · <span>✨ Dano +50% ' + Math.ceil(P.bonusAte - G.t) + 's</span>' : '';
      var txt = '<span>⭐ Nv ' + save.nivel + '</span><span>🪙 ' + save.moedas + '</span>' +
        '<span>✨ ' + save.xp + '/' + xpParaSubir(save.nivel) + ' XP</span>' +
        '<span>' + dif(save.dificuldade).icone + ' ' + dif(save.dificuldade).nome + '</span>' + bonus;
      if (chipsEl._txt !== txt) { chipsEl._txt = txt; chipsEl.innerHTML = txt; }
      if (G.chefaoAtivo && !chefao.morto) {
        chefaoEl.style.display = 'block';
        chefaoBar.style.width = clamp(chefao.vida / chefao.vidaMax * 100, 0, 100) + '%';
      } else chefaoEl.style.display = 'none';
    }

    /* ---------- renascer, descansar, morrer ---------- */
    function posicaoCheckpoint() {
      var f = fogueiras[clamp(save.checkpoint | 0, 0, fogueiras.length - 1)];
      return { x: f.x - 2.6, z: f.z + 1.2 };
    }
    function resetarInimigos() {
      inimigos.forEach(function (e) {
        e.stats = statsInimigo(e.tipo, save.dificuldade);
        e.vidaMax = e.stats.vida; e.vida = e.vidaMax;
        e.x = e.casaX; e.z = e.casaZ; e.vx = e.vz = 0;
        e.estado = 'patrulha'; e.tEstado = Math.random() * 2; e.recarga = 0;
        e.morto = false; e.tMorte = 0; e.furia = false; e.slamRecarga = 4;
        e.alvoX = e.casaX; e.alvoZ = e.casaZ;
        if (e.tipo === 'chefao' && save.chefaoDerrotado && !G.lutarDeNovo) e.morto = true;
        e.visual.grupo.visible = !e.morto;
        e.visual.corpo.rotation.x = 0;
        e.visual.grupo.position.set(e.x, 0, e.z); e.visual.grupo.rotation.y = e.ry = Math.PI;
        e.visual.barraVida.scale.x = 1.42;
        e.visual.anelAviso.material.opacity = 0;
      });
      G.chefaoAtivo = false; anelSlam.visible = false;
    }
    function renascerNaFogueira() {
      var pos = posicaoCheckpoint();
      P.x = pos.x; P.z = pos.z; P.y = 0; P.vy = 0; P.vx = P.vz = 0; P.ry = 0; P.morto = false;
      P.vida = vidaMaxima(save.nivel); P.energia = energiaMaxima(save.nivel);
      P.ataqueT = -1; P.rolamentoT = -1; bonecoCorpo.rotation.x = 0;
      camYaw = 0;
      resetarInimigos();
      atualizarHud();
    }
    function descansar(fogueira) {
      save.checkpoint = fogueira.indice;
      P.vida = vidaMaxima(save.nivel); P.energia = energiaMaxima(save.nivel);
      resetarInimigos(); salvar(); atualizarHud();
      explodir(fogueira.x, 1.2, fogueira.z, Q.nivel === 'leve' ? 14 : 30, 0xffb03d, 3.4, 2.5);
      som(523, 0.22, 'triangle', 0.055); depois(150, function () { som(784, 0.3, 'triangle', 0.05); });
      toast('🔥 Você descansou na fogueira.\nVida e energia restauradas · progresso salvo!', 2400);
      if (G.t - G.ultimaPergunta > 45) depois(900, function () { mostrarPergunta('🔥 A fogueira sussurra uma pergunta…'); });
    }
    function morrer() {
      if (P.morto) return; P.morto = true;
      var perda = perdaAoMorrer(save.moedas);
      save.moedas = Math.max(0, save.moedas - perda); salvar();
      explodir(P.x, 1.4, P.z, Q.nivel === 'leve' ? 16 : 36, 0x9a8ab0, 4.5);
      som(220, 0.7, 'sawtooth', 0.06, 55); ruido(0.4, 0.08, 500);
      toast('💀 Você caiu no Reino das Cinzas…' +
        (perda ? '\nPerdeu ' + perda + ' moedas (10%).' : '') +
        '\nRenascendo na fogueira 🔥', 2800);
      depois(2100, function () { renascerNaFogueira(); });
    }

    /* ---------- combate do jogador ---------- */
    function gastarEnergia(acao) {
      var custo = custoEnergia(acao);
      if (P.energia < custo) {
        if (G.t - G.semEnergiaAviso > 1.4) {
          G.semEnergiaAviso = G.t;
          flutuar('Sem energia!', P.x, 3.1, P.z, '#7dd3fc');
          som(160, 0.14, 'square', 0.04, 120);
        }
        return false;
      }
      P.energia -= custo; P.ultimaEnergiaGasta = G.t;
      return true;
    }
    function atacar(pesado) {
      if (!G.comecou || G.pausado || G.pergunta || P.morto) return;
      if (P.recargaAtaque > 0 || P.rolamentoT >= 0 || G.t < P.atordoadoAte) return;
      if (!gastarEnergia(pesado ? 'pesado' : 'leve')) return;
      /* mira assistida: vira para o inimigo mais perto (ajuda no toque) */
      var perto = null, distPerto = 4.6;
      inimigos.forEach(function (e) {
        if (e.morto) return;
        var d = Math.hypot(e.x - P.x, e.z - P.z);
        if (d < distPerto) { distPerto = d; perto = e; }
      });
      if (perto) P.ry = Math.atan2(-(perto.x - P.x), -(perto.z - P.z));
      P.ataqueT = 0; P.ataquePesado = !!pesado; P.golpeFeito = false;
      P.recargaAtaque = pesado ? 0.78 : 0.4;
      /* passo curto para a frente ao golpear */
      P.vx += -Math.sin(P.ry) * (pesado ? 2.6 : 1.7);
      P.vz += -Math.cos(P.ry) * (pesado ? 2.6 : 1.7);
      som(pesado ? 320 : 520, pesado ? 0.22 : 0.14, 'sawtooth', 0.035, pesado ? 90 : 180);
      ruido(0.12, 0.03, 2600);
    }
    function aplicarGolpeJogador() {
      var pesado = P.ataquePesado, alcance = pesado ? 3.0 : 2.7;
      var fx = -Math.sin(P.ry), fz = -Math.cos(P.ry), acertou = false;
      inimigos.forEach(function (e) {
        if (e.morto) return;
        var dx = e.x - P.x, dz = e.z - P.z, dist = Math.hypot(dx, dz);
        var dot = dist > 0.01 ? (dx * fx + dz * fz) / dist : 1;
        if (!golpeAcerta(dist, alcance + e.stats.raio, dot)) return;
        acertou = true;
        var d = dano(save.nivel, pesado, G.t < P.bonusAte);
        e.vida -= d;
        var kb = (pesado ? 7.5 : 4.2) / (e.tipo === 'chefao' ? 4.5 : e.tipo === 'guerreiro' ? 1.5 : 1);
        e.vx += (dist > 0.01 ? dx / dist : fx) * kb;
        e.vz += (dist > 0.01 ? dz / dist : fz) * kb;
        if (e.estado === 'patrulha') e.estado = 'persegue';
        flash(e.visual.mats, 0x8a1420, 120);
        explodir(e.x, 1.5 * e.stats.escala, e.z, pesado ? 16 : 10, 0xffd9a0, pesado ? 5.5 : 4);
        flutuar('-' + d, e.x, 3.3 * e.stats.escala, e.z, pesado ? '#ffb03d' : '#ffffff');
        e.visual.barraVida.scale.x = 1.42 * clamp(e.vida / e.vidaMax, 0, 1);
        if (e.vida <= 0) derrotarInimigo(e);
      });
      if (acertou) {
        ruido(pesado ? 0.22 : 0.14, pesado ? 0.12 : 0.08, pesado ? 600 : 900);
        som(pesado ? 110 : 150, 0.16, 'square', 0.06, 60);
        G.abalo = Math.max(G.abalo, pesado ? 0.34 : 0.18);
      }
    }
    function derrotarInimigo(e) {
      e.morto = true; e.tMorte = 0; e.estado = 'morto';
      e.visual.anelAviso.material.opacity = 0;
      save.derrotados = (save.derrotados || 0) + 1;
      var moedas = e.stats.moedas, xp = e.stats.xp;
      save.moedas += moedas;
      var r = aplicarXp(save.nivel, save.xp, xp);
      save.nivel = r.nivel; save.xp = r.xp;
      explodir(e.x, 1.5 * e.stats.escala, e.z, Q.nivel === 'leve' ? 18 : 38,
               e.tipo === 'chefao' ? 0xffb03d : 0xcbb8ff, 6);
      flutuar('+' + moedas + ' 🪙', e.x, 3.6 * e.stats.escala, e.z, '#ffd24d');
      depois(260, function () { flutuar('+' + xp + ' XP', e.x, 3.9 * e.stats.escala, e.z, '#a7f3d0'); });
      som(392, 0.16, 'triangle', 0.055); depois(110, function () { som(587, 0.2, 'triangle', 0.055); });
      try { if (api.gain) api.gain(Math.max(1, Math.round(xp / 6)), 0); } catch (err) {}
      if (r.subiu > 0) {
        P.vida = vidaMaxima(save.nivel); P.energia = energiaMaxima(save.nivel);
        explodir(P.x, 1.8, P.z, Q.nivel === 'leve' ? 20 : 44, 0xffd24d, 5, 3);
        toast('⭐ NÍVEL ' + save.nivel + '!\nVida e dano aumentaram!', 2600);
        som(659, 0.18, 'triangle', 0.06);
        depois(140, function () { som(880, 0.18, 'triangle', 0.06); });
        depois(300, function () { som(1319, 0.32, 'triangle', 0.06); });
      }
      if (e.tipo === 'chefao') {
        var primeiraVez = !save.chefaoDerrotado;
        save.chefaoDerrotado = true; G.chefaoAtivo = false; G.lutarDeNovo = false;
        anelSlam.visible = false; G.abalo = 0.8;
        toast('👑 O GUARDIÃO DAS CINZAS CAIU!\n🏆 Você venceu o Reino das Cinzas!\n+' + moedas + ' moedas · +' + xp + ' XP', 5200);
        try { if (ROOT.EduFX && EduFX.celebrate) EduFX.celebrate(); } catch (err) {}
        try { if (api.gain) api.gain(40, 0); if (primeiraVez && api.pay) api.pay(200); } catch (err) {}
        if (api.say) try { api.say('🏆 Reino das Cinzas: chefão derrotado!', 3200); } catch (err) {}
      }
      salvar(); atualizarHud();
    }
    function rolar(dirX, dirZ) {
      if (!G.comecou || G.pausado || G.pergunta || P.morto) return;
      if (P.rolamentoT >= 0 || G.t < P.atordoadoAte || !P.chao) return;
      if (!gastarEnergia('rolamento')) return;
      var m = Math.hypot(dirX, dirZ);
      if (m < 0.1) { dirX = -Math.sin(P.ry); dirZ = -Math.cos(P.ry); m = 1; }
      P.rolDirX = dirX / m; P.rolDirZ = dirZ / m;
      P.ry = Math.atan2(-P.rolDirX, -P.rolDirZ);
      P.rolamentoT = 0; P.invencivelAte = G.t + 0.38; P.ataqueT = -1;
      ruido(0.18, 0.04, 700); som(300, 0.16, 'triangle', 0.035, 520);
    }
    function pular() {
      if (!G.comecou || G.pausado || G.pergunta || P.morto) return;
      if (!P.chao || P.rolamentoT >= 0 || G.t < P.atordoadoAte) return;
      P.vy = 8.6; P.chao = false;
      som(420, 0.14, 'triangle', 0.04, 760);
    }
    /* dano no jogador vindo de um inimigo (respeita rolamento e defesa) */
    function machucarJogador(base, deX, deZ) {
      if (P.morto || G.pergunta || !G.comecou) return;
      var rolando = G.t < P.invencivelAte;
      var dx = deX - P.x, dz = deZ - P.z, dist = Math.hypot(dx, dz) || 1;
      var fx = -Math.sin(P.ry), fz = -Math.cos(P.ry);
      var deFrente = (dx * fx + dz * fz) / dist > -0.25;
      var defendendo = P.defendendo && deFrente && P.rolamentoT < 0;
      var d = danoRecebido(base, save.dificuldade, defendendo, rolando);
      if (rolando) { flutuar('Esquivou! 💨', P.x, 3.2, P.z, '#7dd3fc'); return; }
      if (defendendo) {
        P.energia -= custoEnergia('defesa'); P.ultimaEnergiaGasta = G.t;
        explodir(P.x + fx * 0.8, 1.5, P.z + fz * 0.8, 10, 0xffd24d, 4);
        som(980, 0.12, 'square', 0.05, 620); ruido(0.1, 0.06, 3200);
        flutuar('Bloqueou! 🛡️ -' + d, P.x, 3.2, P.z, '#a7f3d0');
        if (P.energia <= 0) {
          P.energia = 0; P.atordoadoAte = G.t + 1.1;
          toast('🛡️ Defesa quebrada! Sem energia…', 1500);
          som(180, 0.35, 'sawtooth', 0.06, 90);
        }
      } else {
        flash(matsJogador, 0x8a1420, 140);
        explodir(P.x, 1.6, P.z, 12, 0xff6a5a, 4.5);
        som(200, 0.22, 'sawtooth', 0.06, 90); ruido(0.16, 0.09, 650);
        flutuar('-' + d, P.x, 3.3, P.z, '#ff8a7a');
        P.invencivelAte = G.t + 0.45; /* respiro curto para não apanhar em cadeia */
      }
      P.vida -= d;
      P.vx -= dx / dist * (defendendo ? 2.2 : 4.6);
      P.vz -= dz / dist * (defendendo ? 2.2 : 4.6);
      G.abalo = Math.max(G.abalo, defendendo ? 0.16 : 0.4);
      danoEl.style.boxShadow = 'inset 0 0 90px 34px rgba(200,20,40,.55)';
      depois(150, function () { danoEl.style.boxShadow = 'inset 0 0 90px 30px rgba(200,20,40,0)'; });
      atualizarHud();
      if (P.vida <= 0) { P.vida = 0; morrer(); }
    }

    /* ---------- pergunta educativa (embaixo, perto do personagem) ---------- */
    var CORES_ALT = ['#b02a37', '#2563eb', '#15803d'];
    function novaPergunta() {
      var ano = clamp((api.ANO >= 6 && api.ANO <= 15) ? api.ANO : 7, 6, 15);
      var nivel = clamp(((api.tier && api.tier()) || 2), 1, 5), q = null;
      try { if (QZ && QZ.pergunta) q = QZ.pergunta('mix', nivel, null, clamp(ano, 6, 9)); } catch (e) { q = null; }
      if (!q || !q.q || !q.a || !q.d || q.d.length < 2) q = perguntaReserva(Math.random);
      var alts = [String(q.a)].concat(q.d.map(String).filter(function (d) { return d !== String(q.a); })).slice(0, 3);
      for (var i = alts.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), tmp = alts[i]; alts[i] = alts[j]; alts[j] = tmp; }
      return { q: q, alts: alts, certa: alts.indexOf(String(q.a)) };
    }
    function mostrarPergunta(titulo) {
      if (G.pergunta || P.morto || !G.comecou || fechado) return;
      G.pergunta = novaPergunta(); G.perguntaDesde = G.t; G.ultimaPergunta = G.t;
      promptEl.style.display = 'none'; fogoBtn.style.display = 'none';
      G.proximaPergunta = G.t + 85;
      var q = G.pergunta.q;
      perguntaEl.innerHTML = '<div class="tit"></div><div class="q"></div><div class="alts"></div>' +
        '<div class="dica">Acertar: energia cheia, cura e ✨ dano +50% por 30s. Errar não pune.</div>' +
        '<button type="button" class="depois">Agora não, seguir lutando</button>';
      perguntaEl.querySelector('.tit').textContent = titulo || '❓ Pergunta do Reino das Cinzas';
      perguntaEl.querySelector('.q').textContent = q.q;
      var caixa = perguntaEl.querySelector('.alts');
      G.pergunta.alts.forEach(function (alt, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.style.background = CORES_ALT[i]; b.textContent = alt;
        on(b, 'pointerdown', function (ev) { ev.preventDefault(); ev.stopPropagation(); responder(i); });
        caixa.appendChild(b);
      });
      on(perguntaEl.querySelector('.depois'), 'pointerdown', function (ev) {
        ev.preventDefault(); ev.stopPropagation(); esconderPergunta();
      });
      perguntaEl.classList.add('on');
      som(659, 0.13, 'triangle', 0.05);
    }
    function esconderPergunta() { perguntaEl.classList.remove('on'); G.pergunta = null; }
    function responder(i) {
      if (!G.pergunta) return;
      var q = G.pergunta.q, certa = i === G.pergunta.certa;
      try { if (api.log) api.log(q, certa, 1); } catch (e) {}
      esconderPergunta();
      if (certa) {
        save.acertos = (save.acertos || 0) + 1; salvar();
        P.energia = energiaMaxima(save.nivel);
        P.vida = Math.min(vidaMaxima(save.nivel), P.vida + vidaMaxima(save.nivel) * 0.3);
        P.bonusAte = G.t + 30;
        explodir(P.x, 2, P.z, Q.nivel === 'leve' ? 16 : 34, 0xffd24d, 4.5, 3);
        toast('✅ Resposta certa!\n' + (q.e || '') + '\n✨ Energia cheia · cura · dano +50% por 30s!', 3000);
        som(880, 0.16, 'triangle', 0.06); depois(130, function () { som(1319, 0.26, 'triangle', 0.06); });
        try { if (api.gain) api.gain(10, 1); } catch (e) {}
      } else {
        toast('❌ Não é essa. Resposta certa: ' + q.a + (q.e ? '\n' + q.e : '') + '\nSem punição — continue lutando!', 3200);
        som(180, 0.3, 'sawtooth', 0.05, 110);
      }
      atualizarHud();
    }

    /* ---------- tela inicial: dificuldade visível antes de começar ---------- */
    var menuEl = null;
    function mostrarMenu() {
      G.pausado = true;
      menuEl = document.createElement('div'); menuEl.className = 'rpgc-menu';
      var avatarHtml = '';
      try { if (ROOT.EduFX && EduFX.avatarSVG) avatarHtml = EduFX.avatarSVG(70); } catch (e) {}
      var h = '<div class="box">' + avatarHtml +
        '<h2>⚔️ Reino das Cinzas — RPG</h2>' +
        '<p>As ruínas adormecem sob as cinzas… Atravesse o reino, descanse nas <b>🔥 fogueiras</b>, ' +
        'derrote esqueletos e guerreiros sombrios e enfrente o <b>👑 Guardião das Cinzas</b> além do portal.</p>' +
        '<p>⭐ Nível <b>' + save.nivel + '</b> · 🪙 <b>' + save.moedas + '</b> moedas · 💀 <b>' + (save.derrotados || 0) + '</b> derrotados' +
        (save.chefaoDerrotado ? ' · 🏆 Chefão já vencido!' : '') + '</p>' +
        '<p style="margin-bottom:0"><b>Escolha a dificuldade:</b></p><div class="rpgc-difs">';
      ['facil', 'medio', 'dificil'].forEach(function (id) {
        var d = DIFICULDADES[id];
        h += '<button type="button" data-dif="' + id + '"' + (save.dificuldade === id ? ' class="on"' : '') +
          ' style="background:' + (id === 'facil' ? 'linear-gradient(160deg,#16a34a,#14532d)' :
            id === 'medio' ? 'linear-gradient(160deg,#b45309,#5e2a06)' : 'linear-gradient(160deg,#b02a37,#450a12)') + '">' +
          d.icone + ' ' + d.nome + '<small>' + d.desc + '</small></button>';
      });
      h += '</div><button type="button" class="rpgc-comecar">⚔️ Entrar no reino</button>';
      if (save.chefaoDerrotado) h += '<br><button type="button" class="rpgc-denovo">👑 Enfrentar o Guardião de novo</button>';
      h += '<p style="font-size:13px;opacity:.88;margin-top:13px">' +
        (isTouch ? 'Joystick para andar · arraste a tela para girar a câmera<br>Botões: ATACAR · PESADO · ROLAR (esquiva) · DEFESA (segurar) · PULAR' :
          'WASD/setas andar · Q/E ou arrastar o mouse gira a câmera<br>J ou clique = ataque leve · K = pesado · Shift/L = rolamento · segurar I = defesa · Espaço = pulo · F = descansar na fogueira') +
        '<br>❓ Perguntas certas dão energia, cura e dano extra. Esc ou ✕ sai.</p></div>';
      menuEl.innerHTML = h;
      on(menuEl, 'pointerdown', function (e) { e.stopPropagation(); });
      on(menuEl, 'click', function (e) {
        var b = e.target.closest && e.target.closest('button');
        if (!b) return;
        if (b.dataset && b.dataset.dif) {
          save.dificuldade = b.dataset.dif; salvar(); atualizarHud();
          menuEl.querySelectorAll('[data-dif]').forEach(function (x) {
            x.classList.toggle('on', x.dataset.dif === save.dificuldade);
          });
          som(587, 0.12, 'triangle', 0.05);
          return;
        }
        if (b.classList.contains('rpgc-denovo')) G.lutarDeNovo = true;
        if (b.classList.contains('rpgc-comecar') || b.classList.contains('rpgc-denovo')) comecar();
      });
      wrap.appendChild(menuEl);
    }
    function comecar() {
      if (menuEl && menuEl.parentNode) menuEl.parentNode.removeChild(menuEl);
      menuEl = null;
      G.comecou = true; G.pausado = false; G.perguntouChefao = false;
      G.proximaPergunta = G.t + 80;
      renascerNaFogueira();
      toast(save.chefaoDerrotado && !G.lutarDeNovo ?
        '🏆 O reino está em paz… explore e treine!\n🔥 Descanse nas fogueiras para salvar.' :
        '⚔️ Atravesse as ruínas e derrote o\n👑 Guardião das Cinzas além do portal!', 3400);
      som(440, 0.2, 'triangle', 0.055); depois(170, function () { som(659, 0.28, 'triangle', 0.055); });
      if (api.say) try { api.say('⚔️ Reino das Cinzas — ' + dif(save.dificuldade).nome, 2200); } catch (e) {}
    }

    /* ---------- controles: teclado, mouse, joystick e botões ---------- */
    var teclas = {}, joy = { x: 0, y: 0 }, defesaToque = false;
    function entradaAtual() {
      var ix = joy.x, iz = joy.y;
      if (teclas['a'] || teclas['arrowleft']) ix -= 1;
      if (teclas['d'] || teclas['arrowright']) ix += 1;
      if (teclas['w'] || teclas['arrowup']) iz -= 1;
      if (teclas['s'] || teclas['arrowdown']) iz += 1;
      var m = Math.hypot(ix, iz);
      if (m > 1) { ix /= m; iz /= m; }
      /* relativo à câmera: frente = para onde a câmera olha */
      var fx = -Math.sin(camYaw), fz = -Math.cos(camYaw);
      var rx = -fz, rz = fx;
      return { x: rx * ix - fx * iz, z: rz * ix - fz * iz, mag: Math.min(1, m) };
    }
    function kd(e) {
      var k = e.key;
      if (k === 'Escape') { fechar(); return; }
      var lk = k.toLowerCase();
      if (/^(arrow|w|a|s|d|q|e|j|k|l|i|f)$/.test(lk) || k === ' ' || k === 'Shift') {
        teclas[lk] = true;
        if (k === ' ' || /^arrow/.test(lk)) e.preventDefault();
        if (!e.repeat) {
          if (lk === 'j') atacar(false);
          else if (lk === 'k') atacar(true);
          else if (k === 'Shift' || lk === 'l') { var en = entradaAtual(); rolar(en.x, en.z); }
          else if (k === ' ') pular();
          else if (lk === 'f') tentarDescansar();
        }
      }
    }
    function ku(e) { teclas[e.key.toLowerCase()] = false; }
    on(ROOT, 'keydown', kd); on(ROOT, 'keyup', ku);

    var joyEl = document.createElement('div'); joyEl.className = 'rpgc-joy'; joyEl.innerHTML = '<i></i>'; wrap.appendChild(joyEl);
    var joyKnob = joyEl.firstChild, joyId = null;
    function joyMove(e) {
      if (e.pointerId !== joyId) return;
      var r = joyEl.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      var m = Math.hypot(dx, dy), Rr = r.width / 2;
      if (m > Rr) { dx *= Rr / m; dy *= Rr / m; }
      joy.x = dx / Rr; joy.y = dy / Rr;
      joyKnob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    }
    on(joyEl, 'pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); joyId = e.pointerId; try { joyEl.setPointerCapture(joyId); } catch (x) {} joyMove(e); });
    on(joyEl, 'pointermove', joyMove);
    function joyEnd(e) { if (e.pointerId !== joyId) return; joyId = null; joy.x = joy.y = 0; joyKnob.style.transform = ''; }
    on(joyEl, 'pointerup', joyEnd); on(joyEl, 'pointercancel', joyEnd);

    var botoesEl = document.createElement('div'); botoesEl.className = 'rpgc-botoes'; wrap.appendChild(botoesEl);
    function botaoToque(classe, rotulo, aoApertar, aoSoltar) {
      var b = document.createElement('button'); b.type = 'button'; b.className = classe; b.textContent = rotulo;
      botoesEl.appendChild(b);
      on(b, 'pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); aoApertar(); });
      if (aoSoltar) { on(b, 'pointerup', aoSoltar); on(b, 'pointercancel', aoSoltar); on(b, 'pointerleave', aoSoltar); }
      return b;
    }
    botaoToque('rpgc-b-atk', '⚔️ ATACAR', function () { atacar(false); });
    botaoToque('rpgc-b-pesado', '💥 PESADO', function () { atacar(true); });
    botaoToque('rpgc-b-rolar', '💨 ROLAR', function () { var en = entradaAtual(); rolar(en.x, en.z); });
    botaoToque('rpgc-b-defesa', '🛡️ DEFESA', function () { defesaToque = true; }, function () { defesaToque = false; });
    botaoToque('rpgc-b-pular', '⬆ PULAR', function () { pular(); });
    on(fogoBtn, 'pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); tentarDescansar(); });

    /* arrastar gira a câmera; clique rápido (sem arrastar) = ataque leve */
    var arrasto = null;
    on(wrap, 'pointerdown', function (e) {
      if (e.target !== ren.domElement) return;
      arrasto = { id: e.pointerId, x: e.clientX, y: e.clientY, moveu: 0, t: performance.now() };
    });
    on(ROOT, 'pointermove', function (e) {
      if (!arrasto || e.pointerId !== arrasto.id) return;
      var dx = e.clientX - arrasto.x, dy = e.clientY - arrasto.y;
      arrasto.moveu += Math.abs(dx) + Math.abs(dy);
      camYaw -= dx * 0.0075;
      camAlt = clamp(camAlt + dy * 0.028, 2.6, 10.5);
      arrasto.x = e.clientX; arrasto.y = e.clientY;
    });
    on(ROOT, 'pointerup', function (e) {
      if (!arrasto || e.pointerId !== arrasto.id) return;
      var clique = arrasto.moveu < 7 && performance.now() - arrasto.t < 350 && e.pointerType === 'mouse';
      arrasto = null;
      if (clique) atacar(false);
    });
    on(wrap, 'wheel', function (e) { camDist = clamp(camDist + (e.deltaY > 0 ? 1 : -1), 6.5, 15); }, { passive: true });
    on(wrap, 'contextmenu', function (e) { e.preventDefault(); });

    function fogueiraPerto() {
      for (var i = 0; i < fogueiras.length; i++) {
        var f = fogueiras[i];
        if (Math.hypot(P.x - f.x, P.z - f.z) < 3.6) return f;
      }
      return null;
    }
    function tentarDescansar() {
      if (!G.comecou || G.pausado || G.pergunta || P.morto) return;
      var f = fogueiraPerto();
      if (f) descansar(f);
    }

    /* fechar: ✕ / Esc, cancela RAF, remove listeners e overlay, api.onClose */
    if (K && K.btnFechar) K.btnFechar(wrap, fechar);
    else {
      var bx = document.createElement('button'); bx.type = 'button'; bx.textContent = '✕';
      bx.style.cssText = 'position:absolute;top:10px;right:10px;z-index:60;width:46px;height:46px;border-radius:50%;border:2px solid rgba(255,255,255,.45);background:rgba(10,6,16,.6);color:#fff;font-size:22px;font-weight:900;cursor:pointer';
      on(bx, 'click', fechar); wrap.appendChild(bx);
    }
    wrap.__O = {
      pausar: function (b) { G.pausado = !!b || !!menuEl; },
      estaPausado: function () { return G.pausado; }
    };
    function fechar() {
      if (fechado) return; fechado = true;
      salvar();
      cancelAnimationFrame(raf);
      timers.forEach(function (id) { clearTimeout(id); });
      ouvintes.forEach(function (o) { try { o[0].removeEventListener(o[1], o[2], o[3]); } catch (e) {} });
      try { ren.dispose(); if (ren.forceContextLoss) ren.forceContextLoss(); } catch (e) {}
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      if (api.onClose) api.onClose();
    }

    /* ---------- IA dos inimigos: patrulha, persegue, avisa e ataca ---------- */
    function girarPara(atual, alvo, maxPasso) {
      var d = alvo - atual;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      return atual + clamp(d, -maxPasso, maxPasso);
    }
    function atualizarInimigo(e, dt) {
      var v = e.visual;
      if (e.morto) {
        e.tMorte += dt;
        v.corpo.rotation.x = -Math.min(1, e.tMorte * 2.4) * Math.PI / 2.15;
        if (e.tMorte > 1.25) v.grupo.position.y = -(e.tMorte - 1.25) * 0.9;
        if (e.tMorte > 2.1) v.grupo.visible = false;
        v.barraVida.visible = v.barraFundo.visible = false;
        return;
      }
      e.recarga -= dt; e.slamRecarga -= dt; e.tEstado -= dt;
      var dx = P.x - e.x, dz = P.z - e.z, dist = Math.hypot(dx, dz);
      var ehChefao = e.tipo === 'chefao';
      if (!e.furia && ehChefao && e.vida < e.vidaMax * 0.35 && e.estado !== 'patrulha') {
        e.furia = true;
        toast('🔥 O Guardião entrou em FÚRIA!\nEle ficou mais rápido e forte!', 2400);
        som(98, 0.8, 'sawtooth', 0.08, 196); G.abalo = Math.max(G.abalo, 0.5);
        explodir(e.x, 2.6, e.z, 34, 0xff5a3d, 6);
      }
      var vel = e.stats.velocidade * (e.furia ? 1.3 : 1);
      var movendo = 0;
      if (P.morto && e.estado !== 'patrulha') e.estado = 'patrulha';
      if (e.estado === 'patrulha') {
        if (!P.morto && dist < (ehChefao ? 21 : 13.5)) {
          e.estado = 'persegue';
          if (ehChefao && !G.chefaoAtivo) {
            G.chefaoAtivo = true;
            toast('👑 GUARDIÃO DAS CINZAS\nRole para esquivar do golpe em área!', 3000);
            som(82, 1.0, 'sawtooth', 0.09, 164); G.abalo = Math.max(G.abalo, 0.55);
          } else if (!ehChefao) som(196, 0.18, 'sawtooth', 0.035, 147);
        } else {
          if (e.tEstado <= 0) {
            e.tEstado = 2.4 + Math.random() * 2.6;
            e.alvoX = e.casaX + (Math.random() - 0.5) * 7;
            e.alvoZ = e.casaZ + (Math.random() - 0.5) * 7;
          }
          var pdx = e.alvoX - e.x, pdz = e.alvoZ - e.z, pd = Math.hypot(pdx, pdz);
          if (pd > 0.5) {
            e.x += pdx / pd * vel * 0.42 * dt; e.z += pdz / pd * vel * 0.42 * dt;
            e.ry = girarPara(e.ry, Math.atan2(-pdx, -pdz), dt * 3.2);
            movendo = 0.45;
          }
        }
      } else if (e.estado === 'persegue') {
        e.ry = girarPara(e.ry, Math.atan2(-dx, -dz), dt * (ehChefao ? 2.4 : 4.2));
        if (dist > (ehChefao ? 36 : 27)) { e.estado = 'patrulha'; if (ehChefao) G.chefaoAtivo = false; }
        else if (ehChefao && e.slamRecarga <= 0 && dist > 2.6 && dist < 9.5) {
          e.estado = 'slamAviso'; e.tEstado = 0.95;
          anelSlam.position.set(e.x, 0.09, e.z); anelSlam.visible = true;
          som(130, 0.5, 'sawtooth', 0.06, 260);
          flutuar('⚠️ Saia do círculo!', e.x, 6.4, e.z, '#ffb03d');
        } else if (dist > e.stats.alcance * 0.92) {
          e.x += dx / dist * vel * dt; e.z += dz / dist * vel * dt;
          movendo = 1;
        } else if (e.recarga <= 0) {
          e.estado = 'aviso'; e.tEstado = ehChefao ? 0.62 : 0.55; e.golpeFeito = false;
          som(ehChefao ? 160 : 240, 0.2, 'square', 0.035, 340);
        }
      } else if (e.estado === 'aviso') {
        e.ry = girarPara(e.ry, Math.atan2(-dx, -dz), dt * 1.6);
        var progAviso = 1 - Math.max(0, e.tEstado) / (ehChefao ? 0.62 : 0.55);
        v.anelAviso.material.opacity = 0.35 + progAviso * 0.5;
        var escAviso = (e.stats.alcance + 0.6) * (0.55 + progAviso * 0.45) / e.stats.escala;
        v.anelAviso.scale.set(escAviso, escAviso, 1);
        if (e.tEstado <= 0) {
          e.estado = 'golpe'; e.tEstado = 0.3;
          e.recarga = (ehChefao ? 1.45 : e.tipo === 'guerreiro' ? 1.6 : 1.35) * (e.furia ? 0.62 : 1);
          v.anelAviso.material.opacity = 0;
          var fx = -Math.sin(e.ry), fz = -Math.cos(e.ry);
          var dot = dist > 0.01 ? (dx * fx + dz * fz) / dist : 1;
          ruido(0.13, 0.045, 2200);
          if (dist <= e.stats.alcance + 0.85 && dot > -0.1)
            machucarJogador(e.stats.dano * (e.furia ? 1.25 : 1), e.x, e.z);
        }
      } else if (e.estado === 'golpe') {
        if (e.tEstado <= 0) e.estado = 'persegue';
      } else if (e.estado === 'slamAviso') {
        var progSlam = 1 - Math.max(0, e.tEstado) / 0.95;
        var escSlam = 6.8 * (0.3 + progSlam * 0.7);
        anelSlam.scale.set(escSlam, escSlam, 1);
        anelSlam.material.opacity = 0.3 + progSlam * 0.55;
        if (e.tEstado <= 0) {
          e.estado = 'golpe'; e.tEstado = 0.55;
          e.slamRecarga = e.furia ? 4.6 : 6.4; e.recarga = Math.max(e.recarga, 0.9);
          anelSlam.visible = false; G.abalo = Math.max(G.abalo, 0.85);
          ruido(0.45, 0.16, 320); som(58, 0.55, 'sine', 0.13, 34);
          for (var si = 0; si < (Q.nivel === 'leve' ? 16 : 34); si++) {
            var sa = si / 34 * Math.PI * 2;
            explodir(e.x + Math.cos(sa) * 3.4, 0.5, e.z + Math.sin(sa) * 3.4, 1, 0xff8a3d, 5.5);
          }
          explodir(e.x, 0.8, e.z, Q.nivel === 'leve' ? 14 : 30, 0x8a7a8c, 7);
          if (dist < 6.8) {
            if (P.y > 0.85) flutuar('Pulou o impacto! 🦘', P.x, 3.4, P.z, '#a7f3d0');
            else machucarJogador(30 * (e.furia ? 1.25 : 1), e.x, e.z);
          }
        }
      }
      /* recuo dos golpes + colisão com obstáculos e limites da arena */
      e.x += e.vx * dt; e.z += e.vz * dt;
      e.vx *= Math.exp(-dt * 7); e.vz *= Math.exp(-dt * 7);
      var col = colisaoCirculos(e.x, e.z, obstaculos, e.stats.raio);
      e.x = col.x; e.z = col.z;
      var dc = Math.hypot(e.x, e.z);
      if (dc > 44) { e.x *= 44 / dc; e.z *= 44 / dc; }
      /* animação de andar / atacar */
      e.faseAndar += dt * (movendo ? vel * 2.5 : 1.6);
      var balanco = Math.sin(e.faseAndar) * 0.62 * movendo;
      v.membros.pernaL.rotation.x = balanco; v.membros.pernaR.rotation.x = -balanco;
      v.membros.bracoL.rotation.x = -balanco * 0.8;
      if (e.estado === 'aviso' || e.estado === 'slamAviso') {
        var dur = e.estado === 'slamAviso' ? 0.95 : (ehChefao ? 0.62 : 0.55);
        v.membros.bracoR.rotation.x = -2.55 * clamp(1 - Math.max(0, e.tEstado) / dur, 0, 1);
      } else if (e.estado === 'golpe') {
        v.membros.bracoR.rotation.x = -2.55 + clamp(1 - Math.max(0, e.tEstado) / 0.3, 0, 1) * 3.3;
      } else v.membros.bracoR.rotation.x = balanco * 0.8 - 0.25;
      if (v.membros.nucleo) {
        v.membros.nucleo.rotation.y += dt * (e.furia ? 5 : 2);
        var pulso = 1 + Math.sin(G.t * (e.furia ? 9 : 4)) * 0.18;
        v.membros.nucleo.scale.set(pulso, pulso, pulso);
      }
      v.grupo.position.set(e.x, 0, e.z);
      v.grupo.rotation.y = e.ry;
      var mostrarBarra = e.vida < e.vidaMax || e.estado !== 'patrulha';
      v.barraVida.visible = v.barraFundo.visible = mostrarBarra && !ehChefao;
      if (ehChefao) v.barraVida.visible = v.barraFundo.visible = false;
    }

    /* ---------- passo do jogo ---------- */
    var tAmb = 0;
    function passoAmbiente(dt) {
      tAmb += dt;
      fogueiras.forEach(function (f, fi) {
        f.chamas.forEach(function (ch) {
          var s = 1 + Math.sin(tAmb * 11 + ch.userData.fase + fi * 3) * 0.16;
          ch.scale.set(2 - s, s, 2 - s);
          ch.rotation.y += dt * 2.4;
        });
        f.luz.intensity = 1.3 + Math.sin(tAmb * 13 + fi * 5) * 0.22 + Math.sin(tAmb * 29 + fi) * 0.1;
        var pos = f.pontos.geometry.attributes.position;
        for (var i = 0; i < pos.count; i++) {
          var y = pos.getY(i) + f.vel[i] * dt;
          if (y > 3) { y = 0.3; pos.setX(i, (Math.random() - 0.5) * 0.9); pos.setZ(i, (Math.random() - 0.5) * 0.9); }
          pos.setY(i, y);
          pos.setX(i, pos.getX(i) + Math.sin(tAmb * 3 + i) * dt * 0.25);
        }
        pos.needsUpdate = true;
      });
      (mundo.userData.tochas || []).forEach(function (ch, i) {
        var s = 1 + Math.sin(tAmb * 12 + i * 4) * 0.2;
        ch.scale.set(2 - s, s, 2 - s);
      });
      if (mundo.userData.cristalPortal) {
        mundo.userData.cristalPortal.rotation.y += dt * 1.6;
        mundo.userData.cristalPortal.position.y = 10.6 + Math.sin(tAmb * 1.8) * 0.25;
      }
      var cp = cinzas.geometry.attributes.position;
      for (var ci = 0; ci < cp.count; ci++) {
        var cy = cp.getY(ci) - dt * (0.55 + (ci % 5) * 0.12);
        if (cy < 0) cy = 22;
        cp.setY(ci, cy);
        cp.setX(ci, cp.getX(ci) + Math.sin(tAmb + ci) * dt * 0.5);
      }
      cp.needsUpdate = true;
      particulas.forEach(function (p) {
        if (p.vida <= 0) return;
        p.vida -= dt;
        if (p.vida <= 0) { p.m.visible = false; return; }
        p.vy -= p.grav * dt;
        p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt;
        if (p.m.position.y < 0.1) { p.m.position.y = 0.1; p.vy *= -0.4; }
        p.m.rotation.x += p.vr * dt; p.m.rotation.y += p.vr * 0.7 * dt;
        p.m.material.opacity = clamp(p.vida * 1.8, 0, 1);
      });
      flutuantes.forEach(function (f) {
        if (f.vida <= 0) return;
        f.vida -= dt;
        f.sp.position.y += dt * 1.5;
        f.sp.material.opacity = clamp(f.vida, 0, 1);
        if (f.vida <= 0) f.sp.visible = false;
      });
    }

    function passo(dt) {
      passoAmbiente(dt);
      /* câmera atrás do boneco, seguindo suave (também no menu/pergunta) */
      var cfx = -Math.sin(camYaw), cfz = -Math.cos(camYaw);
      var alvoCam = new T.Vector3(P.x - cfx * camDist, camAlt + P.y * 0.5, P.z - cfz * camDist);
      camPos.lerp(alvoCam, 1 - Math.exp(-dt * 5.5));
      G.abalo *= Math.exp(-dt * 6);
      cam.position.set(
        camPos.x + (Math.random() - 0.5) * G.abalo,
        camPos.y + (Math.random() - 0.5) * G.abalo * 0.7,
        camPos.z + (Math.random() - 0.5) * G.abalo);
      cam.lookAt(P.x + cfx * 1.6, 1.95 + P.y * 0.6, P.z + cfz * 1.6);
      luaLuz.position.set(P.x - 26, 38, P.z - 18);
      luaLuz.target.position.set(P.x, 0, P.z);
      boneco.position.set(P.x, P.y, P.z);
      boneco.rotation.y = P.ry;
      sombraBlob.position.set(P.x, 0.04, P.z);
      var escSombra = clamp(1 - P.y * 0.1, 0.45, 1);
      sombraBlob.scale.set(escSombra, escSombra, 1);
      if (!G.comecou || G.pausado || G.pergunta) return;
      G.t += dt;

      /* ----- jogador ----- */
      if (teclas['q']) camYaw += dt * 1.9;
      if (teclas['e']) camYaw -= dt * 1.9;
      P.recargaAtaque -= dt;
      P.defendendo = !!(teclas['i'] || defesaToque) && P.rolamentoT < 0 && P.ataqueT < 0 && P.chao && !P.morto;
      if (!P.defendendo && G.t - P.ultimaEnergiaGasta > 0.65)
        P.energia = Math.min(energiaMaxima(save.nivel), P.energia + 27 * dt);
      var en = entradaAtual();
      var atordoado = G.t < P.atordoadoAte;
      if (P.morto) {
        bonecoCorpo.rotation.x = Math.min(1.4, bonecoCorpo.rotation.x + dt * 3.2);
      } else if (P.rolamentoT >= 0) {
        P.rolamentoT += dt;
        var progRol = clamp(P.rolamentoT / 0.45, 0, 1);
        var velRol = 11.5 * (1 - progRol * 0.35);
        P.x += P.rolDirX * velRol * dt; P.z += P.rolDirZ * velRol * dt;
        bonecoCorpo.rotation.x = -progRol * Math.PI * 2;
        bonecoCorpo.position.y = 2.3 * Math.sin(Math.PI * progRol) * Math.sin(Math.PI * progRol);
        if (progRol >= 1) { P.rolamentoT = -1; bonecoCorpo.rotation.x = 0; bonecoCorpo.position.y = 0; }
        P.velocidadeAtual = velRol;
      } else {
        var velAlvo = atordoado ? 0 : en.mag * (P.defendendo ? 2.5 : P.ataqueT >= 0 ? 1.7 : 6.5);
        var kVel = 1 - Math.exp(-dt * (P.chao ? 11 : 3.2));
        P.vx += (en.x * velAlvo - P.vx) * kVel;
        P.vz += (en.z * velAlvo - P.vz) * kVel;
        P.x += P.vx * dt; P.z += P.vz * dt;
        P.velocidadeAtual = Math.hypot(P.vx, P.vz);
        if (en.mag > 0.12 && !atordoado && P.ataqueT < 0 && !P.defendendo)
          P.ry = girarPara(P.ry, Math.atan2(-en.x, -en.z), dt * 11);
        if (P.defendendo && en.mag > 0.12)
          P.ry = girarPara(P.ry, Math.atan2(-en.x, -en.z), dt * 5);
      }
      /* gravidade e chão */
      if (!P.chao || P.y > 0) {
        P.vy -= 22 * dt; P.y += P.vy * dt;
        if (P.y <= 0) {
          P.y = 0; P.chao = true;
          if (P.vy < -6) explodir(P.x, 0.25, P.z, 8, 0x9a8a9c, 2.6);
          P.vy = 0;
        }
      }
      /* limites + obstáculos (pular por cima de rocha baixa funciona) */
      var dcP = Math.hypot(P.x, P.z);
      if (dcP > 44) { P.x *= 44 / dcP; P.z *= 44 / dcP; }
      var obs = obstaculos.filter(function (o) { return o.h > P.y + 0.35; });
      var colP = colisaoCirculos(P.x, P.z, obs, 0.55);
      P.x = colP.x; P.z = colP.z;
      /* ataque: momento do impacto */
      if (P.ataqueT >= 0) {
        P.ataqueT += dt;
        var momento = P.ataquePesado ? 0.26 : 0.15, durAtaque = P.ataquePesado ? 0.52 : 0.36;
        if (!P.golpeFeito && P.ataqueT >= momento) { P.golpeFeito = true; aplicarGolpeJogador(); }
        if (P.ataqueT >= durAtaque) P.ataqueT = -1;
      }
      /* animação do boneco */
      if (!P.morto && P.rolamentoT < 0) {
        P.faseAndar += dt * (2 + P.velocidadeAtual * 1.85);
        var amp = clamp(P.velocidadeAtual / 6.5, 0, 1) * 0.85;
        var bal = Math.sin(P.faseAndar) * amp;
        if (!P.chao) { M.pernaL.rotation.x = -0.55; M.pernaR.rotation.x = 0.4; }
        else { M.pernaL.rotation.x = bal; M.pernaR.rotation.x = -bal; }
        bonecoCorpo.position.y = P.chao ? Math.abs(Math.sin(P.faseAndar)) * 0.09 * amp : 0;
        M.capa.rotation.x = 0.1 + clamp(P.velocidadeAtual / 6.5, 0, 1) * 0.4 + Math.sin(G.t * 3.1) * 0.05;
        if (P.ataqueT >= 0) {
          var pa = clamp(P.ataqueT / (P.ataquePesado ? 0.52 : 0.36), 0, 1);
          if (P.ataquePesado) M.bracoR.rotation.x = pa < 0.5 ? -2.7 * (pa / 0.5) : -2.7 + (pa - 0.5) / 0.5 * 3.6;
          else { M.bracoR.rotation.x = -1.7 + Math.sin(pa * Math.PI) * 0.4; M.bracoR.rotation.z = -1.5 + pa * 2.6; }
          if (pa >= 0.98) M.bracoR.rotation.z = 0;
          M.bracoL.rotation.x = 0.5;
        } else if (P.defendendo) {
          M.bracoL.rotation.x = -1.3; M.bracoR.rotation.x = 0.45; M.bracoR.rotation.z = 0;
        } else if (!P.chao) {
          M.bracoL.rotation.x = -2.4; M.bracoR.rotation.x = -0.7; M.bracoR.rotation.z = 0;
        } else {
          M.bracoL.rotation.x = -bal * 0.85; M.bracoR.rotation.x = bal * 0.85 - 0.18; M.bracoR.rotation.z = 0;
        }
        if (atordoado) bonecoCorpo.rotation.z = Math.sin(G.t * 9) * 0.07; else bonecoCorpo.rotation.z = 0;
      }

      /* ----- inimigos (separação simples entre eles) ----- */
      inimigos.forEach(function (e) { atualizarInimigo(e, dt); });
      for (var i = 0; i < inimigos.length; i++) for (var j = i + 1; j < inimigos.length; j++) {
        var a = inimigos[i], b = inimigos[j];
        if (a.morto || b.morto) continue;
        var sx = b.x - a.x, sz = b.z - a.z, sd = Math.hypot(sx, sz), minD = a.stats.raio + b.stats.raio + 0.5;
        if (sd > 0.01 && sd < minD) {
          var emp = (minD - sd) / 2;
          a.x -= sx / sd * emp; a.z -= sz / sd * emp;
          b.x += sx / sd * emp; b.z += sz / sd * emp;
        }
      }

      /* ----- fogueira perto: prompt / botão ----- */
      var fPerto = !P.morto && fogueiraPerto();
      if (fPerto && !G.pergunta) {
        promptEl.textContent = isTouch ? '🔥 Fogueira — toque em Descansar' : '🔥 Fogueira — aperte F para descansar e salvar';
        promptEl.style.display = 'block';
        fogoBtn.style.display = isTouch ? 'block' : 'none';
      } else { promptEl.style.display = 'none'; fogoBtn.style.display = 'none'; }

      /* ----- perguntas: antes do chefão e de tempos em tempos ----- */
      if (!G.perguntouChefao && !chefao.morto && P.z < -21.5 && !P.morto) {
        G.perguntouChefao = true;
        mostrarPergunta('👑 Antes do chefão, a fogueira sussurra…');
      } else if (G.t > G.proximaPergunta && !P.morto) {
        var emLuta = inimigos.some(function (e) { return !e.morto && e.estado !== 'patrulha'; });
        if (!emLuta && !fPerto) mostrarPergunta('❓ Um espírito das cinzas pergunta…');
        else G.proximaPergunta = G.t + 14;
      }
      atualizarHud();
    }

    /* ---------- início + loop (com queda de resolução se o aparelho sofrer) ---------- */
    resetarInimigos();
    var posIni = posicaoCheckpoint();
    P.x = posIni.x; P.z = posIni.z; P.ry = 0;
    camPos.set(P.x, camAlt, P.z + camDist);
    atualizarHud();
    mostrarMenu();
    var raf = 0, ultimo = 0, framesLentos = 0;
    function frame(ts) {
      if (fechado) return;
      raf = requestAnimationFrame(frame);
      var dtBruto = ultimo ? (ts - ultimo) / 1000 : 0.016;
      ultimo = ts;
      if (dtBruto > 0.034 && dprAtual > 1) {
        if (++framesLentos > 110) { /* aparelho sofrendo: baixa a resolução */
          dprAtual = Math.max(1, dprAtual - 0.5);
          ren.setPixelRatio(dprAtual); resize(); framesLentos = 0;
        }
      } else framesLentos = Math.max(0, framesLentos - 2);
      var dt = Math.min(0.05, dtBruto);
      if (!document.hidden) { passo(dt); ren.render(sc, cam); }
    }
    raf = requestAnimationFrame(frame);
  }
})();
