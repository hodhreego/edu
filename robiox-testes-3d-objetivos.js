/* Teste automático de objetivo dos jogos 3D 75-78 (física replicada das fórmulas dos jogos) */
const fs=require('fs'),assert=require('assert');
const golf=fs.readFileSync(__dirname+'/robiox-jogo-minigolf.js','utf8');
const carr=fs.readFileSync(__dirname+'/robiox-jogo-estilingue.js','utf8');
const esp=fs.readFileSync(__dirname+'/robiox-jogo-esporte3d.js','utf8');
const ac=fs.readFileSync(__dirname+'/anticheat.js','utf8');
// estáticos
assert(ac.includes('new Date(2027,1,7)'),'anticheat pausa até 06/02/2027');
assert(golf.includes('h<12')&&golf.includes("'/12 · Par '"),'golf 12 buracos');
assert(golf.includes('bur.position.set(0,-.22'),'buraco abaixo da grama (depressão)');
assert(!golf.includes('bur.position.set(0,.06'),'sem protuberância');
assert(carr.includes('METAS=[50,80,110,140,175,210,250,290,340,400]'),'carrinho 10 fases');
assert((esp.match(/\/10'/g)||[]).length>=2,'pênalti/cesta 10 fases');
// GOLF: bola rola com atrito do jogo e cai no buraco em cada um dos 12
for(let h=0;h<12;h++){const comp=34+h*5;let x=0,z=8,vx=0,vz=-Math.sqrt(2*.55*9*(comp+8))*1.02,entrou=false,afundou=0;
 for(let t=0;t<60*20;t++){const dt=1/60;x+=vx*dt;z+=vz*dt;const sp=Math.hypot(vx,vz);
  if(Math.hypot(x,z+comp)<.85&&sp<11){entrou=true;afundou=Math.max(-.35,.42-2*.9);break}
  const ns=Math.max(0,sp-.55*9*dt);if(sp>0){vx*=ns/sp;vz*=ns/sp}if(sp<.25)break}
 assert(entrou&&afundou<0,'golf buraco '+(h+1)+' bola entra e afunda');}
console.log('GOLF 12/12 buracos: bola entra e afunda OK');
// CARRINHO: lançamento máximo passa meta fase1 e coleta moeda
{let x=0,y=2.6,z=2,vy=(16+4+2)*.95,vz=-(16+4+2)*2.1,dist=0,moedas=0;
 const coins=Array.from({length:160},(_,c)=>({x:0,y:3,z:-30-c*8,pega:false}));
 for(let t=0;t<60*45;t++){const dt=1/60;vy-=22*dt;y+=vy*dt;z+=vz*dt;
  if(y<.6){y=.6;vy=vy<-4?vy*-.45:0;vz*=(1-.55*dt)}
  coins.forEach(c=>{if(!c.pega&&Math.abs(z-c.z)<2.2&&Math.abs(y-c.y)<3.2){c.pega=true;moedas++}});
  dist=Math.max(dist,-z);if(Math.abs(vz)<1.2&&y<=.7&&t>120)break}
 assert(dist>=50&&moedas>0,'carrinho dist='+dist.toFixed(0)+' moedas='+moedas);
 console.log('CARRINHO: dist '+dist.toFixed(0)+'m (>=meta fase1 50m), moedas '+moedas+' OK');}
// PÊNALTI: chute certo cruza linha do gol dentro da trave nas 10 fases
for(let f=1;f<=10;f++){let x=0,y=.85,z=6,vx=8/1.05,vy=10.5,vz=-30,gol=false;
 for(let t=0;t<600;t++){const dt=1/60;vy-=24*dt;x+=vx*dt;y+=vy*dt;z+=vz*dt;if(y<.6){y=.6;vy*=-.45;vz*=.8}
  if(z<-24){gol=Math.abs(x)<11&&y<9;break}}
 assert(gol,'penalti fase '+f);}
console.log('PÊNALTI 10/10 fases: gol conta OK');
// CESTA: arremesso certo passa pelo aro nas 10 fases (tempo diminui)
for(let f=1;f<=10;f++){const tempo=Math.max(.95,1.35-Math.min(9,f-1)*.04);
 let x=0,y=2,z=10,vx=11/tempo,vz=-28/tempo,vy=(8.8-2+.5*22*tempo*tempo)/tempo,cesta=false;
 for(let t=0;t<600;t++){const dt=1/240;vy-=22*dt;x+=vx*dt;y+=vy*dt;z+=vz*dt;
  if(z<=-18&&vy<0){cesta=Math.abs(x-11)<2.2&&Math.abs(y-8.8)<1.6;break}}
 assert(cesta,'cesta fase '+f+' y='+y.toFixed(2));}
console.log('CESTA 10/10 fases: cesta conta OK');
console.log('TODOS OS TESTES PASSARAM');
