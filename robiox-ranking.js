/* Ranking da turma no RobIox.
   Pontos próprios do aluno = moedas + XP + fases x50 + missoes x30 + acertos x2
   (estado robiox_v2_<login>) + pontos dos resultados salvos (edu_resultados, só deste login).
   Salva em edu_ranking_<login> (sobe para a conta pelo edu-auth, com fila offline) e mostra
   no topo da tela.
   A lista de colegas vem do servidor existente: acao=classificacao&login=<login>&t=<token>,
   que valida a sessão e responde só a turma do aluno logado:
   {ok:1, turma, minha, total, lista:[{pos,nome,n,conc,media,eu}]} — ordenada pela média
   das atividades (0 a 10), com n = atividades e conc = concluídas.
   Sessão inválida ou sem internet: aviso honesto e só o próprio aluno (sem inventar colegas);
   sem internet, se houver a última lista recebida deste login, ela é mostrada como cache. */
(function () {
  'use strict';
  var ROOT = typeof window !== 'undefined' ? window : globalThis;
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function json(k, pad) { try { var v = JSON.parse(ls(k) || 'null'); return v == null ? pad : v; } catch (e) { return pad; } }
  function sess() { return json('edu_sess', {}) || {}; }
  function login() { return (ROOT.EDU_LOGIN && EDU_LOGIN()) || sess().login || ls('edu_login') || ''; }
  function token() { try { return (ROOT.EDU_TOKEN && EDU_TOKEN()) || sess().t || sess().token || ''; } catch (e) { return sess().t || ''; } }
  function turmaDe(lg) {
    var s = sess();
    if (s.turma) return String(s.turma);
    var t = ls('edu_turma'); if (t) return t;
    return lg ? lg.replace(/^\d+/, '') : '';
  }
  function nomeDe(lg) { return ls('edu_nome') || lg || 'Você'; }
  function avatarDe() {
    var a = json('edu_avatar', null) || {};
    return { pele: a.pele || '#f2c79b', cabelo: a.cabelo || '#3b2416', roupa: a.roupa || '#1f4fd8' };
  }
  function meuPlacar() {
    var lg = login();
    var st = json('robiox_v2_' + lg, null) || json('robiox_v2', {}) || {};
    var stat = st.stat || {};
    var moedas = +st.coins || 0, xp = +st.xp || 0;
    var fases = +stat.fases || 0, missoes = +stat.missoes || 0, acertos = +stat.correct || 0;
    var res = json('edu_resultados', []) || [], pontosJogos = 0, jogos = {};
    res.forEach(function (r) {
      if (!r || (lg && r.login && r.login !== lg)) return;
      pontosJogos += Math.max(0, +r.pontos || 0);
      if (r.jogo) jogos[r.jogo] = 1;
    });
    var pontos = moedas + xp + fases * 50 + missoes * 30 + acertos * 2 + pontosJogos;
    return { login: lg, nome: nomeDe(lg), turma: turmaDe(lg), pontos: pontos, moedas: moedas,
      fases: fases, missoes: missoes, acertos: acertos, jogos: Object.keys(jogos).length,
      avatar: avatarDe(), ts: Date.now() };
  }
  function salvarLocal(p) { if (p.login) lsSet('edu_ranking_' + p.login, JSON.stringify(p)); }
  function endpoint() { return ROOT.EDU_ENDPOINT || ''; }
  function chamarClassificacao(p) {
    var ep = endpoint(), tk = token();
    if (!ep || !p.login || !tk) return Promise.resolve({ semSessao: true });
    var url = ep + (ep.indexOf('?') < 0 ? '?' : '&') +
      'acao=classificacao&login=' + encodeURIComponent(p.login) + '&t=' + encodeURIComponent(tk);
    return fetch(url)
      .then(function (r) { return r.text(); })
      .then(function (t) { try { return JSON.parse(t); } catch (e) { return { rede: true }; } })
      .catch(function () { return { rede: true }; });
  }
  function mapearLista(lista) {
    return (lista || []).map(function (x, i) {
      x = x || {};
      return { pos: +x.pos || i + 1, nome: x.nome || 'Aluno', n: +x.n || 0, conc: +x.conc || 0,
        media: x.media == null ? null : +x.media, eu: !!x.eu, servidor: true };
    }).sort(function (a, b) { return a.pos - b.pos; });
  }
  function sincronizar(p) {
    salvarLocal(p);
    return chamarClassificacao(p).then(function (j) {
      if (j && j.ok && Array.isArray(j.lista)) {
        var lista = mapearLista(j.lista);
        var info = { turma: j.turma || p.turma, minha: j.minha || null, total: j.total || lista.length };
        lsSet('edu_ranking_cache', JSON.stringify({ login: p.login, turma: info.turma, lista: lista,
          minha: info.minha, total: info.total, ts: Date.now() }));
        return { lista: lista, servidor: true, turma: info.turma, minha: info.minha, total: info.total };
      }
      if (j && j.semSessao) return { lista: null, semSessao: true };
      if (j && (j.relogin || /sess/i.test(j.erro || '')))
        return { lista: null, sessaoInvalida: true, erro: j.erro || '' };
      if (j && j.rede) {
        var cache = json('edu_ranking_cache', null);
        if (cache && cache.login === p.login && Array.isArray(cache.lista) && cache.lista.length)
          return { lista: cache.lista, servidor: false, cache: true, turma: cache.turma,
            minha: cache.minha || null, total: cache.total || cache.lista.length };
        return { lista: null, rede: true };
      }
      return { lista: null, erro: (j && j.erro) || '' };
    });
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function nf(n) { return n == null || isNaN(+n) ? '–' : (+n).toFixed(1).replace('.', ','); }
  function boneco(a, tam) {
    a = a || avatarDe(); tam = tam || 44;
    return '<span style="display:inline-block;width:' + tam + 'px;height:' + tam + 'px;position:relative;vertical-align:middle">' +
      '<span style="position:absolute;left:22%;top:0;width:56%;height:42%;background:' + esc(a.pele) + ';border:3px solid #111;border-bottom:0;border-radius:6px 6px 0 0;box-sizing:border-box"></span>' +
      '<span style="position:absolute;left:22%;top:0;width:56%;height:16%;background:' + esc(a.cabelo) + ';border-radius:6px 6px 0 0"></span>' +
      '<span style="position:absolute;left:12%;top:42%;width:76%;height:38%;background:' + esc(a.roupa) + ';border:3px solid #111;border-radius:5px;box-sizing:border-box"></span>' +
      '<span style="position:absolute;left:24%;top:80%;width:20%;height:20%;background:#232c44;border:2px solid #111;box-sizing:border-box"></span>' +
      '<span style="position:absolute;right:24%;top:80%;width:20%;height:20%;background:#232c44;border:2px solid #111;box-sizing:border-box"></span></span>';
  }
  var ROUPAS = ['#1f4fd8', '#dc2626', '#16a34a', '#9333ea', '#ea580c', '#0891b2'];
  function avatarColega(p) {
    if (p.eu) return avatarDe();
    var a = avatarDe();
    return { pele: a.pele, cabelo: a.cabelo, roupa: ROUPAS[((p.pos || 1) - 1) % ROUPAS.length] };
  }
  function abrir(api) {
    api = api || {};
    var meu = meuPlacar();
    var wrap = document.createElement('div');
    wrap.className = 'rbx-ranking';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:99990;overflow:auto;background:linear-gradient(#7dd3fc,#e0f2fe 45%,#bbf7d0);font-family:Arial,sans-serif;color:#111;padding:14px;box-sizing:border-box';
    function fechar() { wrap.remove(); if (api.onClose) api.onClose(); }
    function linha(p) {
      var souEu = !!p.eu;
      var detalhe = p.servidor
        ? '📚 ' + p.n + ' atividade(s) · ✅ ' + p.conc + ' concluída(s)'
        : '🪙 ' + (+p.moedas || 0) + ' · 🏁 ' + (+p.fases || 0) + ' fases · 📋 ' + (+p.missoes || 0) + ' missões';
      var valor = p.servidor ? nf(p.media) : (+p.pontos || 0);
      return '<div style="display:flex;align-items:center;gap:10px;background:' + (souEu ? '#fef08a' : '#fff') +
        ';border:3px solid ' + (souEu ? '#f59e0b' : '#111') + ';border-radius:16px;padding:10px 12px;margin:8px 0;font-size:19px">' +
        '<b style="font-size:24px;min-width:44px;text-align:center">' + p.pos + 'º</b>' + boneco(avatarColega(p), 44) +
        '<span style="flex:1;min-width:0"><b>' + esc(p.nome || 'Aluno') + (souEu ? ' (você)' : '') + '</b><br>' +
        '<small>' + detalhe + '</small></span>' +
        '<b style="font-size:24px">' + valor + '</b></div>';
    }
    function pintar(lista, aviso, info) {
      info = info || {};
      var ordenada = lista || [{ pos: 1, nome: meu.nome, eu: true, moedas: meu.moedas,
        fases: meu.fases, missoes: meu.missoes, pontos: meu.pontos }];
      var minhaPos = info.minha || null;
      ordenada.forEach(function (p) { if (p.eu) minhaPos = p.pos; });
      var turma = info.turma || meu.turma;
      var medalhas = ['🥇', '🥈', '🥉'], alturas = [110, 82, 62], ordem = [1, 0, 2];
      var podio = '<div style="display:flex;align-items:flex-end;justify-content:center;gap:10px;margin:14px 0 4px">';
      ordem.forEach(function (idx) {
        var p = ordenada[idx]; if (!p) { podio += '<div style="width:29%"></div>'; return; }
        podio += '<div style="width:29%;text-align:center"><div style="font-size:34px">' + medalhas[idx] + '</div>' +
          boneco(avatarColega(p), idx === 0 ? 64 : 50) +
          '<div style="font-weight:900;font-size:17px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(p.nome || 'Aluno') + (p.eu ? ' (você)' : '') + '</div>' +
          '<div style="font-weight:900">' + (p.servidor ? 'média ' + nf(p.media) : (+p.pontos || 0) + ' pts') + '</div>' +
          '<div style="height:' + alturas[idx] + 'px;background:linear-gradient(#fde68a,#f59e0b);border:3px solid #111;border-radius:12px 12px 0 0;font-size:30px;font-weight:900;padding-top:8px;box-sizing:border-box">' + (idx + 1) + '</div></div>';
      });
      podio += '</div>';
      wrap.innerHTML =
        '<div style="max-width:720px;margin:0 auto">' +
        '<button type="button" id="rkVoltar" style="font:900 18px Arial;padding:12px 18px;border:3px solid #111;border-radius:14px;background:#fff;cursor:pointer">⬅ Voltar</button>' +
        '<h1 style="text-align:center;font-size:38px;margin:10px 0 2px">🏆 Ranking da turma</h1>' +
        '<p style="text-align:center;font-size:19px;margin:2px 0">' + (turma ? 'Turma <b>' + esc(String(turma).toUpperCase()) + '</b>' : 'Ranking da turma') +
        (minhaPos ? ' · você está em <b>' + minhaPos + 'º</b>' + (info.total ? ' de <b>' + info.total + '</b>' : '') : '') + '</p>' +
        '<div style="background:#fef08a;border:3px solid #f59e0b;border-radius:16px;padding:12px;margin:10px 0;text-align:center;font-size:19px">' +
        '⭐ Seus pontos no RobIox: <b style="font-size:26px">' + meu.pontos + '</b><br>' +
        '<small>🪙 ' + meu.moedas + ' moedas · 🏁 ' + meu.fases + ' fases · 📋 ' + meu.missoes + ' missões · ✅ ' + meu.acertos + ' acertos</small></div>' +
        (ordenada.length ? podio : '') +
        ordenada.map(linha).join('') +
        (aviso ? '<p style="background:#fff;border:3px dashed #64748b;border-radius:14px;padding:12px;font-size:17px;text-align:center">' + aviso + '</p>' : '') +
        '<p style="text-align:center;font-size:16px">A lista da turma é ordenada pela <b>média das atividades (0 a 10)</b>. ' +
        'Seus pontos do RobIox (🪙 moedas + ⭐ XP + 🏁 fases + 📋 missões + ✅ acertos + pontos dos jogos) ficam no topo, salvos na sua conta.</p>' +
        '<button type="button" id="rkAtualizar" style="display:block;margin:12px auto;font:900 19px Arial;padding:14px 22px;border:3px solid #111;border-radius:14px;background:#22c55e;color:#fff;cursor:pointer">🔄 Atualizar ranking</button>' +
        '</div>';
      wrap.querySelector('#rkVoltar').onclick = fechar;
      wrap.querySelector('#rkAtualizar').onclick = function () { carregar(); };
    }
    function carregar() {
      meu = meuPlacar();
      pintar(null, '⏳ Buscando o ranking da turma…');
      sincronizar(meu).then(function (r) {
        var info = { turma: r.turma, minha: r.minha, total: r.total };
        if (r.servidor && r.lista.length) {
          pintar(r.lista, r.minha ? '' : 'Você ainda não aparece na lista da turma: faça atividades para entrar no ranking.', info);
        } else if (r.servidor) {
          pintar([], 'Ninguém da sua turma fez atividades ainda. Seja o primeiro!', info);
        } else if (r.cache) {
          pintar(r.lista, 'Sem internet agora: mostrando o último ranking recebido. Seus pontos ficam salvos e sobem quando voltar.', info);
        } else if (r.sessaoInvalida) {
          pintar(null, 'Sua sessão expirou ou está inválida. Entre de novo para ver os colegas da turma. Seus pontos continuam salvos na sua conta.');
        } else if (r.semSessao) {
          pintar(null, 'Entre com seu login de aluno para ver os colegas da turma. Seus pontos já estão salvos e aparecem aqui.');
        } else if (r.rede) {
          pintar(null, 'Sem internet agora: mostrando só você. Seus pontos ficam salvos e o ranking da turma volta quando a conexão voltar.');
        } else {
          pintar(null, 'Não foi possível carregar o ranking da turma agora' + (r.erro ? ' (' + esc(r.erro) + ')' : '') + '. Mostrando só você; seus pontos continuam salvos.');
        }
      });
    }
    document.body.appendChild(wrap);
    carregar();
  }
  ROOT.RBX_JOGOS = ROOT.RBX_JOGOS || {};
  ROOT.RBX_JOGOS.rankingturma = {
    nome: 'Ranking da turma 🏆', icone: '🏆', destaque: true, servidor: true,
    desc: 'Pódio da turma pela média das atividades, com seus pontos do RobIox (moedas, fases e missões) no topo, salvos na conta.',
    start: function (api) { try { abrir(api || {}); } catch (e) { if (api && api.onClose) api.onClose(); } }
  };
  ROOT.RBX_RANKING = { meuPlacar: meuPlacar, sincronizar: sincronizar };
  if (typeof module !== 'undefined' && module.exports) module.exports = ROOT.RBX_RANKING;
})();
