/* RobIox — PONTE DE VIDRO 🌉 (2 servidores)
   - pontevidro  : Spelling — duas placas de vidro por degrau, uma com a palavra em inglês escrita certa e outra errada.
   - pontefrases : Frases — uma placa com a frase certa e outra com a frase errada (conteúdos das aulas de inglês).
   Pulou na placa errada → o vidro quebra, o aluno cai e volta ao último checkpoint; aquele degrau ganha outra palavra/frase.
   Só chega ao final quem acertar TODOS os degraus. Degraus à frente ficam "trancados" (não seguram) até chegar a vez deles,
   e o hiper pulo fica desligado aqui (ninguém pula a ponte). Requer robiox-quiz-kit.js e THREE. */
(function () {
  window.RBX_JOGOS = window.RBX_JOGOS || {};

  /* ---------- palavras: [português, certo, errado, ano] (6 = conteúdos do 6º ano; 8 = do 8º ano) ---------- */
  var PAL = [
    ['elefante', 'elephant', 'elefant', 6], ['girafa', 'giraffe', 'girafe', 6], ['macaco', 'monkey', 'monkei', 6], ['coelho', 'rabbit', 'rabit', 6],
    ['tartaruga', 'turtle', 'turtel', 6], ['borboleta', 'butterfly', 'butterfli', 6], ['cavalo', 'horse', 'hourse', 6], ['galinha', 'chicken', 'chiken', 6],
    ['ovelha', 'sheep', 'sheap', 6], ['rato', 'mouse', 'mause', 6], ['esquilo', 'squirrel', 'squirel', 6], ['cobra', 'snake', 'snaik', 6],
    ['cabeça', 'head', 'hed', 6], ['ombro', 'shoulder', 'sholder', 6], ['joelho', 'knee', 'nee', 6], ['boca', 'mouth', 'mouf', 6],
    ['dentes', 'teeth', 'teath', 6], ['dedo', 'finger', 'fingir', 6], ['barriga / estômago', 'stomach', 'stomac', 6], ['mãe', 'mother', 'mather', 6],
    ['pai', 'father', 'fhater', 6], ['irmão', 'brother', 'brather', 6], ['filha', 'daughter', 'doughter', 6], ['avó', 'grandmother', 'grandmoter', 6],
    ['tio', 'uncle', 'unkle', 6], ['primo / prima', 'cousin', 'cousen', 6], ['tia', 'aunt', 'aunte', 6],
    ['camisa', 'shirt', 'shirte', 6], ['calça', 'trousers', 'trausers', 6], ['jaqueta', 'jacket', 'jaket', 6], ['suéter / blusa de frio', 'sweater', 'swetter', 6],
    ['sapatos', 'shoes', 'shoos', 6], ['vestido', 'dress', 'dres', 6], ['saia', 'skirt', 'skurt', 6], ['meias', 'socks', 'sokcs', 6], ['luvas', 'gloves', 'gloovs', 6],
    ['cachecol', 'scarf', 'skarf', 6], ['pão', 'bread', 'bred', 6], ['queijo', 'cheese', 'chese', 6], ['maçã', 'apple', 'aple', 6], ['morango', 'strawberry', 'strawbery', 6],
    ['sanduíche', 'sandwich', 'sandwitch', 6], ['suco', 'juice', 'juise', 6], ['café da manhã', 'breakfast', 'brekfast', 6], ['legumes / verduras', 'vegetables', 'vegetebles', 6],
    ['batata', 'potato', 'potatoe', 6], ['chocolate', 'chocolate', 'chocolat', 6], ['cozinha', 'kitchen', 'kitchin', 6], ['banheiro', 'bathroom', 'bathrom', 6],
    ['quarto', 'bedroom', 'bedrum', 6], ['janela', 'window', 'windou', 6], ['cadeira', 'chair', 'chiar', 6], ['mesa', 'table', 'tabel', 6],
    ['caderno', 'notebook', 'notbook', 6], ['lápis', 'pencil', 'pensil', 6], ['borracha', 'eraser', 'eracer', 6], ['professor(a)', 'teacher', 'teatcher', 6],
    ['sala de aula', 'classroom', 'clasroom', 6], ['biblioteca', 'library', 'libary', 6], ['tesoura', 'scissors', 'sissors', 6], ['mochila', 'backpack', 'backpak', 6],
    ['médico(a)', 'doctor', 'docter', 6], ['enfermeiro(a)', 'nurse', 'nurce', 6], ['bombeiro(a)', 'firefighter', 'firefigter', 6], ['engenheiro(a)', 'engineer', 'enginner', 6],
    ['fazendeiro(a)', 'farmer', 'farmar', 6], ['advogado(a)', 'lawyer', 'lawer', 6], ['mecânico(a)', 'mechanic', 'mecanic', 6], ['garçom', 'waiter', 'waitter', 6],
    ['carpinteiro(a)', 'carpenter', 'carpinter', 6], ['oito', 'eight', 'eigth', 6], ['doze', 'twelve', 'twelv', 6], ['quinze', 'fifteen', 'fivteen', 6],
    ['quarenta', 'forty', 'fourty', 6], ['cinquenta', 'fifty', 'fivty', 6], ['cem', 'hundred', 'hundered', 6], ['mil', 'thousand', 'thousend', 6],
    ['onze', 'eleven', 'eleaven', 6], ['treze', 'thirteen', 'thirdteen', 6], ['avião', 'airplane', 'airplain', 6], ['bicicleta', 'bicycle', 'bicicle', 6],
    ['moto', 'motorcycle', 'motorcicle', 6], ['trem', 'train', 'trein', 6], ['helicóptero', 'helicopter', 'helicoptor', 6], ['caminhão', 'truck', 'truk', 6],
    ['ensolarado', 'sunny', 'suny', 6], ['chuvoso', 'rainy', 'rainny', 6], ['nublado', 'cloudy', 'claudy', 6], ['tempo (clima)', 'weather', 'waether', 6],
    ['futebol', 'soccer', 'socer', 6], ['basquete', 'basketball', 'basketbal', 6], ['vôlei', 'volleyball', 'voleyball', 6], ['nadando', 'swimming', 'swiming', 6],
    ['correndo', 'running', 'runing', 6], ['dançando', 'dancing', 'danceing', 6], ['escrevendo', 'writing', 'writting', 6], ['fazendo', 'making', 'makeing', 6],
    ['sentando', 'sitting', 'siting', 6], ['estudando', 'studying', 'studing', 6], ['amarelo', 'yellow', 'yelow', 6], ['roxo', 'purple', 'purpel', 6],
    ['quarta-feira', 'Wednesday', 'Wensday', 6], ['quinta-feira', 'Thursday', 'Thurday', 6], ['sábado', 'Saturday', 'Saterday', 6], ['fevereiro', 'February', 'Febuary', 6],
    ['bonito(a)', 'beautiful', 'beatiful', 6], ['amigo(a)', 'friend', 'freind', 6],
    ['amanhã', 'tomorrow', 'tommorow', 8], ['provavelmente', 'probably', 'probaly', 8], ['muito (incontável)', 'much', 'mutch', 8], ['muitos (contável)', 'many', 'meny', 8],
    ['suficiente', 'enough', 'enought', 8], ['um pouco', 'a little', 'a litle', 8], ['poucos', 'few', 'fiew', 8], ['porque', 'because', 'becouse', 8],
    ['qual', 'which', 'wich', 8], ['através', 'through', 'throught', 8], ['acreditar', 'believe', 'beleive', 8], ['diferente', 'different', 'diferent', 8],
    ['governo', 'government', 'goverment', 8], ['meio ambiente', 'environment', 'enviroment', 8], ['conhecimento', 'knowledge', 'knowlege', 8], ['idioma / língua', 'language', 'languaje', 8],
    ['país', 'country', 'contry', 8], ['países', 'countries', 'countrys', 8], ['Escócia', 'Scotland', 'Scottland', 8], ['Irlanda', 'Ireland', 'Irland', 8],
    ['Nova Zelândia', 'New Zealand', 'New Zeland', 8], ['Inglaterra', 'England', 'Ingland', 8], ['Estados Unidos', 'United States', 'United Staits', 8], ['Austrália', 'Australia', 'Austrailia', 8],
    ['desistir', 'give up', 'guive up', 8], ['acordar', 'wake up', 'wake op', 8], ['buscar (alguém)', 'pick up', 'pik up', 8], ['desligar', 'turn off', 'turn of', 8],
    ['tirar (roupa)', 'take off', 'take of', 8], ['vestir', 'put on', 'put onn', 8], ['procurar', 'look for', 'look four', 8], ['viajar', 'travel', 'travell', 8],
    ['próximo(a)', 'next', 'nekst', 8], ['semana', 'week', 'weak', 8], ['açúcar', 'sugar', 'shugar', 8], ['dinheiro', 'money', 'mony', 8]
  ];

  /* ---------- frases: [certa, errada, ano, dica] ---------- */
  var FRA = [
    ['She is reading a book now.', 'She are reading a book now.', 6, 'He/She/It → is.'],
    ['I am playing soccer.', 'I is playing soccer.', 6, 'I → am.'],
    ['They are watching TV.', 'They is watching TV.', 6, 'You/We/They → are.'],
    ['We are dancing at the party.', 'We are danceing at the party.', 6, 'dance → dancing (tira o "e").'],
    ['He is swimming in the pool.', 'He is swiming in the pool.', 6, 'swim → swimming (dobra o "m").'],
    ['The dog is running in the park.', 'The dog running in the park.', 6, 'Falta o verbo to be: is running.'],
    ['Are you studying English?', 'Is you studying English?', 6, 'You → are (Are you…?).'],
    ['It is not raining today.', 'It not is raining today.', 6, 'Negativa: is + not + verbo-ing.'],
    ['My mother is cooking dinner.', 'My mother is cook dinner.', 6, 'Present continuous: is + cooking.'],
    ['I am not sleeping.', 'I not am sleeping.', 6, 'Negativa: am + not.'],
    ['The children are playing outside.', 'The children is playing outside.', 6, 'children (plural) → are.'],
    ['Look! The baby is crying.', 'Look! The baby is cry.', 6, 'is + crying.'],
    ['She is writing a letter.', 'She is writeing a letter.', 6, 'write → writing (tira o "e").'],
    ['What are you doing?', 'What you are doing?', 6, 'Pergunta: What + are + you + doing?'],
    ['My father\'s sister is my aunt.', 'My father\'s sister is my uncle.', 6, 'aunt = tia; uncle = tio.'],
    ['My mother\'s mother is my grandmother.', 'My mother\'s mother is my sister.', 6, 'A mãe da mãe é a avó (grandmother).'],
    ['We wear gloves on our hands.', 'We wear gloves on our feet.', 6, 'gloves = luvas (mãos).'],
    ['A doctor works in a hospital.', 'A doctor works in a bakery.', 6, 'bakery = padaria.'],
    ['Twelve plus eight is twenty.', 'Twelve plus eight is thirty.', 6, '12 + 8 = 20 (twenty).'],
    ['There are seven days in a week.', 'There are five days in a week.', 6, 'A semana tem 7 dias.'],
    ['I see with my eyes.', 'I see with my ears.', 6, 'eyes = olhos; ears = orelhas.'],
    ['An elephant is bigger than a mouse.', 'A mouse is bigger than an elephant.', 6, 'O elefante é maior que o rato.'],
    ['It is cold. I am wearing a sweater.', 'It is cold. I am wearing a swimsuit.', 6, 'No frio: sweater (blusa de frio).'],
    ['We cook in the kitchen.', 'We cook in the garage.', 6, 'kitchen = cozinha.'],
    ['I will help you tomorrow.', 'I will helping you tomorrow.', 8, 'will + verbo sem -ing.'],
    ['She is going to travel next week.', 'She going to travel next week.', 8, 'Falta o "is": is going to.'],
    ['They are going to play soccer.', 'They is going to play soccer.', 8, 'They → are going to.'],
    ['It will rain tomorrow.', 'It will rains tomorrow.', 8, 'Depois de will, o verbo fica sem "s".'],
    ['We won\'t be late.', 'We willn\'t be late.', 8, 'will not = won\'t.'],
    ['Will you come to the party?', 'Do you will come to the party?', 8, 'Pergunta: Will + sujeito + verbo?'],
    ['I am going to study tonight.', 'I am going study tonight.', 8, 'going TO + verbo.'],
    ['He will be a doctor one day.', 'He wills be a doctor one day.', 8, 'will não leva "s".'],
    ['Look at the clouds! It is going to rain.', 'Look at the clouds! It going to rain.', 8, 'It is going to…'],
    ['Next year I will be fourteen.', 'Next year I will to be fourteen.', 8, 'will + verbo, sem "to".'],
    ['How much water do you drink?', 'How many water do you drink?', 8, 'water é incontável → much.'],
    ['How many books do you have?', 'How much books do you have?', 8, 'books é contável → many.'],
    ['There is a little milk in the fridge.', 'There is a few milk in the fridge.', 8, 'milk é incontável → a little.'],
    ['I have a few friends at school.', 'I have a little friends at school.', 8, 'friends é contável → a few.'],
    ['There isn\'t much sugar.', 'There isn\'t many sugar.', 8, 'sugar é incontável → much.'],
    ['There are many students in the class.', 'There are much students in the class.', 8, 'students é contável → many.'],
    ['I don\'t have any money.', 'I don\'t have some money.', 8, 'Na negativa usamos any.'],
    ['There are some apples on the table.', 'There is some apples on the table.', 8, 'apples (plural) → there are.'],
    ['We have enough chairs.', 'We have enought chairs.', 8, 'enough (sem "t" no final).'],
    ['A lot of people like pizza.', 'A lot people like pizza.', 8, 'a lot OF.'],
    ['Please turn off the lights.', 'Please turn of the lights.', 8, 'turn off = desligar.'],
    ['Don\'t give up! You can do it.', 'Don\'t give on! You can do it.', 8, 'give up = desistir.'],
    ['Can you pick me up at school?', 'Can you pick me on at school?', 8, 'pick up = buscar alguém.'],
    ['Put on your jacket. It is cold.', 'Put off your jacket. It is cold.', 8, 'put on = vestir.'],
    ['I am looking for my keys.', 'I am looking to my keys.', 8, 'look for = procurar.'],
    ['Take off your shoes, please.', 'Take of your shoes, please.', 8, 'take off = tirar (roupa/sapato).'],
    ['I wake up early every day.', 'I up wake early every day.', 8, 'wake up = acordar.'],
    ['English is an official language in Canada.', 'English is the official language of Brazil.', 8, 'No Brasil a língua oficial é o português.'],
    ['The capital of the United Kingdom is London.', 'The capital of the United Kingdom is Sydney.', 8, 'Sydney fica na Austrália.'],
    ['Canberra is the capital of Australia.', 'Sydney is the capital of Australia.', 8, 'A capital da Austrália é Canberra.'],
    ['Ottawa is the capital of Canada.', 'Toronto is the capital of Canada.', 8, 'A capital do Canadá é Ottawa.'],
    ['Washington, D.C. is the capital of the USA.', 'New York is the capital of the USA.', 8, 'A capital dos EUA é Washington, D.C.'],
    ['Dublin is the capital of Ireland.', 'Dublin is the capital of Scotland.', 8, 'A capital da Escócia é Edimburgo (Edinburgh).'],
    ['Wellington is the capital of New Zealand.', 'Auckland is the capital of New Zealand.', 8, 'A capital da Nova Zelândia é Wellington.']
  ];

  var RES_PAL = '<h3>📖 Dicas de spelling</h3><ul>' +
    '<li><b>-ing:</b> verbo terminado em <b>e</b> perde o e (dance → <b>dancing</b>, write → <b>writing</b>); verbo curto consoante-vogal-consoante dobra a última letra (swim → <b>swimming</b>, run → <b>running</b>, sit → <b>sitting</b>).</li>' +
    '<li><b>Letras dobradas:</b> rabbit, giraffe, squirrel, apple, coffee, dress, scissors, tomorrow, volleyball.</li>' +
    '<li><b>Letras mudas:</b> <b>k</b>nee, <b>k</b>nowledge, Wed<b>n</b>esday, Feb<b>r</b>uary, daug<b>h</b>ter, en<b>v</b>iro<b>n</b>ment, gover<b>n</b>ment.</li>' +
    '<li><b>ie / ei:</b> fr<b>ie</b>nd, bel<b>ie</b>ve, e<b>i</b>ght.</li>' +
    '<li><b>Números:</b> four mas <b>forty</b>; five mas <b>fifty</b> e <b>fifteen</b>; three mas <b>thirteen</b>.</li>' +
    '<li><b>Plural com y:</b> country → <b>countries</b>; study → <b>studying</b> (o y fica antes do -ing).</li></ul>';
  var RES_FRA = '<h3>📖 Resumo das frases</h3><ul>' +
    '<li><b>Present continuous:</b> I <b>am</b> / he, she, it <b>is</b> / you, we, they <b>are</b> + verbo<b>-ing</b>. Negativa: am/is/are + <b>not</b>. Pergunta: <b>Are you</b> …ing?</li>' +
    '<li><b>Futuro com will:</b> will + verbo puro (sem -ing, sem s, sem to). Negativa: <b>won\'t</b>.</li>' +
    '<li><b>Futuro com going to:</b> am/is/are + <b>going to</b> + verbo (planos e previsões com evidência).</li>' +
    '<li><b>Quantifiers:</b> contável → <b>many</b>, <b>a few</b>; incontável (water, milk, sugar, money) → <b>much</b>, <b>a little</b>; <b>some</b> na afirmativa, <b>any</b> na negativa e pergunta; <b>a lot of</b>.</li>' +
    '<li><b>Phrasal verbs:</b> wake up (acordar), give up (desistir), pick up (buscar), turn on/off (ligar/desligar), put on (vestir), take off (tirar), look for (procurar).</li>' +
    '<li><b>Países de língua inglesa e capitais:</b> UK – London; USA – Washington, D.C.; Canada – Ottawa; Australia – Canberra; Ireland – Dublin; New Zealand – Wellington; Scotland – Edinburgh.</li>' +
    '<li><b>Família:</b> aunt (tia), uncle (tio), cousin (primo/prima), grandmother (avó).</li></ul>';

  /* cenário da ponte (uma vez por jogo): cânion com rio lá embaixo, pilares, montanhas ao fundo e luz quente lateral */
  function cenarioPV(O) {
    var T = THREE, cen = new T.Group(), BOXG = new T.BoxGeometry(1, 1, 1);
    O.scene.add(cen);
    function caixa(w, h, d, x, y, z, cor, mat) { var m = new T.Mesh(BOXG, mat || new T.MeshLambertMaterial({ color: cor })); m.scale.set(w, h, d); m.position.set(x, y, z); cen.add(m); return m; }
    var agua = new T.MeshLambertMaterial({ color: 0x0f5f73 });
    caixa(700, 1, 700, 0, -26, -120, 0, agua);   /* rio lá embaixo */
    var rocha = new T.MeshLambertMaterial({ color: 0xa16207 }), rocha2 = new T.MeshLambertMaterial({ color: 0x78716c }), pilar = new T.MeshLambertMaterial({ color: 0x57534e });
    for (var z = 30; z > -260; z -= 14) {   /* paredes do cânion, afastadas e mais baixas (não tampam a ponte) */
      var h = 12 + ((z * 7) % 9), lado = (Math.abs(Math.round(z / 14)) % 2) ? rocha : rocha2;
      caixa(10, h, 12, -40 - ((z * 3) % 5), -h / 2 + 2, z, 0, lado); caixa(10, h, 12, 40 + ((z * 5) % 5), -h / 2 + 2, z, 0, lado);
    }
    var cone = new T.MeshLambertMaterial({ color: 0x64748b });
    for (var i = 0; i < 16; i++) {   /* montanhas distantes */
      var mt = new T.Mesh(new T.ConeGeometry(14 + (i * 5) % 11, 30 + (i * 13) % 22, 6), i % 3 ? cone : new T.MeshLambertMaterial({ color: 0x94a3b8 }));
      mt.position.set((i % 2 ? 1 : -1) * (75 + i * 8), 2, -150 - (i % 4) * 14); cen.add(mt);   /* v20: montanhas só nas laterais (antes uma ficava em cima da ponte e tampava as perguntas) */
    }
    for (var zp = 24; zp > -230; zp -= 12) { caixa(.9, 22, .9, -3, -12, zp, 0, pilar); caixa(.9, 22, .9, 3, -12, zp, 0, pilar); }   /* pilares sob a ponte */
    var lz = new T.DirectionalLight(0xffe0b2, .45); lz.position.set(-14, 16, -24); O.scene.add(lz);
  }
  function embaralha(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function criar(FRASE) {
    return function (api) {
      api = api || {};
      var K = window.RBX_QZKIT;
      if (!K || !window.THREE) { try { api.say('Ponte de Vidro: carregando…', 1800); } catch (e) {} if (api.onClose) api.onClose(); return; }
      var T = THREE, wrap = K.wrap(), fechado = false;
      wrap.classList.add('pvw');
      var av = api.avatarColors || { skin: '#ffcc99', shirt: '#2563eb', pants: '#1e3a8a', hair: '#3f2a14' };
      var O = K.obby(wrap, { cores: av, ceu: 0xbfe3ff, semHiper: true, velocidade: 7.5, pernas: true, extraControles: true });   /* v12: andar mais controlável, pernas articuladas, mouse/roda/gamepad B */
      if (!O) { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); if (api.onClose) api.onClose(); return; }
      cenarioPV(O);
      var msg = K.msg(wrap), hud = K.hud(wrap), placar = K.placar(wrap);
      K.btnFechar(wrap, fechar);
      window.__pvTest = function () { return { G: G, linhas: linhas, P: O.P, O: O, camR: camR }; };   /* só leitura: usado pelo teste sintético */
      function onEsc(e) { if (e.key === 'Escape') fechar(); }
      window.addEventListener('keydown', onEsc);
      var ANO = K.ano(api);
      var QZm = window.RBX_QZ, MATANO = (!FRASE && QZm && QZm.porMateria && api.ANO >= 6 && api.ANO <= 9) ? api.ANO : 0, MODO = window.RBX_PV_MIX ? 'mat' : 'en';   /* 🔢 se o aluno escolheu Matemática antes, dá para jogar a ponte com contas */
      var PG = K.prog(api, FRASE ? 'pontefrases' : 'pontevidro');   /* 💾 progresso salvo (no último checkpoint) */
      var ROWS =FRASE ? 24 : 30, SEC = FRASE ? 4 : 5, GAP = 3.2, PW = FRASE ? 9.2 : 4.4, PX = PW / 2 + 1, PD = FRASE ? 4.4 : 3.6, BW = PX + PW / 2 + .2;
      var NOME = FRASE ? 'Ponte de Vidro: Frases' : 'Ponte de Vidro: Spelling';

      /* estilo próprio */
      if (!document.getElementById('pv-css')) {
        var cs = document.createElement('style'); cs.id = 'pv-css';
        cs.textContent = '.pvw .qzb{top:auto;bottom:150px}.pvw .qzm{top:58%}' +
          '.pvc{position:absolute;left:50%;top:44px;transform:translateX(-50%);z-index:30;width:min(calc(640px * var(--qzs,1)),calc(100vw - 24px));background:rgba(15,23,42,.86);color:#fff;border:2px solid rgba(147,197,253,.55);border-radius:16px;padding:8px 14px;font:700 calc(15px * var(--qzs,1))/1.35 system-ui,Arial;pointer-events:none;box-shadow:0 6px 18px rgba(0,0,0,.35)}' +
          '.pvc .t{font-size:13px;color:#bae6fd;font-weight:800}.pvc .h{font-size:clamp(20px,5vw,28px);font-weight:900;color:#fde047;margin:2px 0}' +
          '.pvc .o{display:flex;flex-direction:column;gap:4px;margin-top:4px}.pvc .o div{display:flex;gap:8px;align-items:flex-start;min-width:0;overflow-wrap:anywhere}' +
          '.pvc .l{flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:24px;padding:0 6px;border-radius:8px;font-weight:900;color:#fff}' +
          '.pvc .la{background:#2563eb}.pvc .lb{background:#ea580c}.pvc .s{font-size:12px;color:#cbd5e1;margin-top:4px}.pvc .x{margin-top:6px;padding:6px 8px;border-radius:10px;background:rgba(220,38,38,.25);border:1px solid #f87171;color:#fecaca;font-size:14px}' +
          '.pvw .qzl h3{margin:6px 0;color:#fde047;font:900 calc(18px * var(--qzs,1)) system-ui}.pvw .qzl ul{text-align:left;margin:4px 0;padding-left:20px;font:600 calc(14px * var(--qzs,1))/1.45 system-ui;color:#e2e8f0}.pvw .qzl li{margin:4px 0}';
        document.head.appendChild(cs);
      }
      var card = document.createElement('div'); card.className = 'pvc'; card.style.display = 'none'; wrap.appendChild(card);

      /* ---------- baralho conforme a turma (6º: só 6º; 8º: primeiro o do 8º, depois o do 6º; outras: tudo) ---------- */
      var deck = [];
      function puxa() {
        if (!deck.length) {
          var EX = window.RBX_PV_EXTRA || {}, L = (FRASE ? FRA.concat(EX.fra || []) : PAL.concat(EX.pal || [])), a6 = [], a8 = [], vis = {};
          L = L.filter(function (it) { var k = it[FRASE ? 0 : 1]; if (vis[k]) return false; vis[k] = 1; return true; });
          L.forEach(function (it) { ((FRASE ? it[2] : it[3]) === 8 ? a8 : a6).push(it); });
          if (ANO === 6) deck = embaralha(a6);
          else if (ANO === 8) deck = embaralha(a8).concat(embaralha(a6));
          else deck = embaralha(a6.concat(a8));
        }
        return deck.shift();
      }
      var vistosM = {}, LV = null;
      function rngS(s) { var a = (s >>> 0) || 1; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
      var deckS = null;
      function puxaSeed(L) {   /* baralho embaralhado pela semente da largada: o degrau r (tentativa k) usa sempre o mesmo item */
        if (!deckS) {
          var EX = window.RBX_PV_EXTRA || {}, LL = (FRASE ? FRA.concat(EX.fra || []) : PAL.concat(EX.pal || [])), a6 = [], a8 = [], vis = {}, R = rngS(LV.seed);
          LL = LL.filter(function (it) { var k = it[FRASE ? 0 : 1]; if (vis[k]) return false; vis[k] = 1; return true; });
          LL.forEach(function (it) { ((FRASE ? it[2] : it[3]) === 8 ? a8 : a6).push(it); });
          function sh(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
          deckS = ANO === 6 ? sh(a6) : ANO === 8 ? sh(a8).concat(sh(a6)) : sh(a6.concat(a8));
        }
        return deckS[(L.r + L.tent * ROWS) % deckS.length];
      }
      function selMix() { var L = [(api.ANO >= 6 && api.ANO <= 9) ? api.ANO : 7, 11, 12, 13, 14, 15]; return window.RBX_PV_MIX ? L[Math.floor(Math.random() * L.length)] : MATANO; }
      function puxaMat(RL, lin) {
        var nv = Math.max(1, Math.min(5, 1 + Math.floor((RL ? lin : (G ? G.cur : 0)) / 6))), q = null, R = RL || QZm.rng((Math.random() * 4e9) >>> 0);
        for (var t = 0; t < 10; t++) { q = QZm.porMateria(selMix(), nv, R); if (q && (RL || !vistosM[q.q])) break; }
        vistosM[q.q] = 1; var al = QZm.alts(q, 2, R), errado = al.filter(function (x) { return String(x) !== String(q.a); })[0];
        return [String(q.q), String(q.a), String(errado), q.e || ''];
      }

      /* ---------- materiais e rótulos ---------- */
      /* vidro: cor com brilho especular (reflexo) em vez de Lambert chapado; estados: a/b = placas, ok = acerto, tranca = trancada */
      function vid(c, op, sh) { return new T.MeshPhongMaterial({ color: c, transparent: true, opacity: op, shininess: sh || 90, specular: 0xffffff, emissive: 0x0b2540, depthWrite: false }); }
      var MAT = { a: vid(0x7dd3fc, .62), b: vid(0xfdba74, .62), ok: vid(0x4ade80, .88), tranca: vid(0xe0f2fe, .2), ck: new T.MeshLambertMaterial({ color: 0x6b7a90 }), ckT: vid(0x94a3b8, .28), fim: new T.MeshPhongMaterial({ color: 0xfacc15, emissive: 0x553300, shininess: 80 }), fimT: vid(0xfacc15, .32) };
      function rotulo(txt, k) {
        var c = document.createElement('canvas'), g = c.getContext('2d'), W = FRASE ? 1100 : 640, H = Math.round(W * PD / PW);
        c.width = W; c.height = H;
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
        /* cartão branco com borda colorida: o texto fica legível sobre o vidro (azul = placa A, laranja = placa B) */
        g.fillStyle = 'rgba(255,255,255,.96)'; K.rr(g, 18, 18, W - 36, H - 36, 44); g.fill();
        g.lineWidth = 18; g.strokeStyle = k ? '#ea580c' : '#2563eb'; K.rr(g, 18, 18, W - 36, H - 36, 44); g.stroke();
        var fs = FRASE ? 120 : 200, lines;
        function quebra(f) { g.font = '900 ' + f + 'px system-ui,Arial'; var ws = String(txt).split(' '), ln = '', out = []; ws.forEach(function (w) { var t = ln ? ln + ' ' + w : w; if (g.measureText(t).width > W - 50 && ln) { out.push(ln); ln = w; } else ln = t; }); out.push(ln); return out; }
        lines = quebra(fs);
        while ((lines.length * fs * 1.18 > H - 40 || lines.some(function (l) { return g.measureText(l).width > W - 40; })) && fs > 24) { fs -= 3; lines = quebra(fs); }
        var y0 = H / 2 - (lines.length - 1) * fs * .59;
        lines.forEach(function (l, n) { var y = y0 + n * fs * 1.18; g.lineWidth = Math.max(8, fs * .16); g.strokeStyle = 'rgba(255,255,255,.95)'; g.strokeText(l, W / 2, y); g.fillStyle = k ? '#7c2d12' : '#0b2a6b'; g.fillText(l, W / 2, y); });
        var m = new T.Mesh(new T.PlaneGeometry(PW - .25, PD - .25), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }));
        m.rotation.x = -Math.PI / 2; m.renderOrder = 3; return m;
      }

      /* ---------- construção da ponte ---------- */
      var G = null, linhas = [], ckps = [], fimP = null, start = null, deco = [], cacos = [];
      var GEO = new T.BoxGeometry(1, 1, 1);
      var mds = [], CGEO = new T.CylinderGeometry(.5, .5, .14, 20), CMAT = new T.MeshPhongMaterial({ color: 0xfacc15, emissive: 0x7a4a00, shininess: 100, specular: 0xffffff });   /* 🪙 moedinhas douradas */
      function enfeite(x, y, z, w, h, d, cor) { var m = new T.Mesh(GEO, new T.MeshLambertMaterial({ color: cor })); m.scale.set(w, h, d); m.position.set(x, y, z); O.scene.add(m); deco.push(m); return m; }
      function construir() {
        O.limpar(); mds.forEach(function (c) { O.scene.remove(c.m); }); mds = []; if (qpl) { O.scene.remove(qpl); qpl = null; } deco.forEach(function (m) { O.scene.remove(m); }); deco = []; linhas.forEach(function (L) { (L.spr || []).forEach(function (s) { O.scene.remove(s); }); }); linhas = []; ckps = [];
        start = O.plat({ x: 0, y: 0, z: 0, w: BW * 2 + .6, d: 16, cor: 0x64748b }); start.mesh.material = MAT.ck;
        deco.push(O.bandeira(-3.8, 0, -3.2, 0x22c55e));
        var edge = -8;   /* plataforma inicial mais comprida (z -8..8): dá tempo de ler a pergunta antes da 1ª lacuna */
        function faixa(z0) { var f = O.plat({ x: 0, y: 0, z: z0 - GAP / 2, w: PX * 2 + PW, d: GAP, h: .3, cor: 0xcbd5e1 }); f.mesh.material = MAT.ck; var pos = [-PX, 0, PX], qtd = Math.random() < .3 ? (Math.random() < .35 ? 2 : 1) : 0, esc = []; while (esc.length < qtd) { var ix = Math.floor(Math.random() * 3); if (esc.indexOf(ix) < 0) esc.push(ix); }   /* 🪙 só de vez em quando: ~30% das faixas, 1 ou 2 moedas em lugares sortudos */
          esc.forEach(function (ix) { var cx = pos[ix] + (Math.random() - .5) * 1.2, m = new T.Mesh(CGEO, CMAT); m.rotation.x = Math.PI / 2; m.position.set(cx, 1.1, z0 - GAP / 2); O.scene.add(m); mds.push({ m: m, x: cx, y: 1.1, z: z0 - GAP / 2, ok: false }); }); return f; }   /* 🪙 3 moedinhas em cada faixa (neutras: não entregam a resposta) */   /* v17: faixa firme entre os degraus: dá para trocar de lado andando, sem pular; só o vidro errado quebra */
        for (var r = 0; r < ROWS; r++) {
          faixa(edge); edge -= GAP; var zc = edge - PD / 2; edge = zc - PD / 2;
          var L = { r: r, z: zc, pans: [], spr: [], ok: false };
          linhas.push(L); novaPergunta(L);
          if ((r + 1) % SEC === 0) {
            faixa(edge); edge -= GAP;
            var ult = r === ROWS - 1, dd = ult ? 9 : 5, p = O.plat({ x: 0, y: 0, z: edge - dd / 2, w: BW * 2 + (ult ? 1.5 : .6), d: dd, cor: ult ? 0xfacc15 : 0x94a3b8 });
            p.ck = ult ? -1 : ckps.length; if (ult) fimP = p; else { ckps.push(p); deco.push(O.bandeira(-3.6, 0, edge - dd / 2, 0x3b82f6)); }
            edge -= dd;
          }
        }
        deco.push(O.bandeira(0, 0, fimP.z - 3.4, 0xef4444));
        /* trilhos decorativos (não seguram ninguém) */
        var zi = -8, zf = fimP.z + 4.5, len = zi - zf, zm = (zi + zf) / 2;
        enfeite(-BW, -.35, zm, .22, .22, len, 0x475569); enfeite(BW, -.35, zm, .22, .22, len, 0x475569); enfeite(0, -.35, zm, .16, .16, len, 0x64748b);
        trava();
      }
      function novaPergunta(L) {
        L.pans.forEach(O.remover); L.spr.forEach(function (s) { O.scene.remove(s); }); L.pans = []; L.spr = []; L.quebrou = false;
        L.tent = L.tent == null ? 0 : L.tent + 1;
        var it, RL = LV ? rngS(LV.seed * 131 + L.r * 17 + L.tent * 5) : null;   /* 👥 largada da turma: mesma palavra/frase e mesmo lado para todos (por degrau e nº da tentativa) */
        if (LV) it = MODO === 'mat' ? puxaMat(RL, L.r) : puxaSeed(L); else it = MODO === 'mat' ? puxaMat() : puxa();
        L.it = it; L.lado = (RL || Math.random)() < .5 ? 0 : 1;
        var certo = FRASE ? it[0] : it[1], errado = FRASE ? it[1] : it[2];
        L.op = L.lado === 0 ? [certo, errado] : [errado, certo];
        for (var k = 0; k < 2; k++) {
          var p = O.plat({ x: k ? PX : -PX, y: 0, z: L.z, w: PW, d: PD, h: .3, cor: k ? 0xffc79a : 0x9cc9ff });
          p.row = L; p.k = k; L.pans.push(p);
          var sp = rotulo(L.op[k], k); sp.position.set(k ? PX : -PX, p.y + .2, L.z); O.scene.add(sp); L.spr.push(sp);
        }
      }
      function trava() {
        var cur = G ? G.cur : 0;
        linhas.forEach(function (L) {
          L.pans.forEach(function (p) {
            if (p.quebrada) { p.vivo = false; p.mesh.visible = false; return; }
            var aberta = L.r <= cur; p.vivo = aberta; p.mesh.visible = true;
            p.mesh.material = !aberta ? MAT.tranca : (L.ok && p.k === L.lado ? MAT.ok : (p.k ? MAT.b : MAT.a));
          });
          L.spr.forEach(function (s) { s.visible = !L.ok; s.material.opacity = L.r <= cur ? 1 : .35; });
        });
        ckps.forEach(function (p, i) { var ab = cur >= (i + 1) * SEC; p.vivo = ab; p.mesh.material = ab ? MAT.ck : MAT.ckT; });
        if (fimP) { fimP.vivo = cur >= ROWS; fimP.mesh.material = fimP.vivo ? MAT.fim : MAT.fimT; }
      }

      /* ---------- pergunta escrita no chão da última plataforma resolvida (com espaço em branco) ---------- */
      var qpl = null;
      function pisoPergunta(txt, W, H) {
        var c = document.createElement('canvas'), g = c.getContext('2d'), P = 150; c.width = Math.round(W * P); c.height = Math.round(H * P);
        g.fillStyle = 'rgba(15,23,42,.88)'; g.beginPath(); if (g.roundRect) g.roundRect(6, 6, c.width - 12, c.height - 12, 36); else g.rect(6, 6, c.width - 12, c.height - 12); g.fill();
        g.lineWidth = 7; g.strokeStyle = '#fde047'; g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fef08a';
        var fs = 150, mw = c.width - 50, lines;
        function wr() { g.font = '900 ' + fs + 'px system-ui,Arial'; var ws = String(txt).split(/\s+/), L = [], cur = ''; ws.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > mw && cur) { L.push(cur); cur = w; } else cur = t; }); if (cur) L.push(cur); return L; }
        lines = wr(); while ((lines.length * fs * 1.15 > c.height - 40 || lines.some(function (l) { return g.measureText(l).width > mw; })) && fs > 24) { fs -= 4; lines = wr(); }
        var y0 = c.height / 2 - (lines.length - 1) * fs * .575; lines.forEach(function (l, i) { g.fillText(l, c.width / 2, y0 + i * fs * 1.15); });
        var m = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 4; return m;
      }
      function atualizaPergunta() {
        if (qpl) { O.scene.remove(qpl); try { qpl.material.map.dispose(); qpl.material.dispose(); } catch (e) {} qpl = null; }
        if (!G || G.fim) return; var L = linhas[G.cur]; if (!L) return;
        var alvo, W, H, x, z, y;
        var retrato = window.innerWidth < window.innerHeight, WMAX = retrato ? 4.3 : 6;   /* celular em pé: placa de 6 unidades cortava a pergunta nas laterais; mais estreita e alta, a fonte encolhe e quebra em linhas cabendo inteira */
        if (G.cur === 0) { alvo = start; W = Math.min(alvo.w - .6, WMAX); H = retrato ? 2.8 : 2.4; x = alvo.x; z = alvo.z + 6.4; }   /* v16: texto atrás do boneco (lado da câmera), assim ele não fica na frente */
        else if (G.cur % SEC === 0) { alvo = ckps[G.cur / SEC - 1]; W = Math.min(alvo.w - .6, WMAX); H = retrato ? 2.6 : 2.2; x = alvo.x; z = alvo.z + .5; }
        else { var pr = linhas[G.cur - 1], pn = pr.pans[pr.lado]; alvo = pn; W = PW - .3; H = PD - .3; x = pn.x; z = pn.z; }
        y = alvo.y + (alvo.h || .3) * 0 + .24;
        qpl = pisoPergunta(FRASE ? 'Qual frase está CERTA?' : MODO === 'mat' ? L.it[0] : '“' + L.it[0] + '”', W, H);   /* v20: sem lacuna: o aluno responde entrando na placa certa */ qpl.position.set(x, y, z); O.scene.add(qpl);
      }

      /* ---------- painel de cima ---------- */
      function mostraCard(erro) {
        atualizaPergunta();
        if (!G || G.fim) { card.style.display = 'none'; return; }
        var L = linhas[G.cur]; if (!L) { card.style.display = 'none'; return; }
        var h = '<div class="t">🌉 Degrau ' + (G.cur + 1) + '/' + ROWS + (FRASE ? ' · Qual frase está CERTA?' : MODO === 'mat' ? (window.RBX_PV_MIX ? ' · Responda a pergunta' : ' · Matemática: resolva') : ' · Como se escreve em inglês:') + '</div>';
        if (!FRASE) h += '<div class="h">' + (MODO === 'mat' ? '' : '“') + L.it[0] + (MODO === 'mat' ? '' : '”') + '</div>';
        h += '<div class="s">' + (FRASE ? 'A frase está escrita no vidro. ' : MODO === 'mat' ? 'A resposta está no vidro. ' : 'A escrita está no vidro. ') + 'Ande até a placa certa: a errada quebra! 💥</div>';
        if (erro) h += '<div class="x">' + erro + '</div>';
        card.innerHTML = h; card.style.display = '';
      }

      /* ---------- efeitos ---------- */
      function quebraVidro(p) {
        p.quebrada = true; p.vivo = false; p.mesh.visible = false;
        for (var i = 0; i < 12; i++) {
          var m = new T.Mesh(GEO, p.k ? MAT.b : MAT.a); m.scale.set(.25 + Math.random() * .35, .08, .25 + Math.random() * .35);
          m.position.set(p.x + (Math.random() - .5) * PW, p.y - .1, p.z + (Math.random() - .5) * PD); O.scene.add(m);
          cacos.push({ m: m, vx: (Math.random() - .5) * 4, vy: Math.random() * 3, vz: (Math.random() - .5) * 4, rx: Math.random() * 8, vida: 1.6 });
        }
        K.beep(2600, .05, 'square', .03); setTimeout(function () { K.beep(1900, .06, 'triangle', .04); }, 50); setTimeout(function () { K.beep(3100, .05, 'square', .025); }, 110); setTimeout(function () { K.beep(1300, .12, 'sawtooth', .03); }, 170);
      }

      /* ---------- fluxo ---------- */
      var menuEl = null, fimEl = null, S = null, lobby = null, rankT = 0;
      function caixa(html) { var el = document.createElement('div'); el.className = 'qzl'; el.innerHTML = '<div class="box">' + html + '</div>'; wrap.appendChild(el); el.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); return el; }
      function tiraEl(el) { if (el && el.parentNode) el.parentNode.removeChild(el); }
      var camR = null;   /* 📷 controle pela câmera/sensor (robiox-cam.js): corpo = A/D e andar sozinho; pulo = corpo */
      function startCam() {
        if (camR || !window.RBX_CAM) return;
        camR = RBX_CAM.start({ root: wrap, analogo: true, alvo: function () { return !fechado && !!wrap.parentNode; } });   /* corpo = velocidade proporcional à inclinação (sem tranco) */
        O.entrada = function () { return camR && camR.analogo ? camR.analogo() : null; };
      }
      function menu() {
        O.pausar(true); card.style.display = 'none';
        menuEl = caixa('<h2>' + (FRASE ? '🪟 ' : '🌉 ') + NOME + '</h2>' +
          '<p>' + (FRASE ? 'Em cada degrau há duas placas de vidro com duas frases em inglês. Só a frase <b>certa</b> aguenta o seu peso!' : 'Em cada degrau aparece uma palavra em português e duas placas de vidro com o jeito de escrever em inglês. Só a escrita <b>certa</b> aguenta o seu peso!') + '</p>' +
          '<p>Errou? O vidro quebra 💥, você volta ao último checkpoint e aquele degrau ganha outra ' + (FRASE ? 'frase' : 'palavra') + '. Só chega ao final quem acertar <b>todos os ' + ROWS + ' degraus</b>.</p>' +
          K.progBtn(PG, function (d) { return (d.modo === 'mat' ? 'Matemática · ' : '') + 'degrau ' + d.cur + '/' + ROWS; }) +
          (MATANO ? '<p>🔢 Você escolheu <b>Matemática</b>: escolha com o que quer jogar a ponte.</p><div class="row"><button class="g" data-m="mat">▶ Jogar com Matemática (' + MATANO + 'º ano)</button></div>' : '') +
          '<div class="row"><button class="g" data-m="j">▶ Jogar' + ((MATANO && !window.RBX_PV_MIX) ? ' em Inglês (Spelling)' : '') + '</button><button data-m="r">📖 Resumo / dicas</button></div>' +
          '<div class="row"><button class="k" data-m="l">👥 Largada com a turma' + (MATANO ? ' · Inglês' : '') + '</button>' + (MATANO ? '<button class="k" data-m="lm">👥 Largada · Matemática</button>' : '') + '</div>' +
          (window.RBX_CAM ? '<div class="row"><button class="k" data-m="cam">📷 Jogar com câmera / sensor</button></div>' : '') +
          '<p style="font-size:12px;opacity:.75">Setas/WASD + Espaço · no celular: joystick + PULAR · controle: analógico + A. Nesta ponte não tem hiper pulo.</p>');
        menuEl.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return;
          tiraEl(menuEl); menuEl = null;
          if (b.dataset.m === 'c') { var sv0 = PG.get(); jogar(sv0); }
          else if (b.dataset.m === 'mat') { PG.del(); MODO = 'mat'; vistosM = {}; jogar(); }
          else if (b.dataset.m === 'j') { PG.del(); MODO = 'en'; jogar(); }
          else if (b.dataset.m === 'cam') { PG.del(); MODO = 'en'; startCam(); jogar(); }
          else if (b.dataset.m === 'l' || b.dataset.m === 'lm') {   /* 👥 sala da turma: largada simultânea e as mesmas palavras para todos */
            MODO = b.dataset.m === 'lm' ? 'mat' : 'en'; vistosM = {};
            lobby = K.lobby(wrap, { jogo: (FRASE ? 'pf' : MODO === 'mat' ? 'pvm' : 'pv') + (MODO === 'mat' ? MATANO : ANO), titulo: NOME + ' · largada da turma', minimo: 2, soloTxt: '▶ Jogar sozinho',
              onSolo: function () { lobby = null; jogar(); }, onSair: function () { lobby = null; menu(); }, onLargada: function (info) { lobby = null; jogar(null, info); } });
          } else resumo(menu);
        });
      }
      function resumo(volta) {
        var el = caixa(FRASE ? RES_FRA : RES_PAL + '<p style="font-size:12px">Palavras dos conteúdos: animais, corpo e família, roupas, comidas, casa e escola, profissões, números, transportes, tempo e esportes' + (ANO >= 8 ? ', futuro, quantifiers, phrasal verbs e países de língua inglesa' : '') + '.</p>') ;
        el.querySelector('.box').insertAdjacentHTML('beforeend', '<div class="row"><button class="g" data-m="v">↩ Voltar</button></div>');
        el.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; tiraEl(el); volta(); });
      }
      function guarda() { if (!G || G.fim || LV) return; var c = Math.floor(G.cur / SEC) * SEC; if (c > 0 && c < ROWS) PG.set({ cur: c, erros: G.erros, quedas: G.quedas, modo: MODO }); }
      function jogar(ret, info) {
        LV = info || null; deckS = null; if (rankT) { clearInterval(rankT); rankT = 0; }
        if (window.RBX_PV_MIX) MODO = 'mat'; else if (ret && ret.modo) MODO = (ret.modo === 'mat' && MATANO) ? 'mat' : 'en';
        G = { cur: 0, erros: 0, quedas: 0, t0: performance.now(), fim: false, ultimo: null, erroTxt: '', moedas: 0, pend: 0, seq: 0, melhor: 0 };
        deck = []; construir();
        var resume = ret && ret.cur > 0 && ret.cur < ROWS && ckps[ret.cur / SEC - 1];
        if (resume) {   /* 💾 retoma no checkpoint: degraus anteriores já resolvidos */
          G.cur = ret.cur; G.erros = ret.erros || 0; G.quedas = ret.quedas || 0;
          linhas.forEach(function (L) { if (L.r < G.cur) { L.ok = true; L.pans.forEach(function (p) { if (p.k !== L.lado) { p.quebrada = true; p.vivo = false; p.mesh.visible = false; } }); } });
          trava();
        }
        if (S && !info) { try { S.parar(); } catch (e) { } }
        if (info) { S = info.sala; S.set({ p: 0, v: 0, s: info.tag }); } else { S = K.sala({ jogo: FRASE ? 'pf' : MODO === 'mat' ? 'pvm' : 'pv' }); if (!S.ativo) S = null; if (S) S.set({ p: 0, v: 0, s: 'jog' }); }
        O.onCair = cair;
        O.onMoeda = function () { if (!G || G.fim) return; G.moedas++; G.pend++; };   /* 🪙 cada 3 moedinhas viram 1 moeda de verdade, creditada nos checkpoints e no fim */
        if (resume) { var ck = ckps[G.cur / SEC - 1]; O.spawn(0, .2, ck.z + 1); } else O.spawn(0, .2, 5.5);
        O.pausar(false); O.camReset(); mostraCard();
        msg(resume ? '💾 Continuando do degrau ' + G.cur + '!' : '🌉 Ande até a placa certa!', 1500);
      }
      function ondeVoltar() { var k = Math.floor(G.cur / SEC) - 1; return k >= 0 && ckps[k] ? ckps[k] : start; }
      function cair() {
        if (!G || G.fim) return;
        G.quedas++;
        linhas.forEach(function (L) { if (L.quebrou && !L.ok) novaPergunta(L); else if (L.quebrou) { L.quebrou = false; } });
        linhas.forEach(function (L) { L.pans.forEach(function (p) { if (p.quebrada && L.ok) { p.quebrada = false; } }); });
        trava();
        var c = ondeVoltar(); O.spawn(0, .2, c === start ? 5.5 : c.z + 1);
        mostraCard(G.erroTxt); G.erroTxt = '';
        msg(c === start ? '↩️ De volta ao começo!' : '↩️ De volta ao checkpoint!', 1300);
      }
      function pisou(p) {
        var L = p.row; if (!L || !G || G.fim) return;
        if (p.k === L.lado) {
          if (L.ok || L.r !== G.cur) return;
          L.ok = true; G.cur++; G.seq++; if (G.seq > G.melhor) G.melhor = G.seq;
          if (G.seq % 5 === 0) { G.pend += 5; msg('🔥 Sequência de ' + G.seq + ' acertos! +5 🪙', 1500); }   /* 🔥 bônus de sequência */
          K.beep(880, .1, 'triangle', .05); setTimeout(function () { K.beep(1320, .12, 'triangle', .05); }, 90);
          try { api.log(MODO === 'mat' ? { q: L.it[0], a: L.it[1], topic: 'Matemática', tier: 1 } : { q: FRASE ? 'Frase certa: ' + L.it[0] : 'Spelling: ' + L.it[0], a: FRASE ? L.it[0] : L.it[1], topic: FRASE ? 'Frases em inglês' : 'Spelling (inglês)', tier: 1 }, true, 1); } catch (e) {}
          var sec = G.cur % SEC === 0;
          try { api.gain(3, sec ? 1 : 0); } catch (e) {}
          if (sec) banca();
          if (sec && G.cur < ROWS) { msg('🚩 Checkpoint! ' + G.cur + '/' + ROWS, 1500); guarda(); } else if (G.cur < ROWS) msg('✅', 500);
          trava(); mostraCard(); envia();
        } else {
          quebraVidro(p); L.quebrou = true; G.erros++; G.seq = 0;
          var certo = FRASE ? L.it[0] : L.it[1];
          G.erroTxt = MODO === 'mat' ? '💥 A resposta certa era <b>' + certo + '</b>.' + (L.it[3] ? '<br>💡 ' + L.it[3] : '') : FRASE ? '💥 A frase certa era: <b>' + certo + '</b><br>💡 ' + L.it[3] : '💥 “' + L.it[0] + '” se escreve <b>' + certo + '</b> (e não ' + L.it[2] + ').';
          try { api.log(MODO === 'mat' ? { q: L.it[0], a: certo, topic: 'Matemática', tier: 1 } : { q: FRASE ? 'Frase certa: ' + L.it[0] : 'Spelling: ' + L.it[0], a: certo, topic: FRASE ? 'Frases em inglês' : 'Spelling (inglês)', tier: 1 }, false, 1); } catch (e) {}
          mostraCard(G.erroTxt); envia();
        }
      }
      function banca() { var n = Math.floor((G.pend || 0) / 3); if (n > 0) { G.pend -= n * 3; try { api.gain(0, n); } catch (e) {} msg('🪙 +' + n + ' moeda' + (n > 1 ? 's' : '') + ' guardada' + (n > 1 ? 's' : '') + '!', 1200); } }
      function vitoria() {
        if (!G || G.fim) return; G.fim = true; if (!LV) PG.del(); O.pausar(true); card.style.display = 'none';
        try { api.gain(30, 1); } catch (e) {}
        banca(); G.est = G.erros <= 2 ? 3 : G.erros <= 6 ? 2 : 1;
        var t = (performance.now() - G.t0) / 1000; G.tfim = t;
        envia(); if (S) { S.set({ s: 'fim' }); S.agoraJa(); }
        fimEl = caixa('<h2>🏆 Você atravessou a ponte!</h2><p style="font-size:30px;margin:2px 0">' + '⭐⭐⭐'.slice(0, G.est) + '☆☆☆'.slice(0, 3 - G.est) + '</p><p>🪙 Moedinhas: ' + G.moedas + ' &nbsp; 🔥 Maior sequência: ' + G.melhor + '</p><p>Acertou os ' + ROWS + ' degraus em ' + Math.floor(t / 60) + ':' + ('0' + Math.floor(t % 60)).slice(-2) + '.</p><p>💥 Vidros quebrados: ' + G.erros + '</p>' + (LV && S ? '<div class="rk"></div>' : '') +
          '<div class="row"><button class="g" data-a="n">🔁 Jogar de novo</button><button data-a="m">📋 Menu</button><button data-a="s">🚪 Sair</button></div>');
        if (LV && S && K.rankFim) rankT = K.rankFim(S, fimEl.querySelector('.rk'));
        fimEl.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return; tiraEl(fimEl); fimEl = null; if (rankT) { clearInterval(rankT); rankT = 0; } if (S) S.parar(); S = null; G = null; LV = null;
          if (b.dataset.a === 's') fechar(); else if (b.dataset.a === 'm') menu(); else jogar();
        });
      }
      function envia() { if (S && G) S.set({ p: (G.fim ? ROWS + 1 : G.cur) * 1000 + Math.min(999, G.erros), v: G.fim ? Math.round((G.tfim || 0) * 10) / 10 : 0 }); }

      /* ---------- laço ---------- */
      var acc = 0;
      function hsh(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; }
      O.loop(function (dt) {
        for (var i = cacos.length - 1; i >= 0; i--) { var c = cacos[i]; c.vy -= 24 * dt; c.m.position.x += c.vx * dt; c.m.position.y += c.vy * dt; c.m.position.z += c.vz * dt; c.m.rotation.x += c.rx * dt; c.vida -= dt; if (c.vida <= 0) { O.scene.remove(c.m); cacos.splice(i, 1); } }
        if (!G) { hud([]); placar.mostrar(null); return; }
        mds.forEach(function (c) {   /* 🪙 gira e coleta ao encostar */
          if (c.ok) return; c.m.rotation.z += dt * 3.2;
          if (!G.fim && Math.abs(O.P.x - c.x) < 1.1 && Math.abs(O.P.z - c.z) < 1.1 && Math.abs(O.P.y + 1 - c.y) < 1.6) { c.ok = true; O.scene.remove(c.m); K.beep(1320, .07, 'triangle', .04); setTimeout(function () { K.beep(1760, .07, 'triangle', .04); }, 60); if (O.onMoeda) O.onMoeda(); }
        });
        if (!G.fim && G.cur < ROWS) {   /* 🚫 anti-pulo: passou do degrau que ainda não respondeu (pulando por cima ou pelo meio) → cai */
          var Lc = linhas[G.cur];
          if (Lc && O.P.z < Lc.z - PD / 2 - .6) { G.erroTxt = '🚫 Você pulou um degrau! Escolha a placa certa de cada degrau para passar.'; cair(); return; }
        }
        var ch = O.P.chao;
        if (ch !== G.ultimo) { G.ultimo = ch; if (ch && ch.row) pisou(ch); }
        if (ch && ch === fimP && G.cur >= ROWS && !G.fim) vitoria();
        acc += dt; if (acc > .5) { acc = 0; envia(); }
        var t = G.fim ? 0 : (performance.now() - G.t0) / 1000;
        hud(['🌉 ' + Math.min(G.cur, ROWS) + '/' + ROWS, '🪙 ' + G.moedas, G.seq > 1 ? '🔥 ' + G.seq : '💥 ' + G.erros, '⏱ ' + Math.floor(t / 60) + ':' + ('0' + Math.floor(t % 60)).slice(-2)]);
        if (!S) { placar.mostrar(null); O.fantasmas([]); return; }
        var lin = [{ n: '⭐ ' + S.nick, v: (G.fim ? '🏆' : 'Degrau ' + (G.cur + 1)), me: true }], lst = [];
        S.outros().forEach(function (x, i) {
          var f = Math.floor(x.p / 1000);
          lin.push({ n: x.n, v: x.s === 'fim' || f > ROWS ? '🏆' : 'Degrau ' + Math.min(ROWS, f + 1) });
          var L = linhas[Math.min(ROWS - 1, f)]; if (L && f <= ROWS) lst.push({ id: x.id, nome: x.n, x: ((hsh(x.id) % 7) - 3) * .5, y: 0, z: L.z + PD / 2 + 1, i: i });
        });
        O.fantasmas(lst); placar.mostrar(lin);
      });
      function fechar() {
        if (fechado) return; fechado = true;
        if (S) try { S.parar(); } catch (e) {}
        if (lobby) try { lobby.fechar(); } catch (e) {} if (rankT) clearInterval(rankT);
        cacos.forEach(function (c) { O.scene.remove(c.m); }); cacos = [];
        if (camR) try { camR.stop(); } catch (e) {}
        O.destruir(); window.removeEventListener('keydown', onEsc);
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        if (api.onClose) api.onClose();
      }
      menu();
    };
  }

  window.RBX_JOGOS.pontevidro = {
    nome: 'Ponte de Vidro: Spelling 🌉', icone: '🌉', destaque: true, servidor: true,
    desc: 'Pule só na placa de vidro com a palavra em inglês escrita certa. A errada quebra!',
    start: criar(false)
  };
  window.RBX_JOGOS.pontefrases = {
    nome: 'Ponte de Vidro: Frases 🪟', icone: '🪟', destaque: true, servidor: true,
    desc: 'Duas frases em inglês por degrau: só a certa aguenta. Acerte todas para chegar ao final!',
    start: criar(true)
  };
})();
