/* RobIox —  ☁️ (id 'towersky'): torre de obby aleatória nas nuvens, cronômetro, checkpoints com pergunta, ranking local e modo 'Jogar com a turma'. Visual e nome próprios. */
(function () {
'use strict';
/* ===== Motor OBBY 3D (Three.js r128 + RBX3D.shared) + modo "Jogar com a turma" (acao=rbxlive). Cópia idêntica em robiox-jogo-towersky.js e robiox-jogo-triviaobby.js ===== */
var T = null, R3 = null;
function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, k) { return a + (b - a) * k; }
function rng(seed) { var s = (seed >>> 0) || 1; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function shuf(a, r) { r = r || Math.random; for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
function el(tag, cls, txt, par) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; if (par) par.appendChild(e); return e; }
function LS(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } return null; }
function fmtT(ms) { var s = Math.max(0, ms) / 1000, m = Math.floor(s / 60); s = s - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); }
function angD(a, b) { var d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; }
function hashS(s) { var h = 7; s = String(s || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003; return h; }
var OBCSS = '.obx{position:fixed;inset:0;z-index:2147483000;background:#8ec9ff;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;font-family:Nunito,system-ui,Arial,sans-serif;color:#fff}' +
  '.obx canvas.obc{position:absolute;left:0;top:0;width:100%;height:100%;display:block}' +
  '.obx .obh{position:absolute;left:8px;top:8px;background:rgba(10,25,60,.55);border:2px solid rgba(255,255,255,.35);border-radius:12px;padding:6px 10px;font-weight:900;font-size:15px;line-height:1.35;text-shadow:0 1px 2px #000;pointer-events:none;white-space:pre-line}' +
  '.obx .obb{position:absolute;top:8px;right:8px;display:flex;gap:6px;z-index:3}' +
  '.obx .obb button{width:42px;height:42px;border-radius:12px;border:2px solid rgba(255,255,255,.5);background:rgba(10,25,60,.6);color:#fff;font-size:19px;font-weight:900;cursor:pointer;padding:0}' +
  '.obx .obt{position:absolute;left:50%;top:24%;transform:translate(-50%,-50%) scale(.9);background:rgba(10,25,60,.78);padding:10px 18px;border-radius:14px;font-weight:900;font-size:19px;text-align:center;opacity:0;transition:opacity .25s,transform .25s;pointer-events:none;white-space:pre-line;max-width:86vw;z-index:4}' +
  '.obx .obt.on{opacity:1;transform:translate(-50%,-50%) scale(1)}' +
  '.obx .obj{position:absolute;right:18px;bottom:22px;width:86px;height:86px;border-radius:50%;border:3px solid rgba(255,255,255,.75);background:radial-gradient(circle at 35% 30%,#ffe27a,#f59e0b 60%,#b45309);color:#fff;font-size:30px;font-weight:900;box-shadow:0 4px 0 #7c2d12,0 6px 14px rgba(0,0,0,.35);display:none;padding:0;z-index:3}' +
  '.obx.touch .obj{display:block}.obx .obj.dn{transform:translateY(3px);box-shadow:0 1px 0 #7c2d12}' +
  '.obx .obs{position:absolute;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;background:rgba(255,255,255,.18);border:2px solid rgba(255,255,255,.5);display:none;pointer-events:none}' +
  '.obx .obs i{position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px;border-radius:50%;background:rgba(255,255,255,.78)}' +
  '.obx .obhint{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);font-size:12px;font-weight:800;background:rgba(0,0,0,.35);padding:4px 10px;border-radius:10px;pointer-events:none;white-space:nowrap;max-width:94vw;overflow:hidden;text-overflow:ellipsis}' +
  '.obx .obfl{position:absolute;inset:0;pointer-events:none;background:#fff;opacity:0}' +
  '.obx .obsb{position:absolute;right:8px;top:58px;width:210px;max-width:46vw;background:rgba(10,25,60,.6);border:2px solid rgba(255,255,255,.35);border-radius:12px;padding:5px 7px;font-size:12px;font-weight:800;line-height:1.4;pointer-events:none;display:none;max-height:46vh;overflow:hidden}' +
  '.obx .obsb b{display:block;font-size:12px;color:#fde68a;margin-bottom:2px}.obx .obsb div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.obx .obsb .me{color:#86efac}' +
  '.obx .obm{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(5,15,40,.45);padding:12px;box-sizing:border-box;z-index:9}' +
  '.obx .obm.on{display:flex}' +
  '.obx .card{background:linear-gradient(180deg,#fff,#eef6ff);color:#0f2346;border-radius:20px;border:4px solid #fff;box-shadow:0 10px 0 rgba(0,0,0,.15),0 14px 40px rgba(0,0,0,.4);width:min(560px,100%);max-height:100%;overflow:auto;padding:14px 16px;box-sizing:border-box;text-align:center}' +
  '.obx .card h2{margin:2px 0 6px;font-size:24px;font-weight:900;color:#1d4ed8}.obx .card p{margin:6px 0;font-weight:700;font-size:15px}' +
  '.obx .card .chip{display:inline-block;padding:3px 10px;border-radius:999px;background:#dbeafe;color:#1e40af;font-weight:900;font-size:12px;margin-bottom:6px}' +
  '.obx .card .q{font-size:19px;font-weight:800;margin:6px 0 12px;line-height:1.3}' +
  '.obx .card .alts{display:grid;grid-template-columns:1fr 1fr;gap:8px}@media (max-width:480px){.obx .card .alts{grid-template-columns:1fr}}' +
  '.obx .card .alt{border:0;border-radius:14px;padding:11px 10px;font-size:17px;font-weight:900;color:#fff;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.25);min-height:50px}' +
  '.obx .alt.c0{background:#2563eb}.obx .alt.c1{background:#db2777}.obx .alt.c2{background:#16a34a}.obx .alt.c3{background:#ea580c}' +
  '.obx .alt.ok{background:#16a34a!important;outline:4px solid #bbf7d0}.obx .alt.no{background:#dc2626!important}.obx .alt.dim{opacity:.35}' +
  '.obx .card .ex{margin-top:10px;background:#fff7d6;border:2px solid #fcd34d;border-radius:12px;padding:8px 10px;font-weight:700;font-size:15px;text-align:left;display:none}' +
  '.obx .card .btn{border:0;border-radius:14px;padding:11px 16px;font-size:17px;font-weight:900;background:#22c55e;color:#fff;box-shadow:0 4px 0 #15803d;cursor:pointer;margin:6px 4px 0}' +
  '.obx .card .btn.b2{background:#64748b;box-shadow:0 4px 0 #334155}.obx .card .btn.b3{background:#7c3aed;box-shadow:0 4px 0 #4c1d95}' +
  '.obx .card input{font:900 20px Nunito,Arial;width:110px;text-align:center;border:3px solid #93c5fd;border-radius:12px;padding:6px;letter-spacing:4px}' +
  '.obx .card table{width:100%;border-collapse:collapse;font-weight:800;margin:6px 0;font-size:14px}.obx .card td{padding:4px 6px;border-bottom:1px solid #dbeafe}.obx .card tr.me td{background:#fef9c3}' +
  '.obx .card .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:5px;margin:8px 0;max-height:42vh;overflow:auto}' +
  '.obx .grid button{border:0;border-radius:9px;padding:8px 0;font-weight:900;background:#3b82f6;color:#fff;cursor:pointer}.obx .grid button:disabled{background:#cbd5e1;color:#64748b}.obx .grid button.cur{background:#f59e0b}' +
  '.obx .card .bar{height:12px;background:#dbeafe;border-radius:8px;overflow:hidden;margin:6px 0}.obx .card .bar i{display:block;height:100%;background:linear-gradient(90deg,#22c55e,#84cc16)}';

function OBBY(api, o) {
  o = o || {};
  T = window.THREE; R3 = window.RBX3D;
  var E = {}, dead = false;
  if (!document.getElementById('obx-css')) { var stl = document.createElement('style'); stl.id = 'obx-css'; stl.textContent = OBCSS; document.head.appendChild(stl); }
  var root = el('div', 'obx'), isT = ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0;
  if (isT) root.classList.add('touch');
  root.style.zIndex = '2147483000';
  document.body.appendChild(root);
  var hud = el('div', 'obh', null, root), bb = el('div', 'obb', null, root);
  var muted = !!LS('rbx_obby_mute');
  var bMute = el('button', null, muted ? '🔇' : '🔊', bb), bPause = el('button', null, '⏸', bb), bClose = el('button', null, '✖', bb); bPause.setAttribute('data-gp-menu', '1');
  var sb = el('div', 'obsb', null, root);
  var toastE = el('div', 'obt', null, root), flashE = el('div', 'obfl', null, root), stick = el('div', 'obs', null, root);
  var knob = el('i', null, null, stick), jumpB = el('button', 'obj', '⤒', root);
  var MCo = null, mPend = false; try { if (window.RBXM) RBXM.ligar(root, { right: '118px', bottom: '22px', size: 86 }, function () { if (!modal.classList.contains('on')) pl.jb = .15; }); } catch (e) { }   /* 🪙 botão-moeda do hiper pulo, à esquerda do pular */
  el('div', 'obhint', isT ? 'Arraste à esquerda: andar · à direita: girar câmera · botão: pular' : 'WASD/setas: andar · Espaço: pular · Q/E ou arrastar o mouse: câmera · G: gelo · P: plástico · Esc: pausa', root);
  var modal = el('div', 'obm', null, root);
  E.root = root; E.sb = sb; E.isTouch = isT;
  function fail() { var c = el('div', 'card', null, modal); modal.classList.add('on'); el('h2', null, '3D indisponível', c); el('p', null, 'Seu navegador não conseguiu abrir o modo 3D. Atualize a página e tente de novo.', c); var b = el('button', 'btn', 'Voltar', c); b.onclick = function () { if (root.parentNode) root.parentNode.removeChild(root); if (api.onClose) api.onClose(); }; return null; }
  if (!T || !R3 || !R3.shared) return fail();

  /* ---------- som ---------- */
  var AC = null;
  function snd(f, d, type, vol, slide) { if (muted) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); var t = AC.currentTime, os = AC.createOscillator(), g = AC.createGain(); os.type = type || 'square'; os.frequency.setValueAtTime(f, t); if (slide) os.frequency.exponentialRampToValueAtTime(slide, t + d); g.gain.setValueAtTime(vol || .05, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); os.connect(g); g.connect(AC.destination); os.start(t); os.stop(t + d + .02); } catch (e) { } }
  E.snd = snd;
  bMute.onclick = function (e) { e.stopPropagation(); muted = !muted; LS('rbx_obby_mute', muted ? 1 : 0); bMute.textContent = muted ? '🔇' : '🔊'; };
  var tT = 0;
  E.toast = function (s, ms) { toastE.textContent = s; toastE.classList.add('on'); clearTimeout(tT); tT = setTimeout(function () { toastE.classList.remove('on'); }, ms || 1500); };
  E.flash = function (c, a) { flashE.style.transition = 'none'; flashE.style.background = c || '#fff'; flashE.style.opacity = a || .6; void flashE.offsetWidth; flashE.style.transition = 'opacity .45s'; flashE.style.opacity = 0; };
  E.setHud = function (s) { if (hud.textContent !== s) hud.textContent = s; };

  /* ---------- palco 3D (contexto WebGL compartilhado do RobIox) ---------- */
  var vw = root.clientWidth || innerWidth, vh = root.clientHeight || innerHeight, QS = [1, .82, .66, .52], qi = 0, BASE = isT ? 680 : 1000;
  function dims() { var k = Math.min(1, BASE * QS[qi] / Math.max(vw, vh, 1)); return [Math.max(160, Math.round(vw * k)), Math.max(120, Math.round(vh * k))]; }
  var d0 = dims(), s = null;
  try { s = R3.shared(d0[0], d0[1], { bgColor: 0xbfe3ff, fogDensity: o.fogD || .011, fogColor: 0xcfe8ff, fov: o.fov || 62, ambientIntensity: .55, dirIntensity: .85 }); } catch (e) { s = null; }
  if (!s) return fail();
  var sc = s.scene, cam = s.camera, ren = s.renderer, cv = ren.domElement, sunCS = s.sun.castShadow, shm = ren.shadowMap.enabled;
  s.sun.castShadow = false; ren.shadowMap.enabled = false; s.sun.position.set(30, 60, 20);
  var hemi = new T.HemisphereLight(0xdff1ff, 0x6b7a99, .45); sc.add(hemi); E.hemi = hemi;
  cam.near = .1; cam.far = 900; cam.fov = o.fov || 62;
  cv.classList.add('obc'); root.insertBefore(cv, root.firstChild);
  function applySize() { var d = dims(); ren.setSize(d[0], d[1], false); cam.aspect = d[0] / d[1]; cam.updateProjectionMatrix(); }
  applySize();
  function onRs() { vw = root.clientWidth || innerWidth; vh = root.clientHeight || innerHeight; applySize(); }
  window.addEventListener('resize', onRs);
  E.sc = sc; E.T = T; E.cam = cam;

  /* ---------- recursos (cache + descarte) ---------- */
  var GC = {}, TX = {}, MC = {}, DSP = [], LD = [];
  function col(h) { return new T.Color(h).convertSRGBToLinear(); }
  function geo(k, f) { return GC[k] || (GC[k] = f()); }
  function cvTex(k, w, h, f, rep) { if (TX[k]) return TX[k]; var c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return (TX[k] = t); }
  function tile() { return cvTex('tile', 64, 64, function (g, w, h) { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.07)'; for (var i = 0; i < 30; i++) g.fillRect(Math.random() * w, Math.random() * h, 3, 3); g.strokeStyle = 'rgba(0,0,0,.30)'; g.lineWidth = 5; g.strokeRect(2.5, 2.5, w - 5, h - 5); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2; g.strokeRect(8, 8, w - 16, h - 16); }); }
  function lam(c, opt) { opt = opt || {}; var k = c + '|' + (opt.em == null ? '' : opt.em) + '|' + (opt.op == null ? '' : opt.op) + '|' + (opt.nm ? 1 : 0); if (MC[k] && !opt.own) return MC[k]; var m = new T.MeshLambertMaterial({ color: col(c), map: opt.nm ? null : tile() }); if (opt.em != null) m.emissive = col(opt.em); if (opt.op != null) { m.transparent = true; m.opacity = opt.op; } if (opt.own) { LD.push(m); return m; } return (MC[k] = m); }
  function basic(c, op, add, lvl) { var m = new T.MeshBasicMaterial({ color: col(c), transparent: op != null && op < 1, opacity: op == null ? 1 : op, depthWrite: !(op != null && op < 1), side: T.DoubleSide }); if (add) m.blending = T.AdditiveBlending; (lvl ? LD : DSP).push(m); return m; }
  E.col = col; E.geo = geo; E.cvTex = cvTex; E.lam = lam; E.basic = basic;
  var LG = new T.Group(); sc.add(LG);
  E.add = function (obj) { LG.add(obj); return obj; };
  E.own = function (x) { LD.push(x); return x; };
  function UB() { return geo('ub', function () { return new T.BoxGeometry(1, 1, 1); }); }
  function UC() { return geo('uc', function () { return new T.CylinderGeometry(.5, .46, 1, 28); }); }
  E.box = function (w, h, d, m, x, y, z, yaw) { var me = new T.Mesh(UB(), m); me.scale.set(w, h, d); me.position.set(x, y, z); me.rotation.y = yaw || 0; LG.add(me); return me; };

  /* ---------- céu, nuvens, estrelas, mar de nuvens ---------- */
  var skyG = new T.SphereGeometry(420, 24, 16), skyC = new Float32Array(skyG.attributes.position.count * 3);
  skyG.setAttribute('color', new T.BufferAttribute(skyC, 3));
  var sky = new T.Mesh(skyG, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false }));
  sky.renderOrder = -10; sc.add(sky); DSP.push(sky.material, skyG);
  var cT = new T.Color(), cB = new T.Color(), cX = new T.Color();
  E.setSky = function (top, bot, fog, fd) {
    cT.set(top).convertSRGBToLinear(); cB.set(bot).convertSRGBToLinear();
    var pa = skyG.attributes.position;
    for (var i = 0; i < pa.count; i++) { var y = pa.getY(i) / 420, k = cl((y + .08) / .9, 0, 1); cX.copy(cB).lerp(cT, Math.pow(k, .7)); skyC[i * 3] = cX.r; skyC[i * 3 + 1] = cX.g; skyC[i * 3 + 2] = cX.b; }
    skyG.attributes.color.needsUpdate = true;
    if (!sc.fog) sc.fog = new T.FogExp2(0xffffff, .01);
    sc.fog.color.set(fog != null ? fog : bot).convertSRGBToLinear(); if (fd) { sc.fog.density = fd; E._fd = fd; E._fdSet = 1; }
    sc.background = new T.Color(bot).convertSRGBToLinear(); hemi.color.set(top);
  };
  var stars = null;
  E.stars = function (on) {
    if (on && !stars) { var n = 420, pos = new Float32Array(n * 3); for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, y = .06 + .94 * Math.random(), r = Math.sqrt(1 - y * y); pos[i * 3] = Math.cos(a) * r * 400; pos[i * 3 + 1] = y * 400; pos[i * 3 + 2] = Math.sin(a) * r * 400; } var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); var m = new T.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, fog: false, transparent: true, opacity: .9 }); stars = new T.Points(g, m); sc.add(stars); DSP.push(g, m); }
    if (stars) stars.visible = !!on;
  };
  function cloudTex() { return cvTex('cloud', 128, 64, function (g, w, h) { for (var i = 0; i < 16; i++) { var x = 22 + Math.random() * (w - 44), y = h * .56 + (Math.random() - .5) * h * .28, r = 11 + Math.random() * 15, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.6, 'rgba(255,255,255,.65)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }); }
  E.cloud = function (x, y, z, sz, op, tint, lvl) { var m = new T.SpriteMaterial({ map: cloudTex(), transparent: true, opacity: op || .9, depthWrite: false, color: tint != null ? tint : 0xffffff }); var sp = new T.Sprite(m); sp.position.set(x, y, z); sp.scale.set(sz * 2, sz, 1); (lvl ? LG : sc).add(sp); (lvl ? LD : DSP).push(m); return sp; };
  var seaT = null, seaM = null;
  E.sea = function (y, tint) {
    seaT = cvTex('sea', 256, 256, function (g, w, h) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (var i = 0; i < 70; i++) { var x = Math.random() * w, yy = Math.random() * h, r = 10 + Math.random() * 32, gr = g.createRadialGradient(x, yy, 0, x, yy, r); gr.addColorStop(0, 'rgba(170,195,230,.5)'); gr.addColorStop(1, 'rgba(170,195,230,0)'); g.fillStyle = gr; for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) { g.beginPath(); g.arc(x + a * w, yy + b * h, r, 0, 7); g.fill(); } } }, true);
    seaT.repeat.set(30, 30);
    seaM = new T.MeshBasicMaterial({ map: seaT, color: col(tint || 0xffffff) }); var g = new T.PlaneGeometry(1600, 1600); g.rotateX(-Math.PI / 2);
    var me = new T.Mesh(g, seaM); me.position.y = y; sc.add(me); DSP.push(seaM, g); E.seaMesh = me; return me;
  };
  E.label = function (txt, x, y, z, sz, bg, fg) {
    var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 256; c.height = 128;
    g.fillStyle = bg || 'rgba(15,35,90,.85)'; rr(g, 6, 14, 244, 100, 26); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke();
    g.fillStyle = fg || '#fff'; g.font = '900 ' + (txt.length > 7 ? 40 : 58) + 'px Nunito,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 128, 66);
    var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; var m = new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false });
    var sp = new T.Sprite(m); sp.scale.set((sz || 2) * 2, (sz || 2), 1); sp.position.set(x, y, z); LG.add(sp); LD.push(m, t); return sp;
  };
  /* 🏷️ etiqueta ESTAMPADA na plataforma (plana, deitada sobre o topo, sem flutuar); o texto lê-se de fora para dentro da torre */
  E.stamp = function (txt, x, y, z, sz, bg, fg, yaw) {
    var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 256; c.height = 128;
    g.fillStyle = bg || 'rgba(15,35,90,.85)'; rr(g, 6, 14, 244, 100, 26); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke();
    g.fillStyle = fg || '#fff'; g.font = '900 ' + (txt.length > 12 ? 26 : txt.length > 7 ? 38 : 58) + 'px Nunito,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 128, 66);
    var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; var m = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    var me = new T.Mesh(E.geo('stampPl', function () { return new T.PlaneGeometry(1, 1); }), m); me.rotation.order = 'YXZ'; me.rotation.set(-Math.PI / 2, yaw == null ? Math.PI / 2 - Math.atan2(z, x) : yaw, 0);
    me.scale.set((sz || 2) * 2, (sz || 2), 1); me.position.set(x, y + .04, z); LG.add(me); LD.push(m, t); return me;
  };
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  E.rr = rr;

  /* ---------- avatar (cores do RobIox) ---------- */
  function mkAvatar(c, ghost) {
    var g = new T.Group(), ms = function (h) { var m = new T.MeshLambertMaterial({ color: col(h) }); if (ghost) { m.transparent = true; m.opacity = .4; m.depthWrite = false; } DSP.push(m); return m; };
    var sk = ms(c.skin || '#ffdbac'), sh = ms(c.shirt || '#e91e63'), pa = ms(c.pants || '#3f51b5'), ha = ms(c.hair || '#4a2c11'), bk = ms('#111827');
    function bx(w, h, d, m, x, y, z, par) { var me = new T.Mesh(UB(), m); me.scale.set(w, h, d); me.position.set(x, y, z); (par || g).add(me); return me; }
    function limb(x, y, w, h, m, m2) { var p = new T.Group(); p.position.set(x, y, 0); g.add(p); bx(w, h, w, m, 0, -h / 2, 0, p); if (m2) bx(w * .92, .18, w * .92, m2, 0, -h - .06, 0, p); return p; }
    var lL = limb(-.2, .82, .34, .8, pa), rL = limb(.2, .82, .34, .8, pa);
    bx(.84, .86, .46, sh, 0, 1.24, 0);
    var lA = limb(-.58, 1.62, .28, .72, sh, sk), rA = limb(.58, 1.62, .28, .72, sh, sk);
    var head = new T.Group(); head.position.y = 1.68; g.add(head);
    bx(.62, .62, .6, sk, 0, .33, 0, head); bx(.68, .18, .66, ha, 0, .68, 0, head); bx(.68, .42, .14, ha, 0, .45, -.28, head);
    bx(.09, .13, .04, bk, -.14, .36, .31, head); bx(.09, .13, .04, bk, .14, .36, .31, head); bx(.24, .05, .04, bk, 0, .2, .31, head);
    g.userData = { lL: lL, rL: rL, lA: lA, rA: rA, wp: 0 }; g.scale.setScalar(.76); return g;
  }
  function animAv(av, sp, onG, dt) {
    var u = av.userData;
    if (onG) { u.wp += dt * sp * 1.9; var a = Math.sin(u.wp) * Math.min(1, sp / 5) * .9; u.lL.rotation.x = a; u.rL.rotation.x = -a; u.lA.rotation.x = -a * .8; u.rA.rotation.x = a * .8; u.lA.rotation.z = 0; u.rA.rotation.z = 0; }
    else { u.lL.rotation.x = .45; u.rL.rotation.x = -.35; u.lA.rotation.x = -2.5; u.rA.rotation.x = -2.5; u.lA.rotation.z = -.25; u.rA.rotation.z = .25; }
  }
  E.mkAvatar = mkAvatar; E.animAv = animAv;
  var PR = .36, PH = 1.85, G = 32, JV = 11.5, SPD = o.speed || 6.8;
  E.JV = JV;
  var pl = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, gr: false, gnd: null, coy: 0, jb: 0, face: 0, inv: 0 }; E.pl = pl;
  var av = mkAvatar(api.avatarColors || {}); sc.add(av);
  /* ❄️ HOMEM DE GELO (tecla G, 1 min, imune à lava) e 🛡️ HOMEM DE PLÁSTICO (tecla P, 1 min, imune ao raio): moedinhas azuis/laranja nas plataformas */
  var PW = { gelo: { n: 0, t: 0, ic: '❄️', nm: 'Gelo', k: 'G', cor: '#22d3ee', aura: 0x67e8f9 }, plast: { n: 0, t: 0, ic: '🛡️', nm: 'Plástico', k: 'P', cor: '#fb923c', aura: 0xfde68a }, astro: { n: 0, t: 0, ic: '🧑‍🚀', nm: 'Astronauta', k: 'F', cor: '#a78bfa', aura: 0xddd6fe }, anti: { n: 0, t: 0, dur: 10, ic: '🚀', nm: 'Jetpack', k: 'T', cor: '#fbbf24', aura: 0xfde68a } }, PWI = ['gelo', 'plast', 'astro', 'anti'], pwHud = {}, pwAura = null, spaceMode = false;
  /* ➕ moedinhas extras (podem ser usadas junto com as outras): pulo duplo, paraquedas, tempo lento, escudo de vida, fantasma, ímã, dica e pular pergunta */
  PW.dpulo = { n: 0, t: 0, dur: 60, ic: '🦘', nm: 'Pulo duplo', k: 'B', cor: '#4ade80', aura: 0x86efac, msg: 'Aperte B: segundo pulo no ar por 1 minuto' };
  PW.para = { n: 0, t: 0, dur: 60, ic: '🪂', nm: 'Paraquedas', k: 'N', cor: '#38bdf8', aura: 0xbae6fd, msg: 'Aperte N: queda lenta e suave por 1 minuto' };
  PW.tempo = { n: 0, t: 0, dur: 15, ic: '⏸️', nm: 'Tempo lento', k: 'Z', cor: '#c4b5fd', aura: 0xddd6fe, msg: 'Aperte Z: obstáculos em câmera lenta por 15 segundos' };
  PW.esc = { n: 0, t: 0, auto: 1, ic: '💖', nm: 'Escudo de vida', k: '♥', cor: '#fb7185', aura: 0xfecdd3, msg: 'Guarda UMA morte: liga sozinho quando você ia morrer' };
  PW.fant = { n: 0, t: 0, dur: 60, ic: '👻', nm: 'Fantasma', k: 'L', cor: '#e2e8f0', aura: 0xf1f5f9, msg: 'Aperte L: atravessa raios e barras giratórias por 1 minuto' };
  PW.ima = { n: 0, t: 0, dur: 60, ic: '🧲', nm: 'Ímã', k: 'I', cor: '#f87171', aura: 0xfecaca, msg: 'Aperte I: atrai as moedas por perto por 1 minuto' };
  PW.dica = { n: 0, t: 0, auto: 1, ic: '🎯', nm: 'Dica', k: '?', cor: '#facc15', aura: 0xfef08a, msg: 'Aparece na pergunta: apaga uma resposta errada (uso único)' };
  PW.pular = { n: 0, t: 0, auto: 1, ic: '⏭️', nm: 'Pular pergunta', k: '»', cor: '#a3e635', aura: 0xd9f99d, msg: 'Aparece na pergunta de checkpoint: pula UMA vez (só uma vez por aluno)' };
  /* ➕➕ 12 moedinhas novas */
  PW.tramp = { n: 0, t: 0, dur: 45, ic: '🟠', nm: 'Trampolim', k: 'U', cor: '#fb923c', aura: 0xfed7aa, msg: 'Aperte U: todo pulo fica 1,5× mais alto por 45 segundos' };
  PW.tele = { n: 0, t: 0, inst: 1, ic: '🌀', nm: 'Teletransporte', k: 'Y', cor: '#a78bfa', aura: 0xddd6fe, msg: 'Aperte Y: salta até 3 andares para cima (para antes do checkpoint com pergunta)' };
  PW.mapa = { n: 0, t: 0, dur: 60, ic: '🗺️', nm: 'Mapa', k: 'V', cor: '#34d399', aura: 0xa7f3d0, msg: 'Aperte V: mostra a barra da torre com seu andar e os checkpoints por 1 minuto' };
  PW.asas = { n: 0, t: 0, dur: 60, ic: '🪽', nm: 'Asas', k: 'O', cor: '#f9a8d4', aura: 0xfbcfe8, msg: 'Aperte O: no ar, segure PULO para planar para a frente por 1 minuto' };
  PW.gato = { n: 0, t: 0, dur: 60, ic: '🐱', nm: 'Pé de gato', k: 'K', cor: '#fbbf24', aura: 0xfde68a, msg: 'Aperte K: você ainda pula mesmo depois de sair da borda, por 1 minuto' };
  PW.bolha = { n: 0, t: 0, dur: 20, ic: '🫧', nm: 'Bolha de segurança', k: 'R', cor: '#67e8f9', aura: 0xcffafe, msg: 'Aperte R: imune a lava, raio e barras por 20 segundos (queda ainda conta)' };
  PW.raio = { n: 0, t: 0, dur: 30, ic: '⚡', nm: 'Raio', k: 'X', cor: '#fde047', aura: 0xfef9c3, msg: 'Aperte X: corre 1,6× mais rápido por 30 segundos' };
  PW.anc = { n: 0, t: 0, auto: 1, ic: '⚓', nm: 'Âncora', k: '↓', cor: '#94a3b8', aura: 0xcbd5e1, msg: 'Liga sozinha: se você cair, volta para a última plataforma onde pisou (e não para o checkpoint)' };
  PW.meio = { n: 0, t: 0, auto: 1, ic: '✂️', nm: '50/50', k: '½', cor: '#f472b6', aura: 0xfbcfe8, msg: 'Aparece na pergunta: deixa só duas respostas (uso único)' };
  PW.segunda = { n: 0, t: 0, auto: 1, ic: '🔁', nm: 'Segunda chance', k: '↺', cor: '#4ade80', aura: 0xbbf7d0, msg: 'Aparece na pergunta: errou? tem mais uma tentativa sem penalidade (uso único)' };
  PW.tmais = { n: 0, t: 0, auto: 1, ic: '⏱️', nm: 'Tempo extra', k: '−', cor: '#38bdf8', aura: 0xbae6fd, onGet: function () { if (E.timeBonus) { E.timeBonus(15); E.toast && E.toast('⏱️ Tempo extra! −15 s no seu cronômetro', 1800); } else E.toast && E.toast('⏱️ Tempo extra! (aqui não há cronômetro)', 1500); } };
  PW.pres = { n: 0, t: 0, auto: 1, ic: '🎁', nm: 'Presente', k: '?', cor: '#f43f5e', aura: 0xfecdd3, onGet: function () { var L = ['dpulo', 'para', 'tempo', 'esc', 'fant', 'ima', 'dica', 'tramp', 'asas', 'gato', 'bolha', 'raio', 'anc', 'meio', 'segunda'].filter(function (j) { return PW[j]; }), j = L[Math.floor(Math.random() * L.length)]; if (j === 'pular') j = 'dica'; PW[j].n++; E.toast && E.toast('🎁 Presente! Veio uma moeda: ' + PW[j].ic + ' ' + PW[j].nm + (PW[j].k.length === 1 && !PW[j].auto ? ' (' + PW[j].k + ')' : ''), 2400); } };
  PW.tele.fn = function () { return E.teleFn ? E.teleFn() : false; };
  var PWX = ['dpulo', 'para', 'tempo', 'esc', 'fant', 'ima', 'dica', 'pular', 'tramp', 'tele', 'mapa', 'asas', 'gato', 'bolha', 'raio', 'anc', 'meio', 'segunda', 'tmais', 'pres'], PWA = PWI.concat(PWX);
  var pularKey = 'rbx_pular_' + (String(window.RBX_LOGIN || '') || 'anon');
  function pularUsado() { try { return localStorage.getItem(pularKey) === '1'; } catch (e) { return false; } }
  E.pularUsado = pularUsado; E.PW = PW;
  function astroOn() { return PW.astro.t > 0 || spaceMode; }
  (function () {
    var box = document.createElement('div'); box.style.cssText = 'position:absolute;right:214px;bottom:22px;z-index:8;display:flex;flex-direction:column;gap:6px;pointer-events:none;font:800 13px system-ui,Arial';
    PWA.forEach(function (id) {
      var d = PW[id], b = document.createElement('div'); b.style.cssText = 'display:flex;align-items:center;gap:7px;background:rgba(15,23,42,.8);color:#fff;border-radius:12px;padding:5px 10px;border:2px solid ' + d.cor + ';min-width:150px;transition:opacity .2s;pointer-events:auto;cursor:pointer' + (PWX.indexOf(id) >= 0 ? ';display:none' : '');
      b.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); E.power(id); });   /* no celular: toque na linha liga o poder */
      b.innerHTML = '<span style="font:900 15px system-ui;background:' + d.cor + ';color:#0f172a;border-radius:6px;padding:1px 7px">' + d.k + '</span><span>' + d.ic + ' ' + d.nm + '</span><b style="margin-left:auto;font:900 14px system-ui">×0</b>';
      box.appendChild(b); pwHud[id] = b;
    });
    root.appendChild(box);
  })();
  function pwPinta() {
    PWA.forEach(function (id) {
      var d = PW[id], b = pwHud[id], on = d.t > 0 || (d.act || 0) > 0 || (id === 'astro' && spaceMode), bk = d.bank || 0; if (PWX.indexOf(id) >= 0) b.style.display = (on || d.n > 0) ? 'flex' : 'none'; b.style.opacity = (on || d.n > 0 || bk > 0) ? '1' : '.55'; b.style.background = on ? d.cor : 'rgba(15,23,42,.8)'; b.style.color = on ? '#0f172a' : '#fff';
      b.lastChild.textContent = on ? (id === 'astro' && spaceMode ? '∞' : Math.ceil(d.t > 0 ? d.t : bk) + 's') : '×' + d.n + (bk > 0 ? ' +' + Math.ceil(bk) + 's' : '');
    });
  }
  E.power = function (id, ok) {
    var d = PW[id]; if (!d || dead) return;
    if (d.t > 0) { E.toast && E.toast(d.ic + ' ' + d.nm + ' já está ativo!', 900); return; }
    if (spaceMode) { E.toast && E.toast('Você já está vestido de astronauta no espaço 🧑‍🚀', 1200); return; }
    if (d.auto) { E.toast && E.toast(d.ic + ' ' + d.nm + ' (' + d.n + '): ' + d.msg, 2400); return; }   /* escudo, dica e pular são automáticos */
    var ot = null; if (PWI.indexOf(id) >= 0) PWI.forEach(function (j) { if (j !== id && PW[j].t > 0) ot = PW[j]; }); if (ot) { E.toast && E.toast('Só dá para ser um de cada vez: espere acabar o ' + ot.nm + ' (' + Math.ceil(ot.t) + 's)', 1600); return; }
    if (d.n <= 0) { E.toast && E.toast('Pegue uma moedinha ' + (id === 'gelo' ? 'azul ❄️' : id === 'plast' ? 'laranja 🛡️' : id === 'anti' ? 'amarela 🚀' : id === 'astro' ? 'roxa 🧑‍🚀' : d.ic) + ' para ativar (' + d.k + ')', 1400); return; }
    if (!ok && E.pwQuiz) { E.pwQuiz(d, function (good) { if (good) E.power(id, true); else { d.n--; pwPinta(); E.toast && E.toast(d.ic + " Errou! A moeda foi perdida", 1800); } }); return; }   /* só usa o poder quem acerta uma pergunta */
    if (d.inst) { if (d.fn && d.fn()) { d.n--; pwPinta(); } return; }   /* teletransporte: gasta só se funcionou */
    d.n--; d.t = d.dur || (id === 'astro' ? 30 : 60); pwPinta(); E.toast && E.toast(PWX.indexOf(id) >= 0 ? d.ic + ' ' + d.nm + '! ' + d.msg : id === 'anti' ? '🚀 Jetpack por 10 segundos! Segure ESPAÇO para subir, ↓ (ou X do controle) para descer, solte para flutuar' : id === 'astro' ? '🧑‍🚀 Astronauta por 30 segundos! Segure ESPAÇO para o jetpack (vácuo: devagar e flutuando)' : d.ic + ' Homem de ' + d.nm + ' por 1 minuto! ' + (id === 'gelo' ? 'Livre da lava.' : 'Livre do raio.'), 2200);
    if (PWI.indexOf(id) >= 0) pwSkin(id === 'astro' ? 'astro' : id);
  };
  /* corpo todo de uma cor lisa (sem textura): gelo = azul gelo, plástico = branco */
  var pwMat = {}, pwNow = null;
  function pwSkin(id) {
    if (pwNow === id) return; pwNow = id;
    if (id && id !== 'anti' && !pwMat[id]) pwMat[id] =new T.MeshLambertMaterial(id === 'gelo' ? { color: 0x1e90ff, emissive: 0x0a4a9a } : id === 'astro' ? { color: 0xf1f5f9, emissive: 0xc4ccd8 } : id === 'anti' ? { color: 0xe879f9, emissive: 0x86198f } : { color: 0xffffff, emissive: 0xd8d8d8 });
    av.traverse(function (o) { if (!o.isMesh || o.userData.keep) return; if (!o.userData.orig) o.userData.orig = o.material; o.material = (id && pwMat[id]) ? pwMat[id] : o.userData.orig; });
    if ((id === 'astro' || id === 'anti') && !astroGear) {   /* capacete de vidro + mochila jetpack laranja + chama */
      astroGear = new T.Group();
      var hel = new T.Mesh(new T.SphereGeometry(.56, 16, 12), new T.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: .35, depthWrite: false })); hel.position.set(0, 2.0, 0); hel.userData.keep = true; astroGear.add(hel); astroGear.userData.hel = hel;
      var bp = new T.Mesh(new T.BoxGeometry(.62, .85, .3), new T.MeshLambertMaterial({ color: 0xf97316, emissive: 0x7c2d12 })); bp.position.set(0, 1.3, -.4); bp.userData.keep = true; astroGear.add(bp);
      astroFlame = new T.Mesh(new T.ConeGeometry(.18, .7, 8), new T.MeshBasicMaterial({ color: 0xfbbf24 })); astroFlame.rotation.x = Math.PI; astroFlame.position.set(0, .55, -.4); astroFlame.userData.keep = true; astroFlame.visible = false; astroGear.add(astroFlame);
      av.add(astroGear);
    }
    if (astroGear) { astroGear.visible = id === 'astro' || id === 'anti'; astroGear.userData.hel.visible = id === 'astro'; }   /* jetpack: só a mochila e a chama, sem capacete nem cor */
    if (fantNow) fantVis(true);
  }
  var astroGear = null, astroFlame = null;
  function pwAct(id) { var d = PW[id]; return d.t > 0 || (d.act || 0) > 0; }
  /* 🛡️ proteção AUTOMÁTICA: ao pisar na lava (gelo) ou levar o raio (plástico) com moeda guardada, o poder liga sozinho e só gasta segundos enquanto o aluno está exposto */
  function pwGuard(why) {
    if ((why === 'zap' || why === 'bar') && pwAct('fant')) return true;   /* 👻 fantasma atravessa raios e barras giratórias */
    if (why !== 'fall' && pwAct('bolha')) return true;   /* 🫧 bolha: imune a tudo menos queda */
    if (pwGuard0(why)) return true;
    if (why === 'fall' && PW.anc.n > 0 && pl.safe && !dead) {   /* ⚓ âncora: volta para a última plataforma onde pisou */
      PW.anc.n--; pwPinta(); pl.x = pl.safe.x; pl.y = pl.safe.y + .1; pl.z = pl.safe.z; pl.vx = pl.vy = pl.vz = 0; pl.gr = false; pl.gnd = null; pl.inv = 1.2; snapCam = true; E.flash('#cbd5e1', .4); E.snd(520, .25, 'triangle', .06, 900); E.burst(pl.x, pl.y + 1, pl.z, 0x94a3b8, 14); E.toast && E.toast('⚓ A âncora te trouxe de volta!' + (PW.anc.n > 0 ? ' (restam ' + PW.anc.n + ')' : ''), 1800); return true;
    }
    var de = PW.esc;   /* 💖 escudo de vida: guarda UMA morte (queda = volta ao checkpoint, o resto = segue de onde está) */
    if (de.n > 0 && !dead) { de.n--; pwPinta(); E.flash('#fecdd3', .45); E.snd(660, .25, 'triangle', .06, 1200); E.burst(pl.x, pl.y + 1, pl.z, 0xfb7185, 16); E.toast && E.toast('💖 O escudo de vida salvou você!' + (de.n > 0 ? ' (restam ' + de.n + ')' : ''), 1800); if (why === 'fall') E.respawn(); else pl.inv = 1.5; return true; }
    return false;
  }
  function pwGuard0(why) {
    if (why === 'fall') return pwAct('anti');   /* flutuando com antigravidade não morre na queda */
    var id = why === 'lava' ? 'gelo' : why === 'zap' ? 'plast' : null; if (!id) return false;
    var d = PW[id], other = id === 'gelo' ? 'plast' : 'gelo';
    if (d.t > 0) return true;
    if (pwAct(other) || astroOn()) return false;   /* só um poder de cada vez */
    if ((d.bank || 0) <= 0) { if (d.n <= 0) return false; d.n--; d.bank = 60; E.toast && E.toast(d.ic + ' Moeda ativada sozinha: ' + (id === 'gelo' ? 'Homem de Gelo, livre da lava!' : 'Homem de Plástico, livre do raio!'), 1800); }
    d.act = 1.2; pwPinta(); return true;
  }
  /* 🪂 ANTIGRAVIDADE automática: quando o aluno está prestes a cair (abaixo do último checkpoint), a moeda liga sozinha e ele flutua de volta para cima; só gasta segundos enquanto flutua */
  function pwFall() {
    var d = PW.anti; if (astroOn() || dead || dying > 0) return;
    if (!pl.gr && pl.vy < -4 && E.padY != null && pl.y < E.padY - 1.5 && !pwAct('anti')) { if ((d.bank || 0) <= 0) { if (d.n <= 0) return; d.n--; d.bank = 10; E.toast && E.toast('🚀 Jetpack ligou sozinho! Ele te leva de volta para a plataforma', 2000); } d.act = .5; pwPinta(); }
    else if (pwAct('anti') && !pl.gr && (d.bank || 0) > 0) d.act = .5;   /* só gasta o banco automático; o modo manual (T) usa o próprio cronômetro */
  }
  E.powerStep = function (dt) {
    var on = false; PWA.forEach(function (id) { var d = PW[id]; if (d.t > 0) { d.t -= dt; on = true; if (d.t <= 0) { d.t = 0; E.toast && E.toast(d.ic + ' Acabou o efeito do ' + d.nm, 1200); } } if ((d.act || 0) > 0) { d.act -= dt; d.bank -= dt; on = true; if (d.bank <= 0) { d.bank = 0; d.act = 0; E.toast && E.toast(d.ic + ' Acabaram os segundos do ' + d.nm, 1200); } } });
    if (on || pwNow) pwPinta();
    pwSkin(astroOn() ? 'astro' : pwAct('gelo') ? 'gelo' : pwAct('plast') ? 'plast' : pwAct('anti') ? 'anti' : null);
    if (astroFlame) astroFlame.visible = (astroOn() || pwAct('anti')) && (jHeld || E._thrust);
    var fq = pwAct('fant'); if (fq !== fantNow) { fantNow = fq; fantVis(fq); }   /* fantasma: corpo meio transparente */
    if (pwAct('para') && !paraMesh) { paraMesh = new T.Mesh(new T.SphereGeometry(1.25, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshLambertMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, side: T.DoubleSide })); paraMesh.position.set(0, 3.2, 0); paraMesh.userData.keep = true; av.add(paraMesh); }
    if (paraMesh) paraMesh.visible = pwAct('para') && !pl.gr && pl.vy < -1.5;
    pwExtra(dt);
  };
  var bubM = null, wingM = null, mapEl = null, mapFL = -1, rzT = 0, safeT = 0;
  function pwExtra(dt) {
    if (pl.ajT > 0) pl.ajT -= dt;
    if (pl.gr && pl.gnd && !pl.gnd.haz && !dead && dying <= 0) { safeT += dt; if (safeT > .35) pl.safe = { x: pl.x, y: pl.y, z: pl.z }; } else if (!pl.gr) safeT = 0;   /* ⚓ lembra a última plataforma segura */
    var bb = pwAct('bolha');
    if (bb && !bubM) { bubM = new T.Mesh(new T.SphereGeometry(1.35, 18, 12), new T.MeshLambertMaterial({ color: 0x67e8f9, emissive: 0x0e7490, transparent: true, opacity: .28, depthWrite: false })); bubM.position.set(0, 1.0, 0); bubM.userData.keep = true; av.add(bubM); }
    if (bubM) bubM.visible = bb;
    var wa = pwAct('asas');
    if (wa && !wingM) { wingM = new T.Group(); [-1, 1].forEach(function (sd) { var w = new T.Mesh(new T.BoxGeometry(1.1, .06, .5), new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0xf9a8d4 })); w.position.set(sd * .75, 1.45, -.35); w.rotation.z = sd * -.35; w.userData.keep = true; wingM.add(w); }); av.add(wingM); }
    if (wingM) { wingM.visible = wa; if (wa) wingM.rotation.z = Math.sin(gt * (pl.gr ? 3 : 12)) * .08; }
    if (pwAct('raio') && (Math.abs(pl.vx) + Math.abs(pl.vz)) > 3 && (rzT -= dt) <= 0) { rzT = .07; E.burst(pl.x, pl.y + .4, pl.z, 0xfde047, 2); }
    var mp = pwAct('mapa') && E.mapData ? E.mapData() : null;
    if (!mp) { if (mapEl) mapEl.style.display = 'none'; return; }
    if (!mapEl) { mapEl = document.createElement('div'); mapEl.style.cssText = 'position:absolute;left:12px;top:96px;bottom:96px;width:30px;z-index:8;background:rgba(15,23,42,.75);border:2px solid #34d399;border-radius:12px;pointer-events:none;font:800 11px system-ui'; root.appendChild(mapEl); }
    if (mapFL !== mp.FL) {
      mapFL = mp.FL; var h = '<div style="position:absolute;left:0;right:0;top:-20px;text-align:center;font-size:14px">🗺️</div>';
      for (var q = mp.CP; q < mp.FL; q += mp.CP) h += '<div style="position:absolute;left:3px;right:3px;bottom:' + (q / mp.FL * 100) + '%;height:2px;background:#fbbf24"></div>';
      h += '<div style="position:absolute;left:0;right:0;top:-1px;text-align:center;color:#fbbf24;transform:translateY(-100%)">🏁</div><div class="mk" style="position:absolute;left:-4px;width:34px;height:14px;margin-bottom:-7px;background:#34d399;color:#0f172a;border-radius:7px;text-align:center;line-height:14px;font-weight:900"></div>';
      mapEl.innerHTML = h;
    }
    mapEl.style.display = 'block'; var mk = mapEl.querySelector('.mk'); mk.style.bottom = Math.max(0, Math.min(100, mp.f / mp.FL * 100)) + '%'; mk.textContent = Math.max(0, Math.floor(mp.f));
  }
  var fantNow = false, paraMesh = null;
  function fantVis(on) { av.traverse(function (o) { if (!o.isMesh || o.userData.keep || !o.material) return; (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { m.transparent = true; m.opacity = on ? .4 : 1; m.depthWrite = !on; m.needsUpdate = true; }); }); }
  E.powerReset = function () { PWA.forEach(function (j) { PW[j].n = PW[j].t = PW[j].bank = PW[j].act = 0; }); spaceMode = false; pwSkin(null); pwPinta(); };
  E.isSpace = function () { return spaceMode; };
  E.spaceOn = function () { spaceMode = true; pwSkin('astro'); pwPinta(); };
  E.powerOn = function (id) { return pwAct(id); };
  E.trig = function (t) { TR.push(t); return t; };
  /* queda pelo lado de fora: so morre depois de cair ~8 andares abaixo da plataforma (da para ver bastante coisa) */
  E.setKill = function (padY) { E.padY = padY; E.killY = Math.max(-4, padY - 4 - 8 * 3.6); };
  E.pcoin = function (x, y, z, id) {   /* moedinha de poder: disco colorido com a letra da tecla */
    var d = PW[id], cv = document.createElement('canvas'); cv.width = cv.height = 128; var g = cv.getContext('2d');
    g.fillStyle = d.cor; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#fff'; g.stroke();
    g.fillStyle = '#0f172a'; g.font = '900 78px system-ui,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(d.k, 64, 70);
    var tx = new T.CanvasTexture(cv), mt = new T.MeshLambertMaterial({ map: tx, emissive: d.aura, emissiveIntensity: .35 }), edge = new T.MeshLambertMaterial({ color: d.cor, emissive: d.aura });
    var ge = new T.CylinderGeometry(.6, .6, .16, 20); ge.rotateX(Math.PI / 2); LD.push(ge, tx, mt, edge);
    var m = new T.Mesh(ge, [edge, mt, mt]); m.position.set(x, y, z); LG.add(m); var c = { m: m, x: x, y: y, z: z, got: false, pw: id }; CO.push(c); return c;
  };
  var blobT = cvTex('blob', 64, 64, function (g) { var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  var blobG = new T.PlaneGeometry(1.3, 1.3); blobG.rotateX(-Math.PI / 2);
  var blobM = new T.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false }); DSP.push(blobG, blobM);
  var blob = new T.Mesh(blobG, blobM); sc.add(blob);

  /* ---------- partículas ---------- */
  var PT = [];
  (function () { for (var i = 0; i < 40; i++) { var m = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true }); DSP.push(m); var me = new T.Mesh(UB(), m); me.scale.setScalar(.2); me.visible = false; sc.add(me); PT.push({ m: me, vx: 0, vy: 0, vz: 0, t: 0 }); } })();
  E.burst = function (x, y, z, c, n) { for (var i = 0, j = 0; i < PT.length && j < (n || 12); i++) { var q = PT[i]; if (q.t > 0) continue; j++; q.t = .7 + Math.random() * .4; q.m.position.set(x, y, z); q.m.material.color.set(Array.isArray(c) ? c[j % c.length] : c); q.vx = (Math.random() - .5) * 8; q.vy = Math.random() * 7 + 2; q.vz = (Math.random() - .5) * 8; q.m.visible = true; } };

  /* ---------- plataformas, perigos, moedas, gatilhos ---------- */
  var P = [], HZ = [], CO = [], TR = []; E.getCO = function () { return CO; };
  E.camA = null; function camAng() { return E.camA != null ? E.camA : Math.atan2(E.camH, E.camD); }
  function camTilt(d) { E.camA = Math.max(-1.5, Math.min(1.5, camAng() + d)); }
  E.P = P; E.killY = -40; E.coins = 0; E.deaths = 0; E.camD = 6.8; E.camH = 3.1;
  E.plat = function (q) {
    var h = q.h || .8, w = q.w || 3, dd = q.d || 3, p = { x: q.x, y: q.y - h / 2, z: q.z, hw: w / 2, hh: h / 2, hd: dd / 2, yaw: q.yaw || 0, cyl: q.shape === 'cyl', r: q.r || 0, solid: true, hid: false, dx: 0, dy: 0, dz: 0, dyaw: 0, u: null, land: null };
    p.bx = p.x; p.by = p.y; p.bz = p.z; p.byaw = p.yaw; p.br = p.cyl ? p.r : Math.sqrt(p.hw * p.hw + p.hd * p.hd); p.top = q.y;
    var me = new T.Mesh(p.cyl ? UC() : UB(), q.mat || lam(q.col == null ? 0x60a5fa : q.col));
    if (p.cyl) me.scale.set(p.r * 2, h, p.r * 2); else me.scale.set(w, h, dd);
    me.position.set(p.x, p.y, p.z); me.rotation.y = p.yaw; LG.add(me); p.mesh = me; P.push(p); return p;
  };
  E.hz = function (h) { HZ.push(h); return h; };
  E.trig = function (t) { TR.push(t); return t; };
  var coinG = null, coinM = null;
  E.coin = function (x, y, z) { coinG = coinG || geo('coin', function () { var g = new T.CylinderGeometry(.42, .42, .12, 16); g.rotateX(Math.PI / 2); return g; }); coinM = coinM || lam(0xfacc15, { em: 0x8a5a00, nm: 1 }); var m = window.RBXM && RBXM.moeda50 ? RBXM.moeda50(T, .5, true) : new T.Mesh(coinG, coinM); m.position.set(x, y, z); LG.add(m); var c = { m: m, x: x, y: y, z: z, got: false }; CO.push(c); return c; };
  E.clear = function () { while (LG.children.length) LG.remove(LG.children[0]); LD.forEach(function (x) { try { x.dispose(); } catch (e) { } }); LD.length = 0; P.length = 0; HZ.length = 0; CO.length = 0; TR.length = 0; pl.gnd = null; if (MCo) MCo.lista.length = 0; mPend = true; };
  function toL(p, x, z) { var dx = x - p.x, dz = z - p.z; if (!p.yaw) return [dx, dz]; var c = Math.cos(p.yaw), s2 = Math.sin(p.yaw); return [c * dx - s2 * dz, s2 * dx + c * dz]; }
  function toW(p, lx, lz) { if (!p.yaw) return [p.x + lx, p.z + lz]; var c = Math.cos(p.yaw), s2 = Math.sin(p.yaw); return [p.x + c * lx + s2 * lz, p.z - s2 * lx + c * lz]; }
  function inside(p, x, z, m) { var L = toL(p, x, z); if (p.cyl) return L[0] * L[0] + L[1] * L[1] <= (p.r + m) * (p.r + m); return Math.abs(L[0]) <= p.hw + m && Math.abs(L[1]) <= p.hd + m; }
  function near(p, x, z) { var R = p.br + 1.6, dx = x - p.x, dz = z - p.z; return dx * dx + dz * dz < R * R; }
  E.inside = inside;

  /* biblioteca de obstáculos: t = n | beam | van | mov | spin | bar | lava | zap | jump ; y = topo */
  var lavaM = null, boltM = null;
  function lavaMat() { if (lavaM) return lavaM; var t = cvTex('lava', 64, 64, function (g, w, h) { g.fillStyle = '#ff5a00'; g.fillRect(0, 0, w, h); for (var i = 0; i < 40; i++) { var x = Math.random() * w, y = Math.random() * h, r = 3 + Math.random() * 9, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,240,120,.95)'); gr.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); } g.strokeStyle = 'rgba(110,10,0,.55)'; g.lineWidth = 2; for (i = 0; i < 8; i++) { g.beginPath(); g.moveTo(Math.random() * w, Math.random() * h); g.lineTo(Math.random() * w, Math.random() * h); g.stroke(); } }, true); lavaM = new T.MeshBasicMaterial({ map: t }); DSP.push(lavaM); return lavaM; }
  function mkBolt() { if (!boltM) { boltM = new T.MeshBasicMaterial({ color: 0xfff7c2, transparent: true, opacity: .95, blending: T.AdditiveBlending, depthWrite: false, fog: false }); DSP.push(boltM); } var g = new T.Group(), xx = 0; for (var i = 0; i < 6; i++) { var nx = (i % 2 ? .7 : -.7) * (.6 + Math.random() * .6), m = new T.Mesh(UB(), boltM); m.scale.set(.24, 4.6, .24); m.position.set((xx + nx) / 2, 2.1 + i * 4.2, 0); m.rotation.z = -Math.atan2(nx - xx, 4.2); xx = nx; g.add(m); } return g; }
  E.obs = function (t, x, y, z, yaw, sz, op) {
    op = op || {}; var ph = op.ph || 0, rnd = op.r || Math.random, p, m;
    if (t === 'beam') return E.plat({ x: x, y: y, z: z, w: .95, d: 4.6, h: .6, yaw: yaw, col: op.col || 0xfde68a });
    if (t === 'van') {
      m = lam(op.col2 || 0xc084fc, { own: 1, op: 1 }); p = E.plat({ x: x, y: y, z: z, w: sz, d: sz, yaw: yaw, mat: m }); p.st = 0; p.tt = 0;
      p.land = function (q) { if (q.st === 0) { q.st = 1; q.tt = 0; snd(330, .08, 'triangle', .03); } };
      p.u = function (q, tt, dt) { if (q.st === 1) { q.tt += dt; m.opacity = (Math.floor(q.tt * 14) % 2) ? .45 : 1 - q.tt * .5; if (q.tt > .75) { q.st = 2; q.tt = 0; q.solid = false; q.hid = true; q.mesh.visible = false; } } else if (q.st === 2) { q.tt += dt; if (q.tt > 2.4) { q.st = 0; q.solid = true; q.hid = false; q.mesh.visible = true; m.opacity = 1; } } };
      return p;
    }
    if (t === 'mov') { p = E.plat({ x: x, y: y, z: z, w: sz, d: sz, yaw: yaw, col: op.col2 || 0xfb923c }); var ax = op.ax || 0, az = op.az || 0, ay = op.ay || 0, w = op.w || 1.2; p.u = function (q, tt) { var k = Math.sin(tt * w + ph); q.x = q.bx + ax * k; q.y = q.by + ay * k; q.z = q.bz + az * k; }; return p; }
    if (t === 'spin') { p = E.plat({ x: x, y: y, z: z, w: 1.3, d: op.len || 4.6, h: .6, yaw: yaw, col: op.col2 || 0x22d3ee }); var w2 = (op.w || .9) * (rnd() < .5 ? -1 : 1); p.u = function (q, tt) { q.yaw = q.byaw + tt * w2 + ph; }; E.box(.5, 1.6, .5, lam(0x334155), x, y - 1.1, z); return p; }
    if (t === 'bar') {
      var R = op.rad || 2.3; p = E.plat({ x: x, y: y, z: z, shape: 'cyl', r: R, h: .8, col: op.col2 || 0x94a3b8 }); var bl = R * 2 + .4, w3 = (op.w || 1.3) * (rnd() < .5 ? -1 : 1);
      var bar = E.box(bl, .42, .36, lam(0xef4444, { em: 0x7f1d1d }), x, y + .55, z); E.box(.4, .75, .4, lam(0x1f2937), x, y + .37, z);
      var hz = { a: ph, why: 'bar', u: function (tt) { hz.a = ph + tt * w3; bar.rotation.y = hz.a; }, hit: function (q) { if (q.y > y + .78 || q.y + PH < y + .33) return false; var dx = q.x - x, dz = q.z - z, c = Math.cos(hz.a), s2 = Math.sin(hz.a), lx = c * dx - s2 * dz, lz = s2 * dx + c * dz; return Math.abs(lx) < bl / 2 + PR * .6 && Math.abs(lz) < .18 + PR * .6; } };
      HZ.push(hz); return p;
    }
    if (t === 'lava') {
      var ms = lam(0x78716c), mw = lam(0xfb923c, { em: 0x7c2d12 }), ml = lavaMat(), per = op.per || 3.4; p = E.plat({ x: x, y: y, z: z, w: sz, d: sz, yaw: yaw, mat: ms }); p.hot = false; p.haz = 'lava';
      p.u = function (q, tt) { var c2 = ((tt + ph) % per + per) % per, st = c2 < per * .47 ? 0 : c2 < per * .68 ? 1 : 2; q.hot = st === 2; var mm = st === 0 ? ms : st === 1 ? ((Math.floor(tt * 10) % 2) ? mw : ms) : ml; if (q.mesh.material !== mm) q.mesh.material = mm; };
      HZ.push({ why: 'lava', hit: function (q) { return p.hot && q.gr && q.gnd === p; } }); return p;
    }
    if (t === 'zap') {
      p = E.plat({ x: x, y: y, z: z, w: sz, d: sz, yaw: yaw, col: 0x475569 }); p.haz = 'zap'; var per2 = op.per || 3.2;
      var rg = geo('ring', function () { var g = new T.RingGeometry(.2, .5, 28); g.rotateX(-Math.PI / 2); return g; }), rm = basic(0xfacc15, .01, false, true), ring = new T.Mesh(rg, rm);
      ring.scale.set(sz, 1, sz); ring.position.set(x, y + .03, z); LG.add(ring);
      var bolt = mkBolt(); bolt.position.set(x, y, z); bolt.visible = false; LG.add(bolt);
      E.cloud(x, y + 9.5, z, 5, .95, 0x7c8798, true);
      var hz2 = { on: false, was: false, why: 'zap', u: function (tt) { var c2 = ((tt + ph) % per2 + per2) % per2, warn = c2 > per2 - 1.25 && c2 < per2 - .35; hz2.on = c2 >= per2 - .35; rm.opacity = warn ? (.35 + .3 * Math.sin(tt * 30)) : hz2.on ? .9 : .01; bolt.visible = hz2.on; if (hz2.on) bolt.rotation.y = tt * 9; if (hz2.on && !hz2.was) { var dx = pl.x - x, dz = pl.z - z; if (dx * dx + dz * dz < 140 && Math.abs(pl.y - y) < 8) { snd(1400, .25, 'sawtooth', .04, 90); E.flash('#fffbe0', .25); } } hz2.was = hz2.on; },
        hit: function (q) { return hz2.on && q.y >= y - .1 && q.y < y + 3 && inside(p, q.x, q.z, PR * .3); } };
      HZ.push(hz2); return p;
    }
    if (t === 'jump') {
      p = E.plat({ x: x, y: y, z: z, w: sz, d: sz, yaw: yaw, col: 0x334155 });
      var pad = new T.Mesh(UC(), lam(0x22c55e, { em: 0x14532d })); pad.scale.set(1.9, .22, 1.9); pad.position.set(x, y + .11, z); LG.add(pad);
      p.land = function () { pl.vy = JV * 1.5; pl.gr = false; pl.gnd = null; pl.coy = 0; pad.scale.y = .08; snd(380, .25, 'sine', .06, 1200); };
      p.u = function () { pad.scale.y += (.22 - pad.scale.y) * .12; }; return p;
    }
    /* ---- ponte giratória mais comprida e estreita (spin2 = longa, spin3 = longuíssima e fininha) ---- */
    if (t === 'spin2' || t === 'spin3') {
      var ln2 = t === 'spin2' ? 7.4 : 8.4, wd2 = t === 'spin2' ? 1.0 : .72, sp2 = (op.w || .9) * .8 * (rnd() < .5 ? -1 : 1);
      p = E.plat({ x: x, y: y, z: z, w: wd2, d: ln2, h: .5, yaw: yaw, col: op.col2 || (t === 'spin2' ? 0x22d3ee : 0xf472b6) }); p.u = function (q, tt) { q.yaw = q.byaw + tt * sp2 + ph; };
      E.box(.55, 1.6, .55, lam(0x334155), x, y - 1.1, z); return p;
    }
    /* ---- 💿 disco de Newton: gira rápido (fica branco), desacelera, PARA (mostra as cores) e recomeça ---- */
    if (t === 'newton') {
      var RN = 3.0, cvN = document.createElement('canvas'); cvN.width = cvN.height = 256; var gN = cvN.getContext('2d'), corN = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#3b5bdb', '#a855f7'];
      for (var ci = 0; ci < 14; ci++) { gN.fillStyle = corN[ci % 7]; gN.beginPath(); gN.moveTo(128, 128); gN.arc(128, 128, 128, ci / 14 * 6.2832, (ci + 1) / 14 * 6.2832); gN.fill(); }
      gN.fillStyle = 'rgba(15,23,42,.8)'; gN.beginPath(); gN.arc(128, 128, 46, 0, 6.2832); gN.fill(); gN.fillStyle = '#fff'; gN.font = '900 30px system-ui,Arial,sans-serif'; gN.textAlign = 'center'; gN.textBaseline = 'middle'; gN.fillText('Newton', 128, 130);   /* nome estampado no centro do disco */
      var mMd, tN = new T.CanvasTexture(cvN), mCor = new T.MeshLambertMaterial({ map: tN }), mBr = new T.MeshLambertMaterial({ color: 0xf8fafc, emissive: 0x777777 }); mMd = new T.MeshLambertMaterial({ map: tN, emissive: 0x9a9a9a }); LD.push(tN, mCor, mBr, mMd);
      p = E.plat({ shape: 'cyl', x: x, y: y, z: z, r: RN, h: .5, mat: mCor }); var WN = 7.5, per3 = 10, ang = 0, base3 = ph * 1.3, rot0 = p.byaw;
      p.u = function (q, tt, dt) {
        var c = ((tt + base3) % per3 + per3) % per3, w3 = c < 1.5 ? WN * c / 1.5 : c < 4.5 ? WN : c < 6 ? WN * (1 - (c - 4.5) / 1.5) : 0;
        ang += w3 * dt; q.yaw = rot0 + ang; var mm = w3 > 6.3 ? mBr : w3 > 4 ? mMd : mCor; if (q.mesh.material !== mm) q.mesh.material = mm;
        if (c >= 6 && c < 6.05 && !q._pl) { q._pl = 1; E.snd(300, .1, 'triangle', .03); } if (c < 6) q._pl = 0;
      };
      return p;
    }
    /* ---- 🪐 planetas como plataforma (cada vez vem o próximo: Mercúrio … Netuno) ---- */
    if (t === 'planeta' || t === 'planetas3') {
      /* texturas procedurais (ruído em camadas), uma vez por planeta */
      var NP = [['Mercúrio', 1.4], ['Vênus', 1.5], ['Terra', 1.5], ['Marte', 1.4], ['Júpiter', 1.7], ['Saturno', 1.5], ['Urano', 1.5], ['Netuno', 1.5], ['Ceres', 1.2], ['Plutão', 1.3], ['Haumea', 1.2], ['Makemake', 1.2], ['Éris', 1.3], ['Sedna', 1.2], ['Gonggong', 1.2], ['Quaoar', 1.2]];
      var DW = [[[70, 66, 62], [150, 144, 138], .55], [[170, 140, 110], [240, 225, 200], .3], [[225, 225, 228], [250, 250, 255], .15], [[150, 70, 40], [215, 130, 80], .35], [[205, 205, 210], [250, 250, 252], .1], [[110, 20, 16], [190, 60, 40], .3], [[120, 55, 40], [190, 110, 80], .3], [[90, 40, 34], [160, 90, 70], .35]];
      var hs = function (i, j, s) { var n = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); };
      var vn = function (x, y, s, w) { var xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), x0 = ((xi % w) + w) % w, x1 = (x0 + 1) % w; return (hs(x0, yi, s) * (1 - u) + hs(x1, yi, s) * u) * (1 - v) + (hs(x0, yi + 1, s) * (1 - u) + hs(x1, yi + 1, s) * u) * v; };
      var fb = function (x, y, s, w, oc) { var a = 0, am = .5, f = 1, ww = w; for (var o = 0; o < oc; o++) { a += am * vn(x * f, y * f, s + o, ww * f); am *= .5; f *= 2; } return a; };
      var mixc = function (A, B, k) { k = k < 0 ? 0 : k > 1 ? 1 : k; return [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k]; };
      var pTex = function (id) {
        E._ptex = E._ptex || {}; if (E._ptex[id]) return E._ptex[id];
        var PQ = E._pq; if (PQ === undefined) { var tch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0), cor = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4; PQ = E._pq = (tch || cor <= 4 || mem <= 4) ? 0 : (cor >= 8 ? 2 : 1); }   /* qualidade das texturas conforme o aparelho: 0 baixa, 1 média, 2 alta */
        var W = PQ === 2 ? 512 : 256, H = W / 2, cv = document.createElement('canvas'); cv.width = W; cv.height = H; var g = cv.getContext('2d'), im = g.createImageData(W, H), d = im.data, X, Y;
        for (Y = 0; Y < H; Y++) for (X = 0; X < W; X++) {
          var u = X / W, v = Y / H, lat = Math.abs(v - .5) * 2, c, n1 = fb(u * 8, v * 4, id * 9, 8, 5), n2 = fb(u * 16, v * 8, id * 9 + 3, 16, 4);
          if (id === 0) { c = mixc([92, 88, 84], [190, 184, 176], n1 * 1.15); c = mixc(c, [60, 56, 54], n2 > .62 ? (n2 - .62) * 3 : 0); }
          else if (id === 1) { var sw = fb(u * 5 + v * 1.5, v * 9, 11, 5, 5); c = mixc([226, 170, 70], [252, 232, 160], sw * 1.2); c = mixc(c, [200, 120, 50], fb(u * 12, v * 6, 4, 12, 3) * .4); }
          else if (id === 2) {
            var land = fb(u * 6, v * 3, 21, 6, 6), oc = mixc([8, 44, 120], [30, 110, 200], fb(u * 9, v * 5, 5, 9, 3)); c = oc;
            if (land > .53) { var hgt = (land - .53) * 5; c = hgt < .35 ? mixc([40, 140, 60], [90, 160, 60], hgt * 2.8) : mixc([130, 120, 70], [160, 130, 90], Math.min(1, (hgt - .35) * 1.6)); } else if (land > .5) c = mixc(oc, [200, 190, 130], (land - .5) * 30);
            var cl = fb(u * 7 + 3, v * 5, 33, 7, 5); if (cl > .52) c = mixc(c, [255, 255, 255], Math.min(.85, (cl - .52) * 4)); if (lat > .86) c = mixc(c, [245, 250, 255], Math.min(1, (lat - .86) * 12));
          }
          else if (id === 3) { c = mixc([170, 70, 35], [225, 130, 70], n1); c = mixc(c, [110, 45, 25], n2 > .55 ? (n2 - .55) * 2.6 : 0); if (lat > .9) c = mixc(c, [250, 245, 240], Math.min(1, (lat - .9) * 14)); if (Math.abs(v - .54) < .018 && u > .1 && u < .45) c = mixc(c, [80, 30, 20], .75); }
          else if (id === 4) { var bnd = Math.sin(v * 38 + fb(u * 6, v * 20, 7, 6, 4) * 5) * .5 + .5; c = mixc([232, 214, 180], [182, 112, 66], bnd); c = mixc(c, [120, 70, 44], fb(u * 14, v * 40, 8, 14, 3) * .35); var gx = (u - .62) * 7, gy = (v - .62) * 9; if (gx * gx + gy * gy < 1) c = mixc(c, [190, 60, 40], .85 * (1 - (gx * gx + gy * gy))); }
          else if (id === 5) { var bs = Math.sin(v * 30 + fb(u * 5, v * 12, 13, 5, 3) * 2) * .5 + .5; c = mixc([236, 214, 150], [196, 164, 100], bs * .8 + n1 * .2); }
          else if (id === 6) { c = mixc([140, 220, 226], [190, 240, 240], Math.sin(v * 24 + n1 * 2) * .25 + .5); c = mixc(c, [110, 200, 215], n2 * .35); }
          else if (id >= 8) { var dd = DW[id - 8]; c = mixc(dd[0], dd[1], n1 * 1.2); c = mixc(c, [dd[0][0] * .5, dd[0][1] * .5, dd[0][2] * .5], n2 > .6 ? (n2 - .6) * 6 * dd[2] : 0); if (id === 9) { var hx = (u - .55) * 6, hy = (v - .5) * 7; if (hx * hx + hy * hy < 1) c = mixc(c, [250, 245, 235], .7 * (1 - hx * hx - hy * hy)); } if (id === 10) { var rx = (u - .4) * 9, ry = (v - .55) * 10; if (rx * rx + ry * ry < 1) c = mixc(c, [150, 70, 50], .8); } }
          else { var bn = Math.sin(v * 26 + fb(u * 6, v * 14, 17, 6, 4) * 4) * .5 + .5; c = mixc([22, 50, 160], [60, 110, 230], bn * .8 + n1 * .2); var wc = fb(u * 10, v * 30, 19, 10, 4); if (wc > .6) c = mixc(c, [225, 240, 255], (wc - .6) * 3.5); var nx = (u - .3) * 8, ny = (v - .6) * 12; if (nx * nx + ny * ny < 1) c = mixc(c, [8, 20, 90], .8); }
          var o = (Y * W + X) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
        }
        g.putImageData(im, 0, 0);
        /* nome ESTAMPADO na superfície do planeta (centro em u=.25, que o código vira para fora da torre) */
        var nm = NP[id][0], fs = H * .17; g.font = '900 ' + fs + 'px system-ui,Arial,sans-serif'; var tw = g.measureText(nm).width; if (tw > W * .3) { fs *= W * .3 / tw; g.font = '900 ' + fs + 'px system-ui,Arial,sans-serif'; }
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = fs * .24; g.strokeStyle = 'rgba(15,23,42,.9)'; g.strokeText(nm, W * .25, H * .47); g.fillStyle = '#fff'; g.fillText(nm, W * .25, H * .47);
        var tx = new T.CanvasTexture(cv); tx.anisotropy = 4; LD.push(tx); E._ptex[id] = tx; return tx;
      };
      var planeta = function (px, pz, sc) {
        if (E._pnLG !== LG) { E._pnLG = LG; E._pn = 0; E._plans = []; } E._plans.push([px, y, pz]); E._pn = (E._pn || 0) % 16; var id = E._pn++, pd = NP[id], PRr = pd[1] * sc * 1.35, mP = new T.MeshLambertMaterial({ map: pTex(id), emissive: 0x1c1c1c }), gE = new T.SphereGeometry(PRr, E._pq === 0 ? 16 : 28, E._pq === 0 ? 10 : 18); LD.push(mP, gE);
        var sph = new T.Mesh(gE, mP); sph.position.set(px, y - PRr, pz); LG.add(sph);
        if (id === 5) { var gR = new T.RingGeometry(PRr * 1.25, PRr * 1.9, 48); gR.rotateX(-Math.PI / 2); var cr = document.createElement('canvas'); cr.width = 256; cr.height = 4; var gc = cr.getContext('2d'); for (var ri = 0; ri < 256; ri++) { var al = (ri > 60 && ri < 72) ? .05 : (.45 + .5 * Math.abs(Math.sin(ri * .35))) ; gc.fillStyle = 'rgba(' + (200 + (ri % 30)) + ',' + (178 + (ri % 20)) + ',130,' + al + ')'; gc.fillRect(ri, 0, 1, 4); } var tR = new T.CanvasTexture(cr), mR = new T.MeshBasicMaterial({ map: tR, side: T.DoubleSide, transparent: true }); var pa = gR.attributes.position, uv = gR.attributes.uv; for (var qi = 0; qi < pa.count; qi++) { var rr = Math.sqrt(pa.getX(qi) * pa.getX(qi) + pa.getZ(qi) * pa.getZ(qi)); uv.setXY(qi, (rr - PRr * 1.25) / (PRr * .65), .5); } LD.push(gR, mR, tR); var rg2 = new T.Mesh(gR, mR); rg2.position.set(px, y - PRr, pz); rg2.rotation.z = .35; LG.add(rg2); }
        var pp2 = E.plat({ shape: 'cyl', x: px, y: y, z: pz, r: Math.max(1.4, PRr * .92), h: .4, mat: new T.MeshBasicMaterial({ visible: false }) });
        sph.rotation.y = Math.atan2(px, pz); return pp2;   /* sem etiqueta flutuante: o nome está estampado no planeta, virado para fora da torre */
      };
      if (t === 'planeta') return planeta(x, z, 1);
      var cq = Math.cos(-yaw), sq = Math.sin(-yaw), wx = function (u, v) { return x + u * cq - v * sq; }, wz = function (u, v) { return z + u * sq + v * cq; }; var p1 = planeta(wx(0, -3.7), wz(0, -3.7), 1); planeta(wx(.5, 0), wz(.5, 0), 1); planeta(wx(0, 3.7), wz(0, 3.7), 1); return p1;   /* 3 planetas em fila: pule de um ao outro */
    }
    /* ---- obstáculos novos: pontes estreitas em curva (zigue-zague, S, L), pedras, degraus, elevador, esteira ---- */
    var th = -yaw, ct = Math.cos(th), st = Math.sin(th), cb = op.col2 || op.col || 0xfde68a;
    function WX(u, v) { return x + u * ct - v * st; } function WZ(u, v) { return z + u * st + v * ct; }   /* u = para fora da torre, v = ao longo da espiral */
    function ponte(pts, wd, cor, h) {
      var first = null, hh = h || .5, W = [], i, invis = new T.MeshBasicMaterial({ visible: false });
      for (i = 0; i < pts.length; i++) W.push([WX(pts[i][0], pts[i][1]), WZ(pts[i][0], pts[i][1])]);
      for (i = 0; i < W.length - 1; i++) {   /* colisão: uma caixa invisível por trecho */
        var ax = W[i][0], az = W[i][1], bx = W[i + 1][0], bz = W[i + 1][1], dx = bx - ax, dz = bz - az, ln = Math.sqrt(dx * dx + dz * dz);
        var q = E.plat({ x: (ax + bx) / 2, y: y, z: (az + bz) / 2, w: wd, d: ln + wd * .9, h: hh, yaw: Math.atan2(dx, dz), mat: invis }); if (!first) first = q;
      }
      /* visual: UMA faixa contínua com cantos em ponta (quina perfeita) */
      var Ls = [], Rs = [], nrm = [];
      var lens = [];
      for (i = 0; i < W.length - 1; i++) { var ex = W[i + 1][0] - W[i][0], ez = W[i + 1][1] - W[i][1], el2 = Math.sqrt(ex * ex + ez * ez); lens.push(el2); nrm.push([-ez / el2, ex / el2]); }
      for (i = 0; i < W.length; i++) {
        var n1 = nrm[Math.max(0, i - 1)], n2 = nrm[Math.min(nrm.length - 1, i)], mx = n1[0] + n2[0], mz = n1[1] + n2[1], ml = Math.sqrt(mx * mx + mz * mz) || 1; mx /= ml; mz /= ml;
        var dt2 = Math.max(.2, mx * n2[0] + mz * n2[1]), off = wd / 2 / dt2, hw = wd / 2;
        var lm = Math.min(lens[Math.max(0, i - 1)], lens[Math.min(lens.length - 1, i)]), sft = Math.sqrt(Math.max(0, off * off - hw * hw));
        if (sft > lm * .45) off = Math.sqrt(hw * hw + lm * .45 * lm * .45 * 1);   /* limita a quina para o trecho nunca se cruzar */
        Ls.push([W[i][0] + mx * off, W[i][1] + mz * off]); Rs.push([W[i][0] - mx * off, W[i][1] - mz * off]);
      }
      /* um prisma convexo por trecho, cantos em ponta que se encaixam sem sobrepor */
      var shapes = [];
      for (i = 0; i < W.length - 1; i++) {
        var sh = new T.Shape(), qd = [Ls[i], Ls[i + 1], Rs[i + 1], Rs[i]];
        qd.forEach(function (c, j) { if (j) sh.lineTo(c[0], -c[1]); else sh.moveTo(c[0], -c[1]); });
        shapes.push(sh);
      }
      var g = new T.ExtrudeGeometry(shapes, { depth: hh, bevelEnabled: false }); g.rotateX(-Math.PI / 2);   /* UM só bloco sólido (1 malha), sem faces sobrepostas */
      var vm = new T.Mesh(g, lam(cor)); vm.position.y = y - hh; LG.add(vm); LD.push(g);
      return first;
    }
    if (t === 'zig') return ponte([[0, -2.6], [1.5, -1.3], [-1.5, 0], [1.5, 1.3], [0, 2.6]], 1.0, cb);                         /* zigue-zague triangular */
    if (t === 'quebra') {   /* ponte de vidro: depois do 1º passo, um degrau quebra a cada 0,5 s; corra! */
      var NQ = 5, PQ = 1.4, TQ = .5, S = { on: false, t: 0, dir: 1, i0: 0 }, tiles = [];
      for (var qi = 0; qi < NQ; qi++) (function (qi) {
        var vq = -(NQ - 1) / 2 * PQ + qi * PQ, mq = lam(0x9be7ff, { own: 1, op: .6 });
        var q = E.plat({ x: WX(0, vq), y: y, z: WZ(0, vq), w: 2.1, d: PQ - .12, h: .28, yaw: yaw, mat: mq }); q.qi = qi; q.fall = 0; q.vy2 = 0; q.shk = 0;
        q.land = function (a) { if (!S.on) { S.on = true; S.t = 0; S.i0 = a.qi < NQ / 2 ? 0 : NQ - 1; S.dir = S.i0 === 0 ? 1 : -1; snd(520, .1, 'triangle', .04); } };
        q.u = function (a, tt, dt) {
          if (a.qi === 0) { if (S.on) { S.t += dt; if (S.t > 6) { S.on = false; tiles.forEach(function (b) { b.fall = 0; b.solid = true; b.hid = false; b.mesh.visible = true; b.y = b.by; b.mesh.rotation.set(0, 0, 0); b.mesh.material.opacity = .6; b.x = b.bx; b.z = b.bz; }); } } }
          if (!S.on) return;
          var ord = Math.abs(a.qi - S.i0), tb = (ord + 1) * TQ;
          if (a.fall === 0) {
            if (S.t > tb - .3 && S.t < tb) { a.x = a.bx + (Math.random() - .5) * .08; a.z = a.bz + (Math.random() - .5) * .08; a.mesh.material.color.setHex(0xffffff); }
            if (S.t >= tb) { a.fall = 1; a.solid = false; a.vy2 = 0; snd(240, .18, 'sawtooth', .05, 90); }
          } else if (a.fall === 1) { a.vy2 -= 26 * dt; a.y += a.vy2 * dt; a.mesh.rotation.x += dt * 3 * (a.qi % 2 ? 1 : -1); a.mesh.rotation.z += dt * 2; a.mesh.material.opacity = Math.max(0, a.mesh.material.opacity - dt * .5); if (a.y < a.by - 14) { a.fall = 2; a.hid = true; a.mesh.visible = false; } }
        };
        tiles.push(q);
      })(qi);
      return tiles[0];
    }
    if (t === 'esse') { var ps = []; for (var vv = -2.6; vv <= 2.61; vv += .65) ps.push([1.1 * Math.sin(vv * Math.PI / 2.6), vv]); return ponte(ps, 1.0, cb); }   /* curva em S */
    if (t === 'ele') return ponte([[-1.1, -2.6], [-1.1, .2], [1.2, .2], [1.2, 2.6]], 1.15, cb);                        /* ponte em L (degrau de 90°) */
    if (t === 'ele2') return ponte([[1.1, -2.6], [1.1, -.4], [-1.2, -.4], [-1.2, 1.4], [0, 1.4], [0, 2.6]], 1.1, cb);   /* L duplo, dá a volta */
    if (t === 'pedras') { p = null; [[0, -2.2], [1.3, -.7], [-1.3, .7], [0, 2.2]].forEach(function (c, i) { var q = E.plat({ x: WX(c[0], c[1]), y: y + (i - 1.5) * .12, z: WZ(c[0], c[1]), w: 1.35, d: 1.35, h: .6, yaw: yaw, col: PALX[i % PALX.length] }); if (!p) p = q; }); return p; }
    if (t === 'degraus') { p = null; for (var si = 0; si < 5; si++) { var q = E.plat({ x: WX(0, -2.4 + si * 1.2), y: y - .6 + si * .3, z: WZ(0, -2.4 + si * 1.2), w: 2.6, d: 1.15, h: .5, yaw: yaw, col: si % 2 ? 0xf59e0b : 0xfbbf24 }); if (!p) p = q; } return p; }
    if (t === 'esteira') { p = E.plat({ x: x, y: y, z: z, w: 2.2, d: 5.2, h: .6, yaw: yaw, col: 0x475569 }); p.rol = true; p.rvx = -st * -2.2; p.rvz = ct * -2.2; for (var ei = 0; ei < 5; ei++) E.box(1.9, .05, .3, lam(0xfacc15), WX(0, -2 + ei), y + .33, WZ(0, -2 + ei), yaw); return p; }   /* esteira que empurra para trás */
    if (t === 'elev') {   /* elevador: sobe e desce devagar entre guias */
      p = E.plat({ x: x, y: y, z: z, w: 3.3, d: 3.3, h: .6, yaw: yaw, col: 0x2dd4bf }); var ew = .7, eph = ph;
      p.u = function (q, tt) { var k2 = (Math.sin(tt * ew + eph) + 1) / 2; q.y = q.by - .9 + 2.4 * k2; };
      [-1.9, 1.9].forEach(function (s) { E.box(.18, 4.2, .18, lam(0x64748b), WX(s, 0), y + .6, WZ(s, 0), yaw); }); return p;
    }
    return E.plat({ x: x, y: y, z: z, w: sz, d: sz, h: op.h || .8, yaw: yaw, col: op.col || 0x60a5fa });
  };
  var PALX = [0xfb7185, 0xfbbf24, 0x34d399, 0x60a5fa];

  /* ---------- jogador ---------- */
  var spawn = { x: 0, y: 0, z: 0, yaw: 0 }, camYaw = 0, lastDrag = -9, dying = 0, snapCam = true, look = new T.Vector3();
  E.setSpawn = function (x, y, z, yaw) { spawn.x = x; spawn.y = y; spawn.z = z; spawn.yaw = yaw == null ? camYaw : yaw; };
  E.respawn = function () { pl.x = spawn.x; pl.y = spawn.y + .05; pl.z = spawn.z; pl.vx = pl.vy = pl.vz = 0; pl.gr = false; pl.gnd = null; camYaw = spawn.yaw; pl.face = spawn.yaw + Math.PI; snapCam = true; pl.inv = .6; dying = 0; av.visible = true; };
  E.kill = function (why) { if (dying > 0 || pl.inv > 0 || dead) return; if (pwGuard(why)) return; dying = .75; E.deaths++; E.flash(why === 'lava' ? '#ff5a1f' : why === 'zap' ? '#fffbe0' : '#ff2d55', .5); snd(why === 'zap' ? 900 : 320, .35, 'sawtooth', .05, 70); E.burst(pl.x, pl.y + 1, pl.z, why === 'lava' ? 0xff7a1a : 0xffffff, 14); av.visible = false; if (o.onDeath) o.onDeath(why); };
  function side() {
    for (var i = 0; i < P.length; i++) {
      var p = P[i]; if (!p.solid || !near(p, pl.x, pl.z)) continue; var top = p.y + p.hh, bot = p.y - p.hh;
      if (pl.y >= top - .02 || pl.y + PH <= bot) continue;
      if (p.esc && pl.gr && !(pl.tripT > 0) && top - pl.y > .02 && top - pl.y < .6 && inside(p, pl.x, pl.z, PR * 1.05)) { if (false) { pl.tripT = .6; if (Math.random() < .75) { var rr = Math.sqrt(pl.x * pl.x + pl.z * pl.z) || 1; pl.vx = pl.x / rr * 6.5; pl.vz = pl.z / rr * 6.5; pl.vy = 1.2; pl.gr = false; pl.gnd = null; pl.fallT = .9; pl.esc = 1;   /* escorrega para FORA da escada */ try { E.toast('😵 Tropeçou e caiu! Na escada é preciso PULAR cada degrau.', 1800); } catch (x) { } continue; } pl.vx *= .1; pl.vz *= .1; try { E.toast('😬 Tropeçou! Ufa, não caiu… PULE os degraus!', 1500); } catch (x) { } continue; } } if (top - pl.y < (p.esc ? .62 : .32) && pl.vy <= .5 && inside(p, pl.x, pl.z, p.esc ? PR * 1.05 : PR * .5)) { pl.y = top; pl.vy = 0; if (p.rol) { pl.rolS = p; pl.rolT = .2; } continue; }   /* 🪜 escada do atalho: subir andando = tropeça (75% cai); pulando é seguro */
      var L = toL(p, pl.x, pl.z), lx = L[0], lz = L[1], W;
      if (p.cyl) { var dd = Math.sqrt(lx * lx + lz * lz), R = p.r + PR; if (dd < R) { if (dd < 1e-4) { lx = R; lz = 0; } else { lx *= R / dd; lz *= R / dd; } W = toW(p, lx, lz); pl.x = W[0]; pl.z = W[1]; } continue; }
      var px = p.hw + PR - Math.abs(lx), pz = p.hd + PR - Math.abs(lz); if (px <= 0 || pz <= 0) continue;
      if (px < pz) lx += (lx >= 0 ? px : -px); else lz += (lz >= 0 ? pz : -pz);
      W = toW(p, lx, lz); pl.x = W[0]; pl.z = W[1];
    }
  }
  function vert(py) {
    var best = null, bt = -1e9, g0 = pl.gnd, vy0 = pl.vy; pl.gr = false; pl.gnd = null;
    for (var i = 0; i < P.length; i++) {
      var p = P[i]; if (!p.solid || !near(p, pl.x, pl.z)) continue; var top = p.y + p.hh, bot = p.y - p.hh;
      if (pl.vy <= 0) { if (py >= top - .06 - (p === g0 ? .3 : 0) && pl.y <= top + .001 && top > bt && inside(p, pl.x, pl.z, PR * .55)) { best = p; bt = top; } }
      else if (py + PH <= bot + .05 && pl.y + PH > bot && inside(p, pl.x, pl.z, PR * .4)) { pl.y = bot - PH; pl.vy = 0; }
    }
    if (best) { pl.y = bt; pl.vy = 0; pl.gr = true; pl.gnd = best; pl.coy = .1; if (best !== g0) { if (vy0 < -9) snd(140, .07, 'triangle', .04); if (best.land) best.land(best); } }
  }

  /* ---------- entrada ---------- */
  var K = {}, stk = { x: 0, y: 0, id: null, ox: 0, oy: 0 }, drag = { id: null, lx: 0 }, jHeld = false, jId = null;
  function isOpen() { return modal.classList.contains('on'); }
  function pd(e) {
    if (isOpen() || dead) return; if (e.target !== cv && e.target !== root) return; e.preventDefault();
    if (e.pointerType !== 'mouse' && e.clientX < vw * .45 && stk.id == null) { stk.id = e.pointerId; stk.ox = e.clientX; stk.oy = e.clientY; stick.style.left = e.clientX + 'px'; stick.style.top = e.clientY + 'px'; stick.style.display = 'block'; knob.style.transform = ''; return; }
    if (drag.id == null) { drag.id = e.pointerId; drag.lx = e.clientX; drag.ly = e.clientY; }
  }
  function pm(e) {
    if (e.pointerId === stk.id) { var dx = e.clientX - stk.ox, dy = e.clientY - stk.oy, m = Math.sqrt(dx * dx + dy * dy), R = 48; if (m > R) { dx *= R / m; dy *= R / m; } stk.x = dx / R; stk.y = -dy / R; if (m < 7) stk.x = stk.y = 0; knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; }
    else if (e.pointerId === drag.id) { camYaw -= (e.clientX - drag.lx) * (e.pointerType === 'mouse' ? .013 : .011); camTilt((e.clientY - (drag.ly == null ? e.clientY : drag.ly)) * .008); drag.lx = e.clientX; drag.ly = e.clientY; lastDrag = gt; }
    else if (camLivre && document.pointerLockElement === cv && e.pointerType === 'mouse') { camYaw -= (e.movementX || 0) * .006; camTilt((e.movementY || 0) * .005); lastDrag = gt; }
  }
  function pu(e) { if (e.pointerId === stk.id) { stk.id = null; stk.x = stk.y = 0; stick.style.display = 'none'; } if (e.pointerId === drag.id) drag.id = null; if (e.pointerId === jId) { jHeld = false; jId = null; jumpB.classList.remove('dn'); } }
  jumpB.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); if (isOpen()) return; jHeld = true; jId = e.pointerId; pl.jb = .15; jumpB.classList.add('dn'); });
  root.addEventListener('pointerdown', pd); root.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  /* câmera livre: com o botão ligado, clicar na cena prende o mouse e só mexer o mouse já gira a câmera (Esc solta) */
  var camLivre = false, camBt = document.createElement('button'); camBt.type = 'button'; camBt.textContent = '🖱️ Câmera livre';
  camBt.style.cssText = 'position:absolute;right:10px;bottom:58px;z-index:5;border:0;border-radius:10px;padding:7px 11px;font:800 13px system-ui,Arial;background:rgba(15,23,42,.72);color:#fff;cursor:pointer';
  camBt.title = 'Ligado: clique na cena e gire a câmera só mexendo o mouse (Esc solta). Desligado: arraste com o mouse para girar.';
  if (!E.isTouch) root.appendChild(camBt);
  camBt.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  camBt.addEventListener('click', function (e) { e.stopPropagation(); camLivre = !camLivre; camBt.style.background = camLivre ? '#16a34a' : 'rgba(15,23,42,.72)'; camBt.textContent = camLivre ? '🖱️ Câmera livre: LIGADA (clique na cena)' : '🖱️ Câmera livre'; if (!camLivre && document.pointerLockElement === cv) try { document.exitPointerLock(); } catch (x) {} });
  cv.addEventListener('click', function () { if (camLivre && document.pointerLockElement !== cv && !isOpen()) try { cv.requestPointerLock(); } catch (x) {} }); window.addEventListener('pointermove', pm); window.addEventListener('pointerup', pu); window.addEventListener('pointercancel', pu);
  function wh(e) { E.camD = cl(E.camD + (e.deltaY > 0 ? .6 : -.6), 4.5, 11); }
  root.addEventListener('wheel', wh, { passive: true });
  function kd(e) {
    if (dead) return; var c = e.code;
    if (isOpen()) { if (E.mkey) E.mkey(e); return; }
    if (c === 'Escape') { E.pauseMenu(); e.preventDefault(); return; }
    var PKY = { KeyG: 'gelo', KeyP: 'plast', KeyF: 'astro', KeyT: 'anti', KeyB: 'dpulo', KeyN: 'para', KeyZ: 'tempo', KeyL: 'fant', KeyI: 'ima', KeyU: 'tramp', KeyY: 'tele', KeyV: 'mapa', KeyO: 'asas', KeyK: 'gato', KeyR: 'bolha', KeyX: 'raio' };
    if (PKY[c] && !e.repeat && !e.ctrlKey && !e.metaKey) { E.power(PKY[c]); e.preventDefault(); return; }
    if (c === 'Space' || c === 'KeyJ') { if (!K[c]) pl.jb = .15; jHeld = true; }
    K[c] = 1; if (/^(Arrow|Space)/.test(c)) e.preventDefault();
  }
  function ku(e) { K[e.code] = 0; if (e.code === 'Space' || e.code === 'KeyJ') jHeld = false; }
  function bl() { K = {}; jHeld = false; }
  window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); window.addEventListener('blur', bl);

  /* ---------- simulação (60 Hz fixo, escala por RBX_SPEED) ---------- */
  var STEP = 1 / 60, gt = 0, otm = 0, paused = false;   /* otm = relógio dos obstáculos (anda mais devagar com ⏸️ Tempo lento) */
  E.gt = function () { return gt; }; E.isPaused = function () { return paused; };
  E.setCam = function (y) { camYaw = y; snapCam = true; };
  if (/^(localhost|127.0.0.1)$/.test(location.hostname)) window.__obx = { pl: pl, P: P, face: function (dx, dz) { camYaw = Math.atan2(-dx, -dz); lastDrag = gt; } };   /* só no teste local */
  function step(dt) {
    gt += dt; var i;
    if (window.RBXM) { if (!MCo) MCo = RBXM.campo(T, function (m) { LG.add(m); }, function (m) { LG.remove(m); }); if (mPend && P.length > 3) { mPend = false; var cand = P.filter(function (q) { return !q.cyl && !q.hid && q.solid && !q.esc && q.hw < 4 && q.hd < 4; }), nm = Math.max(2, Math.round(cand.length * .025)); for (var mi = 0; mi < nm && cand.length; mi++) { var qq = cand.splice(Math.floor(Math.random() * cand.length), 1)[0]; MCo.por(qq.x, qq.y + qq.hh + 1.1, qq.z, qq); } } MCo.step(dt, pl.x, pl.y + .9, pl.z, function (q) { return q.hid ? null : { x: q.x, y: q.y + q.hh + 1.1, z: q.z }; }); }   /* 🪙 moedas de R$ 1 aleatórias (só algumas: ~2,5% das plataformas) */
    var tsc = pwAct('tempo') ? .35 : 1, odt = dt * tsc; otm += odt;
    for (i = 0; i < P.length; i++) { var p = P[i]; if (p.u) { var ox = p.x, oy = p.y, oz = p.z, oa = p.yaw; p.u(p, otm, odt); p.dx = p.x - ox; p.dy = p.y - oy; p.dz = p.z - oz; p.dyaw = p.yaw - oa; p.mesh.position.set(p.x, p.y, p.z); p.mesh.rotation.y = p.yaw; } }
    for (i = 0; i < HZ.length; i++) if (HZ[i].u) HZ[i].u(otm, odt);
    pwFall(); E.powerStep(dt); if (pl.gr && pl.gnd && pl.gnd.haz) pwGuard(pl.gnd.haz); if (pl.inv > 0) pl.inv -= dt; if (pl.tripT > 0) pl.tripT -= dt; if (pl.fallT > 0) pl.fallT -= dt;
    if (dying > 0) { dying -= dt; if (dying <= 0) E.respawn(); return; }
    if (E.frozen) return;
    var g = pl.gnd;
    if (g && g.rol && g.rvx != null && pl.gr) { pl.rolS = g; pl.rolT = .2; }
    if (pl.rolT > 0 && pl.rolS && pl.rolS.rvx != null && pl.vy <= .5) { pl.rolT -= dt; pl.x += pl.rolS.rvx * dt; pl.z += pl.rolS.rvz * dt; }   /* esteira da escada rolante: leva o aluno para cima sem precisar andar */
    if (g && pl.gr) { pl.x += g.dx; pl.y += g.dy; pl.z += g.dz; if (g.dyaw) { var rx = pl.x - g.x, rz = pl.z - g.z, c = Math.cos(g.dyaw), s2 = Math.sin(g.dyaw); pl.x = g.x + c * rx + s2 * rz; pl.z = g.z - s2 * rx + c * rz; pl.face += g.dyaw; } }
    var gpx = 0, gpz = 0, gpH = false, gpM = false, gpJ = false, gpD = false; try { var gps = navigator.getGamepads ? navigator.getGamepads() : [], gp = null; for (var gi = 0; gi < gps.length; gi++) if (gps[gi] && gps[gi].connected) { gp = gps[gi]; break; } if (gp) { var GB = gp.buttons; if (Math.abs(gp.axes[0] || 0) > .2) gpx = gp.axes[0]; if (Math.abs(gp.axes[1] || 0) > .2) gpz = -gp.axes[1]; if (GB[14] && GB[14].pressed) gpx = -1; if (GB[15] && GB[15].pressed) gpx = 1; if (GB[12] && GB[12].pressed) gpz = 1; if (GB[13] && GB[13].pressed) gpz = -1; var gL = !!(GB[6] && (GB[6].pressed || GB[6].value > .4)), gR = !!(GB[7] && (GB[7].pressed || GB[7].value > .4)); gpH = gL || gR; gpM = gL && gR; gpJ = !!(GB[0] && GB[0].pressed) || gpH; gpD = !!(GB[2] && GB[2].pressed);   /* botão X do Xbox (Quadrado no PlayStation) = astronauta desce */ if (Math.abs((window.RBX_GPAX ? RBX_GPAX(gp, 2) : 0)) > .25) { camYaw -= (window.RBX_GPAX ? RBX_GPAX(gp, 2) : 0) * 2.4 * dt; lastDrag = gt; } if (Math.abs((window.RBX_GPAX ? RBX_GPAX(gp, 3) : 0)) > .25) { camTilt(-(window.RBX_GPAX ? RBX_GPAX(gp, 3) : 0) * 2 * dt); lastDrag = gt; } } } catch (e) { }   /* gamepad: analógico/direcional anda, A pula, LT/RT = hiper pulo, analógico direito gira a câmera */
    if (E._forceMega) { gpM = gpH = gpJ = true; }   /* gancho de teste */
    if (gpJ && !E._gpJ) pl.jb = .15; if (gpJ) jHeld = true; else if (E._gpJ && !K.Space && !K.KeyJ && jId == null) jHeld = false; E._gpJ = gpJ;
    var kx = (K.KeyD ? 1 : 0) - (K.KeyA ? 1 : 0), kz = (K.KeyW || K.ArrowUp ? 1 : 0) - (K.KeyS || (K.ArrowDown && !spaceMode) ? 1 : 0); kx = Math.max(-1, Math.min(1, kx + gpx)); kz = Math.max(-1, Math.min(1, kz + gpz));
    var ax = kx + stk.x, az = kz + stk.y, m = Math.sqrt(ax * ax + az * az); if (m > 1) { ax /= m; az /= m; m = 1; }
    camYaw += ((K.KeyQ || K.ArrowLeft ? 1 : 0) - (K.KeyE || K.ArrowRight ? 1 : 0)) * 2.4 * dt;   /* como no Roblox: setas ← → giram a câmera */
    /* como no Roblox: WASD anda em relação à câmera e o avatar vira para onde anda */
    var sy = Math.sin(camYaw), cy = Math.cos(camYaw), wx = -sy * az + cy * ax, wz = -cy * az - sy * ax;
    var sm = (astroOn() ? (spaceMode ? 1.7 : .42) : 1) * (pwAct('raio') ? 1.6 : 1), k = Math.min(1, (pl.gr ? 16 : astroOn() ? (spaceMode ? 2.6 : 1.6) : 10) * dt);   /* mais controle no ar */ if (!(pl.fallT > 0)) { pl.vx += (wx * SPD * sm - pl.vx) * k; pl.vz += (wz * SPD * sm - pl.vz) * k; }   /* astronauta: devagar e com inércia (vácuo) */
    if (m > .1) pl.face += angD(Math.atan2(wx, wz), pl.face) * Math.min(1, dt * 14);
    if (o.autoCam !== false && !camLivre && (E.isTouch || window.RBX_PAD || E.camCtl) && gt - lastDrag > 1.5 && az > .2 && m > .15) camYaw += angD(Math.atan2(-wx, -wz), camYaw) * Math.min(1, dt * 1.2 * az);   /* no celular/controle a câmera acompanha devagar (como o Roblox); no PC não gira sozinha */
    if (pl.gr) { pl.dj = false; pl.coy = pwAct('gato') ? .55 : .13; if (g && dt > 0) { pl.pvx = cl(g.dx / dt, -14, 14); pl.pvz = cl(g.dz / dt, -14, 14); } else { pl.pvx = pl.pvz = 0; } } else pl.coy -= dt;   /* tempo de graça maior na borda + guarda a velocidade da plataforma que se mexe */
    if (jHeld) pl.jb = Math.max(pl.jb, .06); if (pl.jb > 0) pl.jb -= dt;
    if (pl.gnd) pl.lg = pl.gnd; if (!jHeld) pl.hc = 0;
    if (pl.jb > 0 && pl.coy > 0) {   /* pulo turbo: 3º pulo seguido na mesma plataforma = alto, 6º = mais alto, 7º = bem mais alto */
      if (pl.lg !== pl.jplat) { pl.jn = 0; pl.jplat = pl.lg; }
      pl.jn = ((pl.jn || 0) % 7) + 1; var jbm = pl.jn === 3 ? Math.SQRT2 : pl.jn === 6 ? Math.sqrt(3) : pl.jn === 7 ? 2.05 : 1; pl.hc = (pl.hc || 0) + 1; var hyp = !!(K.KeyH) || gpH || pl.hc % 10 === 0; if (!hyp && window.RBXM && RBXM.consumir()) hyp = true; if (hyp) jbm = Math.sqrt(20); if (gpM) jbm = Math.sqrt(200);   /* MEGA PULO: LT+RT juntos = 10x a altura do hiper pulo */   /* HIPER PULO 20x: 10º pulo sem soltar ou Espaço + H */
      var pbm = 1; if (jbm === 1 && E._plans) for (var pqi = 0; pqi < E._plans.length; pqi++) { var pq2 = E._plans[pqi]; if (Math.abs(pq2[1] - pl.y) < 4.5 && Math.hypot(pq2[0] - pl.x, pq2[2] - pl.z) < 9) { pbm = 1.3; break; } }   /* perto de planeta: pulo mais alto para alcançar o polo */
      if (gpM) { pl.mega = true; pl.megaY0 = pl.y; pl.megaT = gt; }   /* câmera de cima durante o mega pulo */
      pl.vy = JV * jbm * pbm * (astroOn() ? .55 : 1) * (pwAct('tramp') ? 1.5 : 1); if (pwAct('anti')) pl.ajT = .5;   /* 🚀 com jetpack ligado o pulo normal continua valendo (meio segundo de gravidade normal) */
      if (gpM && E.towerTop) { var tTop = E.towerTop - 8, pk = tTop * (tTop > 500 ? 1.25 : 1.2); pl.vy = Math.sqrt(2 * G * Math.max(10, pk - pl.y)); }   /* MEGA PULO: sobe até o "andar 250" (torre de 200) ou 20% acima do topo (torre normal), só para ver lá de cima */
      pl.vx += pl.pvx || 0; pl.vz += pl.pvz || 0; pl.pvx = pl.pvz = 0; pl.jcut = jbm === 1 && !hyp && !astroOn();   /* herda a velocidade da plataforma; pulo normal tem altura variável (solte antes = pulo baixo) */
      pl.jb = 0; pl.coy = 0; pl.gr = false; pl.gnd = null; snd(jbm > 1 ? (pl.jn === 7 ? 820 : 660) : 520, .1, 'square', .03, 880);
      if (jbm > 1) { try { var tq = document.getElementById('rbxTurbo'); if (!tq) { tq = document.createElement('div'); tq.id = 'rbxTurbo'; tq.style.cssText = 'position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:2147483600;background:rgba(15,23,42,.82);color:#fde047;font:900 20px system-ui,Arial;padding:8px 16px;border-radius:12px;pointer-events:none;transition:opacity .3s;opacity:0'; document.body.appendChild(tq); } tq.textContent = hyp ? (gpM ? '🌋 MEGA PULO!' : '⚡ HIPER PULO!') : pl.jn === 7 ? '🚀 SUPER PULO!' : '🚀 Pulo turbo!'; tq.style.opacity = 1; clearTimeout(tq._t); tq._t = setTimeout(function () { tq.style.opacity = 0; }, 900); } catch (e) {} }
    }
    if (pl.jb > .1 && !pl.gr && pl.coy <= 0 && !pl.dj && pwAct('dpulo') && !astroOn() && !pwAct('anti') && !(pl.fallT > 0)) {   /* 🦘 pulo duplo: um segundo pulo no ar a cada vez que sai do chão (precisa apertar de novo) */
      pl.dj = true; pl.vy = JV * .95; pl.jb = 0; pl.jcut = false; snd(740, .1, 'square', .04, 980); E.burst(pl.x, pl.y + .2, pl.z, 0x86efac, 8);
    }
    if (astroOn()) {   /* vácuo: gravidade fraca; segurar pulo = jetpack (sobe devagar) */
      pl.vy -= (spaceMode ? .25 : 5) * dt; E._thrust = jHeld;
      var dn = !!(K.ArrowDown || K.KeyC || K.ShiftLeft || K.ShiftRight || gpD);
      if (spaceMode) {   /* jetpack do espaço: ACELERA muito forte enquanto segura (até 70 m/s); C/Shift desce; freia sozinho perto da ISS (só na 1ª chegada) */
        var capS = E.issY ? Math.max(-4, Math.min(70, (E.issY + 4 - pl.y) * 1.1)) : 70;
        if (jHeld) { E._boost = Math.min(4, (E._boost || 0) + 1.3 * dt); if (pl.vy < capS) pl.vy = Math.min(pl.vy + (16 + E._boost * 26) * dt, capS); } else E._boost = 0;
        if (dn) pl.vy -= 34 * dt;
        if (pl.vy > capS) pl.vy += (capS - pl.vy) * Math.min(1, 5 * dt);
      } else if (jHeld) pl.vy = Math.min(pl.vy + 20 * dt, 5.5);
      var vmin = spaceMode ? (dn ? -40 : -6) : -9; if (pl.vy < vmin) pl.vy += (vmin - pl.vy) * Math.min(1, 6 * dt);
      if (spaceMode) { if (!jHeld && !dn) pl.vy *= 1 - 1.1 * dt; pl.vx *= 1 - .3 * dt; pl.vz *= 1 - .3 * dt; var rr = Math.hypot(pl.x, pl.z); if (rr > 110) { pl.x *= 110 / rr; pl.z *= 110 / rr; } if (pl.y < 2) { pl.y = 2; pl.vy = 0; } }   /* livre para descer e ver TODOS os andares (e os colegas ao vivo); só o chão segura */
    } else if (pwAct('anti') && !pl.gr && !(pl.ajT > 0 && !jHeld)) {   /* 🪂 antigravidade: sobe devagar de volta se estiver abaixo da plataforma, senão flutua/plana */
      var dn2 = !!(K.ArrowDown || K.KeyC || K.ShiftLeft || K.ShiftRight || gpD); E._thrust = jHeld;   /* 🚀 jetpack: segura pulo = sobe, ↓/X = desce, solto = flutua; se for cair, volta sozinho */
      var vt = jHeld ? 10 : dn2 ? -13 : (E.padY != null && pl.y < E.padY + 1) ? 7 : -2.5; pl.vy += (vt - pl.vy) * Math.min(1, 6 * dt);
    } else { E._thrust = false; pl.vy -= G * (pl.vy < 0 ? 1.15 : (pl.jcut && !jHeld ? 2.2 : 1)) * dt; if (pl.vy < -44) pl.vy = -44; if (pwAct('para') && pl.vy < -3.2) pl.vy = Math.max(-3.2, pl.vy * .7); if (pwAct('asas') && jHeld && pl.vy < -1.4) { pl.vy = Math.max(-1.4, pl.vy * .8); pl.vx += Math.sin(pl.face) * 45 * dt; pl.vz += Math.cos(pl.face) * 45 * dt; } }   /* queda mais pesada, pulo cortado ao soltar o botão; 🪂 paraquedas = queda lenta */
    pl.x += pl.vx * dt; pl.z += pl.vz * dt; side();
    var py = pl.y; pl.y += pl.vy * dt; vert(py);
    for (i = 0; i < HZ.length; i++) { var h = HZ[i]; if (h.hit && h.hit(pl, otm)) { E.kill(h.why || 'hit'); return; } }
    if (pl.y < E.killY) { E.kill('fall'); return; }
    for (i = 0; i < CO.length; i++) { var c3 = CO[i]; if (c3.got) continue; if (pwAct('ima')) { var mdx = pl.x - c3.x, mdy = pl.y + .9 - c3.y, mdz = pl.z - c3.z; if (mdx * mdx + mdy * mdy + mdz * mdz < 100) { var mk = Math.min(1, 5 * dt); c3.x += mdx * mk; c3.y += mdy * mk; c3.z += mdz * mk; c3.m.position.set(c3.x, c3.y, c3.z); } }   /* 🧲 ímã */
      var dx =pl.x - c3.x, dy = pl.y + .9 - c3.y, dz = pl.z - c3.z; if (dx * dx + dy * dy + dz * dz < (c3.pw ? 2.4 : 1.7)) { c3.got = true; c3.m.visible = false; if (c3.pw) { if (PW[c3.pw].onGet) PW[c3.pw].onGet(); else PW[c3.pw].n++; pwPinta(); if (!PW[c3.pw].onGet) E.toast && E.toast((c3.pw === 'gelo' ? '❄️ Moeda de Gelo! Aperte G (livre da lava por 1 min)' : c3.pw === 'plast' ? '🛡️ Moeda de Plástico! Aperte P (livre do raio por 1 min)' : c3.pw === 'anti' ? '🚀 Moeda de Jetpack! Aperte T (1 min): ESPAÇO sobe, ↓ desce. Também liga sozinho se você for cair' : c3.pw === 'astro' ? '🧑‍🚀 Moeda de Astronauta! Aperte F (jetpack por 30 s)' : PW[c3.pw].ic + ' Moeda: ' + PW[c3.pw].nm + '! ' + PW[c3.pw].msg), 2200); } else E.coins++; snd(1320, .08, 'triangle', .05); setTimeout(function () { snd(1760, .12, 'triangle', .05); }, 70); E.burst(c3.x, c3.y, c3.z, 0xfde047, 6); } }
    for (i = 0; i < TR.length; i++) { var tr = TR[i]; if (tr.off) continue; var ex = pl.x - tr.x, ez = pl.z - tr.z; if (ex * ex + ez * ez < tr.r * tr.r && pl.y > tr.y - 1 && pl.y < tr.y + (tr.h || 3)) { if (tr.once) tr.off = true; tr.fn(tr); } }
    if (o.onStep) o.onStep(dt, gt);
  }

  /* ---------- visual ---------- */
  var cullN = 0;
  function visual(dt) {
    var i;
    av.position.set(pl.x, pl.y, pl.z); av.rotation.y = pl.face;
    animAv(av, Math.sqrt(pl.vx * pl.vx + pl.vz * pl.vz), pl.gr, dt);
    var gy = -1e9;
    for (i = 0; i < P.length; i++) { var p = P[i]; if (!p.solid || !near(p, pl.x, pl.z)) continue; var top = p.y + p.hh; if (top <= pl.y + .05 && top > gy && inside(p, pl.x, pl.z, 0)) gy = top; }
    if (gy > -1e8 && av.visible) { blob.visible = true; blob.position.set(pl.x, gy + .03, pl.z); var hh = cl(1 - (pl.y - gy) / 8, .3, 1); blob.scale.set(hh, 1, hh); } else blob.visible = false;
    var cd = E.camD, ca = camAng(), cR = Math.hypot(cd, E.camH), ch = Math.cos(ca) * cR, tx = pl.x + Math.sin(camYaw) * ch, tz = pl.z + Math.cos(camYaw) * ch, ty = pl.y + Math.sin(ca) * cR;   /* câmera em órbita esférica: 360° em volta e de baixo até em cima (analógico direito / arrastar) */
    if (o.camFix) { var f = o.camFix(tx, ty, tz); tx = f[0]; ty = f[1]; tz = f[2]; }
    if (snapCam) { cam.position.set(tx, ty, tz); look.set(pl.x, pl.y + 1.2, pl.z); snapCam = false; }
    else { var k = 1 - Math.exp(-dt * 9), k2 = 1 - Math.exp(-dt * 6); cam.position.x += (tx - cam.position.x) * k; cam.position.z += (tz - cam.position.z) * k; cam.position.y += (ty - cam.position.y) * k2; look.x += (pl.x - look.x) * k; look.z += (pl.z - look.z) * k; look.y += (pl.y + 1.2 - look.y) * k2; }
    /* 🛰️ MEGA PULO: câmera vai para cima do aluno e olha reto para baixo, mostrando a torre inteira para ele escolher onde cair */
    var ovT = (pl.mega && !pl.gr && pl.y - (pl.megaY0 || 0) > 8) ? 1 : 0; if (pl.mega && pl.gr && gt - (pl.megaT || 0) > .3) pl.mega = false;
    E.ov = (E.ov || 0) + (ovT - (E.ov || 0)) * Math.min(1, dt * 2.2); var ov = E.ov < .003 ? 0 : E.ov;
    if (ov > 0) {
      var camY = pl.y + 10, sY = Math.sin(camYaw), cY = Math.cos(camYaw);   /* nunca muito longe da torre: ela aparece grande embaixo */
      cam.position.x += (pl.x - cam.position.x) * ov; cam.position.z += (pl.z + .001 - cam.position.z) * ov; cam.position.y += (camY - cam.position.y) * ov;
      var rt = E.reticle; if (!rt) { var rb = document.querySelector('.obx'); if (rb) { rt = E.reticle = document.createElement('div'); rt.textContent = '⌖'; rt.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:900 46px system-ui;color:#fde047;text-shadow:0 0 6px #000,0 0 12px #000;pointer-events:none;z-index:3;display:none'; rb.appendChild(rt); } }
      if (rt) rt.style.display = ov > .5 ? 'block' : 'none';
      cam.up.set(-sY * ov, 1 - ov, -cY * ov).normalize(); cam.lookAt(pl.x + (look.x - pl.x) * (1 - ov), pl.y - 60 * ov + (look.y - pl.y) * (1 - ov), pl.z + (look.z - pl.z) * (1 - ov));
      if (sc.fog) sc.fog.density = (E._fd || .008) * (1 - .93 * ov);
    } else { cam.up.set(0, 1, 0); cam.lookAt(look); if (sc.fog && E._fdSet) sc.fog.density = E._fd; if (E.reticle) E.reticle.style.display = 'none'; }
    sky.position.copy(cam.position); if (stars) stars.position.copy(cam.position);
    for (i = 0; i < CO.length; i++) if (!CO[i].got) CO[i].m.rotation.y += dt * 3;
    if (lavaM && lavaM.map) { lavaM.map.offset.y += dt * .25; lavaM.map.offset.x += dt * .05; }
    if (seaT) seaT.offset.x += dt * .004;
    for (i = 0; i < PT.length; i++) { var q = PT[i]; if (q.t > 0) { q.t -= dt; q.vy -= 18 * dt; q.m.position.x += q.vx * dt; q.m.position.y += q.vy * dt; q.m.position.z += q.vz * dt; q.m.material.opacity = Math.min(1, q.t * 2); q.m.rotation.x += dt * 6; if (q.t <= 0) q.m.visible = false; } }
    if (o.cullY && ++cullN % 10 === 0) for (i = 0; i < P.length; i++) { var pp = P[i]; pp.mesh.visible = !pp.hid && Math.abs(pp.y - pl.y) < o.cullY; }
    if (o.onFrame) o.onFrame(dt, paused);
  }

  /* ---------- laço ---------- */
  var last = performance.now(), acc = 0, raf = 0, fT = 0, fN = 0, rt = 0;
  function frame(now) {
    if (dead) return; raf = requestAnimationFrame(frame);
    var rdt = Math.min(.1, Math.max(0, (now - last) / 1000)); last = now;
    if (document.hidden) return;
    if (!paused && rt > 3) { fT += rdt; fN++; if (fT >= 2.5) { if (fT / fN > 1 / 44 && qi < QS.length - 1) { qi++; applySize(); } fT = 0; fN = 0; } }
    if (!paused) { rt += rdt; acc += Math.min(rdt, .05) * (window.RBX_SPEED || 1); var n = 0; while (acc >= STEP && n < 6) { step(STEP); acc -= STEP; n++; } if (n >= 6) acc = 0; }
    visual(rdt);
    try { ren.render(sc, cam); } catch (e) { }
  }
  raf = requestAnimationFrame(frame);
  /* ---------- janelas (perguntas, pausa) ---------- */
  E.card = function () { modal.innerHTML = ''; var c = el('div', 'card', null, modal); modal.classList.add('on'); paused = true; K = {}; jHeld = false; stk.id = null; stk.x = stk.y = 0; stick.style.display = 'none'; E.mkey = null; return c; };
  E.hide = function () { modal.classList.remove('on'); modal.innerHTML = ''; paused = false; E.mkey = null; last = performance.now(); };
  E.btn = function (par, txt, cls, fn) { var b = el('button', 'btn' + (cls ? ' ' + cls : ''), txt, par); b.onclick = function (e) { e.stopPropagation(); fn(); }; return b; };
  E.el = el;
  E.pl = pl; if (/[?&](testeobs|testezig|testemoedas)/.test(location.search)) window.__TSE = E; E.ask = function (q, chip, cb, maxD) {
    var c = E.card(); if (chip) el('div', 'chip', chip, c); el('div', 'q', String(q.q), c);
    var A = String(q.a), nd = maxD != null ? maxD : (api.easy && api.easy() ? 2 : 3), seen = {}; seen[A] = 1;
    var ds = (q.d || []).map(String).filter(function (x) { if (seen[x]) return false; seen[x] = 1; return true; }).slice(0, nd);
    var opts = shuf([A].concat(ds)), al = el('div', 'alts', null, c), ex = el('div', 'ex', null, c), done = false, fired = false, bs = [];
    function fin(ok) { if (fired) return; fired = true; cb(ok); }
    function pick(i) {
      if (done || (bs[i] && bs[i].disabled)) return; var ok = opts[i] === A;
      if (!ok && PW.segunda.n > 0) {   /* 🔁 segunda chance: errou, tenta outra sem penalidade */
        PW.segunda.n--; pwPinta(); bs[i].classList.add('no'); bs[i].disabled = true; bs[i].onclick = null; bs[i].style.opacity = .35; snd(300, .2, 'triangle', .05, 500); E.toast && E.toast('🔁 Segunda chance! Tente outra resposta', 1500); return;
      }
      done = true;
      bs.forEach(function (b, j) { b.classList.add(opts[j] === A ? 'ok' : j === i ? 'no' : 'dim'); });
      if (ok) { snd(880, .12, 'square', .05); setTimeout(function () { snd(1320, .16, 'square', .05); }, 110); setTimeout(function () { fin(true); }, 750); }
      else { snd(170, .35, 'sawtooth', .05); ex.style.display = 'block'; ex.textContent = '💡 ' + (q.e || ('A resposta certa é: ' + A)); E.btn(c, 'Continuar ➜', '', function () { fin(false); }); E.mkey = function (e) { if (e.code === 'Enter' || e.code === 'Space') fin(false); }; }
    }
    opts.forEach(function (t, i) { var b = el('button', 'alt c' + i, (i + 1) + ') ' + t, al); b.onclick = function (e) { e.stopPropagation(); pick(i); }; bs.push(b); });
    var helps = el('div', null, null, c); helps.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:8px';
    if (PW.dica.n > 0 && ds.length > 0) {   /* 🎯 dica: apaga uma resposta errada (uso único) */
      var bdica = E.btn(helps, '🎯 Dica (×' + PW.dica.n + ')', 'b2', function () {
        if (done) return; var wr = []; bs.forEach(function (b, j) { if (opts[j] !== A && !b.disabled) wr.push(j); }); if (!wr.length) return;
        var j = wr[Math.floor(Math.random() * wr.length)]; bs[j].classList.add('dim'); bs[j].disabled = true; bs[j].onclick = null; bs[j].style.opacity = .3;
        PW.dica.n--; pwPinta(); snd(980, .12, 'triangle', .05); bdica.style.display = 'none';
      });
    }
    if (PW.meio.n > 0 && ds.length > 1) {   /* ✂️ 50/50: sobra só uma resposta errada */
      var bmeio = E.btn(helps, '✂️ 50/50 (×' + PW.meio.n + ')', 'b2', function () {
        if (done) return; var wr = []; bs.forEach(function (b, j) { if (opts[j] !== A && !b.disabled) wr.push(j); }); if (wr.length < 2) return;
        wr.sort(function () { return Math.random() - .5; }); wr.slice(0, wr.length - 1).forEach(function (j) { bs[j].classList.add('dim'); bs[j].disabled = true; bs[j].onclick = null; bs[j].style.opacity = .3; });
        PW.meio.n--; pwPinta(); snd(980, .12, 'triangle', .05); bmeio.style.display = 'none';
      });
    }
    if (PW.pular.n > 0 && !pularUsado() && !/Bolha/.test(chip || '')) {   /* ⏭️ pular pergunta: só UMA vez por aluno */
      E.btn(helps, '⏭️ Pular pergunta (só 1 vez)', 'b2', function () {
        if (done) return; done = true; PW.pular.n = 0; try { localStorage.setItem(pularKey, '1'); } catch (e) { } pwPinta();
        bs.forEach(function (b) { b.classList.add('dim'); }); ex.style.display = 'block'; ex.textContent = '⏭️ Você pulou esta pergunta. Essa moeda só vale uma vez!'; snd(520, .2, 'triangle', .05, 1040); setTimeout(function () { fin(true); }, 900);
      });
    }
    E.mkey = function (e) { var n = parseInt(e.key, 10); if (n >= 1 && n <= opts.length) pick(n - 1); };
  };
  E.pauseMenu = function () { if (isOpen() || dead) return; var c = E.card(); el('h2', null, '⏸ Pausado', c); if (o.pauseInfo) o.pauseInfo(c); E.btn(c, '▶ Continuar', '', E.hide); E.btn(c, '🪙 O que cada moeda faz', 'b3', E.ajudaMoedas); E.btn(c, '🚪 Sair', 'b2', E.close); E.mkey = function (e) { if (e.code === 'Escape' || e.code === 'Enter') E.hide(); }; };
  /* 🪙 AJUDA: lista de todas as moedas de poder (ícone, tecla e o que faz). Abre por cima do cartão atual (menu inicial ou pausa) e volta para ele. */
  E.ajudaMoedas = function () {
    var old = modal.firstChild, oldKey = E.mkey; if (old) old.style.display = 'none';
    var h = el('div', 'card', null, modal);
    function volta() { if (h.parentNode) h.parentNode.removeChild(h); if (old) old.style.display = ''; E.mkey = oldKey; }
    el('h2', null, '🪙 O que cada moeda faz', h);
    el('p', null, 'Pegue as moedas coloridas pelo caminho. Elas ficam guardadas na lista do canto direito: aperte a tecla indicada (ou toque na linha, no celular) para usar.', h);
    var EXTRA = {
      gelo: 'Moeda azul. Liga sozinha quando você toca na lava: por 1 minuto você é o Homem de Gelo e não se queima. Também dá para ligar antes, com a tecla.',
      plast: 'Moeda laranja. Liga sozinha quando um raio te atinge: por 1 minuto você é o Homem de Plástico e o raio não te machuca.',
      astro: 'Moeda roxa. Veste você de astronauta por 30 segundos: segure ESPAÇO para subir e a seta ↓ para descer.',
      anti: 'Moeda amarela. Jetpack por 10 segundos: segure ESPAÇO para subir e ↓ para descer. Se você cair, ele liga sozinho e te leva de volta para a plataforma.',
      tmais: 'Tira 15 segundos do seu cronômetro na hora.',
      pres: 'Dá um poder sorteado.'
    };
    var list = el('div', null, null, h); list.style.cssText = 'text-align:left;display:flex;flex-direction:column;gap:6px;margin:8px 0';
    PWA.forEach(function (id) {
      var d = PW[id]; if (!d) return; var txt = EXTRA[id] || d.msg; if (!txt) return;
      var r = el('div', null, null, list); r.style.cssText = 'display:flex;gap:10px;align-items:flex-start;background:#f1f5f9;border-radius:12px;padding:7px 10px;border-left:6px solid ' + d.cor;
      var ic = el('span', null, d.ic, r); ic.style.cssText = 'font-size:24px;line-height:1.1';
      var tx = el('div', null, null, r); tx.style.cssText = 'font-weight:700;font-size:14px;line-height:1.35';
      var tt = el('b', null, d.nm + (d.k && !d.auto ? '  [' + d.k + ']' : ''), tx); tt.style.display = 'block';
      el('span', null, txt, tx);
    });
    E.btn(h, '⬅ Voltar', '', volta);
    E.mkey = function (e) { if (e.code === 'Escape' || e.code === 'Enter') volta(); };
  };

  bPause.onclick = function (e) { e.stopPropagation(); E.pauseMenu(); };
  bClose.onclick = function (e) { e.stopPropagation(); E.close(); };

  /* ---------- fantasmas (jogadores ao vivo) ---------- */
  var GH = {};
  var GCOL = ['#38bdf8', '#f472b6', '#a3e635', '#fbbf24', '#c084fc', '#fb7185', '#2dd4bf', '#f97316'];
  E.ghost = function (id, nick, x, y, z, info, at) {
    var gh = GH[id];
    if (!gh) {
      var cc = GCOL[hashS(id) % GCOL.length]; gh = GH[id] = { av: mkAvatar({ skin: '#ffe4c4', shirt: cc, pants: '#334155', hair: '#1f2937' }, true), x: x, y: y, z: z, tx: x, ty: y, tz: z, lab: null, txt: '' };
      sc.add(gh.av);
      var c = document.createElement('canvas'); c.width = 256; c.height = 64; var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding;
      var m = new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false }); gh.lab = new T.Sprite(m); gh.lab.scale.set(2.6, .65, 1); gh.lab.renderOrder = 5; sc.add(gh.lab); gh.cv = c; gh.tex = t; DSP.push(m, t);
    }
    var txt = nick + (info ? ' · ' + info : '');
    if (txt !== gh.txt) { gh.txt = txt; var g = gh.cv.getContext('2d'); g.clearRect(0, 0, 256, 64); g.fillStyle = 'rgba(15,23,42,.72)'; rr(g, 4, 8, 248, 48, 20); g.fill(); g.fillStyle = '#fff'; g.font = '900 26px Nunito,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt.slice(0, 22), 128, 33); gh.tex.needsUpdate = true; }
    gh.tx = x; gh.ty = y; gh.tz = z; gh.seen = at || Date.now(); gh.vis = true;
  };
  E.ghostHide = function (id) { var gh = GH[id]; if (gh) gh.vis = false; };
  E.ghostsTick = function (dt) {
    for (var id in GH) {
      var gh = GH[id], on = gh.vis && Date.now() - gh.seen < 12000; gh.av.visible = gh.lab.visible = on; if (!on) continue;
      var k = 1 - Math.exp(-dt * 5), ox = gh.x, oz = gh.z; gh.x += (gh.tx - gh.x) * k; gh.y += (gh.ty - gh.y) * k; gh.z += (gh.tz - gh.z) * k;
      var vx = (gh.x - ox) / Math.max(dt, .001), vz = (gh.z - oz) / Math.max(dt, .001), sp = Math.sqrt(vx * vx + vz * vz);
      if (sp > .3) gh.av.rotation.y = Math.atan2(vx, vz);
      gh.av.position.set(gh.x, gh.y, gh.z); gh.lab.position.set(gh.x, gh.y + 2.4, gh.z); animAv(gh.av, Math.min(sp, 7), Math.abs(gh.ty - gh.y) < .3, dt);
    }
  };

  /* ---------- fechar ---------- */
  E.close = function () {
    if (dead) return; if (o.beforeClose) { try { o.beforeClose(); } catch (e) { } }
    dead = true; cancelAnimationFrame(raf); try { if (window.RBXM) RBXM.desligar(); } catch (e) { }
    window.removeEventListener('resize', onRs); window.removeEventListener('pointermove', pm); window.removeEventListener('pointerup', pu); window.removeEventListener('pointercancel', pu);
    window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('blur', bl);
    try {
      E.clear(); sc.children.slice().forEach(function (ch) { if (ch !== s.ambient && ch !== s.sun) sc.remove(ch); });
      var k; for (k in GC) GC[k].dispose(); for (k in TX) TX[k].dispose(); for (k in MC) MC[k].dispose(); DSP.forEach(function (x) { try { x.dispose(); } catch (e) { } });
      s.sun.castShadow = sunCS; ren.shadowMap.enabled = shm; ren.setSize(s.W, s.H, false); cam.aspect = s.W / s.H; cam.updateProjectionMatrix(); sc.fog = null; cv.classList.remove('obc');
    } catch (e) { }
    if (cv.parentNode === root) root.removeChild(cv);
    if (root.parentNode) root.parentNode.removeChild(root);
    try { if (AC && AC.close) AC.close(); } catch (e) { }
    if (api.onClose) api.onClose();
  };
  E.dead = function () { return dead; };
  window.__rbxObby = E;
  return E;
}

