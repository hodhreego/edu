/* RobIox — Moeda de R$ 1 do HIPER PULO 🪙
   - Moedas de 1 real em 3D (girando) aparecem aleatoriamente nas plataformas dos jogos com pulo.
   - Cada moeda pega vale 1 hiper pulo. Para usar: botão-moeda (à esquerda do botão de pular),
     tecla M no teclado ou botão Y no controle.
   - Hardware fraco: textura 128 px e menos faces (a moeda continua girando).
   Uso pelo motor do jogo:
     var mo = RBXM.ligar(paiDoBotao, { right: '118px', bottom: '22px', size: 86 }, function pular() { ... });
     var campo = RBXM.campo(THREE, function add(m) {...}, function rem(m) {...});
     campo.por(x, y, z, ref);   campo.step(dt, px, py, pz, posDaRef);   campo.limpar();
     no pulo: var hypMoeda = RBXM.consumir();   (true = este pulo é o hiper pulo da moeda)
     ao sair: RBXM.desligar(); */
(function () {
  'use strict';
  var M = window.RBXM = window.RBXM || {};
  var fraco = null;
  M.fraco = function () {
    if (fraco !== null) return fraco;
    try {
      var c = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
      fraco = c <= 4 || mem <= 4;
      try { var gl = document.createElement('canvas').getContext('webgl'), ext = gl && gl.getExtension('WEBGL_debug_renderer_info'), r = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : ''; if (/SwiftShader|llvmpipe|Mali-4|Adreno \(TM\) [23]\d\d|PowerVR SGX/i.test(r)) fraco = true; } catch (e) { }
    } catch (e) { fraco = true; }
    return fraco;
  };
  function sfx() { return M.fraco() ? '-128' : ''; }
  M.img = function () { return 'img/moeda1real-frente' + sfx() + '.png'; };

  /* ---------- moeda 3D ---------- */
  var cache = null;
  M.mesh = function (T, raio) {
    var low = M.fraco(), r = raio || .55;
    if (!cache || cache.T !== T) {
      var L = new T.TextureLoader();
      cache = { T: T, geo: {}, ed: new T.MeshLambertMaterial({ color: 0xd4a017, emissive: 0x4a3300 }),
        f: new T.MeshLambertMaterial({ map: L.load('img/moeda1real-frente' + sfx() + '.png'), emissive: 0x333333 }),
        v: new T.MeshLambertMaterial({ map: L.load('img/moeda1real-verso' + sfx() + '.png'), emissive: 0x333333 }) };
      if (low) { cache.f.map.generateMipmaps = false; cache.f.map.minFilter = T.LinearFilter; cache.v.map.generateMipmaps = false; cache.v.map.minFilter = T.LinearFilter; }
    }
    var gk = r.toFixed(2);
    if (!cache.geo[gk]) { var g = new T.CylinderGeometry(r, r, r * .16, low ? 14 : 30); g.rotateX(Math.PI / 2); cache.geo[gk] = g; }
    var m = new T.Mesh(cache.geo[gk], [cache.ed, cache.f, cache.v]);
    m.userData.moeda1 = 1;
    return m;
  };

  /* ---------- moeda de R$ 0,50 (a moedinha comum dos jogos): foto da moeda real, recortada em círculo (sem a tarja) ---------- */
  var c50 = null;
  M.moeda50 = function (T, raio, preRot) {   /* preRot = true: geometria já deitada no eixo z (torre); senão eixo y (use rotation.x = PI/2) */
    var r = raio || .45, low = M.fraco();
    if (!c50 || c50.T !== T) {
      var cv = document.createElement('canvas'); cv.width = cv.height = low ? 64 : 128;
      var g = cv.getContext('2d'); g.fillStyle = '#c9ced6'; g.fillRect(0, 0, cv.width, cv.height);
      var tex = new T.CanvasTexture(cv), im = new Image();
      im.onload = function () { try { g.clearRect(0, 0, cv.width, cv.height); g.save(); g.beginPath(); g.arc(cv.width / 2, cv.height / 2, cv.width / 2 - 1, 0, 7); g.clip(); g.drawImage(im, 5, 12, 196, 196, 0, 0, cv.width, cv.height); g.restore(); tex.needsUpdate = true; } catch (e) { } };
      im.src = 'img/din/c50.png';
      var face = new T.MeshLambertMaterial({ map: tex, emissive: 0x2a2a2a });
      c50 = { T: T, geo: {}, mats: [new T.MeshLambertMaterial({ color: 0xcfd3da, emissive: 0x30343a }), face, face] };
    }
    var gk = r.toFixed(2) + (preRot ? 'z' : 'y');
    if (!c50.geo[gk]) { var ge = new T.CylinderGeometry(r, r, r * .26, low ? 12 : 24); if (preRot) ge.rotateX(Math.PI / 2); c50.geo[gk] = ge; }
    var m = new T.Mesh(c50.geo[gk], c50.mats); m.userData.moeda50 = 1; return m;
  };

  /* ---------- campo de moedas (girando, pega por proximidade) ---------- */
  M.campo = function (T, add, rem, raio) {
    var cs = [], tt = 0;
    var obj = {
      lista: cs,
      por: function (x, y, z, ref) { var m = M.mesh(T, raio); m.position.set(x, y, z); add(m); cs.push({ m: m, x: x, y: y, z: z, ref: ref || null, ok: false, f: Math.random() * 6 }); },
      step: function (dt, px, py, pz, posRef) {
        tt += dt; var got = 0;
        for (var i = 0; i < cs.length; i++) {
          var c = cs[i]; if (c.ok) continue;
          if (c.ref && posRef) { var q = posRef(c.ref); if (!q) { c.ok = true; try { rem(c.m); } catch (e) { } continue; } c.x = q.x; c.y = q.y; c.z = q.z; }
          c.m.rotation.y += dt * 2.8;
          c.m.position.set(c.x, c.y + Math.sin(tt * 2.2 + c.f) * .14, c.z);
          var dx = px - c.x, dz = pz - c.z, dy = py - c.y;
          if (dx * dx + dz * dz < 1.1 && dy > -1.7 && dy < 1.2) { c.ok = true; try { rem(c.m); } catch (e) { } got++; }
        }
        if (got) M.add(got);
        return got;
      },
      limpar: function () { cs.forEach(function (c) { try { rem(c.m); } catch (e) { } }); cs.length = 0; }
    };
    M._ult = obj;   /* (depuração) último campo criado */
    return obj;
  };

  /* ---------- cargas (quantas moedas o aluno tem) ---------- */
  M.n = 0; M.armado = false;
  var bt = null, pular = null, ativo = false;
  function pinta() {
    if (!bt) return;
    bt.querySelector('b').textContent = '×' + M.n;
    bt.classList.toggle('zero', M.n <= 0);
    bt.classList.toggle('arm', M.armado);
    bt.classList.toggle('dica', M.n >= 1 && !toque());
  }
  function toque() { try { return !!(window.matchMedia && matchMedia('(pointer:coarse)').matches) || ('ontouchstart' in window && !matchMedia('(pointer:fine)').matches); } catch (e) { return false; } }
  function toast(t) {
    try { var q = document.getElementById('rbxTurbo'); if (!q) { q = document.createElement('div'); q.id = 'rbxTurbo'; q.style.cssText = 'position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:2147483600;background:rgba(15,23,42,.82);color:#fde047;font:900 20px system-ui,Arial;padding:8px 18px;border-radius:14px;pointer-events:none;transition:opacity .3s'; document.body.appendChild(q); } q.textContent = t; q.style.opacity = '1'; clearTimeout(q._t); q._t = setTimeout(function () { q.style.opacity = '0'; }, 1300); } catch (e) { }
  }
  M.add = function (k) { M.n += k || 1; pinta(); toast('🪙 +1 moeda de R$ 1 = 1 hiper pulo! (botão da moeda)'); try { var a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; o.frequency.value = 1320; g.gain.value = .05; o.connect(g); g.connect(a.destination); o.start(); o.frequency.setValueAtTime(1760, a.currentTime + .08); o.stop(a.currentTime + .18); setTimeout(function () { try { a.close(); } catch (e) { } }, 400); } catch (e) { } };
  M.pedir = function () {   /* aluno apertou o botão-moeda */
    if (!ativo) return;
    if (M.n <= 0) { toast('Pegue uma moeda de R$ 1 para o hiper pulo!'); return; }
    M.armado = true; pinta();
    if (pular) try { pular(); } catch (e) { }
  };
  M.consumir = function () {   /* chamado pelo motor na hora do pulo */
    if (!M.armado || M.n <= 0) { M.armado = false; pinta(); return false; }
    M.n--; M.armado = false; pinta(); return true;
  };

  /* ---------- botão-moeda ---------- */
  function css() {
    if (document.getElementById('rbxm-css')) return;
    var s = document.createElement('style'); s.id = 'rbxm-css';
    s.textContent = '.rbx-moeda1{position:absolute;padding:0;border:0;background:none;border-radius:50%;cursor:pointer;z-index:8;touch-action:none;-webkit-tap-highlight-color:transparent;filter:drop-shadow(0 4px 2px rgba(0,0,0,.45))}' +
      '.rbx-moeda1 img{width:100%;height:100%;display:block;border-radius:50%;pointer-events:none;animation:rbxm1 3s linear infinite}' +
      '.rbx-moeda1 b{position:absolute;right:-6px;top:-6px;background:#16a34a;color:#fff;font:900 14px system-ui,Arial;border-radius:12px;padding:2px 7px;border:2px solid #fff;pointer-events:none}' +
      '.rbx-moeda1.zero img{filter:grayscale(.75) brightness(.8);animation:none}.rbx-moeda1.zero b{background:#64748b}' +
      '.rbx-moeda1.arm{filter:drop-shadow(0 0 12px #fde047) drop-shadow(0 0 4px #fde047)}' +
      '.rbx-moeda1 .kc{display:none;position:absolute;right:100%;top:50%;margin:-27px 12px 0 0;width:68px;height:54px;box-sizing:border-box;padding:7px 0 0 9px;background:#1b1b1d;border-radius:9px;box-shadow:0 7px 0 #050506,0 8px 0 #000,0 12px 10px rgba(0,0,0,.55),inset 0 0 0 2px #0d0d0e;pointer-events:none;animation:rbxkc 1.1s ease-in-out infinite}' +
      '.rbx-moeda1 .kc i{display:block;font:700 15px/1 Arial,Helvetica,sans-serif;font-style:normal;color:#e5e7eb;text-align:left;position:relative;z-index:1}' +
      '.rbx-moeda1 .kc::before{content:"";position:absolute;left:5px;right:5px;top:4px;bottom:7px;border-radius:7px;background:linear-gradient(#3b3b3f,#2a2a2d 55%,#222225);box-shadow:inset 0 2px 0 rgba(255,255,255,.18),inset 0 -3px 5px rgba(0,0,0,.35)}' +
      '.rbx-moeda1.dica .kc{display:block}' +
      '@keyframes rbxkc{0%,60%,100%{transform:translateY(0);box-shadow:0 7px 0 #050506,0 8px 0 #000,0 12px 10px rgba(0,0,0,.55),inset 0 0 0 2px #0d0d0e}75%{transform:translateY(5px);box-shadow:0 2px 0 #050506,0 3px 0 #000,0 5px 6px rgba(0,0,0,.55),inset 0 0 0 2px #0d0d0e}}' +
      '.rbx-moeda1:active{transform:translateY(3px)}' +
      '@keyframes rbxm1{0%{transform:rotateY(0)}100%{transform:rotateY(360deg)}}' +
      'html.gp-on .rbx-moeda1{display:none!important}';
    document.head.appendChild(s);
  }
  M.ligar = function (pai, pos, fnPular) {
    M.desligar(); css();
    M.n = 0; M.armado = false; pular = fnPular || null; ativo = true;
    bt = document.createElement('button'); bt.type = 'button'; bt.className = 'rbx-moeda1 zero';
    bt.title = 'Hiper pulo da moeda de R$ 1 (tecla M / botão Y do controle)';
    var sz = (pos && pos.size) || 86;
    bt.style.width = bt.style.height = sz + 'px';
    if (pos) { if (pos.right != null) bt.style.right = pos.right; if (pos.bottom != null) bt.style.bottom = pos.bottom; if (pos.fixed) bt.style.position = 'fixed'; }
    bt.innerHTML = '<img src="' + M.img() + '" alt="Moeda de 1 real"><b>×0</b><span class="kc"><i>Ctrl</i></span>';
    bt.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); M.pedir(); });
    bt.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); });
    (pai || document.body).appendChild(bt); pinta();
    return bt;
  };
  M.desligar = function () { ativo = false; pular = null; M.armado = false; if (bt && bt.parentNode) bt.parentNode.removeChild(bt); bt = null; };
  M.mostrar = function (sim) { if (bt) bt.style.visibility = sim ? '' : 'hidden'; };

  /* tecla M e botão Y (3) do controle */
  window.addEventListener('keydown', function (e) { if (!ativo) return; var t = e.target && e.target.tagName; if (t === 'INPUT' || t === 'TEXTAREA') return; if (e.key === 'm' || e.key === 'M' || (e.key === 'Control' && !e.repeat)) { e.preventDefault(); M.pedir(); } });
  var yPrev = false;
  function pollY() {
    requestAnimationFrame(pollY);
    if (!ativo) { yPrev = false; return; }
    try { var gs = navigator.getGamepads ? navigator.getGamepads() : [], g = null; for (var i = 0; i < gs.length; i++) if (gs[i] && gs[i].connected) { g = gs[i]; break; } var y = !!(g && g.buttons[3] && g.buttons[3].pressed); if (y && !yPrev) M.pedir(); yPrev = y; } catch (e) { }
  }
  requestAnimationFrame(pollY);
})();
