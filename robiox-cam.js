/* RobIox — controles ALTERNATIVOS (câmera / sensor do celular). Open source: MediaPipe Tasks Vision (Google, Apache-2.0),
   roda 100% no navegador: a imagem NÃO sai do aparelho. Tudo vira teclas sintéticas (WASD + Espaço), então funciona em qualquer jogo.
   Modos:  🧍 Corpo   — inclinar o corpo = lados · balançar os braços/marchar = frente · pular = pular
           ✋ Mão     — mão como "joystick" (esquerda/direita/cima/baixo a partir do centro) · fechar o punho = pular
           🙂 Rosto   — inclinar a cabeça = lados · olhar pra cima/baixo = frente/trás · abrir a boca = pular
           📱 Inclinar — inclinar o celular nos quatro sentidos · um tranco (balançada rápida) = pular  (sem câmera)
   API: RBX_CAM.start({ root: elemento, alvo: function(){ return elemento do jogo (some = para) } }) -> { stop() } */
(function () {
  var VER = '0.10.14', BASE = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@' + VER,
    MURL = 'https://storage.googleapis.com/mediapipe-models/',
    MODELOS = {
      pose: { cls: 'PoseLandmarker', url: MURL + 'pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task', opt: { numPoses: 1 }, mb: 6 },
      mao: { cls: 'HandLandmarker', url: MURL + 'hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task', opt: { numHands: 1 }, mb: 8 },
      rosto: { cls: 'FaceLandmarker', url: MURL + 'face_landmarker/face_landmarker/float16/1/face_landmarker.task', opt: { numFaces: 1, outputFaceBlendshapes: true }, mb: 4 }
    };
  var libP = null, mdlP = {};
  function lib() {
    if (!libP) libP = import(BASE + '/vision_bundle.mjs').then(function (M) { return M.FilesetResolver.forVisionTasks(BASE + '/wasm').then(function (fs) { return { M: M, fs: fs }; }); });
    return libP;
  }
  function modelo(k) {
    if (window.RBX_CAM_FAKE && window.RBX_CAM_FAKE[k]) return Promise.resolve(window.RBX_CAM_FAKE[k]);   /* gancho de teste: modelo sintético (landmarks fabricados) */
    if (!mdlP[k]) {
      var d = MODELOS[k];
      mdlP[k] = lib().then(function (L) {
        function mk(del) {
          var b = { modelAssetPath: d.url }; if (del) b.delegate = del;
          var o = { baseOptions: b, runningMode: 'VIDEO' }; for (var i in d.opt) o[i] = d.opt[i];
          return L.M[d.cls].createFromOptions(L.fs, o);
        }
        return mk('GPU').catch(function () { return mk(null); });
      });
      mdlP[k].catch(function () { delete mdlP[k]; });
    }
    return mdlP[k];
  }
  function tecla(code, down) {
    try { window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code: code, key: code === 'Space' ? ' ' : code.replace('Key', '').toLowerCase(), bubbles: true, cancelable: true })); } catch (e) { }
  }
  var LIG = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];
  var DICA = {
    pose: '⬅️➡️ incline o corpo · 🏃 balance os braços / marche = frente · 🦘 pule = pular',
    mao: '✋ mexa a mão ⬅️➡️⬆️⬇️ a partir do centro · ✊ feche o punho = pular',
    rosto: '🙂 incline a cabeça ⬅️➡️ · olhe pra cima = frente, pra baixo = trás · 😮 abra a boca = pular',
    tilt: '📱 incline o celular ⬅️➡️ e ⬆️(frente) ⬇️(trás) · dê um tranco rápido = pular'
  };
  var NOME = { pose: '🧍 Corpo', mao: '✋ Mão', rosto: '🙂 Rosto', tilt: '📱 Inclinar' };

  window.RBX_CAM = {
    start: function (o) {
      o = o || {}; var root = o.root || document.body, stopped = false, raf = 0, stream = null, vid = null, modo = 'pose', ligado = false, modeloAtual = null, busy = 0;
      var sens = 1, invLR = 1, invFB = 1, an = { x: 0 };
      var box = document.createElement('div');
      var B = 'padding:6px;border:0;border-radius:8px;font:900 12px system-ui;cursor:pointer;';
      box.style.cssText = 'position:absolute;left:10px;bottom:56px;z-index:30;width:226px;background:rgba(15,23,42,.9);color:#fff;border:2px solid #38bdf8;border-radius:14px;padding:8px;font:700 12px system-ui,Arial;user-select:none;touch-action:manipulation';
      box.innerHTML = '<div style="font:900 13px system-ui">🎮 Controle alternativo <span style="font-weight:600;opacity:.7">(teste)</span></div>' +
        '<div class="cmd" style="display:grid;grid-template-columns:1fr 1fr;gap:4px;margin:6px 0"></div>' +
        '<div class="cst" style="margin:4px 0;line-height:1.3">Escolha um modo e clique em ligar. A imagem fica só no seu aparelho.</div>' +
        '<div class="cvw" style="display:none;position:relative;width:208px;height:156px;border-radius:10px;overflow:hidden;background:#000"><video playsinline muted style="width:100%;height:100%;object-fit:cover;transform:scaleX(-1)"></video><canvas width="208" height="156" style="position:absolute;inset:0;transform:scaleX(-1)"></canvas></div>' +
        '<div class="cgi" style="margin-top:5px;font-size:11px;opacity:.85"></div>' +
        '<div class="cind" style="display:flex;gap:4px;margin-top:6px;font:900 13px system-ui;text-align:center"></div>' +
        '<label style="display:flex;align-items:center;gap:6px;margin-top:6px;font-size:11px"><input class="cau" type="checkbox" checked> 🏃 Correr sozinho (você só vira e pula)</label>' +
        '<label style="display:flex;align-items:center;gap:6px;margin-top:6px;font-size:11px">Sensibilidade <input class="csn" type="range" min="50" max="200" value="100" style="flex:1;min-width:0"></label>' +
        '<div class="cinv" style="display:none;gap:4px;margin-top:5px"><button class="ilr" style="flex:1;' + B + 'background:#334155;color:#fff">⇄ inverter ⬅️➡️</button><button class="ifb" style="flex:1;' + B + 'background:#334155;color:#fff">⇅ inverter ⬆️⬇️</button></div>' +
        '<div style="display:flex;gap:6px;margin-top:6px"><button class="con" style="flex:1;' + B + 'background:#38bdf8;color:#0f172a">▶ Ligar</button><button class="cre" style="display:none;' + B + 'background:#fde047;color:#0f172a">🎯 Calibrar</button><button class="cof" style="' + B + 'background:#475569;color:#fff">✖</button></div>';
      ['pointerdown', 'click', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) { box.addEventListener(ev, function (e) { e.stopPropagation(); }); });
      root.appendChild(box);
      var q = function (s) { return box.querySelector(s); };
      var st = q('.cst'), cvw = q('.cvw'), cv = q('canvas'), g = cv.getContext('2d'), bOn = q('.con'), bRe = q('.cre'), bOf = q('.cof'), gi = q('.cgi'), cmd = q('.cmd'), snb = q('.csn'), cinv = q('.cinv');
      var W = 208, H = 156, modBtn = {};
      function say(t) { st.textContent = t; }
      ['pose', 'mao', 'rosto', 'tilt'].forEach(function (k) {
        var b = document.createElement('button'); b.textContent = NOME[k]; b.style.cssText = B + 'background:#1e293b;color:#fff;border:2px solid #334155'; modBtn[k] = b; cmd.appendChild(b);
        b.onclick = function () { if (modo === k) return; modo = k; marca(); if (ligado) inicia(); else gi.textContent = DICA[k]; };
      });
      function marca() {
        for (var k in modBtn) { modBtn[k].style.background = k === modo ? '#38bdf8' : '#1e293b'; modBtn[k].style.color = k === modo ? '#0f172a' : '#fff'; }
        gi.textContent = DICA[modo]; cinv.style.display = modo === 'tilt' ? 'flex' : 'none';
      }
      marca();
      snb.oninput = function () { sens = (+snb.value) / 100; };
      var cind = q('.cind'), cau = q('.cau');
      cau.onchange = function () { auto = cau.checked; if (auto) { if (cal) set('KeyW', true); } else { set('KeyW', false, true); } };
      var INDS = [['KeyA', '◀'], ['KeyW', '▲'], ['KeyS', '▼'], ['KeyD', '▶'], ['Space', '⤒ PULO']];
      function pintaInd() { cind.innerHTML = INDS.map(function (k) { var on = down[k[0]]; return '<span style="flex:' + (k[0] === 'Space' ? 2.2 : 1) + ';padding:4px 0;border-radius:6px;background:' + (on ? '#22c55e' : '#334155') + ';color:' + (on ? '#052e16' : '#94a3b8') + '">' + k[1] + '</span>'; }).join(''); }
      q('.ilr').onclick = function () { invLR = -invLR; say('⇄ esquerda/direita invertidas: ' + (invLR < 0 ? 'sim' : 'não')); };
      q('.ifb').onclick = function () { invFB = -invFB; say('⇅ frente/trás invertidos: ' + (invFB < 0 ? 'sim' : 'não')); };

      /* ---------- teclas ---------- */
      var down = {}, cal = null, calAcc = [], semPessoa = 0, hopT = 0;
      var auto = o.auto !== false; cau.checked = auto;   /* auto:false = jogo que controla W/S livremente (ex.: Skydiver) */   /* 🏃 correr sozinho: a tecla W fica apertada; você só precisa virar (esquerda/direita) e pular */
      function set(code, on, raw) { if (!raw && auto && ligado && cal) { if (code === 'KeyW') on = true; else if (code === 'KeyS') on = false; } if (!!down[code] === on) return; down[code] = on; tecla(code, on); }
      function hy(code, val, th) { set(code, val > (down[code] ? th * .6 : th)); }   /* histerese: liga no limite, só desliga bem abaixo (evita tremer) */
      function soltaTudo() { an.x = 0; ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space'].forEach(function (c) { set(c, false, true); }); }
      function pula(t) { if (t - hopT < .5) return; hopT = t; set('Space', true); setTimeout(function () { set('Space', false); }, 180); }
      function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
      function vis(p) { return p && (p.visibility == null || p.visibility > .45); }
      function calibra(v, n, msg) {   /* acumula n amostras (arrays) e devolve a média quando completar */
        calAcc.push(v); say('🎯 ' + msg + ' (' + calAcc.length + '/' + n + ')');
        if (calAcc.length < n) return null;
        var m = v.map(function () { return 0; }); calAcc.forEach(function (a) { a.forEach(function (x, i) { m[i] += x / n; }); }); return m;
      }

      /* ---------- 🧍 corpo ---------- */
      var last = null, mov = 0, marchT = 0, lastKnee = null, base = 0;
      function aPose(r, t) {
        var L = r.landmarks && r.landmarks[0]; desenhaPose(L); if (!L) return false;
        var ls = L[11], rs = L[12], nose = L[0];
        if (!vis(ls) || !vis(rs)) return false;
        var cx = (ls.x + rs.x) / 2, cy = (ls.y + rs.y) / 2, sw = dist(ls, rs); if (sw < .05) return false;
        if (!cal) { var m = calibra([cx, cy, sw], 40, 'Calibrando… fique em pé, de frente e parado'); if (m) { cal = { cx: m[0], cy: m[1], sw: m[2] }; base = cal.cy; say('✅ Pronto! Incline, balance os braços e pule.'); } return true; }
        var dx = (cal.cx - cx) / cal.sw, DZ = .32 / sens;   /* imagem não espelhada: o lado direito do corpo aparece à esquerda */
        if (o.analogo) {   /* opt-in (ponte): inclinação vira velocidade proporcional, sem teclas A/D */
          set('KeyD', false, true); set('KeyA', false, true);
          var mag = Math.abs(dx) - DZ; an.x = mag <= 0 ? 0 : Math.max(-1, Math.min(1, Math.sign(dx) * mag / .3));
        } else { hy('KeyD', dx, DZ); hy('KeyA', -dx, DZ); }
        var ratio = sw / cal.sw, wl = L[15], wr = L[16], e = 0;
        if (last) { if (vis(wl) && vis(last[0])) e += Math.abs(wl.y - last[0].y); if (vis(wr) && vis(last[1])) e += Math.abs(wr.y - last[1].y); }
        last = [wl, wr]; mov = mov * .86 + (e / cal.sw) * .14;
        var kl = L[25], kr = L[26], hl = L[23], hr = L[24];
        if (vis(kl) && vis(kr) && vis(hl) && vis(hr)) { var lift = Math.abs(kl.y - kr.y) / cal.sw; if (lastKnee != null && Math.abs(lift - lastKnee) > .05 / sens) marchT = t; lastKnee = lift; }
        var corre = mov > .028 / sens || (t - marchT) < .6 || ratio > 1 + .16 / sens;
        if (o.analogo && t - hopT < .5) corre = false;   /* ponte: o balanço dos braços/joelhos do pulo não conta como "marchar" */
        set('KeyW', corre); set('KeyS', ratio < 1 - .2 / sens && !corre);
        var up = (base - cy) / cal.sw, maosCima = vis(wl) && vis(wr) && vis(nose) && wl.y < nose.y - .02 && wr.y < nose.y - .02;
        if (up < .2) base += (cy - base) * .03;
        if (up > .3 / sens || maosCima) pula(t);
        return true;
      }
      function desenhaPose(L) {
        g.clearRect(0, 0, W, H); if (!L) return; g.strokeStyle = '#4ade80'; g.lineWidth = 2; g.fillStyle = '#fde047';
        LIG.forEach(function (p) { var a = L[p[0]], b = L[p[1]]; if (vis(a) && vis(b)) { g.beginPath(); g.moveTo(a.x * W, a.y * H); g.lineTo(b.x * W, b.y * H); g.stroke(); } });
        [0, 11, 12, 15, 16].forEach(function (i) { if (vis(L[i])) { g.beginPath(); g.arc(L[i].x * W, L[i].y * H, 3, 0, 7); g.fill(); } });
      }

      /* ---------- ✋ mão (joystick + punho) ---------- */
      var punho = false;
      function aMao(r, t) {
        var L = r.landmarks && r.landmarks[0]; g.clearRect(0, 0, W, H); if (!L) return false;
        var pm = L[9], pul = L[0], palm = dist(pm, pul); if (palm < .02) return false;
        g.strokeStyle = '#4ade80'; g.fillStyle = '#fde047'; g.lineWidth = 2;
        [4, 8, 12, 16, 20].forEach(function (i) { g.beginPath(); g.moveTo(pul.x * W, pul.y * H); g.lineTo(L[i].x * W, L[i].y * H); g.stroke(); });
        g.beginPath(); g.arc(pm.x * W, pm.y * H, 5, 0, 7); g.fill();
        if (!cal) { var m = calibra([pm.x, pm.y], 20, 'Calibrando… mão aberta, no ponto de descanso'); if (m) { cal = { x: m[0], y: m[1] }; say('✅ Pronto! Mexa a mão e feche o punho para pular.'); } return true; }
        g.strokeStyle = '#38bdf8'; g.beginPath(); g.arc(cal.x * W, cal.y * H, .14 / sens * W, 0, 7); g.stroke();   /* zona morta */
        var DZ = .14 / sens, dx = cal.x - pm.x, dy = cal.y - pm.y;   /* imagem não espelhada: sua direita = x menor */
        hy('KeyD', dx, DZ); hy('KeyA', -dx, DZ); hy('KeyW', dy, DZ); hy('KeyS', -dy, DZ);
        var ext = ([8, 12, 16, 20].reduce(function (s, i) { return s + dist(L[i], pul); }, 0) / 4) / palm, fecha = ext < 1.5;
        if (fecha && !punho) pula(t); punho = fecha;
        return true;
      }

      /* ---------- 🙂 rosto (cabeça + boca) ---------- */
      function aRosto(r, t) {
        var L = r.faceLandmarks && r.faceLandmarks[0]; g.clearRect(0, 0, W, H); if (!L) return false;
        var re = L[33], le = L[263], nz = L[1], ed = dist(re, le); if (ed < .03) return false;
        var roll = Math.atan2(le.y - re.y, le.x - re.x) * 180 / Math.PI, mx = (re.x + le.x) / 2, my = (re.y + le.y) / 2,
          nx = (nz.x - mx) / ed, py = (nz.y - my) / ed;
        g.fillStyle = '#fde047'; [re, le, nz].forEach(function (p) { g.beginPath(); g.arc(p.x * W, p.y * H, 3, 0, 7); g.fill(); });
        if (!cal) { var m = calibra([roll, nx, py], 30, 'Calibrando… olhe reto para a câmera'); if (m) { cal = { roll: m[0], nx: m[1], py: m[2] }; say('✅ Pronto! Incline a cabeça, olhe cima/baixo e abra a boca.'); } return true; }
        var s = ((cal.roll - roll) / 11 + (cal.nx - nx) / .17) * sens;   /* sua direita = ângulo menor / nariz com x menor */
        hy('KeyD', s, 1); hy('KeyA', -s, 1);
        hy('KeyW', (cal.py - py) * sens, .1); hy('KeyS', (py - cal.py) * sens, .12);
        var bs = r.faceBlendshapes && r.faceBlendshapes[0], jaw = 0;
        if (bs) bs.categories.forEach(function (c) { if (c.categoryName === 'jawOpen') jaw = c.score; });
        if (jaw > .5 / sens) pula(t);
        return true;
      }

      /* ---------- 📱 inclinar o celular ---------- */
      var mot = { ax: 0, ay: 0, az: 9.8, n: 0, flick: 0, t0: 0 }, motOn = false, flipIos = 1;
      function onMotion(e) {
        var a = e.accelerationIncludingGravity; if (!a || a.x == null) return;
        mot.n++; var k = mot.n < 3 ? 1 : .3;
        mot.ax += (a.x * flipIos - mot.ax) * k; mot.ay += (a.y * flipIos - mot.ay) * k; mot.az += (a.z * flipIos - mot.az) * k;
        var l = e.acceleration, m = l && l.x != null ? Math.hypot(l.x, l.y, l.z) : Math.abs(Math.hypot(a.x, a.y, a.z) - 9.8);
        if (m > mot.flick) mot.flick = m;
      }
      function angs() {   /* inclinação para os lados (r) e para frente/trás (p), em graus, nas coordenadas da TELA (vale em retrato e paisagem) */
        var ang = (screen.orientation && screen.orientation.angle != null ? screen.orientation.angle : window.orientation) || 0; ang = ((ang % 360) + 360) % 360;
        var x = mot.ax, y = mot.ay, z = mot.az, sx, up;
        if (ang === 90) { sx = -y; up = x; } else if (ang === 270) { sx = y; up = -x; } else if (ang === 180) { sx = -x; up = -y; } else { sx = x; up = y; }
        return { r: Math.atan2(sx, Math.hypot(up, z)) * 180 / Math.PI, p: Math.atan2(up, z) * 180 / Math.PI };
      }
      function aTilt(t) {
        g.clearRect(0, 0, W, H);
        if (mot.n < 3) { if (t - mot.t0 > 1.8) say('⚠️ Este aparelho/navegador não enviou o sensor de movimento (precisa de https e permissão).'); return false; }
        var a = angs();
        if (!cal) { var m = calibra([a.r, a.p], 20, 'Calibrando… segure o celular na posição confortável'); if (m) { cal = { r: m[0], p: m[1] }; say('✅ Pronto! Incline o celular; um tranco pula.'); } return true; }
        var TH = 11 / sens, dr = (a.r - cal.r) * invLR, dp = (cal.p - a.p) * invFB;   /* lado direito para baixo => r negativo; topo para longe => p menor */
        hy('KeyD', -dr, TH); hy('KeyA', dr, TH); hy('KeyW', dp, TH); hy('KeyS', -dp, TH * 1.2);
        if (mot.flick > 12 / sens) pula(t); mot.flick = 0;
        return true;
      }
      function paraTilt() { if (motOn) { window.removeEventListener('devicemotion', onMotion); motOn = false; } }
      function ligaTilt() {
        var P = window.DeviceMotionEvent && DeviceMotionEvent.requestPermission ? DeviceMotionEvent.requestPermission() : Promise.resolve('granted');
        if (window.DeviceMotionEvent && DeviceMotionEvent.requestPermission) flipIos = -1;   /* iOS inverte o sinal; se ficar ao contrário, use os botões ⇄/⇅ */
        return P.then(function (s) { if (s !== 'granted') throw new Error('NotAllowed'); mot.n = 0; mot.t0 = performance.now() / 1000; window.addEventListener('devicemotion', onMotion); motOn = true; });
      }

      /* ---------- câmera / laço ---------- */
      function abreCamera() {
        if (stream) return Promise.resolve();
        var p1 = navigator.mediaDevices && navigator.mediaDevices.getUserMedia ? navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' }, audio: false }) : Promise.reject(new Error('sem câmera'));
        return p1.then(function (s) {
          if (stopped) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
          stream = s; vid = q('video'); vid.srcObject = s; vid.play().catch(function () { });
        });
      }
      function fechaCamera() { try { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { } stream = null; }
      function inicia() {
        var meu = ++busy, m = modo; soltaTudo(); cal = null; calAcc = []; modeloAtual = null; semPessoa = 0; last = null; mov = 0; lastKnee = null; punho = false;
        bOn.style.display = 'none'; bRe.style.display = ''; g.clearRect(0, 0, W, H);
        if (m === 'tilt') {
          fechaCamera(); cvw.style.display = 'none';
          return ligaTilt().then(function () { if (meu === busy) say('📱 Segure o celular na posição confortável: calibrando…'); }).catch(erro);
        }
        paraTilt(); cvw.style.display = 'block'; say('⏳ Abrindo a câmera e carregando o modelo (~' + MODELOS[m].mb + ' MB, só na 1ª vez)…');
        return abreCamera().then(function () { return modelo(m); }).then(function (mm) {
          if (stopped || meu !== busy) return; modeloAtual = mm; say('🎯 Calibrando…');
        }).catch(erro);
      }
      function erro(e) {
        var m = String((e && (e.message || e.name)) || e); ligado = false; bOn.disabled = false; bOn.style.display = ''; bRe.style.display = 'none';
        say(/Permission|NotAllowed|Denied/i.test(m) ? '🚫 Permissão negada. Libere a câmera/sensor no cadeado do navegador e tente de novo.' : '⚠️ Não deu para iniciar (' + m.slice(0, 70) + ').');
      }
      var lastTs = -1;
      function loop() {
        if (stopped) return; raf = requestAnimationFrame(loop);
        if (o.alvo && !o.alvo()) { parar(); return; }
        pintaInd();
        if (!ligado) return;
        var t = performance.now() / 1000, ok = false;
        if (modo === 'tilt') { if (!motOn) return; ok = aTilt(t); if (!ok && mot.n < 3) return; }
        else {
          if (!modeloAtual || !vid || vid.readyState < 2) return;
          var ts = performance.now(); if (ts <= lastTs) return; lastTs = ts;
          var r; try { r = modeloAtual.detectForVideo(vid, ts); } catch (e) { return; }
          ok = modo === 'pose' ? aPose(r, t) : modo === 'mao' ? aMao(r, t) : aRosto(r, t);
        }
        if (ok) semPessoa = 0;
        else if (++semPessoa > 20) { soltaTudo(); if (cal) say(modo === 'mao' ? '👀 Não vejo sua mão' : modo === 'rosto' ? '👀 Não vejo seu rosto' : '👀 Não vejo você: fique de frente para a câmera'); }
      }
      function parar() {
        if (stopped) return; stopped = true; cancelAnimationFrame(raf); soltaTudo(); paraTilt(); fechaCamera();
        if (box.parentNode) box.parentNode.removeChild(box);
      }
      bOf.onclick = parar;
      bRe.onclick = function () { cal = null; calAcc = []; soltaTudo(); say('🎯 Calibrando: posição de descanso, parado'); };
      bOn.onclick = function () { bOn.disabled = true; ligado = true; lastTs = -1; inicia().then(function () { bOn.disabled = false; }); if (!raf) loop(); };
      raf = requestAnimationFrame(loop);
      return { stop: parar, analogo: function () { return (o.analogo && ligado && cal && modo === 'pose' && stream && !stopped) ? { x: an.x, y: 0 } : null; }, video: function () { return (stream && vid && vid.readyState >= 2 && modo !== 'tilt') ? vid : null; } };   /* quadro da webcam (para o jogo mostrar você no bote) */
    }
  };
})();
