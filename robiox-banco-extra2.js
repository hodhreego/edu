/* RobIox — banco EXTRA 2 de perguntas (Inglês 10 e Ed. Financeira 15), mesmos assuntos do banco original. Soma-se ao banco anterior.
   Formato: "nível|pergunta|certa|errada1|errada2|errada3|explicação" */
(function () {
  var B = window.RBXB; if (!B) return;
  var X = {
    10: {
      pc: [
        '1|Complete: They ____ playing video games.|are|is|am|be|They → are.', '1|Complete: I ____ reading a book.|am|is|are|be|I → am.', '1|Complete: The baby ____ crying.|is|are|am|be|The baby (it) → is.',
        '1|Complete: Tom and Ana ____ dancing.|are|is|am|be|Tom and Ana = they → are.', '1|Complete: My mother ____ cooking.|is|are|am|be|My mother (she) → is.', '2|Complete: He is ____ a song.|singing|sing|sings|sang|is + verbo-ing.',
        '2|Complete: We are ____ English.|studying|study|studys|studyed|study → studying.', '2|Complete: She is ____ a cake.|making|make|makeing|maked|make → making (tira o e).', '2|Complete: The kids are ____ in the park.|running|runing|run|runned|run → running (dobra o n).',
        '2|Negative: They ____ listening.|aren\'t|isn\'t|don\'t|doesn\'t|They → aren\'t.', '2|Question: ____ she working?|Is|Are|Am|Do|She → Is.', '2|Question: ____ they sleeping?|Are|Is|Am|Does|They → Are.',
        '3|Which sentence is correct?|I am eating now.|I eating now.|I am eat now.|I eats now.|am + eating.', '3|Which is a Present Continuous question?|Is he playing?|Does he plays?|He is play?|Is he plays?|Is + sujeito + verbo-ing.', '3|"Look! It is snowing." Quando acontece?|Agora|Todo dia|Ontem|Amanhã|Present Continuous = agora.'
      ],
      prep: [
        '1|The pen is ___ the bag (dentro).|in|on|under|at|in = dentro.', '1|The lamp is ___ the desk (em cima).|on|in|under|between|on = em cima.', '1|The dog is ___ the table (embaixo).|under|on|in|at|under = embaixo.',
        '1|My school is ___ the park (perto).|near|on|under|in|near = perto de.', '2|I wake up ___ 7 o\'clock.|at|on|in|to|Horas: at.', '2|My birthday is ___ May.|in|on|at|to|Meses: in.',
        '2|We have class ___ Friday.|on|in|at|by|Dias: on.', '2|The shop is ___ the bank and the school.|between|on|under|at|between = entre dois.', '2|The bus stop is ___ the school (em frente).|in front of|behind|under|between|in front of = em frente.',
        '2|The garden is ___ the house (atrás).|behind|in front of|on|between|behind = atrás de.', '3|She was born ___ 2010.|in|on|at|by|Anos: in.', '3|I go to school ___ bus.|by|on|at|in|by bus = de ônibus.',
        '3|The meeting is ___ 3 PM.|at|in|on|by|Horas: at.', '3|We eat dinner ___ the evening.|in|on|at|by|Partes do dia: in the evening.', '3|He is good ___ math.|at|in|on|of|good at = bom em.'
      ],
      vb: [
        '1|Complete: I ____ a student.|am|is|are|be|I → am.', '1|Complete: She ____ happy.|is|are|am|be|She → is.', '1|Complete: They ____ my friends.|are|is|am|be|They → are.',
        '1|He ____ a dog.|has|have|is|are|He → has.', '1|We ____ two cats.|have|has|is|are|We → have.', '2|Past of "go":|went|goed|gone|going|go → went.',
        '2|Past of "eat":|ate|eated|eaten|eating|eat → ate.', '2|Past of "see":|saw|seen|seed|sawed|see → saw.', '2|Past: Yesterday I ____ to school.|went|go|goes|going|yesterday → passado.',
        '2|Negative: She ____ like pizza.|doesn\'t|don\'t|isn\'t|aren\'t|She → doesn\'t.', '2|Question: ____ you like music?|Do|Does|Are|Is|You → Do.', '3|Question: ____ he play soccer?|Does|Do|Is|Are|He → Does.',
        '3|Past of "buy":|bought|buyed|buys|boughted|buy → bought.', '3|Complete: She ____ TV every night.|watches|watch|watching|watchs|She + verbo com -es (watch → watches).', '3|Choose the correct sentence:|He has a car.|He have a car.|He haves a car.|He is a car.|He → has.'
      ],
      voc: [
        '1|O que significa "Cat"?|Gato|Cachorro|Pássaro|Peixe|cat = gato.', '1|O que significa "Red"?|Vermelho|Azul|Verde|Amarelo|red = vermelho.', '1|O número "Five" é:|5|4|6|15|five = 5.',
        '1|O que significa "Happy"?|Feliz|Triste|Bravo|Cansado|happy = feliz.', '1|O que significa "House"?|Casa|Escola|Carro|Janela|house = casa.', '2|O que significa "Breakfast"?|Café da manhã|Almoço|Jantar|Lanche|breakfast = café da manhã.',
        '2|O que significa "Library"?|Biblioteca|Livraria|Escola|Mercado|library = biblioteca.', '2|O que significa "Money"?|Dinheiro|Moeda|Banco|Preço|money = dinheiro.', '2|O que significa "Cheap"?|Barato|Caro|Grande|Novo|cheap = barato.',
        '2|O que significa "Expensive"?|Caro|Barato|Pesado|Antigo|expensive = caro.', '2|O que significa "Tuesday"?|Terça-feira|Quarta-feira|Quinta-feira|Sábado|Tuesday = terça.', '3|O que significa "Neighbor"?|Vizinho|Amigo|Parente|Professor|neighbor = vizinho.',
        '3|O que significa "Weather"?|Clima / tempo|Semana|Estação|Hora|weather = tempo (clima).', '3|O que significa "Strong"?|Forte|Fraco|Rápido|Alto|strong = forte.', '3|O que significa "Borrow"?|Pegar emprestado|Emprestar|Comprar|Vender|borrow = pegar emprestado.'
      ],
      phr: [
        '1|I ___ at 7 AM (levantar).|get up|get on|get in|get off|get up = levantar.', '1|Please ___ your shoes (calçar).|put on|put off|take on|turn on|put on = vestir/calçar.', '1|___ your jacket, it is hot (tirar).|Take off|Take on|Put on|Turn on|take off = tirar a roupa.',
        '1|Please ___ the music (desligar).|turn off|turn on|put on|take on|turn off = desligar.', '2|Please ___ the word in the dictionary (procurar).|look up|look at|look for|look out|look up = pesquisar.', '2|I ___ my keys (procuro).|am looking for|am looking up|am looking at|am looking out|look for = procurar.',
        '2|Please ___ the TV (olhar para).|look at|look up|look for|look out|look at = olhar para.', '2|Do not ___! (desistir)|give up|give in|give out|give off|give up = desistir.',
        '2|Please ___ your hand (levantar).|put up|put on|put off|put out|put up = levantar.', '3|"Look out!" significa:|Cuidado!|Olhe ali!|Procure!|Saia!|Look out = cuidado.', '3|"Find out" significa:|Descobrir|Perder|Achar o caminho|Sair|find out = descobrir.',
        '3|"Run out of" significa:|Ficar sem|Correr para fora|Fugir|Sair rápido|run out of = acabar.', '3|"Turn down" the radio (abaixar):|turn down|turn up|turn on|turn off|turn down = diminuir o volume.', '3|"Turn up" the TV significa:|Aumentar o volume|Desligar|Abaixar|Trocar de canal|turn up = aumentar.'
      ],
      fut: [
        '1|Complete: I ____ help you.|will|am|do|have|will + verbo.', '1|Complete: It ____ be sunny.|will|does|is|has|will + verbo.', '1|Complete: We ____ come tomorrow.|will|do|are|have|will + verbo.',
        '1|Complete: She is ____ to travel.|going|go|goes|went|is going to.', '2|Negative: I ____ go.|won\'t|don\'t|am not will|not will|won\'t = will not.', '2|Question: ____ you help me?|Will|Do|Are|Did|Will you...?',
        '2|"I am going to study." Quando?|Futuro|Passado|Presente sempre|Ontem|be going to = futuro.', '2|Complete: They ____ going to play.|are|is|am|will|They → are going to.', '2|Complete: He is going ____ a cake.|to bake|bake|baking|baked|going to + verbo.',
        '2|"Tomorrow" é:|Amanhã|Ontem|Hoje|Agora|tomorrow = amanhã.', '3|Which sentence is future?|I will call you.|I called you.|I am calling you.|I call you.|will + verbo.', '3|"Next week" significa:|Semana que vem|Semana passada|Toda semana|Hoje|next week = próxima semana.',
        '3|Complete: It ____ rain, take an umbrella.|is going to|did|was|does|is going to (previsão).', '3|"I\'ll" é a forma curta de:|I will|I am|I have|I had|I\'ll = I will.', '3|"Tonight" significa:|Hoje à noite|Ontem à noite|Amanhã cedo|Toda noite|tonight = esta noite.'
      ]
    },
    15: {
      '15_tra': [
        '1|O que é uma carteira de trabalho?|Documento que registra o emprego formal|Cartão de crédito|Extrato bancário|Boleto|É o registro dos contratos de trabalho.', '1|O que é hora extra?|Trabalho além do horário, com pagamento maior|Folga remunerada|Desconto no salário|Prêmio do mês|Hora extra é paga com adicional.',
        '1|Quem tem carteira assinada é:|Trabalhador com registro formal|Aposentado|Empresário|Estudante|Carteira assinada = emprego formal.', '1|O que é renda?|Dinheiro que se recebe|Dinheiro que se gasta|Dívida|Imposto|Renda é o que entra.',
        '2|O que é salário líquido?|O que sobra depois dos descontos|O salário antes dos descontos|O 13º salário|O valor do FGTS|Bruto menos descontos = líquido.', '2|O que é salário bruto?|Valor antes dos descontos|Valor depois dos descontos|Só o 13º|Só as férias|Bruto = total antes dos descontos.',
        '2|As férias dão direito a:|Descansar e receber 1/3 a mais|Trabalhar dobrado|Perder o salário|Pagar imposto extra|Férias têm adicional de 1/3.', '2|Microempreendedor individual é:|MEI|CLT|INSS|FGTS|MEI = pequeno empreendedor formalizado.',
        '2|Um bico ou freelance é:|Trabalho eventual sem vínculo fixo|Emprego fixo|Aposentadoria|Estágio obrigatório|Freela = trabalho avulso.', '3|O que é rescisão do contrato?|O fim do contrato de trabalho|O começo do contrato|Aumento de salário|Promoção|Rescisão = encerramento.',
        '3|O vale-transporte serve para:|Ir e voltar do trabalho|Pagar o aluguel|Comprar roupas|Pagar a internet|VT ajuda no deslocamento.', '3|O que é a CLT?|Leis que regulam o trabalho formal|Um imposto|Um banco|Um cartão|Consolidação das Leis do Trabalho.',
        '3|Jornada de trabalho é:|O tempo que se trabalha por dia|O salário|As férias|O imposto|Jornada = horas de trabalho.', '3|Contribuir para o INSS ajuda a garantir:|Aposentadoria|Desconto em lojas|Passagem grátis|Internet|INSS = previdência.'
      ],
      '15_ren': [
        '1|O que é poupar?|Guardar parte do dinheiro|Gastar tudo|Pegar emprestado|Pagar imposto|Poupar = guardar.', '1|O que é um investimento?|Aplicar dinheiro esperando ganhar mais|Gastar à toa|Perder dinheiro|Pagar conta|Investir busca rendimento.', '1|Juros são:|Valor cobrado ou pago pelo uso do dinheiro|Um presente|Um imposto sobre carros|Um tipo de moeda|Juros = preço do dinheiro no tempo.',
        '2|A poupança é considerada:|Investimento simples e seguro|Investimento de alto risco|Dívida|Imposto|Poupança é conservadora.', '2|O Tesouro Direto é:|Título público vendido pelo governo|Um cartão|Uma moeda|Um banco|Você empresta ao governo.', '2|CDB é:|Título de renda fixa emitido por bancos|Cartão de débito|Conta bancária|Imposto|CDB = Certificado de Depósito Bancário.',
        '2|Renda fixa significa:|Rendimento definido de forma previsível|Rendimento imprevisível|Sem rendimento|Só para ricos|Fixa = regra conhecida.', '2|Se a inflação é maior que o rendimento:|Você perde poder de compra|Você fica mais rico|Nada muda|O banco paga mais|Rendimento real negativo.', '2|Reserva de emergência serve para:|Imprevistos|Passeios|Compras por impulso|Apostas|Reserva cobre imprevistos.',
        '3|Juros compostos são:|Juros sobre juros|Juros só sobre o capital|Juros zerados|Desconto|Compostos crescem mais rápido.', '3|A taxa Selic é:|Taxa básica de juros do Brasil|Taxa do cartão|Imposto|Preço do dólar|Selic guia os juros.', '3|Qual rende mais em 10 anos?|Juros compostos|Juros simples|Guardar embaixo do colchão|Gastar|Compostos acumulam.',
        '3|Aplicar R$ 100 a 10% ao ano (simples) rende em 1 ano:|R$ 10|R$ 1|R$ 100|R$ 110|10% de 100 = 10.', '3|Liquidez diária significa:|Pode resgatar a qualquer dia|Só resgata no fim|Não pode resgatar|Paga imposto todo dia|Liquidez = acesso rápido.', '3|IPCA mede:|A inflação oficial|O dólar|O salário|O desemprego|IPCA = índice de preços.'
      ],
      '15_ris': [
        '1|O que é risco?|Chance de perder ou de o resultado ser diferente do esperado|Garantia de lucro|Um imposto|Um banco|Risco = incerteza.', '1|Quem corre mais risco?|Quem aplica tudo em um único lugar|Quem diversifica|Quem poupa|Quem não gasta|Diversificar reduz risco.', '1|Investimento seguro costuma render:|Menos|Muito mais|Sempre lucro absurdo|Zero imposto|Mais segurança, menos retorno.',
        '2|Diversificar é:|Dividir o dinheiro em vários investimentos|Colocar tudo em um|Gastar|Emprestar|Não colocar todos os ovos na mesma cesta.', '2|Perfil arrojado:|Aceita mais risco por mais retorno|Odeia risco|Não investe|Só poupa|Arrojado aceita oscilar.', '2|Prometeram lucro garantido e muito alto. Isso é:|Sinal de golpe|Oportunidade segura|Normal|Tesouro Direto|Retorno alto sem risco não existe.',
        '2|Ações são:|Pequenas partes de uma empresa|Dívidas|Imposto|Moeda estrangeira|Acionista é sócio.', '2|Pirâmide financeira é:|Golpe que paga com o dinheiro dos novos entrantes|Investimento seguro|Um banco|Imposto|Pirâmide quebra.', '2|Antes de investir você deve:|Entender onde está colocando|Seguir o que disseram sem pensar|Emprestar o cartão|Dar a senha|Conhecimento reduz risco.',
        '3|Risco x retorno:|Quanto maior o retorno esperado, maior o risco|São sempre iguais|Não têm relação|Quanto maior o risco, menor o retorno sempre|Relação direta.', '3|Fundo garantidor (FGC) protege:|Parte do dinheiro em bancos que quebram|Contra a inflação|Contra o roubo de celular|Contra o desemprego|FGC cobre até R$ 250 mil por CPF.', '3|Perder dinheiro vendendo na baixa é:|Risco de mercado|Imposto|Taxa fixa|Poupança|Preço pode cair.',
        '3|Apostas e jogos de azar são:|Alto risco, sem planejamento|Investimento seguro|Renda fixa|Poupança|Perdem a maioria.', '3|Proteger-se contra golpes inclui:|Nunca passar senha e códigos|Passar a senha a quem liga|Clicar em qualquer link|Dar o cartão|Dados são pessoais.'
      ],
      '15_cam': [
        '1|Câmbio é:|Troca de uma moeda por outra|Um imposto|Um banco|Um cartão|Câmbio = conversão.', '1|O dólar é a moeda dos:|Estados Unidos|Reino Unido|Japão|Brasil|Dólar americano.', '1|A moeda do Brasil é:|Real|Dólar|Euro|Peso|Real (R$).',
        '2|Se o dólar sobe, comprar produtos importados fica:|Mais caro|Mais barato|Igual|De graça|Dólar alto, importado caro.', '2|Se o dólar vale R$ 5, US$ 10 valem:|R$ 50|R$ 15|R$ 5|R$ 500|10 × 5 = 50.', '2|O euro é usado em:|Vários países da Europa|Só na França|Só nos EUA|Brasil|Zona do euro.',
        '2|Quem viaja ao exterior precisa:|Trocar moeda ou usar cartão internacional|Nada|Só mala|Só passaporte|Moeda local é necessária.', '2|IOF é:|Imposto sobre operações financeiras|Um cartão|Um banco|Uma moeda|IOF incide no câmbio.', '3|Se R$ 100 compram US$ 20, a cotação é:|R$ 5 por dólar|R$ 20 por dólar|R$ 2 por dólar|R$ 0,20 por dólar|100 ÷ 20 = 5.',
        '3|Se US$ 1 = R$ 5 e o dólar vai para R$ 6, o real:|Desvaloriza|Valoriza|Fica igual|Some|Mais reais por dólar.', '3|Spread é:|Diferença entre compra e venda|Taxa da poupança|Moeda|Imposto|Lucro da casa de câmbio.', '3|Cotação turismo costuma ser:|Mais cara que a comercial|Mais barata|Igual sempre|Zero|Inclui taxas.',
        '3|Moeda estrangeira também é chamada de:|Divisa|Cédula nacional|Moeda local|Troco|Divisas = moedas de outros países.'
      ],
      '15_emp': [
        '1|Empreender é:|Criar e tocar um negócio|Só trabalhar para alguém|Apenas estudar|Só gastar|Empreendedor cria negócio.', '1|Lucro é:|Receita menos despesas|Só a receita|Só a despesa|O imposto|Lucro = ganho depois dos custos.', '1|Receita é:|Dinheiro que entra com as vendas|Dinheiro que sai|Imposto|Dívida|Receita = entrada.',
        '2|Custo é:|Gasto para produzir ou manter o negócio|Lucro|Receita|Salário do cliente|Custos reduzem o lucro.', '2|Capital de giro é:|Dinheiro para o dia a dia do negócio|Imposto|Lucro final|Dívida|Giro mantém a empresa funcionando.', '2|Preço de venda deve cobrir:|Custos e lucro|Só o lucro|Só o imposto|Nada|Preço = custos + lucro.',
        '2|Um bom atendimento ajuda a:|Fidelizar clientes|Perder clientes|Aumentar custo sem retorno|Ter prejuízo|Cliente satisfeito volta.', '2|Prejuízo ocorre quando:|Despesas superam receitas|Receita supera despesas|Há lucro|Não há vendas|Prejuízo = lucro negativo.', '2|CNPJ identifica:|Uma empresa|Uma pessoa|Um carro|Um banco|CNPJ = empresa.',
        '3|Se vende por R$ 50 e o custo é R$ 30, o lucro por unidade é:|R$ 20|R$ 80|R$ 30|R$ 50|50 − 30 = 20.', '3|Margem de lucro é:|Percentual do lucro sobre o preço|Taxa de juros|Imposto|Salário|Margem mostra rentabilidade.', '3|Ponto de equilíbrio é quando:|Lucro é zero|Lucro é máximo|Prejuízo é máximo|Não há vendas|Receita = despesas.',
        '3|Plano de negócios serve para:|Planejar o negócio antes de começar|Pagar imposto|Abrir conta|Contratar|Planejar reduz risco.'
      ],
      '15_pla': [
        '1|Planejar o orçamento é:|Organizar quanto entra e quanto sai|Gastar sem pensar|Pegar empréstimo|Pagar juros|Orçamento = controle.', '1|Gasto essencial é:|Moradia e comida|Brinquedo novo|Viagem|Jogo|Essencial é necessário.', '1|Uma meta financeira é:|Objetivo com valor e prazo|Um imposto|Um golpe|Um cartão|Meta orienta o plano.',
        '2|A regra 50-30-20 sugere:|50% necessidades, 30% desejos, 20% poupança|Tudo em desejos|Tudo em poupança|Sem planejamento|Divide a renda.', '2|Se ganha R$ 1.000 e poupa 20%, guarda:|R$ 200|R$ 20|R$ 2.000|R$ 100|20% de 1000 = 200.', '2|Compra por impulso é:|Compra sem planejamento|Compra planejada|Poupança|Investimento|Impulso = sem pensar.',
        '2|Antes de comprar é bom:|Pesquisar preços|Comprar o primeiro|Pegar emprestado|Ignorar o orçamento|Pesquisa economiza.', '2|Desejo é:|Algo que queremos, mas não é essencial|Necessidade básica|Conta de luz|Comida|Desejo pode esperar.', '2|Dívida em atraso gera:|Juros e multa|Desconto|Prêmio|Nada|Atraso encarece.',
        '3|Se ganha R$ 2.000 e gasta R$ 2.300, está:|No vermelho|No azul|Equilibrado|Poupando|Gasta mais que ganha.', '3|Para juntar R$ 600 em 6 meses, deve guardar por mês:|R$ 100|R$ 60|R$ 600|R$ 10|600 ÷ 6 = 100.', '3|Parcelar sem juros e sem planejar:|Pode comprometer o orçamento futuro|É sempre seguro|Aumenta a renda|Elimina dívidas|Parcelas somam.',
        '3|Fundo de emergência ideal cobre:|3 a 6 meses de gastos|1 dia|1 hora|Nada|Reserva para imprevistos.', '3|Uma planilha de gastos ajuda a:|Enxergar para onde o dinheiro vai|Aumentar dívidas|Esconder gastos|Pagar imposto|Registrar é controlar.'
      ]
    }
  };
  function parse(arr) { return arr.map(function (s) { var a = s.split('|'); return { t: +a[0], q: a[1], a: a[2], d: [a[3], a[4], a[5]], e: a[6] || '' }; }); }
  Object.keys(X).forEach(function (ano) {
    Object.keys(X[ano]).forEach(function (k) {
      var ex = parse(X[ano][k]), orig = B.G[ano] && B.G[ano][k]; if (!orig) return;
      B.G[ano][k] = function (t) {
        if (Math.random() < .5) {   /* metade do banco novo (já misturado com o anterior), metade do que já existia */
          var c = ex.filter(function (x) { return x.t === t; }); if (!c.length) c = ex.filter(function (x) { return Math.abs(x.t - t) <= 1; }); if (!c.length) c = ex;
          var x = c[Math.floor(Math.random() * c.length)]; return { q: x.q, a: String(x.a), d: x.d.slice(), e: x.e };
        }
        return orig(t);
      };
    });
  });
  window.RBX_EXTRA2_N = Object.keys(X).reduce(function (n, a) { return n + Object.keys(X[a]).reduce(function (m, k) { return m + X[a][k].length; }, 0); }, 0);
})();
