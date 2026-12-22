/* ============================================================================
   robiox-gfx3d.js — camada gráfica 3D compartilhada do RobIox (Ludopédia)
   Carregar DEPOIS do Three.js (r128) e ANTES dos jogos (robiox-jogo-*.js).

   Objetivo: elevar TODOS os servidores/mundos/mini jogos 3D ao padrão visual
   do Tower of Sky de uma vez, sem editar cada jogo e sem mudar jogabilidade:
   céu gradiente com nuvens (canvas procedural), névoa suave, textura de
   bloco com bevel em materiais de cor sólida, luz reforçada em cena escura,
   sRGB + pixelRatio por qualidade, sombras PCFSoft só quando permitido,
   avatar de blocos detalhado nas cores do aluno (edu_avatar), confete 3D e
   pergunta embaixo, perto do personagem.

   Respeita as configurações existentes:
   - localStorage edu_qualidade = leve|medio|alto (manual; senão detecta)
   - localStorage edu_gfx = {texturas,sombras,particulas,animacoes:false}
   - window.RBX_GFX = ST.gfx do RobIox {q:auto|baixo|medio|alto,cenas,fx,sombras}
   - localStorage edu_avatar = {pele,cabelo,roupa} em #rrggbb
   Galaxy A03 (Mali-G52/PowerVR, pouca RAM) cai em "leve": pixelRatio 1,
   sem sombras novas, texturas pequenas, poucos confetes.
   Sem marcas/personagens/músicas de terceiros: tudo desenhado em código.
   ============================================================================ */
