# Ludopédia

Jogos educativos de matemática, idiomas e educação financeira do Prof. Rodrigo,
publicados em <https://hodhreego.github.io/edu/> (GitHub Pages, branch `main`).

## Como o site é organizado

Tudo fica na raiz do repositório de propósito: as URLs dos jogos já foram
compartilhadas com alunos (códigos, QR codes e links), então **não mova nem
renomeie arquivos de jogo** sem deixar um redirecionamento no endereço antigo.

| Arquivo | Papel |
| --- | --- |
| `index.html` | Hub: matérias, busca, filtro por série, código da atividade, QR, progresso e modo demonstração |
| `catalogo.js` | Catálogo único: `MATS` (matérias), `TEMAS`, `JOGOS`, `jogoPorCodigo()` e o logotipo `LOGO()` |
| `menu.js` | Cabeçalho superior dos jogos (voltar ao hub, matéria/tema/jogo, código, acessibilidade, impressão), identificação do aluno e carregamento do `edu-fx.js` |
| `edu-fx.js` | Gráficos e física leves (Canvas 2D): confete/moedas no acerto, shake no erro, arrastar com inércia/mola/encaixe magnético e controles adaptáveis ao aparelho |
| `config.js` | Liga/desliga o login obrigatório, endereço do Apps Script que recebe notas e hash da senha de impressão |
| `edu-login.js` / `edu-auth.js` / `edu-login-ui.js` | Login do aluno (validação no Apps Script) e porteiro das atividades |
| `edu-report.js` | Envia o resultado da atividade para a planilha (só com login) e guarda cópia local |
| `imprimir.js` | Versão para imprimir (professor, com senha) |
| `thumbs/` | Miniaturas dos cartões do hub (`<nome-do-jogo>.jpg`; variantes por ano caem para a imagem base) |
| `ico/` | Ícones das matérias |
| `*-jogo.html` | Um arquivo por jogo (centenas deles) |

## Adicionar um jogo novo

1. Crie o arquivo `meu-jogo-jogo.html` na raiz, incluindo `catalogo.js` e `menu.js`
   como os demais jogos (o cabeçalho, a identificação e os efeitos vêm daí).
2. Acrescente uma entrada `J(...)` em `JOGOS` no `catalogo.js`, no tema certo.
3. Coloque a miniatura em `thumbs/meu-jogo.jpg` (sem ela, o hub mostra o ícone
   padrão — não quebra, mas fica feio).
4. Confira se o código de 4 números gerado não colide com outro jogo.

## Login, notas e demonstração

- O login do aluno é validado no servidor (Google Apps Script configurado em
  `config.js`); o navegador envia só o hash da senha.
- A nota só é enviada com login válido (`edu-report.js` exige token + login).
- **Modo demonstração** (botão no hub): abre os jogos sem login para testar;
  não salva nota nem moedas. Fica ligado só na sessão do navegador
  (`sessionStorage.edu_demo`).
- Progresso no hub usa o que já existe no aparelho: `edu_resultados`
  (atividades concluídas), `edu_nome` e `edu_ultimo` (último jogo aberto).

## Adaptável ao aparelho

Hub e jogos se ajustam a celular, tablet, Chromebook, PC e TV: alvos de toque
de pelo menos 44px em telas de toque, tipografia fluida com `clamp()`, grade
responsiva, `dvh`/`safe-area-inset`, foco visível para teclado e animações
desligadas com `prefers-reduced-motion`. O `edu-fx.js` limita o
`devicePixelRatio`, pausa com a aba oculta e reduz partículas em aparelho lento.

## Publicar

Editar localmente, testar abrindo `index.html`, e só então publicar os arquivos
alterados na branch `main`. Não apague arquivos antigos: URLs compartilhadas
continuam valendo.