/* ===== Ao vivo: "Jogar com a turma" (usa a ação existente acao=rbxlive do Apps Script; sem ação nova) =====
   sala = <jogo>_<turma do login> (+ código de 4 dígitos opcional). Campos: p = progresso (número), v = posição x/z empacotada,
   est (≤10 chars) = estado + altura + tempo. Polling 1,5 s só com a aba visível e sem sobrepor requisições. Se falhar, o jogo segue solo. */
function LIVE(gameKey) {
  var L = { on: false, ok: false, fails: 0, players: {}, clockOff: 0, sala: '', busy: false, timer: 0, me: { p: 0, v: 0, s: 'w' }, lastOk: 0 };
  var login = String(window.RBX_LOGIN || '');
  L.can = !!(window.EDU_ENDPOINT && /^[A-Za-z0-9]{3,12}$/.test(login) && login !== 'mestre');
  L.login = login;
  L.turma = login.replace(/^\d+/, '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8) || 'geral';
  L.nick = function () { var n = ''; try { n = (window.RBX_NICK_ATUAL && window.RBX_NICK_ATUAL()) || ''; } catch (e) { } n = String(n).trim(); if (n) return n.slice(0, 16); var m = login.match(/^\d+/); return m ? 'Aluno nº ' + m[0] : 'Jogador'; };
  L.now = function () { return Date.now() + L.clockOff; };
  L.start = function (code) { if (!L.can) return false; code = String(code || '').replace(/\D/g, '').slice(0, 4); L.sala = (gameKey + "_" + L.turma + code).slice(0, 20); L.on = true; L.fails = 0; L.send(); clearInterval(L.timer); L.timer = setInterval(function () { if (!document.hidden) L.send(); }, 1500); return true; };
  L.send = function (est) {
    if (!L.on || L.busy) return; L.busy = true;
    var me = L.me, u = window.EDU_ENDPOINT + (window.EDU_ENDPOINT.indexOf('?') < 0 ? '?' : '&') + 'acao=rbxlive&sala=' + encodeURIComponent(L.sala) + '&login=' + encodeURIComponent(login) +
      '&nick=' + encodeURIComponent(L.nick()) + '&pos=' + Math.round(me.p) + '&vidas=' + Math.round(me.v) + '&est=' + encodeURIComponent(String(est || me.s).slice(0, 10));
    var t0 = Date.now(), done = false, to = setTimeout(function () { if (!done) { done = true; L.busy = false; L.fails++; } }, 8000);
    try {
      fetch(u).then(function (r) { return r.json(); }).then(function (d) {
        if (done) return; done = true; clearTimeout(to); L.busy = false;
        if (!d || !d.players) { L.fails++; return; }
        L.ok = true; L.fails = 0; L.lastOk = Date.now(); L.clockOff = d.now - (t0 + Date.now()) / 2;
        var o = {}; for (var k in d.players) if (k !== login && d.players[k].s !== 'saiu') o[k] = d.players[k]; L.players = o;
        if (L.onData) L.onData(o);
      }).catch(function () { if (done) return; done = true; clearTimeout(to); L.busy = false; L.fails++; });
    } catch (e) { done = true; clearTimeout(to); L.busy = false; L.fails++; }
  };
  L.stop = function () { if (!L.on) return; clearInterval(L.timer); L.busy = false; L.send('saiu'); L.on = false; };
  /* empacotamento: v = (x*10+50000)*1e5 + (z*10+50000) ; est = letra + altura (dm, +100 m de folga, 4 díg.) + '_' + segundos */
  L.packV = function (x, z) { return (cl(Math.round(x * 10), -49999, 49999) + 50000) * 100000 + (cl(Math.round(z * 10), -49999, 49999) + 50000); };
  L.unV = function (v) { v = Number(v) || 0; var a = Math.floor(v / 100000), b = v - a * 100000; return [(a - 50000) / 10, (b - 50000) / 10]; };
  L.packS = function (st, y, sec) { var yy = cl(Math.round((y + 100) * 10), 0, 9999); return st + ('000' + yy).slice(-4) + '_' + cl(Math.round(sec), 0, 9999); };
  L.unS = function (s) { s = String(s || ''); var m = s.match(/^([a-z])(\d{4})_(\d+)$/); if (!m) return { st: s.charAt(0) || '?', y: 0, sec: 0, raw: s }; return { st: m[1], y: Number(m[2]) / 10 - 100, sec: Number(m[3]) }; };
  /* largada simultânea: cada um propõe um horário (segundos do servidor mod 1e5) em est='w'+ddddd; todos adotam o menor ainda válido */
  L.proposal = function (others, cur, lead) {
    var now = L.now() / 1000, best = cur == null ? Math.ceil(now + (lead || 8)) : cur, base = Math.floor(now / 100000) * 100000;
    for (var k in others) { var s = String(others[k].s || ''); if (/^w\d{5}$/.test(s)) { var v = base + Number(s.slice(1)); if (v < now - 50000) v += 100000; if (v > now + 1 && v < best) best = v; } }
    return best;
  };
  return L;
}

/* placar lateral ao vivo: rows = [{n, a, b, me}] já ordenadas */
function BOARD(E, title, rows) {
  var sb = E.sb; if (!rows || rows.length < 2) { sb.style.display = 'none'; return; }
  sb.style.display = 'block'; var html = [];
  sb.textContent = ''; el('b', null, title, sb);
  rows.slice(0, 8).forEach(function (r, i) { el('div', r.me ? 'me' : '', (i + 1) + 'º ' + r.n + ' · ' + r.a + (r.b ? ' · ' + r.b : ''), sb); });
}

/* sala de espera com largada simultânea; onGo(startSecServidor|null, multi) */
function LOBBY(E, L, title, onGo, onBack) {
  var c = E.card(), myStart = null, iv = 0, view = 0;
  el('h2', null, '👥 ' + title, c);
  if (!L.can) { el('p', null, 'O modo turma precisa do login do RobIox (entre com seu login da escola). Você pode jogar sozinho.', c); E.btn(c, '▶ Jogar sozinho', '', function () { onGo(null, false); }); E.btn(c, '↩ Voltar', 'b2', onBack); return; }
  el('p', null, 'Sala da turma ' + L.turma.toUpperCase() + '. Código do professor (opcional, 4 números) para uma sala única:', c);
  var inp = el('input', null, null, c); inp.type = 'tel'; inp.maxLength = 4; inp.placeholder = '----'; inp.value = LS('rbx_obby_sala') || '';
  el('div', null, null, c);
  E.btn(c, '🚪 Entrar na sala', '', enter); E.btn(c, '↩ Voltar', 'b2', onBack);
  E.mkey = function (e) { if (e.code === 'Enter') enter(); };
  function enter() {
    var code = String(inp.value || '').replace(/\D/g, '').slice(0, 4); LS('rbx_obby_sala', code);
    L.me.s = 'w'; L.start(code); view = 1;
    c.innerHTML = ''; el('h2', null, '👥 ' + title, c); var info = el('p', null, 'Conectando à sala…', c), big = el('div', null, '', c), list = el('div', null, null, c);
    big.style.cssText = 'font:900 54px Nunito,Arial;color:#7c3aed;min-height:10px';
    list.style.cssText = 'text-align:left;font-weight:800;margin:8px auto;max-width:360px;max-height:30vh;overflow:auto';
    E.btn(c, '▶ Começar agora (sozinho)', 'b3', function () { stop(); onGo(null, true); });
    E.btn(c, '↩ Sair da sala', 'b2', function () { stop(); L.stop(); onBack(); });
    E.mkey = null;
    iv = setInterval(function () {
      if (E.dead()) { stop(); return; }
      var o = L.players, ks = Object.keys(o), wait = {}, nw = 0;
      list.textContent = ''; el('div', null, '🟢 ' + L.nick() + ' (você)', list);
      ks.forEach(function (k) { var s = String(o[k].s || ''); var w = s.charAt(0) === 'w'; if (w) { wait[k] = o[k]; nw++; } el('div', null, (w ? '🟢 ' : '🏃 ') + (o[k].n || 'Colega') + (w ? '' : ' (já jogando)'), list); });
      if (!L.ok && L.fails >= 3) { info.textContent = '⚠️ Servidor indisponível agora. Toque em "Começar agora" para jogar sozinho.'; return; }
      if (!L.ok) return;
      if (nw >= 1) { myStart = L.proposal(wait, myStart, 8); L.me.s = 'w' + ('0000' + (myStart % 100000)).slice(-5); var left = myStart - L.now() / 1000; info.textContent = 'Largada simultânea com ' + (nw + 1) + ' jogadores!'; big.textContent = left > 0 ? String(Math.ceil(left)) : 'VAI!'; if (left <= 0) { stop(); onGo(myStart, true); } }
      else { myStart = null; L.me.s = 'w'; big.textContent = ''; info.textContent = 'Aguardando colegas… (a largada começa quando houver 2 ou mais na sala)'; }
    }, 250);
  }
  function stop() { clearInterval(iv); iv = 0; }
}

/* ===================== TOWER OF SKY ===================== */
function towerStart(api) {
  var easy = !!(api.easy && api.easy()), FL = Number(window.TOWER_FL) || (easy ? 27 : 36), CP = (Number(window.TOWER_FL) >= 100 ? 5 : 2), FH = 3.6, RR = 8.6, NS = 3;
  /* 🪜 atalho encostado no pilar: 25% dos andares em trechos espalhados de tamanhos variados (5%, 10%, 8%, 4%, 6%...) */
  var EN = Math.max(2, Math.round(FL * .25)), PCT = [.05, .10, .08, .04, .06], SEGS = [], soma = 0;
  for (var qa = 0; soma < EN; qa++) { var sz = Math.max(1, Math.min(6, Math.round(PCT[qa % PCT.length] * FL))); if (soma + sz > EN) sz = EN - soma; SEGS.push(sz); soma += sz; }
  var EI = [], zona = (FL - 1) / SEGS.length;
  for (var qb = 0; qb < SEGS.length; qb++) { var st0 = Math.floor(zona * qb + (zona - SEGS[qb]) / 2); EI.push([Math.max(0, Math.min(FL - 1 - SEGS[qb], st0)), SEGS[qb], qb % 2]); }   /* trechos alternados: 0 = escada normal, 1 = ESCADA ROLANTE */
  function escRol(k) { for (var q = 0; q < EI.length; q++) if (k >= EI[q][0] && k < EI[q][0] + EI[q][1]) return EI[q][2] === 1; return false; }
  function escInt(k) { if (k < 0 || k >= FL) return false; for (var q = 0; q < EI.length; q++) if (k >= EI[q][0] && k < EI[q][0] + EI[q][1]) return true; return false; }
  var CAMT = !!window.RBX_CAMMODE; window.RBX_CAMMODE = false;   /* 📷 torre duplicada: controle pela webcam (ranking e progresso separados) */
  var login = String(window.RBX_LOGIN || ''), RK = 'rbx_towersky_rank' + (CAMT ? '_cam' : '') + (login ? '_' + login : '');
  var running = false, finished = false, tm = 0, pen = 0, cpF = 0, maxF = 0, qOk = 0, qErr = 0, paid = false, asking = false, hudT = 0, skyT = 0, multi = false, liveT = 0;
  var L = LIVE(CAMT ? 'towercam' : 'tower'), annDone = {};
  var E = OBBY(api, {
    fogD: .010, cullY: 30,
    camFix: function (x, y, z) { var d = Math.sqrt(x * x + z * z); if (d < 3.6) { var k = 3.6 / Math.max(d, .05); x *= k; z *= k; } return [x, y, z]; },
    onDeath: function (w) { E.toast(w === 'lava' ? '🔥 Lava! Voltando ao checkpoint' : w === 'zap' ? '⚡ Raio! Voltando ao checkpoint' : w === 'bar' ? '💥 Barreira! Voltando ao checkpoint' : '💨 Caiu! Voltando ao checkpoint', 1600); },
    onFrame: onFrame, beforeClose: payout,
    pauseInfo: function (c) { E.el('p', null, '⏱ ' + fmtT(tm + pen) + ' · Andar ' + curF() + '/' + FL + ' · Checkpoint ' + (cpF / CP), c); }
  });
  if (!E) return;
  if (CAMT) { E.camCtl = true; if (window.RBX_CAM) RBX_CAM.start({ root: E.root, alvo: function () { return !!E.root.parentNode && !E.dead(); } }); }
  E.setSky(0x3f9cff, 0xd8f0ff, 0xd8f0ff, .008); E.sea(-26);
  for (var c0 = 0; c0 < 26; c0++) { var a0 = Math.random() * 6.283, d0 = 26 + Math.random() * 70; E.cloud(Math.cos(a0) * d0, -14 + Math.random() * (FL * FH + 40), Math.sin(a0) * d0, 6 + Math.random() * 10, .85); }
  var PAL = [0x60a5fa, 0x34d399, 0xfbbf24, 0xf472b6, 0xa78bfa, 0x22d3ee, 0xfb7185, 0x4ade80];
  var pads = [];

  function curF() { return cl(Math.floor((E.pl.y + .3) / FH), 0, FL); }
  function padPos(k) { var th = k * Math.PI; return { x: Math.cos(th) * RR, z: Math.sin(th) * RR, th: th, yaw: -th }; }
  function getQ() {
    var q = null, top = '';
    try { var ts = api.topics ? api.topics() : []; top = ts[Math.floor(Math.random() * ts.length)]; q = api.B.make(api.ANO, top, api.tier ? api.tier() : 2); } catch (e) { q = null; }
    if (!q || q.q == null) { var a = 3 + Math.floor(Math.random() * 7), b = 2 + Math.floor(Math.random() * 8); q = { q: 'Quanto é ' + a + ' × ' + b + '?', a: String(a * b), d: [String(a * b + a), String(a * b - b), String(a * b + 1)], e: a + ' × ' + b + ' = ' + (a * b) }; }
    q.topic = q.topic || top; q._chip = (api.B && api.B.TN && api.B.TN[top]) || 'Pergunta'; return q;
  }
  function pickT(d, k, prev, r) {
    var Lt = [['n', 4 - 2.4 * d], ['mov', 1], ['van', .9], ['spin', k >= 1 ? .9 : 0], ['lava', k >= 2 ? .9 : 0], ['bar', k >= 3 ? .8 : 0], ['zap', k >= 4 ? .8 : 0], ['beam', k >= 6 ? .6 : 0], ['zig', k >= 1 ? .85 : 0], ['esse', k >= 2 ? .8 : 0], ['ele', k >= 2 ? .8 : 0], ['ele2', k >= 5 ? .6 : 0], ['pedras', k >= 1 ? .8 : 0], ['degraus', k >= 1 ? .7 : 0], ['elev', k >= 3 ? .8 : 0], ['esteira', k >= 4 ? .7 : 0], ['quebra', k >= 2 ? .9 : 0], ['spin2', k >= 2 ? .8 : 0], ['spin3', k >= 4 ? .7 : 0], ['newton', k >= 3 ? .8 : 0], ['planeta', k >= FL * .55 ? 1.3 : 0]], tot = 0, i;   /* planetas só na parte de cima da torre, misturados com as outras plataformas */
    if (/[?&]testezig/.test(location.search)) Lt = [['zig', 3], ['esse', 2], ['ele', 2], ['ele2', 2]];
    else if (/[?&]testeobs/.test(location.search) && k >= FL * .55) Lt = (k % 5 === 1) ? [['spin3', 1], ['spin2', 1]] : [['planeta', 1.6], ['n', 1.2], ['mov', 1]];   /* teste: só na parte de cima (planetas nunca enterrados no chão) */   /* modo de teste ?testeobs: andares ímpares = 3 pontes giratórias compridas seguidas; pares = planetas misturados */
    for (i = 0; i < Lt.length; i++) { if (Lt[i][0] === prev && prev !== 'n') Lt[i][1] *= .2; tot += Lt[i][1]; }
    var x = r() * tot; for (i = 0; i < Lt.length; i++) { x -= Lt[i][1]; if (x <= 0) return Lt[i][0]; } return 'n';
  }

  /* torre: cada andar = meia volta da espiral com NS obstáculos (metade dos de antes); checkpoint com pergunta a cada CP andares */
  var SVK = 'rbx_tsv' + FL + (CAMT ? 'c' : '') + (login ? '_' + login : ''), curSeed = 0, SVID = 'towersky' + FL + (CAMT ? 'c' : '');
  /* 💾 checkpoint salvo no aparelho (localStorage) E na conta do aluno (api.prog -> nuvem), para não se perder ao trocar de Chromebook/limpar o navegador; vale o mais recente */
  function svGet() { var a = null, b = LS(SVK); try { a = api.prog && api.prog.get(SVID); } catch (e) { } if (a && !(a.f > 0 && a.seed)) a = null; if (b && !(b.f > 0 && b.seed)) b = null; return a && b ? ((a.d || 0) >= (b.d || 0) ? a : b) : (a || b); }
  function svSet(v) { LS(SVK, v); try { if (api.prog) api.prog.set(SVID, v); } catch (e) { } }
  function svDel() { LS(SVK, null); try { if (api.prog) api.prog.del(SVID); } catch (e) { } }
  function build(seed) {
    curSeed = seed; E.clear(); E.powerReset(); var r = rng(seed), k, i, spH = [];
    pads = []; cpF = 0; maxF = 0; spF = 0; annDone = {};
    var pil = new T.Mesh(E.geo('pil', function () { return new T.CylinderGeometry(2.1, 2.6, 1, 22); }), new T.MeshLambertMaterial({ color: E.col(0xe2e8f0), map: E.cvTex('brick', 64, 128, function (g, w, h) { g.fillStyle = '#f8fafc'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(71,85,105,.45)'; g.lineWidth = 2; for (var yy = 0; yy < h; yy += 16) { g.beginPath(); g.moveTo(0, yy); g.lineTo(w, yy); g.stroke(); for (var xx = ((yy / 16) % 2) * 16; xx < w; xx += 32) { g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx, yy + 16); g.stroke(); } } g.fillStyle = 'rgba(56,189,248,.35)'; g.fillRect(0, 0, w, 6); }, true) }));
    E.towerTop = FL * FH + 8; pil.material.map.repeat.set(6, FL * 2); E.own(pil.material); var ph = FL * FH + 10; pil.scale.set(1, ph, 1); pil.position.set(0, ph / 2 - 3, 0); E.add(pil); var pilC = E.plat({ x: 0, y: ph - 3, z: 0, shape: 'cyl', r: 2.45, h: ph, col: 0xe2e8f0 }); pilC.mesh.visible = false;   /* pilar central sólido (não dá para atravessar) */
    E.plat({ x: 0, y: 0, z: 0, shape: 'cyl', r: 12.5, h: 3, col: 0x4ade80 });
    for (var ci = 0; ci < 10; ci++) { var ca = ci / 10 * 6.283; E.cloud(Math.cos(ca) * 13, -2.5, Math.sin(ca) * 13, 7, .9, null, true); }
    for (k = 0; k <= FL; k++) {
      var y = k * FH, pp = padPos(k);
      if (k > 0) {
        var isCP = (k % CP === 0 && k < FL), isTop = k === FL, sz = isTop ? 5.6 : isCP ? 5 : 4.2;
        var pad = E.plat({ x: pp.x, y: y, z: pp.z, w: sz, d: sz, h: 1, yaw: pp.yaw, col: isTop ? 0xfacc15 : isCP ? 0x22c55e : 0xe2e8f0 });
        pad.fl = k; pads[k] = pad; pad.land = onPad;
        var ox = Math.cos(pp.th) * (sz / 2 + .9), oz = Math.sin(pp.th) * (sz / 2 + .9);
        var lsz = Math.min(1.4, sz * .3), loff = sz / 2 - lsz * .7 - .1;   /* número do andar ESTAMPADO no chão da plataforma */
        E.stamp(String(k), pp.x + Math.cos(pp.th) * loff, y + .01, pp.z + Math.sin(pp.th) * loff, lsz, isCP ? 'rgba(21,128,61,.9)' : isTop ? 'rgba(161,98,7,.92)' : null);
        if (isCP) mkGate(pad, pp, y, sz);
        if (isTop) mkTop(pp, y);
        if (k < FL - 1 && k % CP !== 0 && !escInt(k) && (/[?&]testeobs/.test(location.search) || (k * 37 + 11) % 8 === 0)) mkBolha(k, pp, y);
      }
      if (k === FL) break;
      var d = k / Math.max(1, FL - 1), prev = '';
      if (escInt(k)) {   /* 🪜 ATALHO: escada contínua encostada no pilar (sem obstáculos), em 3 trechos que somam ~20% da espiral; o caminho de fora continua com obstáculos */
        var NE = 14, RI = 3.35, ult = !escInt(k + 1) || k + 1 >= FL;
        var ROL = escRol(k), sArr = []; for (var si = 0; si <= (ult ? NE : NE - 1); si++) { var tS = pp.th + Math.PI * si / NE, yS = y + FH * si / NE; var pnt = (si === 0 && !escInt(k - 1)) || si === NE, rS = pnt ? 4.75 : RI; var sp0 = E.plat({ x: Math.cos(tS) * rS, y: yS, z: Math.sin(tS) * rS, w: pnt ? 4.3 : 1.45, d: .95, h: .45, yaw: -tS, col: ROL && !pnt ? (si % 2 ? 0xe2e8f0 : 0x94a3b8) : (si % 2 ? 0xf59e0b : 0xfbbf24) }); sp0.esc = 1; sArr.push(sp0); if (ROL && !pnt) sp0.rol = 1;   /* degraus estreitos colados no pilar; 1º e último degrau compridos ligam ao andar */ }
        for (var sj = 0; sj < sArr.length; sj++) if (sArr[sj].rol) { var tj = pp.th + Math.PI * sj / NE, tn = tj + Math.PI / NE, ddx = Math.cos(tn) * RI - sArr[sj].x, ddz = Math.sin(tn) * RI - sArr[sj].z, dl = Math.sqrt(ddx * ddx + ddz * ddz) || 1; sArr[sj].rvx = ddx / dl * 2.6; sArr[sj].rvz = ddz / dl * 2.6; }   /* ESCADA ROLANTE: a esteira leva o aluno para cima, sem precisar andar */
        if (!escInt(k - 1)) E.stamp(ROL ? '🛗 ROLANTE' : '🪜 ESCADA', Math.cos(pp.th) * 4.75, y + .02, Math.sin(pp.th) * 4.75, .75, ROL ? 'rgba(71,85,105,.95)' : 'rgba(180,83,9,.92)');   /* estampado no 1º degrau comprido */
      }
      var pl3 = 0;   /* andar de planetas: os 3 lugares do andar viram 3 planetas bem separados */
      for (i = 1; i <= NS; i++) {
        var th = pp.th + Math.PI * i / (NS + 1), t = pl3 > 0 ? (pl3--, 'planeta') : pickT(d, k, prev, r); if (t === 'planetas3') { t = 'planeta'; if (i === 1) pl3 = NS - 1; }
        if (t === 'spin2' || t === 'spin3') { var spc = 0; for (var shi = Math.max(0, spH.length - 15); shi < spH.length; shi++) spc += spH[shi]; if (spc >= 3) t = 'n'; }   /* ponte giratória comprida: no máximo 3 a cada 5 andares */
        spH.push(t === 'spin2' || t === 'spin3' ? 1 : 0); prev = t;
        var rad = (t === 'spin' || t === 'bar' || t === 'spin2' || t === 'spin3') ? RR : RR + (r() - .5) * .6, x = Math.cos(th) * rad, z = Math.sin(th) * rad, py = y + FH * i / (NS + 1), yaw = -th;
        var s = (3.7 - .5 * d) * (.95 + r() * .1)   /* plataformas maiores = menos vão entre elas */, col = PAL[(k + i) % PAL.length];
        var op = { col: col, ph: r() * 6, r: r, w: t === 'spin' ? .7 + .6 * d : t === 'bar' ? 1.1 + .8 * d : 1 + .6 * d, per: 3.9 - .45 * d };
        if (t === 'mov') { if (r() < .4) op.ay = .8; else { op.ax = Math.cos(th) * 1.3; op.az = Math.sin(th) * 1.3; } }
        var ob = E.obs(t, x, py, z, yaw, s, op);
        if (k >= FL * .5 && ob && ob.mesh && ['n', 'mov', 'beam', 'spin', 'spin2', 'spin3'].indexOf(t) >= 0 && r() < .5) { var NEONS = [0x22d3ee, 0xf472b6, 0xa3e635, 0xfacc15, 0xc084fc, 0xfb923c], nc = NEONS[(k + i) % NEONS.length]; ob.mesh.material = E.lam(nc, { em: nc }); }   /* NEON lá em cima */
        if (['n', 'beam', 'zig', 'esse', 'ele', 'ele2', 'pedras', 'degraus'].indexOf(t) >= 0 && r() < .4) E.coin(x, py + 1.3, z);
        else if (['n', 'beam', 'mov', 'pedras', 'degraus'].indexOf(t) >= 0 && k > 1) { var pk13 = (k * 5 + i * 2) % 13; if (pk13 === 3) E.pcoin(x, py + 1.5, z, 'gelo'); else if (pk13 === 8) E.pcoin(x, py + 1.5, z, 'plast'); else if (pk13 === 11) E.pcoin(x, py + 1.5, z, 'anti'); else { var pk37 = (k * 7 + i * 3) % 37, NCO = ['dpulo', 'para', 'tempo', 'esc', 'fant', 'ima', 'dica', 'pular']; var NC2 = ['tramp', 'tele', 'mapa', 'asas', 'gato', 'bolha', 'raio', 'anc', 'meio', 'segunda', 'tmais', 'pres']; var nc = NCO[pk37 % 8]; if (pk37 < 16 && !(nc === 'pular' && E.pularUsado())) E.pcoin(x, py + 1.5, z, nc); else if (pk37 >= 16 && pk37 < 22) E.pcoin(x, py + 1.5, z, NC2[(k * 3 + i) % 12]); } }   /* mais moedinhas de poder (sem r()) */   /* moedinhas de poder (sem r(), para não mudar o mapa) */
      }
    }
    if (FL >= 200) [.42, .72].forEach(function (fr) { var kk = Math.round(FL * fr); while (kk % CP === 0) kk++; var pq = padPos(kk); E.pcoin(pq.x, kk * FH + 1.6, pq.z, 'astro'); });   /* 2 moedas de astronauta no caminho */
    mkISS();
    var sp = padPos(0); E.setSpawn(sp.x, 0, sp.z - 2.5, Math.PI); E.respawn(); E.setKill(0);
    if (/[?&]testeiss/.test(location.search)) { var pt = padPos(FL); E.setSpawn(pt.x, FL * FH, pt.z, Math.atan2(Math.sin(pt.th), -Math.cos(pt.th))); E.respawn(); E.setKill(FL * FH); maxF = spF = FL - 1; }   /* teste: começa no topo, para entrar na ISS */
    if (/[?&]testealto/.test(location.search)) { var ka = Math.round(FL * .6); while (ka % CP === 0) ka++; var pa = padPos(ka); E.setSpawn(pa.x, ka * FH, pa.z, Math.atan2(Math.sin(pa.th), -Math.cos(pa.th))); E.respawn(); E.setKill(ka * FH); maxF = spF = ka; }   /* teste: já começa lá em cima, onde ficam os planetas */
  }
  /* 🛰️ ESTAÇÃO ESPACIAL INTERNACIONAL acima da torre: depois do topo, o aluno entra no espaço (traje de astronauta) e flutua até ela */
  var issY = 0, issArrived = false, hubTold = false;
  function mkISS() {
    if (FL < 200) { E.issY = 0; return; }   /* ISS e Hubble só na torre de 200 andares */
    issY = FL * FH + 62; issArrived = false; hubTold = false; var y0 = issY; E.issY = y0;
    var tp = padPos(FL), CX = -Math.cos(tp.th) * 38, CZ = -Math.sin(tp.th) * 38;   /* ao lado do topo: a subida fica livre */
    var branco = E.lam(0xf1f5f9, { em: 0x5b6472 }), cinza = E.lam(0xb8c0cc, { em: 0x3b4452 }), ouro = E.lam(0xe0a526, { em: 0x7a5410 }), prata = E.lam(0xd6dbe3, { em: 0x4a5260 }), escuro = E.lam(0x334155, { em: 0x111827 });
    /* painel solar: azul-escuro com grade de células */
    var cvp = document.createElement('canvas'); cvp.width = cvp.height = 64; var gp = cvp.getContext('2d'); gp.fillStyle = '#12306b'; gp.fillRect(0, 0, 64, 64); gp.strokeStyle = '#3f6fd1'; gp.lineWidth = 2; for (var gi = 0; gi <= 64; gi += 16) { gp.beginPath(); gp.moveTo(gi, 0); gp.lineTo(gi, 64); gp.moveTo(0, gi); gp.lineTo(64, gi); gp.stroke(); } gp.strokeStyle = '#d8a52e'; gp.lineWidth = 4; gp.strokeRect(0, 0, 64, 64);
    var txp = new T.CanvasTexture(cvp); txp.wrapS = txp.wrapT = T.RepeatWrapping; txp.repeat.set(3, 2); var painel = new T.MeshLambertMaterial({ map: txp, emissive: 0x0a1a40 });
    var PL = function (o) { o.x += CX; o.z += CZ; return E.plat(o); };
    function cyl(ax, a0, a1, r, mat, off, hy, hx, hz) {   /* cilindro horizontal visível + caixa de colisão invisível; ax = 'x' ou 'z' */
      var len = a1 - a0, mid = (a0 + a1) / 2, g = E.geo('iss' + ax + r + '_' + len, function () { var q = new T.CylinderGeometry(r, r, len, 24); if (ax === 'x') q.rotateZ(Math.PI / 2); else q.rotateX(Math.PI / 2); return q; });
      var m = new T.Mesh(g, mat), x = ax === 'x' ? mid : off, z = ax === 'x' ? off : mid; m.position.set(hx + x, hy, hz + z); E.add(m);
      var p = E.plat({ x: hx + x, y: hy + r, z: hz + z, w: ax === 'x' ? len : 2 * r, d: ax === 'x' ? 2 * r : len, h: 2 * r, yaw: 0, mat: mat }); p.mesh.visible = false; p.hid = true; return m;
    }
    function anel(ax, pos, r, hy, hx, hz, off) { var g = E.geo('issR' + ax + r, function () { var q = new T.CylinderGeometry(r + .08, r + .08, .5, 24); if (ax === 'x') q.rotateZ(Math.PI / 2); else q.rotateX(Math.PI / 2); return q; }); var m = new T.Mesh(g, ouro); m.position.set(hx + (ax === 'x' ? pos : off), hy, hz + (ax === 'x' ? off : pos)); E.add(m); }
    /* === ISS: fileira de módulos pressurizados (eixo x) === */
    cyl('x', -24, -15, 2.0, branco, 0, y0, CX, CZ); anel('x', -15, 2.0, y0, CX, CZ, 0);       /* Zvezda (russo) */
    cyl('x', -15, -8, 2.3, prata, 0, y0, CX, CZ); anel('x', -8, 2.3, y0, CX, CZ, 0);          /* Zarya */
    cyl('x', -8, -4, 2.7, cinza, 0, y0, CX, CZ);                                              /* Unity (nó) */
    cyl('x', -4, 7, 2.5, branco, 0, y0, CX, CZ); anel('x', 7, 2.5, y0, CX, CZ, 0);            /* Destiny (laboratório) */
    cyl('x', 7, 11, 2.7, cinza, 0, y0, CX, CZ);                                               /* Harmony (nó) */
    cyl('z', 2.7, 12, 2.2, branco, 9, y0, CX, CZ); cyl('z', -12, -2.7, 2.2, branco, 9, y0, CX, CZ);   /* Columbus e Kibo */
    cyl('x', 11, 17, 2.1, prata, 0, y0, CX, CZ);                                              /* ponte de ligação */
    /* cúpula de observação (Cupola) */
    var cup = new T.Mesh(E.geo('cupola', function () { return new T.SphereGeometry(1.5, 16, 12); }), E.lam(0x7dd3fc, { em: 0x1d4ed8 })); cup.position.set(CX - 6, y0 - 3.6, CZ); E.add(cup);
    /* === treliça principal (eixo z) com 8 painéis solares e radiadores === */
    var ty = y0 + 4.6;
    var tr0 = PL({ x: 2, y: ty + .8, z: 0, w: 1.7, d: 68, h: 1.6, yaw: 0, mat: cinza });
    E.box(.9, 2.1, .9, escuro, CX + 2, y0 + 3.4, CZ, 0);                                      /* pilar que liga a treliça ao laboratório */
    [-31, -17, 17, 31].forEach(function (zz) {
      PL({ x: -7, y: ty + .08, z: zz, w: 14.5, d: 6.4, h: .16, yaw: 0, mat: painel });        /* asa solar (2 mantas por lado) */
      PL({ x: 11, y: ty + .08, z: zz, w: 14.5, d: 6.4, h: .16, yaw: 0, mat: painel });
      E.box(1.2, 1.2, 1.2, ouro, CX + 2, ty + .4, CZ + zz, 0);                                 /* junta giratória dourada */
    });
    [-9, 9].forEach(function (zz) { PL({ x: 2, y: ty - .6, z: zz + 5.5, w: .3, d: 4.5, h: 7, yaw: 0, mat: branco }); PL({ x: 2, y: ty - .6, z: zz - 5.5, w: .3, d: 4.5, h: 7, yaw: 0, mat: branco }); });   /* radiadores brancos */
    E.box(.25, 5, .25, escuro, CX - 17, y0 + 4, CZ + 1, 0); E.box(2.8, .2, .2, cinza, CX - 17, y0 + 6.3, CZ + 1, 0);   /* antena */
    E.label('🛰️ ISS', CX + 2, y0 + 12, CZ, 2.6, 'rgba(30,64,175,.92)');
    E.label('Estação Espacial Internacional · 400 km de altura', CX + 2, y0 + 9.5, CZ, 1.1, 'rgba(15,23,42,.85)');
    E.trig({ x: CX, y: y0 - 3, z: CZ, r: 26, h: 16, once: false, fn: function () { if (E.isSpace() && !issArrived) issWin(); } });
    /* === 🔭 HUBBLE: órbita mais alta que a ISS (~540 km), então fica ACIMA dela === */
    var hy = y0 + 56, ps = -Math.sin(tp.th), pc = Math.cos(tp.th), HX = CX + ps * 30, HZ = CZ + pc * 30;
    cyl('x', -7, 4, 2.1, prata, 0, hy, HX, HZ);                                                /* corpo do telescópio */
    cyl('x', -9.5, -7, 2.55, ouro, 0, hy, HX, HZ);                                             /* traseira (instrumentos) dourada */
    cyl('x', 4, 6.5, 2.3, escuro, 0, hy, HX, HZ); anel('x', 6.4, 2.3, hy, HX, HZ, 0);          /* tubo da abertura (porta aberta) */
    var hl = E.plat({ x: HX + 0, y: hy + .05, z: HZ + 5.3, w: 2.8, d: 7.4, h: .14, yaw: 0, mat: painel }), hr = E.plat({ x: HX + 0, y: hy + .05, z: HZ - 5.3, w: 2.8, d: 7.4, h: .14, yaw: 0, mat: painel });   /* painéis solares */
    E.box(.4, .4, .4, cinza, HX, hy, HZ + 2.2, 0); E.box(.4, .4, .4, cinza, HX, hy, HZ - 2.2, 0);
    E.box(.12, 1.8, 1.8, prata, HX - 3, hy + 3.2, HZ, 0);                                      /* antena de alto ganho */
    E.label('🔭 Telescópio Hubble', HX - 1, hy + 6, HZ, 2.2, 'rgba(88,28,135,.92)');
    E.label('540 km de altura · acima da ISS', HX - 1, hy + 4, HZ, 1, 'rgba(15,23,42,.85)');
    E.trig({ x: HX, y: hy - 3, z: HZ, r: 14, h: 14, once: false, fn: function () { if (!hubTold) { hubTold = true; E.toast('🔭 Hubble! Lançado em 1990, orbita a ~540 km (mais alto que a ISS) e fotografou galáxias bem distantes.', 5500); E.burst(E.pl.x, E.pl.y + 1, E.pl.z, [0xc084fc, 0xfde047], 20); } } });
  }
  function issWin() {
    issArrived = true; E.issY = 0; E.flash('#e0f2fe', .4);   /* depois da 1ª chegada o freio automático sai: dá para subir até o Hubble */ [523, 659, 784, 1047, 1319].forEach(function (f, i) { setTimeout(function () { E.snd(f, .2, 'triangle', .05); }, i * 130); });
    var pw = E.pl; E.burst(pw.x, pw.y + 1, pw.z, [0xfacc15, 0x38bdf8, 0xf472b6], 30);
    E.toast('🛰️ Você chegou à Estação Espacial Internacional! Explore à vontade: painéis, laboratórios, cúpula... Segure ESPAÇO para subir e a seta ↓ (ou botão X do controle) para descer: dá para flutuar por toda a torre vendo os colegas jogando! (✖ para sair)', 5000);   /* sem janela: o aluno continua flutuando até apertar o X */
  }
  function enterSpace() {
    E.spaceOn(); E.killY = -1e9; E.frozen = false; var pl = E.pl; pl.vy = 4; pl.gr = false; pl.gnd = null; E.camH = 7;   /* câmera mais alta: dá para ver a torre ficando para trás */
    E.toast('🧑‍🚀 No espaço! Segure ESPAÇO (jetpack) para subir · C ou Shift desce · ISS 🛰️ lá em cima e o Hubble 🔭 mais acima', 3500);
  }
  E.enterSpace = enterSpace;
  /* 🫧 BOLHA DE SABÃO (rara): entrou nela, ela carrega o aluno até o andar de cima */
  var bolhaTex = null;
  function mkBolha(k, pp, y) { var pl = E.pl;
    if (!bolhaTex) {
      bolhaTex = new T.CanvasTexture((function () {
        var cv = document.createElement('canvas'); cv.width = cv.height = 128; var g = cv.getContext('2d'), c = 64;
        var rg = g.createRadialGradient(c, c, 30, c, c, 62); rg.addColorStop(0, 'rgba(255,255,255,.08)'); rg.addColorStop(.7, 'rgba(160,230,255,.24)'); rg.addColorStop(.84, 'rgba(255,120,230,.7)'); rg.addColorStop(.93, 'rgba(110,255,190,.8)'); rg.addColorStop(1, 'rgba(120,180,255,0)');
        g.fillStyle = rg; g.beginPath(); g.arc(c, c, 62, 0, 7); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.beginPath(); g.arc(c, c, 58, 0, 7); g.stroke();
        var hl = g.createRadialGradient(44, 40, 1, 44, 40, 20); hl.addColorStop(0, 'rgba(255,255,255,.95)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hl; g.beginPath(); g.ellipse(44, 40, 20, 12, -.6, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(88, 92, 5, 0, 7); g.fill();
        return cv;
      })()); E.own(bolhaTex);
    }
    var sm = new T.SpriteMaterial({ map: bolhaTex, transparent: true, depthWrite: false, fog: false }); E.own(sm);
    var sp = new T.Sprite(sm), bx = pp.x + Math.cos(pp.th) * 1.0, bz = pp.z + Math.sin(pp.th) * 1.0, by = y + 1.55, R0 = 1.45;
    sp.scale.set(R0 * 2, R0 * 2, 1); sp.position.set(bx, by, bz); E.add(sp);
    var tag = { visible: false };   /* a bolha não precisa de etiqueta */
    var S = { st: 0, t: 0, fx: 0, fy: 0, fz: 0, tx: 0, ty: 0, tz: 0 };
    E.hz({ why: 'bolha', hit: function () { return false; }, u: function (tt, dt) {
      if (S.st === 0) {
        sp.position.y = by + Math.sin(tt * 1.7 + k) * .18; var w = 1 + Math.sin(tt * 3 + k) * .04; sp.scale.set(R0 * 2 * w, R0 * 2 / w, 1);
        var dx = pl.x - bx, dz = pl.z - bz, dy = pl.y + .9 - sp.position.y;
        if (dx * dx + dz * dz < 1.5 * 1.5 && Math.abs(dy) < 1.7 && pads[k + 1] && !asking) {
          /* 🫧 a bolha só leva se acertar a pergunta; errou = estoura e o aluno segue de onde está */
          S.st = 3; asking = true; S.px = pl.x; S.py = pl.y; S.pz = pl.z; E.snd(700, .18, 'sine', .05, 1500);
          var qb = getQ();
          E.ask(qb, '🫧 Bolha · ' + qb._chip, function (ok) {
            try { if (api.log) api.log(qb, ok, 1); } catch (e) { }
            E.hide(); asking = false;
            if (ok) {
              qOk++; var t2 = pads[k + 1], TP = Math.PI * 2; S.st = 1; S.t = 0; S.fx = pl.x; S.fy = pl.y; S.fz = pl.z; S.tx = t2.x; S.ty = t2.y + t2.hh + 2.2; S.tz = t2.z;
              /* voo panorâmico POR FORA da torre: dá a volta ao redor, sobe acima do andar de cima e estoura sobre a plataforma */
              S.a0 = Math.atan2(pl.z, pl.x); S.r0 = Math.hypot(pl.x, pl.z); S.rT = Math.hypot(t2.x, t2.z);
              S.sw = ((Math.atan2(t2.z, t2.x) - S.a0) % TP + TP) % TP + TP;   /* 1 a 2 voltas completas */
              S.pk = t2.y + t2.hh + 5.5; S.dur = 6.5;
            } else {
              qErr++; S.st = 2; sp.visible = false; tag.visible = false; E.snd(260, .2, 'sawtooth', .05, 90); E.flash('#e0f2fe', .25); E.toast('🫧 A bolha estourou! Continue daqui.', 1500);
            }
          });
        }
      } else if (S.st === 3) {
        pl.x = S.px; pl.y = S.py; pl.z = S.pz; pl.vx = pl.vz = pl.vy = 0; pl.gr = false; pl.gnd = null;   /* segura o aluno na bolha enquanto responde */
      } else if (S.st === 1) {
        S.t += dt; var u = Math.min(1, S.t / S.dur), e = u * u * (3 - 2 * u), sm1 = function (q) { q = q < 0 ? 0 : q > 1 ? 1 : q; return q * q * (3 - 2 * q); };
        var ang = S.a0 + S.sw * e, rr = S.r0 + (13 - S.r0) * sm1(u / .12); if (u > .8) rr = 13 + (S.rT - 13) * sm1((u - .8) / .2);
        var hy = u < .75 ? S.fy + (S.pk - S.fy) * sm1(u / .75) : S.pk + (S.ty - S.pk) * sm1((u - .75) / .25);
        pl.x = Math.cos(ang) * rr; pl.z = Math.sin(ang) * rr; pl.y = hy;
        pl.vx = pl.vz = pl.vy = 0; pl.gr = false; pl.gnd = null;
        sp.position.set(pl.x, pl.y + .95, pl.z); var w2 = 1 + Math.sin(S.t * 9) * .07; sp.scale.set(R0 * 2.1 * w2, R0 * 2.1 / w2, 1);
        if (u >= 1) { S.st = 2; S.t = 0; sp.visible = false; tag.visible = false; pl.vy = 0; E.snd(1100, .12, 'triangle', .05, 300); E.flash('#e0f2fe', .3); }   /* estoura: o aluno cai sobre a plataforma */
      }
    } });
  }
  function mkGate(pad, pp, y, sz) {
    var dirx = -Math.sin(pp.th), dirz = Math.cos(pp.th), hd = sz / 2, gx = pp.x + dirx * (hd - .1), gz = pp.z + dirz * (hd - .1);
    var post = E.lam(0x15803d), W = sz + 5;
    var nx = Math.cos(pp.th), nz = Math.sin(pp.th);
    E.box(.4, 4.2, .4, post, gx + nx * (sz / 2), y + 2.1, gz + nz * (sz / 2), pp.yaw);
    E.box(.4, 4.2, .4, post, gx - nx * (sz / 2), y + 2.1, gz - nz * (sz / 2), pp.yaw);
    E.box(sz + .4, .45, .45, E.lam(0xfacc15, { em: 0x854d0e }), gx, y + 4.2, gz, pp.yaw);
    var wall = E.plat({ x: gx, y: y + 4, z: gz, w: W, d: .3, h: 4, yaw: pp.yaw, mat: E.basic(0x67e8f9, .32, false, true) });
    var lab = E.stamp('🔒 ' + (pad.fl / CP), gx - dirx * 1.7, y + .02, gz - dirz * 1.7, 1.1, 'rgba(15,118,110,.9)');   /* ESTAMPADO no chão, antes do portão */
    pad.gate = { open: false, wall: wall, lab: lab };
  }
  function mkTop(pp, y) {
    var gold = E.lam(0xfacc15, { em: 0x7c5a00, nm: 1 });
    E.box(.9, .6, .9, E.lam(0x334155), pp.x, y + .3, pp.z);
    var cup = new T.Mesh(E.geo('cup', function () { return new T.CylinderGeometry(.75, .35, 1.1, 18); }), gold); cup.position.set(pp.x, y + 1.15, pp.z); E.add(cup);
    var st = new T.Mesh(E.geo('star', function () { return new T.OctahedronGeometry(.45, 0); }), gold); st.position.set(pp.x, y + 2.2, pp.z); E.add(st); topStar = st;
    E.stamp('🏆 TOPO', pp.x - Math.cos(pp.th) * 1.7, y + .02, pp.z - Math.sin(pp.th) * 1.7, 1.2, 'rgba(161,98,7,.92)');
    if (FL >= 200) {   /* 🧑‍🚀 VESTIÁRIO: cabine de vidro ao lado do troféu; entrar nela veste o traje de astronauta com jetpack */
      var bx = pp.x + Math.cos(pp.th) * 2.8, bz = pp.z + Math.sin(pp.th) * 2.8;
      E.box(1.9, 3, 1.9, E.basic(0x7dd3fc, .35, false, true), bx, y + 1.5, bz, pp.yaw); E.box(2.1, .2, 2.1, E.lam(0xf97316, { em: 0x7c2d12 }), bx, y + 3.1, bz, pp.yaw);
      E.stamp('🧑‍🚀 VESTIÁRIO', bx, y + .02, bz, 1.0, 'rgba(194,65,12,.92)');   /* no chão da cabine */
      E.trig({ x: bx, y: y - 1, z: bz, r: 1.4, h: 4, once: false, fn: function () { if (!E.isSpace() && finished) enterSpace(); else if (!finished) E.toast('Chegue ao troféu 🏆 primeiro!', 900); } });
    }
  }
  var topStar = null, spF = 0;
  E.mapData = function () { return { f: E.pl.y / FH, FL: FL, CP: CP }; };
  E.timeBonus = function (s) { pen -= s * 1000; };
  E.teleFn = function () {   /* 🌀 até 3 andares para cima, mas para antes do próximo checkpoint com pergunta */
    if (!running || finished || asking) return false;
    var nextG = (Math.floor(spF / CP) + 1) * CP, f = Math.min(spF + 3, nextG - 1, FL - 1);
    if (f <= spF) { E.toast('🌀 Já está colado no checkpoint: responda a pergunta!', 1600); return false; }
    var pa = padPos(f); onPad({ fl: f }); E.pl.x = pa.x; E.pl.y = f * FH + .1; E.pl.z = pa.z; E.pl.vx = E.pl.vy = E.pl.vz = 0; E.pl.gr = false; E.pl.gnd = null; E.pl.inv = 1; E.flash('#ddd6fe', .5); E.snd(880, .2, 'triangle', .06, 1760); E.burst(pa.x, f * FH + 1, pa.z, 0xa78bfa, 20); E.toast('🌀 Teletransporte! Andar ' + f, 1600); return true;
  };

  function onPad(p) {
    if (!running || finished) return; var k = p.fl;
    if (k > maxF) { maxF = k; if (!p.gate && k < FL) E.toast('🚩 Andar ' + k + '/' + FL + ': checkpoint salvo!', 1100); }
    /* cada andar numerado é um checkpoint: caiu, volta para o último andar alcançado */
    if (k > spF && k < FL) { spF = k; var sp2 = padPos(k); E.setSpawn(sp2.x, k * FH, sp2.z, Math.atan2(Math.sin(sp2.th), -Math.cos(sp2.th))); E.setKill(k * FH); }
    if (k > 0 && k < FL && !multi && k >= spF) svSet({ seed: curSeed, f: spF, d: Date.now() });   /* 💾 salva o andar alcançado */
    if (k === FL) { finish(); return; }
    if (p.gate && !p.gate.open && !asking) askCP(p);
  }
  E.pwQuiz = function (d, cb) {   /* 🎓 usar uma moeda de poder exige acertar uma pergunta; errou = perde a moeda */
    if (asking || finished || !running) return; asking = true; var q = getQ();
    E.ask(q, d.ic + ' ' + d.nm + ' · acerte para usar o poder', function (ok) {
      try { if (api.log) api.log(q, ok, 1); } catch (e) { }
      E.hide(); asking = false;
      if (ok) qOk++; else qErr++; cb(ok);
    }, 2);
  };
  function askCP(p) {
    asking = true; var tries = 0, q = getQ();
    function go() {
      E.ask(q, '☁️ Checkpoint ' + (p.fl / CP) + ' · ' + q._chip, function (ok) {
        try { if (api.log) api.log(q, ok, tries + 1); } catch (e) { }
        if (ok) {
          qOk++; try { api.gain(8 + 2 * (p.fl / CP), 1); } catch (e) { }
          p.gate.open = true; p.gate.wall.solid = false; p.gate.wall.mesh.visible = false; p.gate.wall.hid = true; p.gate.lab.visible = false;
          cpF = p.fl; var pp = padPos(p.fl); E.setSpawn(pp.x, p.fl * FH, pp.z, Math.atan2(Math.sin(pp.th), -Math.cos(pp.th))); E.setKill(cpF * FH);
          E.hide(); asking = false; E.burst(pp.x, p.fl * FH + 1, pp.z, [0x22c55e, 0xfacc15, 0x38bdf8], 24); E.toast('✅ Checkpoint ' + (p.fl / CP) + ' liberado!', 1400);
        } else { qErr++; tries++; pen += 5000; E.toast('+5 s de penalidade', 1200); q = getQ(); go(); }
      }, tries >= 2 ? 1 : undefined);
    }
    go();
  }
  function finish() {
    finished = true; running = false; svDel(); var tt = Math.round(tm + pen), list = LS(RK) || [], ent = { t: tt, d: Date.now(), f: E.deaths, a: api.ANO };
    list.push(ent); list.sort(function (a, b) { return a.t - b.t; }); list = list.slice(0, 10); LS(RK, list);
    var xp = 40 + FL * 3 + Math.min(30, E.coins * 2); paid = true; try { api.gain(xp, 3); } catch (e) { }
    if (multi && L.on) { L.me.s = L.packS('f', E.pl.y, tt / 1000); L.send(); }
    var pp = padPos(FL); for (var i = 0; i < 3; i++) setTimeout(function () { E.burst(pp.x, FL * FH + 2, pp.z, [0xfacc15, 0xf472b6, 0x38bdf8, 0x4ade80], 30); }, i * 350);
    [523, 659, 784, 1047].forEach(function (f, i) { setTimeout(function () { E.snd(f, .2, 'square', .05); }, i * 140); });
    setTimeout(function () {
      var c = E.card(); E.el('h2', null, '🏆 Você chegou ao topo!', c);
      E.el('p', null, '⏱ Tempo: ' + fmtT(tt) + (pen ? ' (inclui ' + (pen > 0 ? '+' : '') + (pen / 1000) + ' s de ' + (pen > 0 ? 'penalidade' : 'bônus') + ')' : ''), c);
      E.el('p', null, '💨 Quedas: ' + E.deaths + ' · ✅ Perguntas: ' + qOk + ' certas, ' + qErr + ' erradas · 🪙 ' + E.coins + ' moedas · +' + xp + ' XP', c);
      rankTable(c, list, ent);
      if (FL >= 200) E.btn(c, '🧑‍🚀 Ir ao vestiário e decolar para a ISS', '', function () { E.hide(); E.toast('🧑‍🚀 Entre no VESTIÁRIO ao lado do troféu para vestir o traje de astronauta', 3500); });
      E.btn(c, '🔁 Jogar de novo', 'b3', function () { E.hide(); intro(); }); E.btn(c, '🚪 Sair', 'b2', E.close);
    }, 1300);
  }
  function rankTable(c, list, ent) {
    if (!list.length) return; E.el('p', null, '🏅 Seus melhores tempos', c);
    var tb = E.el('table', null, null, c);
    list.slice(0, 5).forEach(function (e, i) { var tr = E.el('tr', e === ent ? 'me' : '', null, tb), dt = new Date(e.d); E.el('td', null, (i + 1) + 'º', tr); E.el('td', null, fmtT(e.t), tr); E.el('td', null, '💨 ' + (e.f || 0), tr); E.el('td', null, ('0' + dt.getDate()).slice(-2) + '/' + ('0' + (dt.getMonth() + 1)).slice(-2), tr); });
  }
  function payout() {
    try { L.stop(); } catch (e) { }
    if (paid) return; paid = true; var xp = maxF * 3 + E.coins; if (xp > 0) try { api.gain(xp, 0); } catch (e) { }
  }

  /* ---------- telas ---------- */
  function resumeAt(f) { var pa = padPos(f); E.setSpawn(pa.x, f * FH, pa.z, Math.atan2(Math.sin(pa.th), -Math.cos(pa.th))); E.respawn(); E.setKill(f * FH); maxF = spF = f; cpF = Math.floor(f / CP) * CP; }
  function intro() {
    try { L.stop(); } catch (e) { }
    var sv0 = svGet(); if (sv0 && !(sv0.f > 0 && sv0.seed)) sv0 = null;   /* 💾 progresso salvo: mesma torre (semente) e último andar */
    build(sv0 ? sv0.seed : (Date.now() % 1000000) | 0); curSeed = sv0 ? sv0.seed : curSeed; multi = false; finished = false; running = false; tm = 0; pen = 0; qOk = 0; qErr = 0; paid = false; E.deaths = 0; E.coins = 0; E.sb.style.display = 'none';
    var c = E.card(); E.el('h2', null, 'Tower of Sky ☁️', c);
    E.el('p', null, 'Suba a torre de ' + FL + ' andares acima das nuvens! Plataformas que somem, giratórias, lava e raios. A cada ' + CP + ' andares há um checkpoint: acerte a pergunta para liberar. Cada andar numerado é um checkpoint: caiu, volta ao último andar alcançado.', c);
    E.el('p', null, E.isTouch ? '🕹️ Arraste à esquerda para andar, à direita para girar a câmera, botão amarelo para pular.' : '🕹️ WASD/setas andam · Espaço pula · Q/E ou arrastar o mouse giram a câmera.', c);
    rankTable(c, LS(RK) || [], null);
    if (sv0) {
      E.el('p', null, '💾 Seu progresso está salvo: andar ' + sv0.f + ' de ' + FL + '.', c);
      E.btn(c, '▶ Continuar do andar ' + sv0.f, '', function () { E.hide(); resumeAt(sv0.f); go(); });
      E.btn(c, '🔄 Recomeçar do zero (nova torre)', 'b3', function () { svDel(); intro(); });
    } else E.btn(c, '▶ Jogar sozinho', '', function () { E.hide(); go(); });
    E.btn(c, '👥 Jogar com a turma', 'b3', function () { LOBBY(E, L, 'Tower of Sky com a turma', function (st, m) { multi = !!m; if (st) build(st | 0); E.hide(); if (st) countdown(); else go(); }, intro); });
    E.btn(c, '🪙 O que cada moeda faz', 'b3', E.ajudaMoedas);
    E.btn(c, '🚪 Sair', 'b2', E.close);
    E.mkey = function (e) { if (e.code === 'Enter' || e.code === 'Space') { E.hide(); go(); } };
  }
  function countdown() { E.frozen = true; var n = 3; (function tick() { if (E.dead()) return; if (n > 0) { E.toast(String(n), 800); E.snd(440, .12, 'square', .05); n--; setTimeout(tick, 1000); } else { E.frozen = false; go(); } })(); }
  function go() { running = true; E.frozen = false; E.toast('Vai! ⏱ Suba até o topo!', 1400); E.snd(880, .2, 'square', .05); }

  function onFrame(dt, paused) {
    if (running && !paused && !finished) tm += dt * 1000;
    if (topStar) topStar.rotation.y += dt * 2;
    hudT -= dt; if (hudT <= 0) { hudT = .2; E.setHud('☁️ TOWER OF SKY\n⏱ ' + fmtT(tm + pen) + '\n🏢 Andar ' + curF() + '/' + FL + ' · 🚩 ' + (cpF / CP) + '/' + Math.floor((FL - 1) / CP) + '\n🪙 ' + E.coins + ' · 💨 ' + E.deaths); }
    skyT -= dt; if (skyT <= 0) { skyT = .35; var k = cl(E.pl.y / (FL * FH), 0, 1); skyBy(k); }
    if (multi && L.on) live(dt);
  }
  var cA = new T.Color(), cB2 = new T.Color();
  function mix(a, b, k) { cA.set(a); cB2.set(b); return cA.lerp(cB2, k).getHex(); }
  function skyBy(k) {
    var top, bot, fd = .008; if (k < .4) { top = mix(0x3f9cff, 0x6b5bd6, k / .4); bot = mix(0xd8f0ff, 0xffc59e, k / .4); } else { var kk = Math.min(1, (k - .4) / .6); top = mix(0x6b5bd6, 0x010312, kk); bot = mix(0xffc59e, 0x171244, kk); fd = .008 - .0035 * kk; }   /* quanto mais alto, mais escuro (espaço) */
    E.setSky(top, bot, bot, fd); E.stars(k > .45);
    if (E.hemi) { E.hemi.color.set(mix(top, 0xc4d2ff, Math.max(0, k - .35) * 1.4)); E.hemi.intensity = .45 + Math.max(0, k - .4) * .5; }   /* a luz fica mais clara para nada sumir no escuro */
  }

  /* ---------- ao vivo ---------- */
  function live(dt) {
    liveT -= dt; var pl = E.pl;
    if (liveT <= 0) {
      liveT = .5;
      L.me.p = curF() * 1000 + Math.min(999, Math.round(Math.max(0, pl.y - curF() * FH) / FH * 1000)); L.me.v = L.packV(pl.x, pl.z);
      if (!finished) L.me.s = L.packS(running ? 'r' : 'w', pl.y, (tm + pen) / 1000);
      var o = L.players, rows = [{ n: L.nick(), a: finished ? '🏆' : 'And. ' + curF(), b: fmtT(tm + pen), me: true, sc: finished ? 1e9 - (tm + pen) : pl.y * 1000 - tm / 1000, f: finished }];
      for (var k in o) {
        var q = o[k], st = L.unS(q.s), xz = L.unV(q.v), y = st.y, fl = cl(Math.floor((y + .3) / FH), 0, FL);
        if (st.st === 'r' || st.st === 'f') E.ghost(k, q.n || 'Colega', xz[0], y, xz[1], st.st === 'f' ? '🏆' : 'and. ' + fl, (q.t || L.now()) - L.clockOff); else E.ghostHide(k);
        rows.push({ n: q.n || 'Colega', a: st.st === 'f' ? '🏆' : st.st === 'w' ? 'esperando' : 'And. ' + fl, b: st.sec ? fmtT(st.sec * 1000) : '', sc: st.st === 'f' ? 1e9 - st.sec * 1000 : y * 1000 - st.sec });
        if (st.st === 'f' && !annDone[k]) { annDone[k] = 1; E.toast('🏆 ' + (q.n || 'Colega') + ' chegou ao topo em ' + fmtT(st.sec * 1000) + '!', 2600); }
        else if (st.st === 'r' && fl > 0 && fl % CP === 0 && !annDone[k + '_' + fl]) { annDone[k + '_' + fl] = 1; if (fl > curF()) E.toast('🚩 ' + (q.n || 'Colega') + ' chegou ao andar ' + fl, 1500); }
      }
      rows.sort(function (a, b) { return b.sc - a.sc; });
      BOARD(E, '👥 Turma ' + L.turma.toUpperCase() + (L.ok ? '' : ' (offline)'), rows);
    }
    E.ghostsTick(dt);
  }

  intro();
}
window.RBX_JOGOS = window.RBX_JOGOS || {};
window.RBX_JOGOS.towersky = {
  nome: 'Tower of Sky \u2601\uFE0F', icone: '\u2601\uFE0F', destaque: true, servidor: true,
  desc: 'Escale a torre nas nuvens: obstaculos, cronometro e checkpoints com perguntas. Jogue com a turma!',
  start: function (api) { window.TOWER_FL = 0; try { towerStart(api); } catch (e) { try { console.error(e); } catch (x) { } var b = document.querySelector('.obx'); if (b && b.parentNode) b.parentNode.removeChild(b); if (api && api.onClose) api.onClose(); } }
};
window.RBX_JOGOS.towercam = {
  nome: 'Tower of Sky 📷 Câmera (teste)', icone: '📷', destaque: true, servidor: true,
  desc: 'Teste: controle o boneco com o corpo pela webcam. Incline para os lados, balance os braços para correr e pule de verdade!',
  start: function (api) { window.TOWER_FL = 0; window.RBX_CAMMODE = true; try { towerStart(api); } catch (e) { window.RBX_CAMMODE = false; try { console.error(e); } catch (x) { } var b = document.querySelector('.obx'); if (b && b.parentNode) b.parentNode.removeChild(b); if (api.onClose) api.onClose(); } }
};
window.RBX_JOGOS.towersky200 = {
  nome: 'Tower of Sky 200 \uD83C\uDFD9\uFE0F', icone: '\uD83C\uDFD9\uFE0F', destaque: true, servidor: true,
  desc: 'A torre gigante: 200 andares, checkpoint com pergunta a cada 5 andares e todos os tipos de obstaculo misturados.',
  start: function (api) { window.TOWER_FL = 200; try { towerStart(api); } catch (e) { try { console.error(e); } catch (x) { } var b = document.querySelector('.obx'); if (b && b.parentNode) b.parentNode.removeChild(b); if (api && api.onClose) api.onClose(); } }
};
})();