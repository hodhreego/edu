# PROGRESSO — 10 tarefas (cópia local, NÃO publicado)

Data: 2026-12-23. Autorização do Rodrigo para processar esta cópia só para as 10 tarefas.
Nada publicado no GitHub, nada apagado, `alunos-rco.js`/login/senhas/planilha/`config.js`/`robiox*` não abertos nem editados.
Testes: sintaxe JS (`node --check`), simulações de lógica com DOM mínimo em Node e `verificar-site.py`.
Sem teste em navegador/aparelho real (não abrir config.js nesta tarefa).

## 1. Legendas das disciplinas — catalogo.js
Séries conferidas a partir dos jogos de cada disciplina: mat e fin 6º–9º + 1ª–3ª EM;
fil 1ª–2ª EM; geo 9º + 1ª EM; his 6º; en 6º, 7º e 8º. Subs atualizados.
Teste: node --check catalogo.js OK.

## 2. Colmeias antigas
colmeia-fin-3-serie-em-aula41-jogo.html e colmeia-fin-3-serie-em-cambio-jogo.html:
catalogo v13, menu v30, ident v6, anticheat v8. Teste: sem `?v=4` nos dois.

## 3. Jogos de medidas no catálogo — catalogo.js
Tema `medidas` (mat) + Medidas de Comprimento e Medindo com a Régua (6º ano).
Ambos já tinham coin/jg-fim/scripts atuais. Código de 4 números gerado pelo mecanismo existente.

## 4. Imagem padrão — index.html, thumbs/padrao-*.svg (14)
thFb: tenta variante -Nao/-Nem, depois base .jpg (mantido), depois thumbs/padrao-<mat>.svg.
Cartão ganhou data-mat. Nenhum cartão fica sem imagem.

## 5. Explicações vazias — 18 questões em 14 arquivos
Não restou `"f": ""`. Textos escritos:
- exercicios-fin3em-aulas-9-10-jogo.html questão 1: O RDC rende 105% do CDI: 13,04% × 1,05 = 13,692% no período.
- exercicios-rec6-aulas-31-32-jogo.html questão 4: Ampliar ou reduzir mantém as proporções do retângulo (largura e altura mudam na mesma razão) e mudar de posição não altera a forma. Só os desenhos de Léo e Lucas mantêm essas proporções.
- exercicios-rec6-aulas-37-38-jogo.html questão 3: 9 ÷ 6 = 1,5, ou seja, cada estudante recebeu 1 sanduíche inteiro e metade de outro: 1½ sanduíches.
- exercicios-rec6-aulas-41-42-jogo.html questão 4: 3 inteiros são 12/4; somando 2/4, temos 12/4 + 2/4 = 14/4.
- exercicios-rec6-aulas-45-46-jogo.html questão 1: 25% de R$ 600 é a quarta parte: 600 ÷ 4 = R$ 150 de desconto.
- exercicios-rec6-aulas-49-50-jogo.html questão 2: Do maior para o menor: 18,55 > 18,50 > 15,55 > 15,50 > 12,55 > 12,50. Compare primeiro a parte inteira e depois os centavos.
- exercicios-rec6-aulas-51-52-jogo.html questão 2: As menores alturas são 1,43 m (Tiago) e 1,47 m (Pedro).
- exercicios-rec6-aulas-51-52-jogo.html questão 4: Comparando os preços do café, o menor valor é o do mercado Super Baratinho.
- exercicios-rec6-aulas-7-8-jogo.html questão 2: 27 + 12 = 39. João gastou 39 reais no total.
- exercicios-rec9-aulas-3-4-jogo.html questão 4: Observando a jogada, os dados 1, 3 e 4 mostram o mesmo número.
- exercicios-rec9-aulas-33-34-jogo.html questão 2: O ângulo interno do hexágono regular mede 120° e o do quadrado, 90°. Como os três ângulos completam 180° sobre a reta com o ângulo reto do trapézio, α = 30°.
- exercicios-rec9-aulas-5-6-jogo.html questão 2: A figura está dividida em 18 partes iguais e 6 estão coloridas de azul: a fração é 6/18.
- exercicios-rec9-aulas-5-6-jogo.html questão 3: De 10 maçãs, 6 são verdes, logo 4 são vermelhas: 4/10, que simplificado é 2/5.
- exercicios-rec9-aulas-51-52-jogo.html questão 4: 1 litro = 1.000 cm³. Altura = volume ÷ (comprimento × largura) = 1.000 ÷ (20 × 10) = 5 cm. Atenção: o gabarito marcado (10 cm) não bate com a conta — conferir.
- exercicios-rec9-aulas-59-60-jogo.html questão 2: Cada quadrado usa 4 canudos, mas os quadrados vizinhos compartilham um lado; para q quadrados são 4q − 1 canudos.
- exercicios-rec9-aulas-59-60-jogo.html questão 4: A sequência aumenta de 3 em 3 (razão 3) e começa em 4: o termo da posição n é 3n + 1. Confira: n=1 → 4; n=2 → 7.
- exercicios-rec9-aulas-61-62-jogo.html questão 2: O número de triângulos segue 2n + 2; para n = 10, são 2×10 + 2 = 22 triângulos.
- exercicios-rec9-aulas-61-62-jogo.html questão 4: A cada figura somam-se 3 azulejos e a primeira tem 5: o total da figura n é 3n + 2.
⚠️ Gabarito suspeito (não alterado): exercicios-rec9-aulas-51-52-jogo.html questão 4
(marmita 1 litro, 20×10 cm): a conta dá altura 5 cm, mas a alternativa marcada é 10 cm.
A explicação escrita mostra a conta e pede conferência. Rodrigo decide se corrige o gabarito.

