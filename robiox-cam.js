/* RobIox — controle por CÂMERA (webcam). Open source: MediaPipe Pose Landmarker (Google, Apache-2.0), roda 100% no navegador:
   a imagem NÃO sai do computador. Converte o corpo em teclas (eventos de teclado sintéticos), então funciona em qualquer jogo que use WASD + Espaço.
   Gestos:  inclinar o corpo para os lados = andar para o lado (A/D)
            "correr" balançando os braços, marchar no lugar OU chegar mais perto da câmera = andar para a frente (W)
            afastar-se da câmera = andar para trás (S)
            PULAR de verdade (ou erguer as duas mãos acima da cabeça) = pular (Espaço)
   API: RBX_CAM.start({ root: elemento, alvo: function(){ return elemento do jogo (some = para) } }) -> { stop() } */
(function () {
  var VER = '0.10.14', BASE = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@' + VER,
    MODEL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
  var libP = null;
  function carrega() {
    if (!libP) libP = import(BASE + '/vision_bundle.mjs').then(function (M) {
      return M.FilesetResolver.forVisionTasks(BASE + '/wasm').then(function (fs) {
        return M.PoseLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: MODEL, delegate: 'GPU' }, runningMode: 'VIDEO', numPoses: 1 })
          .catch(function () { return M.PoseLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: MODEL }, runningMode: 'VIDEO', numPoses: 1 }); });
      });
    });
    return libP;
  }
  function tecla(code, down) {
    try { window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code: code, key: code === 'Space' ? ' ' : code.replace('Key', '').toLowerCase(), bubbles: true, cancelable: true })); } catch (e) { }
  }
  var LIG = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];

  window.RBX_CAM = {
    start: function (o) {
      o = o || {}; var root = o.root || document.body, stopped = false, pose = null, raf = 0, stream = null, vid = null;
      var box = document.createElement('div');
      box.style.cssText = 'position:absolute;left:10px;bottom:56px;z-index:30;width:210px;background:rgba(15,23,42,.88);color:#fff;border:2px solid #38bdf8;border-radius:14px;padding:8px;font:700 12px system-ui,Arial;user-select:none';
      box.innerHTML = '<div style="font:900 13px system-ui">📷 Controle por câmera <span style="font-weight:600;opacity:.7">(teste)</span></div>' +
        '<div class="cst" style="margin:5px 0;line-height:1.3">Clique em ligar e permita a câmera. A imagem fica só no seu computador.</div>' +
        '<div class="cvw" style="display:none;position:relative;width:194px;height:146px;border-radius:10px;overflow:hidden;background:#000"><video playsinline muted style="width:100%;height:100%;object-fit:cover;transform:scaleX(-1)"></video><canvas width="194" height="146" style="position:absolute;inset:0;transform:scaleX(-1)"></canvas></div>' +
        '<div class="cgi" style="display:none;margin-top:5px;font-size:11px;opacity:.85">⬅️➡️ incline o corpo · 🏃 balance os braços / marche = frente · 🦘 pule = pular</div>' +
        '<div style="display:flex;gap:6px;margin-top:6px"><button class="con" style="flex:1;padding:6px;border:0;border-radius:8px;background:#38bdf8;color:#0f172a;font:900 12px system-ui;cursor:pointer">▶ Ligar câmera</button><button class="cre" style="display:none;padding:6px;border:0;border-radius:8px;background:#fde047;color:#0f172a;font:900 12px system-ui;cursor:pointer">🎯 Calibrar</button><button class="cof" style="padding:6px;border:0;border-radius:8px;background:#475569;color:#fff;font:900 12px system-ui;cursor:pointer">✖</button></div>';
      ['pointerdown', 'click', 'keydown', 'wheel'].forEach(function (ev) { box.addEventListener(ev, function (e) { e.stopPropagation(); }); });
      root.appendChild(box);
      var st = box.querySelector('.cst'), cvw = box.querySelector('.cvw'), cv = box.querySelector('canvas'), g = cv.getContext('2d'), bOn = box.querySelector('.con'), bRe = box.querySelector('.cre'), bOf = box.querySelector('.cof'), gi = box.querySelector('.cgi');
      function say(t) { st.textContent = t; }
      var down = {}, cal = null, calT = 0, calAcc = [], semPessoa = 0, base = null, last = null, mov = 0, hopT = 0, marchT = 0, lastKnee = null;
      function set(code, on) { if (!!down[code] === on) return; down[code] = on; tecla(code, on); }
      function soltaTudo() { ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space'].forEach(function (c) { set(c, false); }); }
      function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
      function vis(p) { return p && (p.visibility == null || p.visibility > .45); }

      function analisa(L, t) {
        var ls = L[11], rs = L[12], nose = L[0];
        if (!vis(ls) || !vis(rs)) return false;
        var cx = (ls.x + rs.x) / 2, cy = (ls.y + rs.y) / 2, sw = dist(ls, rs);
        if (sw < .05) return false;
        if (!cal) {   /* calibragem: média de ~1,5 s em pé, no centro */
          calAcc.push([cx, cy, sw]); say('🎯 Calibrando… fique parado em pé, de frente (' + calAcc.length + '/40)');
          if (calAcc.length >= 40) { var s = [0, 0, 0]; calAcc.forEach(function (a) { s[0] += a[0]; s[1] += a[1]; s[2] += a[2]; }); cal = { cx: s[0] / 40, cy: s[1] / 40, sw: s[2] / 40 }; base = cal.cy; say('✅ Pronto! Incline, balance os braços e pule.'); }
          return true;
        }
        /* esquerda/direita (a imagem não é espelhada: o lado direito do corpo aparece à esquerda da imagem) */
        var dx = (cal.cx - cx) / cal.sw, DZ = .32;
        set('KeyD', dx > DZ); set('KeyA', dx < -DZ);
        /* frente/trás: chegar perto/afastar OU braços "correndo" OU marchando */
        var ratio = sw / cal.sw, wl = L[15], wr = L[16], e = 0;
        if (last) { if (vis(wl) && vis(last[0])) e += Math.abs(wl.y - last[0].y); if (vis(wr) && vis(last[1])) e += Math.abs(wr.y - last[1].y); }
        last = [wl, wr]; mov = mov * .86 + (e / cal.sw) * .14;
        var kl = L[25], kr = L[26], hl = L[23], hr = L[24];
        if (vis(kl) && vis(kr) && vis(hl) && vis(hr)) { var lift = Math.abs(kl.y - kr.y) / cal.sw; if (lastKnee != null && Math.abs(lift - lastKnee) > .05) marchT = t; lastKnee = lift; }
        var corre = mov > .028 || (t - marchT) < .6 || ratio > 1.16;
        set('KeyW', corre); set('KeyS', ratio < .8 && !corre);
        /* pulo: o ombro sobe de repente (pulo de verdade) OU as duas mãos acima do nariz */
        var up = (base - cy) / cal.sw, maosCima = vis(wl) && vis(wr) && vis(nose) && wl.y < nose.y - .02 && wr.y < nose.y - .02;
        if (up < .2) base += (cy - base) * .03;   /* a linha de base acompanha devagar (agachar/afundar) */
        if ((up > .3 || maosCima) && t - hopT > .6) { hopT = t; set('Space', true); setTimeout(function () { set('Space', false); }, 180); }
        return true;
      }
      function desenha(L) {
        g.clearRect(0, 0, 194, 146); if (!L) return; g.strokeStyle = '#4ade80'; g.lineWidth = 2; g.fillStyle = '#fde047';
        LIG.forEach(function (p) { var a = L[p[0]], b = L[p[1]]; if (vis(a) && vis(b)) { g.beginPath(); g.moveTo(a.x * 194, a.y * 146); g.lineTo(b.x * 194, b.y * 146); g.stroke(); } });
        [0, 11, 12, 15, 16].forEach(function (i) { if (vis(L[i])) { g.beginPath(); g.arc(L[i].x * 194, L[i].y * 146, 3, 0, 7); g.fill(); } });
      }
      var lastTs = -1;
      function loop() {
        if (stopped) return; raf = requestAnimationFrame(loop);
        if (o.alvo && !o.alvo()) { parar(); return; }
        if (!pose || !vid || vid.readyState < 2) return;
        var ts = performance.now(); if (ts <= lastTs) return; lastTs = ts;
        var r; try { r = pose.detectForVideo(vid, ts); } catch (e) { return; }
        var L = r && r.landmarks && r.landmarks[0];
        desenha(L);
        if (L && analisa(L, ts / 1000)) semPessoa = 0;
        else { if (++semPessoa > 20) { soltaTudo(); if (cal) say('👀 Não vejo você: fique de frente para a câmera'); } }
      }
      function parar() {
        if (stopped) return; stopped = true; cancelAnimationFrame(raf); soltaTudo();
        try { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { }
        try { if (pose && pose.close) pose.close(); } catch (e) { }
        if (box.parentNode) box.parentNode.removeChild(box);
      }
      bOf.onclick = parar;
      bRe.onclick = function () { cal = null; calAcc = []; soltaTudo(); say('🎯 Calibrando: fique em pé, de frente e parado'); };
      bOn.onclick = function () {
        bOn.disabled = true; say('⏳ Abrindo a câmera e carregando o modelo (~6 MB, só na 1ª vez)…');
        var p1 = navigator.mediaDevices && navigator.mediaDevices.getUserMedia ? navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' }, audio: false }) : Promise.reject(new Error('sem câmera'));
        p1.then(function (s) {
          if (stopped) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
          stream = s; vid = box.querySelector('video'); vid.srcObject = s; vid.play().catch(function () { });
          cvw.style.display = 'block'; return carrega();
        }).then(function (pm) {
          if (stopped || !pm) return; pose = pm; bOn.style.display = 'none'; bRe.style.display = ''; gi.style.display = 'block';
          cal = null; calAcc = []; say('🎯 Fique em pé, de frente e parado: calibrando…'); loop();
        }).catch(function (e) {
          var m = String((e && (e.message || e.name)) || e); bOn.disabled = false;
          say(/Permission|NotAllowed|Denied/i.test(m) ? '🚫 Câmera bloqueada. Libere a câmera no cadeado do navegador e tente de novo.' : '⚠️ Não deu para iniciar (' + m.slice(0, 60) + ').');
        });
      };
      return { stop: parar };
    }
  };
})();
