/* Ranking da turma no RobIox.
   Pontos do aluno = moedas + XP + fases x50 + missoes x30 + acertos x2 (estado robiox_v2_<login>)
   + pontos dos resultados salvos (edu_resultados, só deste login).
   Salva em edu_ranking_<login> (sobe para a conta pelo edu-auth, com fila offline) e tenta o
   servidor: acao=ranking_enviar (login, token, turma, nome, pontos, moedas, fases, missoes)
   e acao=ranking (login, token, turma) -> {ok:1, lista:[{nome,pontos,moedas,fases,missoes,avatar}]}.
   Sem resposta do servidor, mostra só o próprio aluno e avisa com honestidade. */
(function () {
  'use strict';
  var ROOT = typeof window !== 'undefined' ? window : globalThis;
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function json(k, pad) { try { var v = JSON.parse(ls(k) || 'null'); return v == null ? pad : v; } catch (e) { return pad; } }
  function login() { return (ROOT.EDU_LOGIN && EDU_LOGIN()) || ls('edu_login') || ''; }
  function token() { try { return (ROOT.EDU_TOKEN && EDU_TOKEN()) || ''; } catch (e) { return ''; } }
  function sess() { return json('edu_sess', {}) || {}; }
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
  function chamar(params) {
    var ep = endpoint(); if (!ep || !token()) return Promise.resolve(null);
    var q = Object.keys(params).map(function (k) { return k + '=' + encodeURIComponent(params[k]); }).join('&');
    return fetch(ep + (ep.indexOf('?') < 0 ? '?' : '&') + q)
      .then(function (r) { return r.text(); })
      .then(function (t) { try { return JSON.parse(t); } catch (e) { return null; } })
      .catch(function () { return null; });
  }
  function sincronizar(p) {
    salvarLocal(p);
    return chamar({ acao: 'ranking_enviar', login: p.login, token: token(), turma: p.turma,
      nome: p.nome, pontos: p.pontos, moedas: p.moedas, fases: p.fases, missoes: p.missoes })
      .then(function () {
        return chamar({ acao: 'ranking', login: p.login, token: token(), turma: p.turma });
      })
      .then(function (j) {
        if (j && j.ok && Array.isArray(j.lista) && j.lista.length) {
          lsSet('edu_ranking_cache', JSON.stringify({ turma: p.turma, lista: j.lista, ts: Date.now() }));
          return { lista: j.lista, servidor: true };
        }
        var cache = json('edu_ranking_cache', null);
        if (cache && cache.turma === p.turma && Array.isArray(cache.lista) && cache.lista.length)
          return { lista: cache.lista, servidor: false, cache: true };
        return { lista: null, servidor: false };
      });
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function boneco(a, tam) {
    a = a || avatarDe(); tam = tam || 44;
    return '<span style="display:inline-block;width:' + tam + 'px;height:' + tam + 'px;position:relative;vertical-align:middle">' +
      '<span style="position:absolute;left:22%;top:0;width:56%;height:42%;background:' + esc(a.pele) + ';border:3px solid #111;border-bottom:0;border-radius:6px 6px 0 0;box-sizing:border-box"></span>' +
      '<span style="position:absolute;left:22%;top:0;width:56%;height:16%;background:' + esc(a.cabelo) + ';border-radius:6px 6px 0 0"></span>' +
      '<span style="position:absolute;left:12%;top:42%;width:76%;height:38%;background:' + esc(a.roupa) + ';border:3px solid #111;border-radius:5px;box-sizing:border-box"></span>' +
      '<span style="position:absolute;left:24%;top:80%;width:20%;height:20%;background:#232c44;border:2px solid #111;box-sizing:border-box"></span>' +
      '<span style="position:absolute;right:24%;top:80%;width:20%;height:20%;background:#232c44;border:2px solid #111;box-sizing:border-box"></span></span>';
  }
  function abrir(api) {
    api = api || {};
    var meu = meuPlacar();
    var wrap = document.createElement('div');
    wrap.className = 'rbx-ranking';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:99990;overflow:auto;background:linear-gradient(#7dd3fc,#e0f2fe 45%,#bbf7d0);font-family:Arial,sans-serif;color:#111;padding:14px;box-sizing:border-box';
    function fechar() { wrap.remove(); if (api.onClose) api.onClose(); }
    function linha(pos, p, souEu) {
      return '<div style="display:flex;align-items:center;gap:10px;background:' + (souEu ? '#fef08a' : '#fff') +
        ';border:3px solid ' + (souEu ? '#f59e0b' : '#111') + ';border-radius:16px;padding:10px 12px;margin:8px 0;font-size:19px">' +
        '<b style="font-size:24px;min-width:44px;text-align:center">' + pos + 'º</b>' + boneco(p.avatar, 44) +
        '<span style="flex:1;min-width:0"><b>' + esc(p.nome || 'Aluno') + (souEu ? ' (você)' : '') + '</b><br>' +
        '<small>🪙 ' + (+p.moedas || 0) + ' · 🏁 ' + (+p.fases || 0) + ' fases · 📋 ' + (+p.missoes || 0) + ' missões</small></span>' +
        '<b style="font-size:24px">' + (+p.pontos || 0) + '</b></div>';
    }
    function pintar(lista, aviso) {
      var ordenada = (lista || [meu]).slice().sort(function (a, b) { return (+b.pontos || 0) - (+a.pontos || 0); });
      var minhaPos = 0;
      ordenada.forEach(function (p, i) { if (p.login === meu.login || p.nome === meu.nome) minhaPos = i + 1; });
      var medalhas = ['🥇', '🥈', '🥉'], alturas = [110, 82, 62], ordem = [1, 0, 2];
      var podio = '<div style="display:flex;align-items:flex-end;justify-content:center;gap:10px;margin:14px 0 4px">';
      ordem.forEach(function (idx) {
        var p = ordenada[idx]; if (!p) { podio += '<div style="width:29%"></div>'; return; }
        podio += '<div style="width:29%;text-align:center"><div style="font-size:34px">' + medalhas[idx] + '</div>' +
          boneco(p.avatar, idx === 0 ? 64 : 50) +
          '<div style="font-weight:900;font-size:17px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(p.nome || 'Aluno') + '</div>' +
          '<div style="font-weight:900">' + (+p.pontos || 0) + ' pts</div>' +
          '<div style="height:' + alturas[idx] + 'px;background:linear-gradient(#fde68a,#f59e0b);border:3px solid #111;border-radius:12px 12px 0 0;font-size:30px;font-weight:900;padding-top:8px;box-sizing:border-box">' + (idx + 1) + '</div></div>';
      });
      podio += '</div>';
      wrap.innerHTML =
        '<div style="max-width:720px;margin:0 auto">' +
        '<button type="button" id="rkVoltar" style="font:900 18px Arial;padding:12px 18px;border:3px solid #111;border-radius:14px;background:#fff;cursor:pointer">⬅ Voltar</button>' +
        '<h1 style="text-align:center;font-size:38px;margin:10px 0 2px">🏆 Ranking da turma</h1>' +
        '<p style="text-align:center;font-size:19px;margin:2px 0">' + (meu.turma ? 'Turma <b>' + esc(meu.turma) + '</b>' : 'Ranking geral') +
        (minhaPos ? ' · você está em <b>' + minhaPos + 'º</b> com <b>' + meu.pontos + ' pontos</b>' : '') + '</p>' +
        podio +
        ordenada.map(function (p, i) { return linha(i + 1, p, p.login === meu.login || p.nome === meu.nome); }).join('') +
        (aviso ? '<p style="background:#fff;border:3px dashed #64748b;border-radius:14px;padding:12px;font-size:17px;text-align:center">' + aviso + '</p>' : '') +
        '<p style="text-align:center;font-size:16px">Pontos: 🪙 moedas + ⭐ XP + 🏁 fases (50) + 📋 missões (30) + ✅ acertos (2) + pontos dos jogos. Jogue para subir!</p>' +
        '<button type="button" id="rkAtualizar" style="display:block;margin:12px auto;font:900 19px Arial;padding:14px 22px;border:3px solid #111;border-radius:14px;background:#22c55e;color:#fff;cursor:pointer">🔄 Atualizar ranking</button>' +
        '</div>';
      wrap.querySelector('#rkVoltar').onclick = fechar;
      wrap.querySelector('#rkAtualizar').onclick = function () { carregar(); };
    }
    function carregar() {
      meu = meuPlacar();
      pintar(null, '⏳ Buscando o ranking da turma…');
      sincronizar(meu).then(function (r) {
        if (r.lista) {
          var temEu = r.lista.some(function (p) { return p.login === meu.login || p.nome === meu.nome; });
          pintar(temEu ? r.lista : r.lista.concat([meu]),
            r.cache ? 'Mostrando o último ranking recebido. Sem internet agora, seus pontos ficam salvos e sobem quando voltar.' : '');
        } else {
          pintar([meu], 'O ranking dos colegas ainda não está ligado no servidor. Seus pontos já estão salvos na sua conta e aparecem aqui; quando o servidor ligar, a turma inteira entra no placar.');
        }
      });
    }
    document.body.appendChild(wrap);
    carregar();
  }
  ROOT.RBX_JOGOS = ROOT.RBX_JOGOS || {};
  ROOT.RBX_JOGOS.rankingturma = {
    nome: 'Ranking da turma 🏆', icone: '🏆', destaque: true, servidor: true,
    desc: 'Pódio da turma: moedas, fases, missões e pontos dos jogos somando no seu placar, salvo na conta.',
    start: function (api) { try { abrir(api || {}); } catch (e) { if (api && api.onClose) api.onClose(); } }
  };
  ROOT.RBX_RANKING = { meuPlacar: meuPlacar, sincronizar: sincronizar };
  if (typeof module !== 'undefined' && module.exports) module.exports = ROOT.RBX_RANKING;
})();
