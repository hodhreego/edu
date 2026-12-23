/* Teste automático de objetivo das levas 3D 101-106 (Node, sem DOM).
   Carrega só os arquivos novos e exercita a física pura de cada jogo. */
const fs=require('fs'),path=require('path');
global.window={};
['baloes','portas','skydiver','rafting','tesouro','carrinhos'].forEach(k=>{
  eval(fs.readFileSync(path.join(__dirname,'robiox-jogo-'+k+'.js'),'utf8'));});
const J=window.RBX_JOGOS;let falhas=0;
function ok(cond,msg){console.log((cond?'✅ ':'❌ ')+msg);if(!cond)falhas++}
// metadados
[['baloes',101],['portas',102],['skydiver',103],['rafting',104],['tesouro',105],['carrinhos',106]]
 .forEach(([k,n])=>ok(J[k]&&J[k].numero===n&&J[k].fisica,k+' nº'+n+' com física'));
// 101 balões: mira acerta nas 10 fases
{let todos=true;for(let f=1;f<=10;f++){const F=J.baloes.fisica,cfg=F.configFase(f);
  const base={x:0,y:10,z:-20},alvo=F.posicaoBalao(cfg.tempoVoo,base,cfg);
  const origem={x:0,y:2,z:10},vel=F.velocidadeInicial(origem,alvo,cfg.tempoVoo,cfg.vento);
  const fim=F.posicaoDardo(cfg.tempoVoo,origem,vel,cfg.vento);
  if(!F.acertouBalao(fim,alvo,cfg.raio||2.2))todos=false;}
 ok(todos,'101 balões: dardo acerta o balão nas 10 fases');}
// 102 portas: abre até o máximo nas 10 fases
{let todos=true;for(let f=1;f<=10;f++){const F=J.portas.fisica,cfg=F.configFase(f);
  const d=cfg.duracaoAbertura||cfg.duracao||1.2;
  if(!(F.anguloPorta(0,d)===0&&F.anguloPorta(d,d)>1.5))todos=false;}
 ok(todos,'102 portas: porta abre de 0 até o máximo nas 10 fases');}
// 103 skydiver: pousa no alvo mirando, 10 fases
{let todos=true;for(let f=1;f<=10;f++){const F=J.skydiver.fisica;let e=F.novoEstado(f);
  for(let t=0;t<3000&&!e.pousou;t++){const alvo=F.configFase(f).alvo;
    const cl=v=>Math.max(-1,Math.min(1,v));
    e=F.passoQueda(e,1/30,{x:cl((alvo.x-e.x)/6),z:cl((alvo.z-e.z)/6)})||e;
    if(e.y<=0)break;}
  if(!F.pousouNoAlvo(e.x,e.z,F.configFase(f).alvo))todos=false;}
 ok(todos,'103 skydiver: pousa no alvo nas 10 fases');}
// 104 rafting: chega à cachoeira, 10 fases
{let todos=true;for(let f=1;f<=10;f++){const F=J.rafting.fisica;let e=F.novoEstado(f);
  for(let t=0;t<6000;t++){e=F.passoBote(e,1/30,{x:0,remar:true})||e;
    if(F.chegou(e.z,e.comprimento||F.configFase(f).comprimento))break;}
  if(!F.chegou(e.z,e.comprimento||F.configFase(f).comprimento))todos=false;}
 ok(todos,'104 rafting: chega à cachoeira nas 10 fases');}
// 105 tesouro: tampa abre, certo=tesouro, errado=armadilha
{const F=J.tesouro.fisica;
 ok(F.anguloTampa(0)===0&&F.anguloTampa(99)>1.5,'105 tesouro: tampa abre até o máximo');
 const r1=F.resultado(true),r2=F.resultado(false);
 ok(JSON.stringify(r1)!==JSON.stringify(r2),'105 tesouro: certo e errado têm resultados diferentes');}
// 106 carrinhos: turbo vence, cruzou chegada
{const F=J.carrinhos.fisica;let meu={z:0,v:0},rival={z:0,v:0};
 for(let t=0;t<6000;t++){meu=F.passoCarro(meu,1/30,true);
   if(F.cruzouChegada(meu.z))break;}
 ok(F.cruzouChegada(meu.z),'106 carrinhos: com turbo cruza a chegada');
 ok(F.venceu(meu.z,[rival.z])===true,'106 carrinhos: venceu() reconhece vitória');}
console.log(falhas?('FALHAS: '+falhas):'TODOS OS OBJETIVOS PASSARAM');
process.exit(falhas?1:0);
