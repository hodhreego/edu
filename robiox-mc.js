/* Estilo Minecraft opcional do RobIox: botão ⛏ liga/desliga (guarda no aparelho). Tudo escopado em body.mc. */
(function(){
 var K='rbx_estilo';
 function ls(v){try{if(v===undefined)return localStorage.getItem(K)||'';localStorage.setItem(K,v)}catch(e){return ''}}
 var f=document.createElement('link');f.rel='stylesheet';f.href='https://fonts.googleapis.com/css2?family=VT323&family=Press+Start+2P&display=swap';document.head.appendChild(f);
 var B='body.mc ',
 BT='background:#8b8b8b!important;color:#fff!important;border:3px solid #000!important;border-radius:0!important;box-shadow:inset -4px -4px #555,inset 4px 4px #c6c6c6!important;text-shadow:2px 2px #3f3f3f;font-family:VT323,monospace!important;animation:none!important';
 var css=
 B+'*{font-family:VT323,monospace!important;letter-spacing:0!important}'+
 B+'h1,'+B+'h2,'+B+'h3,'+B+'.lgl{font-family:"Press Start 2P",monospace!important;font-size:clamp(14px,4vw,22px)!important;line-height:1.4}'+
 B+'.ov,'+B+'#lgn,'+B+'#dscm{background:linear-gradient(#0008,#0008),repeating-conic-gradient(#6b4a2b 0 25%,#5a3d22 0 50%) 0 0/48px 48px!important}'+
 B+'.box,'+B+'#rsmod .bx,'+B+'.lgb,'+B+'#dscm>div{background:#c6c6c6!important;border:4px solid #000!important;border-radius:0!important;box-shadow:inset -5px -5px #555,inset 5px 5px #fff!important;color:#222!important;font-size:19px}'+
 B+'.box p,'+B+'.how,'+B+'.lgs{color:#333!important;font-size:19px!important}'+
 B+'.box h1 b{color:#2a7a1a!important}'+
 B+'#nvr button,'+B+'#dscm button,'+B+'.tabs button,'+B+'.anos button,'+B+'.wc,'+B+'.pill,'+B+'.it,'+B+'.st span,'+B+'.rsm,'+B+'.it button,'+B+'.sw button,'+B+'.pfg div{'+BT+';color:#fff!important;font-size:19px!important}'+
 B+'.tabs button.on,'+B+'.anos button.on,'+B+'.it.on,'+B+'#nvr button.on{background:#5b8731!important;box-shadow:inset -4px -4px #3b5a1f,inset 4px 4px #8fc45a!important}'+
 B+'.tabs button[data-t="j"]{background:#c8a22a!important;box-shadow:inset -4px -4px #8a6d12,inset 4px 4px #ffe27a!important;color:#2b1d00!important;text-shadow:none}'+
 B+'.go,'+B+'[data-mix],'+B+'.lgb button{background:#5b8731!important;color:#fff!important;border:3px solid #000!important;border-radius:0!important;box-shadow:inset -4px -4px #3b5a1f,inset 4px 4px #8fc45a!important;font-size:24px!important;text-shadow:2px 2px #1f3510}'+
 B+'.go:active{transform:none!important;filter:brightness(.85)}'+
 B+'.wc .go2{background:#a83232!important;border-radius:0!important;box-shadow:inset -3px -3px #6a1c1c,inset 3px 3px #e06a6a}'+
 B+'#bar span,'+B+'#bar button{background:#000a!important;border:3px solid #000!important;border-radius:0!important;box-shadow:inset -3px -3px #333,inset 3px 3px #777;font-size:19px!important}'+
 B+'#tp{background:#000a!important;border-radius:0!important;font-size:18px!important}'+
 B+'#msg{background:#000c!important;border:3px solid #fff4;border-radius:0!important;font-size:20px!important}'+
 B+'#qpop{background:#c6c6c6!important;border:4px solid #000!important;border-radius:0!important;box-shadow:inset -4px -4px #555,inset 4px 4px #fff;font-size:clamp(20px,4.5vw,30px)!important}'+
 B+'#cmb{font-family:"Press Start 2P",monospace!important;font-size:16px!important;color:#ffff55!important;text-shadow:3px 3px #3f3f00!important}'+
 B+'.xpb,'+B+'.bar2{background:#2b2b2b!important;border:3px solid #000!important;border-radius:0!important;height:14px}'+
 B+'.xpb i{background:#80ff20!important}'+B+'.bar2 i{background:#80ff20!important}'+
 B+'#jmp{background:#8b8b8b!important;border:4px solid #000!important;border-radius:0!important;color:#fff!important;box-shadow:inset -5px -5px #555,inset 5px 5px #c6c6c6!important}'+
 B+'#joy{border-radius:0!important;background:#0005!important;border:4px solid #000!important}'+B+'#joy i{border-radius:0!important;background:#c6c6c6!important;box-shadow:inset -4px -4px #555,inset 4px 4px #fff!important}'+
 B+'input{border-radius:0!important;background:#000!important;color:#fff!important;border:3px solid #a0a0a0!important}'+
 B+'#c{image-rendering:pixelated}'+
 '#rbxMcBtn{position:fixed;z-index:2147483600;left:10px;top:10px;width:46px;height:46px;font-size:24px;line-height:1;cursor:pointer;border:3px solid #000;background:#8b8b8b;color:#fff;box-shadow:inset -4px -4px #555,inset 4px 4px #c6c6c6;padding:0;opacity:.85}'+
 'body.rbx-jogando #rbxMcBtn{transform:scale(.45);transform-origin:left top;opacity:.55}body.rbx-jogando #rbxMcBtn:hover{transform:scale(.8);opacity:1}'+
 'body:has(#lgn.on) #rbxMcBtn{display:none}';
 /* ---- temas extras: alto contraste (ac), Liquid Glass (lg), Material Design 3 (md) ---- */
 var f2=document.createElement('link');f2.rel='stylesheet';f2.href='https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700;900&display=swap';document.head.appendChild(f2);
 function T(c){ /* seletores por papel, prefixados com a classe do tema */
  var P=function(l){return l.map(function(s){return 'body.'+c+' '+s}).join(',')};
  return {BTN:P(['.tabs button','.anos button','.wc','.pill','.it','.st span','.rsm','.it button','.sw button','.pfg div','#dscm button','#nvr button','.sj']),
   ON:P(['.tabs button.on','.anos button.on','.it.on','#nvr button.on']),
   PRI:P(['.go','.lgb button','.tabs button[data-t="j"]','[data-mix]']),
   PAN:P(['.box','#rsmod .bx','.lgb','#dscm>div','#qpop']),
   BAR:P(['#bar span','#bar button','#tp','#msg']),
   OV:P(['.ov','#lgn','#dscm']),
   TXT:P(['.box p','.how','.lgs','.box h1','.box h2','.box h3','.wc small','.wc b','.it b','.it small'])};
 }
 var A=T('ac'),G=T('lg'),D=T('md'),NE=T('ne'),SP=T('sp');
 css+=
 /* ALTO CONTRASTE: preto, branco e amarelo; bordas grossas; letras grandes e em negrito */
 'body.ac{background:#000!important;color:#fff!important}'+
 'body.ac *{text-shadow:none!important;animation-duration:0s!important;letter-spacing:.02em}'+
 A.OV+'{background:#000!important}'+
 A.PAN+'{background:#000!important;color:#fff!important;border:4px solid #fff!important;border-radius:10px!important;box-shadow:none!important;font-weight:800!important}'+
 A.TXT+'{color:#fff!important;font-weight:800!important}'+
 A.BTN+'{background:#000!important;color:#fff!important;border:3px solid #fff!important;border-radius:8px!important;box-shadow:none!important;font-weight:900!important;font-size:19px!important}'+
 A.ON+'{background:#ffeb00!important;color:#000!important;border-color:#fff!important}'+
 A.PRI+'{background:#ffeb00!important;color:#000!important;border:4px solid #fff!important;border-radius:10px!important;box-shadow:none!important;font-weight:900!important;font-size:24px!important}'+
 A.BAR+'{background:#000!important;color:#fff!important;border:3px solid #ffeb00!important;border-radius:8px!important;font-weight:900!important;font-size:18px!important}'+
 'body.ac #jmp{background:#ffeb00!important;color:#000!important;border:4px solid #fff!important;box-shadow:none!important}'+
 'body.ac #joy{background:#000!important;border:4px solid #fff!important}body.ac #joy i{background:#ffeb00!important;border:3px solid #fff!important;box-shadow:none!important}'+
 'body.ac input{background:#000!important;color:#fff!important;border:3px solid #fff!important;font-weight:800!important}'+
 'body.ac .xpb,body.ac .bar2{background:#000!important;border:3px solid #fff!important}body.ac .xpb i,body.ac .bar2 i{background:#ffeb00!important}'+
 'body.ac :focus-visible{outline:4px solid #00e5ff!important;outline-offset:2px}'+
 /* LIQUID GLASS (Apple): vidro translúcido, desfoque forte, reflexo na borda */
 'body.lg{font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","Segoe UI",system-ui,sans-serif!important}'+
 'body.lg *{font-family:inherit}'+
 G.OV+'{background:radial-gradient(circle at 20% 15%,#4f8cff88,transparent 45%),radial-gradient(circle at 85% 80%,#ff5fb088,transparent 45%),radial-gradient(circle at 70% 10%,#22d3a888,transparent 40%),#0b1226cc!important;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}'+
 G.PAN+'{background:linear-gradient(135deg,rgba(255,255,255,.28),rgba(255,255,255,.08))!important;-webkit-backdrop-filter:blur(28px) saturate(180%);backdrop-filter:blur(28px) saturate(180%);border:1px solid rgba(255,255,255,.55)!important;border-radius:30px!important;box-shadow:0 12px 40px rgba(0,0,0,.35),inset 0 1.5px 0 rgba(255,255,255,.7),inset 0 -1px 0 rgba(255,255,255,.2)!important;color:#fff!important}'+
 G.TXT+'{color:#fff!important;text-shadow:0 1px 6px rgba(0,0,0,.35)}'+
 G.BTN+'{background:linear-gradient(135deg,rgba(255,255,255,.30),rgba(255,255,255,.10))!important;-webkit-backdrop-filter:blur(18px) saturate(170%);backdrop-filter:blur(18px) saturate(170%);color:#fff!important;border:1px solid rgba(255,255,255,.5)!important;border-radius:22px!important;box-shadow:0 4px 16px rgba(0,0,0,.25),inset 0 1.5px 0 rgba(255,255,255,.65)!important;text-shadow:0 1px 4px rgba(0,0,0,.35)}'+
 G.ON+'{background:linear-gradient(135deg,rgba(10,132,255,.75),rgba(94,92,230,.55))!important;border-color:rgba(255,255,255,.8)!important}'+
 G.PRI+'{background:linear-gradient(135deg,rgba(10,132,255,.85),rgba(94,92,230,.6))!important;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);color:#fff!important;border:1px solid rgba(255,255,255,.7)!important;border-radius:999px!important;box-shadow:0 8px 24px rgba(10,132,255,.45),inset 0 1.5px 0 rgba(255,255,255,.7)!important;text-shadow:0 1px 4px rgba(0,0,0,.4)}'+
 G.BAR+'{background:rgba(255,255,255,.18)!important;-webkit-backdrop-filter:blur(16px) saturate(170%);backdrop-filter:blur(16px) saturate(170%);border:1px solid rgba(255,255,255,.45)!important;border-radius:999px!important;color:#fff!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.6)!important}'+
 'body.lg #jmp{background:linear-gradient(135deg,rgba(255,255,255,.35),rgba(255,255,255,.1))!important;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.6)!important;box-shadow:0 6px 20px rgba(0,0,0,.35),inset 0 2px 0 rgba(255,255,255,.7)!important;color:#fff!important}'+
 'body.lg #joy{background:rgba(255,255,255,.14)!important;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.5)!important}body.lg #joy i{background:rgba(255,255,255,.7)!important;box-shadow:inset 0 2px 0 #fff,0 4px 12px rgba(0,0,0,.3)!important}'+
 'body.lg input{background:rgba(255,255,255,.16)!important;color:#fff!important;border:1px solid rgba(255,255,255,.5)!important;border-radius:16px!important;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}'+
 /* MATERIAL DESIGN 3 (Material You, Android): superfícies tonais, cantos grandes, roxo primário, Roboto */
 'body.md,body.md *{font-family:Roboto,system-ui,sans-serif}'+
 D.OV+'{background:rgba(29,27,32,.62)!important}'+
 D.PAN+'{background:#fef7ff!important;color:#1d1b20!important;border:0!important;border-radius:28px!important;box-shadow:0 1px 3px rgba(0,0,0,.3),0 4px 8px 3px rgba(0,0,0,.15)!important}'+
 D.TXT+'{color:#1d1b20!important;text-shadow:none}'+
 D.BTN+'{background:#e8def8!important;color:#1d192b!important;border:0!important;border-radius:16px!important;box-shadow:0 1px 2px rgba(0,0,0,.3)!important;font-weight:500!important;text-shadow:none!important}'+
 D.BTN.replace(/,/g,':active,')+':active{filter:brightness(.92)}'+
 D.ON+'{background:#6750a4!important;color:#fff!important}'+
 D.PRI+'{background:#6750a4!important;color:#fff!important;border:0!important;border-radius:999px!important;box-shadow:0 1px 3px rgba(0,0,0,.3),0 4px 8px 3px rgba(0,0,0,.15)!important;font-weight:500!important;text-shadow:none!important}'+
 D.BAR+'{background:#ece6f0!important;color:#1d1b20!important;border:0!important;border-radius:16px!important;box-shadow:0 1px 3px rgba(0,0,0,.3)!important;font-weight:500!important}'+
 'body.md #jmp{background:#6750a4!important;color:#fff!important;border:0!important;box-shadow:0 4px 8px 3px rgba(0,0,0,.25)!important}'+
 'body.md #joy{background:rgba(103,80,164,.18)!important;border:0!important}body.md #joy i{background:#6750a4!important;box-shadow:0 2px 6px rgba(0,0,0,.4)!important}'+
 'body.md input{background:#f3edf7!important;color:#1d1b20!important;border:0!important;border-bottom:2px solid #49454f!important;border-radius:12px 12px 0 0!important}'+
 'body.md .xpb,body.md .bar2{background:#e6e0e9!important;border:0!important;border-radius:99px!important}body.md .xpb i,body.md .bar2 i{background:#6750a4!important;border-radius:99px}'+
 'body.lg #dscm p,body.lg #dscm small,body.lg #dscm h2,body.ac #dscm p,body.ac #dscm small,body.ac #dscm h2{color:#fff!important}body.md #dscm p,body.md #dscm small,body.md #dscm h2{color:#1d1b20!important}'+
 /* NEON (cyberpunk): fundo escuro, ciano e magenta brilhando */

 NE.OV+'{background:radial-gradient(circle at 15% 10%,#ff00c855,transparent 45%),radial-gradient(circle at 85% 90%,#00f0ff44,transparent 45%),#07041a!important}'+
 NE.PAN+'{background:#0d0830!important;color:#e0f7ff!important;border:2px solid #00f0ff!important;border-radius:14px!important;box-shadow:0 0 18px #00f0ff88,inset 0 0 14px #00f0ff22!important}'+
 NE.TXT+'{color:#e0f7ff!important;text-shadow:0 0 8px #00f0ff88}'+
 NE.BTN+'{background:#140a40!important;color:#fff!important;border:2px solid #ff2bd6!important;border-radius:10px!important;box-shadow:0 0 10px #ff2bd677!important;text-shadow:0 0 6px #ff2bd6;font-weight:800!important}'+
 NE.ON+'{background:#00f0ff!important;color:#07041a!important;border-color:#fff!important;box-shadow:0 0 18px #00f0ff!important;text-shadow:none!important}'+
 NE.PRI+'{background:linear-gradient(90deg,#ff2bd6,#7a2bff)!important;color:#fff!important;border:2px solid #fff!important;border-radius:12px!important;box-shadow:0 0 22px #ff2bd6!important;font-weight:900!important;text-shadow:0 0 6px #000!important}'+
 NE.BAR+'{background:#0d0830!important;color:#00f0ff!important;border:2px solid #00f0ff!important;border-radius:10px!important;box-shadow:0 0 10px #00f0ff77!important;font-weight:800!important}'+
 'body.ne #jmp{background:linear-gradient(90deg,#ff2bd6,#7a2bff)!important;color:#fff!important;border:2px solid #fff!important;box-shadow:0 0 22px #ff2bd6!important}'+
 'body.ne #joy{background:#00f0ff22!important;border:2px solid #00f0ff!important}body.ne #joy i{background:#00f0ff!important;box-shadow:0 0 14px #00f0ff!important}'+
 'body.ne input{background:#07041a!important;color:#00f0ff!important;border:2px solid #00f0ff!important;border-radius:8px!important}'+
 'body.ne .xpb,body.ne .bar2{background:#07041a!important;border:2px solid #00f0ff!important}body.ne .xpb i,body.ne .bar2 i{background:#ff2bd6!important;box-shadow:0 0 8px #ff2bd6}'+
 /* PAPEL (sépia, leitura confortável): tons de papel, serifa, sem brilho */
 'body.sp,body.sp *{font-family:Georgia,"Times New Roman",serif}'+
 SP.OV+'{background:#d9c7a0!important}'+
 SP.PAN+'{background:#fbf3e0!important;color:#3b2a14!important;border:3px solid #8a6a3a!important;border-radius:12px!important;box-shadow:3px 4px 0 #8a6a3a55!important}'+
 SP.TXT+'{color:#3b2a14!important;text-shadow:none}'+
 SP.BTN+'{background:#efe0bd!important;color:#3b2a14!important;border:2px solid #8a6a3a!important;border-radius:8px!important;box-shadow:none!important;font-weight:700!important;text-shadow:none!important}'+
 SP.ON+'{background:#8a4b1f!important;color:#fff8e6!important;border-color:#3b2a14!important}'+
 SP.PRI+'{background:#a0522d!important;color:#fff8e6!important;border:3px solid #3b2a14!important;border-radius:10px!important;box-shadow:2px 3px 0 #3b2a1455!important;font-weight:800!important;text-shadow:none!important}'+
 SP.BAR+'{background:#fbf3e0!important;color:#3b2a14!important;border:2px solid #8a6a3a!important;border-radius:8px!important;font-weight:700!important}'+
 'body.sp #jmp{background:#a0522d!important;color:#fff8e6!important;border:3px solid #3b2a14!important;box-shadow:none!important}'+
 'body.sp #joy{background:#8a6a3a33!important;border:2px solid #8a6a3a!important}body.sp #joy i{background:#a0522d!important;box-shadow:none!important}'+
 'body.sp input{background:#fffaf0!important;color:#3b2a14!important;border:2px solid #8a6a3a!important;border-radius:6px!important}'+
 'body.sp .xpb,body.sp .bar2{background:#e6d6b0!important;border:2px solid #8a6a3a!important}body.sp .xpb i,body.sp .bar2 i{background:#a0522d!important}'+
 'body.ne #dscm p,body.ne #dscm small,body.ne #dscm h2{color:#e0f7ff!important}body.sp #dscm p,body.sp #dscm small,body.sp #dscm h2{color:#3b2a14!important}'+
 /* menu do botão */
 '#rbxEstMenu{position:fixed;z-index:2147483601;left:10px;top:62px;display:none;flex-direction:column;gap:6px;padding:8px;background:#111827f2;border:2px solid #475569;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.6)}'+
 '#rbxEstMenu.on{display:flex}'+
 '#rbxEstMenu button{display:flex;align-items:center;gap:10px;font:700 16px system-ui,Arial;color:#fff;background:#1f2937;border:2px solid #374151;border-radius:10px;padding:9px 14px;cursor:pointer;text-align:left;white-space:nowrap}'+
 '#rbxEstMenu button.on{border-color:#facc15;background:#374151}'+
 '#rbxEstMenu button:hover{background:#334155}'+
 'body.rbx-jogando #rbxEstMenu{top:30px}';
 var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 var EST=[['','🎨','Normal'],['gb','🟩','Game Boy'],['gbc','🟪','Game Boy Color'],['gba','🎮','Game Boy Advance'],['sw','🔴','Nintendo Switch'],['arc','🕹️','Arcade'],['lou','🏫','Lousa da escola'],['mc','⛏','Minecraft'],['ac','👁','Alto contraste'],['lg','💧','Liquid Glass (Apple)'],['md','🅜','Material Design (Android)'],['ne','🌆','Neon (cyberpunk)'],['sp','📜','Papel sépia (leitura)']];
 function cur(){var v=ls();return v==='normal'?'':v}
 function aplica(){var v=cur(),nm='Normal';['mc','ac','lg','md','ne','sp','gb','gbc','gba','sw','arc','lou'].forEach(function(c){document.body.classList.toggle(c,v===c)});
  EST.forEach(function(e){if(e[0]===v){nm=e[2];btn.textContent=e[1]}});btn.title='Estilo: '+nm+' (clique para escolher)';
  if(menu)[].forEach.call(menu.children,function(b,i){b.className=EST[i][0]===v?'on':''})}

css+='body.gb .box,body.gb .wc,body.gb .tabs button{background:#cfe08a!important;color:#0f380f!important;border:3px solid #0f380f!important;border-radius:4px!important;font-family:"Courier New",monospace!important}'
+'body.gb .ov{background:#9bbc0f!important}body.gb .tabs button.on,body.gb .go{background:#306230!important;color:#cfe08a!important}'
+'body.gbc .box,body.gbc .wc{background:#fff6e5!important;color:#2b1b4d!important;border:3px solid #7b4fd0!important;border-radius:14px!important}'
+'body.gbc .ov{background:linear-gradient(180deg,#2b1b4d,#7b4fd0)!important}body.gbc .tabs button.on,body.gbc .go{background:#7b4fd0!important;color:#fff!important}'
+'body.gba .box,body.gba .wc{background:#f4f1ff!important;color:#241b4d!important;border:3px solid #6a5acd!important;border-radius:16px!important}'
+'body.gba .ov{background:linear-gradient(180deg,#1c1c3a,#6a5acd)!important}body.gba .tabs button.on,body.gba .go{background:#6a5acd!important;color:#fff!important}'
+'body.sw .box,body.sw .wc{background:#fff!important;color:#1a1a2e!important;border:3px solid #00b7eb!important;border-radius:16px!important}'
+'body.sw .ov{background:linear-gradient(90deg,#2fc4e8,#e8f6fb 30%,#e8f6fb 70%,#ff5a5a)!important}body.sw .tabs button.on,body.sw .go{background:#e60012!important;color:#fff!important}'
+'body.arc .box,body.arc .wc{background:#24004d!important;color:#ffe9ff!important;border:3px solid #ff2e63!important;border-radius:6px!important;font-family:"Courier New",monospace!important}'
+'body.arc .ov{background:#12002e!important}body.arc .tabs button.on,body.arc .go{background:#ff2e63!important;color:#fff!important}'
+'body.lou .box,body.lou .wc{background:#fdfdf8!important;color:#17301f!important;border:3px solid #24503c!important;border-radius:8px!important;font-family:Georgia,serif!important}'
+'body.lou .ov{background:#1e4232!important}body.lou .tabs button.on,body.lou .go{background:#24503c!important;color:#fff!important}';
 var menu=null;
 var btn=document.createElement('button');btn.id='rbxMcBtn';btn.type='button';
 btn.onclick=function(ev){ev.stopPropagation();menu.classList.toggle('on')};
 function ini(){document.body.appendChild(btn);
  menu=document.createElement('div');menu.id='rbxEstMenu';
  EST.forEach(function(e){var b=document.createElement('button');b.type='button';b.textContent=e[1]+'  '+e[2];b.onclick=function(ev){ev.stopPropagation();ls(e[0]||'normal');aplica();menu.classList.remove('on')};menu.appendChild(b)});
  document.body.appendChild(menu);document.addEventListener('click',function(ev){if(!menu.contains(ev.target)&&ev.target!==btn)menu.classList.remove('on')});
  aplica()}
 if(document.body)ini();else addEventListener('DOMContentLoaded',ini);
})();
