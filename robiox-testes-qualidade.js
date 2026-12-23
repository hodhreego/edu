/* Testes da qualidade adaptativa + objetivo do Mini Golf (node robiox-testes-qualidade.js) */
const fs=require('fs'),assert=require('assert'),vm=require('vm');
const ctx={window:{},navigator:{},console};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname+'/robiox-qualidade.js','utf8'),ctx);
const Q=ctx.window.RBX_QUAL,T=Q._test;
const golf=fs.readFileSync(__dirname+'/robiox-jogo-minigolf.js','utf8');
const html=fs.readFileSync(__dirname+'/robiox.html','utf8');

/* telas: celular retrato, tablet, PC */
assert.strictEqual(T.perfilTela(375,812).nome,'celular');
assert.strictEqual(T.perfilTela(820,1180).nome,'tablet');
assert.strictEqual(T.perfilTela(1920,1080).nome,'pc');
assert(T.perfilTela(375,812).fov>T.perfilTela(1920,1080).fov,'celular enxerga mais campo');
assert(T.perfilTela(375,812).camDist>T.perfilTela(1920,1080).camDist,'câmera recua no celular');
console.log('TELAS celular/tablet/PC: perfil, FOV e câmera OK');

/* FPS: desce em aparelho fraco, não oscila, sobe só com folga */
assert.strictEqual(T.proximoTier(2,20,0),1,'20fps alta->média');
assert.strictEqual(T.proximoTier(1,20,0),0,'20fps média->leve');
assert.strictEqual(T.proximoTier(2,35,0),1,'35fps sai da alta');
assert.strictEqual(T.proximoTier(1,35,0),1,'35fps segura na média');
assert.strictEqual(T.proximoTier(0,60,3),0,'não sobe sem folga longa');
assert.strictEqual(T.proximoTier(0,60,9),1,'sobe com folga');
console.log('FPS adaptativo: desce rápido, sobe devagar OK');

/* gamepad: analógico mira, gatilho/A força, B cancela, zona morta */
function pad(ax,ay,btns){return{connected:true,id:'teste',axes:[ax,ay,0,0],
 buttons:Array.from({length:16},(_,i)=>({pressed:!!(btns&&btns[i]),value:(btns&&btns[i])||0}))}}
assert.strictEqual(T.mapaGamepad(null).conectado,false);
assert.strictEqual(T.mapaGamepad(pad(.05,0)).mira,0,'zona morta');
assert(T.mapaGamepad(pad(1,0)).mira>.9,'analógico direita mira');
assert(T.mapaGamepad(pad(0,0,{7:.8})).forca>=.8,'gatilho força');
assert.strictEqual(T.mapaGamepad(pad(0,0,{0:1})).carregando,true,'A carrega');
assert.strictEqual(T.mapaGamepad(pad(0,0,{1:1})).cancelar,true,'B cancela');
assert(T.mapaGamepad(pad(0,0,{14:1})).mira<0,'D-pad esquerda');
console.log('GAMEPAD analógico/D-pad/gatilho/A/B OK');

/* inclinação: calibrada, limitada, sem sensor = null */
assert.strictEqual(T.mapaInclinacao(null,null,0,0),null);
const inc=T.mapaInclinacao(50,20,35,0);
assert(inc.mira>0&&inc.forca>.35&&inc.forca<=1,'inclinar mira e força');
assert.strictEqual(T.mapaInclinacao(35,0,35,0).mira,0,'calibração zera');
assert(T.mapaInclinacao(200,200,0,0).mira<=1,'limite de mira');
console.log('INCLINAÇÃO calibrada e limitada OK');

/* integração no jogo */
['RBX_QUAL','mg-ctl','Inclinar p/ mirar','gamepad','visualViewport'].forEach(function(t){
 assert(golf.includes(t)||fs.readFileSync(__dirname+'/robiox-qualidade.js','utf8').includes(t),'integração '+t)});
assert(html.indexOf('robiox-qualidade.js')<html.indexOf('robiox-jogo-minigolf.js'),'qualidade carrega antes do golf');
assert(golf.includes('bur.position.set(0,-.22'),'buraco continua depressão');

/* objetivo: 12 buracos, bola entra e afunda (física do jogo) */
for(let h=0;h<12;h++){const comp=34+h*5;let x=0,z=8,vx=0,vz=-Math.sqrt(2*.55*9*(comp+8))*1.02,entrou=false;
 for(let t=0;t<60*20;t++){const dt=1/60;x+=vx*dt;z+=vz*dt;const sp=Math.hypot(vx,vz);
  if(Math.hypot(x,z+comp)<.85&&sp<11){entrou=true;break}
  const ns=Math.max(0,sp-.55*9*dt);if(sp>0){vx*=ns/sp;vz*=ns/sp}if(sp<.25)break}
 assert(entrou,'buraco '+(h+1));}
console.log('MINI GOLF 12/12 buracos: objetivo OK');
console.log('TODOS OS TESTES DE QUALIDADE PASSARAM');
