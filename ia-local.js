/* Ludopédia — IA local no navegador (Transformers.js: WebGPU ou CPU/WASM)
   Correção 2026-12-21: o motor anterior (WebLLM/MLC) travava sem responder em
   GPU de celular Android (device lost). Agora usa Transformers.js/ONNX, com
   alternativa automática CPU/WASM, etapas visíveis, tempo decorrido, erro
   legível com tentar de novo e primeira mensagem enfileirada.
   Nada baixa ao abrir a página. */
(function () {
  'use strict';
  var TJS_CDN = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2';
  var SYSTEM = 'Você é um tutor paciente desta aula de Inteligência Artificial para professores. ' +
    'Responda sempre em português do Brasil, frases curtas, exemplos simples de sala de aula. ' +
    'Se não souber, diga que não sabe. Não invente links, datas nem números. Nunca peça dados pessoais de alunos.';
  var MODELS = [
    { key:'leve', tier:'🪶 Leve — comece por esta', name:'Qwen2.5 0.5B Instruct',
      id:'onnx-community/Qwen2.5-0.5B-Instruct', mb:460, license:'Apache-2.0',
      desc:'A mais leve e a que mais chance tem de abrir no celular. Respostas curtas e simples.' },
    { key:'media', tier:'⚖️ Média — celular bom', name:'Qwen2.5 1.5B Instruct',
      id:'onnx-community/Qwen2.5-1.5B-Instruct', mb:1000, license:'Apache-2.0',
      desc:'Português melhor e explicações mais completas. Precisa de celular bom ou computador.' },
    { key:'forte', tier:'🚀 Forte — computador', name:'Qwen2.5 3B Instruct',
      id:'onnx-community/Qwen2.5-3B-Instruct', mb:1900, license:'Apache-2.0',
      desc:'A melhor das três. Pesada: pense em computador; no celular pode não abrir.' }
  ];
  var EXAMPLES = ['Oi! Quem é você?',
    'Explique o que é um prompt, com um exemplo para professores.',
    'Como peço para a IA criar 5 questões de matemática do 6º ano?',
    'O que é o arquivo CLAUDE.md, em palavras simples?'];
  function fmtMB(mb){return mb>=1000?'≈ '+(mb/1000).toFixed(1).replace('.',',')+' GB':'≈ '+Math.round(mb)+' MB';}
  function stripThink(t){return String(t||'').replace(/<think>[\s\S]*?<\/think>/g,'').replace(/<think>[\s\S]*$/,'').trim();}
  function friendlyError(err){
    var s=String(err&&err.message||err||'');
    if(/device.*lost|VK_ERROR|GPUDevice|adapter/i.test(s))return 'A placa de vídeo do aparelho interrompeu o modelo (erro comum em celular). Tente de novo: na segunda vez uso o modo CPU, mais lento mas estável.';
    if(/memory|allocation|out of|OOM|buffer/i.test(s))return 'Faltou memória neste aparelho para este tamanho. Feche outros apps e tente a opção leve.';
    if(/fetch|network|Failed to load|404|429/i.test(s))return 'Falhou o download (internet ou servidor do modelo). Confira o Wi-Fi e toque em Tentar de novo; o que já baixou fica guardado.';
    if(/tempo esgotado/i.test(s))return s;
    return 'Não consegui abrir neste aparelho ('+s.slice(0,180)+'). Tente a opção leve ou o modo CPU.';
  }
  if (typeof module!=='undefined'&&module.exports){module.exports={MODELS:MODELS,fmtMB:fmtMB,stripThink:stripThink,friendlyError:friendlyError};}
  if (typeof document==='undefined')return;

  var css=['.ial{border:1px solid #22345f;border-radius:.8rem;padding:.45rem .8rem;margin:.7rem 0;background:#0e1c42;font-size:1.05rem}',
  '.ial>summary{cursor:pointer;font-weight:700;font-size:.95rem;color:#93c5fd;list-style:none;display:inline-block;padding:.35rem .7rem;border:1px solid #2b4380;border-radius:2rem;background:#16264d}',
  '.ial>summary::-webkit-details-marker{display:none}.ial[open]>summary{margin-bottom:.6rem}.ial-body{padding-top:.2rem}',
  '.ial h2{border:0;padding:0;margin:.1rem 0 .4rem;font-size:1.45rem}.ial .ial-sub{color:#b6c6ee;margin:.2rem 0 .7rem}',
  '.ial-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(14.5rem,1fr));gap:.8rem;margin:.7rem 0}',
  '.ial-card{background:#12204a;border:2px solid #2b4380;border-radius:.9rem;padding:.9rem;display:flex;flex-direction:column;gap:.35rem}',
  '.ial-card.ial-rec{border-color:#22c55e}.ial-card h3{margin:0;font-size:1.12rem}.ial-card p{margin:0;color:#c7d5f5}',
  '.ial-badge{display:inline-block;background:#14532d;color:#bbf7d0;border-radius:1rem;padding:.1rem .6rem;font-weight:700;font-size:.85rem}',
  '.ial button{font:inherit;font-weight:800;border:0;border-radius:.8rem;padding:.85rem 1rem;min-height:3.4rem;cursor:pointer;background:#2563eb;color:#fff}',
  '.ial button:disabled{opacity:.45;cursor:not-allowed}.ial .ial-ghost{background:#1d2f5e;border:1px solid #2b4380}.ial .ial-danger{background:#7f1d1d}',
  '.ial-status{background:#06102a;border:1px solid #2b4380;border-radius:.8rem;padding:.7rem .9rem;margin:.6rem 0;white-space:pre-wrap}',
  '.ial-bar{height:1rem;background:#1d2f5e;border-radius:1rem;overflow:hidden;margin:.4rem 0}.ial-bar i{display:block;height:100%;width:0;background:#22c55e;transition:width .3s}',
  '.ial-chat{display:flex;flex-direction:column;gap:.55rem;margin:.7rem 0;max-height:26rem;overflow:auto}',
  '.ial-msg{border-radius:.9rem;padding:.7rem .9rem;white-space:pre-wrap;word-break:break-word}',
  '.ial-user{background:#1e3a8a;align-self:flex-end;max-width:92%}.ial-bot{background:#16264d;align-self:flex-start;max-width:96%}',
  '.ial-ex{display:flex;flex-wrap:wrap;gap:.5rem;margin:.5rem 0}.ial-ex button{background:#1d2f5e;border:1px solid #2b4380;font-weight:600;text-align:left;min-height:3rem}',
  '.ial textarea{width:100%;font:inherit;font-size:1.1rem;border-radius:.8rem;border:1px solid #2b4380;background:#06102a;color:#e8eefc;padding:.8rem}',
  '.ial-row{display:flex;gap:.6rem;flex-wrap:wrap;margin-top:.6rem}.ial-row button{flex:1 1 10rem}.ial small{color:#9fb3e0}'].join('\n');
  var style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
  var sec=document.createElement('details');sec.className='ial';sec.id='ia-local';
  sec.innerHTML='<summary>🤖 Testar IA offline no aparelho ▸</summary><div class="ial-body">'+
  '<p class="ial-sub">IA aberta que roda <b>dentro do seu aparelho</b>, sem conta e sem enviar suas perguntas para servidor. '+
  'Escolha o tamanho, baixe <b>uma vez no Wi-Fi</b> e depois conversa mesmo sem internet nesta página. Modelo pequeno pode errar: confira o importante. '+
  '<b>Comece pela leve</b> no celular. A aula abaixo continua normal para todo mundo.</p>'+
  '<div class="ial-status" data-ial="detect">Verificando seu aparelho…</div>'+
  '<div class="ial-grid" data-ial="grid"></div>'+
  '<div data-ial="progwrap" hidden><div class="ial-bar"><i data-ial="bar"></i></div>'+
  '<div class="ial-status" data-ial="prog">Preparando…</div>'+
  '<div class="ial-row"><button data-ial="retry" class="ial-ghost" hidden>🔁 Tentar de novo</button></div></div>'+
  '<div class="ial-ex" data-ial="examples"></div>'+
  '<div class="ial-chat" data-ial="chat" aria-live="polite"></div>'+
  '<label><b>Sua pergunta</b> <small data-ial="hint">(pode escrever já: se o modelo ainda estiver baixando, sua pergunta fica na fila e é enviada quando ele ficar pronto)</small>'+
  '<textarea data-ial="input" rows="3" placeholder="Ex.: oi"></textarea></label>'+
  '<div class="ial-row"><button data-ial="send">Enviar ▶</button><button data-ial="stop" class="ial-ghost" disabled>⏹ Parar</button></div>'+
  '<div class="ial-row"><button data-ial="del" class="ial-danger">🗑️ Apagar modelo do aparelho</button></div>'+
  '<p><small>Biblioteca aberta Transformers.js (Apache-2.0), modelos Qwen de pesos abertos (Apache-2.0) com português. '+
  'Usa a placa de vídeo quando dá e cai sozinha para o modo CPU quando a placa falha. O download fica no cache do navegador; apagar acima libera o espaço. Não coloque dados pessoais.</small></p></div>';
  var wrap=document.querySelector('.wrap')||document.body;var hero=wrap.querySelector('.hero');if(hero&&hero.nextSibling)wrap.insertBefore(sec,hero.nextSibling);else if(hero)wrap.appendChild(sec);else wrap.insertBefore(sec,wrap.firstChild);
  var $=function(n){return sec.querySelector('[data-ial="'+n+'"]');};
  var grid=$('grid'),detectEl=$('detect'),progWrap=$('progwrap'),bar=$('bar'),progEl=$('prog'),
      retryBtn=$('retry'),chatEl=$('chat'),input=$('input'),sendBtn=$('send'),stopBtn=$('stop');
  var det={webgpu:false,deviceMemoryGB:0,f16:false,fallback:false,maxBufferMB:0,mobile:/Android|iPhone|iPad/i.test(navigator.userAgent)},currentMode='',gen=null,lib=null,stopper=null,busy=false,ready=false,
      queued=null,lastModel=null,forceCpu=false,history=[{role:'system',content:SystemText()}];
  function SystemText(){return SYSTEM;}
  var cards={};
  MODELS.forEach(function(m){
    var d=document.createElement('div');d.className='ial-card';
    d.innerHTML='<h3></h3><p class="n"></p><p class="d"></p><p><b>Download:</b> '+fmtMB(m.mb)+' (uma vez, no Wi-Fi)<br><b>Licença:</b> '+m.license+' (pesos abertos)</p>'+
    '<span class="ial-badge" hidden>★ Recomendado para este aparelho</span><button type="button">⬇️ Baixar e usar ('+fmtMB(m.mb)+')</button>';
    d.querySelector('h3').textContent=m.tier;d.querySelector('.n').textContent=m.name;d.querySelector('.d').textContent=m.desc;
    var btn=d.querySelector('button');btn.addEventListener('click',function(){loadModel(m);});
    grid.appendChild(d);cards[m.key]={el:d,btn:btn,badge:d.querySelector('.ial-badge')};
  });
  EXAMPLES.forEach(function(q){var b=document.createElement('button');b.type='button';b.textContent='💬 '+q;
    b.addEventListener('click',function(){input.value=q;ask();});$('examples').appendChild(b);});
  var stage='',stageStart=0,timer=null;
  function setStage(text,p){
    stage=text;stageStart=Date.now();progWrap.hidden=false;
    if(typeof p==='number')bar.style.width=Math.round(Math.min(1,Math.max(0,p))*100)+'%';
    renderStage();
    if(timer)clearInterval(timer);
    timer=setInterval(renderStage,1000);
  }
  function renderStage(){
    var s=Math.round((Date.now()-stageStart)/1000);
    progEl.textContent=stage+(s>=3?'  ('+s+'s nesta etapa)':'');
  }
  function endStage(text,p){if(timer)clearInterval(timer);timer=null;progWrap.hidden=false;
    if(typeof p==='number')bar.style.width=Math.round(p*100)+'%';progEl.textContent=text;}
  function setBusy(v){busy=v;stopBtn.disabled=!v;
    MODELS.forEach(function(m){cards[m.key].btn.disabled=v;});}
  function bubble(role,text){var d=document.createElement('div');
    d.className='ial-msg '+(role==='user'?'ial-user':'ial-bot');
    d.textContent=(role==='user'?'🧑 Você: ':'🤖 IA local: ')+text;
    chatEl.appendChild(d);chatEl.scrollTop=chatEl.scrollHeight;return d;}
  async function detect(){
    var lines=[];
    try{if(window.isSecureContext&&navigator.gpu){
      var a=await navigator.gpu.requestAdapter({powerPreference:'high-performance'})||await navigator.gpu.requestAdapter();
      if(a){det.webgpu=true;det.fallback=!!a.isFallbackAdapter;
        try{det.f16=!!(a.features&&a.features.has('shader-f16'));}catch(e){}
        try{det.maxBufferMB=Math.round((a.limits&&a.limits.maxBufferSize||0)/1048576);}catch(e){}}
    }}catch(e){}
    det.deviceMemoryGB=navigator.deviceMemory||0;
    lines.push(det.webgpu?'✅ Placa de vídeo acessível pelo navegador (WebGPU'+(det.fallback?', adaptador de reserva':'')+'). Uso formato compatível com qualquer GPU, sem exigir shader-f16'+(det.f16?' (a sua tem, mas não é obrigatório)':' (a sua não tem, e tudo bem)')+'. Se a placa falhar, caio sozinho para o modo CPU.'
      :'⚠️ Sem WebGPU neste navegador/aparelho: uso o modo CPU/WASM (mais lento, mas funciona). Comece pela leve.');
    lines.push(det.mobile?'Aparelho detectado: celular.':'Aparelho detectado: computador.');
    if(det.deviceMemoryGB)lines.push('Memória aproximada informada: ~'+det.deviceMemoryGB+' GB.');
    var rec=(!det.webgpu||det.deviceMemoryGB&&det.deviceMemoryGB<4)?'leve':(!det.mobile&&det.deviceMemoryGB>=8?'forte':(det.deviceMemoryGB>=8?'media':'leve'));
    cards[rec].el.classList.add('ial-rec');cards[rec].badge.hidden=false;
    lines.push('Sugestão para este aparelho: '+cards[rec].el.querySelector('h3').textContent+'. No celular comece pela leve; no computador com placa de vídeo, média/forte rodam melhor.');
    detectEl.textContent=lines.join('\n');
  }
  var detected=false;sec.addEventListener('toggle',function(){var sm=sec.querySelector('summary');if(sm)sm.textContent=sec.open?'🤖 IA offline no aparelho ▾':'🤖 Testar IA offline no aparelho ▸';if(sec.open&&!detected){detected=true;detect();}});
  function withTimeout(promise,ms,msg){return Promise.race([promise,
    new Promise(function(_,rej){setTimeout(function(){rej(new Error(msg));},ms);})]);}
  async function loadModel(m){
    if(busy)return;
    if(!window.confirm('Baixar '+m.name+' ('+fmtMB(m.mb)+', licença '+m.license+')?\n\nUse Wi-Fi. Fica guardado neste aparelho para usar offline depois, e dá para apagar no botão vermelho.'))return;
    lastModel=m;retryBtn.hidden=true;setBusy(true);ready=false;
    try{
      setStage('Etapa 1 de 3: baixando a biblioteca aberta…',0.02);
      if(!lib)lib=await withTimeout(import(TJS_CDN),120000,'Tempo esgotado baixando a biblioteca. Confira a internet e tente de novo.');
      if(lib.env){lib.env.allowLocalModels=false;lib.env.useBrowserCache=true;try{var w=lib.env.backends&&lib.env.backends.onnx&&lib.env.backends.onnx.wasm;if(w)w.numThreads=Math.min(4,navigator.hardwareConcurrency||1);}catch(e){}}
      if(gen&&gen.dispose){try{await gen.dispose();}catch(e){}gen=null;}
      var modes=(det.webgpu&&!forceCpu)?[['webgpu','q4','placa de vídeo (WebGPU)'],['webgpu','q8','placa de vídeo (WebGPU, formato reserva)'],['wasm','q8','CPU/WASM']]:[['wasm','q8','CPU/WASM']];
      var lastErr=null;
      for(var i=0;i<modes.length;i++){
        try{
          setStage('Etapa 2 de 3: baixando '+m.name+' ('+fmtMB(m.mb)+') no modo '+modes[i][2]+'… não feche a página.',0.05);
          gen=await withTimeout(lib.pipeline('text-generation',m.id,{
            device:modes[i][0],dtype:modes[i][1],
            progress_callback:function(p){
              if(p&&p.status==='progress_total'&&p.total)
                setStage('Etapa 2 de 3: baixando '+m.name+' — '+Math.round(p.loaded/1048576)+' de '+Math.round(p.total/1048576)+' MB ('+Math.round(p.progress)+'%)',p.progress/100);
              else if(p&&p.status==='ready')
                setStage('Etapa 3 de 3: preparando o modelo na memória…',0.97);
            }}),900000,'Tempo esgotado no download do modelo. Confira o Wi-Fi e toque em Tentar de novo; o que baixou fica guardado.');
          lastErr=null;currentMode=modes[i][2];break;
        }catch(e){lastErr=e;gen=null;
          if(i+1<modes.length)setStage('O modo '+modes[i][2]+' falhou neste aparelho. Tentando sozinho o modo '+modes[i+1][2]+'…',0.05);}
      }
      if(lastErr)throw lastErr;
      stopper=new lib.InterruptableStoppingCriteria();
      ready=true;forceCpu=false;
      endStage('✅ Pronto! '+m.name+' está rodando no seu '+(det.mobile?'celular':'computador')+' usando: '+currentMode+'. Escreva “oi” e toque em Enviar.',1);
      if(!chatEl.children.length)bubble('assistant','Oi! Sou a IA local desta aula, rodando no seu aparelho. Pergunte alguma coisa.');
      if(queued){var q=queued;queued=null;input.value=q;setBusy(false);ask(true);return;}
    }catch(err){
      endStage('❌ '+friendlyError(err),0);retryBtn.hidden=false;
    }finally{setBusy(false);}
  }
  retryBtn.addEventListener('click',function(){if(lastModel){forceCpu=true;loadModel(lastModel);}});
  async function ask(fromQueue){
    var q=input.value.trim();if(!q)return;
    if(!ready||!gen){queued=q;input.value='';
      bubble('user',q);bubble('assistant','Guardei sua pergunta na fila. ⏳ Escolha uma opção acima (comece pela leve) e toque em Baixar e usar; quando o modelo ficar pronto, respondo sozinho.');
      progWrap.hidden=false;return;}
    if(busy)return;
    input.value='';setBusy(true);if(!fromQueue)bubble('user',q);
    history.push({role:'user',content:q});history=[history[0]].concat(history.slice(1).slice(-6));
    var out=bubble('assistant','pensando… (a primeira resposta pode demorar)');
    var text='',firstAt=Date.now();
    var watchdog=setInterval(function(){
      if(!text){var s=Math.round((Date.now()-firstAt)/1000);
        out.textContent='🤖 IA local: pensando… ('+s+'s'+(s>45?'. Se passar de 2 minutos, toque em Parar e tente a opção leve':'')+')';}
    },1000);
    try{
      stopper.reset();
      var streamer=new lib.TextStreamer(gen.tokenizer,{skip_prompt:true,skip_special_tokens:true,
        callback_function:function(piece){text+=piece;
          out.textContent='🤖 IA local: '+(stripThink(text)||'pensando…');chatEl.scrollTop=chatEl.scrollHeight;}});
      var res=await withTimeout(gen(history,{max_new_tokens:220,do_sample:true,temperature:0.7,top_p:0.9,
        streamer:streamer,stopping_criteria:stopper}),
        300000,'Tempo esgotado esperando a resposta (5 minutos). Toque em Parar, recarregue a página e tente a opção leve.');
      if(!text&&res&&res[0]&&res[0].generated_text){var gt=res[0].generated_text;
        text=Array.isArray(gt)?(gt[gt.length-1].content||''):String(gt);}
      text=stripThink(text)||'(sem resposta — tente perguntar de outro jeito)';
      out.textContent='🤖 IA local: '+text;
      history.push({role:'assistant',content:text});history=[history[0]].concat(history.slice(1).slice(-6));
    }catch(err){out.textContent='🤖 IA local: ❌ '+friendlyError(err);if(/device.*lost|VK_ERROR|GPUDevice|adapter/i.test(String(err&&err.message||err))){ready=false;forceCpu=true;retryBtn.hidden=false;progWrap.hidden=false;progEl.textContent='A placa de vídeo interrompeu a resposta. Toque em Tentar de novo para recarregar no modo CPU/WASM, que funciona em qualquer aparelho.';}}
    finally{clearInterval(watchdog);setBusy(false);}
  }
  sendBtn.addEventListener('click',ask);
  input.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();ask();}});
  stopBtn.addEventListener('click',function(){try{if(stopper)stopper.interrupt();}catch(e){}});
  $('del').addEventListener('click',async function(){
    if(busy)return;
    if(!window.confirm('Apagar o(s) modelo(s) baixado(s) deste aparelho e liberar o espaço? Para usar de novo, precisará baixar outra vez no Wi-Fi.'))return;
    setBusy(true);setStage('Apagando do aparelho…',0);
    try{
      if(gen&&gen.dispose){try{await gen.dispose();}catch(e){}gen=null;}
      ready=false;
      if(window.caches){await caches.delete('transformers-cache');}
      chatEl.innerHTML='';history=[{role:'system',content:SYSTEM}];
      endStage('🗑️ Apagado. O espaço foi liberado neste navegador/aparelho.',1);
    }catch(err){endStage('❌ '+friendlyError(err),0);}
    finally{setBusy(false);}
  });
})();
