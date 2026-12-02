/* RobIox — banco EXTRA de perguntas (Inglês 10 e Ed. Financeira 15). Soma-se ao banco original, sem substituí-lo.
   Formato: "nível|pergunta|certa|errada1|errada2|errada3|explicação" */
(function () {
  var B = window.RBXB; if (!B) return;
  var X = {
    10: {
      pc: [
        '1|Complete: He ____ eating lunch now.|is|am|are|be|He → is.', '1|Complete: We ____ walking to school.|are|is|am|be|We → are.', '1|Complete: The dog ____ sleeping.|is|are|am|be|The dog (it) → is.',
        '1|Complete: You ____ singing very well.|are|is|am|be|You → are.', '1|Complete: My parents ____ working today.|are|is|am|be|Parents é plural → are.', '2|Complete: She is ____ a letter.|writing|writeing|write|writed|write → writing (tira o e).',
        '2|Complete: They are ____ in the pool.|swimming|swiming|swim|swimmed|swim → swimming (dobra o m).', '2|Complete: I am ____ my homework.|doing|do|does|done|am + verbo-ing.', '2|Complete: The boys are ____ soccer.|playing|play|plays|played|are + playing.',
        '2|Complete: It is ____ outside.|raining|rain|rains|rained|is + raining.', '2|Negative: She ____ watching TV.|isn\'t|aren\'t|don\'t|doesn\'t|She → isn\'t (is not).', '2|Negative: I ____ sleeping.|am not|is not|are not|do not|I → am not.',
        '2|Question: ____ you studying?|Are|Is|Am|Do|You → Are.', '2|Question: ____ he running?|Is|Are|Am|Does|He → Is.', '3|Which sentence is correct?|She is cooking dinner.|She cooking dinner.|She is cook dinner.|She are cooking dinner.|Falta/erro do verbo to be ou -ing.',
        '3|Which sentence is correct?|We are sitting here.|We are siting here.|We is sitting here.|We sitting here.|sit → sitting (dobra o t).', '3|Which sentence is correct?|What are you doing?|What you are doing?|What do you doing?|What are you do?|Pergunta: What + are + you + doing?',
        '3|Which sentence is correct?|They are not playing.|They not are playing.|They aren\'t play.|They doesn\'t playing.|are + not + verbo-ing.', '3|Look! The baby ____ .|is smiling|smile|are smiling|smiles now|Present continuous: is + smiling.', '4|Choose the correct form: "make" in the continuous.|making|makeing|makking|maked|Tira o e e acrescenta -ing.'
      ],
      prep: [
        '1|The book is ___ the table (em cima).|on|in|under|at|on = em cima de.', '1|The cat is ___ the box (dentro).|in|on|under|at|in = dentro.', '1|The ball is ___ the chair (embaixo).|under|on|in|next|under = embaixo.',
        '1|The bank is ___ the school (ao lado).|next to|in|on|under|next to = ao lado de.', '1|I live ___ Brazil.|in|on|at|under|Países: in.', '2|The class starts ___ Monday.|on|in|at|to|Dias da semana: on.',
        '2|My birthday is ___ March.|in|on|at|to|Meses: in.', '2|I wake up ___ 6 o\'clock.|at|in|on|to|Horas: at.', '2|The library is ___ front of the school.|in|on|at|of|in front of = na frente de.',
        '2|The ball is ___ the two chairs (entre).|between|among|in|on|between = entre dois.', '2|He is ___ the bus stop (esperando no ponto).|at|in|on|to|at = em um ponto específico.', '2|We go ___ school by bus.|to|at|in|on|go to + lugar.',
        '3|The picture is ___ the wall.|on|in|at|to|on the wall = na parede.', '3|She is good ___ math.|at|in|on|of|good at = bom em.', '3|I am afraid ___ spiders.|of|from|at|in|afraid of = ter medo de.',
        '3|We arrived ___ the airport at noon.|at|in|on|to|arrive at + local pequeno.', '3|The cat jumped ___ the table.|onto|into|between|among|onto = para cima de.', '3|He walked ___ the park.|through|between|on|at|through = através de.',
        '4|The shop is ___ the bank and the pharmacy.|between|among|behind|on|between = entre duas coisas.', '4|She is interested ___ music.|in|on|at|of|interested in.'
      ],
      vb: [
        '1|Complete: You ___ my friend.|are|is|am|be|You → are.', '1|Complete: It ___ a big house.|is|are|am|be|It → is.', '1|Complete: We ___ students.|are|is|am|be|We → are.', '1|She ___ two brothers.|has|have|is|are|She → has.',
        '1|I ___ a red bike.|have|has|am|is|I → have.', '2|Question: ___ they at home?|Are|Is|Am|Do|They → Are.', '2|Negative: He ___ a teacher.|isn\'t|aren\'t|don\'t|doesn\'t|He → isn\'t.', '2|___ you have a pencil?|Do|Does|Are|Is|You → Do.',
        '2|___ she have a car?|Does|Do|Is|Are|She → Does.', '2|I ___ have a dog.|don\'t|doesn\'t|isn\'t|amn\'t|I → don\'t.', '2|He ___ like pizza.|doesn\'t|don\'t|isn\'t|aren\'t|He → doesn\'t.', '2|A bird ___ fly.|can|cans|is|does|can não leva s.',
        '3|I ___ swim very well.|can|am|do|have|can = poder/saber.', '3|You ___ study for the test.|should|should to|are|do|should + verbo puro.', '3|You ___ run in the classroom (proibido).|mustn\'t|don\'t must|aren\'t|can|mustn\'t = proibição.',
        '3|___ I borrow your pen?|Can|Do|Am|Is|Can I...? = posso...?', '3|They ___ to wear a uniform.|have|has|are|can|have to = ter que.', '4|She ___ to work on Saturdays.|has|have|is|does|She → has to.',
        '4|He ___ speak French.|can\'t|don\'t can|isn\'t|doesn\'t|can\'t = não consegue.', '4|There ___ three books on the table.|are|is|am|be|Plural → there are.'
      ],
      voc: [
        '1|Qual cor é "Blue"?|Azul|Verde|Amarelo|Roxo|blue = azul.', '1|O número "Eight" é:|8|6|9|18|eight = 8.', '1|O que significa "Dog"?|Cachorro|Gato|Cavalo|Porco|dog = cachorro.', '1|O que significa "Sad"?|Triste|Feliz|Bravo|Cansado|sad = triste.',
        '1|O que significa "Book"?|Livro|Caderno|Lápis|Mochila|book = livro.', '1|O que significa "Mother"?|Mãe|Pai|Irmã|Avó|mother = mãe.', '1|O que significa "Water"?|Água|Leite|Suco|Café|water = água.', '1|O que significa "House"?|Casa|Escola|Cidade|Porta|house = casa.',
        '2|O que significa "Shoulder"?|Ombro|Joelho|Cotovelo|Pescoço|shoulder = ombro.', '2|O que significa "Tomorrow"?|Amanhã|Ontem|Hoje|Agora|tomorrow = amanhã.', '2|O que significa "Breakfast"?|Café da manhã|Almoço|Jantar|Lanche|breakfast = café da manhã.',
        '2|O que significa "Uncle"?|Tio|Primo|Avô|Sobrinho|uncle = tio.', '2|O que significa "Scissors"?|Tesoura|Régua|Cola|Borracha|scissors = tesoura.', '2|"Thursday" é qual dia da semana?|Quinta-feira|Quarta-feira|Sexta-feira|Terça-feira|Thursday = quinta.',
        '2|O que significa "Neighbor"?|Vizinho|Amigo|Parente|Colega|neighbor = vizinho.', '3|O que significa "Knowledge"?|Conhecimento|Joelho|Faca|Nó|knowledge = conhecimento.', '3|O que significa "Environment"?|Meio ambiente|Entretenimento|Entrada|Empresa|environment = meio ambiente.',
        '3|O que significa "Enough"?|Suficiente|Muito|Pouco|Nenhum|enough = suficiente.', '3|"Scotland" é qual país?|Escócia|Irlanda|Holanda|Islândia|Scotland = Escócia.', '4|O que significa "Although"?|Embora|Também|Porque|Portanto|although = embora.'
      ],
      phr: [
        '1|Please ___ the TV (ligar).|turn on|turn off|take off|put off|turn on = ligar.', '1|Please ___ the light (apagar).|turn off|turn on|put on|take on|turn off = desligar/apagar.', '1|I ___ at 6 AM (acordar).|wake up|wake on|wake in|wake out|wake up = acordar.',
        '1|___ up! We are late.|Hurry|Hurry on|Hurry in|Hurry at|hurry up = apresse-se.', '1|___ down, please (sentar).|Sit|Stand|Get|Go|sit down = sentar.', '2|It\'s cold. ___ your jacket.|Put on|Put off|Take on|Turn on|put on = vestir.',
        '2|___ your shoes, please (tirar).|Take off|Take on|Put off|Turn off|take off = tirar.', '2|Don\'t ___ ! You can do it (desistir).|give up|give in|give on|give out|give up = desistir.', '2|I am ___ my keys (procurando).|looking for|looking at|looking after|looking up|look for = procurar.',
        '2|Let\'s ___ tonight (sair).|go out|go off|go in|go on|go out = sair.', '3|She ___ her little brother (cuida).|looks after|looks for|looks at|looks up|look after = cuidar de.',
        '3|Write ___ the answer (anotar).|down|in|on|off|write down = anotar.', '3|I need to ___ this word in the dictionary (procurar).|look up|look for|look after|look on|look up = procurar no dicionário.', '3|The plane ___ at 8 (decola).|takes off|takes on|gets off|puts off|take off = decolar.',
        '3|Please ___ your things (recolher).|pick up|pick off|pick out|pick in|pick up = pegar do chão.', '3|Come ___ , please (entrar).|in|on|off|up|come in = entrar.', '4|I ___ early every day (levantar da cama).|get up|get on|get in|get off|get up = levantar.',
        '4|The bus is late; I will ___ for it (esperar).|wait|stay|keep|put|wait for = esperar.', '4|We ran ___ of milk (acabou).|out|off|in|up|run out of = acabar.'
      ],
      fut: [
        '1|I ___ call you tomorrow.|will|am|do|have|will + verbo = futuro.', '1|It ___ rain tomorrow.|will|does|is|has|will + verbo.', '1|She ___ not come.|will|does|is|has|will not = won\'t.', '1|We are ___ to travel.|going|go|goes|went|are going to.',
        '1|He is going ___ study.|to|for|at|in|going TO.', '2|They ___ going to play soccer.|are|is|am|be|They → are going to.', '2|She ___ going to dance.|is|are|am|be|She → is going to.', '2|I ___ going to sleep.|am|is|are|be|I → am going to.',
        '2|Will you ___ to the party?|come|comes|coming|came|will + verbo puro.', '2|Negative: We ___ be late.|won\'t|willn\'t|don\'t|aren\'t|will not = won\'t.', '2|Question: ___ it rain tomorrow?|Will|Does|Is|Are|Will + sujeito + verbo.', '2|What are you ___ to do?|going|go|will|gonna do|What are you going to do?',
        '3|Look at the clouds! It ___ rain.|is going to|will to|goes to|is go to|Previsão com evidência: going to.', '3|I think she ___ pass the test.|will|is going|does|has|Opinião/previsão: will.', '3|Next year I ___ fourteen.|will be|will to be|am being|go to be|will + be.',
        '3|He ___ a doctor one day.|will be|wills be|is be|will being|will não leva s.', '3|We are ___ to visit our grandparents.|going|will|go|gonna visit|going to + verbo.', '4|Which one is a PLAN (plano já feito)?|I am going to travel in July.|I will travel in July maybe.|I travel will July.|I going travel July.|Planos: going to.',
        '4|Which is correct?|She won\'t go to school.|She willn\'t go to school.|She doesn\'t will go.|She won\'t to go.|won\'t + verbo puro.', '4|Which is correct?|They aren\'t going to come.|They don\'t going to come.|They won\'t going to come.|They not going to come.|are not going to.'
      ]
    },
    15: {
      '15_tra': [
        '1|O que é o salário?|Pagamento recebido pelo trabalho|Presente de aniversário|Imposto sobre compras|Dinheiro emprestado|Salário é o pagamento pelo trabalho realizado.', '1|O que é o 13º salário?|Pagamento extra pago no fim do ano|Salário dobrado todo mês|Prêmio sorteado|Desconto no imposto|É um salário a mais pago em dezembro.',
        '1|O que é FGTS?|Fundo que o trabalhador pode usar em certas situações|Imposto sobre carros|Tipo de empréstimo|Cartão de crédito|Fundo de Garantia do Tempo de Serviço.', '1|Quem trabalha por conta própria é:|Autônomo|Estagiário|Menor aprendiz|Aposentado|Autônomo trabalha por conta própria.',
        '1|O que é uma carteira de trabalho?|Documento que registra o vínculo de emprego|Carteira para guardar dinheiro|Cartão de banco|Certidão de nascimento|Registra empregos e direitos.', '2|O que significa "salário líquido"?|O valor que sobra depois dos descontos|O valor antes dos descontos|O valor dos impostos|O valor das férias|Líquido = depois dos descontos.',
        '2|O que significa "salário bruto"?|O valor antes dos descontos|O valor que cai na conta|O valor do FGTS|O 13º salário|Bruto = antes dos descontos.', '2|As férias dão direito a quantos dias de descanso (após 12 meses)?|30 dias|10 dias|60 dias|90 dias|São 30 dias de férias a cada período.',
        '2|O que é um currículo?|Resumo da sua formação e experiências|Contrato de trabalho|Boleto|Nota fiscal|Currículo apresenta quem você é para o empregador.', '2|O que é um MEI?|Microempreendedor Individual|Meio de pagamento|Moeda estrangeira|Imposto de renda|MEI = Microempreendedor Individual.',
        '2|O INSS é pago pelo trabalhador para garantir:|Aposentadoria e benefícios|Passagens de ônibus|Plano de internet|Desconto em lojas|O INSS é a previdência social.', '3|Qual é a idade mínima para ser jovem aprendiz?|14 anos|10 anos|18 anos|21 anos|A partir de 14 anos.',
        '3|Que documento comprova pagamento de salário e descontos?|Holerite (contracheque)|Boleto|Extrato do cartão|Nota fiscal|Holerite mostra o detalhamento.', '3|Hora extra é:|Hora trabalhada além da jornada, paga com adicional|Hora de almoço|Hora do intervalo|Hora de descanso paga em dobro|Hora extra tem adicional de pelo menos 50%.',
        '3|Qual item NÃO é um desconto comum no holerite?|Prêmio de loteria|INSS|Imposto de renda|Vale-transporte|Loteria não é desconto.', '3|O que é um empregador?|Quem contrata e paga o trabalhador|Quem recebe o salário|Quem presta concurso|Quem faz estágio|Empregador contrata.'
      ],
      '15_ren': [
        '1|O que é a poupança?|Aplicação simples e segura para guardar dinheiro|Empréstimo caro|Tipo de imposto|Cartão de crédito|A poupança é um investimento bem conhecido e de baixo risco.', '1|O que são juros?|Valor pago pelo uso do dinheiro no tempo|Desconto na compra|Taxa do banco para abrir conta|Prêmio de loteria|Juros remuneram o dinheiro emprestado ou aplicado.',
        '1|O Tesouro Direto é emitido por quem?|Governo federal|Empresa privada|Banco de bairro|Escola|Tesouro Direto = títulos públicos.', '1|Quem empresta dinheiro ao banco numa aplicação é:|O investidor|O devedor|O gerente|O fiscal|O investidor empresta e recebe juros.',
        '1|O que é rentabilidade?|O ganho de um investimento|A perda de um investimento|O imposto|A taxa do cartão|Rentabilidade é o retorno.', '2|CDB significa:|Certificado de Depósito Bancário|Cartão de Débito Básico|Conta de Débito Bancário|Crédito de Dinheiro Bruto|CDB é título emitido por banco.',
        '2|A Selic é:|A taxa básica de juros da economia|Um tipo de moeda|Um imposto federal|Um banco público|A Selic é definida pelo Banco Central.', '2|Renda fixa significa:|Regras de remuneração conhecidas na compra|Ganho sempre igual ao salário|Dinheiro guardado em casa|Investimento sem juros|Renda fixa tem regra definida.',
        '2|Qual investimento costuma ter MENOR risco?|Tesouro Selic|Ações de uma só empresa|Criptomoeda nova|Aposta em jogo|O Tesouro Selic é considerado muito seguro.', '2|O que é o vencimento de um título?|A data em que o investidor recebe o dinheiro de volta|A data da compra|A taxa do banco|O imposto|Vencimento = data final.',
        '2|O que é inflação?|Aumento geral dos preços|Queda geral dos preços|Aumento do salário mínimo|Taxa de juros do cartão|Inflação reduz o poder de compra.', '3|O que é liquidez?|Facilidade de transformar o investimento em dinheiro|Valor do investimento|Taxa de juros|Prazo de vencimento|Liquidez é a rapidez do resgate.',
        '3|O FGC protege o investidor até:|R$ 250 mil por CPF por instituição|R$ 5 mil|R$ 1 milhão|Qualquer valor|O limite do FGC é R$ 250 mil.', '3|O que é rendimento real?|Rendimento descontada a inflação|Rendimento sem desconto|Imposto pago|Valor aplicado|Real = depois da inflação.',
        '3|Juros compostos são:|Juros sobre juros|Juros iguais todo mês sobre o valor inicial|Juros que diminuem|Taxa do banco|Compostos rendem sobre o saldo acumulado.', '3|Investir por mais tempo, em geral, ajuda porque:|Os juros compostos se acumulam|O imposto some|O banco paga mais|O risco acaba|O tempo potencializa os juros.'
      ],
      '15_ris': [
        '1|O que é risco em um investimento?|Chance de perder dinheiro|Certeza de ganho|Taxa fixa|Prazo de pagamento|Risco = possibilidade de perda.', '1|Quem quer mais segurança deve escolher:|Investimento de baixo risco|Apostas|Promessas de lucro rápido|Dinheiro emprestado|Baixo risco = mais segurança.',
        '1|"Lucro garantido e muito alto" costuma ser sinal de:|Golpe|Investimento seguro|Poupança|Tesouro Direto|Promessa de ganho fácil é alerta.', '1|Diversificar é:|Não colocar todo o dinheiro em um só lugar|Gastar tudo|Guardar só na carteira|Investir só em uma ação|Diversificar reduz o risco.',
        '2|Em geral, quanto maior o risco...|Maior o retorno possível|Menor o retorno possível|Sempre igual|Zero|Risco e retorno andam juntos.', '2|O que é uma ação?|Pequena parte de uma empresa|Um empréstimo ao governo|Um tipo de poupança|Um imposto|Ação = parte do capital da empresa.',
        '2|Qual destes é mais arriscado?|Ações|Poupança|Tesouro Selic|CDB com liquidez diária|Ações oscilam bastante.', '2|O que é uma pirâmide financeira?|Golpe em que os primeiros são pagos com o dinheiro dos novos|Investimento do Tesouro|Tipo de poupança|Seguro de carro|Pirâmide = golpe.',
        '2|Antes de investir, o ideal é:|Montar uma reserva de emergência|Pegar empréstimo|Comprar a prazo|Gastar o 13º|Reserva de emergência vem primeiro.', '2|A reserva de emergência deve ficar em:|Investimento seguro e de fácil resgate|Ações de risco|Criptomoeda|Jogo|Precisa de liquidez e segurança.',
        '3|O que é volatilidade?|Intensidade das variações de preço|Prazo do investimento|Taxa fixa|Imposto|Volátil = oscila muito.', '3|Perfil conservador é de quem:|Prefere segurança a ganhos altos|Aceita perdas grandes|Gosta de apostas|Só compra ações|Conservador evita risco.',
        '3|Perfil arrojado aceita:|Mais risco por possível retorno maior|Nenhum risco|Só poupança|Só renda fixa|Arrojado tolera oscilações.', '3|"Não colocar todos os ovos na mesma cesta" ensina:|Diversificação|Gastar menos|Poupar em casa|Pedir empréstimo|É a ideia de diversificar.',
        '3|Um sinal de golpe é:|Pedir depósito urgente para liberar lucros|Contrato claro e registrado|Empresa autorizada pelo Banco Central|Taxas explicadas|Urgência e promessa alta são alertas.', '3|Onde conferir se uma instituição é autorizada?|Banco Central e CVM|Redes sociais|Amigos|Propaganda na TV|BC e CVM fiscalizam.'
      ],
      '15_cam': [
        '1|Qual é a moeda do Brasil?|Real|Dólar|Peso|Euro|Real (R$).', '1|Qual é a moeda dos Estados Unidos?|Dólar|Real|Libra|Euro|Dólar (US$).', '1|Qual é a moeda usada em países da Europa como França e Alemanha?|Euro|Libra|Dólar|Peso|Euro (€).',
        '1|Qual é a moeda do Reino Unido?|Libra esterlina|Euro|Dólar|Iene|Libra (£).', '1|Qual é a moeda do Japão?|Iene|Yuan|Won|Peso|Iene (¥).', '2|Câmbio é:|Troca de uma moeda por outra|Imposto sobre compras|Taxa do cartão|Investimento do governo|Câmbio = conversão de moedas.',
        '2|Se US$ 1 = R$ 5,00, quanto custa US$ 10?|R$ 50,00|R$ 15,00|R$ 5,00|R$ 500,00|10 × 5 = 50.', '2|Se US$ 1 = R$ 5,00, quantos dólares compro com R$ 100?|20|50|500|5|100 ÷ 5 = 20.', '2|Se o dólar sobe, viajar para os EUA fica:|Mais caro|Mais barato|Igual|Grátis|Dólar alto = viagem mais cara.',
        '2|Se o dólar cai, produtos importados tendem a ficar:|Mais baratos|Mais caros|Iguais|Proibidos|Dólar baixo = importação mais barata.', '2|Onde é seguro trocar dinheiro?|Casas de câmbio e bancos autorizados|Com desconhecidos na rua|Em sites suspeitos|Em qualquer esquina|Use instituições autorizadas.',
        '3|Se € 1 = R$ 6,00, quanto custa € 25?|R$ 150,00|R$ 31,00|R$ 100,00|R$ 6,25|25 × 6 = 150.', '3|Se € 1 = R$ 6,00, quantos euros compro com R$ 120?|20|720|60|12|120 ÷ 6 = 20.', '3|O IOF é:|Imposto sobre operações financeiras, inclusive câmbio|Taxa da poupança|Moeda estrangeira|Tipo de cartão|IOF incide sobre câmbio e crédito.',
        '3|Cotação é:|O preço de uma moeda em outra|O peso da moeda|O desenho da cédula|O imposto|Cotação = valor de conversão.', '3|Spread cambial é:|Diferença entre o preço de compra e de venda|Taxa de juros da poupança|Um tipo de moeda|Imposto de renda|Spread é a diferença entre as cotações.'
      ],
      '15_emp': [
        '1|O que é empreender?|Criar e administrar um negócio|Gastar todo o salário|Pegar dinheiro emprestado sem pagar|Ser funcionário apenas|Empreender = abrir e tocar um negócio.', '1|O que é lucro?|O que sobra depois de pagar os custos|Todo o dinheiro das vendas|O valor do aluguel|O imposto|Lucro = receita − custos.',
        '1|O que é um cliente?|Quem compra o produto ou serviço|Quem vende|Quem fiscaliza|Quem entrega|Cliente compra.', '1|O que é capital de giro?|Dinheiro para manter o negócio funcionando|Moeda estrangeira|Imposto|Salário do dono|Giro = despesas do dia a dia.',
        '1|O que é custo?|Gasto para produzir ou vender|Lucro final|Dinheiro recebido|Prêmio|Custo é o que se gasta.', '2|Receita é:|Dinheiro que entra com as vendas|Dinheiro que sai|Imposto|Lucro menos custo|Receita = vendas.', '2|Se vendi R$ 500 e gastei R$ 300, meu lucro foi:|R$ 200|R$ 800|R$ 300|R$ 500|500 − 300 = 200.',
        '2|Preço de venda deve cobrir:|Custos e dar lucro|Só o aluguel|Só o produto|Só o imposto|Preço = custos + lucro.', '2|O SEBRAE ajuda:|Micro e pequenos empresários|Grandes bancos|Governos estrangeiros|Apenas estudantes|O SEBRAE apoia pequenos negócios.', '2|O que é um plano de negócios?|Documento que organiza ideias, custos e metas|Contrato de aluguel|Nota fiscal|Cartão de visita|Plano organiza o empreendimento.',
        '2|Fluxo de caixa é:|Controle das entradas e saídas de dinheiro|Lista de clientes|Estoque|Imposto|Fluxo de caixa acompanha o dinheiro.', '3|Margem de lucro é:|Percentual de lucro sobre a venda|Valor do imposto|Total de custos|Estoque|Margem = lucro ÷ venda.', '3|Se vendo por R$ 100 e meu custo é R$ 60, a margem de lucro é:|40%|60%|100%|10%|Lucro 40 ÷ 100 = 40%.',
        '3|Ponto de equilíbrio é quando:|Receita = custos (sem lucro nem prejuízo)|Lucro máximo|Prejuízo total|Estoque zerado|Equilíbrio: nem lucro nem perda.', '3|Por que emitir nota fiscal?|Comprova a venda e cumpre a lei|Aumenta o custo sem motivo|É opcional sempre|Serve só de enfeite|Nota fiscal formaliza a venda.',
        '3|Misturar dinheiro pessoal com o do negócio:|Atrapalha o controle financeiro|Ajuda sempre|É obrigatório|Reduz impostos|Separe as contas.'
      ],
      '15_pla': [
        '1|O que é orçamento?|Planejamento de ganhos e gastos|Compra a prazo|Tipo de cartão|Imposto|Orçamento organiza o dinheiro.', '1|O que é gasto essencial?|Algo necessário, como comida e moradia|Um luxo|Um brinde|Um jogo|Essencial = necessidade.', '1|O que é poupar?|Guardar parte do dinheiro|Gastar tudo|Emprestar sem juros|Pagar imposto|Poupar = guardar.',
        '1|Ao receber R$ 100 e gastar R$ 80, quanto sobra?|R$ 20|R$ 180|R$ 80|R$ 100|100 − 80 = 20.', '1|Antes de comprar algo caro, o ideal é:|Pesquisar preços e pensar se precisa|Comprar na hora|Pegar emprestado|Parcelar sem olhar juros|Pense antes de comprar.', '2|A regra 50-30-20 sugere:|50% necessidades, 30% desejos, 20% poupança|50% desejos|Gastar tudo|Poupar 100%|É uma divisão simples do orçamento.',
        '2|Dívida é:|Dinheiro que se deve pagar|Dinheiro guardado|Lucro|Salário|Dívida = obrigação de pagar.', '2|Comprar a prazo geralmente:|Pode ter juros e custar mais|É sempre mais barato|Não tem custo|Dá desconto|Cuidado com os juros embutidos.', '2|O cartão de crédito:|É um empréstimo de curto prazo|Gera dinheiro|É poupança|É sempre grátis|Pagar a fatura inteira evita juros.',
        '2|O que é reserva de emergência?|Dinheiro guardado para imprevistos|Dinheiro para viagem|Prêmio|Empréstimo|Reserva cobre imprevistos.', '2|Desejo é:|Algo que queremos mas não é essencial|Algo necessário|Um imposto|Uma dívida|Desejo ≠ necessidade.', '3|Juros do cartão rotativo são:|Muito altos|Zero|Negativos|Iguais à poupança|Evite o rotativo.',
        '3|O que é consumo consciente?|Comprar pensando em necessidade, preço e impacto|Comprar por impulso|Comprar tudo em promoção|Usar só crédito|Consumo consciente evita desperdício.', '3|Meta financeira é:|Objetivo com valor e prazo|Imposto|Dívida|Brinde|Ex.: juntar R$ 600 em 6 meses.', '3|Para juntar R$ 600 em 6 meses, guardo por mês:|R$ 100|R$ 60|R$ 600|R$ 360|600 ÷ 6 = 100.',
        '3|Parcelar em 10x de R$ 50 custa no total:|R$ 500|R$ 60|R$ 50|R$ 5000|10 × 50 = 500.', '3|Comprar à vista com desconto geralmente:|Economiza dinheiro|Aumenta a dívida|Gera juros|É proibido|Desconto reduz o preço.'
      ]
    }
  };
  function parse(arr) { return arr.map(function (s) { var a = s.split('|'); return { t: +a[0], q: a[1], a: a[2], d: [a[3], a[4], a[5]], e: a[6] || '' }; }); }
  Object.keys(X).forEach(function (ano) {
    Object.keys(X[ano]).forEach(function (k) {
      var ex = parse(X[ano][k]), orig = B.G[ano] && B.G[ano][k]; if (!orig) return;
      B.G[ano][k] = function (t) {
        /* ~50% do banco novo, para somar variedade ao original */
        if (Math.random() < .5) {
          var c = ex.filter(function (x) { return x.t === t; }); if (!c.length) c = ex.filter(function (x) { return Math.abs(x.t - t) <= 1; }); if (!c.length) c = ex;
          var x = c[Math.floor(Math.random() * c.length)]; return { q: x.q, a: String(x.a), d: x.d.slice(), e: x.e };
        }
        return orig(t);
      };
    });
  });
  window.RBX_EXTRA_N = Object.keys(X).reduce(function (n, a) { return n + Object.keys(X[a]).reduce(function (m, k) { return m + X[a][k].length; }, 0); }, 0);
})();
