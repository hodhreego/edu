/* RobIox — Obby das Plataformas Malucas 🎡 (ALTERNATIVO, não substitui o obby atual)
   Parkour 3D novo: 6 fases temáticas (nuvem, madeira, pedra, cristal, arco-íris, espaço)
   e muitos tipos de plataforma funcionais: fixa, móvel horizontal, móvel vertical,
   giratória, piscante (some e volta), mola/elástica, gelo escorregadio, lava/perigo,
   esteira, gangorra, que cai após pisar, checkpoint (bandeira) e plataforma de resposta
   (3 plataformas com as alternativas; a pergunta fica embaixo, perto do boneco).
   Tudo desenhado em código (sem marcas/personagens/músicas de terceiros).
   Requer THREE (three.js r128 já carregado pelo robiox.html). Usa RBX_QZ/RBX_QZKIT e
   EduFX quando presentes, com reserva própria se faltarem.
   Progresso em localStorage: edu_obbyplataformas_<login|geral> (prefixo edu_ entra no
   espelho da conta do aluno do edu-auth.js) + api.prog quando disponível. */
(function () {
  'use strict';
  var ROOT = (typeof window !== 'undefined') ? window : globalThis;

  /* ================= lógica pura (testável em Node) ================= */
  var TIPOS = {
    fixa:       { nome: 'Fixa',                icone: '⬛', dica: 'Plataforma normal, é só pular.' },
    movelH:     { nome: 'Móvel horizontal',    icone: '↔️', dica: 'Vai e volta para os lados: ela te carrega.' },
    movelV:     { nome: 'Móvel vertical',      icone: '↕️', dica: 'Sobe e desce como elevador.' },
    giratoria:  { nome: 'Giratória',           icone: '🎡', dica: 'Gira sem parar e te leva junto: pule na hora certa!' },
    piscante:   { nome: 'Piscante',            icone: '👻', dica: 'Some e volta. Quando piscar, vai sumir!' },
    mola:       { nome: 'Mola',                icone: '🌀', dica: 'Pise e voe bem alto!' },
    gelo:       { nome: 'Gelo',                icone: '❄️', dica: 'Escorrega muito: freie antes da borda.' },
    lava:       { nome: 'Lava',                icone: '🌋', dica: 'Perigo! Tocar na lava perde 1 coração.' },
    esteira:    { nome: 'Esteira',             icone: '⏩', dica: 'Empurra você para a frente.' },
    gangorra:   { nome: 'Gangorra',            icone: '⚖️', dica: 'Inclina com o seu peso: ande com cuidado.' },
    cai:        { nome: 'Que cai',             icone: '💥', dica: 'Cai logo depois que você pisa: não pare!' },
    checkpoint: { nome: 'Checkpoint',          icone: '🚩', dica: 'Bandeira: se cair, você volta para cá.' },
    resposta:   { nome: 'De resposta',         icone: '❓', dica: 'Pule na plataforma com a resposta certa.' },
    chegada:    { nome: 'Chegada',             icone: '🏆', dica: 'Fim da fase!' }
  };
  var TEMAS = [
    { id: 'nuvem',      nome: 'Reino das Nuvens',   icone: '☁️', ceuTopo: 0x3d8bff, ceuBaixo: 0xd8f3ff, neblina: 0xcfeaff, cor: 0xf4fbff, lado: 0x9fd3f5, destaque: 0xffd24d },
    { id: 'madeira',    nome: 'Ponte de Madeira',    icone: '🪵', ceuTopo: 0x2f9e6e, ceuBaixo: 0xeaffd8, neblina: 0xd8f5d0, cor: 0xb07a3f, lado: 0x7a4e22, destaque: 0xff8a3d },
    { id: 'pedra',      nome: 'Montanha de Pedra',   icone: '🪨', ceuTopo: 0x5b7fb8, ceuBaixo: 0xf2e3c8, neblina: 0xe8dcc4, cor: 0x9aa3ad, lado: 0x5d6670, destaque: 0xffb03d },
    { id: 'cristal',    nome: 'Caverna de Cristal',  icone: '💎', ceuTopo: 0x3b2a8a, ceuBaixo: 0xb8f4ff, neblina: 0x9fd8f5, cor: 0x7fe7ff, lado: 0x3d7fd6, destaque: 0xff6ee0 },
    { id: 'arcoiris',   nome: 'Arco-Íris Maluco',    icone: '🌈', ceuTopo: 0x7b4fd0, ceuBaixo: 0xffe3f4, neblina: 0xf5d8f0, cor: 0xff5a7a, lado: 0x8a3df0, destaque: 0xffd24d },
    { id: 'espaco',     nome: 'Estação Espacial',    icone: '🚀', ceuTopo: 0x050818, ceuBaixo: 0x2a3a8a, neblina: 0x1a2450, cor: 0x8fa8d8, lado: 0x33406e, destaque: 0x4dffd2 }
  ];
  var ARCO = [0xff5a5a, 0xff9f3d, 0xffd24d, 0x4dd86e, 0x3db8ff, 0x7b4fd0, 0xff6ee0];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* Sequências de tipos por fase: tipos novos entram aos poucos e depois misturam tudo. */
  var SEQUENCIAS = [
    ['fixa', 'fixa', 'movelH', 'fixa', 'checkpoint', 'mola', 'fixa', 'piscante', 'fixa', 'movelV'],
    ['fixa', 'movelH', 'gelo', 'fixa', 'checkpoint', 'cai', 'cai', 'movelV', 'esteira', 'fixa', 'piscante'],
    ['movelH', 'gangorra', 'fixa', 'lava', 'checkpoint', 'giratoria', 'cai', 'mola', 'gelo', 'movelV', 'piscante'],
    ['piscante', 'giratoria', 'cai', 'esteira', 'checkpoint', 'gelo', 'lava', 'movelH', 'gangorra', 'mola', 'cai', 'movelV'],
    ['giratoria', 'cai', 'piscante', 'movelH', 'checkpoint', 'esteira', 'lava', 'gelo', 'gangorra', 'cai', 'mola', 'giratoria', 'piscante'],
    ['movelV', 'giratoria', 'cai', 'lava', 'checkpoint', 'piscante', 'esteira', 'gelo', 'gangorra', 'movelH', 'cai', 'mola', 'giratoria', 'piscante', 'cai']
  ];

  /* Gera a fase n (1..6): lista de plataformas {tipo,x,y,z,w,d,...} + moedas + portões de pergunta.
     Pura e determinística: mesma fase = mesmo caminho para toda a turma. */
  function gerarFase(n) {
    n = clamp(Math.round(n) || 1, 1, TEMAS.length);
    var R = rng(7919 * n + 13), seq = SEQUENCIAS[n - 1], plats = [], moedas = [], portoes = [];
    var x = 0, y = 0, z = 0, dif = (n - 1) / (TEMAS.length - 1);
    function add(tipo, px, py, pz, w, d, extra) {
      var p = { id: plats.length, tipo: tipo, x: px, y: py, z: pz, x0: px, y0: py, z0: pz,
        w: w, d: d, h: 0.8, vivo: true, t: R() * 6, fase: R() * 6.28,
        amp: 1.6 + dif * 1.3, vel: 0.9 + dif * 0.9, dx: 0, dy: 0, dz: 0, inclinacao: 0,
        pisouEm: -1, caiu: 0, opacidade: 1, corIdx: plats.length % ARCO.length };
      if (extra) for (var k in extra) p[k] = extra[k];
      plats.push(p); return p;
    }
    add('checkpoint', 0, 0, 0, 7, 7, { inicio: true });
    var metade = Math.floor(seq.length / 2);
    for (var i = 0; i < seq.length; i++) {
      var tipo = seq[i];
      if (n >= 4 && i === metade) { /* portão de pergunta no meio, nas fases finais */
        z -= 6; add('checkpoint', 0, y, z, 8, 6, { portao: portoes.length });
        portoes.push({ padZ: z, y: y, z: z - 5.5, feito: false });
        z -= 5.5;
        for (var a = -1; a <= 1; a++) add('resposta', a * 4.6, y, z, 3.8, 3.8, { portao: portoes.length - 1, alt: a + 1 });
        z -= 5.5; x = 0; add('fixa', 0, y, z, 6, 5);
        continue;
      }
      var w = tipo === 'checkpoint' ? 6.5 : Math.max(2.9, 4.4 - dif * 1.1 - R() * 0.5);
      var dz = tipo === 'mola' ? 5.2 : 5.4 + R() * 0.9 + dif * 0.5;
      z -= dz;
      x = clamp(x + (R() - 0.5) * 5.2, -4.6, 4.6);
      if (tipo === 'checkpoint' || tipo === 'gangorra' || tipo === 'giratoria') x *= 0.45;
      y += tipo === 'mola' ? 0 : clamp((R() - 0.42) * 1.7, -0.9, 1.0);
      if (tipo === 'lava') { /* lava larga e baixa no meio + pontinha estreita ao lado para contornar */
        add('lava', x, y - 0.55, z, 6.4, 4.4);
        var ladoPonte = x > 0 ? -1 : 1;
        add('fixa', clamp(x + ladoPonte * 4.4, -6.4, 6.4), y, z, 2.7, 4.6);
        moedas.push({ x: x, y: y + 1.9, z: z, id: 'm' + moedas.length });
        continue;
      }
      var p = add(tipo, x, y, z, tipo === 'giratoria' ? 5.6 : w, tipo === 'giratoria' ? 5.6 : w + 0.4);
      if (tipo === 'mola') { /* a mola joga para uma plataforma alta logo adiante */
        z -= 5.6; y += 2.6; add('fixa', x, y, z, 4.6, 4.6);
        moedas.push({ x: x, y: y + 1.4, z: z + 2.6, id: 'm' + moedas.length });
      }
      if (i % 2 === 0 && tipo !== 'checkpoint') moedas.push({ x: p.x, y: p.y + 1.5, z: p.z, id: 'm' + moedas.length });
      if (tipo === 'checkpoint' && n >= 2 && i > 2) moedas.push({ x: p.x + 2.2, y: p.y + 1.3, z: p.z, coracao: true, id: 'c' + moedas.length });
    }
    /* portão final: checkpoint + 3 plataformas de resposta + chegada */
    z -= 6; y += 0.4; add('checkpoint', 0, y, z, 8.5, 6, { portao: portoes.length });
    portoes.push({ padZ: z, y: y, z: z - 5.5, feito: false });
    z -= 5.5;
    for (var b = -1; b <= 1; b++) add('resposta', b * 4.6, y, z, 3.8, 3.8, { portao: portoes.length - 1, alt: b + 1 });
    z -= 5.8; add('chegada', 0, y + 0.3, z, 8, 7);
    return { n: n, tema: TEMAS[n - 1], plats: plats, moedas: moedas, portoes: portoes, fimZ: z };
  }

  /* Avança o estado de UMA plataforma no tempo t (segundos de jogo). Muta p.x/y/z/vivo/opacidade
     e guarda p.dx/dy/dz (quanto ela se moveu neste passo, para carregar o boneco). */
  function atualizarPlataforma(p, t, dt) {
    var ox = p.x, oy = p.y, oz = p.z;
    p.t += dt;
    if (p.tipo === 'movelH') p.x = p.x0 + Math.sin(p.t * p.vel + p.fase) * p.amp;
    else if (p.tipo === 'movelV') p.y = p.y0 + (Math.sin(p.t * p.vel + p.fase) * 0.5 + 0.5) * (p.amp + 0.9);
    else if (p.tipo === 'giratoria') p.angulo = (p.angulo || 0) + dt * (0.55 + p.vel * 0.35);
    else if (p.tipo === 'piscante') {
      var cyc = (p.t * (0.55 + p.vel * 0.22) + p.fase) % 3.6;
      p.vivo = cyc < 2.8;
      p.opacidade = cyc < 2.2 ? 1 : (cyc < 2.8 ? 0.35 + 0.4 * Math.abs(Math.sin(t * 14)) : 0.1);
      p.avisando = cyc >= 2.2 && cyc < 2.8;
    } else if (p.tipo === 'cai' || (p.tipo === 'resposta' && p.errada)) {
      if (p.pisouEm >= 0 && !p.caiu && t - p.pisouEm > 0.65) p.caiu = t;
      if (p.caiu) {
        var e = t - p.caiu;
        p.y = p.y0 - e * e * 9;
        if (e > 0.55) p.vivo = false;
        if (p.tipo === 'cai' && e > 3.2) { p.caiu = 0; p.pisouEm = -1; p.vivo = true; p.y = p.y0; }
      }
    }
    p.dx = p.x - ox; p.dy = p.y - oy; p.dz = p.z - oz;
    return p;
  }

  /* Altura do topo da plataforma no ponto (x,z), ou null se o ponto está fora dela. */
  function topoEm(p, x, z) {
    if (!p.vivo) return null;
    var dx = x - p.x, dz = z - p.z;
    if (p.tipo === 'giratoria') {
      var r = p.w / 2;
      return (dx * dx + dz * dz <= (r + 0.25) * (r + 0.25)) ? p.y : null;
    }
    if (Math.abs(dx) > p.w / 2 + 0.25 || Math.abs(dz) > p.d / 2 + 0.25) return null;
    if (p.tipo === 'gangorra') return p.y + Math.tan(p.inclinacao || 0) * dz;
    return p.y;
  }

  /* Efeito de estar em pé sobre a plataforma: {acel (controle), empurraZ, pulo (vy da mola), perigo} */
  function efeito(p) {
    if (!p) return { acel: 16, empurraZ: 0, pulo: 0, perigo: false };
    if (p.tipo === 'gelo') return { acel: 2.2, empurraZ: 0, pulo: 0, perigo: false };
    if (p.tipo === 'esteira') return { acel: 13, empurraZ: -5.2, pulo: 0, perigo: false };
    if (p.tipo === 'mola') return { acel: 16, empurraZ: 0, pulo: 16.5, perigo: false };
    if (p.tipo === 'lava') return { acel: 16, empurraZ: 0, pulo: 0, perigo: true };
    return { acel: 16, empurraZ: 0, pulo: 0, perigo: false };
  }

  function loginAtual() {
    try {
      var l = (ROOT.EDU_LOGIN && ROOT.EDU_LOGIN()) || ROOT.RBX_LOGIN ||
        (typeof localStorage !== 'undefined' && localStorage.getItem('edu_login')) || '';
      l = String(l || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24);
      return l || 'geral';
    } catch (e) { return 'geral'; }
  }
  function chaveSave(login) { return 'edu_obbyplataformas_' + (login || loginAtual()); }

  ROOT.RBX_OBBYPLAT = { TIPOS: TIPOS, TEMAS: TEMAS, gerarFase: gerarFase,
    atualizarPlataforma: atualizarPlataforma, topoEm: topoEm, efeito: efeito, chaveSave: chaveSave };
  if (typeof module !== 'undefined' && module.exports) module.exports = ROOT.RBX_OBBYPLAT;

  /* ================= registro no RobIox ================= */
  ROOT.RBX_JOGOS = ROOT.RBX_JOGOS || {};
  ROOT.RBX_JOGOS.obbyplataformas = {
    nome: 'Obby das Plataformas Malucas 🎡', icone: '🎡', destaque: true, servidor: true,
    console: 'switch',
    desc: 'Novo obby: plataforma que gira, some, escorrega, empurra e até cai! Pule na resposta certa.',
    start: function (api) {
      try { jogar(api || {}); }
      catch (e) {
        try { console.error(e); } catch (x) {}
        var w = document.querySelector('.obp-wrap'); if (w && w.parentNode) w.parentNode.removeChild(w);
        if (api && api.onClose) api.onClose();
      }
    }
  };

  function jogar(api) {
    var T = ROOT.THREE, K = ROOT.RBX_QZKIT, QZ = ROOT.RBX_QZ;
    if (!T) { try { api.say && api.say('Obby das Plataformas Malucas: carregando…', 1800); } catch (e) {} if (api.onClose) api.onClose(); return; }
    var fechado = false;

    /* ---------- qualidade adaptativa (Galaxy A03 = leve; PC forte = alto) ---------- */
    var nivelQ = 'medio';
    try {
      nivelQ = (ROOT.EduFX && EduFX.quality && EduFX.quality.nivel) ||
        (ROOT.EduQualidade && EduQualidade.nivel) || localStorage.getItem('edu_qualidade') || nivelQ;
      if (!/^(leve|medio|alto)$/.test(nivelQ)) nivelQ = 'medio';
      var gfxCfg = JSON.parse(localStorage.getItem('edu_gfx') || '{}');
    } catch (e) { gfxCfg = {}; }
    var Q = {
      nivel: nivelQ,
      sombras: nivelQ !== 'leve' && gfxCfg.sombras !== false,
      sombraMapa: nivelQ === 'alto' ? 2048 : 1024,
      dpr: nivelQ === 'alto' ? 2 : nivelQ === 'medio' ? 1.5 : 1,
      nuvens: nivelQ === 'alto' ? 42 : nivelQ === 'medio' ? 26 : 12,
      ilhas: nivelQ === 'alto' ? 16 : nivelQ === 'medio' ? 10 : 5,
      particulas: nivelQ === 'alto' ? 90 : nivelQ === 'medio' ? 50 : 20,
      tex: nivelQ === 'leve' ? 64 : 128
    };

    /* ---------- cores do avatar: edu_avatar (EduFX) > api.avatarColors > padrão ---------- */
    var av = { pele: '#f2c79b', cabelo: '#3b2416', roupa: '#1f4fd8', calca: '#232c44' };
    try {
      var ea = (ROOT.EduFX && EduFX.avatar) ? EduFX.avatar() : JSON.parse(localStorage.getItem('edu_avatar') || 'null');
      if (ea && ea.pele) { av.pele = ea.pele; av.cabelo = ea.cabelo; av.roupa = ea.roupa; }
      else if (api.avatarColors) { av.pele = api.avatarColors.skin; av.cabelo = api.avatarColors.hair; av.roupa = api.avatarColors.shirt; av.calca = api.avatarColors.pants; }
    } catch (e) {}

    /* ---------- progresso salvo (espelho edu_* da conta) ---------- */
    var CHAVE = chaveSave();
    var save = { desbloqueada: 1, fase: 1, checkpoint: 0, moedas: 0, acertos: 0, concluidas: {}, _ts: 0 };
    try {
      var lido = JSON.parse(localStorage.getItem(CHAVE) || 'null');
      if (lido && typeof lido === 'object') for (var sk in save) if (lido[sk] != null) save[sk] = lido[sk];
      var viaApi = api.prog && api.prog.get && api.prog.get('obbyplataformas');
      if (viaApi && (viaApi._ts || 0) > (save._ts || 0)) for (var sk2 in save) if (viaApi[sk2] != null) save[sk2] = viaApi[sk2];
    } catch (e) {}
    function salvar() {
      save._ts = Date.now();
      try { localStorage.setItem(CHAVE, JSON.stringify(save)); } catch (e) {}
      try { if (api.prog && api.prog.set) api.prog.set('obbyplataformas', save); } catch (e) {}
    }

    /* ---------- DOM: overlay, HUD, pergunta embaixo, controles de toque ---------- */
    var wrap;
    if (K && K.wrap) wrap = K.wrap(); else { wrap = document.createElement('div'); document.body.appendChild(wrap); }
    wrap.classList.add('obp-wrap');
    var css = document.createElement('style');
    css.textContent =
      '.obp-wrap{position:fixed;inset:0;z-index:2147483590;overflow:hidden;background:#7cc8ff;touch-action:none;user-select:none;-webkit-user-select:none;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#fff}' +
      '.obp-wrap canvas.obp-c{position:absolute;inset:0;width:100%;height:100%;display:block}' +
      '.obp-hud{position:absolute;left:10px;top:10px;z-index:15;display:flex;gap:6px;flex-wrap:wrap;max-width:calc(100% - 130px);pointer-events:none}' +
      '.obp-hud span{background:rgba(8,20,50,.62);border:2px solid rgba(255,255,255,.35);border-radius:12px;padding:5px 11px;font-weight:900;font-size:15px;text-shadow:0 2px 0 rgba(0,0,0,.4)}' +
      '.obp-prog{position:absolute;left:10px;top:52px;z-index:15;width:min(280px,44vw);height:10px;border-radius:6px;background:rgba(8,20,50,.55);border:2px solid rgba(255,255,255,.35);overflow:hidden;pointer-events:none}' +
      '.obp-prog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#4dd86e,#ffd24d);transition:width .3s}' +
      '.obp-toast{position:absolute;left:50%;top:20%;transform:translate(-50%,-50%) scale(.85);z-index:25;max-width:92vw;text-align:center;font-weight:900;font-size:clamp(20px,5vw,38px);text-shadow:0 3px 0 rgba(0,0,0,.55),0 0 18px rgba(0,0,0,.45);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;white-space:pre-line}' +
      '.obp-toast.on{opacity:1;transform:translate(-50%,-50%) scale(1)}' +
      '.obp-pergunta{position:absolute;left:50%;bottom:14px;transform:translate(-50%,140%);z-index:30;width:min(680px,calc(100% - 190px));min-width:min(300px,94vw);background:linear-gradient(160deg,rgba(15,24,58,.96),rgba(48,20,80,.96));border:3px solid #ffd24d;border-radius:18px;padding:10px 14px 12px;box-shadow:0 14px 44px rgba(0,0,0,.55);transition:transform .28s ease;text-align:center}' +
      '.obp-pergunta.on{transform:translate(-50%,0)}' +
      '.obp-pergunta .tit{font-weight:900;font-size:12px;letter-spacing:.07em;text-transform:uppercase;color:#ffd24d}' +
      '.obp-pergunta .q{font-weight:900;font-size:clamp(17px,3.6vw,24px);line-height:1.25;margin:4px 0 8px}' +
      '.obp-pergunta .alts{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}' +
      '.obp-pergunta .alts button{border:0;border-radius:12px;min-height:48px;padding:8px 14px;font-weight:900;font-size:16px;color:#fff;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.4)}' +
      '.obp-pergunta .dica{font-size:12.5px;opacity:.85;margin-top:7px;font-weight:700}' +
      '.obp-joy{position:absolute;left:16px;bottom:64px;z-index:20;width:122px;height:122px;border-radius:50%;background:rgba(255,255,255,.14);border:2px solid rgba(255,255,255,.45);display:none;align-items:center;justify-content:center;touch-action:none}' +
      '.obp-joy i{width:54px;height:54px;border-radius:50%;background:rgba(255,255,255,.6);pointer-events:none}' +
      '.obp-pular{position:absolute;right:16px;bottom:64px;z-index:20;width:88px;height:88px;border-radius:50%;border:3px solid rgba(255,255,255,.7);background:radial-gradient(circle at 35% 30%,#ffe27a,#f59e0b 62%,#b45309);color:#fff;font-weight:900;font-size:16px;box-shadow:0 5px 0 #7c2d12,0 8px 16px rgba(0,0,0,.35);display:none;touch-action:none}' +
      '.obp-wrap.touch .obp-joy{display:flex}.obp-wrap.touch .obp-pular{display:block}' +
      '@media (max-width:640px){.obp-pergunta{width:calc(100% - 16px);bottom:196px}}' +
      '.obp-menu{position:absolute;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;padding:14px;background:radial-gradient(circle at 50% 18%,rgba(59,42,138,.88),rgba(5,10,35,.94) 72%)}' +
      '.obp-menu .box{width:min(620px,100%);max-height:100%;overflow:auto;background:rgba(10,16,44,.72);border:2px solid rgba(255,255,255,.25);border-radius:20px;padding:18px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.5)}' +
      '.obp-menu h2{margin:2px 0 6px;font-size:clamp(22px,5vw,32px)}' +
      '.obp-menu p{margin:6px 0;font-weight:700;line-height:1.4;color:#e2e8f0}' +
      '.obp-fases{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:9px;margin:14px 0}' +
      '.obp-fases button{border:0;border-radius:16px;padding:12px 8px;font-weight:900;font-size:15px;color:#fff;cursor:pointer;box-shadow:0 5px 0 rgba(0,0,0,.35);min-height:76px}' +
      '.obp-fases button small{display:block;font-weight:700;opacity:.9;margin-top:3px}' +
      '.obp-fases button:disabled{background:#475569!important;opacity:.55;cursor:default}' +
      '.obp-legenda{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:10px 0}' +
      '.obp-legenda span{background:rgba(255,255,255,.12);border-radius:99px;padding:4px 10px;font-size:12.5px;font-weight:800}';
    wrap.appendChild(css);
    var isTouch = ('ontouchstart' in ROOT) || (navigator.maxTouchPoints || 0) > 0;
    if (isTouch) wrap.classList.add('touch');
    var hudEl = document.createElement('div'); hudEl.className = 'obp-hud'; wrap.appendChild(hudEl);
    var progEl = document.createElement('div'); progEl.className = 'obp-prog'; progEl.innerHTML = '<i></i>'; wrap.appendChild(progEl);
    var toastEl = document.createElement('div'); toastEl.className = 'obp-toast'; wrap.appendChild(toastEl);
    var toastT = 0;
    function toast(txt, ms) { toastEl.textContent = txt; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, ms || 1600); }
    var perguntaEl = document.createElement('div'); perguntaEl.className = 'obp-pergunta'; wrap.appendChild(perguntaEl);

    /* som curto próprio (respeita o mudo global) */
    var AC = null;
    function som(f, d, tipo, vol, desliza) {
      try {
        if (localStorage.getItem('edu_mudo') === '1' || localStorage.getItem('edu_som') === '0' || gfxCfg.sons === false) return;
        AC = AC || new (ROOT.AudioContext || ROOT.webkitAudioContext)();
        if (AC.state === 'suspended') AC.resume();
        var o = AC.createOscillator(), g = AC.createGain(), t0 = AC.currentTime;
        o.type = tipo || 'square'; o.frequency.setValueAtTime(f, t0);
        if (desliza) o.frequency.exponentialRampToValueAtTime(desliza, t0 + d);
        g.gain.setValueAtTime(vol || 0.045, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
        o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + d + 0.02);
      } catch (e) {}
    }

    /* ---------- cena 3D ---------- */
    var ren = new T.WebGLRenderer({ antialias: Q.nivel !== 'leve', powerPreference: 'high-performance' });
    ren.domElement.className = 'obp-c';
    ren.setPixelRatio(Math.min(ROOT.devicePixelRatio || 1, Q.dpr));
    if (T.sRGBEncoding) ren.outputEncoding = T.sRGBEncoding;
    ren.shadowMap.enabled = Q.sombras;
    if (Q.sombras) ren.shadowMap.type = T.PCFSoftShadowMap;
    wrap.insertBefore(ren.domElement, wrap.firstChild);
    var sc = new T.Scene();
    var cam = new T.PerspectiveCamera(62, 1, 0.1, 500);
    function resize() {
      var w = wrap.clientWidth || innerWidth, h = wrap.clientHeight || innerHeight;
      ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    }
    resize(); ROOT.addEventListener('resize', resize);
    sc.add(new T.HemisphereLight(0xeaf6ff, 0x55506a, 0.75));
    var sol = new T.DirectionalLight(0xfff2d8, 0.95);
    sol.castShadow = Q.sombras;
    if (Q.sombras) {
      sol.shadow.mapSize.set(Q.sombraMapa, Q.sombraMapa);
      sol.shadow.camera.left = -22; sol.shadow.camera.right = 22;
      sol.shadow.camera.top = 22; sol.shadow.camera.bottom = -22;
      sol.shadow.camera.near = 1; sol.shadow.camera.far = 90; sol.shadow.bias = -0.0006;
    }
    sc.add(sol); sc.add(sol.target);
    var preenchimento = new T.DirectionalLight(0x9cc7ff, 0.25); preenchimento.position.set(-12, 8, -10); sc.add(preenchimento);

    function corSRGB(hex) { var c = new T.Color(hex); if (c.convertSRGBToLinear) c.convertSRGBToLinear(); return c; }

    /* céu em gradiente (esfera com cores por vértice) */
    var ceuGeo = new T.SphereGeometry(380, Q.nivel === 'leve' ? 14 : 24, 14);
    var ceuCores = new Float32Array(ceuGeo.attributes.position.count * 3);
    ceuGeo.setAttribute('color', new T.BufferAttribute(ceuCores, 3));
    var ceu = new T.Mesh(ceuGeo, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false }));
    ceu.renderOrder = -10; sc.add(ceu);
    function pintarCeu(tema) {
      var topo = corSRGB(tema.ceuTopo), baixo = corSRGB(tema.ceuBaixo), pos = ceuGeo.attributes.position, tmp = new T.Color();
      for (var i = 0; i < pos.count; i++) {
        var k = clamp(pos.getY(i) / 380 * 0.5 + 0.5, 0, 1);
        tmp.copy(baixo).lerp(topo, Math.pow(k, 1.35));
        ceuCores[i * 3] = tmp.r; ceuCores[i * 3 + 1] = tmp.g; ceuCores[i * 3 + 2] = tmp.b;
      }
      ceuGeo.attributes.color.needsUpdate = true;
      sc.fog = new T.Fog(corSRGB(tema.neblina), 42, 175);
    }

    /* ---------- texturas procedurais com bevel (canvas, sem imagens externas) ---------- */
    var texCache = {};
    function textura(chave, desenha) {
      if (texCache[chave]) return texCache[chave];
      var s = Q.tex, c = document.createElement('canvas'); c.width = c.height = s;
      desenha(c.getContext('2d'), s);
      var t = new T.CanvasTexture(c);
      if (T.sRGBEncoding) t.encoding = T.sRGBEncoding;
      t.anisotropy = Q.nivel === 'alto' ? 4 : 1;
      return (texCache[chave] = t);
    }
    function hexCss(h) { return '#' + ('000000' + h.toString(16)).slice(-6); }
    function texturaTopo(tema, tipo, corIdx) {
      return textura('topo:' + tema.id + ':' + tipo + ':' + (tema.id === 'arcoiris' ? corIdx : 0), function (g, s) {
        var base = tema.id === 'arcoiris' ? ARCO[corIdx % ARCO.length] : tema.cor;
        if (tipo === 'lava') base = 0xff5a1f; else if (tipo === 'gelo') base = 0xbdf1ff;
        else if (tipo === 'mola') base = 0xffd24d; else if (tipo === 'checkpoint') base = 0x4dd86e;
        else if (tipo === 'chegada') base = 0xffd24d; else if (tipo === 'resposta') base = 0x7b4fd0;
        else if (tipo === 'esteira') base = 0x334155;
        g.fillStyle = hexCss(base); g.fillRect(0, 0, s, s);
        var R = rng(base + tipo.length * 131);
        if (tema.id === 'madeira' && tipo !== 'lava') { /* tábuas */
          for (var y = 0; y < s; y += s / 4) { g.fillStyle = 'rgba(70,40,10,.35)'; g.fillRect(0, y, s, 2.5); }
          for (var j = 0; j < 26; j++) { g.fillStyle = 'rgba(70,40,10,' + (0.08 + R() * 0.14) + ')'; g.fillRect(0, R() * s, s, 1.6); }
        } else if (tema.id === 'pedra') { /* rachaduras e manchas */
          for (var j2 = 0; j2 < 34; j2++) { g.fillStyle = 'rgba(40,48,58,' + (0.08 + R() * 0.16) + ')'; g.beginPath(); g.arc(R() * s, R() * s, 3 + R() * 10, 0, 7); g.fill(); }
          g.strokeStyle = 'rgba(40,48,58,.4)'; g.lineWidth = 1.6;
          for (var j3 = 0; j3 < 5; j3++) { g.beginPath(); var px = R() * s, py = R() * s; g.moveTo(px, py); for (var q = 0; q < 4; q++) { px += (R() - 0.5) * s * 0.3; py += (R() - 0.5) * s * 0.3; g.lineTo(px, py); } g.stroke(); }
        } else if (tema.id === 'cristal') { /* facetas */
          for (var j4 = 0; j4 < 14; j4++) { g.fillStyle = 'rgba(255,255,255,' + (0.1 + R() * 0.3) + ')'; g.beginPath(); var cx = R() * s, cy = R() * s; g.moveTo(cx, cy); g.lineTo(cx + (R() - 0.5) * s * 0.7, cy + (R() - 0.5) * s * 0.7); g.lineTo(cx + (R() - 0.5) * s * 0.7, cy + (R() - 0.5) * s * 0.7); g.fill(); }
        } else if (tema.id === 'espaco') { /* placas + estrelas */
          g.strokeStyle = 'rgba(180,220,255,.35)'; g.lineWidth = 2; g.strokeRect(s * 0.18, s * 0.18, s * 0.64, s * 0.64);
          for (var j5 = 0; j5 < 22; j5++) { g.fillStyle = 'rgba(255,255,255,' + (0.35 + R() * 0.6) + ')'; g.fillRect(R() * s, R() * s, 2.2, 2.2); }
        } else if (tema.id === 'nuvem') { /* puffs */
          for (var j6 = 0; j6 < 12; j6++) { g.fillStyle = 'rgba(160,210,245,' + (0.12 + R() * 0.2) + ')'; g.beginPath(); g.arc(R() * s, R() * s, 8 + R() * 18, 0, 7); g.fill(); }
        } else if (tema.id === 'arcoiris') { /* listras */
          ARCO.forEach(function (cc, ix) { g.globalAlpha = 0.28; g.fillStyle = hexCss(cc); g.fillRect(0, ix * s / ARCO.length, s, s / ARCO.length); }); g.globalAlpha = 1;
        }
        if (tipo === 'lava') { for (var j7 = 0; j7 < 20; j7++) { g.fillStyle = j7 % 3 ? 'rgba(255,210,60,.75)' : 'rgba(120,10,0,.6)'; g.beginPath(); g.arc(R() * s, R() * s, 4 + R() * 13, 0, 7); g.fill(); } }
        if (tipo === 'gelo') { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; for (var j8 = 0; j8 < 8; j8++) { g.beginPath(); g.moveTo(R() * s, R() * s); g.lineTo(R() * s, R() * s); g.stroke(); } }
        if (tipo === 'cai') { g.strokeStyle = 'rgba(60,30,10,.75)'; g.lineWidth = 3; g.beginPath(); g.moveTo(s * 0.15, s * 0.5); g.lineTo(s * 0.42, s * 0.38); g.lineTo(s * 0.6, s * 0.58); g.lineTo(s * 0.86, s * 0.44); g.stroke(); }
        if (tipo === 'esteira') { g.fillStyle = '#ffd24d'; for (var j9 = 0; j9 < 3; j9++) { var ay = s * (0.18 + j9 * 0.3); g.beginPath(); g.moveTo(s * 0.28, ay + s * 0.16); g.lineTo(s * 0.5, ay); g.lineTo(s * 0.72, ay + s * 0.16); g.lineTo(s * 0.72, ay + s * 0.24); g.lineTo(s * 0.5, ay + s * 0.08); g.lineTo(s * 0.28, ay + s * 0.24); g.fill(); } }
        /* bevel: luz em cima/esquerda, sombra embaixo/direita + borda interna */
        g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = s * 0.055; g.strokeRect(s * 0.028, s * 0.028, s * 0.944, s * 0.944);
        g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = s * 0.035; g.strokeRect(s * 0.075, s * 0.075, s * 0.85, s * 0.85);
        g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(0, 0, s, s * 0.1); g.fillRect(0, 0, s * 0.1, s);
        g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, s * 0.9, s, s * 0.1); g.fillRect(s * 0.9, 0, s * 0.1, s);
        var icone = TIPOS[tipo] && TIPOS[tipo].icone;
        if (icone && tipo !== 'fixa') { g.font = Math.round(s * 0.34) + 'px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = 0.92; g.fillText(icone, s / 2, s / 2 + 2); g.globalAlpha = 1; }
      });
    }
    function texturaNuvem() {
      return textura('nuvem-sprite', function (g, s) {
        for (var i = 0; i < 18; i++) {
          var x = s * (0.2 + Math.random() * 0.6), y = s * (0.42 + Math.random() * 0.22), r = s * (0.1 + Math.random() * 0.15);
          var gr = g.createRadialGradient(x, y, 0, x, y, r);
          gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.65, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
        }
      });
    }
    function spriteTexto(txt, corFundo) {
      var c = document.createElement('canvas'); c.width = 384; c.height = 128;
      var g = c.getContext('2d');
      g.fillStyle = corFundo || 'rgba(20,16,60,.92)';
      g.beginPath();
      if (g.roundRect) g.roundRect(6, 14, 372, 100, 26); else g.rect(6, 14, 372, 100);
      g.fill(); g.strokeStyle = '#ffd24d'; g.lineWidth = 6; g.stroke();
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      var fonte = 44; g.font = '900 ' + fonte + 'px system-ui,Arial';
      while (g.measureText(txt).width > 340 && fonte > 20) { fonte -= 4; g.font = '900 ' + fonte + 'px system-ui,Arial'; }
      g.fillText(txt, 192, 66);
      var t = new T.CanvasTexture(c); if (T.sRGBEncoding) t.encoding = T.sRGBEncoding;
      var sp = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
      sp.scale.set(4.6, 1.53, 1);
      return sp;
    }

    /* ---------- avatar detalhado (cores de edu_avatar) ---------- */
    function matCor(hex, emissivo) {
      var m = new T.MeshLambertMaterial({ color: corSRGB(hex) });
      if (emissivo) m.emissive = corSRGB(emissivo);
      return m;
    }
    var boneco = new T.Group(); sc.add(boneco);
    var membros = {};
    (function montarBoneco() {
      var pele = matCor(av.pele), cabelo = matCor(av.cabelo), roupa = matCor(av.roupa), calca = matCor(av.calca);
      var branco = matCor(0xffffff), preto = matCor(0x1a1a22);
      function caixa(w, h, d, m, x, y, z, pai) {
        var me = new T.Mesh(new T.BoxGeometry(w, h, d), m);
        me.position.set(x, y, z); me.castShadow = Q.sombras; (pai || boneco).add(me); return me;
      }
      /* pernas articuladas no quadril + tênis */
      [-0.24, 0.24].forEach(function (x, i) {
        var quadril = new T.Group(); quadril.position.set(x, 0.78, 0); boneco.add(quadril);
        caixa(0.4, 0.68, 0.42, calca, 0, -0.34, 0, quadril);
        caixa(0.44, 0.18, 0.62, branco, 0, -0.72, -0.08, quadril);
        caixa(0.46, 0.08, 0.64, roupa, 0, -0.8, -0.08, quadril);
        membros[i ? 'pernaR' : 'pernaL'] = quadril;
      });
      /* tronco com estrela desenhada na frente */
      var texCamisa = textura('camisa:' + av.roupa, function (g, s) {
        g.fillStyle = av.roupa; g.fillRect(0, 0, s, s);
        g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(0, 0, s, s * 0.16);
        g.fillStyle = '#ffd24d'; g.strokeStyle = '#d8920f'; g.lineWidth = 3;
        g.beginPath();
        for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.13 : s * 0.3; var px = s / 2 + Math.cos(a) * r, py = s / 2 + Math.sin(a) * r; if (i) g.lineTo(px, py); else g.moveTo(px, py); }
        g.closePath(); g.fill(); g.stroke();
      });
      var troncoMats = [roupa, roupa, roupa, roupa, roupa, new T.MeshLambertMaterial({ map: texCamisa })];
      var tronco = new T.Mesh(new T.BoxGeometry(0.98, 0.88, 0.56), troncoMats);
      tronco.position.y = 1.22; tronco.castShadow = Q.sombras; boneco.add(tronco);
      caixa(1.0, 0.14, 0.58, branco, 0, 0.82, 0); /* barra da camisa */
      /* braços articulados no ombro: manga + braço + mão */
      [-0.64, 0.64].forEach(function (x, i) {
        var ombro = new T.Group(); ombro.position.set(x, 1.56, 0); boneco.add(ombro);
        caixa(0.34, 0.34, 0.36, roupa, 0, -0.14, 0, ombro);
        caixa(0.3, 0.52, 0.32, pele, 0, -0.55, 0, ombro);
        var mao = new T.Mesh(new T.SphereGeometry(0.19, 10, 8), pele);
        mao.position.y = -0.88; mao.castShadow = Q.sombras; ombro.add(mao);
        membros[i ? 'bracoR' : 'bracoL'] = ombro;
      });
      /* cabeça: rosto, orelhas, cabelo com franja e nuca */
      caixa(0.34, 0.22, 0.34, pele, 0, 1.74, 0);
      var cabeca = caixa(0.78, 0.76, 0.74, pele, 0, 2.18, 0);
      caixa(0.12, 0.24, 0.2, pele, -0.45, 2.16, 0); caixa(0.12, 0.24, 0.2, pele, 0.45, 2.16, 0);
      caixa(0.84, 0.3, 0.8, cabelo, 0, 2.5, 0.02);
      caixa(0.84, 0.62, 0.18, cabelo, 0, 2.28, 0.34);      /* nuca (vista da câmera) */
      caixa(0.84, 0.22, 0.14, cabelo, 0, 2.42, -0.34);     /* franja */
      caixa(0.14, 0.5, 0.76, cabelo, -0.4, 2.3, 0); caixa(0.14, 0.5, 0.76, cabelo, 0.4, 2.3, 0);
      [-0.18, 0.18].forEach(function (x) {
        caixa(0.13, 0.17, 0.05, branco, x, 2.22, -0.39);
        caixa(0.07, 0.1, 0.05, preto, x, 2.21, -0.42);
      });
      caixa(0.3, 0.06, 0.05, matCor(0x7a3b2e), 0, 1.98, -0.39);
      membros.cabeca = cabeca;
    })();
    var sombraBlob = new T.Mesh(new T.CircleGeometry(0.58, 18),
      new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: Q.sombras ? 0.16 : 0.3, depthWrite: false }));
    sombraBlob.rotation.x = -Math.PI / 2; sc.add(sombraBlob);

    /* ---------- construção da fase ---------- */
    var mundo = null;        /* grupo com plataformas/moedas/decoração da fase */
    var G = null;            /* estado da partida */
    var caixaGeo = new T.BoxGeometry(1, 1, 1);
    var moedaGeo = new T.CylinderGeometry(0.46, 0.46, 0.14, 18);
    var moedaMat = new T.MeshLambertMaterial({ color: corSRGB(0xffc21f), emissive: corSRGB(0x7a5200) });

    function limparMundo() {
      if (!mundo) return;
      sc.remove(mundo);
      mundo.traverse(function (o) {
        if (o.geometry && o.geometry !== caixaGeo && o.geometry !== moedaGeo) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) {
          if (m.map && String(m.map.uuid) && m.userData && m.userData.descartar) m.map.dispose();
          m.dispose();
        });
      });
      mundo = null;
    }

    function construirFase(n, retomarCheckpoint) {
      limparMundo();
      var dados = gerarFase(n), tema = dados.tema;
      pintarCeu(tema);
      mundo = new T.Group(); sc.add(mundo);
      var ladoMat = new T.MeshLambertMaterial({ color: corSRGB(tema.lado) });
      var fundoMat = new T.MeshLambertMaterial({ color: corSRGB(tema.lado).multiplyScalar(0.75) });

      dados.plats.forEach(function (p) {
        var grupo = new T.Group(); grupo.position.set(p.x, p.y, p.z); mundo.add(grupo);
        p.grupo = grupo;
        var topo = new T.MeshLambertMaterial({ map: texturaTopo(tema, p.tipo, p.corIdx) });
        if (p.tipo === 'lava') topo.emissive = corSRGB(0x8a2400);
        if (p.tipo === 'gelo') { topo.transparent = true; topo.opacity = 0.92; topo.emissive = corSRGB(0x2a5a72); }
        if (p.tipo === 'piscante' || p.tipo === 'resposta') { topo.transparent = true; }
        if (tema.id === 'cristal') topo.emissive = corSRGB(0x1a4a66);
        if (tema.id === 'espaco') topo.emissive = corSRGB(0x101c3d);
        p.topoMat = topo;
        var corpo;
        if (p.tipo === 'giratoria') {
          corpo = new T.Mesh(new T.CylinderGeometry(p.w / 2, p.w / 2 * 0.82, p.h, Q.nivel === 'leve' ? 14 : 24),
            [ladoMat, topo, fundoMat]);
          corpo.position.y = -p.h / 2;
          grupo.add(corpo);
          /* raios coloridos para ver o giro */
          for (var ri = 0; ri < 4; ri++) {
            var raio = new T.Mesh(caixaGeo, matCor(ARCO[(p.corIdx + ri) % ARCO.length]));
            raio.scale.set(p.w * 0.92, 0.1, 0.34); raio.position.y = 0.06; raio.rotation.y = ri * Math.PI / 4;
            grupo.add(raio);
          }
          var eixo = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 1.1, 10), matCor(0xffd24d));
          eixo.position.y = 0.4; grupo.add(eixo);
          p.girante = grupo;
        } else {
          corpo = new T.Mesh(caixaGeo, [ladoMat, ladoMat, topo, fundoMat, ladoMat, ladoMat]);
          corpo.scale.set(p.w, p.h, p.d); corpo.position.y = -p.h / 2;
          grupo.add(corpo);
          /* bevel 3D: moldura clara no topo */
          var moldura = new T.Mesh(caixaGeo, new T.MeshBasicMaterial({ color: corSRGB(0xffffff), transparent: true, opacity: 0.32, depthWrite: false }));
          moldura.scale.set(p.w + 0.1, 0.09, p.d + 0.1); moldura.position.y = -0.02; grupo.add(moldura);
          /* ponta de ilha embaixo (visual flutuante) */
          if (p.w >= 3.4 && p.tipo !== 'lava') {
            var ponta = new T.Mesh(new T.ConeGeometry(Math.min(p.w, p.d) * 0.42, 1.7, 6), fundoMat);
            ponta.rotation.x = Math.PI; ponta.position.y = -p.h - 0.82; grupo.add(ponta);
          }
        }
        corpo.castShadow = Q.sombras; corpo.receiveShadow = Q.sombras;
        p.corpo = corpo;

        if (p.tipo === 'mola') {
          var mola = new T.Group(); mola.position.y = 0.05; grupo.add(mola); p.mola = mola;
          for (var mi = 0; mi < 3; mi++) {
            var anel = new T.Mesh(new T.TorusGeometry(0.62 - mi * 0.1, 0.13, 8, 18), matCor(mi % 2 ? 0xff5a7a : 0xffd24d));
            anel.rotation.x = Math.PI / 2; anel.position.y = 0.14 + mi * 0.24; anel.castShadow = Q.sombras; mola.add(anel);
          }
          var tampa = new T.Mesh(new T.CylinderGeometry(0.78, 0.78, 0.16, 18), matCor(0xff5a7a));
          tampa.position.y = 0.86; tampa.castShadow = Q.sombras; mola.add(tampa);
        }
        if (p.tipo === 'lava') {
          for (var bi = 0; bi < (Q.nivel === 'leve' ? 3 : 6); bi++) {
            var bolha = new T.Mesh(new T.SphereGeometry(0.22 + Math.random() * 0.25, 8, 6),
              new T.MeshLambertMaterial({ color: corSRGB(0xffb03d), emissive: corSRGB(0xa63d00) }));
            bolha.position.set((Math.random() - 0.5) * p.w * 0.7, 0.08, (Math.random() - 0.5) * p.d * 0.7);
            grupo.add(bolha); (p.bolhas = p.bolhas || []).push(bolha);
          }
        }
        if (p.tipo === 'gangorra') {
          var apoio = new T.Mesh(new T.ConeGeometry(0.85, 1.6, 4), matCor(0x8a5a2b));
          apoio.position.set(0, -1.55, 0); apoio.rotation.y = Math.PI / 4; mundo.add(apoio);
          apoio.position.x = p.x; apoio.position.z = p.z; p.apoio = apoio;
          var bola = new T.Mesh(new T.SphereGeometry(0.34, 12, 10), matCor(0xffd24d));
          bola.position.y = 0.2; grupo.add(bola);
        }
        if (p.tipo === 'checkpoint' || p.tipo === 'chegada') {
          var mastro = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, 3.4, 8), matCor(0xe5e7eb));
          mastro.position.set(-p.w / 2 + 0.7, 1.7, -p.d / 2 + 0.7); mastro.castShadow = Q.sombras; grupo.add(mastro);
          var bandeira = new T.Mesh(caixaGeo, matCor(p.tipo === 'chegada' ? 0xffd24d : 0x94a3b8));
          bandeira.scale.set(1.5, 0.85, 0.07); bandeira.position.set(-p.w / 2 + 1.5, 2.95, -p.d / 2 + 0.7);
          grupo.add(bandeira); p.bandeira = bandeira;
          if (p.tipo === 'chegada') {
            var trofeu = spriteTexto('🏆 CHEGADA', 'rgba(90,60,0,.94)');
            trofeu.position.set(0, 3.6, 0); grupo.add(trofeu);
            for (var ti = 0; ti < 2; ti++) {
              var pilar = new T.Mesh(new T.CylinderGeometry(0.34, 0.42, 3.6, 10), matCor(ARCO[ti * 3]));
              pilar.position.set(ti ? 3.4 : -3.4, 1.8, -2.6); pilar.castShadow = Q.sombras; grupo.add(pilar);
              var esfera = new T.Mesh(new T.SphereGeometry(0.55, 14, 10), matCor(0xffd24d, 0x6a4a00));
              esfera.position.set(ti ? 3.4 : -3.4, 3.95, -2.6); grupo.add(esfera);
            }
          }
        }
        if (p.tipo === 'resposta') {
          var rotulo = spriteTexto('?', 'rgba(48,20,80,.94)');
          rotulo.position.set(0, 2.5, 0); grupo.add(rotulo); p.rotulo = rotulo;
        }
        if (p.tipo === 'esteira') p.topoMat.map = texturaTopo(tema, 'esteira', 0).clone(), p.topoMat.map.needsUpdate = true,
          p.topoMat.map.wrapS = p.topoMat.map.wrapT = T.RepeatWrapping;
      });

      /* moedas e corações */
      dados.moedas.forEach(function (m) {
        var obj;
        if (m.coracao) {
          obj = spriteTexto('❤️', 'rgba(120,10,30,.85)');
          obj.scale.set(1.5, 0.5, 1);
        } else {
          obj = new T.Mesh(moedaGeo, moedaMat);
          obj.rotation.x = Math.PI / 2; obj.castShadow = Q.sombras;
          var miolo = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 0.17, 14), matCor(0xffe27a, 0x6a4a00));
          obj.add(miolo);
        }
        obj.position.set(m.x, m.y, m.z); mundo.add(obj);
        m.obj = obj; m.pego = false; m.y0 = m.y;
      });

      /* decoração: nuvens desenhadas, ilhas distantes, estrelas/arco-íris conforme o tema */
      var R = rng(4242 + n * 97), texNuvem = texturaNuvem();
      for (var ni = 0; ni < Q.nuvens; ni++) {
        var nuvem = new T.Sprite(new T.SpriteMaterial({ map: texNuvem, transparent: true, depthWrite: false,
          opacity: tema.id === 'espaco' ? 0.25 : 0.92, color: corSRGB(tema.id === 'cristal' ? 0xb8e8ff : 0xffffff) }));
        var lado = R() < 0.5 ? -1 : 1;
        nuvem.position.set(lado * (16 + R() * 55), -12 + R() * 42, 14 - R() * Math.abs(dados.fimZ + 60));
        var esc = 9 + R() * 17; nuvem.scale.set(esc * 1.9, esc, 1);
        mundo.add(nuvem);
      }
      for (var ii = 0; ii < Q.ilhas; ii++) {
        var ilha = new T.Group();
        var topoIlha = new T.Mesh(caixaGeo, new T.MeshLambertMaterial({ color: corSRGB(tema.cor) }));
        var larg = 3 + R() * 6; topoIlha.scale.set(larg, 0.8, larg); ilha.add(topoIlha);
        var pontaIlha = new T.Mesh(new T.ConeGeometry(larg * 0.42, larg * 0.75, 6), new T.MeshLambertMaterial({ color: corSRGB(tema.lado) }));
        pontaIlha.rotation.x = Math.PI; pontaIlha.position.y = -0.4 - larg * 0.37; ilha.add(pontaIlha);
        if (tema.id === 'cristal' || tema.id === 'espaco') {
          var cristal = new T.Mesh(new T.ConeGeometry(0.7, 2.6, 6),
            new T.MeshLambertMaterial({ color: corSRGB(tema.destaque), emissive: corSRGB(0x333333) }));
          cristal.position.y = 1.6; ilha.add(cristal);
        } else if (tema.id !== 'arcoiris') {
          var tronco = new T.Mesh(new T.CylinderGeometry(0.22, 0.3, 1.4, 7), matCor(0x7a4e22));
          tronco.position.y = 1.1; ilha.add(tronco);
          var copa = new T.Mesh(new T.ConeGeometry(1.35, 2.7, 8), matCor(tema.id === 'nuvem' ? 0x4dd86e : 0x2f9e57));
          copa.position.y = 3.1; ilha.add(copa);
        }
        var ladoI = R() < 0.5 ? -1 : 1;
        ilha.position.set(ladoI * (19 + R() * 42), -8 + R() * 26, 10 - R() * Math.abs(dados.fimZ + 40));
        mundo.add(ilha);
      }
      if (tema.id === 'espaco' || tema.id === 'cristal') {
        var nEst = Q.nivel === 'leve' ? 140 : 380, posE = new Float32Array(nEst * 3);
        for (var ei = 0; ei < nEst; ei++) {
          posE[ei * 3] = (R() - 0.5) * 320; posE[ei * 3 + 1] = R() * 130 - 18; posE[ei * 3 + 2] = 30 - R() * Math.abs(dados.fimZ + 160);
        }
        var geoE = new T.BufferGeometry(); geoE.setAttribute('position', new T.BufferAttribute(posE, 3));
        mundo.add(new T.Points(geoE, new T.PointsMaterial({ color: 0xffffff, size: 1.5, sizeAttenuation: false, fog: false })));
        var planeta = new T.Mesh(new T.SphereGeometry(15, 22, 16), new T.MeshLambertMaterial({ color: corSRGB(0x8a6ee8), emissive: corSRGB(0x1a1040) }));
        planeta.position.set(-58, 34, dados.fimZ - 70); mundo.add(planeta);
        var anelP = new T.Mesh(new T.TorusGeometry(23, 2.4, 8, 40), new T.MeshBasicMaterial({ color: corSRGB(0xffd9a0), transparent: true, opacity: 0.75, fog: false }));
        anelP.position.copy(planeta.position); anelP.rotation.x = Math.PI / 2.5; mundo.add(anelP);
      }
      if (tema.id === 'arcoiris') {
        ARCO.forEach(function (cc, ix) {
          var arco = new T.Mesh(new T.TorusGeometry(52 - ix * 3.4, 1.7, 8, 42, Math.PI),
            new T.MeshBasicMaterial({ color: corSRGB(cc), transparent: true, opacity: 0.85, fog: false }));
          arco.position.set(0, -6, dados.fimZ - 46); mundo.add(arco);
        });
      }
      var solSprite = new T.Sprite(new T.SpriteMaterial({ map: textura('sol', function (g, s) {
        var gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
        gr.addColorStop(0, 'rgba(255,246,200,1)'); gr.addColorStop(0.32, 'rgba(255,220,110,.95)'); gr.addColorStop(1, 'rgba(255,200,60,0)');
        g.fillStyle = gr; g.fillRect(0, 0, s, s);
      }), transparent: true, depthWrite: false, fog: false }));
      solSprite.scale.set(66, 66, 1); solSprite.position.set(52, 44, dados.fimZ - 90); mundo.add(solSprite);

      /* estado da partida */
      var ckInicial = dados.plats[0];
      if (retomarCheckpoint) {
        var cks = dados.plats.filter(function (p) { return p.tipo === 'checkpoint'; });
        ckInicial = cks[clamp(retomarCheckpoint, 0, cks.length - 1)] || ckInicial;
      }
      G = {
        dados: dados, n: n, tema: tema, t: 0, pausado: true, fim: false,
        coracoes: 3, moedas: 0, acertos: 0, erros: 0,
        ck: ckInicial, ckIndice: dados.plats.filter(function (p) { return p.tipo === 'checkpoint'; }).indexOf(ckInicial),
        pergunta: null, portaoAtual: -1, perguntaDesde: 0, quedaSemPerda: false, invencivelAte: 0, molaAte: 0, tiposVistos: {}
      };
      dados.plats.forEach(function (p) {
        if (p.tipo === 'checkpoint' && dados.plats.indexOf(p) <= dados.plats.indexOf(ckInicial)) ativarBandeira(p, true);
      });
      renascer(true);
      atualizarHud();
      return G;
    }
    function ativarBandeira(p, silencioso) {
      if (p.bandeira) p.bandeira.material = matCor(0x22c55e, 0x0a3d1a);
      if (!silencioso) { som(784, 0.14, 'triangle', 0.06); setTimeout(function () { som(1047, 0.2, 'triangle', 0.06); }, 110); }
    }

    /* ---------- jogador e física ---------- */
    var P = { x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0, chao: null, yaw: Math.PI, coyote: 0, puloBuffer: 0, anim: 0, esq: 1 };
    function renascer(inicio) {
      var ck = G.ck;
      P.x = ck.x; P.y = ck.y + 0.05; P.z = ck.z + 1.2; P.vx = P.vy = P.vz = 0; P.chao = null; P.yaw = Math.PI;
      camYaw = 0; camPos.set(P.x, P.y + 6.4, P.z + 10.5);
      if (!inicio) som(330, 0.16, 'triangle', 0.05, 520);
    }
    function perderCoracao(motivo) {
      if (G.fim || G.t < G.invencivelAte) return;
      G.coracoes--; G.invencivelAte = G.t + 1.4;
      som(170, 0.3, 'sawtooth', 0.06, 90);
      if (G.coracoes <= 0) {
        toast('💔 Sem corações!\nRecomeçando a fase — você consegue!', 2400);
        G.coracoes = 3;
        var cks = G.dados.plats.filter(function (p) { return p.tipo === 'checkpoint'; });
        G.ck = cks[0]; G.ckIndice = 0;
        G.dados.portoes.forEach(function (pt) { pt.feito = false; });
        resetarPortoes();
      } else toast(motivo + '\n❤️ '.repeat(Math.max(0, G.coracoes)) + '· volta ao checkpoint 🚩', 1900);
      esconderPergunta();
      renascer();
      atualizarHud(); guardarProgresso();
    }
    function guardarProgresso() {
      save.fase = G.n; save.checkpoint = G.ckIndice;
      save.desbloqueada = Math.max(save.desbloqueada || 1, G.n);
      salvar();
    }
    function atualizarHud() {
      if (!G) return;
      hudEl.innerHTML =
        '<span>' + G.tema.icone + ' Fase ' + G.n + '/' + TEMAS.length + ' · ' + G.tema.nome + '</span>' +
        '<span>' + '❤️'.repeat(Math.max(0, G.coracoes)) + '🖤'.repeat(Math.max(0, 3 - G.coracoes)) + '</span>' +
        '<span>🪙 ' + G.moedas + '</span>' +
        '<span>🚩 ' + (G.ckIndice + 1) + '</span>';
      var total = Math.max(1, -G.dados.fimZ);
      progEl.firstChild.style.width = clamp(-P.z / total * 100, 0, 100).toFixed(1) + '%';
    }

    /* ---------- pergunta / plataforma de resposta ---------- */
    var CORES_ALT = ['#e11d48', '#2563eb', '#16a34a'];
    function novaPergunta() {
      var ano = clamp((api.ANO >= 6 && api.ANO <= 15) ? api.ANO : 7, 6, 15);
      var nivel = clamp(1 + Math.floor((G.n - 1) / 2) + ((api.tier && api.tier()) - 1 || 0), 1, 5);
      var q = null;
      try {
        if (QZ && QZ.porMateria) q = QZ.porMateria(ano, nivel);
        else if (QZ && QZ.pergunta) q = QZ.pergunta('mix', nivel, null, clamp(ano, 6, 9));
      } catch (e) { q = null; }
      if (!q || !q.q || !q.a || !q.d || q.d.length < 2) {
        var a = 3 + Math.floor(Math.random() * 20), b = 2 + Math.floor(Math.random() * 15);
        q = { q: 'Quanto é ' + a + ' + ' + b + '?', a: String(a + b), d: [String(a + b + 2), String(a + b - 1)],
          e: a + ' + ' + b + ' = ' + (a + b) + '.', topic: 'Contas', tier: 1 };
      }
      var alts = [String(q.a)].concat(q.d.map(String).filter(function (d) { return d !== String(q.a); })).slice(0, 3);
      for (var i = alts.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), tmp = alts[i]; alts[i] = alts[j]; alts[j] = tmp; }
      return { q: q, alts: alts, certa: alts.indexOf(String(q.a)) };
    }
    function mostrarPergunta(portaoIdx) {
      G.portaoAtual = portaoIdx; G.perguntaDesde = G.t;
      G.pergunta = novaPergunta();
      var q = G.pergunta.q;
      perguntaEl.innerHTML = '<div class="tit">❓ Pergunta · pule na plataforma da resposta certa</div>' +
        '<div class="q"></div><div class="alts"></div>' +
        '<div class="dica">As respostas estão nas 3 plataformas roxas à frente (ou toque numa alternativa).</div>';
      perguntaEl.querySelector('.q').textContent = q.q;
      var caixa = perguntaEl.querySelector('.alts');
      G.pergunta.alts.forEach(function (alt, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.style.background = CORES_ALT[i]; b.textContent = ['◀ ', '▲ ', '▶ '][i] + alt;
        b.addEventListener('pointerdown', function (e) { e.stopPropagation(); responder(i, null); });
        caixa.appendChild(b);
      });
      perguntaEl.classList.add('on');
      /* rótulos 3D sobre as plataformas de resposta deste portão */
      G.dados.plats.forEach(function (p) {
        if (p.tipo !== 'resposta' || p.portao !== portaoIdx) return;
        p.errada = false; p.vivo = true; p.caiu = 0; p.pisouEm = -1; p.y = p.y0;
        if (p.rotulo) p.grupo.remove(p.rotulo);
        p.rotulo = spriteTexto(G.pergunta.alts[p.alt], 'rgba(48,20,80,.94)');
        p.rotulo.position.set(0, 2.5, 0); p.grupo.add(p.rotulo);
        if (p.topoMat) p.topoMat.opacity = 1;
      });
      som(659, 0.12, 'triangle', 0.05);
    }
    function esconderPergunta() { perguntaEl.classList.remove('on'); G.pergunta = null; G.portaoAtual = -1; }
    function resetarPortoes() {
      G.dados.plats.forEach(function (p) {
        if (p.tipo === 'resposta') { p.errada = false; p.vivo = true; p.caiu = 0; p.pisouEm = -1; p.y = p.y0; if (p.topoMat) p.topoMat.opacity = 1; }
      });
    }
    function responder(i, plataforma) {
      if (!G.pergunta || G.fim) return;
      var q = G.pergunta.q, certa = i === G.pergunta.certa;
      try { if (api.log) api.log(q, certa, 1); } catch (e) {}
      if (certa) {
        G.acertos++; save.acertos = (save.acertos || 0) + 1;
        G.dados.portoes[G.portaoAtual].feito = true;
        toast('✅ Resposta certa!\n' + (q.e || ''), 2300);
        som(880, 0.16, 'triangle', 0.06); setTimeout(function () { som(1319, 0.24, 'triangle', 0.06); }, 120);
        try { if (api.gain) api.gain(10, 1); } catch (e) {}
        G.dados.plats.forEach(function (p) {
          if (p.tipo !== 'resposta' || p.portao !== G.portaoAtual) return;
          if (p.alt === i) { p.topoMat = p.topoMat.clone(); p.corpo.material[2] = p.topoMat; p.topoMat.emissive = corSRGB(0x1a8a2e); }
          else { p.errada = true; p.pisouEm = G.t - 0.7; } /* as erradas caem */
        });
        esconderPergunta(); salvar(); atualizarHud();
      } else {
        G.erros++;
        toast('❌ Não é essa!\nResposta certa: ' + q.a + (q.e ? '\n' + q.e : ''), 2800);
        som(180, 0.3, 'sawtooth', 0.055, 110);
        if (plataforma) { plataforma.errada = true; plataforma.pisouEm = G.t; G.quedaSemPerda = true; }
        esconderPergunta();
        if (!plataforma) renascer(); /* respondeu pelo botão: volta ao checkpoint do portão */
        atualizarHud();
      }
    }

    /* ---------- controles: teclado, joystick, botão PULAR, câmera ---------- */
    var teclas = {}, joy = { x: 0, y: 0 }, pularApertado = false;
    function kd(e) {
      var k = e.key;
      if (k === 'Escape') { fechar(); return; }
      if (/^(Arrow|w|a|s|d|W|A|S|D|q|e|Q|E| )$/.test(k) || /^Arrow/.test(k)) {
        teclas[k.toLowerCase()] = true;
        if (k === ' ' || /^Arrow/.test(k)) e.preventDefault();
        if (k === ' ' && !e.repeat) P.puloBuffer = 0.13;
        if (k === ' ') pularApertado = true;
      }
    }
    function ku(e) { teclas[e.key.toLowerCase()] = false; if (e.key === ' ') pularApertado = false; }
    ROOT.addEventListener('keydown', kd); ROOT.addEventListener('keyup', ku);

    var joyEl = document.createElement('div'); joyEl.className = 'obp-joy'; joyEl.innerHTML = '<i></i>'; wrap.appendChild(joyEl);
    var joyKnob = joyEl.firstChild, joyId = null;
    function joyMove(e) {
      if (e.pointerId !== joyId) return;
      var r = joyEl.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      var m = Math.hypot(dx, dy), R = r.width / 2;
      if (m > R) { dx *= R / m; dy *= R / m; }
      joy.x = dx / R; joy.y = dy / R;
      joyKnob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    }
    joyEl.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); joyId = e.pointerId; try { joyEl.setPointerCapture(joyId); } catch (x) {} joyMove(e); });
    joyEl.addEventListener('pointermove', joyMove);
    function joyEnd(e) { if (e.pointerId !== joyId) return; joyId = null; joy.x = joy.y = 0; joyKnob.style.transform = ''; }
    joyEl.addEventListener('pointerup', joyEnd); joyEl.addEventListener('pointercancel', joyEnd);

    var pularEl = document.createElement('button'); pularEl.type = 'button'; pularEl.className = 'obp-pular'; pularEl.textContent = 'PULAR';
    wrap.appendChild(pularEl);
    pularEl.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); P.puloBuffer = 0.13; pularApertado = true; });
    pularEl.addEventListener('pointerup', function () { pularApertado = false; });
    pularEl.addEventListener('pointercancel', function () { pularApertado = false; });

    var camYaw = 0, camDist = 10.5, camAlt = 6.4, camPos = new T.Vector3(0, 7, 11), arrasto = null, ultimoArrasto = 0;
    wrap.addEventListener('pointerdown', function (e) {
      if (e.target !== ren.domElement) return;
      arrasto = { id: e.pointerId, x: e.clientX, y: e.clientY };
    });
    ROOT.addEventListener('pointermove', function (e) {
      if (!arrasto || e.pointerId !== arrasto.id) return;
      camYaw = clamp(camYaw - (e.clientX - arrasto.x) * 0.008, -1.15, 1.15);
      camAlt = clamp(camAlt + (e.clientY - arrasto.y) * 0.03, 3.2, 11);
      arrasto.x = e.clientX; arrasto.y = e.clientY; ultimoArrasto = performance.now();
    });
    ROOT.addEventListener('pointerup', function (e) { if (arrasto && e.pointerId === arrasto.id) arrasto = null; });
    wrap.addEventListener('wheel', function (e) { camDist = clamp(camDist + (e.deltaY > 0 ? 0.9 : -0.9), 6.5, 16); }, { passive: true });
    wrap.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    /* fechar / pausa (padrão do kit quando existe) */
    if (K && K.btnFechar) K.btnFechar(wrap, fechar);
    else {
      var bx = document.createElement('button'); bx.type = 'button'; bx.textContent = '✕';
      bx.style.cssText = 'position:absolute;top:10px;right:10px;z-index:60;width:46px;height:46px;border-radius:50%;border:2px solid rgba(255,255,255,.4);background:rgba(0,0,0,.55);color:#fff;font-size:22px;font-weight:900;cursor:pointer';
      bx.addEventListener('click', fechar); wrap.appendChild(bx);
    }
    function fechar() {
      if (fechado) return; fechado = true;
      if (G && !G.fim) guardarProgresso();
      cancelAnimationFrame(raf);
      ROOT.removeEventListener('resize', resize);
      ROOT.removeEventListener('keydown', kd); ROOT.removeEventListener('keyup', ku);
      limparMundo();
      try { ren.dispose(); if (ren.forceContextLoss) ren.forceContextLoss(); } catch (e) {}
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      if (api.onClose) api.onClose();
    }

    /* partículas de comemoração (caixinhas coloridas) */
    var particulas = [];
    (function criarParticulas() {
      var geo = new T.BoxGeometry(0.22, 0.22, 0.22);
      for (var i = 0; i < Q.particulas; i++) {
        var m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: corSRGB(ARCO[i % ARCO.length]), transparent: true, opacity: 0 }));
        m.visible = false; sc.add(m);
        particulas.push({ m: m, vida: 0, vx: 0, vy: 0, vz: 0, vr: 0 });
      }
    })();
    var partIdx = 0;
    function explodir(x, y, z, n) {
      for (var i = 0; i < n; i++) {
        var p = particulas[partIdx++ % particulas.length], a = Math.random() * 6.28, v = 2 + Math.random() * 5;
        p.vida = 1; p.vx = Math.cos(a) * v; p.vz = Math.sin(a) * v; p.vy = 5 + Math.random() * 6; p.vr = (Math.random() - 0.5) * 12;
        p.m.position.set(x, y, z); p.m.visible = true; p.m.material.opacity = 1;
      }
    }

    function concluirFase() {
      if (G.fim) return; G.fim = true;
      save.concluidas[G.n] = true;
      save.desbloqueada = Math.max(save.desbloqueada || 1, Math.min(TEMAS.length, G.n + 1));
      save.fase = G.n; save.checkpoint = 0; salvar();
      explodir(P.x, P.y + 2.4, P.z, Q.particulas);
      som(659, 0.16, 'triangle', 0.06); setTimeout(function () { som(880, 0.16, 'triangle', 0.06); }, 130);
      setTimeout(function () { som(1319, 0.3, 'triangle', 0.06); }, 270);
      try { if (ROOT.EduFX && EduFX.celebrate) EduFX.celebrate(); } catch (e) {}
      try { if (api.gain) api.gain(30, 5); if (api.pay) api.pay(100); } catch (e) {}
      setTimeout(function () { if (!fechado) menu(true); }, 1500);
    }

    /* ---------- passo de física + animação ---------- */
    function passo(dt) {
      if (!G || G.pausado) return;
      G.t += dt;
      var plats = G.dados.plats;

      /* plataformas se movem; quem está em cima é carregado */
      var chaoAntes = P.chao;
      plats.forEach(function (p) {
        atualizarPlataforma(p, G.t, dt);
        if (p.tipo === 'gangorra') {
          var alvo = (chaoAntes === p) ? clamp((P.z - p.z) / (p.d / 2), -1, 1) * 0.34 : 0;
          p.inclinacao += (alvo - (p.inclinacao || 0)) * Math.min(1, dt * 5);
        }
        if (p.grupo) {
          p.grupo.position.set(p.x, p.y, p.z);
          p.grupo.visible = p.vivo || p.tipo === 'piscante';
          if (p.tipo === 'giratoria') p.grupo.rotation.y = p.angulo || 0;
          if (p.tipo === 'gangorra') p.grupo.rotation.x = p.inclinacao || 0;
          if (p.tipo === 'piscante' && p.topoMat) p.topoMat.opacity = p.opacidade;
          if (p.tipo === 'cai' && p.pisouEm >= 0 && !p.caiu) p.grupo.position.x = p.x + Math.sin(G.t * 55) * 0.05;
          if (p.bandeira) p.bandeira.rotation.y = Math.sin(G.t * 5 + p.id) * 0.35;
          if (p.bolhas) p.bolhas.forEach(function (b, bi) { b.position.y = 0.08 + Math.abs(Math.sin(G.t * 3 + bi * 1.7)) * 0.22; });
          if (p.tipo === 'esteira' && p.topoMat && p.topoMat.map) p.topoMat.map.offset.y = (G.t * 0.9) % 1;
          if (p.mola) { var esc = G.t < G.molaAte ? 0.55 : 1; p.mola.scale.y += (esc - p.mola.scale.y) * Math.min(1, dt * 18); }
        }
      });
      if (chaoAntes && chaoAntes.vivo) {
        if (chaoAntes.tipo === 'giratoria') {
          var dAng = dt * (0.55 + chaoAntes.vel * 0.35);
          var rx = P.x - chaoAntes.x, rz = P.z - chaoAntes.z;
          var cos = Math.cos(dAng), sin = Math.sin(dAng);
          P.x = chaoAntes.x + rx * cos - rz * sin;
          P.z = chaoAntes.z + rx * sin + rz * cos;
        } else { P.x += chaoAntes.dx || 0; P.y += chaoAntes.dy || 0; P.z += chaoAntes.dz || 0; }
      }

      /* entrada: WASD/setas + joystick (frente = -Z, câmera atrás) */
      var ix = joy.x, iz = joy.y;
      if (teclas.a || teclas.arrowleft) ix -= 1;
      if (teclas.d || teclas.arrowright) ix += 1;
      if (teclas.w || teclas.arrowup) iz -= 1;
      if (teclas.s || teclas.arrowdown) iz += 1;
      if (teclas.q) camYaw = clamp(camYaw + dt * 1.8, -1.15, 1.15);
      if (teclas.e) camYaw = clamp(camYaw - dt * 1.8, -1.15, 1.15);
      var mag = Math.hypot(ix, iz); if (mag > 1) { ix /= mag; iz /= mag; }
      if (camYaw) { var cyw = Math.cos(camYaw), syw = Math.sin(camYaw), rx2 = ix * cyw + iz * syw, rz2 = -ix * syw + iz * cyw; ix = rx2; iz = rz2; }

      var ef = efeito(P.chao);
      var velMax = P.chao && P.chao.tipo === 'gelo' ? 8.6 : 7.6;
      var acel = P.chao ? ef.acel : 9;
      P.vx += (ix * velMax - P.vx) * Math.min(1, acel * dt);
      P.vz += (iz * velMax - P.vz) * Math.min(1, acel * dt);
      if (P.chao && ef.empurraZ) P.z += ef.empurraZ * dt; /* esteira */

      if (P.chao) P.coyote = 0.13; else P.coyote -= dt;
      P.puloBuffer -= dt;
      if (P.puloBuffer > 0 && P.coyote > 0 && !G.fim) {
        P.vy = 10.6; P.coyote = 0; P.puloBuffer = 0; P.chao = null; P.esq = 1.22;
        som(520, 0.09, 'square', 0.03, 780);
      }
      var grav = 24 * (P.vy < 0 ? 1.18 : (!pularApertado ? 1.7 : 1));
      P.vy = Math.max(-34, P.vy - grav * dt);

      var pyAntes = P.y;
      P.x += P.vx * dt; P.z += P.vz * dt; P.y += P.vy * dt;
      P.x = clamp(P.x, -14, 14);

      /* colisão com o topo (a mais alta que o boneco atravessou caindo) */
      var novoChao = null, melhorTopo = -Infinity;
      for (var i = 0; i < plats.length; i++) {
        var p = plats[i], topo = topoEm(p, P.x, P.z);
        if (topo == null) continue;
        if (P.vy <= 0.5 && pyAntes >= topo - 0.45 && P.y <= topo + 0.02 && topo > melhorTopo) { novoChao = p; melhorTopo = topo; }
      }
      var pousou = novoChao && !P.chao;
      P.chao = novoChao;
      if (novoChao) {
        P.y = melhorTopo;
        if (P.vy < -7) P.esq = 0.72;
        P.vy = 0;
        if (pousou) aoPisar(novoChao);
        if (novoChao.tipo === 'cai' && novoChao.pisouEm < 0) novoChao.pisouEm = G.t;
        if (novoChao.tipo === 'mola') {
          P.vy = efeito(novoChao).pulo; P.chao = null; P.esq = 1.35; G.molaAte = G.t + 0.22;
          som(300, 0.24, 'sine', 0.07, 1150);
          toast('🌀 BOING!', 700);
        }
      }
      /* lateral das plataformas: empurra para fora (não atravessa parede) */
      if (!P.chao) {
        for (var j = 0; j < plats.length; j++) {
          var q2 = plats[j];
          if (!q2.vivo || q2.tipo === 'giratoria') continue;
          if (Math.abs(P.x - q2.x) < q2.w / 2 + 0.3 && Math.abs(P.z - q2.z) < q2.d / 2 + 0.3 &&
              P.y < q2.y - 0.25 && P.y > q2.y - q2.h - 1.9) {
            var ox = (q2.w / 2 + 0.31) - Math.abs(P.x - q2.x), oz = (q2.d / 2 + 0.31) - Math.abs(P.z - q2.z);
            if (ox < oz) P.x += (P.x > q2.x ? 1 : -1) * ox; else P.z += (P.z > q2.z ? 1 : -1) * oz;
          }
        }
      }

      /* moedas / corações */
      G.dados.moedas.forEach(function (m) {
        if (m.pego) return;
        m.obj.rotation.y += dt * 3.4;
        m.obj.position.y = m.y0 + Math.sin(G.t * 3 + m.x) * 0.14;
        if (Math.abs(P.x - m.x) < 1.05 && Math.abs(P.z - m.z) < 1.05 && Math.abs(P.y + 1 - m.y) < 1.7) {
          m.pego = true; m.obj.visible = false;
          if (m.coracao) {
            G.coracoes = Math.min(3, G.coracoes + 1);
            toast('❤️ +1 coração!', 1300); som(1047, 0.2, 'triangle', 0.06);
          } else {
            G.moedas++; save.moedas = (save.moedas || 0) + 1; salvar();
            som(1320, 0.09, 'triangle', 0.045); setTimeout(function () { som(1760, 0.14, 'triangle', 0.04); }, 70);
            explodir(m.x, m.y, m.z, Q.nivel === 'leve' ? 4 : 9);
          }
          atualizarHud();
        }
      });

      /* portão de pergunta: chegou no checkpoint do portão -> pergunta embaixo */
      G.dados.portoes.forEach(function (pt, idx) {
        if (!pt.feito && !G.pergunta && Math.abs(P.z - pt.padZ) < 3.4 && P.z < pt.padZ + 3.4 && P.z > pt.z + 1 && Math.abs(P.y - pt.y) < 3) {
          mostrarPergunta(idx);
        }
      });

      /* pisou na resposta antes do painel abrir (pulou direto): vale a resposta */
      if (P.chao && P.chao.tipo === 'resposta' && G.pergunta && P.chao.portao === G.portaoAtual && G.t - G.perguntaDesde > 0.45) {
        responder(P.chao.alt, P.chao);
      }
      /* caiu / lava (queda da plataforma de resposta errada não custa coração) */
      if (P.y < G.ck.y - 13 || P.y < -16) {
        if (G.quedaSemPerda) { G.quedaSemPerda = false; esconderPergunta(); renascer(); atualizarHud(); }
        else perderCoracao('💥 Caiu!');
      }

      /* avatar: posição, direção, corrida/pulo, squash */
      var velXZ = Math.hypot(P.vx, P.vz);
      if (velXZ > 0.6) {
        var alvoYaw = Math.atan2(-P.vx, -P.vz);
        var dYaw = alvoYaw - P.yaw;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        P.yaw += dYaw * Math.min(1, dt * 13);
      }
      P.anim += dt * velXZ * 1.55;
      P.esq += (1 - P.esq) * Math.min(1, dt * 9);
      boneco.position.set(P.x, P.y, P.z);
      boneco.rotation.y = P.yaw;
      boneco.scale.set(1 / Math.sqrt(P.esq), P.esq, 1 / Math.sqrt(P.esq));
      var balanco = Math.sin(P.anim) * clamp(velXZ / 6, 0, 1) * 0.95;
      if (P.chao) {
        membros.pernaL.rotation.x = balanco; membros.pernaR.rotation.x = -balanco;
        membros.bracoL.rotation.x = -balanco * 0.85; membros.bracoR.rotation.x = balanco * 0.85;
        boneco.position.y += Math.abs(Math.sin(P.anim)) * 0.07 * clamp(velXZ / 6, 0, 1);
      } else {
        membros.pernaL.rotation.x = 0.55; membros.pernaR.rotation.x = -0.35;
        membros.bracoL.rotation.x = -2.7; membros.bracoR.rotation.x = -2.7;
      }
      membros.bracoL.rotation.z = 0.12; membros.bracoR.rotation.z = -0.12;
      boneco.visible = !(G.t < G.invencivelAte && Math.floor(G.t * 10) % 2 === 0);

      /* sombra/blob embaixo do boneco */
      var topoSombra = null;
      plats.forEach(function (p) { var tp = topoEm(p, P.x, P.z); if (tp != null && tp <= P.y + 0.05 && (topoSombra == null || tp > topoSombra)) topoSombra = tp; });
      sombraBlob.visible = topoSombra != null;
      if (topoSombra != null) {
        sombraBlob.position.set(P.x, topoSombra + 0.03, P.z);
        var alt = clamp(P.y - topoSombra, 0, 9);
        sombraBlob.scale.setScalar(clamp(1.25 - alt * 0.09, 0.35, 1.25));
        sombraBlob.material.opacity = (Q.sombras ? 0.14 : 0.3) * clamp(1 - alt * 0.09, 0.25, 1);
      }

      /* partículas */
      particulas.forEach(function (pt2) {
        if (pt2.vida <= 0) return;
        pt2.vida -= dt * 0.85; pt2.vy -= 13 * dt;
        pt2.m.position.x += pt2.vx * dt; pt2.m.position.y += pt2.vy * dt; pt2.m.position.z += pt2.vz * dt;
        pt2.m.rotation.x += pt2.vr * dt; pt2.m.rotation.y += pt2.vr * dt;
        pt2.m.material.opacity = Math.max(0, pt2.vida);
        if (pt2.vida <= 0) pt2.m.visible = false;
      });

      /* câmera atrás do boneco (volta devagar para trás depois de arrastar) */
      if (!arrasto && performance.now() - ultimoArrasto > 2600) camYaw += (0 - camYaw) * Math.min(1, dt * 1.4);
      var cx = P.x + Math.sin(camYaw) * camDist, cz = P.z + Math.cos(camYaw) * camDist;
      camPos.x += (cx - camPos.x) * Math.min(1, dt * 5);
      camPos.y += ((P.y + camAlt) - camPos.y) * Math.min(1, dt * 4);
      camPos.z += (cz - camPos.z) * Math.min(1, dt * 5);
      cam.position.copy(camPos);
      cam.lookAt(P.x - Math.sin(camYaw) * 5, P.y + 1.15, P.z - Math.cos(camYaw) * 5);
      sol.position.set(P.x + 16, P.y + 30, P.z + 12);
      sol.target.position.set(P.x, P.y, P.z);
      if (Math.floor(G.t * 4) !== Math.floor((G.t - dt) * 4)) atualizarHud();
    }

    function aoPisar(p) {
      if (!G.tiposVistos[p.tipo] && TIPOS[p.tipo] && p.tipo !== 'fixa') {
        G.tiposVistos[p.tipo] = true;
        toast(TIPOS[p.tipo].icone + ' ' + TIPOS[p.tipo].nome + '\n' + TIPOS[p.tipo].dica, 2100);
      }
      if (p.tipo === 'lava') { perderCoracao('🌋 Ai! Lava!'); return; }
      if (p.tipo === 'checkpoint') {
        var cks = G.dados.plats.filter(function (x) { return x.tipo === 'checkpoint'; });
        var idx = cks.indexOf(p);
        if (idx > G.ckIndice || G.ck !== p) {
          var novo = idx > G.ckIndice;
          G.ck = p; G.ckIndice = Math.max(G.ckIndice, idx);
          ativarBandeira(p, !novo);
          if (novo) { toast('🚩 Checkpoint salvo!', 1500); explodir(p.x, p.y + 2.2, p.z, Q.nivel === 'leve' ? 5 : 14); }
          guardarProgresso(); atualizarHud();
        }
      }
      if (p.tipo === 'resposta' && G.pergunta && p.portao === G.portaoAtual) responder(p.alt, p);
      if (p.tipo === 'chegada') {
        if (G.dados.portoes.some(function (pt) { return !pt.feito; })) { toast('❓ Responda a pergunta antes de chegar!', 2000); renascer(); }
        else concluirFase();
      }
    }

    /* pausa do kit (botão ⏸ / Menu do controle) */
    wrap.__O = {
      pausar: function (b) { if (G) G.pausado = !!b || !!menuEl; },
      estaPausado: function () { return !!(G && G.pausado); }
    };

    /* ---------- menu de fases ---------- */
    var menuEl = null;
    function menu(depoisDeConcluir) {
      if (menuEl) return;
      if (G) G.pausado = true;
      esconderPerguntaSeguro();
      menuEl = document.createElement('div'); menuEl.className = 'obp-menu';
      var desbloqueada = clamp(save.desbloqueada || 1, 1, TEMAS.length);
      var avatarHtml = '';
      try { if (ROOT.EduFX && EduFX.avatarSVG) avatarHtml = EduFX.avatarSVG(74); } catch (e) {}
      var h = '<div class="box">' + avatarHtml +
        '<h2>🎡 Obby das Plataformas Malucas</h2>' +
        '<p>' + (depoisDeConcluir ? '🏆 Fase concluída! Escolha a próxima:' :
          'Um obby novo, cheio de plataformas malucas: que gira, some, escorrega, empurra e cai!<br>No fim de cada fase, pule na plataforma com a <b>resposta certa</b>.') + '</p>' +
        '<p>🪙 Moedas guardadas: <b>' + (save.moedas || 0) + '</b> · ✅ Acertos: <b>' + (save.acertos || 0) + '</b></p>' +
        '<div class="obp-fases">';
      TEMAS.forEach(function (tema, i) {
        var n = i + 1, travada = n > desbloqueada, feita = save.concluidas && save.concluidas[n];
        var cor = '#' + ('000000' + (tema.id === 'arcoiris' ? 0xff5a7a : tema.lado).toString(16)).slice(-6);
        h += '<button type="button" data-fase="' + n + '"' + (travada ? ' disabled' : '') + ' style="background:' + cor + '">' +
          tema.icone + ' Fase ' + n + (feita ? ' ✅' : travada ? ' 🔒' : '') +
          '<small>' + tema.nome + (travada ? ' · termine a anterior' : '') + '</small></button>';
      });
      h += '</div><div class="obp-legenda">';
      Object.keys(TIPOS).forEach(function (k) { if (k !== 'fixa') h += '<span>' + TIPOS[k].icone + ' ' + TIPOS[k].nome + '</span>'; });
      h += '</div><p style="font-size:13px;opacity:.85">' +
        (isTouch ? 'Joystick para andar · botão PULAR · arraste para girar a câmera' :
          'WASD ou setas para andar · Espaço para pular · arraste o mouse ou Q/E para a câmera · Esc para sair') +
        '<br>❤️ 3 corações por fase · 🚩 a bandeira salva seu lugar</p></div>';
      menuEl.innerHTML = h;
      menuEl.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
      menuEl.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('button[data-fase]');
        if (!b || b.disabled) return;
        var n = +b.dataset.fase;
        var retomar = (save.fase === n && save.checkpoint > 0 && !depoisDeConcluir) ? save.checkpoint : 0;
        fecharMenu();
        construirFase(n, retomar);
        G.pausado = false;
        toast(G.tema.icone + ' Fase ' + n + ': ' + G.tema.nome + (retomar ? '\n🚩 Continuando do checkpoint!' : ''), 2200);
        som(587, 0.14, 'triangle', 0.05);
      });
      wrap.appendChild(menuEl);
    }
    function esconderPerguntaSeguro() { perguntaEl.classList.remove('on'); if (G) { G.pergunta = null; G.portaoAtual = -1; } }
    function fecharMenu() { if (menuEl && menuEl.parentNode) menuEl.parentNode.removeChild(menuEl); menuEl = null; }

    /* ---------- loop ---------- */
    var raf = 0, ultimo = 0;
    function frame(ts) {
      if (fechado) return;
      raf = requestAnimationFrame(frame);
      var dt = ultimo ? Math.min(0.05, (ts - ultimo) / 1000) : 0.016;
      ultimo = ts;
      if (!document.hidden) { passo(dt); ren.render(sc, cam); }
    }
    construirFase(clamp(save.fase || 1, 1, TEMAS.length), 0);
    G.pausado = true;
    menu(false);
    raf = requestAnimationFrame(frame);
  }
})();