(function (global) {
'use strict';

/* ---------------- funções puras (testáveis sem navegador) ---------------- */
function parseCor(v, padrao) {
  if (typeof v === 'number' && isFinite(v)) return v & 0xffffff;
  if (typeof v === 'string') {
    var m = v.trim().match(/^#?([0-9a-f]{6})$/i);
    if (m) return parseInt(m[1], 16);
    m = v.trim().match(/^#?([0-9a-f]{3})$/i);
    if (m) return parseInt(m[1][0] + m[1][0] + m[1][1] + m[1][1] + m[1][2] + m[1][2], 16);
  }
  return padrao;
}
function corHex(n) { return '#' + ('000000' + (n & 0xffffff).toString(16)).slice(-6); }
function escurece(n, f) { /* f em [0,1]: mistura com preto */
  var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return (Math.round(r * (1 - f)) << 16) | (Math.round(g * (1 - f)) << 8) | Math.round(b * (1 - f));
}
function clareia(n, f) {
  var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return (Math.round(r + (255 - r) * f) << 16) | (Math.round(g + (255 - g) * f) << 8) | Math.round(b + (255 - b) * f);
}
/* info: {cores,mem,coarse,saveData,dpr,gpu,manual} -> 'leve'|'medio'|'alto' */
function detectarNivel(info) {
  info = info || {};
  if (info.manual && /^(leve|medio|alto)$/.test(info.manual)) return info.manual;
  var gpu = String(info.gpu || '').toLowerCase(), sc = 0;
  var cores = info.cores || 2, mem = info.mem || 0;
  if (cores >= 8) sc += 2; else if (cores >= 4) sc += 1;
  if (mem >= 8) sc += 2; else if (mem >= 4) sc += 1; else if (mem && mem <= 3) sc -= 2;
  if (/nvidia|geforce|radeon|rtx|gtx|apple m|adreno 7|mali-g7|mali-g6[1-9]|xclipse/.test(gpu)) sc += 4;
  else if (/intel.*(iris|arc|uhd 7)|adreno 6|mali-g5[7-9]|mali-g6/.test(gpu)) sc += 1;
  if (/mali-g3|mali-g5[0-6]|powervr|img ge|adreno [0-5]|helio p|unisoc|spreadtrum|sgx/.test(gpu)) sc -= 3;
  if (info.coarse) sc -= 1;
  if (info.saveData) sc -= 2;
  if ((info.dpr || 1) >= 2 && cores >= 6) sc += 1;
  return sc >= 5 ? 'alto' : sc >= 2 ? 'medio' : 'leve';
}
var PRESETS = {
  leve:  { dprMax: 1,   tex: 64,  ceu: 256, sombras: false, sombraMapa: 512,  confete: 14, nevoa: [26, 95] },
  medio: { dprMax: 1.5, tex: 128, ceu: 512, sombras: true,  sombraMapa: 1024, confete: 28, nevoa: [38, 140] },
  alto:  { dprMax: 2,   tex: 128, ceu: 512, sombras: true,  sombraMapa: 2048, confete: 46, nevoa: [50, 190] }
};
var AVATAR_PADRAO = { pele: 0xf2c79b, cabelo: 0x3b2416, roupa: 0x1f4fd8, calca: 0x2b3550, tenis: 0xf8fafc };

var api = { versao: 1, _puro: { parseCor: parseCor, corHex: corHex, escurece: escurece,
  clareia: clareia, detectarNivel: detectarNivel, PRESETS: PRESETS } };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
if (!global || !global.document || !global.THREE) { /* Node/teste: só as puras */
  api.qualidade = function () { return { nivel: 'medio', preset: PRESETS.medio }; };
  return;
}
var THREE = global.THREE, document = global.document;

/* ---------------- leitura de configurações (dinâmica, com cache curto) --- */
function lsGet(k) { try { return global.localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { if (v == null) global.localStorage.removeItem(k); else global.localStorage.setItem(k, v); } catch (e) {} }
function lsJSON(k) { try { return JSON.parse(lsGet(k) || '{}') || {}; } catch (e) { return {}; } }

var detectado = null;
function detectar() {
  if (detectado) return detectado;
  var gpu = '';
  try {
    var c = document.createElement('canvas');
    var gl = c.getContext('webgl') || c.getContext('experimental-webgl');
    if (gl) {
      var ex = gl.getExtension('WEBGL_debug_renderer_info');
      if (ex) gpu = String(gl.getParameter(ex.UNMASKED_RENDERER_WEBGL) || '');
      var lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
    }
  } catch (e) {}
  var coarse = false, rm = false;
  try { coarse = global.matchMedia('(pointer:coarse)').matches; } catch (e) {}
  try { rm = global.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  detectado = {
    nivel: detectarNivel({ cores: global.navigator.hardwareConcurrency || 2,
      mem: global.navigator.deviceMemory || 0, coarse: coarse, gpu: gpu,
      dpr: global.devicePixelRatio || 1,
      saveData: !!(global.navigator.connection && global.navigator.connection.saveData) }),
    gpu: gpu, reduzMovimento: rm
  };
  return detectado;
}

var cfgCache = null, cfgQuando = 0;
function settings(forcar) {
  var agora = Date.now();
  if (!forcar && cfgCache && agora - cfgQuando < 600) return cfgCache;
  var edu = lsJSON('edu_gfx'), rbx = global.RBX_GFX || {}, det = detectar();
  var manual = lsGet('edu_qualidade');
  var nivel = (manual && /^(leve|medio|alto)$/.test(manual)) ? manual : det.nivel;
  /* preset do próprio RobIox (Perfil > gráficos) manda quando não é "auto" */
  if (rbx.q === 'baixo') nivel = 'leve';
  else if (rbx.q === 'medio') nivel = 'medio';
  else if (rbx.q === 'alto') nivel = 'alto';
  var p = PRESETS[nivel];
  cfgCache = {
    nivel: nivel, preset: p, gpu: det.gpu, manual: manual || null,
    texturas: edu.texturas !== false && rbx.q !== 'baixo',
    sombras: edu.sombras !== false && rbx.sombras !== 0 && (p.sombras || rbx.q === 'alto'),
    particulas: edu.particulas !== false && edu.animacoes !== false && rbx.fx !== 0 && !det.reduzMovimento,
    cenas: rbx.cenas !== 0
  };
  cfgQuando = agora;
  return cfgCache;
}
api.qualidade = settings;
api.relerConfig = function () { settings(true); aplicarRenderers(); cenaSuja = true; };

/* ---------------- FPS dinâmico: reduz pixelRatio se o aparelho sofrer ---- */
var dyn = 1, renderers = [];
function aplicarRenderers() {
  var s = settings();
  for (var i = renderers.length - 1; i >= 0; i--) {
    var r = renderers[i];
    if (!r || !r.domElement) { renderers.splice(i, 1); continue; }
    try {
      var pedido = r.__rbxPRPedido || Math.min(global.devicePixelRatio || 1, s.preset.dprMax);
      var alvo = Math.max(0.5, Math.min(pedido, s.preset.dprMax) * dyn);
      if (Math.abs((r.getPixelRatio ? r.getPixelRatio() : 1) - alvo) > 0.01) r.__rbxPRInterno = alvo, r.setPixelRatio(alvo);
    } catch (e) {}
  }
}
(function monitorFPS() {
  var frames = 0, last = 0;
  function loop(t) {
    global.requestAnimationFrame(loop);
    if (document.hidden) { frames = 0; last = t; return; }
    if (!last) last = t;
    frames++;
    if (t - last >= 2000) {
      var fps = frames * 1000 / (t - last); frames = 0; last = t;
      if (fps < 27 && dyn > 0.65) { dyn = Math.max(0.65, dyn * 0.8); aplicarRenderers(); }
      else if (fps > 52 && dyn < 1) { dyn = Math.min(1, dyn * 1.2); aplicarRenderers(); }
    }
  }
  if (global.requestAnimationFrame) global.requestAnimationFrame(loop);
})();

/* ---------------- texturas procedurais (canvas, sem imagens externas) ---- */
function cnv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
var texCache = {};
/* Bevel neutro quase branco: a cor do material tinge (preserva cor original
   e continua certo se o jogo trocar material.color depois, ex.: skin()).
   Uma textura por qualidade — não por cor — para não estourar a GPU do A03. */
function texturaBevel() {
  var s = settings(), chave = 'bevel' + s.preset.tex;
  if (texCache[chave]) return texCache[chave];
  var sz = s.preset.tex, c = cnv(sz, sz), g = c.getContext('2d'), i;
  var grad = g.createLinearGradient(0, 0, sz, sz);
  grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.55, '#f2f2f2'); grad.addColorStop(1, '#e4e4e4');
  g.fillStyle = grad; g.fillRect(0, 0, sz, sz);
  var b = Math.max(3, Math.round(sz * 0.09)); /* largura do bevel */
  g.fillStyle = 'rgba(255,255,255,.95)';
  g.fillRect(0, 0, sz, b); g.fillRect(0, 0, b, sz);                 /* luz: topo/esquerda */
  g.fillStyle = 'rgba(0,0,0,.30)';
  g.fillRect(0, sz - b, sz, b); g.fillRect(sz - b, 0, b, sz);       /* sombra: base/direita */
  g.fillStyle = 'rgba(0,0,0,.13)';
  g.fillRect(0, sz - b * 2, sz, b); g.fillRect(sz - b * 2, 0, b, sz);
  g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = Math.max(1, sz / 64);
  g.strokeRect(0.5, 0.5, sz - 1, sz - 1);
  /* grãozinho determinístico (não pisca entre sessões) */
  var sd = 1234567, rnd = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (i = 0; i < sz * 1.2; i++) {
    g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.05)';
    g.fillRect(Math.floor(rnd() * sz), Math.floor(rnd() * sz), 2, 2);
  }
  var t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (THREE.sRGBEncoding !== undefined) t.encoding = THREE.sRGBEncoding;
  t.anisotropy = s.nivel === 'alto' ? 4 : 1;
  t.userData = { rbxCompartilhada: true };
  return texCache[chave] = t;
}
api.texturaBevel = texturaBevel;

/* Céu gradiente com sol e nuvens (padrão Tower of Sky), cache por qualidade */
function texturaCeu() {
  var s = settings(), chave = 'ceu' + s.preset.ceu;
  if (texCache[chave]) return texCache[chave];
  var W = s.preset.ceu, H = Math.round(W / 2), c = cnv(W, H), g = c.getContext('2d');
  var grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#2f9df6'); grad.addColorStop(0.45, '#6ec6ff');
  grad.addColorStop(0.78, '#bfe9ff'); grad.addColorStop(1, '#eaf9ff');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  /* sol com halo */
  var sx = W * 0.8, sy = H * 0.2;
  var halo = g.createRadialGradient(sx, sy, 4, sx, sy, H * 0.34);
  halo.addColorStop(0, 'rgba(255,244,190,.95)'); halo.addColorStop(0.35, 'rgba(255,240,180,.45)');
  halo.addColorStop(1, 'rgba(255,240,180,0)');
  g.fillStyle = halo; g.fillRect(0, 0, W, H);
  g.fillStyle = '#fff6cf'; g.beginPath(); g.arc(sx, sy, H * 0.075, 0, 7); g.fill();
  /* nuvens fofas determinísticas */
  var sd = 987654, rnd = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  var n = s.nivel === 'leve' ? 7 : s.nivel === 'medio' ? 11 : 15, i, j;
  for (i = 0; i < n; i++) {
    var x = rnd() * W, y = H * (0.06 + rnd() * 0.5), r = H * (0.045 + rnd() * 0.075);
    var alpha = 0.55 + rnd() * 0.4;
    g.fillStyle = 'rgba(190,220,245,' + (alpha * 0.55) + ')'; /* sombra da nuvem */
    [[0, 0.16, 1], [0.95, 0.3, 0.72], [-0.95, 0.34, 0.66], [0.35, -0.2, 0.62]].forEach(function (o) {
      g.beginPath(); g.ellipse(x + o[0] * r, y + (o[1] + 0.14) * r, r * o[2] * 1.55, r * o[2] * 0.58, 0, 0, 7); g.fill();
    });
    g.fillStyle = 'rgba(255,255,255,' + alpha + ')';
    [[0, 0, 1], [0.95, 0.16, 0.72], [-0.95, 0.2, 0.66], [0.35, -0.34, 0.62], [-0.4, -0.26, 0.55]].forEach(function (o) {
      g.beginPath(); g.ellipse(x + o[0] * r, y + o[1] * r, r * o[2] * 1.55, r * o[2] * 0.58, 0, 0, 7); g.fill();
    });
    for (j = 0; j < 3; j++) { /* brilho no topo */
      g.fillStyle = 'rgba(255,255,255,.5)';
      g.beginPath(); g.ellipse(x + (rnd() - 0.5) * r * 1.6, y - r * 0.3, r * 0.4, r * 0.16, 0, 0, 7); g.fill();
    }
  }
  var t = new THREE.CanvasTexture(c);
  if (THREE.sRGBEncoding !== undefined) t.encoding = THREE.sRGBEncoding;
  t.userData = { rbxCompartilhada: true };
  return texCache[chave] = t;
}
api.ceu = texturaCeu;

/* ---------------- melhoria de cena (céu, névoa, luz, bevel) -------------- */
var cenaInfo = (typeof WeakMap !== 'undefined') ? new WeakMap() : null;
var cenaSuja = true, ultimaCena = null, ultimaCamera = null;
var GEO_BEVEL = { BoxGeometry: 1, PlaneGeometry: 1, CylinderGeometry: 1, ConeGeometry: 1, BufferGeometry: 1 };

function materialBevel(m, geo, s) {
  if (!m || Array.isArray(m)) return;
  if (!(m.isMeshLambertMaterial || m.isMeshStandardMaterial || m.isMeshPhongMaterial)) return;
  if (m.transparent || (m.opacity != null && m.opacity < 0.99)) return;
  if (m.vertexColors) return;
  if (m.metalness != null && m.metalness > 0.6 && (m.roughness == null || m.roughness < 0.35)) return; /* moeda/metal */
  if (!geo || !geo.attributes || !geo.attributes.uv) return;
  if (geo.type && !GEO_BEVEL[geo.type]) return; /* esfera/toro/etc: sem grade estranha */
  if (!s.texturas) {
    if (m.userData && m.userData.rbxBevel && m.map === m.userData.rbxBevel) {
      m.map = null; m.userData.rbxBevel = null; m.needsUpdate = true;
    }
    return;
  }
  if (m.map) return; /* já texturizado (inclui texto/pergunta em canvas): não toca */
  var t = texturaBevel();
  m.map = t;
  m.userData = m.userData || {}; m.userData.rbxBevel = t;
  m.needsUpdate = true;
}

function corDeFundoAzulClara(col) {
  if (!col || !col.getHSL) return false;
  var h = {}; col.getHSL(h);
  return h.l > 0.32 && ((h.h > 0.42 && h.h < 0.68 && h.s > 0.12) || h.l > 0.88);
}

function melhorarCena(scene, renderer) {
  if (!scene || !scene.isScene) return;
  var s = settings();
  scene.userData = scene.userData || {};
  var transparente = !!(renderer && renderer.__rbxAlpha &&
    renderer.getClearAlpha && renderer.getClearAlpha() < 0.99);
  /* céu: sem background (e não é overlay transparente) ou azul chapado */
  if (s.cenas && !transparente) {
    if (!scene.background || (scene.background.isColor && corDeFundoAzulClara(scene.background))) {
      scene.background = texturaCeu();
      scene.userData.rbxCeu = true;
    }
  }
  /* névoa suave se ausente (não mexe na névoa que o jogo escolheu) */
  if (!scene.fog && !transparente && s.cenas) {
    var cor = 0xd8f1ff;
    if (scene.background && scene.background.isColor) cor = scene.background.getHex();
    else if (!scene.background) cor = null;
    if (cor != null) scene.fog = new THREE.Fog(cor, s.preset.nevoa[0], s.preset.nevoa[1]);
  }
  /* luz + materiais numa passada só, com teto de nós (cena gigante não trava) */
  var luzTotal = 0, temDirecional = false, nos = 0;
  scene.traverse(function (o) {
    if (++nos > 6000) return;
    if (o.isLight) {
      luzTotal += (o.intensity || 0) * (o.isAmbientLight || o.isHemisphereLight ? 1 : 0.85);
      if (o.isDirectionalLight) temDirecional = true;
    }
    if (o.isMesh && o.material) {
      if (Array.isArray(o.material)) o.material.forEach(function (m) { materialBevel(m, o.geometry, s); });
      else materialBevel(o.material, o.geometry, s);
    }
  });
  /* cena escura demais: reforça uma vez só (marcado, nunca duplica) */
  if (luzTotal < 0.65 && !scene.userData.rbxLuz) {
    scene.userData.rbxLuz = true;
    var hemi = new THREE.HemisphereLight(0xeaf6ff, 0x8a7a5a, 0.55);
    hemi.userData.rbxGfx = true; scene.add(hemi);
    if (!temDirecional) {
      var sol = new THREE.DirectionalLight(0xfff2d6, 0.75);
      sol.position.set(14, 26, 10);
      sol.userData.rbxGfx = true;
      if (s.sombras) {
        sol.castShadow = true;
        sol.shadow.mapSize.set(s.preset.sombraMapa, s.preset.sombraMapa);
        var d = 24, sc = sol.shadow.camera;
        sc.left = -d; sc.right = d; sc.top = d; sc.bottom = -d; sc.near = 1; sc.far = 80;
        sol.shadow.bias = -0.0005;
      }
      scene.add(sol); scene.add(sol.target);
    }
  }
}
api.aplicarCena = melhorarCena;

function talvezMelhorar(scene, renderer) {
  if (!scene || !scene.isScene) return;
  var agora = Date.now(), info = cenaInfo ? cenaInfo.get(scene) : scene.__rbxInfo;
  var filhos = scene.children ? scene.children.length : 0;
  if (!info || cenaSuja || info.filhos !== filhos || agora - info.quando > 2500) {
    try { melhorarCena(scene, renderer); } catch (e) {}
    info = { filhos: scene.children ? scene.children.length : 0, quando: agora };
    if (cenaInfo) cenaInfo.set(scene, info); else scene.__rbxInfo = info;
    cenaSuja = false;
  }
}

/* ---------------- patch cauteloso do THREE ------------------------------- */
(function patchTHREE() {
  if (THREE.__rbxGfx3d) return;
  THREE.__rbxGfx3d = true;
  var OrigRenderer = THREE.WebGLRenderer;
  function Renderer(params) {
    var r = new OrigRenderer(params);
    try {
      var s = settings();
      r.__rbxAlpha = !!(params && params.alpha);
      if (THREE.sRGBEncoding !== undefined) r.outputEncoding = THREE.sRGBEncoding;
      r.shadowMap.type = THREE.PCFSoftShadowMap;
      if (s.sombras) r.shadowMap.enabled = true; /* jogo pode desligar depois: ele manda */
      var pedido = Math.min(global.devicePixelRatio || 1, s.preset.dprMax);
      r.__rbxPRPedido = pedido;
      r.__rbxPRInterno = Math.max(0.5, pedido * dyn);
      OrigRenderer.prototype.setPixelRatio.call(r, r.__rbxPRInterno);
      renderers.push(r);
    } catch (e) {}
    return r;
  }
  Renderer.prototype = OrigRenderer.prototype;
  Object.keys(OrigRenderer).forEach(function (k) { try { Renderer[k] = OrigRenderer[k]; } catch (e) {} });
  THREE.WebGLRenderer = Renderer;

  var origSetPR = OrigRenderer.prototype.setPixelRatio;
  OrigRenderer.prototype.setPixelRatio = function (v) {
    if (this.__rbxPRInterno != null && Math.abs(v - this.__rbxPRInterno) < 0.001) {
      return origSetPR.call(this, v); /* chamada interna nossa */
    }
    this.__rbxPRPedido = v;
    var s = settings();
    var alvo = Math.max(0.5, Math.min(v, s.preset.dprMax) * dyn);
    this.__rbxPRInterno = alvo;
    return origSetPR.call(this, alvo);
  };

  var origRender = OrigRenderer.prototype.render;
  OrigRenderer.prototype.render = function (scene, camera) {
    ultimaCena = scene; ultimaCamera = camera;
    talvezMelhorar(scene, this);
    return origRender.call(this, scene, camera);
  };
})();

/* ---------------- avatar detalhado (cores do aluno) ---------------------- */
function coresAvatar(opts) {
  var salvo = lsJSON('edu_avatar'), o = {};
  o.pele = parseCor(opts && (opts.pele != null ? opts.pele : opts.skin), parseCor(salvo.pele, AVATAR_PADRAO.pele));
  o.cabelo = parseCor(opts && (opts.cabelo != null ? opts.cabelo : opts.hair), parseCor(salvo.cabelo, AVATAR_PADRAO.cabelo));
  var roupa = opts && (opts.roupa != null ? opts.roupa : (opts.shirt != null ? opts.shirt : opts.cor));
  o.roupa = parseCor(roupa, parseCor(salvo.roupa, AVATAR_PADRAO.roupa));
  o.calca = parseCor(opts && (opts.calca != null ? opts.calca : opts.pants), escurece(o.roupa, 0.45));
  o.tenis = parseCor(opts && (opts.tenis != null ? opts.tenis : opts.shoes), AVATAR_PADRAO.tenis);
  return o;
}
api.coresAvatar = coresAvatar;

function avatar(opts) {
  if (typeof opts === 'number' || typeof opts === 'string') opts = { roupa: opts };
  opts = opts || {};
  var c = coresAvatar(opts), s = settings();
  var g = new THREE.Group();
  g.name = 'rbx-avatar';
  function lam(cor) { return new THREE.MeshLambertMaterial({ color: cor }); }
  var mPele = lam(c.pele), mCabelo = lam(c.cabelo), mRoupa = lam(c.roupa),
      mRoupaEsc = lam(escurece(c.roupa, 0.22)), mCalca = lam(c.calca), mTenis = lam(c.tenis);
  var mOlho = new THREE.MeshBasicMaterial({ color: 0x1a120b });
  var mBranco = new THREE.MeshBasicMaterial({ color: 0xffffff });
  function caixa(w, h, d, mat, x, y, z, pai) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.castShadow = true;
    (pai || g).add(m); return m;
  }
  /* sombra macia no chão (ajuda no modo leve, sem shadow map) */
  if (opts.sombra !== false) {
    var blob = new THREE.Mesh(new THREE.CircleGeometry(0.52, 20),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }));
    blob.rotation.x = -Math.PI / 2; blob.position.y = 0.02; blob.name = 'rbx-sombra';
    g.add(blob);
  }
  /* pernas com pivô no quadril (compatível com RBX3D.kid: leftLeg/rightLeg) */
  function perna(x) {
    var p = new THREE.Group(); p.position.set(x, 0.92, 0); g.add(p);
    caixa(0.34, 0.72, 0.36, mCalca, 0, -0.38, 0, p);                 /* calça */
    caixa(0.36, 0.14, 0.38, mCalca, 0, -0.72, 0, p);                 /* barra */
    caixa(0.38, 0.16, 0.58, mTenis, 0, -0.84, 0.09, p);              /* tênis */
    caixa(0.4, 0.07, 0.6, lam(0x22262e), 0, -0.925, 0.09, p);        /* sola */
    caixa(0.39, 0.06, 0.2, mRoupa, 0, -0.8, 0.24, p);                /* faixa do tênis */
    return p;
  }
  var ll = perna(-0.23), rl = perna(0.23);
  /* tronco: camiseta com gola, faixa, bolso e estrela */
  var tronco = caixa(0.92, 0.82, 0.52, mRoupa, 0, 1.32, 0);
  caixa(0.94, 0.13, 0.54, mBranco, 0, 0.98, 0);                      /* barra branca */
  caixa(0.5, 0.14, 0.54, mRoupaEsc, 0, 1.72, 0);                     /* gola */
  caixa(0.26, 0.22, 0.05, mRoupaEsc, 0.24, 1.42, 0.27);              /* bolso */
  var estrela = caixa(0.2, 0.2, 0.05, lam(0xffd24d), -0.18, 1.48, 0.27);
  estrela.rotation.z = Math.PI / 4;
  /* braços com pivô no ombro: manga, antebraço e mão */
  function braco(x) {
    var p = new THREE.Group(); p.position.set(x, 1.66, 0); g.add(p);
    caixa(0.32, 0.34, 0.34, mRoupa, 0, -0.16, 0, p);                 /* manga */
    caixa(0.34, 0.09, 0.36, mBranco, 0, -0.36, 0, p);                /* punho da manga */
    caixa(0.27, 0.42, 0.27, mPele, 0, -0.6, 0, p);                   /* antebraço */
    caixa(0.3, 0.2, 0.3, mPele, 0, -0.9, 0, p);                      /* mão */
    return p;
  }
  var la = braco(-0.62), ra = braco(0.62);
  /* cabeça: rosto completo */
  var cabeca = new THREE.Group(); cabeca.position.set(0, 2.08, 0); g.add(cabeca);
  caixa(0.72, 0.68, 0.68, mPele, 0, 0, 0, cabeca);
  caixa(0.1, 0.18, 0.14, mPele, -0.4, -0.02, 0, cabeca);             /* orelhas */
  caixa(0.1, 0.18, 0.14, mPele, 0.4, -0.02, 0, cabeca);
  [-0.17, 0.17].forEach(function (x) {
    caixa(0.15, 0.19, 0.04, mBranco, x, 0.05, 0.35, cabeca);         /* branco do olho */
    caixa(0.09, 0.13, 0.045, mOlho, x, 0.04, 0.355, cabeca);         /* pupila */
    caixa(0.035, 0.035, 0.05, mBranco, x + 0.025, 0.085, 0.36, cabeca); /* brilho */
    caixa(0.17, 0.045, 0.04, mCabelo, x, 0.2, 0.35, cabeca);         /* sobrancelha */
    var bochecha = caixa(0.15, 0.09, 0.03, lam(0xf9a8d4), x * 1.55, -0.13, 0.345, cabeca);
    bochecha.castShadow = false;
  });
  caixa(0.09, 0.12, 0.06, lam(escurece(c.pele, 0.12)), 0, -0.05, 0.36, cabeca); /* nariz */
  caixa(0.24, 0.05, 0.04, lam(0x7c3b2e), 0, -0.2, 0.35, cabeca);     /* sorriso */
  caixa(0.05, 0.09, 0.04, lam(0x7c3b2e), -0.14, -0.17, 0.35, cabeca);
  caixa(0.05, 0.09, 0.04, lam(0x7c3b2e), 0.14, -0.17, 0.35, cabeca);
  /* cabelo: topo, franja, laterais e trás */
  caixa(0.78, 0.2, 0.74, mCabelo, 0, 0.4, -0.02, cabeca);
  caixa(0.78, 0.14, 0.12, mCabelo, 0, 0.3, 0.34, cabeca);
  caixa(0.12, 0.42, 0.66, mCabelo, -0.38, 0.16, -0.02, cabeca);
  caixa(0.12, 0.42, 0.66, mCabelo, 0.38, 0.16, -0.02, cabeca);
  caixa(0.74, 0.5, 0.12, mCabelo, 0, 0.12, -0.36, cabeca);
  if (s.nivel !== 'leve') caixa(0.3, 0.1, 0.3, lam(clareia(c.cabelo, 0.18)), -0.14, 0.53, 0.05, cabeca); /* topete/brilho */
  g.userData = { leftArm: la, rightArm: ra, leftLeg: ll, rightLeg: rl,
    head: cabeca, body: tronco, cores: c, rbxAvatar: true };
  return g;
}
api.avatar = avatar;

/* gancho seguro no RBX3D (carrega depois desta camada): kid vira o avatar
   detalhado mantendo userData.leftArm/rightArm/leftLeg/rightLeg; mat ganha bevel */
function ligarRBX3D(obj) {
  if (!obj || obj.__rbxGfxLigado) return obj;
  try {
    obj.__rbxGfxLigado = true;
    var kidOrig = obj.kid;
    obj.kid = function (cor) {
      try { return avatar(cor); } catch (e) { return kidOrig ? kidOrig(cor) : avatar(cor); }
    };
    if (obj.mat) {
      var matOrig = obj.mat;
      obj.mat = function (cor, rough, metal) {
        var m = matOrig(cor, rough, metal);
        try {
          if (settings().texturas && !(metal > 0.6)) { m.map = texturaBevel(); m.needsUpdate = true; }
        } catch (e) {}
        return m;
      };
    }
  } catch (e) {}
  return obj;
}
(function vigiarRBX3D() {
  var atual = global.RBX3D;
  if (atual) ligarRBX3D(atual);
  try {
    Object.defineProperty(global, 'RBX3D', {
      configurable: true, enumerable: true,
      get: function () { return atual; },
      set: function (v) { atual = ligarRBX3D(v); }
    });
  } catch (e) { /* sem gancho: RBX3D.kid próprio já usa o avatar (robiox-3d.js novo) */ }
})();

/* ---------------- confete 3D ao acertar ---------------------------------- */
var confetes = [], confeteRodando = false;
function passoConfete(t) {
  var i, j;
  for (i = confetes.length - 1; i >= 0; i--) {
    var p = confetes[i];
    var dt = Math.min(0.05, (t - p.ultimo) / 1000 || 0.016); p.ultimo = t; p.t += dt;
    var a = p.m.geometry.attributes.position.array;
    for (j = 0; j < p.vel.length; j++) {
      p.vel[j][1] -= 8.5 * dt;
      p.vel[j][0] *= 0.985; p.vel[j][2] *= 0.985;
      a[j * 3] += p.vel[j][0] * dt; a[j * 3 + 1] += p.vel[j][1] * dt; a[j * 3 + 2] += p.vel[j][2] * dt;
    }
    p.m.geometry.attributes.position.needsUpdate = true;
    p.m.material.opacity = Math.max(0, 1 - p.t / 1.25);
    if (p.t > 1.25) {
      if (p.m.parent) p.m.parent.remove(p.m);
      p.m.geometry.dispose(); p.m.material.dispose();
      confetes.splice(i, 1);
    }
  }
  if (confetes.length) global.requestAnimationFrame(passoConfete);
  else confeteRodando = false;
}
function confete(scene, pos, n) {
  var s = settings();
  if (!s.particulas) return null;
  scene = scene || ultimaCena;
  if (!scene || !scene.isScene) return null;
  var x = 0, y = 2, z = 0;
  if (pos) { x = pos.x || 0; y = pos.y != null ? pos.y : 2; z = pos.z || 0; }
  else if (ultimaCamera && ultimaCamera.getWorldDirection) {
    var dir = new THREE.Vector3(); ultimaCamera.getWorldDirection(dir);
    var cp = ultimaCamera.position;
    x = cp.x + dir.x * 7; y = cp.y + dir.y * 7 + 1; z = cp.z + dir.z * 7;
  }
  n = Math.min(n || s.preset.confete, s.preset.confete);
  var geo = new THREE.BufferGeometry();
  var posArr = new Float32Array(n * 3), colArr = new Float32Array(n * 3), vel = [];
  var cores = [0xfacc15, 0x22c55e, 0x3b82f6, 0xec4899, 0xf97316, 0xa855f7];
  for (var i = 0; i < n; i++) {
    posArr[i * 3] = x; posArr[i * 3 + 1] = y; posArr[i * 3 + 2] = z;
    var cc = new THREE.Color(cores[i % cores.length]);
    colArr[i * 3] = cc.r; colArr[i * 3 + 1] = cc.g; colArr[i * 3 + 2] = cc.b;
    var a = Math.random() * Math.PI * 2, sp = 1.4 + Math.random() * 2.6;
    vel.push([Math.cos(a) * sp, 3.6 + Math.random() * 3.2, Math.sin(a) * sp]);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
  var m = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.24, vertexColors: true,
    transparent: true, opacity: 1, depthWrite: false }));
  m.frustumCulled = false;
  scene.add(m);
  confetes.push({ m: m, vel: vel, t: 0, ultimo: performance.now() });
  if (confetes.length > 5) { var velho = confetes.shift(); if (velho.m.parent) velho.m.parent.remove(velho.m); }
  if (!confeteRodando) { confeteRodando = true; global.requestAnimationFrame(passoConfete); }
  return m;
}
api.confete = confete;
/* evento detectável com segurança: jogos podem disparar
   dispatchEvent(new CustomEvent('rbx-acerto',{detail:{x,y,z}})) */
