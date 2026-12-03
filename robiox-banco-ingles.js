/* RobIox — banco de INGLÊS por série: verbos irregulares (passado e particípio), verbos regulares e vocabulário.
   Séries: 6, 7, 8, 9 (anos) e 1EM, 2EM, 3EM. O vocabulário respeita a série escolhida na janela de disciplinas (RBX_MIX.niv).
   Uso: RBX_ING.q() devolve { q, a, d:[3 erradas], e, topic } ou null. */
(function () {
  'use strict';
  var LV = { '6': 6, '7': 7, '8': 8, '9': 9, '1EM': 10, '2EM': 11, '3EM': 12 };

  /* ---- verbos irregulares: base|tradução|passado|particípio|série mínima ---- */
  var IRR = ('be|ser/estar|was/were|been|6;have|ter|had|had|6;go|ir|went|gone|6;do|fazer (realizar)|did|done|6;see|ver|saw|seen|6;eat|comer|ate|eaten|6;drink|beber|drank|drunk|6;come|vir|came|come|6;make|fazer (criar)|made|made|6;give|dar|gave|given|6;take|levar/pegar|took|taken|6;run|correr|ran|run|6;write|escrever|wrote|written|6;read|ler|read|read|6;sit|sentar|sat|sat|6;sleep|dormir|slept|slept|6;buy|comprar|bought|bought|6;' +
    'sing|cantar|sang|sung|7;swim|nadar|swam|swum|7;speak|falar|spoke|spoken|7;know|saber/conhecer|knew|known|7;find|achar/encontrar|found|found|7;say|dizer|said|said|7;leave|sair/deixar|left|left|7;meet|conhecer/encontrar alguém|met|met|7;put|colocar|put|put|7;win|ganhar|won|won|7;wear|vestir/usar|wore|worn|7;bring|trazer|brought|brought|7;tell|contar|told|told|7;think|pensar|thought|thought|7;sell|vender|sold|sold|7;cut|cortar|cut|cut|7;begin|começar|began|begun|7;lose|perder|lost|lost|7;stand|ficar em pé|stood|stood|7;' +
    'break|quebrar|broke|broken|8;choose|escolher|chose|chosen|8;drive|dirigir|drove|driven|8;fall|cair|fell|fallen|8;feel|sentir|felt|felt|8;fly|voar|flew|flown|8;forget|esquecer|forgot|forgotten|8;hear|ouvir|heard|heard|8;hold|segurar|held|held|8;keep|manter/guardar|kept|kept|8;ride|andar (de bicicleta ou cavalo)|rode|ridden|8;send|enviar|sent|sent|8;spend|gastar/passar (tempo)|spent|spent|8;steal|roubar|stole|stolen|8;teach|ensinar|taught|taught|8;throw|jogar/arremessar|threw|thrown|8;wake|acordar|woke|woken|8;grow|crescer|grew|grown|8;draw|desenhar|drew|drawn|8;catch|apanhar|caught|caught|8;hit|bater|hit|hit|8;hurt|machucar|hurt|hurt|8;let|permitir|let|let|8;mean|significar|meant|meant|8;pay|pagar|paid|paid|8;build|construir|built|built|8;' +
    'bite|morder|bit|bitten|9;blow|soprar|blew|blown|9;dig|cavar|dug|dug|9;feed|alimentar|fed|fed|9;fight|lutar|fought|fought|9;hide|esconder|hid|hidden|9;lead|liderar|led|led|9;shake|sacudir|shook|shaken|9;shoot|atirar|shot|shot|9;shut|fechar (com força)|shut|shut|9;sink|afundar|sank|sunk|9;tear|rasgar|tore|torn|9;understand|entender|understood|understood|9;forgive|perdoar|forgave|forgiven|9;freeze|congelar|froze|frozen|9;hang|pendurar|hung|hung|9;sweep|varrer|swept|swept|9;bend|dobrar|bent|bent|9;bet|apostar|bet|bet|9;spread|espalhar|spread|spread|9;rise|subir/levantar-se|rose|risen|9;set|definir|set|set|9;shine|brilhar|shone|shone|9;slide|deslizar|slid|slid|9;spin|girar|spun|spun|9;strike|golpear|struck|struck|9;swing|balançar|swung|swung|9;' +
    'become|tornar-se|became|become|10;overcome|superar|overcame|overcome|10;withdraw|retirar/sacar|withdrew|withdrawn|10;foresee|prever|foresaw|foreseen|10;mistake|confundir|mistook|mistaken|10;undergo|passar por (um processo)|underwent|undergone|10;undo|desfazer|undid|undone|10;upset|chatear/aborrecer|upset|upset|10;bear|suportar|bore|borne|10;beat|vencer|beat|beaten|10;bind|amarrar|bound|bound|10;cast|lançar|cast|cast|10;cling|agarrar-se|clung|clung|10;creep|rastejar|crept|crept|10;deal|lidar|dealt|dealt|10;flee|fugir|fled|fled|10;forbid|proibir|forbade|forbidden|10;lay|colocar (deitar algo)|laid|laid|10;seek|buscar|sought|sought|10;shrink|encolher|shrank|shrunk|10;sting|picar|stung|stung|10;swear|jurar|swore|sworn|10;weep|chorar (em silêncio)|wept|wept|10;wind|enrolar|wound|wound|10;' +
    'arise|surgir|arose|arisen|11;awake|despertar|awoke|awoken|11;breed|criar (animais)|bred|bred|11;broadcast|transmitir|broadcast|broadcast|11;burst|estourar|burst|burst|11;cost|custar|cost|cost|11;forecast|prever (o tempo)|forecast|forecast|11;grind|moer|ground|ground|11;kneel|ajoelhar-se|knelt|knelt|11;overtake|ultrapassar|overtook|overtaken|11;rebuild|reconstruir|rebuilt|rebuilt|11;rewrite|reescrever|rewrote|rewritten|11;spit|cuspir|spat|spat|11;split|dividir|split|split|11;tread|pisar|trod|trodden|11;uphold|sustentar|upheld|upheld|11;withhold|reter|withheld|withheld|11;withstand|resistir a|withstood|withstood|11;' +
    'oversee|supervisionar|oversaw|overseen|12;outdo|superar (fazer melhor)|outdid|outdone|12;partake|participar|partook|partaken|12;foretell|predizer|foretold|foretold|12;misunderstand|entender mal|misunderstood|misunderstood|12;unwind|desenrolar|unwound|unwound|12;shear|tosquiar|sheared|shorn|12;stride|andar a passos largos|strode|stridden|12;strive|esforçar-se|strove|striven|12').split(';').map(function (s) { var a = s.split('|'); return { b: a[0], pt: a[1], p: a[2], pp: a[3], L: +a[4] }; });

  /* ---- verbos regulares e vocabulário: inglês|português|série ---- */
  function lst(s) { return s.split(';').map(function (x) { var a = x.split('|'); return { en: a[0], pt: a[1], L: +a[2] }; }); }
  var REG = lst('walk|andar|6;play|brincar/jogar|6;work|trabalhar|6;study|estudar|6;watch|assistir|6;listen|escutar|6;open|abrir|6;close|fechar|6;help|ajudar|6;love|amar|6;like|gostar|6;want|querer|6;need|precisar|6;live|morar|6;cook|cozinhar|6;clean|limpar|6;wash|lavar|6;jump|pular|6;dance|dançar|6;talk|conversar|6;call|chamar/ligar|6;use|usar (utilizar)|6;start|iniciar|6;' +
    'visit|visitar|7;travel|viajar|7;learn|aprender|7;wait|esperar (aguardar)|7;ask|perguntar|7;answer|responder|7;enjoy|aproveitar|7;decide|decidir|7;plan|planejar|7;practice|praticar|7;cry|chorar|7;laugh|rir|7;smile|sorrir|7;paint|pintar|7;climb|escalar|7;carry|carregar|7;borrow|pedir emprestado|7;remember|lembrar|7;arrive|chegar|7;stay|ficar (permanecer)|7;try|tentar|7;turn|virar|7;push|empurrar|7;pull|puxar|7;' +
    'believe|acreditar|8;invite|convidar|8;receive|receber|8;protect|proteger|8;discover|descobrir|8;explain|explicar|8;prepare|preparar|8;improve|melhorar|8;repeat|repetir|8;follow|seguir|8;belong|pertencer|8;offer|oferecer|8;share|compartilhar|8;happen|acontecer|8;hope|ter esperança|8;allow|autorizar|8;accept|aceitar|8;refuse|recusar|8;' +
    'achieve|alcançar|9;develop|desenvolver|9;suggest|sugerir|9;recommend|recomendar|9;avoid|evitar|9;support|apoiar|9;manage|gerenciar|9;require|exigir|9;reduce|reduzir|9;increase|aumentar|9;consider|considerar|9;apply|candidatar-se|9;' +
    'enhance|aprimorar|10;address|abordar (um problema)|10;assess|avaliar|10;attain|atingir (um objetivo)|10;emphasize|enfatizar|10;establish|estabelecer|10;obtain|obter|10;involve|envolver|10;' +
    'undermine|minar|11;foster|fomentar|11;mitigate|mitigar|11;advocate|defender (uma causa)|11;comply|cumprir (normas)|11;hinder|atrapalhar|11;' +
    'scrutinize|examinar minuciosamente|12;alleviate|aliviar|12;exacerbate|agravar|12;perceive|perceber|12;implement|implementar|12;compensate|compensar|12');
  var VOC = lst('dog|cachorro|6;cat|gato|6;bird|pássaro|6;fish|peixe|6;horse|cavalo|6;cow|vaca|6;rabbit|coelho|6;mother|mãe|6;father|pai|6;sister|irmã|6;brother|irmão|6;grandmother|avó|6;grandfather|avô|6;red|vermelho|6;blue|azul|6;green|verde|6;yellow|amarelo|6;black|preto|6;white|branco|6;apple|maçã|6;bread|pão|6;milk|leite|6;water|água|6;rice|arroz|6;chicken|frango|6;book|livro|6;pencil|lápis|6;chair|cadeira|6;table|mesa|6;door|porta|6;window|janela|6;teacher|professor|6;student|aluno|6;house|casa|6;school|escola|6;Monday|segunda-feira|6;Sunday|domingo|6;happy|feliz|6;sad|triste|6;big|grande|6;small|pequeno|6;hot|quente|6;cold|frio|6;' +
    'kitchen|cozinha|7;bedroom|quarto|7;bathroom|banheiro|7;living room|sala de estar|7;garden|jardim|7;shirt|camisa|7;shoes|sapatos|7;dress|vestido|7;jacket|jaqueta|7;hat|chapéu|7;head|cabeça|7;hand|mão|7;foot|pé|7;eye|olho|7;mouth|boca|7;doctor|médico|7;nurse|enfermeiro|7;farmer|fazendeiro|7;driver|motorista|7;sunny|ensolarado|7;rainy|chuvoso|7;windy|ventoso|7;cloudy|nublado|7;bank|banco|7;supermarket|supermercado|7;library|biblioteca|7;street|rua|7;neighbor|vizinho|7;breakfast|café da manhã|7;lunch|almoço|7;dinner|jantar|7;morning|manhã|7;night|noite|7;' +
    'weather|clima|8;luggage|bagagem|8;passport|passaporte|8;ticket|passagem|8;airport|aeroporto|8;tired|cansado|8;nervous|nervoso|8;proud|orgulhoso|8;angry|bravo|8;bored|entediado|8;healthy|saudável|8;headache|dor de cabeça|8;fever|febre|8;cough|tosse|8;always|sempre|8;usually|geralmente|8;sometimes|às vezes|8;never|nunca|8;often|frequentemente|8;expensive|caro|8;cheap|barato|8;crowded|lotado|8;dangerous|perigoso|8;funny|engraçado|8;kind|gentil|8;lazy|preguiçoso|8;brave|corajoso|8;shy|tímido|8;noisy|barulhento|8;gift|presente|8;wedding|casamento|8;holiday|feriado|8;' +
    'environment|meio ambiente|9;pollution|poluição|9;global warming|aquecimento global|9;technology|tecnologia|9;social media|redes sociais|9;privacy|privacidade|9;skill|habilidade|9;goal|meta|9;dream|sonho|9;society|sociedade|9;government|governo|9;election|eleição|9;law|lei|9;health|saúde|9;education|educação|9;challenge|desafio|9;opportunity|oportunidade|9;experience|experiência|9;knowledge|conhecimento|9;however|no entanto|9;although|embora|9;despite|apesar de|9;therefore|portanto|9;meanwhile|enquanto isso|9;unemployment|desemprego|9;poverty|pobreza|9;equality|igualdade|9;freedom|liberdade|9;strength|força|9;weakness|fraqueza|9;advice|conselho|9;behavior|comportamento|9;' +
    'research|pesquisa científica|10;evidence|evidência|10;outcome|resultado|10;trend|tendência|10;resource|recurso|10;income|renda|10;wealth|riqueza|10;shortage|escassez|10;impact|impacto|10;benefit|benefício|10;risk|risco|10;issue|questão|10;approach|abordagem|10;aim|objetivo|10;claim|alegação|10;source|fonte|10;survey|pesquisa de opinião|10;rely on|depender de|10;deal with|lidar com|10;take part in|participar de|10;carry out|realizar|10;look forward to|ansiar por|10;nevertheless|mesmo assim|10;whereas|enquanto que|10;furthermore|além disso|10;consequently|consequentemente|10;' +
    'sustainable|sustentável|11;renewable|renovável|11;inequality|desigualdade|11;immigration|imigração|11;citizenship|cidadania|11;bias|viés|11;misinformation|desinformação|11;vaccine|vacina|11;pandemic|pandemia|11;innovation|inovação|11;artificial intelligence|inteligência artificial|11;workforce|mão de obra|11;wage|salário|11;tax|imposto|11;budget|orçamento|11;debt|dívida|11;inflation|inflação|11;interest rate|taxa de juros|11;stock market|bolsa de valores|11;lawsuit|processo judicial|11;scholarship|bolsa de estudos|11;deadline|prazo|11;drawback|desvantagem|11;widespread|generalizado|11;reliable|confiável|11;thorough|minucioso|11;' +
    'ubiquitous|onipresente|12;ambiguous|ambíguo|12;inevitable|inevitável|12;controversial|controverso|12;comprehensive|abrangente|12;feasible|viável|12;substantial|substancial|12;paradigm|paradigma|12;hypothesis|hipótese|12;ethics|ética|12;bureaucracy|burocracia|12;sovereignty|soberania|12;globalization|globalização|12;accountability|responsabilização|12;resilience|resiliência|12;hindsight|retrospectiva|12;outweigh|superar em importância|12;thrive|prosperar|12;ongoing|em andamento|12;stakeholder|parte interessada|12;insight|percepção profunda|12;leverage|alavancar|12');

  function R() { return Math.random(); }
  function pick(a) { return a[Math.floor(R() * a.length)]; }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function nivel() {   /* série(s) escolhida(s) na janela de disciplinas */
    var MX = window.RBX_MIX, ls = [];
    if (MX && MX.niv && MX.niv.length) MX.niv.forEach(function (x) { if (LV[x]) ls.push(LV[x]); });
    if (!ls.length) { var a = (typeof window.ANO !== 'undefined' ? +window.ANO : 0) || 7; ls = [a >= 6 && a <= 9 ? a : 7]; }
    return pick(ls);
  }
  function doNivel(list, L) {   /* itens da série; às vezes da série anterior (revisão) */
    var cur = list.filter(function (x) { return x.L === L; }), prev = list.filter(function (x) { return x.L === L - 1; });
    if (cur.length && (!prev.length || R() > .25)) return cur;
    if (prev.length) return prev;
    var ate = list.filter(function (x) { return x.L <= L; }); return ate.length ? ate : list;
  }
  function perto(list, L) { var n = list.filter(function (x) { return x.L <= L && x.L >= L - 2; }); if (n.length < 10) n = list.filter(function (x) { return x.L <= L; }); return n; }
  function tres(certa, cands) {   /* 3 erradas diferentes entre si e da certa */
    var out = [], seen = {}; seen[certa] = 1;
    shuf(cands).forEach(function (c) { if (c && !seen[c] && out.length < 3) { seen[c] = 1; out.push(c); } });
    return out.length === 3 ? out : null;
  }
  function regular(b) { return /e$/.test(b) ? b + 'd' : /[^aeiou]y$/.test(b) ? b.slice(0, -1) + 'ied' : b + 'ed'; }
  function mk(q, a, d, e, topic) { return d ? { q: q, a: a, d: d, e: e, topic: topic } : null; }
  var TP = 'Inglês: ';

  function irregular(L) {
    var all = perto(IRR, L), v = pick(doNivel(IRR, L)), T = TP + 'verbos irregulares', ptInf = v.pt, tipo = R();
    var outrosP = all.map(function (x) { return x.p; }), outrosPP = all.map(function (x) { return x.pp; });
    if (L >= 8 && tipo < .30) {   /* particípio passado */
      var c = v.pp;
      return mk('Qual é o particípio passado de “' + v.b + '” (' + ptInf + ')?', c, tres(c, [v.p !== c ? v.p : null, v.b !== c ? v.b : null, regular(v.b) !== c ? regular(v.b) : null].concat(outrosPP)),
        v.b + ' → ' + v.p + ' → ' + v.pp + ' (' + ptInf + ')', T);
    }
    if (L >= 8 && tipo < .45) {   /* present perfect */
      var c2 = v.pp;
      return mk('Complete: She has already ____ (' + v.b + ').', c2, tres(c2, [v.p !== c2 ? v.p : null, v.b !== c2 ? v.b : null, regular(v.b) !== c2 ? regular(v.b) : null].concat(outrosPP)),
        'Present perfect usa o particípio: ' + v.b + ' → ' + v.p + ' → ' + v.pp + '.', T);
    }
    if (tipo < .70 && v.b !== 'be') {   /* frase no passado */
      var c3 = v.p;
      return mk('Complete: Yesterday, I ____ (' + v.b + ').', c3, tres(c3, [v.pp !== c3 ? v.pp : null, v.b !== c3 ? v.b : null, regular(v.b) !== c3 ? regular(v.b) : null].concat(outrosP)),
        'Passado de ' + v.b + ': ' + v.p + ' (' + ptInf + ').', T);
    }
    if (tipo < .85) {   /* passado simples direto */
      var c4 = v.p;
      return mk('Qual é o passado de “' + v.b + '” (' + ptInf + ')?', c4, tres(c4, [v.pp !== c4 ? v.pp : null, v.b !== c4 ? v.b : null, regular(v.b) !== c4 ? regular(v.b) : null].concat(outrosP)),
        v.b + ' → ' + v.p + (L >= 8 ? ' → ' + v.pp : '') + ' (' + ptInf + ')', T);
    }
    var pts = all.map(function (x) { return x.pt; });   /* tradução */
    return mk('O que significa “to ' + v.b + '”?', v.pt, tres(v.pt, pts), 'to ' + v.b + ' = ' + v.pt + '.', T);
  }
  function traducao(lista, L, rotulo, verbo) {
    var x = pick(doNivel(lista, L)), ate = perto(lista, L), pre = verbo ? 'to ' : '';
    if (R() < .6) return mk('O que significa “' + pre + x.en + '”?', x.pt, tres(x.pt, ate.map(function (y) { return y.pt; })), pre + x.en + ' = ' + x.pt + '.', TP + rotulo);
    return mk('Como se diz “' + x.pt + '” em inglês?', pre + x.en, tres(pre + x.en, ate.map(function (y) { return pre + y.en; })), x.pt + ' = ' + pre + x.en + '.', TP + rotulo);
  }

  var api = { n: IRR.length + REG.length + VOC.length, irregulares: IRR.length };
  api.q = function () {
    var L = nivel(), r = R(), o = null, k = 0;
    while (!o && k++ < 6) {
      r = R();
      o = r < (L === 6 ? .30 : .42) ? irregular(L) : r < (L === 6 ? .50 : .62) ? traducao(REG, L, 'verbos regulares', true) : traducao(VOC, L, 'vocabulário', false);
    }
    return o;
  };
  window.RBX_ING = api;
})();