## 6. Refazer só as que errei — exercicios-rec6-aulas-3-4-jogo.html
Tela final lista erradas com resposta certa e botão "Refazer só as que errei (n)".
Refazer não soma pontos de novo (respostas originais preservadas).
Teste simulado: errando 2 de 4, refaz só essas 2, nota continua 2/4 e 20 pontos;
acertando tudo, botão não aparece.

## 7. Leitura fácil ?adaptado=1 — mesmo arquivo
Letra maior, só 2 alternativas (certa + uma errada), botão 🔊 Ouvir
(speechSynthesis pt-BR lê pergunta e alternativas), chave localStorage separada
(ex_rec6_3_4_adaptado). Sem o parâmetro, jogo como antes.
Teste simulado: 2 alternativas, Ouvir fala o enunciado.

## 8. Verificador — verificar-site.py (novo, só lê)
Confere endereços do catálogo, *-jogo.html fora do catálogo, src locais,
códigos repetidos e índice c válido. Resultado: 590 jogos, 590 arquivos,
594 questões, nenhum problema, em ~0,4 s.
Teste com erro proposital em cópia separada: apontou
"catalogo.js: endereço não existe: nao-existe-jogo.html".

## 9. Jogo da memória — memoria_game.js, memoria-mat-7-ano-tabelas-e-graficos-jogo.html, catalogo.js
8 pares sorteados dos 28 de tabelas e gráficos a cada partida, padrão da seção 3
(coin, jg-fim, EDU_EXTRA, localStorage próprio, scripts na ordem).
Teste simulado: 16 cartas, completou 8 pares, 80 pontos; sorteio variou
(28 palavras distintas em 20 partidas).

## 10. Banco único e revisão — gerar-banco.py, banco-exercicios.json, revisao-jogo.html, catalogo.js
gerar-banco.py lê var Q= sem alterar os jogos: 594 questões com disciplina,
série, trimestre, aula e questão. revisao-jogo.html filtra disciplina/série/
trimestre e sorteia 10. Tema `revisao` (mat) no catálogo.
Teste simulado: filtros Matemática/6º ano/1º trimestre, 10 questões,
fim com nota e EDU_EXTRA corretos.

## Pendente
- Aprovação do Rodrigo para publicar (nada foi para o GitHub).
- Conferência visual em aparelho real (375 px, menu, console) após publicar.
- Decisão sobre o gabarito da marmita (tarefa 5).