['rbx-acerto', 'edu-acerto'].forEach(function (nome) {
  global.addEventListener(nome, function (e) {
    var d = (e && e.detail) || {};
    confete(d.scene || null, (d.x != null || d.pos) ? (d.pos || d) : null, d.n);
  });
});

/* ---------------- pergunta embaixo, perto do personagem ------------------ */
function injetarCSS() {
  if (document.getElementById('rbx-gfx3d-css')) return;
  var st = document.createElement('style');
  st.id = 'rbx-gfx3d-css';
  st.textContent =
    /* pergunta do obby principal (#qpop) e padrões reconhecíveis dos servidores:
       parte inferior central, entre o joystick (esq.) e o pular (dir.) */
    '#qpop,.rbx-gfx-qbaixo{top:auto!important;bottom:calc(env(safe-area-inset-bottom,0px) + 14px)!important;' +
    'left:50%!important;right:auto!important;transform:translateX(-50%)!important;' +
    'max-width:min(600px,calc(100vw - 310px))!important;z-index:2147483050!important;' +
    'background:rgba(255,252,235,.97)!important;border:3px solid #111!important;border-radius:16px!important;' +
    'box-shadow:0 6px 0 rgba(0,0,0,.35),0 10px 28px rgba(0,0,0,.35)!important;' +
    'padding:10px 18px!important;text-align:center!important;pointer-events:none!important}' +
    '@media (max-width:760px){#qpop,.rbx-gfx-qbaixo{max-width:54vw!important;' +
    'font-size:clamp(14px,4.2vw,20px)!important;padding:8px 10px!important;bottom:calc(env(safe-area-inset-bottom,0px) + 10px)!important}}' +
    '@media (max-height:430px){#qpop,.rbx-gfx-qbaixo{max-width:min(520px,calc(100vw - 290px))!important;' +
    'font-size:clamp(13px,3.4vh,18px)!important;padding:6px 12px!important}}';
  (document.head || document.documentElement).appendChild(st);
}
var SEL_PERGUNTA = '[class*="pergunta"],[id*="pergunta"],[class*="question"],[id*="question"],' +
  '.qbox,.quiz-q,.rbx-q,.perg,.enunciado,[class*="enunciado"]';
