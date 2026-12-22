/* Ludopédia — IA local no navegador (WebLLM/WebGPU + fallback WASM só na leve)
   Nada é baixado ao abrir a página: biblioteca e modelo só entram após o toque
   em "Baixar e usar", com tamanho/licença mostrados antes. Aula normal intacta. */
(function () {
  'use strict';

  var WEBLLM_CDN = 'https://esm.run/@mlc-ai/web-llm@0.2.89';
  var TJS_CDN = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2';
  var SYSTEM = 'Você é um tutor paciente desta aula de Inteligência Artificial para professores. ' +
    'Responda sempre em português do Brasil, com frases curtas e exemplos simples da sala de aula. ' +
    'Se não souber, diga que não sabe. Não invente links, datas nem números. ' +
    'Nunca peça dados pessoais de alunos. Você é um modelo pequeno rodando no aparelho: pode errar, avise quando for opinião.';

  /* Tamanhos = soma aproximada dos arquivos do repositório MLC no Hugging Face
     (shards + tokenizer) + biblioteca do modelo; ver relatório/fontes. */
  var MODELS = [
    { key: 'leve', tier: '🪶 Leve — celular fraco', name: 'Qwen2.5 0.5B Instruct',
      id: 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC', mb: 290, license: 'Apache-2.0',
      desc: 'Respostas curtas e simples. É a única com modo sem WebGPU (bem mais lento).',
      wasm: { id: 'onnx-community/Qwen2.5-0.5B-Instruct', dtype: 'q8', mb: 520 } },
    { key: 'media', tier: '⚖️ Média — celular intermediário', name: 'Qwen2.5 1.5B Instruct',
      id: 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC', mb: 920, license: 'Apache-2.0',
      desc: 'Português bem melhor e explicações mais completas. Precisa de WebGPU.' },
    { key: 'forte', tier: '🚀 Forte — celular bom / computador', name: 'Qwen3 1.7B',
      id: 'Qwen3-1.7B-q4f16_1-MLC', mb: 1000, license: 'Apache-2.0',
      desc: 'A melhor das três em português e raciocínio. Exige mais memória (celular bom funciona melhor). Precisa de WebGPU.' }
  ];
  var EXAMPLES = [
    'Explique o que é um prompt, com um exemplo para professores.',
    'Como peço para a IA criar 5 questões de matemática do 6º ano?',
    'O que é o arquivo CLAUDE.md, em palavras simples?',
    'Dê uma ideia de jogo educativo simples para a aula 4.'
  ];

  /* ---------- lógica pura (testável em Node) ---------- */
  function fmtMB(mb) {
    if (!isFinite(mb) || mb <= 0) return '?';
    return mb >= 1000 ? '≈ ' + (mb / 1000).toFixed(1).replace('.', ',') + ' GB'
                      : '≈ ' + Math.round(mb) + ' MB';
  }
  function stripThink(t) {
    return String(t || '').replace(/<think>[\s\S]*?<\/think>/g, '')
      .replace(/<think>[\s\S]*$/, '').trim();
  }
  /* det: {webgpu, shaderF16, deviceMemoryGB, maxBufferMB} -> chave recomendada ou 'wasm'/'nenhuma' */
  function recommend(det) {
    if (!det || !det.webgpu || !det.shaderF16) return 'wasm';
    var ram = det.deviceMemoryGB || 0; // navigator.deviceMemory: aproximado e com teto
    if (ram >= 8) return 'forte';
    if (ram >= 4) return 'media';
    return 'leve'; // sem informação ou pouca RAM: começar pela leve
  }
  function trimHistory(msgs, max) {
    var sys = msgs.filter(function (m) { return m.role === 'system'; });
    var rest = msgs.filter(function (m) { return m.role !== 'system'; });
    return sys.concat(rest.slice(-(max || 6)));
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MODELS: MODELS, fmtMB: fmtMB, stripThink: stripThink,
      recommend: recommend, trimHistory: trimHistory };
  }
  if (typeof document === 'undefined') return;

  /* ---------- UI (injetada no começo da página, antes da aula) ---------- */
  var css = [
    '.ial{border:2px solid #2563eb;border-radius:1rem;padding:1rem;margin:0 0 1.2rem;background:#0e1c42;font-size:1.05rem}',
    '.ial h2{border:0;padding:0;margin:.1rem 0 .4rem;font-size:1.45rem}',
    '.ial .ial-sub{color:#b6c6ee;margin:.2rem 0 .7rem}',
    '.ial-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(14.5rem,1fr));gap:.8rem;margin:.7rem 0}',
    '.ial-card{background:#12204a;border:2px solid #2b4380;border-radius:.9rem;padding:.9rem;display:flex;flex-direction:column;gap:.35rem}',
    '.ial-card.ial-rec{border-color:#22c55e}',
    '.ial-card h3{margin:0;font-size:1.12rem}.ial-card p{margin:0;color:#c7d5f5}',
    '.ial-badge{display:inline-block;background:#14532d;color:#bbf7d0;border-radius:1rem;padding:.1rem .6rem;font-weight:700;font-size:.85rem}',
    '.ial button{font:inherit;font-weight:800;border:0;border-radius:.8rem;padding:.85rem 1rem;min-height:3.4rem;cursor:pointer;background:#2563eb;color:#fff}',
    '.ial button:disabled{opacity:.45;cursor:not-allowed}',
    '.ial .ial-ghost{background:#1d2f5e;border:1px solid #2b4380}',
    '.ial .ial-danger{background:#7f1d1d}',
    '.ial-status{background:#06102a;border:1px solid #2b4380;border-radius:.8rem;padding:.7rem .9rem;margin:.6rem 0;white-space:pre-wrap}',
    '.ial-bar{height:1rem;background:#1d2f5e;border-radius:1rem;overflow:hidden;margin:.4rem 0}',
    '.ial-bar i{display:block;height:100%;width:0;background:#22c55e;transition:width .3s}',
    '.ial-chat{display:flex;flex-direction:column;gap:.55rem;margin:.7rem 0;max-height:26rem;overflow:auto}',
    '.ial-msg{border-radius:.9rem;padding:.7rem .9rem;white-space:pre-wrap;word-break:break-word}',
    '.ial-user{background:#1e3a8a;align-self:flex-end;max-width:92%}',
    '.ial-bot{background:#16264d;align-self:flex-start;max-width:96%}',
    '.ial-ex{display:flex;flex-wrap:wrap;gap:.5rem;margin:.5rem 0}',
    '.ial-ex button{background:#1d2f5e;border:1px solid #2b4380;font-weight:600;text-align:left;min-height:3rem}',
    '.ial textarea{width:100%;font:inherit;font-size:1.1rem;border-radius:.8rem;border:1px solid #2b4380;background:#06102a;color:#e8eefc;padding:.8rem}',
    '.ial-row{display:flex;gap:.6rem;flex-wrap:wrap;margin-top:.6rem}.ial-row button{flex:1 1 10rem}',
    '.ial small{color:#9fb3e0}'
  ].join('\n');
  var style = document.createElement('style'); style.textContent = css;
  document.head.appendChild(style);

  var sec = document.createElement('section');
  sec.className = 'ial'; sec.id = 'ia-local';
  sec.innerHTML =
    '<h2>🤖 IA no seu celular (offline depois de baixar)</h2>' +
    '<p class="ial-sub">Uma IA aberta que roda <b>dentro do seu aparelho</b>, sem conta e sem enviar suas perguntas para servidor. ' +
    'Você escolhe o tamanho, baixa <b>uma vez (use Wi-Fi!)</b> e depois conversa mesmo sem internet nesta página. ' +
    'É um modelo pequeno: ajuda a estudar, mas <b>pode errar</b> — confira o importante. Celular bom funciona melhor; ' +
    'em celular fraco pode ficar lento ou não abrir, e a aula abaixo continua normal para todo mundo.</p>' +
    '<div class="ial-status" data-ial="detect">Verificando seu aparelho…</div>' +
    '<div class="ial-grid" data-ial="grid"></div>' +
    '<div data-ial="progwrap" hidden><div class="ial-bar"><i data-ial="bar"></i></div>' +
    '<div class="ial-status" data-ial="prog">Preparando…</div></div>' +
    '<div data-ial="chatwrap" hidden>' +
    '<div class="ial-ex" data-ial="examples"></div>' +
    '<div class="ial-chat" data-ial="chat" aria-live="polite"></div>' +
    '<label><b>Sua pergunta</b><textarea data-ial="input" rows="3" placeholder="Ex.: explique prompt como se eu nunca tivesse usado IA"></textarea></label>' +
    '<div class="ial-row"><button data-ial="send">Enviar ▶</button>' +
    '<button data-ial="stop" class="ial-ghost" disabled>⏹ Parar</button></div></div>' +
    '<div class="ial-row"><button data-ial="del" class="ial-danger">🗑️ Apagar modelo do aparelho</button></div>' +
    '<p><small>Biblioteca aberta: WebLLM/MLC (Apache-2.0) via WebGPU; sem WebGPU, só a opção leve usa Transformers.js (Apache-2.0) em modo CPU/WASM. ' +
    'Modelos Qwen (Alibaba) de pesos abertos, licença Apache-2.0, com português. O download fica guardado no cache do navegador neste aparelho; ' +
    'apagar acima libera o espaço. Não coloque nomes de alunos nem dados pessoais.</small></p>';

  var wrap = document.querySelector('.wrap') || document.body;
  wrap.insertBefore(sec, wrap.firstChild); // logo no começo, antes do conteúdo da aula

  var $ = function (n) { return sec.querySelector('[data-ial="' + n + '"]'); };
  var grid = $('grid'), detectEl = $('detect'), progWrap = $('progwrap'),
      bar = $('bar'), progEl = $('prog'), chatWrap = $('chatwrap'),
      chatEl = $('chat'), input = $('input'), sendBtn = $('send'), stopBtn = $('stop');

  var det = { webgpu: false, shaderF16: false, deviceMemoryGB: 0, maxBufferMB: 0 };
  var engine = null, engineKey = null, wasmGen = null, wasmStop = null, wasmLib = null;
  var busy = false, history = [{ role: 'system', content: SYSTEM }];
  var cards = {};

  MODELS.forEach(function (m) {
    var d = document.createElement('div'); d.className = 'ial-card';
    d.innerHTML = '<h3></h3><p class="ial-name"></p><p class="ial-desc"></p>' +
      '<p><b>Download:</b> <span class="ial-size"></span><br><b>Licença:</b> ' + m.license + ' (pesos abertos)</p>' +
      '<span class="ial-badge" hidden>★ Recomendado para este aparelho</span>' +
      '<button type="button"></button>';
    d.querySelector('h3').textContent = m.tier;
    d.querySelector('.ial-name').textContent = m.name;
    d.querySelector('.ial-desc').textContent = m.desc;
    d.querySelector('.ial-size').textContent = fmtMB(m.mb) + ' (uma vez, no Wi-Fi)';
    var btn = d.querySelector('button');
    btn.textContent = '⬇️ Baixar e usar (' + fmtMB(m.mb) + ')';
    btn.addEventListener('click', function () { loadModel(m); });
    grid.appendChild(d);
    cards[m.key] = { el: d, btn: btn, badge: d.querySelector('.ial-badge'),
                     size: d.querySelector('.ial-size') };
  });
  EXAMPLES.forEach(function (q) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = '💬 ' + q;
    b.addEventListener('click', function () { input.value = q; ask(); });
    $('examples').appendChild(b);
  });

  function setProg(p, text) {
    progWrap.hidden = false;
    if (typeof p === 'number' && isFinite(p)) bar.style.width = Math.round(Math.min(1, Math.max(0, p)) * 100) + '%';
    if (text) progEl.textContent = text;
  }
  function setBusy(v) {
    busy = v; sendBtn.disabled = v; stopBtn.disabled = !v;
    MODELS.forEach(function (m) { cards[m.key].btn.disabled = v || cards[m.key].btn.dataset.off === '1'; });
  }
  function bubble(role, text) {
    var d = document.createElement('div');
    d.className = 'ial-msg ' + (role === 'user' ? 'ial-user' : 'ial-bot');
    d.textContent = (role === 'user' ? '🧑 Você: ' : '🤖 IA local: ') + text;
    chatEl.appendChild(d); chatEl.scrollTop = chatEl.scrollHeight;
    return d;
  }

  /* ---------- detecção (sem baixar biblioteca nem modelo) ---------- */
  async function detect() {
    var lines = [];
    try {
      if (navigator.gpu) {
        var adapter = await navigator.gpu.requestAdapter();
        if (adapter) {
          det.webgpu = true;
          det.shaderF16 = !!(adapter.features && adapter.features.has('shader-f16'));
          if (adapter.limits) det.maxBufferMB = Math.round((adapter.limits.maxBufferSize || 0) / 1048576);
        }
      }
    } catch (e) { /* sem WebGPU utilizável */ }
    det.deviceMemoryGB = navigator.deviceMemory || 0;
    lines.push(det.webgpu
      ? '✅ WebGPU encontrado neste navegador' + (det.shaderF16 ? ' (com shader-f16, o que os modelos pedem).' : ', mas sem shader-f16 — os modelos WebGPU daqui podem não abrir.')
      : '⚠️ WebGPU não encontrado neste navegador/aparelho.');
    lines.push(det.deviceMemoryGB
      ? 'Memória aproximada informada pelo navegador: ~' + det.deviceMemoryGB + ' GB (valor aproximado, com teto).'
      : 'O navegador não informa a memória do aparelho.');
    if (det.maxBufferMB) lines.push('Maior bloco de memória da GPU: ~' + det.maxBufferMB + ' MB.');
    try {
      if (navigator.storage && navigator.storage.estimate) {
        var est = await navigator.storage.estimate();
        if (est && est.quota) lines.push('Espaço que o navegador pode usar aqui: ~' +
          Math.round(est.quota / 1073741824 * 10) / 10 + ' GB no total (já usados: ~' +
          Math.round((est.usage || 0) / 1048576) + ' MB).');
      }
    } catch (e) {}
    var conn = navigator.connection;
    if (conn && (conn.saveData || /2g|3g/.test(conn.effectiveType || '')))
      lines.push('📶 Sua conexão parece lenta/econômica: baixe só no Wi-Fi.');
    var rec = recommend(det);
    if (rec === 'wasm') {
      lines.push('Sem WebGPU utilizável: média e forte ficam desligadas. Só a leve pode tentar o modo CPU/WASM ' +
        '(' + fmtMB(MODELS[0].wasm.mb) + ', bem mais lento e pode não caber em celular fraco). ' +
        'Se não funcionar, siga a aula normal abaixo — nada se perde.');
      cards.media.btn.disabled = true; cards.media.btn.dataset.off = '1';
      cards.forte.btn.disabled = true; cards.forte.btn.dataset.off = '1';
      cards.leve.btn.textContent = '⬇️ Tentar leve sem WebGPU (' + fmtMB(MODELS[0].wasm.mb) + ', lento)';
      cards.leve.size.textContent = fmtMB(MODELS[0].wasm.mb) + ' no modo CPU/WASM (uma vez, no Wi-Fi)';
      cards.leve.el.classList.add('ial-rec'); cards.leve.badge.hidden = false;
    } else {
      cards[rec].el.classList.add('ial-rec'); cards[rec].badge.hidden = false;
      lines.push('Sugestão para este aparelho: ' + cards[rec].el.querySelector('h3').textContent +
        '. Você pode escolher outra, mas maior = mais memória e mais espera.');
    }
    detectEl.textContent = lines.join('\n');
  }
  detect();

  /* ---------- carregar modelo (só após toque + confirmação) ---------- */
  async function loadModel(m) {
    if (busy) return;
    var useWasm = !det.webgpu || !det.shaderF16;
    if (useWasm && m.key !== 'leve') return;
    var mb = useWasm ? m.wasm.mb : m.mb;
    if (!window.confirm('Baixar ' + m.name + ' (' + fmtMB(mb) + ', licença ' + m.license + ')?\n\n' +
      'Use Wi-Fi. Fica guardado neste aparelho para usar offline depois, e dá para apagar no botão vermelho.\n' +
      (useWasm ? 'Modo sem WebGPU: bem mais lento, pode travar em celular fraco.' :
                 'Celular bom funciona melhor; em aparelho fraco pode ficar lento ou fechar a aba.'))) return;
    setBusy(true); setProg(0, 'Baixando a biblioteca aberta…');
    try {
      if (engine && engine.unload) { try { await engine.unload(); } catch (e) {} engine = null; }
      if (wasmGen && wasmGen.dispose) { try { await wasmGen.dispose(); } catch (e) {} wasmGen = null; }
      if (useWasm) await loadWasm(m); else await loadWebLLM(m);
      engineKey = m.key;
      try { localStorage.setItem('ial_model', m.key); } catch (e) {}
      chatWrap.hidden = false;
      setProg(1, '✅ Pronto! ' + m.name + ' está rodando no seu aparelho. ' +
        'Da próxima vez abre do cache, sem baixar de novo (a página em si ainda precisa carregar uma vez).');
      if (!chatEl.children.length)
        bubble('assistant', 'Oi! Sou a IA local desta aula. Toque numa pergunta de exemplo ou escreva a sua. Posso errar: confira o importante com o professor.');
      input.focus();
    } catch (err) {
      setProg(0, '❌ Não consegui abrir este modelo neste aparelho (' +
        String(err && err.message || err).slice(0, 220) + ').\n' +
        'Tente a opção leve, feche outras abas/apps, ou siga a aula normal abaixo.');
    } finally { setBusy(false); }
  }

  async function loadWebLLM(m) {
    var webllm = await import(WEBLLM_CDN);
    var rec = (webllm.prebuiltAppConfig.model_list || []).filter(function (r) { return r.model_id === m.id; })[0];
    if (!rec) throw new Error('modelo ' + m.id + ' não está no catálogo desta versão do WebLLM');
    var cached = false;
    try { cached = await webllm.hasModelInCache(m.id); } catch (e) {}
    setProg(0.02, cached ? 'Abrindo do cache do aparelho…' :
      'Baixando ' + m.name + ' (' + fmtMB(m.mb) + ')… não feche a página.');
    engine = await webllm.CreateMLCEngine(m.id, {
      initProgressCallback: function (p) {
        setProg(p.progress, 'Baixando/preparando: ' + Math.round((p.progress || 0) * 100) + '%\n' + (p.text || ''));
      }
    }, { context_window_size: 2048 });
    window.__ial_webllm = webllm; // p/ apagar cache sem reimportar
  }

  async function loadWasm(m) {
    wasmLib = await import(TJS_CDN);
    if (wasmLib.env) { wasmLib.env.allowLocalModels = false; wasmLib.env.useBrowserCache = true; }
    var files = {};
    wasmGen = await wasmLib.pipeline('text-generation', m.wasm.id, {
      device: 'wasm', dtype: m.wasm.dtype,
      progress_callback: function (p) {
        if (p && p.file && p.total) files[p.file] = [p.loaded || 0, p.total];
        var loaded = 0, total = 0;
        Object.keys(files).forEach(function (k) { loaded += files[k][0]; total += files[k][1]; });
        setProg(total ? loaded / total : 0,
          'Baixando (modo CPU/WASM, lento): ' + (total ? Math.round(loaded / total * 100) + '% de ' + fmtMB(total / 1048576) : 'preparando…'));
      }
    });
    wasmStop = new wasmLib.InterruptableStoppingCriteria();
  }

  /* ---------- conversa ---------- */
  async function ask() {
    var q = input.value.trim();
    if (!q || busy || (!engine && !wasmGen)) return;
    input.value = ''; setBusy(true);
    bubble('user', q);
    history.push({ role: 'user', content: q });
    history = trimHistory(history, 6);
    var out = bubble('assistant', 'pensando…');
    var text = '';
    try {
      if (engine) {
        var msgs = history.slice();
        if (engineKey === 'forte') // Qwen3: pedir resposta direta, sem bloco de raciocínio
          msgs[msgs.length - 1] = { role: 'user', content: q + ' /no_think' };
        var chunks = await engine.chat.completions.create({
          messages: msgs, stream: true, temperature: 0.7, top_p: 0.9, max_tokens: 320
        });
        for await (var chunk of chunks) {
          text += (chunk.choices && chunk.choices[0] && chunk.choices[0].delta.content) || '';
          out.textContent = '🤖 IA local: ' + (stripThink(text) || 'pensando…');
          chatEl.scrollTop = chatEl.scrollHeight;
        }
      } else {
        wasmStop.reset();
        var streamer = new wasmLib.TextStreamer(wasmGen.tokenizer, {
          skip_prompt: true, skip_special_tokens: true,
          callback_function: function (piece) {
            text += piece;
            out.textContent = '🤖 IA local: ' + text;
            chatEl.scrollTop = chatEl.scrollHeight;
          }
        });
        var res = await wasmGen(history, {
          max_new_tokens: 220, do_sample: true, temperature: 0.7, top_p: 0.9,
          streamer: streamer, stopping_criteria: wasmStop
        });
        if (!text && res && res[0] && res[0].generated_text) {
          var gt = res[0].generated_text;
          text = Array.isArray(gt) ? (gt[gt.length - 1].content || '') : String(gt);
        }
      }
      text = stripThink(text) || '(sem resposta — tente perguntar de outro jeito)';
      out.textContent = '🤖 IA local: ' + text;
      history.push({ role: 'assistant', content: text });
      history = trimHistory(history, 6);
    } catch (err) {
      out.textContent = '🤖 IA local: ❌ Parei com erro (' + String(err && err.message || err).slice(0, 180) +
        '). Tente de novo ou recarregue a página.';
    } finally { setBusy(false); }
  }
  sendBtn.addEventListener('click', ask);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(); }
  });
  stopBtn.addEventListener('click', function () {
    try { if (engine) engine.interruptGenerate(); } catch (e) {}
    try { if (wasmStop) wasmStop.interrupt(); } catch (e) {}
  });

  /* ---------- apagar do aparelho ---------- */
  $('del').addEventListener('click', async function () {
    if (busy) return;
    if (!window.confirm('Apagar o(s) modelo(s) baixado(s) deste aparelho e liberar o espaço? ' +
      'Para usar de novo, precisará baixar outra vez no Wi-Fi.')) return;
    setBusy(true); setProg(0, 'Apagando do aparelho…');
    try {
      if (engine && engine.unload) { try { await engine.unload(); } catch (e) {} engine = null; }
      if (wasmGen && wasmGen.dispose) { try { await wasmGen.dispose(); } catch (e) {} wasmGen = null; }
      var webllm = window.__ial_webllm || await import(WEBLLM_CDN);
      for (var i = 0; i < MODELS.length; i++)
        await webllm.deleteModelAllInfoInCache(MODELS[i].id);
      if (window.caches) { try { await caches.delete('transformers-cache'); } catch (e) {} }
      try { localStorage.removeItem('ial_model'); } catch (e) {}
      chatWrap.hidden = true; chatEl.innerHTML = '';
      history = [{ role: 'system', content: SYSTEM }];
      setProg(1, '🗑️ Apagado. O espaço foi liberado neste navegador/aparelho.');
    } catch (err) {
      setProg(0, 'Não consegui apagar tudo (' + String(err && err.message || err).slice(0, 180) +
        '). Você também pode limpar os dados do site nas configurações do navegador.');
    } finally { setBusy(false); }
  });
})();
