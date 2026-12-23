/* Motor do jogo da memória: palavra × significado.
   Uso: MEMORIA.run({pares:[[palavra,significado],...], quantos:8, chave:'memoria_x'})
   Sorteia `quantos` pares a cada partida. Pontos em .coin, fim em #jg-fim. */
window.MEMORIA = (function () {
  function embaralha(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function run(cfg) {
    var quantos = Math.min(cfg.quantos || 8, cfg.pares.length);
    var KEY = cfg.chave || 'memoria';
    var st = null;
    try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (!st) st = { partidas: 0, melhor: 0 };
    var escolhidos, cartas, viradas, achados, tentativas, travado;
    var $ = function (id) { return document.getElementById(id); };
    function salva() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
    function pontos() { return achados * 10; }
    window.EDU_EXTRA = function () {
      return { certas: achados, erradas: Math.max(0, tentativas - achados),
               progresso: Math.round(100 * achados / quantos), concluido: achados === quantos };
    };
    function nova() {
      escolhidos = embaralha(cfg.pares).slice(0, quantos);
      cartas = embaralha(escolhidos.flatMap(function (p, i) {
        return [{ par: i, texto: p[0], tipo: 'palavra' }, { par: i, texto: p[1], tipo: 'significado' }];
      }));
      viradas = []; achados = 0; tentativas = 0; travado = false;
      $('jg-fim').classList.remove('on'); $('jogo').style.display = '';
      desenha();
    }
    function desenha() {
      $('coin').textContent = pontos() + ' pontos';
      $('cont').textContent = 'Pares: ' + achados + ' de ' + quantos + ' · Tentativas: ' + tentativas;
      var grade = $('grade'); grade.innerHTML = '';
      cartas.forEach(function (c, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'carta' + (c.achada ? ' achada' : '') + (viradas.indexOf(i) >= 0 || c.achada ? ' aberta' : '');
        b.innerHTML = (viradas.indexOf(i) >= 0 || c.achada)
          ? '<small>' + c.tipo + '</small><span>' + c.texto + '</span>' : '<span class="verso">?</span>';
        b.disabled = !!c.achada;
        b.onclick = function () { vira(i); };
        grade.appendChild(b);
      });
    }
    function vira(i) {
      if (travado || cartas[i].achada || viradas.indexOf(i) >= 0) return;
      viradas.push(i); desenha();
      if (viradas.length < 2) return;
      tentativas++;
      var a = cartas[viradas[0]], b = cartas[viradas[1]];
      if (a.par === b.par && a.tipo !== b.tipo) {
        a.achada = b.achada = true; achados++; viradas = []; desenha();
        if (achados === quantos) fim();
      } else {
        travado = true;
        setTimeout(function () { viradas = []; travado = false; desenha(); }, 900);
      }
    }
    function fim() {
      st.partidas++; if (pontos() > st.melhor) st.melhor = pontos(); salva();
      $('jogo').style.display = 'none'; $('jg-fim').classList.add('on');
      $('nota').textContent = pontos() + ' pontos';
      $('nota2').textContent = 'Você achou os ' + quantos + ' pares em ' + tentativas + ' tentativas!';
    }
    $('denovo').onclick = nova;
    nova();
    return { nova: nova };
  }
  return { run: run, embaralha: embaralha };
})();
