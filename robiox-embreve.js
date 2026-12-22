/* RobIox — cartões "Em breve": ideias de servidores ainda NÃO programadas (apenas vitrine no site). */
(function () {
  var L = [
  ];
  window.RBX_EMBREVE_HTML = function () {
    if (!L.length) return "";
    var s = '<div class="svn" style="margin-top:10px"><p style="text-align:left;font-weight:900;margin:4px 0 4px;font-size:1.05rem">🔜 Em breve <small style="font-weight:700;color:#64748b">· novos servidores chegando</small></p>';
    L.forEach(function (x) {
      s += '<div class="mjr"><div style="flex:1;display:flex;align-items:center;gap:10px;border:2px dashed #cbd5e1;background:#f8fafc;border-radius:14px;padding:8px 10px;opacity:.85;text-align:left"><span style="font-size:1.6rem">' + x[0] + '</span><span style="display:flex;flex-direction:column;min-width:0"><b>' + x[1] + ' <i style="background:#94a3b8;color:#fff;border-radius:6px;padding:0 6px;font-style:normal;font-size:.7rem">EM BREVE</i></b><small style="color:#475569">' + x[2] + '</small></span></div></div>';
    });
    return s + '</div>';
  };
})();

/* Ranking da turma: carrega o módulo do ranking dentro do RobIox */
(function(){try{var s=document.createElement('script');s.src='robiox-ranking.js?v=1';document.head.appendChild(s);}catch(e){}})();