function perguntaSegura(el) {
  if (!el || el.id === 'qpop' || el.classList.contains('rbx-gfx-qbaixo')) return false;
  if (el.querySelector('button,input,canvas,select,textarea,a')) return false; /* só o texto da pergunta */
  var txt = (el.textContent || '').trim();
  if (!txt || txt.length > 320) return false;
  var cs = global.getComputedStyle(el);
  if (cs.display === 'none' || cs.visibility === 'hidden') return false;
  if (cs.position !== 'absolute' && cs.position !== 'fixed') return false; /* já é overlay do jogo */
  /* precisa estar num overlay de jogo (ancestral fixo com canvas ou z alto) */
  var p = el.parentElement, nivel = 0;
  while (p && nivel < 5) {
    if (p.querySelector && p.querySelector('canvas')) return true;
    var ps = global.getComputedStyle(p);
    if (ps.position === 'fixed' && parseInt(ps.zIndex, 10) >= 1000) return true;
    p = p.parentElement; nivel++;
  }
  return document.body && document.body.classList.contains('rbx-jogando');
}
function varrerPerguntas() {
  try {
    var els = document.querySelectorAll(SEL_PERGUNTA);
    for (var i = 0; i < els.length && i < 40; i++) {
      if (perguntaSegura(els[i])) els[i].classList.add('rbx-gfx-qbaixo');
    }
  } catch (e) {}
}

