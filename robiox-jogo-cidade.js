/* RobIox — Cidade das Missões 🏙️
   Cidade aberta 3D estilo blocos, 100% pacífica e educativa: explorar ruas e praça,
   dirigir um carrinho devagar e com segurança, entregar encomendas, regar plantas,
   reciclar e ajudar moradores. Nada de violência: sem armas, crime ou atropelamento
   (moradores desviam e o carro para com carinho se alguém estiver na frente).
   Antes de jogar, o aluno escolhe a disciplina e a série; para fazer ações
   (pegar entrega, abrir portão, entrar no carro, completar missão, pegar moeda)
   responde uma pergunta do banco existente (RBX_QZ.pergunta), embaixo na tela,
   perto do personagem. Errar mostra dica e deixa tentar de novo, sem punição.
   Tudo desenhado em código (THREE r128 global, texturas procedurais em canvas),
   sem nome/marca/personagens/músicas de terceiros.
   Progresso: localStorage edu_cidademissoes_<login|geral> + api.prog('cidademissoes'),
   mesclado pelo maior progresso. Qualidade adaptativa (leve no Galaxy A03). */
(function () {
  'use strict';
  var ROOT = (typeof window !== 'undefined') ? window : globalThis;

  /* ================= lógica pura (testável em Node) ================= */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* Disciplinas reais do banco existente (robiox-quiz-banco.js: RBX_QZ.DISC). */
  var DISCIPLINAS = [
    { id: 'mat', nome: 'Matemática', icone: '🧮', cor: '#2563eb' },
    { id: 'por', nome: 'Português', icone: '📖', cor: '#db2777' },
    { id: 'ing', nome: 'Inglês', icone: '🇬🇧', cor: '#7c3aed' },
    { id: 'cie', nome: 'Ciências', icone: '🔬', cor: '#16a34a' },
    { id: 'his', nome: 'História', icone: '📜', cor: '#b45309' },
    { id: 'geo', nome: 'Geografia', icone: '🌍', cor: '#0891b2' },
    { id: 'ban', nome: 'Bandeiras', icone: '🚩', cor: '#dc2626' },
    { id: 'mix', nome: 'Misturado', icone: '🎲', cor: '#475569' }
  ];
  /* Séries reais do banco: contas por ano 6º–9º; nas outras disciplinas o ano vira nível. */
  var SERIES = [6, 7, 8, 9, 10, 11, 12]; /* 10-12 = 1ª-3ª série do Ensino Médio */
  function nomeSerie(s) { return s >= 10 ? (s - 9) + 'ª série EM' : s + 'º ano'; }
  function nivelDaSerie(serie) { return clamp((Math.round(serie) || 7) - 4, 1, 5); } /* 6º→2 … 9º/EM→5 */
  function disciplinaValida(id) { return DISCIPLINAS.some(function (d) { return d.id === id; }); }
  function serieValida(s) { return SERIES.indexOf(Math.round(s)) >= 0; }

  /* Pontos da cidade (x,z). Ruas em x/z = -28, 0, 28; limite do mundo ±46. */
  var LIMITE = 45.2;
  var LOCAIS = {
    padaria:       { x: -14,   z: -5.6,  nome: 'Padaria Pão Dourado' },
    escola:        { x: 14,    z: -5.6,  nome: 'Escola Sol Nascente' },
    biblioteca:    { x: -14,   z: 5.6,   nome: 'Biblioteca da Cidade' },
    mercado:       { x: 14,    z: -33.6, nome: 'Mercado Bom Preço' },
    praca:         { x: 14,    z: 17.5,  nome: 'Praça Central' },
    canteiro1:     { x: 8.2,   z: 9.2,   nome: 'Canteiro de flores' },
    canteiro2:     { x: 20,    z: 9.2,   nome: 'Canteiro de flores' },
    canteiro3:     { x: 20,    z: 20.5,  nome: 'Canteiro de flores' },
    papel:         { x: 9.5,   z: 21,    nome: 'Papel no chão' },
    garrafa:       { x: -6.2,  z: 10.5,  nome: 'Garrafa plástica' },
    lixeiraAzul:   { x: 6.2,   z: 6.2,   nome: 'Lixeira azul (papel)' },
    lixeiraVermelha:{ x: 6.2,  z: -6.2,  nome: 'Lixeira vermelha (plástico)' },
    placaEscola:   { x: 19.4,  z: -5.4,  nome: 'Placa da escola' },
    donaRosa:      { x: -8.2,  z: 6.4,   nome: 'Dona Rosa' },
    portaoParque:  { x: -32.4, z: 14,    nome: 'Portão do Jardim' },
    arvoreGrande:  { x: -39,   z: 14,    nome: 'Árvore grande do jardim' },
    canteiroJardim:{ x: -42.5, z: 8.5,   nome: 'Canteiro do jardim' },
    carro:         { x: 2.8,   z: 19,    nome: 'Carrinho da cidade' },
    inicio:        { x: 0,     z: 25,    nome: 'Começo' }
  };

  /* Missões em sequência. Cada etapa é uma ação que pede uma pergunta.
     local 'lia'/'theo' = morador andando (o marcador acompanha a pessoa). */
  var MISSOES = [
    { id: 'paes', titulo: 'Entrega da padaria', icone: '🥖', etapas: [
      { tipo: 'pegar', local: 'padaria', texto: 'Pegue a encomenda de pães na padaria', acao: 'Pegar encomenda', moedas: 10 },
      { tipo: 'entregar', local: 'lia', texto: 'Leve os pães para a Lia, na praça', acao: 'Entregar pães', moedas: 14 } ] },
    { id: 'livros', titulo: 'Livros para a escola', icone: '📚', etapas: [
      { tipo: 'pegar', local: 'biblioteca', texto: 'Pegue a caixa de livros na biblioteca', acao: 'Pegar livros', moedas: 10 },
      { tipo: 'entregar', local: 'escola', texto: 'Entregue os livros na escola', acao: 'Entregar livros', moedas: 14 } ] },
    { id: 'regar', titulo: 'Regar a praça', icone: '💧', etapas: [
      { tipo: 'regar', local: 'canteiro1', texto: 'Regue o canteiro de flores', acao: 'Regar flores', moedas: 8 },
      { tipo: 'regar', local: 'canteiro2', texto: 'Regue o outro canteiro', acao: 'Regar flores', moedas: 8 },
      { tipo: 'regar', local: 'canteiro3', texto: 'Regue o último canteiro da praça', acao: 'Regar flores', moedas: 10 } ] },
    { id: 'reciclar', titulo: 'Cidade limpa', icone: '♻️', etapas: [
      { tipo: 'pegar', local: 'papel', texto: 'Recolha o papel jogado no chão', acao: 'Recolher papel', moedas: 8 },
      { tipo: 'reciclar', local: 'lixeiraAzul', texto: 'Jogue o papel na lixeira azul', acao: 'Reciclar papel', moedas: 10 },
      { tipo: 'pegar', local: 'garrafa', texto: 'Recolha a garrafa plástica', acao: 'Recolher garrafa', moedas: 8 },
      { tipo: 'reciclar', local: 'lixeiraVermelha', texto: 'Jogue a garrafa na lixeira vermelha', acao: 'Reciclar plástico', moedas: 10 } ] },
    { id: 'ajudar', titulo: 'Ajudar a vizinhança', icone: '💛', etapas: [
      { tipo: 'ajudar', local: 'donaRosa', texto: 'Ajude a Dona Rosa com as sacolas', acao: 'Ajudar Dona Rosa', moedas: 12 },
      { tipo: 'consertar', local: 'placaEscola', texto: 'Conserte a placa torta da escola', acao: 'Consertar placa', moedas: 12 } ] },
    { id: 'mercado', titulo: 'Encomenda do mercado', icone: '🛒', etapas: [
      { tipo: 'pegar', local: 'mercado', texto: 'Pegue a encomenda no mercado (dá para ir de carrinho!)', acao: 'Pegar encomenda', moedas: 12 },
      { tipo: 'entregar', local: 'theo', texto: 'Entregue a encomenda para o Theo', acao: 'Entregar encomenda', moedas: 16 } ] },
    { id: 'jardim', titulo: 'Jardim da cidade', icone: '🌳', etapas: [
      { tipo: 'portao', local: 'portaoParque', texto: 'Abra o portão do jardim', acao: 'Abrir portão', moedas: 12 },
      { tipo: 'regar', local: 'arvoreGrande', texto: 'Regue a árvore grande do jardim', acao: 'Regar árvore', moedas: 12 },
      { tipo: 'regar', local: 'canteiroJardim', texto: 'Regue o canteiro do jardim', acao: 'Regar canteiro', moedas: 10 } ] },
    { id: 'festa', titulo: 'Festa na praça', icone: '🎉', etapas: [
      { tipo: 'pegar', local: 'mercado', texto: 'Pegue as frutas da festa no mercado', acao: 'Pegar frutas', moedas: 12 },
      { tipo: 'entregar', local: 'praca', texto: 'Leve as frutas para a Praça Central', acao: 'Entregar frutas', moedas: 14 },
      { tipo: 'ajudar', local: 'lia', texto: 'Converse com a Lia e comece a festa', acao: 'Começar a festa', moedas: 16 } ] }
  ];
  var BONUS_MISSAO = 20, BONUS_CICLO = 60, MOEDA_RUA = 6;
  function recompensaEtapa(missaoIdx, etapaIdx) {
    var m = MISSOES[((missaoIdx % MISSOES.length) + MISSOES.length) % MISSOES.length];
    var e = m && m.etapas[etapaIdx];
    return e ? e.moedas : 10;
  }
  function totalEtapas() { return MISSOES.reduce(function (s, m) { return s + m.etapas.length; }, 0); }

  /* Avança (missao, etapa) uma casa; ao terminar a última missão, recomeça com ciclo+1. */
  function avancarProgresso(p) {
    var missao = clamp(Math.round(p.missao) || 0, 0, MISSOES.length - 1);
    var etapa = Math.max(0, Math.round(p.etapa) || 0) + 1;
    var ciclo = Math.max(0, Math.round(p.ciclo) || 0), completouMissao = false, completouCiclo = false;
    if (etapa >= MISSOES[missao].etapas.length) {
      completouMissao = true; etapa = 0; missao++;
      if (missao >= MISSOES.length) { missao = 0; ciclo++; completouCiclo = true; }
    }
    return { missao: missao, etapa: etapa, ciclo: ciclo,
             completouMissao: completouMissao, completouCiclo: completouCiclo };
  }

  function loginAtual() {
    try {
      var l = (ROOT.EDU_LOGIN && ROOT.EDU_LOGIN()) || ROOT.RBX_LOGIN ||
        (typeof localStorage !== 'undefined' && localStorage.getItem('edu_login')) || '';
      l = String(l || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24);
      return l || 'geral';
    } catch (e) { return 'geral'; }
  }
  function chaveSave(login) { return 'edu_cidademissoes_' + (login || loginAtual()); }

  function savePadrao() {
    return { disc: 'mat', serie: 7, missao: 0, etapa: 0, ciclo: 0, feitas: 0,
             moedas: 0, acertos: 0, erros: 0, pos: null, carro: null, portaoAberto: false, _ts: 0 };
  }
  /* Mescla dois saves ficando com o MAIOR progresso (ciclo > missão > etapa > feitas);
     disciplina/série vêm do save mais recente (_ts), moedas/acertos pelo maior valor. */
  function mesclarSave(a, b) {
    var base = savePadrao();
    [a, b].forEach(function (s) {
      if (!s || typeof s !== 'object') return;
      ['disc', 'serie', 'missao', 'etapa', 'ciclo', 'feitas', 'moedas', 'acertos', 'erros', 'pos', 'carro', 'portaoAberto', '_ts']
        .forEach(function (k) { if (s[k] != null && base[k] == null) base[k] = s[k]; });
    });
    function pontos(s) {
      if (!s || typeof s !== 'object') return -1;
      return ((+s.ciclo || 0) * 1000 + (+s.missao || 0) * 50 + (+s.etapa || 0)) * 100000 + (+s.feitas || 0);
    }
    var maior = pontos(b) > pontos(a) ? b : a;
    var recente = ((b && b._ts) || 0) > ((a && a._ts) || 0) ? b : a;
    if (maior && typeof maior === 'object') {
      base.missao = clamp(Math.round(maior.missao) || 0, 0, MISSOES.length - 1);
      base.etapa = clamp(Math.round(maior.etapa) || 0, 0, MISSOES[base.missao].etapas.length - 1);
      base.ciclo = Math.max(0, Math.round(maior.ciclo) || 0);
      base.feitas = Math.max(+((a && a.feitas) || 0), +((b && b.feitas) || 0));
      base.pos = maior.pos || base.pos; base.carro = maior.carro || base.carro;
      base.portaoAberto = !!(maior.portaoAberto || base.portaoAberto);
    }
    if (recente && typeof recente === 'object') {
      if (disciplinaValida(recente.disc)) base.disc = recente.disc;
      if (serieValida(recente.serie)) base.serie = Math.round(recente.serie);
    }
    base.moedas = Math.max(+((a && a.moedas) || 0), +((b && b.moedas) || 0));
    base.acertos = Math.max(+((a && a.acertos) || 0), +((b && b.acertos) || 0));
    base.erros = Math.max(+((a && a.erros) || 0), +((b && b.erros) || 0));
    base._ts = Math.max(+((a && a._ts) || 0), +((b && b._ts) || 0));
    if (!disciplinaValida(base.disc)) base.disc = 'mat';
    if (!serieValida(base.serie)) base.serie = 7;
    return base;
  }

  /* ---------- geometria / física puras ---------- */
  function distancia(ax, az, bx, bz) { var dx = bx - ax, dz = bz - az; return Math.sqrt(dx * dx + dz * dz); }
  /* Ângulo da seta do HUD: 0 = objetivo bem à frente da câmera. */
  function rumoSeta(deX, deZ, paraX, paraZ, camYaw) {
    var alvo = Math.atan2(paraX - deX, paraZ - deZ); /* convenção frente=(sin,cos) */
    var d = alvo - camYaw;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }
  /* Empurra um círculo (x,z,raio) para fora de caixas {x,z,hx,hz} e círculos {x,z,r}
     e para dentro do limite da cidade. Devolve {x,z,bateu}. */
  function resolverColisoes(x, z, raio, caixas, circulos, limite) {
    var bateu = false, i, c, dx, dz, d, min;
    for (var volta = 0; volta < 3; volta++) {
      for (i = 0; i < (caixas || []).length; i++) {
        c = caixas[i];
        var px = clamp(x, c.x - c.hx, c.x + c.hx), pz = clamp(z, c.z - c.hz, c.z + c.hz);
        dx = x - px; dz = z - pz; d = Math.sqrt(dx * dx + dz * dz);
        if (d < raio) {
          bateu = true;
          if (d > 0.0001) { x = px + dx / d * raio; z = pz + dz / d * raio; }
          else { /* centro dentro da caixa: sai pelo lado mais perto */
            var esq = x - (c.x - c.hx), dir = (c.x + c.hx) - x, cima = z - (c.z - c.hz), baixo = (c.z + c.hz) - z;
            var m = Math.min(esq, dir, cima, baixo);
            if (m === esq) x = c.x - c.hx - raio; else if (m === dir) x = c.x + c.hx + raio;
            else if (m === cima) z = c.z - c.hz - raio; else z = c.z + c.hz + raio;
          }
        }
      }
      for (i = 0; i < (circulos || []).length; i++) {
        c = circulos[i]; dx = x - c.x; dz = z - c.z; min = raio + c.r;
        d = Math.sqrt(dx * dx + dz * dz);
        if (d < min) {
          bateu = true;
          if (d > 0.0001) { x = c.x + dx / d * min; z = c.z + dz / d * min; }
          else x = c.x + min;
        }
      }
    }
    var lim = (limite == null ? LIMITE : limite);
    if (x < -lim) { x = -lim; bateu = true; } if (x > lim) { x = lim; bateu = true; }
    if (z < -lim) { z = -lim; bateu = true; } if (z > lim) { z = lim; bateu = true; }
    return { x: x, z: z, bateu: bateu };
  }

  /* Carrinho seguro: aceleração/freio suaves, velocidade máxima baixa (11),
     ré bem devagar. entrada: {acel:-1..1 (1=acelera, -1=freia/ré), dir:-1..1}. */
  var CARRO_MAX = 11, CARRO_RE = -4;
  function passoCarro(c, entrada, dt) {
    dt = clamp(dt || 0, 0, 0.05);
    var acel = clamp((entrada && entrada.acel) || 0, -1, 1);
    var dir = clamp((entrada && entrada.dir) || 0, -1, 1);
    var vel = c.vel || 0;
    if (acel > 0) vel += 7 * acel * dt;
    else if (acel < 0) vel += (vel > 0.4 ? 13 : 4.5) * acel * dt; /* freio forte, ré suave */
    else vel -= vel * Math.min(1, 1.1 * dt); /* atrito: para sozinho devagar */
    if (Math.abs(vel) < 0.04 && acel === 0) vel = 0;
    vel = clamp(vel, CARRO_RE, CARRO_MAX);
    var rot = c.rot || 0;
    if (Math.abs(vel) > 0.05) rot += dir * 1.75 * clamp(vel / CARRO_MAX, -1, 1) * dt * (vel < 0 ? -1.6 : 1);
    return { x: c.x + Math.sin(rot) * vel * dt, z: c.z + Math.cos(rot) * vel * dt, rot: rot, vel: vel };
  }

  /* ---------- perguntas: normalização + reserva própria ---------- */
  function embaralhar(arr, R) {
    R = R || Math.random; var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  /* Aceita o formato do banco {q,a,d:[...],e} e devolve {q, alts[3-4], certa, e} ou null. */
  function normalizarPergunta(q, R) {
    if (!q || !q.q || q.a == null || !q.d || !q.d.length) return null;
    var certaTxt = String(q.a), vistas = {}, alts = [certaTxt]; vistas[certaTxt] = 1;
    for (var i = 0; i < q.d.length && alts.length < 4; i++) {
      var d = String(q.d[i]);
      if (d && !vistas[d]) { vistas[d] = 1; alts.push(d); }
    }
    if (alts.length < 3) return null;
    alts = embaralhar(alts, R);
    return { q: String(q.q), alts: alts, certa: alts.indexOf(certaTxt), e: q.e ? String(q.e) : '',
             disc: q.disc || null, topic: q.topic || null, flag: q.flag || null, bruto: q };
  }

  /* Reserva própria (só se o banco RBX_QZ faltar/falhar): 4 por disciplina. */
  var RESERVA = {
    por: [
      ['Qual é o plural de "cidadão"?', 'cidadãos', ['cidadões', 'cidadães', 'cidadãoes'], 'O plural de cidadão é cidadãos.'],
      ['Na frase "A praça é bonita", qual palavra é o adjetivo?', 'bonita', ['praça', 'é', 'A'], 'Adjetivo é a palavra que dá qualidade: bonita.'],
      ['Qual palavra está escrita corretamente?', 'bicicleta', ['bicicreta', 'bisicleta', 'bicikleta'], 'Escreve-se bicicleta, com c.'],
      ['Qual é o sinônimo de "rápido"?', 'veloz', ['lento', 'parado', 'pesado'], 'Veloz significa o mesmo que rápido.'] ],
    ing: [
      ['Como se diz "cidade" em inglês?', 'city', ['house', 'street', 'park'], 'City = cidade.'],
      ['Complete: "I ___ a student."', 'am', ['is', 'are', 'be'], 'Com I usa-se am.'],
      ['Qual é a cor "green" em português?', 'verde', ['azul', 'vermelho', 'amarelo'], 'Green = verde.'],
      ['Como se diz "obrigado" em inglês?', 'thank you', ['please', 'sorry', 'hello'], 'Thank you = obrigado(a).'] ],
    cie: [
      ['Qual gás as plantas absorvem para a fotossíntese?', 'Gás carbônico', ['Oxigênio', 'Nitrogênio', 'Hélio'], 'As plantas usam gás carbônico, água e luz.'],
      ['Para onde vai o papel reciclado?', 'Vira papel novo', ['Some no ar', 'Vira plástico', 'Vira vidro'], 'Reciclar transforma o material em produto novo.'],
      ['Qual é a fórmula química da água?', 'H₂O', ['CO₂', 'O₂', 'NaCl'], 'Dois hidrogênios e um oxigênio.'],
      ['Qual parte da planta absorve água do solo?', 'Raiz', ['Folha', 'Flor', 'Fruto'], 'A raiz absorve água e sais minerais.'] ],
    his: [
      ['Em que ano o Brasil se tornou independente?', '1822', ['1500', '1889', '1964'], 'A independência foi proclamada em 1822.'],
      ['Quem foram os primeiros habitantes do Brasil?', 'Povos indígenas', ['Portugueses', 'Espanhóis', 'Holandeses'], 'Os povos indígenas já viviam aqui.'],
      ['Qual civilização construiu as pirâmides de Gizé?', 'Egípcia', ['Romana', 'Grega', 'Maia'], 'Foram túmulos de faraós egípcios.'],
      ['A Proclamação da República no Brasil foi em:', '1889', ['1822', '1500', '1930'], 'A República foi proclamada em 15/11/1889.'] ],
    geo: [
      ['Qual é a capital do Brasil?', 'Brasília', ['São Paulo', 'Rio de Janeiro', 'Salvador'], 'Brasília é a capital desde 1960.'],
      ['Qual é o maior rio do Brasil em volume de água?', 'Amazonas', ['São Francisco', 'Paraná', 'Tocantins'], 'O Amazonas é o maior em volume do mundo.'],
      ['Em qual região fica o estado do Paraná?', 'Sul', ['Norte', 'Nordeste', 'Centro-Oeste'], 'Paraná, Santa Catarina e Rio Grande do Sul formam o Sul.'],
      ['Qual é a capital do Japão?', 'Tóquio', ['Pequim', 'Seul', 'Bangkok'], 'Tóquio é a capital do Japão.'] ],
    ban: [
      ['As cores da bandeira do Brasil são:', 'Verde, amarelo, azul e branco', ['Vermelho e branco', 'Azul e vermelho', 'Preto e amarelo'], 'Verde, amarelo, azul e branco.'],
      ['A bandeira com listras vermelhas e brancas e estrelas azuis é dos:', 'Estados Unidos', ['Canadá', 'México', 'Chile'], 'É a bandeira dos Estados Unidos.'],
      ['Qual país tem uma folha de bordo vermelha na bandeira?', 'Canadá', ['Japão', 'Itália', 'França'], 'A folha de bordo é símbolo do Canadá.'],
      ['A bandeira do Japão tem um círculo de qual cor?', 'Vermelho', ['Azul', 'Preto', 'Verde'], 'Um círculo vermelho sobre fundo branco.'] ]
  };
  function perguntaReserva(disc, serie, R) {
    R = R || Math.random;
    if (disc === 'mat' || disc === 'mix' && R() < 0.4) {
      var s = clamp(Math.round(serie) || 7, 6, 12);
      var a = 3 + Math.floor(R() * (s * 6)), b = 2 + Math.floor(R() * (s * 4));
      if (R() < 0.5) return { q: 'Quanto é ' + a + ' + ' + b + '?', a: String(a + b),
        d: [String(a + b + 2), String(a + b - 1), String(a + b + 10)], e: a + ' + ' + b + ' = ' + (a + b) + '.', disc: 'mat' };
      var m = 2 + Math.floor(R() * 8), n = 2 + Math.floor(R() * 9);
      return { q: 'Quanto é ' + m + ' × ' + n + '?', a: String(m * n),
        d: [String(m * n + m), String(m + n), String(m * n - n)], e: m + ' × ' + n + ' = ' + (m * n) + '.', disc: 'mat' };
    }
    var lista = RESERVA[disc];
    if (!lista) { var chaves = Object.keys(RESERVA); lista = RESERVA[chaves[Math.floor(R() * chaves.length)]]; }
    var it = lista[Math.floor(R() * lista.length)];
    return { q: it[0], a: it[1], d: it[2].slice(), e: it[3], disc: disc };
  }

  ROOT.RBX_CIDADE = { DISCIPLINAS: DISCIPLINAS, SERIES: SERIES, MISSOES: MISSOES, LOCAIS: LOCAIS,
    LIMITE: LIMITE, BONUS_MISSAO: BONUS_MISSAO, BONUS_CICLO: BONUS_CICLO, MOEDA_RUA: MOEDA_RUA,
    nivelDaSerie: nivelDaSerie, nomeSerie: nomeSerie, disciplinaValida: disciplinaValida, serieValida: serieValida,
    recompensaEtapa: recompensaEtapa, totalEtapas: totalEtapas, avancarProgresso: avancarProgresso,
    chaveSave: chaveSave, savePadrao: savePadrao, mesclarSave: mesclarSave,
    distancia: distancia, rumoSeta: rumoSeta, resolverColisoes: resolverColisoes,
    passoCarro: passoCarro, CARRO_MAX: CARRO_MAX, normalizarPergunta: normalizarPergunta,
    perguntaReserva: perguntaReserva };
  if (typeof module !== 'undefined' && module.exports) module.exports = ROOT.RBX_CIDADE;

  /* ================= registro no RobIox ================= */
  ROOT.RBX_JOGOS = ROOT.RBX_JOGOS || {};
  ROOT.RBX_JOGOS.cidademissoes = {
    nome: 'Cidade das Missões 🏙️', icone: '🏙️', destaque: true, servidor: true,
    console: 'switch',
    desc: 'Cidade aberta para explorar, dirigir o carrinho com segurança e cumprir missões do bem: entregas, reciclagem e ajuda aos moradores. Escolha a disciplina e a série e responda para agir!',
    start: function (api) {
      try { jogar(api || {}); }
      catch (e) {
        try { console.error(e); } catch (x) {}
        var w = document.querySelector('.cid-wrap'); if (w && w.parentNode) w.parentNode.removeChild(w);
        if (api && api.onClose) api.onClose();
      }
    }
  };

  function jogar(api) {
    var T = ROOT.THREE, K = ROOT.RBX_QZKIT, QZ = ROOT.RBX_QZ;
    if (!T) { try { api.say && api.say('Cidade das Missões: carregando…', 1800); } catch (e) {} if (api.onClose) api.onClose(); return; }
    var fechado = false;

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
      predios: nivelQ === 'alto' ? 1 : nivelQ === 'medio' ? 0.8 : 0.55, /* fração dos decorativos */
      arvores: nivelQ === 'alto' ? 34 : nivelQ === 'medio' ? 24 : 13,
      nuvens: nivelQ === 'alto' ? 26 : nivelQ === 'medio' ? 16 : 8,
      moradores: nivelQ === 'leve' ? 4 : 6,
      particulas: nivelQ === 'alto' ? 70 : nivelQ === 'medio' ? 44 : 22,
      tex: nivelQ === 'leve' ? 128 : 256
    };

    /* ---------- cores do avatar: EduFX.avatar() > api.avatarColors > padrão ---------- */
    var av = { pele: '#f2c79b', cabelo: '#3b2416', roupa: '#1f4fd8', calca: '#232c44' };
    try {
      var ea = (ROOT.EduFX && EduFX.avatar) ? EduFX.avatar() : JSON.parse(localStorage.getItem('edu_avatar') || 'null');
      if (ea && ea.pele) { av.pele = ea.pele; av.cabelo = ea.cabelo || av.cabelo; av.roupa = ea.roupa || av.roupa; }
      else if (api.avatarColors) {
        av.pele = api.avatarColors.skin || av.pele; av.cabelo = api.avatarColors.hair || av.cabelo;
        av.roupa = api.avatarColors.shirt || av.roupa; av.calca = api.avatarColors.pants || av.calca;
      }
    } catch (e) {}

    /* ---------- progresso salvo (localStorage edu_* + api.prog, maior progresso) ---------- */
    var CHAVE = chaveSave();
    var save = savePadrao();
    try {
      var lido = JSON.parse(localStorage.getItem(CHAVE) || 'null');
      var viaApi = (api.prog && api.prog.get) ? api.prog.get('cidademissoes') : null;
      save = mesclarSave(lido, viaApi);
      if (!lido && !viaApi && api.ANO >= 6 && api.ANO <= 12) save.serie = Math.round(api.ANO);
    } catch (e) {}
    function salvar() {
      save._ts = Date.now();
      try { localStorage.setItem(CHAVE, JSON.stringify(save)); } catch (e) {}
      try { if (api.prog && api.prog.set) api.prog.set('cidademissoes', save); } catch (e) {}
    }

    /* ---------- DOM: overlay, HUD, missão, pergunta embaixo, toque ---------- */
    var wrap;
    if (K && K.wrap) wrap = K.wrap(); else { wrap = document.createElement('div'); document.body.appendChild(wrap); }
    wrap.classList.add('cid-wrap');
    var css = document.createElement('style');
    css.textContent =
      '.cid-wrap{position:fixed;inset:0;z-index:2147483590;overflow:hidden;background:#7cc8ff;touch-action:none;user-select:none;-webkit-user-select:none;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#fff}' +
      '.cid-wrap canvas.cid-c{position:absolute;inset:0;width:100%;height:100%;display:block}' +
      '.cid-hud{position:absolute;left:10px;top:10px;z-index:15;display:flex;gap:6px;flex-wrap:wrap;max-width:calc(100% - 150px);pointer-events:none}' +
      '.cid-hud span{background:rgba(8,20,50,.62);border:2px solid rgba(255,255,255,.35);border-radius:12px;padding:5px 11px;font-weight:900;font-size:15px;text-shadow:0 2px 0 rgba(0,0,0,.4)}' +
      '.cid-missao{position:absolute;left:50%;top:10px;transform:translateX(-50%);z-index:14;max-width:min(560px,72vw);background:linear-gradient(160deg,rgba(15,24,58,.88),rgba(20,70,50,.88));border:2px solid #ffd24d;border-radius:16px;padding:7px 16px 8px;text-align:center;pointer-events:none;box-shadow:0 8px 24px rgba(0,0,0,.35)}' +
      '.cid-missao b{display:block;font-size:clamp(14px,2.6vw,18px);line-height:1.25}' +
      '.cid-missao small{font-weight:800;opacity:.92;font-size:12.5px}' +
      '.cid-seta{display:inline-block;font-size:20px;line-height:1;vertical-align:-3px;margin-right:4px;transition:transform .12s linear}' +
      '.cid-toast{position:absolute;left:50%;top:24%;transform:translate(-50%,-50%) scale(.85);z-index:25;max-width:92vw;text-align:center;font-weight:900;font-size:clamp(20px,5vw,38px);text-shadow:0 3px 0 rgba(0,0,0,.55),0 0 18px rgba(0,0,0,.45);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;white-space:pre-line}' +
      '.cid-toast.on{opacity:1;transform:translate(-50%,-50%) scale(1)}' +
      '.cid-prompt{position:absolute;left:50%;bottom:118px;transform:translateX(-50%);z-index:22;border:3px solid #ffd24d;border-radius:99px;background:rgba(15,24,58,.92);color:#fff;font-weight:900;font-size:clamp(15px,3vw,19px);padding:12px 22px;cursor:pointer;box-shadow:0 6px 0 rgba(0,0,0,.4);display:none;max-width:94vw}' +
      '.cid-prompt.on{display:block;animation:cidp .7s ease-in-out infinite alternate}' +
      '@keyframes cidp{from{transform:translateX(-50%) translateY(0)}to{transform:translateX(-50%) translateY(-5px)}}' +
      '.cid-pergunta{position:absolute;left:50%;bottom:14px;transform:translate(-50%,150%);z-index:30;width:min(680px,calc(100% - 350px));min-width:min(300px,94vw);background:linear-gradient(160deg,rgba(15,24,58,.97),rgba(20,70,50,.97));border:3px solid #ffd24d;border-radius:18px;padding:10px 14px 12px;box-shadow:0 14px 44px rgba(0,0,0,.55);transition:transform .28s ease;text-align:center}' +
      '.cid-pergunta.on{transform:translate(-50%,0)}' +
      '.cid-pergunta .tit{font-weight:900;font-size:12px;letter-spacing:.07em;text-transform:uppercase;color:#ffd24d}' +
      '.cid-pergunta .q{font-weight:900;font-size:clamp(17px,3.6vw,24px);line-height:1.25;margin:4px 0 9px}' +
      '.cid-pergunta .alts{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
      '.cid-pergunta .alts button{border:0;border-radius:12px;min-height:52px;padding:8px 12px;font-weight:900;font-size:16px;color:#fff;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.4)}' +
      '.cid-pergunta .alts button:disabled{opacity:.38;cursor:default}' +
      '.cid-pergunta .dica{font-size:13px;opacity:.95;margin-top:8px;font-weight:800;min-height:16px}' +
      '.cid-pergunta .depois{background:none;border:0;color:#ffe9a8;font-weight:800;font-size:13px;cursor:pointer;margin-top:4px;text-decoration:underline}' +
      '.cid-joy{position:absolute;left:16px;bottom:64px;z-index:20;width:122px;height:122px;border-radius:50%;background:rgba(255,255,255,.14);border:2px solid rgba(255,255,255,.45);display:none;align-items:center;justify-content:center;touch-action:none}' +
      '.cid-joy i{width:54px;height:54px;border-radius:50%;background:rgba(255,255,255,.6);pointer-events:none}' +
      '.cid-btns{position:absolute;right:14px;bottom:56px;z-index:20;display:none;flex-direction:column;gap:10px;align-items:flex-end}' +
      '.cid-btns button{border:3px solid rgba(255,255,255,.7);color:#fff;font-weight:900;box-shadow:0 5px 0 rgba(0,0,0,.35);touch-action:none;cursor:pointer}' +
      '.cid-acao{width:92px;height:92px;border-radius:50%;font-size:16px;background:radial-gradient(circle at 35% 30%,#7ee787,#16a34a 62%,#14532d)}' +
      '.cid-pular{width:74px;height:74px;border-radius:50%;font-size:14px;background:radial-gradient(circle at 35% 30%,#ffe27a,#f59e0b 62%,#b45309)}' +
      '.cid-correr{border-radius:99px;padding:10px 16px;font-size:13px;background:rgba(15,24,58,.85)}' +
      '.cid-wrap.touch .cid-joy{display:flex}.cid-wrap.touch .cid-btns{display:flex}' +
      '@media (max-width:760px){.cid-pergunta{width:calc(100% - 16px);bottom:216px}.cid-prompt{bottom:216px}.cid-missao{top:56px;max-width:94vw}}' +
      '.cid-menu{position:absolute;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;padding:14px;background:radial-gradient(circle at 50% 16%,rgba(20,90,60,.82),rgba(5,20,35,.9) 74%)}' +
      '.cid-menu .box{width:min(660px,100%);max-height:100%;overflow:auto;background:rgba(10,22,44,.82);border:2px solid rgba(255,255,255,.28);border-radius:20px;padding:18px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.5)}' +
      '.cid-menu h2{margin:2px 0 4px;font-size:clamp(24px,5.4vw,36px)}' +
      '.cid-menu p{margin:6px 0;font-weight:700;line-height:1.45;color:#e2e8f0}' +
      '.cid-menu h3{margin:14px 0 7px;font-size:15px;letter-spacing:.05em;text-transform:uppercase;color:#ffd24d}' +
      '.cid-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}' +
      '.cid-chips button{border:3px solid rgba(255,255,255,.35);border-radius:14px;padding:10px 14px;font-weight:900;font-size:15px;color:#fff;cursor:pointer;background:rgba(255,255,255,.12);min-height:50px}' +
      '.cid-chips button.sel{border-color:#ffd24d;background:rgba(255,210,77,.28);box-shadow:0 0 0 2px rgba(255,210,77,.5),0 5px 0 rgba(0,0,0,.35)}' +
      '.cid-jogar{margin-top:16px;border:0;border-radius:16px;padding:15px 42px;font-weight:900;font-size:21px;color:#16213a;background:linear-gradient(180deg,#ffe27a,#f5b301);cursor:pointer;box-shadow:0 6px 0 #92600a}' +
      '.cid-trocar{position:absolute;top:10px;right:66px;z-index:60;height:46px;border-radius:99px;border:2px solid rgba(255,255,255,.4);background:rgba(0,0,0,.55);color:#fff;font-size:14px;font-weight:900;cursor:pointer;padding:0 14px}';
    wrap.appendChild(css);
    var isTouch = ('ontouchstart' in ROOT) || (navigator.maxTouchPoints || 0) > 0;
    if (isTouch) wrap.classList.add('touch');
    var hudEl = document.createElement('div'); hudEl.className = 'cid-hud'; wrap.appendChild(hudEl);
    var missaoEl = document.createElement('div'); missaoEl.className = 'cid-missao'; wrap.appendChild(missaoEl);
    var toastEl = document.createElement('div'); toastEl.className = 'cid-toast'; wrap.appendChild(toastEl);
    var toastT = 0;
    function toast(txt, ms) { toastEl.textContent = txt; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, ms || 1800); }
    var promptEl = document.createElement('button'); promptEl.type = 'button'; promptEl.className = 'cid-prompt'; wrap.appendChild(promptEl);
    var perguntaEl = document.createElement('div'); perguntaEl.className = 'cid-pergunta'; wrap.appendChild(perguntaEl);
    var trocarEl = document.createElement('button'); trocarEl.type = 'button'; trocarEl.className = 'cid-trocar';
    trocarEl.textContent = '📚 Matéria'; trocarEl.title = 'Trocar disciplina e série'; wrap.appendChild(trocarEl);

    /* ---------- sons WebAudio simples (respeita edu_mudo) ---------- */
    var AC = null;
    function mudo() {
      try { return localStorage.getItem('edu_mudo') === '1' || localStorage.getItem('edu_som') === '0' || gfxCfg.sons === false; }
      catch (e) { return false; }
    }
    function som(f, d, tipo, vol, desliza) {
      try {
        if (mudo()) return;
        AC = AC || new (ROOT.AudioContext || ROOT.webkitAudioContext)();
        if (AC.state === 'suspended') AC.resume();
        var o = AC.createOscillator(), g = AC.createGain(), t0 = AC.currentTime;
        o.type = tipo || 'square'; o.frequency.setValueAtTime(f, t0);
        if (desliza) o.frequency.exponentialRampToValueAtTime(desliza, t0 + d);
        g.gain.setValueAtTime(vol || 0.045, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
        o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + d + 0.02);
      } catch (e) {}
    }
    function somMoeda() { som(1320, 0.09, 'triangle', 0.05); setTimeout(function () { som(1760, 0.16, 'triangle', 0.05); }, 70); }
    function somSucesso() { som(784, 0.14, 'triangle', 0.06); setTimeout(function () { som(1047, 0.22, 'triangle', 0.06); }, 110); }
    var motor = null; /* motor suave contínuo enquanto dirige */
    function motorLiga() {
      try {
        if (motor || mudo()) return;
        AC = AC || new (ROOT.AudioContext || ROOT.webkitAudioContext)();
        if (AC.state === 'suspended') AC.resume();
        var o = AC.createOscillator(), g = AC.createGain();
        o.type = 'triangle'; o.frequency.value = 62; g.gain.value = 0.0;
        g.gain.linearRampToValueAtTime(0.028, AC.currentTime + 0.4);
        o.connect(g); g.connect(AC.destination); o.start();
        motor = { o: o, g: g };
      } catch (e) { motor = null; }
    }
    function motorDesliga() {
      if (!motor) return;
      try {
        var m = motor; motor = null;
        m.g.gain.linearRampToValueAtTime(0.0001, AC.currentTime + 0.25);
        setTimeout(function () { try { m.o.stop(); } catch (e) {} }, 320);
      } catch (e) { motor = null; }
    }

    /* ---------- cena 3D ---------- */
    var ren = new T.WebGLRenderer({ antialias: Q.nivel !== 'leve', powerPreference: 'high-performance' });
    ren.domElement.className = 'cid-c';
    ren.setPixelRatio(Math.min(ROOT.devicePixelRatio || 1, Q.dpr));
    if (T.sRGBEncoding) ren.outputEncoding = T.sRGBEncoding;
    ren.shadowMap.enabled = Q.sombras;
    if (Q.sombras) ren.shadowMap.type = T.PCFSoftShadowMap;
    wrap.insertBefore(ren.domElement, wrap.firstChild);
    var sc = new T.Scene();
    sc.fog = new T.Fog(0xcfeaff, 55, 165);
    var cam = new T.PerspectiveCamera(60, 1, 0.1, 420);
    function resize() {
      var w = wrap.clientWidth || innerWidth, h = wrap.clientHeight || innerHeight;
      ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    }
    resize(); ROOT.addEventListener('resize', resize);
    sc.add(new T.HemisphereLight(0xeaf6ff, 0x6a7a5a, 0.8));
    var sol = new T.DirectionalLight(0xfff2d8, 0.95);
    sol.castShadow = Q.sombras;
    if (Q.sombras) {
      sol.shadow.mapSize.set(Q.sombraMapa, Q.sombraMapa);
      sol.shadow.camera.left = -34; sol.shadow.camera.right = 34;
      sol.shadow.camera.top = 34; sol.shadow.camera.bottom = -34;
      sol.shadow.camera.near = 1; sol.shadow.camera.far = 130; sol.shadow.bias = -0.0006;
    }
    sc.add(sol); sc.add(sol.target);
    var preenchimento = new T.DirectionalLight(0x9cc7ff, 0.22); preenchimento.position.set(-30, 24, -20); sc.add(preenchimento);

    function corSRGB(hex) { var c = new T.Color(hex); if (c.convertSRGBToLinear) c.convertSRGBToLinear(); return c; }
    function mat(cor, extra) {
      var m = new T.MeshLambertMaterial({ color: corSRGB(cor) });
      if (extra) for (var k in extra) m[k] = extra[k];
      return m;
    }
    function caixa(w, h, d, material, x, y, z, pai) {
      var m = new T.Mesh(new T.BoxGeometry(w, h, d), material);
      m.position.set(x || 0, y || 0, z || 0);
      m.castShadow = Q.sombras; m.receiveShadow = Q.sombras;
      (pai || sc).add(m); return m;
    }

    /* céu em gradiente + sol + nuvens */
    (function ceu() {
      var geo = new T.SphereGeometry(330, Q.nivel === 'leve' ? 14 : 24, 14);
      var cores = new Float32Array(geo.attributes.position.count * 3);
      var topo = corSRGB(0x2f7fe0), baixo = corSRGB(0xd8f3ff), tmp = new T.Color(), pos = geo.attributes.position;
      for (var i = 0; i < pos.count; i++) {
        var k = clamp(pos.getY(i) / 330 * 0.5 + 0.5, 0, 1);
        tmp.copy(baixo).lerp(topo, Math.pow(k, 1.3));
        cores[i * 3] = tmp.r; cores[i * 3 + 1] = tmp.g; cores[i * 3 + 2] = tmp.b;
      }
      geo.setAttribute('color', new T.BufferAttribute(cores, 3));
      var m = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false }));
      m.renderOrder = -10; sc.add(m);
      var solM = new T.Mesh(new T.SphereGeometry(13, 16, 12),
        new T.MeshBasicMaterial({ color: corSRGB(0xfff3b0), fog: false }));
      solM.position.set(150, 150, -230); sc.add(solM);
    })();
    var nuvens = [];
    (function criarNuvens() {
      var c = document.createElement('canvas'); c.width = c.height = 128;
      var g = c.getContext('2d');
      for (var i = 0; i < 16; i++) {
        var x = 128 * (0.2 + Math.random() * 0.6), y = 128 * (0.42 + Math.random() * 0.22), r = 128 * (0.1 + Math.random() * 0.15);
        var gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.65, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      }
      var tex = new T.CanvasTexture(c); if (T.sRGBEncoding) tex.encoding = T.sRGBEncoding;
      for (var n = 0; n < Q.nuvens; n++) {
        var sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, opacity: 0.9, depthWrite: false, fog: false }));
        var esc = 26 + Math.random() * 30;
        sp.scale.set(esc, esc * 0.42, 1);
        sp.position.set((Math.random() - 0.5) * 320, 52 + Math.random() * 34, (Math.random() - 0.5) * 320);
        sc.add(sp); nuvens.push(sp);
      }
    })();

    /* ---------- texturas procedurais (canvas) ---------- */
    var texCache = {};
    function textura(chave, w, h, desenha) {
      if (texCache[chave]) return texCache[chave];
      var c = document.createElement('canvas'); c.width = w; c.height = h;
      desenha(c.getContext('2d'), w, h);
      var t = new T.CanvasTexture(c);
      if (T.sRGBEncoding) t.encoding = T.sRGBEncoding;
      t.anisotropy = Q.nivel === 'alto' ? 4 : 1;
      return (texCache[chave] = t);
    }
    function hexCss(h) { return typeof h === 'string' ? h : '#' + ('000000' + h.toString(16)).slice(-6); }
    function rng(seed) { var s = (seed >>> 0) || 1; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    /* fachada de prédio: cor + grade de janelas (algumas acesas) + porta */
    function texturaFachada(corBase, semente, andares) {
      return textura('fach:' + corBase + ':' + semente + ':' + andares, Q.tex, Q.tex, function (g, s) {
        var R = rng(semente * 977 + corBase);
        g.fillStyle = hexCss(corBase); g.fillRect(0, 0, s, s);
        g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(0, 0, s, s * 0.05);
        g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(0, s * 0.94, s, s * 0.06);
        var cols = 4, rows = andares, mx = s * 0.09, my = s * 0.07;
        var cw = (s - mx * 2) / cols, ch = (s - my * 2) / rows;
        for (var r = 0; r < rows; r++) for (var col = 0; col < cols; col++) {
          var x = mx + col * cw + cw * 0.16, y = my + r * ch + ch * 0.14, w = cw * 0.68, h = ch * 0.66;
          g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x - 2, y - 2, w + 4, h + 4);
          g.fillStyle = R() < 0.28 ? '#ffe9a8' : (R() < 0.5 ? '#bfe3ff' : '#8fc3e8');
          g.fillRect(x, y, w, h);
          g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x, y, w, h * 0.3);
          g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + w / 2 - 1, y, 2, h);
        }
      });
    }
    function texturaChao(chave, cor, cor2, semente) {
      return textura('chao:' + chave, 128, 128, function (g, s) {
        var R = rng(semente);
        g.fillStyle = hexCss(cor); g.fillRect(0, 0, s, s);
        for (var i = 0; i < 260; i++) {
          g.fillStyle = 'rgba(' + cor2 + ',' + (0.05 + R() * 0.14) + ')';
          g.fillRect(R() * s, R() * s, 2 + R() * 5, 2 + R() * 5);
        }
      });
    }
    function spriteTexto(txt, corFundo, largura) {
      var c = document.createElement('canvas'); c.width = 512; c.height = 128;
      var g = c.getContext('2d');
      g.fillStyle = corFundo || 'rgba(20,16,60,.92)';
      g.beginPath();
      if (g.roundRect) g.roundRect(6, 14, 500, 100, 26); else g.rect(6, 14, 500, 100);
      g.fill(); g.strokeStyle = '#ffd24d'; g.lineWidth = 6; g.stroke();
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      var fonte = 46; g.font = '900 ' + fonte + 'px system-ui,Arial';
      while (g.measureText(txt).width > 460 && fonte > 20) { fonte -= 4; g.font = '900 ' + fonte + 'px system-ui,Arial'; }
      g.fillText(txt, 256, 66);
      var t = new T.CanvasTexture(c); if (T.sRGBEncoding) t.encoding = T.sRGBEncoding;
      var sp = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
      sp.scale.set(largura || 7, (largura || 7) / 4, 1);
      return sp;
    }

    /* ---------- a cidade ---------- */
    var colCaixas = [], colCirculos = []; /* colisões estáticas */
    var RUAS = [-28, 0, 28], LARG_RUA = 9;
    (function chaoERuas() {
      var grama = texturaChao('grama', 0x5dbb63, '20,90,30', 42);
      grama.wrapS = grama.wrapT = T.RepeatWrapping; grama.repeat.set(24, 24);
      var solo = new T.Mesh(new T.PlaneGeometry(150, 150), new T.MeshLambertMaterial({ map: grama }));
      solo.rotation.x = -Math.PI / 2; solo.receiveShadow = Q.sombras; sc.add(solo);
      var asfalto = textura('asfalto', 128, 128, function (g, s) {
        var R = rng(7); g.fillStyle = '#3c4350'; g.fillRect(0, 0, s, s);
        for (var i = 0; i < 200; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.03 + R() * 0.08) + ')'; g.fillRect(R() * s, R() * s, 2, 2); }
        g.fillStyle = '#ffd24d'; g.fillRect(s / 2 - 3, 6, 6, s * 0.42); /* faixa central tracejada */
      });
      asfalto.wrapS = asfalto.wrapT = T.RepeatWrapping;
      var calcadaTex = texturaChao('calcada', 0xd8dde3, '90,100,115', 99);
      calcadaTex.wrapS = calcadaTex.wrapT = T.RepeatWrapping; calcadaTex.repeat.set(20, 20);
      RUAS.forEach(function (p) {
        [[p, 0, 0], [0, p, 1]].forEach(function (cfg) {
          var calc = new T.Mesh(new T.PlaneGeometry(LARG_RUA + 3.4, 96), new T.MeshLambertMaterial({ map: calcadaTex }));
          calc.rotation.x = -Math.PI / 2; if (cfg[2]) calc.rotation.z = Math.PI / 2;
          calc.position.set(cfg[0], 0.02, cfg[1]); calc.receiveShadow = Q.sombras; sc.add(calc);
          var texRua = asfalto.clone(); texRua.needsUpdate = true; texRua.repeat.set(1, 22);
          var rua = new T.Mesh(new T.PlaneGeometry(LARG_RUA, 96), new T.MeshLambertMaterial({ map: texRua }));
          rua.rotation.x = -Math.PI / 2; if (cfg[2]) rua.rotation.z = Math.PI / 2;
          rua.position.set(cfg[0], 0.045, cfg[1]); rua.receiveShadow = Q.sombras; sc.add(rua);
        });
      });
      /* faixas de pedestre no cruzamento central */
      var faixaMat = mat(0xf8fafc);
      for (var i = -2; i <= 2; i++) {
        caixa(1.1, 0.03, 2.6, faixaMat, i * 1.9, 0.07, 6.4);
        caixa(1.1, 0.03, 2.6, faixaMat, i * 1.9, 0.07, -6.4);
        caixa(2.6, 0.03, 1.1, faixaMat, 6.4, 0.07, i * 1.9);
        caixa(2.6, 0.03, 1.1, faixaMat, -6.4, 0.07, i * 1.9);
      }
    })();

    var CORES_PREDIO = [0xffb3a7, 0xffd9a0, 0xa7d8ff, 0xb8f0c0, 0xe3c8ff, 0xfff3b0, 0xffc8dd, 0xa0e7e5];
    var predioIdx = 0;
    function predio(x, z, w, d, h, cor) {
      predioIdx++;
      var andares = clamp(Math.round(h / 3), 2, 6);
      var fach = texturaFachada(cor, predioIdx * 13 + 5, andares);
      var lado = new T.MeshLambertMaterial({ map: fach });
      var topoM = mat(0x8a5a44);
      var m = new T.Mesh(new T.BoxGeometry(w, h, d), [lado, lado, topoM, topoM, lado, lado]);
      m.position.set(x, h / 2, z); m.castShadow = Q.sombras; m.receiveShadow = Q.sombras; sc.add(m);
      caixa(w + 0.5, 0.55, d + 0.5, mat(0x6b4a38), x, h + 0.27, z); /* beiral do telhado */
      if (Q.nivel !== 'leve') caixa(w * 0.34, 1.1, d * 0.34, mat(0x9aa3ad), x + w * 0.2, h + 1, z - d * 0.15); /* caixinha no topo */
      colCaixas.push({ x: x, z: z, hx: w / 2, hz: d / 2 });
      return m;
    }
    /* lojas com placa, toldo listrado e vitrine */
    function loja(x, z, w, d, h, cor, nome, icone, corPlaca, virada) {
      predio(x, z, w, d, h, cor);
      var frente = virada > 0 ? 1 : -1, fz = z + frente * (d / 2);
      var placa = spriteTexto(icone + ' ' + nome, corPlaca, 8.6);
      placa.position.set(x, h - 0.6, fz + frente * 0.4); sc.add(placa);
      var toldoTex = textura('toldo:' + corPlaca, 128, 64, function (g, s) {
        for (var i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : corPlaca; g.fillRect(i * s / 8, 0, s / 8, s); }
      });
      toldoTex.wrapS = T.RepeatWrapping;
      var toldo = caixa(w * 0.82, 0.16, 1.9, new T.MeshLambertMaterial({ map: toldoTex }), x, 3.1, fz + frente * 0.95);
      toldo.rotation.x = frente * 0.32;
      caixa(w * 0.7, 2.5, 0.18, mat(0x9fd8f5, { emissive: corSRGB(0x2a4a66) }), x, 1.35, fz + frente * 0.1); /* vitrine */
      caixa(1.5, 2.6, 0.22, mat(0x7a4e22), x + w * 0.28, 1.3, fz + frente * 0.12); /* porta */
    }
    loja(-14, -11.5, 11, 9, 8, 0xffd9a0, 'Padaria Pão Dourado', '🥖', 'rgba(180,83,9,.95)', 1);
    loja(14, -11.5, 12, 9, 9, 0xa7d8ff, 'Escola Sol Nascente', '🏫', 'rgba(37,99,235,.95)', 1);
    loja(-14, 11.5, 11, 9, 8, 0xe3c8ff, 'Biblioteca da Cidade', '📚', 'rgba(124,58,237,.95)', -1);
    loja(14, -39.5, 12, 9, 8, 0xb8f0c0, 'Mercado Bom Preço', '🛒', 'rgba(22,163,74,.95)', 1);
    /* prédios decorativos nos quarteirões (menos no leve) */
    (function decorativos() {
      var R = rng(20261221), lotes = [];
      [-39, -14, 14, 39].forEach(function (bx) {
        [-39, -14, 14, 39].forEach(function (bz) { lotes.push([bx, bz]); });
      });
      lotes.forEach(function (lote) {
        var bx = lote[0], bz = lote[1];
        if ((bx === -14 && bz === -14) || (bx === 14 && bz === -14) || (bx === -14 && bz === 14) ||
            (bx === 14 && bz === -39) || (bx === 14 && bz === 14) || (bx === -39 && bz === 14)) return; /* lojas/praça/jardim */
        var quantos = Math.abs(bx) === 39 || Math.abs(bz) === 39 ? 1 : 2;
        for (var i = 0; i < quantos; i++) {
          if (R() > Q.predios && i > 0) continue;
          var w = 7 + R() * 4, d = 7 + R() * 4, h = 7 + R() * 13;
          var x = bx + (quantos > 1 ? (i === 0 ? -4.6 : 4.6) : 0) + (R() - 0.5) * 1.6;
          var z = bz + (R() - 0.5) * 5;
          predio(clamp(x, -43, 43), clamp(z, -43, 43), w, d, h, CORES_PREDIO[Math.floor(R() * CORES_PREDIO.length)]);
        }
      });
    })();

    /* praça central: fonte, bancos, canteiros */
    var fonteAgua;
    (function praca() {
      var piso = new T.Mesh(new T.CircleGeometry(8.6, Q.nivel === 'leve' ? 20 : 32),
        new T.MeshLambertMaterial({ map: texturaChao('praca', 0xf2d8a7, '170,120,60', 5) }));
      piso.rotation.x = -Math.PI / 2; piso.position.set(14, 0.06, 14); piso.receiveShadow = Q.sombras; sc.add(piso);
      var borda = new T.Mesh(new T.CylinderGeometry(3.1, 3.3, 0.9, 20), mat(0xb8c4d4));
      borda.position.set(14, 0.45, 14); borda.castShadow = Q.sombras; sc.add(borda);
      fonteAgua = new T.Mesh(new T.CircleGeometry(2.8, 20),
        mat(0x3db8ff, { emissive: corSRGB(0x0a3a5a), transparent: true, opacity: 0.9 }));
      fonteAgua.rotation.x = -Math.PI / 2; fonteAgua.position.set(14, 0.86, 14); sc.add(fonteAgua);
      var pilar = new T.Mesh(new T.CylinderGeometry(0.32, 0.45, 1.9, 10), mat(0xb8c4d4));
      pilar.position.set(14, 1.6, 14); sc.add(pilar);
      var topoFonte = new T.Mesh(new T.SphereGeometry(0.62, 14, 10), mat(0x7fd4ff, { emissive: corSRGB(0x14507a) }));
      topoFonte.position.set(14, 2.8, 14); sc.add(topoFonte); fonteAgua.userData.topo = topoFonte;
      colCirculos.push({ x: 14, z: 14, r: 3.35 });
      [[9, 14], [19, 14], [14, 9], [14, 19.4]].forEach(function (p) { /* bancos */
        var banco = new T.Group(); banco.position.set(p[0], 0, p[1]);
        banco.rotation.y = Math.atan2(14 - p[0], 14 - p[1]);
        caixa(2.2, 0.18, 0.65, mat(0xb07a3f), 0, 0.55, 0, banco);
        caixa(2.2, 0.7, 0.14, mat(0xb07a3f), 0, 1, -0.32, banco);
        caixa(0.16, 0.55, 0.55, mat(0x475569), -0.9, 0.27, 0, banco);
        caixa(0.16, 0.55, 0.55, mat(0x475569), 0.9, 0.27, 0, banco);
        sc.add(banco); colCirculos.push({ x: p[0], z: p[1], r: 0.85 });
      });
    })();
    var canteiros = {};
    function canteiro(chave, x, z) {
      var g = new T.Group(); g.position.set(x, 0, z); sc.add(g);
      caixa(3, 0.5, 2, mat(0x8a5a38), 0, 0.25, 0, g);
      caixa(2.8, 0.16, 1.8, mat(0x5a3a22), 0, 0.55, 0, g);
      var flores = [], R = rng(x * 31 + z * 17);
      var coresFlor = [0xff5a8a, 0xffd24d, 0xff8a3d, 0xc084fc, 0xffffff];
      for (var i = 0; i < (Q.nivel === 'leve' ? 8 : 14); i++) {
        var fx = (R() - 0.5) * 2.4, fz = (R() - 0.5) * 1.4;
        var caule = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.55, 5), mat(0x2f9e44));
        caule.position.set(fx, 0.85, fz); g.add(caule);
        var flor = new T.Mesh(new T.SphereGeometry(0.17, 8, 6), mat(coresFlor[i % coresFlor.length]));
        flor.position.set(fx, 1.18, fz); flor.scale.setScalar(0.55); g.add(flor); flores.push(flor);
      }
      canteiros[chave] = { grupo: g, flores: flores, regado: false };
      colCaixas.push({ x: x, z: z, hx: 1.55, hz: 1.05 });
    }
    canteiro('canteiro1', LOCAIS.canteiro1.x, LOCAIS.canteiro1.z);
    canteiro('canteiro2', LOCAIS.canteiro2.x, LOCAIS.canteiro2.z);
    canteiro('canteiro3', LOCAIS.canteiro3.x, LOCAIS.canteiro3.z);
    canteiro('canteiroJardim', LOCAIS.canteiroJardim.x, LOCAIS.canteiroJardim.z);

    /* jardim cercado com portão (abre com pergunta na missão do jardim) */
    var portaoGrupo, portaoColisao = { x: -33, z: 14, hx: 0.35, hz: 1.7 };
    (function jardim() {
      var cercaMat = mat(0x2f9e44), posteMat = mat(0x8a5a38);
      function cerca(x, z, w, d) {
        caixa(w, 0.14, d, cercaMat, x, 1.15, z);
        caixa(w, 0.14, d, cercaMat, x, 0.55, z);
        var n = Math.max(2, Math.round(Math.max(w, d) / 1.6));
        for (var i = 0; i <= n; i++) {
          var t = i / n - 0.5;
          caixa(0.16, 1.35, 0.16, posteMat, x + (w > d ? t * w : 0), 0.67, z + (d >= w ? t * d : 0));
        }
        colCaixas.push({ x: x, z: z, hx: Math.max(w / 2, 0.2), hz: Math.max(d / 2, 0.2) });
      }
      cerca(-39, 5.8, 12.4, 0.25); cerca(-39, 22.2, 12.4, 0.25); cerca(-45.2, 14, 0.25, 16.4);
      cerca(-33, 9.1, 0.25, 6.6); cerca(-33, 18.9, 0.25, 6.6); /* lado da rua, com vão do portão */
      portaoGrupo = new T.Group(); portaoGrupo.position.set(-33, 0, 12.4); sc.add(portaoGrupo);
      caixa(0.14, 0.14, 3.2, mat(0xf59e0b), 0, 1.15, 1.6, portaoGrupo);
      caixa(0.14, 0.14, 3.2, mat(0xf59e0b), 0, 0.55, 1.6, portaoGrupo);
      for (var i = 0; i < 4; i++) caixa(0.13, 1.3, 0.13, mat(0xf59e0b), 0, 0.65, 0.25 + i * 0.9, portaoGrupo);
      var placa = spriteTexto('🌳 Jardim da Cidade', 'rgba(20,90,50,.95)', 6.4);
      placa.position.set(-32.6, 3.1, 14); sc.add(placa);
      colCaixas.push(portaoColisao);
    })();
    function aplicarPortao(aberto, animar) {
      save.portaoAberto = !!aberto;
      var idx = colCaixas.indexOf(portaoColisao);
      if (aberto && idx >= 0) colCaixas.splice(idx, 1);
      if (!aberto && idx < 0) colCaixas.push(portaoColisao);
      portaoGrupo.userData.alvo = aberto ? -1.85 : 0;
      if (!animar) portaoGrupo.rotation.y = portaoGrupo.userData.alvo;
    }

    /* árvores, postes, semáforo, lixeiras, placa da escola */
    function arvore(x, z, escala, grande) {
      var g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(escala || 1); sc.add(g);
      var tronco = new T.Mesh(new T.CylinderGeometry(0.24, 0.36, 2.2, 7), mat(0x7a4e22));
      tronco.position.y = 1.1; tronco.castShadow = Q.sombras; g.add(tronco);
      var verdes = [0x2f9e44, 0x40c057, 0x69db7c];
      [[0, 3.3, 0, 1.65], [-0.95, 2.6, 0.3, 1.1], [0.95, 2.7, -0.25, 1.15]].forEach(function (p, i) {
        var copa = new T.Mesh(new T.SphereGeometry(p[3], Q.nivel === 'leve' ? 8 : 12, 9), mat(verdes[i % 3]));
        copa.position.set(p[0], p[1], p[2]); copa.castShadow = Q.sombras; g.add(copa);
      });
      if (grande) for (var i = 0; i < 8; i++) { /* frutinhas */
        var fr = new T.Mesh(new T.SphereGeometry(0.16, 7, 6), mat(0xff5a5a));
        var a = i / 8 * 6.28; fr.position.set(Math.sin(a) * 1.5, 3 + Math.sin(i * 2.3) * 0.7, Math.cos(a) * 1.5); g.add(fr);
      }
      colCirculos.push({ x: x, z: z, r: 0.5 * (escala || 1) });
      return g;
    }
    (function arvores() {
      var R = rng(777), postas = 0, tentativas = 0;
      arvore(LOCAIS.arvoreGrande.x, LOCAIS.arvoreGrande.z, 1.55, true);
      arvore(-42, 19, 1.1); arvore(-36.5, 8, 1);
      while (postas < Q.arvores && tentativas++ < 300) {
        var x = (R() - 0.5) * 88, z = (R() - 0.5) * 88;
        var naRua = RUAS.some(function (p) { return Math.abs(x - p) < 6.4 || Math.abs(z - p) < 6.4; });
        var naPraca = distancia(x, z, 14, 14) < 10.5;
        var noJardim = x < -32 && z > 4 && z < 24;
        var emPredio = colCaixas.some(function (c) { return Math.abs(x - c.x) < c.hx + 1.4 && Math.abs(z - c.z) < c.hz + 1.4; });
        if (naRua || naPraca || noJardim || emPredio) continue;
        arvore(x, z, 0.85 + R() * 0.5); postas++;
      }
      /* árvores da praça nos cantos */
      [[7, 7.6], [21, 7.6], [7, 20.6], [21, 20.6]].forEach(function (p) { arvore(p[0], p[1], 1.05); });
    })();
    (function postes() {
      var posteMat = mat(0x475569), luzMat = mat(0xfff3b0, { emissive: corSRGB(0x8a6d1a) });
      RUAS.forEach(function (p) {
        [-38, -14, 14, 38].forEach(function (q) {
          [[p + 5.6, q], [q, p + 5.6]].forEach(function (pos) {
            var g = new T.Group(); g.position.set(pos[0], 0, pos[1]); sc.add(g);
            var haste = new T.Mesh(new T.CylinderGeometry(0.09, 0.12, 4.6, 6), posteMat);
            haste.position.y = 2.3; g.add(haste);
            var globo = new T.Mesh(new T.SphereGeometry(0.34, 10, 8), luzMat);
            globo.position.y = 4.75; g.add(globo);
            colCirculos.push({ x: pos[0], z: pos[1], r: 0.28 });
          });
        });
      });
    })();
    var semaforoLuzes = [];
    (function semaforo() {
      [[6.2, 6.2], [-6.2, -6.2]].forEach(function (p) {
        var g = new T.Group(); g.position.set(p[0], 0, p[1]); sc.add(g);
        var haste = new T.Mesh(new T.CylinderGeometry(0.1, 0.13, 4.4, 6), mat(0x334155));
        haste.position.y = 2.2; g.add(haste);
        caixa(0.62, 1.7, 0.5, mat(0x1e293b), 0, 4.6, 0, g);
        var luzes = [];
        [0xff4040, 0xffc93d, 0x2ee66b].forEach(function (cor, i) {
          var l = new T.Mesh(new T.SphereGeometry(0.19, 10, 8),
            new T.MeshBasicMaterial({ color: corSRGB(cor) }));
          l.position.set(0, 5.12 - i * 0.52, 0.28); g.add(l); luzes.push(l);
        });
        g.rotation.y = Math.atan2(-p[0], -p[1]);
        semaforoLuzes.push(luzes);
        colCirculos.push({ x: p[0], z: p[1], r: 0.3 });
      });
    })();
    function lixeira(x, z, cor, rotulo) {
      var g = new T.Group(); g.position.set(x, 0, z); sc.add(g);
      var corpo = new T.Mesh(new T.CylinderGeometry(0.55, 0.45, 1.25, 12), mat(cor));
      corpo.position.y = 0.62; corpo.castShadow = Q.sombras; g.add(corpo);
      var tampa = new T.Mesh(new T.CylinderGeometry(0.6, 0.6, 0.16, 12), mat(0x334155));
      tampa.position.y = 1.32; g.add(tampa);
      var sp = spriteTexto(rotulo, 'rgba(15,24,58,.9)', 2.6); sp.position.set(0, 2.15, 0); g.add(sp);
      colCirculos.push({ x: x, z: z, r: 0.72 });
      return g;
    }
    lixeira(LOCAIS.lixeiraAzul.x, LOCAIS.lixeiraAzul.z, 0x2563eb, '♻️ papel');
    lixeira(LOCAIS.lixeiraVermelha.x, LOCAIS.lixeiraVermelha.z, 0xdc2626, '♻️ plástico');
    var placaEscolaMesh;
    (function placa() {
      var g = new T.Group(); g.position.set(LOCAIS.placaEscola.x, 0, LOCAIS.placaEscola.z); sc.add(g);
      var haste = new T.Mesh(new T.CylinderGeometry(0.08, 0.1, 2.6, 6), mat(0x8a5a38));
      haste.position.y = 1.3; g.add(haste);
      placaEscolaMesh = new T.Group(); placaEscolaMesh.position.y = 2.7; placaEscolaMesh.rotation.z = 0.38; g.add(placaEscolaMesh);
      caixa(2.6, 1.05, 0.14, mat(0xf59e0b), 0, 0, 0, placaEscolaMesh);
      var sp = spriteTexto('🏫 Escola', 'rgba(180,83,9,.95)', 2.7); sp.position.set(0, 0, 0.12); placaEscolaMesh.add(sp);
      colCirculos.push({ x: LOCAIS.placaEscola.x, z: LOCAIS.placaEscola.z, r: 0.3 });
    })();

    /* itens da missão de reciclagem (aparecem quando são o objetivo) */
    function itemChao(x, z, cor, icone) {
      var g = new T.Group(); g.position.set(x, 0.35, z); sc.add(g);
      caixa(0.7, 0.5, 0.5, mat(cor), 0, 0, 0, g);
      var sp = spriteTexto(icone, 'rgba(15,24,58,.85)', 1.5); sp.position.y = 1; g.add(sp);
      g.visible = false; return g;
    }
    var itemPapel = itemChao(LOCAIS.papel.x, LOCAIS.papel.z, 0xf8fafc, '📰');
    var itemGarrafa = itemChao(LOCAIS.garrafa.x, LOCAIS.garrafa.z, 0x7fd4ff, '🧴');

    /* moedas espalhadas (pegar = responder pergunta) */
    var moedasRua = [];
    (function moedas() {
      var posicoes = [[0, 12], [0, -14], [12, 0], [-12, 0], [28, 14], [-28, -14], [14, 28], [-14, -28],
                      [6.2, 20], [-6.2, -20], [20, 6.2], [-20, -6.2]];
      var geo = new T.CylinderGeometry(0.55, 0.55, 0.14, 18);
      var material = mat(0xffd24d, { emissive: corSRGB(0x7a5a00) });
      posicoes.forEach(function (p, i) {
        var m = new T.Mesh(geo, material);
        m.rotation.x = Math.PI / 2; m.position.set(p[0], 1.05, p[1]); sc.add(m);
        moedasRua.push({ mesh: m, x: p[0], z: p[1], id: i, pega: false, fase: i * 0.7 });
      });
    })();

    /* ---------- boneco de blocos detalhado (membros articulados) ---------- */
    function texturaRosto(pele, cabelo) {
      return textura('rosto:' + pele + cabelo, 128, 128, function (g, s) {
        g.fillStyle = hexCss(pele); g.fillRect(0, 0, s, s);
        g.fillStyle = hexCss(cabelo); g.fillRect(0, 0, s, s * 0.2); /* franja */
        g.fillStyle = '#26221f';
        g.beginPath(); g.arc(s * 0.36, s * 0.46, s * 0.055, 0, 7); g.fill();
        g.beginPath(); g.arc(s * 0.64, s * 0.46, s * 0.055, 0, 7); g.fill();
        g.fillStyle = '#fff';
        g.beginPath(); g.arc(s * 0.375, s * 0.44, s * 0.02, 0, 7); g.fill();
        g.beginPath(); g.arc(s * 0.655, s * 0.44, s * 0.02, 0, 7); g.fill();
        g.strokeStyle = '#8a4a2a'; g.lineWidth = 5; g.lineCap = 'round';
        g.beginPath(); g.arc(s * 0.5, s * 0.6, s * 0.16, 0.25, Math.PI - 0.25); g.stroke(); /* sorriso */
        g.fillStyle = 'rgba(255,130,150,.55)';
        g.beginPath(); g.arc(s * 0.22, s * 0.62, s * 0.07, 0, 7); g.fill();
        g.beginPath(); g.arc(s * 0.78, s * 0.62, s * 0.07, 0, 7); g.fill();
      });
    }
    function criarBoneco(cores, escala) {
      var g = new T.Group();
      var peleM = mat(cores.pele), cabeloM = mat(cores.cabelo), roupaM = mat(cores.roupa), calcaM = mat(cores.calca || '#232c44');
      var rostoM = new T.MeshLambertMaterial({ map: texturaRosto(cores.pele, cores.cabelo) });
      var cabeca = new T.Mesh(new T.BoxGeometry(0.78, 0.74, 0.72),
        [peleM, peleM, cabeloM, peleM, rostoM, cabeloM]);
      cabeca.position.y = 2.02; cabeca.castShadow = Q.sombras; g.add(cabeca);
      caixa(0.86, 0.22, 0.8, cabeloM, 0, 2.46, -0.02, g); /* topo do cabelo */
      caixa(0.86, 0.5, 0.16, cabeloM, 0, 2.18, -0.36, g); /* cabelo atrás */
      var tronco = caixa(0.92, 1.02, 0.52, roupaM, 0, 1.14, 0, g);
      caixa(0.94, 0.2, 0.54, mat(0xffffff), 0, 0.72, 0, g); /* barra da camiseta */
      caixa(0.4, 0.4, 0.06, mat(0xffd24d), 0, 1.3, 0.28, g); /* estampa */
      function membro(x, y, material, comp, larg) {
        var pivo = new T.Group(); pivo.position.set(x, y, 0); g.add(pivo);
        caixa(larg, comp, larg, material, 0, -comp / 2, 0, pivo);
        return pivo;
      }
      var bracoL = membro(-0.62, 1.56, roupaM, 0.62, 0.3);
      var bracoR = membro(0.62, 1.56, roupaM, 0.62, 0.3);
      caixa(0.3, 0.34, 0.3, peleM, 0, -0.78, 0, bracoL); caixa(0.3, 0.34, 0.3, peleM, 0, -0.78, 0, bracoR); /* mãos */
      var pernaL = membro(-0.24, 0.66, calcaM, 0.52, 0.36);
      var pernaR = membro(0.24, 0.66, calcaM, 0.52, 0.36);
      caixa(0.38, 0.18, 0.58, mat(0xf8fafc), 0, -0.6, 0.08, pernaL); /* tênis */
      caixa(0.38, 0.18, 0.58, mat(0xf8fafc), 0, -0.6, 0.08, pernaR);
      caixa(0.39, 0.08, 0.59, mat(0xe11d48), 0, -0.5, 0.08, pernaL);
      caixa(0.39, 0.08, 0.59, mat(0xe11d48), 0, -0.5, 0.08, pernaR);
      if (escala) g.scale.setScalar(escala);
      return { grupo: g, cabeca: cabeca, tronco: tronco, bracoL: bracoL, bracoR: bracoR, pernaL: pernaL, pernaR: pernaR };
    }
    function animarBoneco(b, fase, intensidade, noAr) {
      var s = Math.sin(fase) * intensidade;
      if (noAr) {
        b.bracoL.rotation.x = -2.6; b.bracoR.rotation.x = -2.6;
        b.pernaL.rotation.x = 0.5; b.pernaR.rotation.x = -0.35;
      } else {
        b.bracoL.rotation.x = s; b.bracoR.rotation.x = -s;
        b.pernaL.rotation.x = -s * 1.1; b.pernaR.rotation.x = s * 1.1;
      }
      b.bracoL.rotation.z = 0.1; b.bracoR.rotation.z = -0.1;
    }

    /* jogador */
    var P = { x: LOCAIS.inicio.x, y: 0, z: LOCAIS.inicio.z, vy: 0, rot: Math.PI, fase: 0, noChao: true, puloBuffer: 0 };
    if (save.pos && isFinite(save.pos.x) && isFinite(save.pos.z)) {
      var ini = resolverColisoes(clamp(save.pos.x, -LIMITE, LIMITE), clamp(save.pos.z, -LIMITE, LIMITE), 0.55, colCaixas, colCirculos);
      P.x = ini.x; P.z = ini.z; if (isFinite(save.pos.rot)) P.rot = save.pos.rot;
    }
    var boneco = criarBoneco(av, 1); sc.add(boneco.grupo);
    var sombraBlob = new T.Mesh(new T.CircleGeometry(0.62, 18),
      new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: Q.sombras ? 0.16 : 0.3, depthWrite: false }));
    sombraBlob.rotation.x = -Math.PI / 2; sombraBlob.position.y = 0.08; sc.add(sombraBlob);
    var caixaEntrega = caixa(0.62, 0.5, 0.45, mat(0xd9a05b), 0, 1.05, 0.55, boneco.grupo);
    caixaEntrega.visible = false;

    /* moradores simpáticos andando pelas calçadas (voltas retangulares) */
    var moradores = [];
    (function criarMoradores() {
      var definicoes = [
        { nome: 'Lia', cores: { pele: '#8d5524', cabelo: '#1c1210', roupa: '#e11d48', calca: '#f8fafc' },
          volta: [[7, 7], [21, 7], [21, 21], [7, 21]], vel: 1.5 },
        { nome: 'Theo', cores: { pele: '#f2c79b', cabelo: '#6b4423', roupa: '#16a34a', calca: '#334155' },
          volta: [[7, -33.6], [21, -33.6], [21, -22.4], [7, -22.4]], vel: 1.7 },
        { nome: 'Dona Rosa', cores: { pele: '#c68642', cabelo: '#e5e7eb', roupa: '#9333ea', calca: '#7c3aed' },
          volta: null, parado: [LOCAIS.donaRosa.x, LOCAIS.donaRosa.z], vel: 0 },
        { nome: 'Bento', cores: { pele: '#ffdbac', cabelo: '#b45309', roupa: '#f59e0b', calca: '#1d4ed8' },
          volta: [[-21, -22.4], [-7, -22.4], [-7, -33.6], [-21, -33.6]], vel: 1.9 },
        { nome: 'Malu', cores: { pele: '#8d5524', cabelo: '#26221f', roupa: '#0891b2', calca: '#f472b6' },
          volta: [[-21, 22.4], [-7, 22.4], [-7, 33.6], [-21, 33.6]], vel: 1.6 },
        { nome: 'Caio', cores: { pele: '#f2c79b', cabelo: '#26221f', roupa: '#2563eb', calca: '#f8fafc' },
          volta: [[33.6, 7], [33.6, 21], [22.4, 21], [22.4, 7]], vel: 1.8 }
      ];
      definicoes.slice(0, Q.moradores).forEach(function (def, i) {
        var b = criarBoneco(def.cores, def.nome === 'Dona Rosa' ? 0.94 : 0.97);
        sc.add(b.grupo);
        var rotulo = spriteTexto(def.nome, 'rgba(15,24,58,.75)', 2.2);
        rotulo.position.y = 3.15; b.grupo.add(rotulo);
        var inicio = def.parado || def.volta[0];
        moradores.push({ nome: def.nome, boneco: b, volta: def.volta, alvo: 1, vel: def.vel,
          x: inicio[0], z: inicio[1], desvioX: 0, desvioZ: 0, fase: i * 1.7, rot: Math.PI, parado: !!def.parado });
      });
    })();
    function morador(nome) {
      for (var i = 0; i < moradores.length; i++) if (moradores[i].nome === nome) return moradores[i];
      return null;
    }

    /* carrinho dirigível (devagar e seguro) */
    var CAR = { x: LOCAIS.carro.x, z: LOCAIS.carro.z, rot: Math.PI, vel: 0, dentro: false };
    if (save.carro && isFinite(save.carro.x) && isFinite(save.carro.z)) {
      var pc = resolverColisoes(clamp(save.carro.x, -LIMITE, LIMITE), clamp(save.carro.z, -LIMITE, LIMITE), 1.25, colCaixas, colCirculos);
      CAR.x = pc.x; CAR.z = pc.z; if (isFinite(save.carro.rot)) CAR.rot = save.carro.rot;
    }
    var carroGrupo = new T.Group(); sc.add(carroGrupo);
    var rodas = [], volante;
    (function montarCarro() {
      var corpoM = mat(0x2563eb), detalheM = mat(0xf8fafc);
      caixa(2.1, 0.72, 3.9, corpoM, 0, 0.72, 0, carroGrupo);               /* carroceria */
      caixa(2.16, 0.3, 3.96, detalheM, 0, 0.42, 0, carroGrupo);            /* faixa */
      caixa(1.9, 0.55, 1.1, corpoM, 0, 1.05, 1.55, carroGrupo);            /* capô */
      var vidroM = mat(0x9fd8f5, { emissive: corSRGB(0x1a3a55), transparent: true, opacity: 0.92 });
      caixa(1.85, 0.95, 1.9, vidroM, 0, 1.55, -0.25, carroGrupo);          /* cabine de vidro */
      caixa(2.0, 0.18, 2.1, corpoM, 0, 2.1, -0.25, carroGrupo);            /* teto */
      caixa(0.5, 0.34, 0.16, mat(0xfff3b0, { emissive: corSRGB(0x8a6d1a) }), -0.68, 0.88, 1.99, carroGrupo); /* faróis */
      caixa(0.5, 0.34, 0.16, mat(0xfff3b0, { emissive: corSRGB(0x8a6d1a) }), 0.68, 0.88, 1.99, carroGrupo);
      caixa(0.5, 0.3, 0.16, mat(0xff5a5a, { emissive: corSRGB(0x6d0f0f) }), -0.68, 0.88, -1.99, carroGrupo);
      caixa(0.5, 0.3, 0.16, mat(0xff5a5a, { emissive: corSRGB(0x6d0f0f) }), 0.68, 0.88, -1.99, carroGrupo);
      caixa(0.9, 0.42, 0.1, detalheM, 0, 0.62, 2.0, carroGrupo);           /* placa */
      var placa = spriteTexto('CIDADE', 'rgba(15,24,58,.9)', 1.5); placa.position.set(0, 0.62, 2.12); carroGrupo.add(placa);
      volante = new T.Mesh(new T.TorusGeometry(0.34, 0.07, 8, 18), mat(0x1e293b));
      volante.position.set(-0.45, 1.45, 0.62); volante.rotation.x = -0.5; carroGrupo.add(volante);
      var rodaGeo = new T.CylinderGeometry(0.46, 0.46, 0.36, 16);
      [[-1.02, 1.3], [1.02, 1.3], [-1.02, -1.3], [1.02, -1.3]].forEach(function (p) {
        var roda = new T.Mesh(rodaGeo, mat(0x1e293b));
        roda.rotation.z = Math.PI / 2; roda.position.set(p[0], 0.46, p[1]);
        roda.castShadow = Q.sombras; carroGrupo.add(roda); rodas.push(roda);
        var calota = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.4, 12), mat(0xd8dde3));
        calota.rotation.z = Math.PI / 2; calota.position.copy(roda.position); carroGrupo.add(calota); rodas.push(calota);
      });
    })();

    /* marcador do objetivo: anel + cone pulando + feixe de luz */
    var marcador = new T.Group(); sc.add(marcador);
    var marcAnel = new T.Mesh(new T.RingGeometry(1.05, 1.35, 28),
      new T.MeshBasicMaterial({ color: corSRGB(0xffd24d), transparent: true, opacity: 0.95, side: T.DoubleSide, depthWrite: false }));
    marcAnel.rotation.x = -Math.PI / 2; marcAnel.position.y = 0.12; marcador.add(marcAnel);
    var marcCone = new T.Mesh(new T.ConeGeometry(0.62, 1.25, 4),
      new T.MeshBasicMaterial({ color: corSRGB(0xffd24d) }));
    marcCone.rotation.x = Math.PI; marcCone.position.y = 3.6; marcador.add(marcCone);
    var marcFeixe = new T.Mesh(new T.CylinderGeometry(0.85, 0.85, 16, 14, 1, true),
      new T.MeshBasicMaterial({ color: corSRGB(0xffd24d), transparent: true, opacity: 0.14, side: T.DoubleSide, depthWrite: false }));
    marcFeixe.position.y = 8; marcador.add(marcFeixe);

    /* partículas de comemoração */
    var particulas = [], partIdx = 0;
    (function criarParticulas() {
      var geo = new T.BoxGeometry(0.2, 0.2, 0.2);
      var cores = [0xff5a5a, 0xffd24d, 0x4dd86e, 0x3db8ff, 0xff6ee0];
      for (var i = 0; i < Q.particulas; i++) {
        var m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: corSRGB(cores[i % cores.length]), transparent: true, opacity: 0 }));
        m.visible = false; sc.add(m);
        particulas.push({ m: m, vida: 0, vx: 0, vy: 0, vz: 0, vr: 0, cor: cores[i % cores.length] });
      }
    })();
    function explodir(x, y, z, n) {
      for (var i = 0; i < n; i++) {
        var p = particulas[partIdx++ % particulas.length], a = Math.random() * 6.28, v = 2 + Math.random() * 4.5;
        p.vida = 1; p.vx = Math.cos(a) * v; p.vz = Math.sin(a) * v; p.vy = 5 + Math.random() * 5.5; p.vr = (Math.random() - 0.5) * 12;
        p.m.material.color.copy(corSRGB(p.cor));
        p.m.position.set(x, y, z); p.m.visible = true; p.m.material.opacity = 1;
      }
    }
    /* gotinhas ao regar */
    function regarEfeito(x, z) {
      for (var i = 0; i < (Q.nivel === 'leve' ? 8 : 16); i++) {
        var p = particulas[partIdx++ % particulas.length];
        p.vida = 0.8; p.vx = (Math.random() - 0.5) * 2.4; p.vz = (Math.random() - 0.5) * 2.4; p.vy = 3.4 + Math.random() * 2; p.vr = 4;
        p.m.material.color.copy(corSRGB(0x3db8ff));
        p.m.position.set(x, 1.9, z); p.m.visible = true; p.m.material.opacity = 0.95;
      }
    }

    /* ---------- estado do jogo ---------- */
    var G = { t: 0, comecou: false, pausado: true, pergunta: null, carregando: false, avisoCarro: 0, salvarEm: 0 };
    aplicarPortao(!!save.portaoAberto, false);
    function missaoAtual() { return MISSOES[clamp(save.missao, 0, MISSOES.length - 1)]; }
    function etapaAtual() { var m = missaoAtual(); return m.etapas[clamp(save.etapa, 0, m.etapas.length - 1)]; }
    function posObjetivo() {
      var e = etapaAtual();
      if (e.local === 'lia' || e.local === 'theo') {
        var m = morador(e.local === 'lia' ? 'Lia' : 'Theo');
        if (m) return { x: m.x, z: m.z, nome: m.nome };
      }
      var l = LOCAIS[e.local] || LOCAIS.praca;
      return { x: l.x, z: l.z, nome: l.nome };
    }
    function discAtual() {
      for (var i = 0; i < DISCIPLINAS.length; i++) if (DISCIPLINAS[i].id === save.disc) return DISCIPLINAS[i];
      return DISCIPLINAS[0];
    }
    function atualizarItens() {
      var e = etapaAtual();
      itemPapel.visible = e.local === 'papel';
      itemGarrafa.visible = e.local === 'garrafa';
      caixaEntrega.visible = e.tipo === 'entregar';
      Object.keys(canteiros).forEach(function (k) {
        var c = canteiros[k];
        c.flores.forEach(function (f) { f.scale.setScalar(c.regado ? 1.15 : 0.55); });
      });
      placaEscolaMesh.rotation.z = save.feitas > 0 && (save.ciclo > 0 || save.missao > 4 || (save.missao === 4 && save.etapa > 1)) ? 0 : 0.38;
    }
    function atualizarHud() {
      var d = discAtual(), m = missaoAtual(), e = etapaAtual(), obj = posObjetivo();
      var px = CAR.dentro ? CAR.x : P.x, pz = CAR.dentro ? CAR.z : P.z;
      var dist = Math.round(distancia(px, pz, obj.x, obj.z));
      hudEl.innerHTML =
        '<span>🪙 ' + save.moedas + '</span>' +
        '<span>' + d.icone + ' ' + d.nome + ' · ' + save.serie + 'º ano</span>' +
        '<span>⭐ ' + save.feitas + ' missões</span>' +
        (CAR.dentro ? '<span>🚗 ' + Math.round(Math.abs(CAR.vel) * 3.6) + ' km/h</span>' : '');
      missaoEl.innerHTML =
        '<b><span class="cid-seta" id="cidSeta">⬆️</span>' + m.icone + ' ' + m.titulo + '</b>' +
        '<small>' + e.texto + ' · ' + dist + ' m' +
        (save.ciclo > 0 ? ' · volta ' + (save.ciclo + 1) : '') + '</small>';
    }
    function guardarPosicao() {
      save.pos = { x: Math.round(P.x * 10) / 10, z: Math.round(P.z * 10) / 10, rot: Math.round(P.rot * 100) / 100 };
      save.carro = { x: Math.round(CAR.x * 10) / 10, z: Math.round(CAR.z * 10) / 10, rot: Math.round(CAR.rot * 100) / 100 };
      salvar();
    }
    function ganharMoedas(n, motivo) {
      save.moedas += n;
      try { if (api.gain) api.gain(n, 1); } catch (e) {}
      somMoeda();
      if (motivo) toast('🪙 +' + n + ' moedas\n' + motivo, 2000);
    }

    /* ---------- pergunta embaixo (banco existente + reserva) ---------- */
    var CORES_ALT = ['#e11d48', '#2563eb', '#16a34a', '#d97706'];
    function novaPergunta() {
      var nivel = nivelDaSerie(save.serie), q = null;
      try {
        if (QZ && QZ.pergunta) q = QZ.pergunta(save.disc, nivel, null, clamp(save.serie, 6, 12));
      } catch (e) { q = null; }
      var norm = normalizarPergunta(q);
      if (!norm) norm = normalizarPergunta(perguntaReserva(save.disc, save.serie));
      return norm;
    }
    /* Pede uma pergunta; acertar executa aoAcertar() e dá as moedas da ação.
       Errar mostra a dica e deixa tentar de novo na mesma pergunta. */
    function pedirPergunta(titulo, moedas, aoAcertar) {
      if (G.pergunta || fechado) return;
      var p = novaPergunta();
      if (!p) { aoAcertar(); return; } /* nunca trava o jogo */
      G.pergunta = { dados: p, moedas: moedas, aoAcertar: aoAcertar, tentativas: 0 };
      var d = discAtual();
      perguntaEl.innerHTML =
        '<div class="tit">' + titulo + ' · ' + d.icone + ' ' + d.nome + ' ' + save.serie + 'º ano · vale 🪙 ' + moedas + '</div>' +
        '<div class="q"></div><div class="alts"></div><div class="dica"></div>' +
        '<button type="button" class="depois">Agora não, voltar para a cidade</button>';
      perguntaEl.querySelector('.q').textContent = p.q;
      var caixa = perguntaEl.querySelector('.alts');
      p.alts.forEach(function (alt, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.style.background = CORES_ALT[i % CORES_ALT.length];
        b.textContent = ['🅰 ', '🅱 ', '🅲 ', '🅳 '][i] + alt;
        b.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); responder(i, b); });
        caixa.appendChild(b);
      });
      perguntaEl.querySelector('.depois').addEventListener('click', function () { fecharPergunta(); });
      perguntaEl.classList.add('on');
      promptEl.classList.remove('on');
      som(659, 0.12, 'triangle', 0.05);
    }
    function fecharPergunta() { perguntaEl.classList.remove('on'); G.pergunta = null; }
    function responder(i, botao) {
      if (!G.pergunta) return;
      var p = G.pergunta.dados, certa = i === p.certa;
      try { if (api.log) api.log(p.bruto || p, certa, 1); } catch (e) {}
      if (certa) {
        var moedas = G.pergunta.moedas, aoAcertar = G.pergunta.aoAcertar;
        save.acertos++;
        fecharPergunta();
        somSucesso();
        ganharMoedas(moedas, p.e || 'Resposta certa!');
        aoAcertar();
        atualizarHud();
      } else {
        save.erros++; G.pergunta.tentativas++;
        if (botao) botao.disabled = true;
        var dica = perguntaEl.querySelector('.dica');
        if (dica) dica.textContent = '💡 Quase! ' + (p.e || 'Pense com calma e tente outra alternativa.') + ' Você consegue!';
        som(330, 0.18, 'sine', 0.04, 440);
        salvar();
      }
    }

    /* ---------- ações da cidade (todas pedem pergunta) ---------- */
    function concluirEtapa() {
      var avanco = avancarProgresso(save);
      save.missao = avanco.missao; save.etapa = avanco.etapa; save.ciclo = avanco.ciclo;
      if (avanco.completouMissao) {
        save.feitas++;
        Object.keys(canteiros).forEach(function (k) { canteiros[k].regado = false; });
        explodir(P.x, P.y + 2.6, P.z, Q.particulas);
        try { if (ROOT.EduFX && EduFX.celebrate) EduFX.celebrate(); } catch (e) {}
        if (avanco.completouCiclo) {
          ganharMoedas(BONUS_CICLO, 'Você completou todas as missões da cidade! 🏆');
          toast('🏆 Cidade feliz!\nTodas as missões completas! Novas missões a caminho…', 3200);
        } else {
          ganharMoedas(BONUS_MISSAO, 'Missão completa! Próxima: ' + missaoAtual().titulo);
        }
      }
      atualizarItens(); atualizarHud(); guardarPosicao();
    }
    function fazerEtapa() {
      var e = etapaAtual(), obj = posObjetivo();
      pedirPergunta(e.acao, e.moedas, function () {
        if (e.tipo === 'regar') {
          if (canteiros[e.local]) canteiros[e.local].regado = true;
          regarEfeito(obj.x, obj.z);
          toast('💧 Plantinhas regadas e felizes!', 1600);
        } else if (e.tipo === 'portao') {
          aplicarPortao(true, true);
          toast('🌳 Portão aberto! Bem-vindo ao jardim!', 2000);
        } else if (e.tipo === 'consertar') {
          placaEscolaMesh.rotation.z = 0;
          toast('🔧 Placa consertada!', 1600);
        } else if (e.tipo === 'reciclar') {
          explodir(obj.x, 1.8, obj.z, Math.round(Q.particulas / 2));
          toast('♻️ Reciclado do jeito certo!', 1600);
        } else if (e.tipo === 'entregar') {
          explodir(obj.x, 2.4, obj.z, Math.round(Q.particulas / 2));
          toast('💛 Entrega feita! Obrigado!', 1800);
        } else if (e.tipo === 'ajudar') {
          explodir(obj.x, 2.4, obj.z, Math.round(Q.particulas / 2));
          toast('💛 Que gentileza!', 1600);
        } else {
          toast('📦 Pegou! Siga a seta amarela.', 1600);
        }
        concluirEtapa();
      });
    }
    function entrarCarro() {
      pedirPergunta('Entrar no carrinho 🚗', 8, function () {
        CAR.dentro = true; CAR.vel = 0;
        boneco.grupo.visible = false; sombraBlob.visible = false;
        motorLiga();
        toast('🚗 Dirija devagar e com segurança!\nW acelera · S freia · A/D vira · F sai', 2800);
        atualizarHud();
      });
    }
    function sairCarro() {
      CAR.dentro = false; CAR.vel = 0;
      motorDesliga();
      var lado = resolverColisoes(CAR.x + Math.cos(CAR.rot) * 2.1, CAR.z - Math.sin(CAR.rot) * 2.1, 0.55, colCaixas, colCirculos);
      P.x = lado.x; P.z = lado.z; P.y = 0; P.vy = 0; P.rot = CAR.rot;
      boneco.grupo.visible = true; sombraBlob.visible = true;
      som(520, 0.1, 'triangle', 0.04, 780);
      guardarPosicao(); atualizarHud();
    }
    function pegarMoeda(moeda) {
      pedirPergunta('Pegar a moeda 🪙', MOEDA_RUA, function () {
        moeda.pega = true; moeda.mesh.visible = false;
        explodir(moeda.x, 1.4, moeda.z, 10);
        setTimeout(function () { if (!fechado) { moeda.pega = false; moeda.mesh.visible = true; } }, 45000);
        guardarPosicao();
      });
    }

    /* O que dá para fazer agora? (objetivo, carro, moeda — o mais perto) */
    function interacaoAtual() {
      if (!G.comecou || G.pausado || G.pergunta) return null;
      var px = CAR.dentro ? CAR.x : P.x, pz = CAR.dentro ? CAR.z : P.z;
      var obj = posObjetivo(), e = etapaAtual();
      var dObj = distancia(px, pz, obj.x, obj.z);
      if (dObj < 3.4) return { tipo: 'etapa', rotulo: (isTouch ? '👆 ' : '⌨️ E · ') + e.acao, fazer: fazerEtapa, dist: dObj };
      if (CAR.dentro) return { tipo: 'sair', rotulo: (isTouch ? '👆 ' : '⌨️ F · ') + 'Sair do carrinho', fazer: sairCarro, dist: 0 };
      var dCarro = distancia(P.x, P.z, CAR.x, CAR.z);
      if (dCarro < 3.6) return { tipo: 'carro', rotulo: (isTouch ? '👆 ' : '⌨️ F · ') + 'Entrar no carrinho 🚗', fazer: entrarCarro, dist: dCarro };
      for (var i = 0; i < moedasRua.length; i++) {
        var m = moedasRua[i];
        if (!m.pega && distancia(P.x, P.z, m.x, m.z) < 2.1) {
          return { tipo: 'moeda', rotulo: (isTouch ? '👆 ' : '⌨️ E · ') + 'Pegar a moeda 🪙',
                   fazer: (function (mm) { return function () { pegarMoeda(mm); }; })(m), dist: 2 };
        }
      }
      return null;
    }
    function interagir() {
      var it = interacaoAtual();
      if (it) it.fazer();
    }
    promptEl.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); interagir(); });

    /* ---------- tela de seleção de disciplina e série ---------- */
    var menuEl = null;
    function abrirSelecao(primeiraVez) {
      if (menuEl) return;
      G.pausado = true;
      motorDesliga();
      fecharPergunta();
      menuEl = document.createElement('div'); menuEl.className = 'cid-menu';
      var avatarHtml = '';
      try { if (ROOT.EduFX && EduFX.avatarSVG) avatarHtml = EduFX.avatarSVG(76); } catch (e) {}
      var m = missaoAtual();
      menuEl.innerHTML =
        '<div class="box">' + avatarHtml +
        '<h2>🏙️ Cidade das Missões</h2>' +
        '<p>Explore a cidade, dirija o carrinho com segurança e cumpra missões do bem:<br>' +
        'entregas 🥖 · reciclagem ♻️ · regar plantas 💧 · ajudar moradores 💛<br>' +
        'Para agir, responda uma pergunta da matéria escolhida. Sem pressa e sem violência!</p>' +
        '<h3>1 · Escolha a disciplina</h3><div class="cid-chips" data-disc></div>' +
        '<h3>2 · Escolha a série</h3><div class="cid-chips" data-serie></div>' +
        '<p data-resumo></p>' +
        '<button type="button" class="cid-jogar">' + (primeiraVez && save.feitas === 0 && save.etapa === 0 && save.missao === 0 ? '▶ Começar a jogar' : '▶ Continuar: ' + m.icone + ' ' + m.titulo) + '</button>' +
        '<p style="font-size:13px;opacity:.9">' +
        (isTouch ? 'Joystick para andar · AÇÃO para interagir · PULAR · arraste para girar a câmera'
                 : 'WASD/setas andar · Shift correr · Espaço pular · E interagir · F carro · arraste o mouse para a câmera') +
        '</p></div>';
      wrap.appendChild(menuEl);
      var caixaDisc = menuEl.querySelector('[data-disc]'), caixaSerie = menuEl.querySelector('[data-serie]');
      var resumo = menuEl.querySelector('[data-resumo]');
      function pintarSelecao() {
        caixaDisc.innerHTML = ''; caixaSerie.innerHTML = '';
        DISCIPLINAS.forEach(function (d) {
          var b = document.createElement('button'); b.type = 'button';
          b.textContent = d.icone + ' ' + d.nome;
          if (d.id === save.disc) { b.className = 'sel'; b.style.background = d.cor; }
          b.addEventListener('click', function () { save.disc = d.id; salvar(); pintarSelecao(); som(880, 0.08, 'triangle', 0.04); });
          caixaDisc.appendChild(b);
        });
        SERIES.forEach(function (s) {
          var b = document.createElement('button'); b.type = 'button';
          b.textContent = nomeSerie(s);
          if (s === save.serie) b.className = 'sel';
          b.addEventListener('click', function () { save.serie = s; salvar(); pintarSelecao(); som(880, 0.08, 'triangle', 0.04); });
          caixaSerie.appendChild(b);
        });
        var d = discAtual();
        resumo.innerHTML = 'Você vai responder perguntas de <b>' + d.icone + ' ' + d.nome + '</b> do <b>' + save.serie + 'º ano</b>' +
          (save.moedas ? ' · 🪙 ' + save.moedas + ' moedas guardadas' : '');
        atualizarHud();
      }
      pintarSelecao();
      menuEl.querySelector('.cid-jogar').addEventListener('click', function () {
        salvar();
        if (menuEl && menuEl.parentNode) menuEl.parentNode.removeChild(menuEl);
        menuEl = null;
        G.comecou = true; G.pausado = false;
        if (CAR.dentro) motorLiga();
        atualizarItens(); atualizarHud();
        toast(missaoAtual().icone + ' ' + missaoAtual().titulo + '\n' + etapaAtual().texto, 2800);
        somSucesso();
        try { if (api.say) api.say('Cidade das Missões: siga a seta amarela!', 2200); } catch (e) {}
      });
    }
    trocarEl.addEventListener('click', function () { abrirSelecao(false); });

    /* ---------- controles: teclado, joystick, botões, câmera ---------- */
    var teclas = {}, joy = { x: 0, y: 0 }, correrToque = false;
    function kd(e) {
      var k = e.key;
      if (k === 'Escape') { fechar(); return; }
      var kl = k.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', 'shift'].indexOf(kl) >= 0 || k === ' ') {
        teclas[kl === ' ' ? ' ' : kl] = true;
        if (k === ' ' || /^Arrow/.test(k)) e.preventDefault();
        if (k === ' ' && !e.repeat) P.puloBuffer = 0.13;
      }
      if ((kl === 'e' || kl === 'f') && !e.repeat && !menuEl) interagir();
    }
    function ku(e) { teclas[e.key.toLowerCase()] = false; if (e.key === ' ') teclas[' '] = false; }
    ROOT.addEventListener('keydown', kd); ROOT.addEventListener('keyup', ku);

    var joyEl = document.createElement('div'); joyEl.className = 'cid-joy'; joyEl.innerHTML = '<i></i>'; wrap.appendChild(joyEl);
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

    var btnsEl = document.createElement('div'); btnsEl.className = 'cid-btns'; wrap.appendChild(btnsEl);
    function botaoToque(classe, rotulo, aoApertar) {
      var b = document.createElement('button'); b.type = 'button'; b.className = classe; b.textContent = rotulo;
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); aoApertar(b); });
      btnsEl.appendChild(b); return b;
    }
    botaoToque('cid-correr', '🏃 CORRER', function (b) {
      correrToque = !correrToque;
      b.style.background = correrToque ? 'rgba(22,163,74,.9)' : 'rgba(15,24,58,.85)';
    });
    botaoToque('cid-pular', 'PULAR', function () { P.puloBuffer = 0.13; });
    botaoToque('cid-acao', 'AÇÃO', function () { interagir(); });

    var camYaw = P.rot, camDist = 11.5, camAlt = 6.8;
    var camPos = new T.Vector3(P.x - Math.sin(camYaw) * camDist, camAlt, P.z - Math.cos(camYaw) * camDist);
    var arrasto = null, ultimoArrasto = 0;
    function pDown(e) { if (e.target === ren.domElement) arrasto = { id: e.pointerId, x: e.clientX, y: e.clientY }; }
    function pMove(e) {
      if (!arrasto || e.pointerId !== arrasto.id) return;
      camYaw -= (e.clientX - arrasto.x) * 0.007;
      camAlt = clamp(camAlt + (e.clientY - arrasto.y) * 0.035, 3.4, 13);
      arrasto.x = e.clientX; arrasto.y = e.clientY; ultimoArrasto = performance.now();
    }
    function pUp(e) { if (arrasto && e.pointerId === arrasto.id) arrasto = null; }
    wrap.addEventListener('pointerdown', pDown);
    ROOT.addEventListener('pointermove', pMove);
    ROOT.addEventListener('pointerup', pUp);
    function roda(e) { camDist = clamp(camDist + (e.deltaY > 0 ? 1 : -1), 7, 18); }
    wrap.addEventListener('wheel', roda, { passive: true });
    function semMenu(e) { e.preventDefault(); }
    wrap.addEventListener('contextmenu', semMenu);

    /* fechar (✕ / Esc): cancela RAF/listeners, salva e avisa o RobIox */
    if (K && K.btnFechar) K.btnFechar(wrap, fechar);
    else {
      var bx = document.createElement('button'); bx.type = 'button'; bx.textContent = '✕';
      bx.style.cssText = 'position:absolute;top:10px;right:10px;z-index:60;width:46px;height:46px;border-radius:50%;border:2px solid rgba(255,255,255,.4);background:rgba(0,0,0,.55);color:#fff;font-size:22px;font-weight:900;cursor:pointer';
      bx.addEventListener('click', fechar); wrap.appendChild(bx);
    }
    var raf = 0;
    function fechar() {
      if (fechado) return; fechado = true;
      motorDesliga();
      if (G.comecou) guardarPosicao(); else salvar();
      cancelAnimationFrame(raf);
      ROOT.removeEventListener('resize', resize);
      ROOT.removeEventListener('keydown', kd); ROOT.removeEventListener('keyup', ku);
      ROOT.removeEventListener('pointermove', pMove); ROOT.removeEventListener('pointerup', pUp);
      try { ren.dispose(); if (ren.forceContextLoss) ren.forceContextLoss(); } catch (e) {}
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      if (api.onClose) api.onClose();
    }
    wrap.__O = {
      pausar: function (b) { G.pausado = !!b || !!menuEl; if (G.pausado) motorDesliga(); else if (CAR.dentro) motorLiga(); },
      estaPausado: function () { return !!(G.pausado || menuEl); }
    };

    function girarPara(atual, alvo, maxPasso) {
      var d = alvo - atual;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      return atual + clamp(d, -maxPasso, maxPasso);
    }

    /* ---------- passo do mundo ---------- */
    function passo(dt) {
      G.t += dt;
      var jogando = G.comecou && !G.pausado && !menuEl;
      var obj = posObjetivo();

      /* ambiente: nuvens, fonte, semáforo, portão, moedas, partículas */
      nuvens.forEach(function (n) { n.position.x += dt * 1.1; if (n.position.x > 190) n.position.x = -190; });
      if (fonteAgua) {
        var pulso = 1 + Math.sin(G.t * 2.4) * 0.03;
        fonteAgua.scale.set(pulso, pulso, 1);
        if (fonteAgua.userData.topo) fonteAgua.userData.topo.position.y = 2.8 + Math.sin(G.t * 3) * 0.09;
      }
      var faseSem = G.t % 9, acesa = faseSem < 4 ? 2 : faseSem < 5.5 ? 1 : 0;
      semaforoLuzes.forEach(function (luzes) {
        luzes.forEach(function (l, i) {
          var cores = [0xff4040, 0xffc93d, 0x2ee66b], apagadas = [0x5a1a1a, 0x5a4a1a, 0x1a4a2a];
          l.material.color.copy(corSRGB(i === acesa ? cores[i] : apagadas[i]));
        });
      });
      if (portaoGrupo.userData.alvo != null) {
        portaoGrupo.rotation.y += (portaoGrupo.userData.alvo - portaoGrupo.rotation.y) * Math.min(1, dt * 3.2);
      }
      moedasRua.forEach(function (m) {
        if (m.pega) return;
        m.mesh.rotation.y += dt * 2.6;
        m.mesh.position.y = 1.05 + Math.sin(G.t * 2.6 + m.fase) * 0.16;
      });
      particulas.forEach(function (p) {
        if (p.vida <= 0) return;
        p.vida -= dt * 0.8; p.vy -= 11 * dt;
        p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt;
        p.m.rotation.x += p.vr * dt; p.m.rotation.y += p.vr * dt;
        p.m.material.opacity = Math.max(0, p.vida);
        if (p.vida <= 0) p.m.visible = false;
      });

      /* moradores: andam pela calçada e desviam do carrinho (ninguém se machuca) */
      moradores.forEach(function (m) {
        var andando = 0;
        if (!m.parado && m.volta) {
          var alvo = m.volta[m.alvo];
          var dx = alvo[0] - m.x, dz = alvo[1] - m.z, d = Math.hypot(dx, dz);
          if (d < 0.5) { m.alvo = (m.alvo + 1) % m.volta.length; }
          else {
            var vx = dx / d * m.vel, vz = dz / d * m.vel;
            /* desvia do carro e do jogador */
            [[CAR.x, CAR.z, CAR.dentro && Math.abs(CAR.vel) > 0.4 ? 5.5 : 2.6], [P.x, P.z, 1.7]].forEach(function (perto) {
              var ddx = m.x - perto[0], ddz = m.z - perto[1], dd = Math.hypot(ddx, ddz);
              if (dd > 0.01 && dd < perto[2]) { vx += ddx / dd * 2.4; vz += ddz / dd * 2.4; }
            });
            var novo = resolverColisoes(m.x + vx * dt, m.z + vz * dt, 0.45, colCaixas, colCirculos);
            andando = Math.hypot(novo.x - m.x, novo.z - m.z) / Math.max(dt, 0.001);
            if (andando > 0.15) m.rot = girarPara(m.rot, Math.atan2(vx, vz), dt * 6);
            m.x = novo.x; m.z = novo.z;
          }
        } else if (distancia(m.x, m.z, P.x, P.z) < 6) {
          m.rot = girarPara(m.rot, Math.atan2(P.x - m.x, P.z - m.z), dt * 3);
        }
        m.fase += dt * (2 + andando * 3.4);
        m.boneco.grupo.position.set(m.x, andando > 0.15 ? Math.abs(Math.sin(m.fase)) * 0.07 : Math.sin(G.t * 1.8 + m.fase) * 0.02, m.z);
        m.boneco.grupo.rotation.y = m.rot;
        animarBoneco(m.boneco, m.fase, andando > 0.15 ? 0.62 : 0.06, false);
      });

      if (jogando && !G.pergunta) {
        if (CAR.dentro) {
          /* dirigir: WASD/setas ou joystick, devagar e seguro */
          var acel = 0, dir = 0;
          if (teclas['w'] || teclas['arrowup']) acel += 1;
          if (teclas['s'] || teclas['arrowdown']) acel -= 1;
          if (teclas['a'] || teclas['arrowleft']) dir += 1;
          if (teclas['d'] || teclas['arrowright']) dir -= 1;
          if (Math.abs(joy.y) > 0.12) acel = clamp(-joy.y, -1, 1);
          if (Math.abs(joy.x) > 0.12) dir = clamp(-joy.x, -1, 1);
          var antes = CAR.vel;
          var passoC = passoCarro(CAR, { acel: acel, dir: dir }, dt);
          var resolvido = resolverColisoes(passoC.x, passoC.z, 1.3, colCaixas, colCirculos);
          CAR.x = resolvido.x; CAR.z = resolvido.z; CAR.rot = passoC.rot; CAR.vel = passoC.vel;
          if (resolvido.bateu && Math.abs(antes) > 1.2) {
            CAR.vel = 0;
            if (G.t - G.avisoCarro > 3.5) { G.avisoCarro = G.t; toast('💛 Ops! Pare com carinho.\nSem pressa na cidade!', 1700); som(240, 0.16, 'sine', 0.04, 180); }
          }
          /* morador na frente: o carro para sozinho, com carinho */
          moradores.forEach(function (m) {
            if (Math.abs(CAR.vel) > 0.3 && distancia(CAR.x, CAR.z, m.x, m.z) < 2.5) {
              CAR.vel = 0;
              if (G.t - G.avisoCarro > 3.5) { G.avisoCarro = G.t; toast('🚸 Morador atravessando!\nEspere com carinho 💛', 1900); som(587, 0.14, 'triangle', 0.045); }
            }
          });
          P.x = CAR.x; P.z = CAR.z; P.rot = CAR.rot;
          if (motor) motor.o.frequency.value = 58 + Math.abs(CAR.vel) * 7;
          if (!arrasto && performance.now() - ultimoArrasto > 1400 && CAR.vel > 0.6) {
            camYaw = girarPara(camYaw, CAR.rot, dt * 1.7);
          }
        } else {
          /* andar/correr/pular, relativo à câmera */
          var iz = 0, ix = 0;
          if (teclas['w'] || teclas['arrowup']) iz += 1;
          if (teclas['s'] || teclas['arrowdown']) iz -= 1;
          if (teclas['a'] || teclas['arrowleft']) ix -= 1;
          if (teclas['d'] || teclas['arrowright']) ix += 1;
          if (Math.abs(joy.x) > 0.1 || Math.abs(joy.y) > 0.1) { ix = joy.x; iz = -joy.y; }
          var mag = Math.hypot(ix, iz);
          var correndo = teclas['shift'] || correrToque;
          var velocidade = 0;
          if (mag > 0.08) {
            var fx = Math.sin(camYaw), fz = Math.cos(camYaw);
            var rx = -Math.cos(camYaw), rz = Math.sin(camYaw);
            var mx = (fx * iz + rx * ix) / Math.max(1, mag), mz = (fz * iz + rz * ix) / Math.max(1, mag);
            velocidade = (correndo ? 9.6 : 6) * Math.min(1, mag);
            var circulos = colCirculos.concat([{ x: CAR.x, z: CAR.z, r: 1.55 }]);
            var novoP = resolverColisoes(P.x + mx * velocidade * dt, P.z + mz * velocidade * dt, 0.55, colCaixas, circulos);
            P.x = novoP.x; P.z = novoP.z;
            P.rot = girarPara(P.rot, Math.atan2(mx, mz), dt * 11);
            P.fase += dt * (correndo ? 13 : 9.5);
            if (!arrasto && performance.now() - ultimoArrasto > 2600) camYaw = girarPara(camYaw, P.rot, dt * 1.1);
          }
          P.puloBuffer = Math.max(0, P.puloBuffer - dt);
          if (P.puloBuffer > 0 && P.noChao) { P.vy = 8.6; P.noChao = false; P.puloBuffer = 0; som(420, 0.14, 'sine', 0.035, 760); }
          if (!P.noChao) {
            P.vy -= 23 * dt; P.y += P.vy * dt;
            if (P.y <= 0) { P.y = 0; P.vy = 0; P.noChao = true; }
          }
          boneco.grupo.position.set(P.x, P.y + (velocidade > 0 && P.noChao ? Math.abs(Math.sin(P.fase)) * 0.08 : 0), P.z);
          boneco.grupo.rotation.y = P.rot;
          animarBoneco(boneco, P.fase, velocidade > 0 ? (correndo ? 0.95 : 0.7) : 0.05, !P.noChao);
          sombraBlob.position.set(P.x, 0.08, P.z);
          var altS = clamp(1.15 - P.y * 0.12, 0.5, 1.15);
          sombraBlob.scale.setScalar(altS);
        }
        /* salvamento periódico da posição */
        G.salvarEm += dt;
        if (G.salvarEm > 8) { G.salvarEm = 0; guardarPosicao(); }
      } else if (!CAR.dentro) {
        boneco.grupo.position.set(P.x, P.y, P.z);
        boneco.grupo.rotation.y = P.rot;
        animarBoneco(boneco, G.t * 1.6, 0.05, false);
        sombraBlob.position.set(P.x, 0.08, P.z);
      }

      /* carro na cena + rodas + volante */
      carroGrupo.position.set(CAR.x, 0, CAR.z);
      carroGrupo.rotation.y = CAR.rot;
      rodas.forEach(function (r) { r.rotation.x += CAR.vel * dt / 0.46; });
      if (volante) volante.rotation.z = clamp(-(teclas['a'] ? 1 : teclas['d'] ? -1 : -joy.x), -1, 1) * 0.7;

      /* marcador + prompt + seta do HUD */
      marcador.position.set(obj.x, 0, obj.z);
      marcCone.position.y = 3.6 + Math.sin(G.t * 3.2) * 0.35;
      marcCone.rotation.y = G.t * 2.2;
      var pulsoAnel = 1 + Math.sin(G.t * 3.2) * 0.12;
      marcAnel.scale.set(pulsoAnel, pulsoAnel, 1);
      if (Math.floor(G.t * 7) !== Math.floor((G.t - dt) * 7)) {
        var it = interacaoAtual();
        if (it && (it.tipo !== 'sair' || isTouch)) { promptEl.textContent = it.rotulo; promptEl.classList.add('on'); }
        else promptEl.classList.remove('on');
        atualizarHud();
        var seta = document.getElementById('cidSeta');
        if (seta) {
          var px = CAR.dentro ? CAR.x : P.x, pz = CAR.dentro ? CAR.z : P.z;
          seta.style.transform = 'rotate(' + Math.round(-rumoSeta(px, pz, obj.x, obj.z, camYaw) * 180 / Math.PI) + 'deg)';
        }
      }

      /* câmera atrás, suave */
      var alvoX = CAR.dentro ? CAR.x : P.x, alvoY = CAR.dentro ? 1.6 : P.y + 1.5, alvoZ = CAR.dentro ? CAR.z : P.z;
      var distCam = CAR.dentro ? camDist + 3.5 : camDist;
      var cx = alvoX - Math.sin(camYaw) * distCam, cz = alvoZ - Math.cos(camYaw) * distCam;
      var k = Math.min(1, dt * 4.5);
      camPos.x += (cx - camPos.x) * k;
      camPos.y += ((alvoY + camAlt * (CAR.dentro ? 0.82 : 1)) - camPos.y) * k;
      camPos.z += (cz - camPos.z) * k;
      cam.position.copy(camPos);
      cam.lookAt(alvoX + Math.sin(camYaw) * 4, alvoY + 0.4, alvoZ + Math.cos(camYaw) * 4);
      sol.position.set(alvoX + 42, 62, alvoZ + 26);
      sol.target.position.set(alvoX, 0, alvoZ);
    }

    var ultimo = performance.now();
    function loop(agora) {
      if (fechado) return;
      raf = requestAnimationFrame(loop);
      var dt = clamp((agora - ultimo) / 1000, 0.001, 0.05);
      ultimo = agora;
      passo(dt);
      ren.render(sc, cam);
    }

    atualizarItens();
    atualizarHud();
    abrirSelecao(true);
    raf = requestAnimationFrame(loop);
    try { if (api.say) api.say('Cidade das Missões 🏙️ escolha a disciplina e a série!', 2400); } catch (e) {}
  }
})();
