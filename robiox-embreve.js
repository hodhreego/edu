/* RobIox — cartões "Em breve": ideias de servidores ainda NÃO programadas (apenas vitrine no site). */
(function () {
  var L = [
    ['🍽️', 'Restaurante da Tabuada', 'Anote o pedido, some a conta e dê o troco com moedas e cédulas do real.'],
    ['🏰', 'Defesa da Torre: Tabuada e Ortografia', 'Responda certo para lançar flechas e segurar a invasão de monstros.'],
    ['🕵️', 'Detetive da Cidade', 'Pistas de História e Ciências levam ao culpado — com a turma, em equipe.'],
    ['⚓', 'Batalha Naval Cartesiana', 'Acerte os navios usando coordenadas do plano cartesiano.'],
    ['🏪', 'Tycoon da Educação Financeira', 'Monte sua loja, controle caixa, lucro e juros com dinheiro do real.'],
    ['🗺️', 'Explorador: Brasil e Mundo', 'Ache estados, capitais e países andando por um mapa gigante em 3D.'],
    ['🧪', 'Laboratório de Ciências', 'Misture, meça e descubra: experimentos virtuais passo a passo.'],
    ['🎓', 'Aluno Professor', 'Explique o conteúdo para a turma e ganhe pontos quando acertarem.'],
    ['🌉', 'Ponte de Vidro: outras matérias', 'A ponte de vidro com Matemática, História, Ciências e Geografia.'],
    ['🧩', 'Frases Embaralhadas', 'Corra pelas palavras e monte a frase na ordem certa.']
  ];
  window.RBX_EMBREVE_HTML = function () {
    var s = '<div class="svn" style="margin-top:10px"><p style="text-align:left;font-weight:900;margin:4px 0 4px;font-size:1.05rem">🔜 Em breve <small style="font-weight:700;color:#64748b">· novos servidores chegando</small></p>';
    L.forEach(function (x) {
      s += '<div class="mjr"><div style="flex:1;display:flex;align-items:center;gap:10px;border:2px dashed #cbd5e1;background:#f8fafc;border-radius:14px;padding:8px 10px;opacity:.85;text-align:left"><span style="font-size:1.6rem">' + x[0] + '</span><span style="display:flex;flex-direction:column;min-width:0"><b>' + x[1] + ' <i style="background:#94a3b8;color:#fff;border-radius:6px;padding:0 6px;font-style:normal;font-size:.7rem">EM BREVE</i></b><small style="color:#475569">' + x[2] + '</small></span></div></div>';
    });
    return s + '</div>';
  };
})();