/* ---------------- painel discreto dentro do RobIox -----------------------
   Configurações gráficas + Meu boneco acessíveis no menu do RobIox (aba
   Perfil/Eu), sem depender da página inicial. Não altera index.html. */
function painelMenu() {
  try {
    var mb = document.getElementById('mb');
    if (!mb || document.getElementById('rbx-gfx-painel')) return;
    if (!mb.querySelector('.tabs')) return; /* só no menu principal do RobIox */
    var s = settings(), edu = lsJSON('edu_gfx'), av = lsJSON('edu_avatar');
    var cor = function (k, pad) { return corHex(parseCor(av[k], pad)); };
    var btn = function (attr, val, rot, on) {
      return '<button type="button" ' + attr + '="' + val + '" aria-pressed="' + !!on + '" style="min-height:44px;padding:8px 13px;border:3px solid #111;border-radius:12px;font:900 14px Arial;cursor:pointer;background:' +
        (on ? '#22c55e;color:#fff' : '#f1f5f9;color:#111') + '">' + rot + '</button>';
    };
    var div = document.createElement('details');
    div.id = 'rbx-gfx-painel';
    div.style.cssText = 'margin:12px 0 4px;border:3px solid #111;border-radius:16px;padding:10px 12px;background:#eef6ff;text-align:left';
    div.innerHTML =
      '<summary style="font:900 16px Arial;cursor:pointer;min-height:32px">🎨 Gráficos 3D e meu boneco</summary>' +
      '<p style="margin:8px 0 4px;font:700 13px Arial;color:#334155">Qualidade dos servidores/mini jogos neste aparelho: <b>' + s.nivel + '</b>' +
      (s.manual ? ' (escolhida por você)' : ' (automática)') + '. No modo leve fica leve para celular simples.</p>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0">' +
      btn('data-rbx-qual', 'leve', 'Leve', s.manual === 'leve') +
      btn('data-rbx-qual', 'medio', 'Médio', s.manual === 'medio') +
      btn('data-rbx-qual', 'alto', 'Alto', s.manual === 'alto') +
      btn('data-rbx-qual', '', 'Automática', !s.manual) + '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0">' +
      btn('data-rbx-gfx', 'texturas', (edu.texturas !== false ? '✔ ' : '✖ ') + 'Texturas dos blocos', edu.texturas !== false) +
      btn('data-rbx-gfx', 'particulas', (edu.particulas !== false ? '✔ ' : '✖ ') + 'Confetes/partículas', edu.particulas !== false) +
      btn('data-rbx-gfx', 'sombras', (edu.sombras !== false ? '✔ ' : '✖ ') + 'Sombras', edu.sombras !== false) + '</div>' +
      '<p style="margin:10px 0 4px;font:900 14px Arial">🧑 Meu boneco (cores nos jogos 3D)</p>' +
      '<div style="display:flex;gap:12px;flex-wrap:wrap">' +
      [['pele', 'Pele', AVATAR_PADRAO.pele], ['cabelo', 'Cabelo', AVATAR_PADRAO.cabelo], ['roupa', 'Roupa', AVATAR_PADRAO.roupa]]
        .map(function (p) {
          return '<label style="font:800 13px Arial;display:flex;flex-direction:column;gap:4px">' + p[1] +
            '<input type="color" data-rbx-av="' + p[0] + '" value="' + cor(p[0], p[2]) +
            '" aria-label="Cor: ' + p[1] + '" style="width:56px;height:44px;border:3px solid #111;border-radius:12px;padding:2px;background:#fff;cursor:pointer"></label>';
        }).join('') + '</div>' +
      '<small style="display:block;margin-top:8px;color:#475569;font:700 12px Arial">Fica salvo neste aparelho. Vale já nos próximos servidores/mini jogos que você abrir.</small>';
    mb.appendChild(div);
    div.querySelectorAll('[data-rbx-qual]').forEach(function (b) {
      b.onclick = function () { lsSet('edu_qualidade', b.dataset.rbxQual || null); api.relerConfig(); div.remove(); painelMenu(); var d = document.getElementById('rbx-gfx-painel'); if (d) d.open = true; };
    });
    div.querySelectorAll('[data-rbx-gfx]').forEach(function (b) {
      b.onclick = function () {
        var g = lsJSON('edu_gfx'), k = b.dataset.rbxGfx;
        g[k] = g[k] === false ? true : false;
        lsSet('edu_gfx', JSON.stringify(g)); api.relerConfig();
        div.remove(); painelMenu(); var d = document.getElementById('rbx-gfx-painel'); if (d) d.open = true;
      };
    });
    div.querySelectorAll('[data-rbx-av]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        var a = lsJSON('edu_avatar'); a[inp.dataset.rbxAv] = inp.value;
        lsSet('edu_avatar', JSON.stringify(a));
      });
    });
  } catch (e) {}
}

function iniciarDOM() {
  injetarCSS();
  var pendente = false, ultimaVarredura = 0;
  function agendar() {
    if (pendente) return; pendente = true;
    setTimeout(function () {
      pendente = false; painelMenu();
      if (Date.now() - ultimaVarredura > 1200) { ultimaVarredura = Date.now(); varrerPerguntas(); }
    }, 350);
  }
  try {
    new MutationObserver(agendar).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
  agendar();
}
if (document.body) iniciarDOM();
else document.addEventListener('DOMContentLoaded', iniciarDOM);

global.RBX_GFX3D = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
