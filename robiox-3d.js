/* RBX3D — biblioteca 3D (Three.js r128) para os minijogos do RobIox.
   Padrão visual Tower of Sky: céu gradiente com nuvens, névoa suave, textura
   de bloco com bevel, avatar detalhado nas cores do aluno (edu_avatar),
   cores vivas sRGB e qualidade adaptativa (leve/médio/alto, Galaxy A03 ok).
   Usa a camada compartilhada robiox-gfx3d.js quando ela está carregada;
   sem ela, degrada para o visual simples anterior (nada quebra). */
(function (window) {
'use strict';
const RBX3D = {};
function gfx() { return window.RBX_GFX3D || null; }
function cfg() {
  try { if (gfx() && gfx().qualidade) return gfx().qualidade(); } catch (e) {}
  return { nivel: 'medio', texturas: true, sombras: true, cenas: true,
           preset: { dprMax: 1.5, sombraMapa: 1024, nevoa: [38, 140] } };
}
function azulClaro(hex) {
  const c = new THREE.Color(hex), h = {}; c.getHSL(h);
  return h.l > 0.32 && ((h.h > 0.42 && h.h < 0.68 && h.s > 0.12) || h.l > 0.88);
}

RBX3D.stage = function (W, H, opts) {
  opts = opts || {};
  W = W || 320; H = H || 180;
  const q = cfg();
  const scene = new THREE.Scene();
  if (opts.fogColor !== false) {
    const bg = opts.bgColor != null ? opts.bgColor : 0x87ceeb;
    if (q.cenas && gfx() && gfx().ceu && azulClaro(bg)) scene.background = gfx().ceu();
    else scene.background = new THREE.Color(bg);
    const nevoa = q.preset.nevoa || [38, 140];
    scene.fog = opts.fogDensity
      ? new THREE.FogExp2(opts.fogColor != null ? opts.fogColor : 0xbfe9ff, opts.fogDensity)
      : new THREE.Fog(opts.fogColor != null ? opts.fogColor : 0xd8f1ff, nevoa[0], nevoa[1]);
  }
  const camera = new THREE.PerspectiveCamera(opts.fov || 60, W / H, 0.1, 1000);
  camera.position.set(0, 10, 15); camera.lookAt(0, 0, 0);
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const renderer = new THREE.WebGLRenderer({ canvas: canvas,
    antialias: opts.antialias !== undefined ? opts.antialias : q.nivel !== 'leve',
    preserveDrawingBuffer: true, alpha: false });
  let pr = Math.min(window.devicePixelRatio || 1, q.preset.dprMax,
                    Math.sqrt(1200000 / Math.max(1, W * H)));
  renderer.setPixelRatio(Math.max(0.5, pr));
  renderer.setSize(W, H, false);
  const querSombra = opts.shadows !== false && q.sombras;
  renderer.shadowMap.enabled = querSombra;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  if (THREE.sRGBEncoding !== undefined) renderer.outputEncoding = THREE.sRGBEncoding;
  const hemi = new THREE.HemisphereLight(0xeaf6ff, 0x8a7a5a, 0.55); scene.add(hemi);
  const ambientLight = new THREE.AmbientLight(0xffffff, opts.ambientIntensity || 0.45);
  scene.add(ambientLight);
  const dirLight = new THREE.DirectionalLight(0xfff2d6, opts.dirIntensity || 0.85);
  dirLight.position.set(12, 24, 10);
  dirLight.castShadow = querSombra;
  const mapa = q.preset.sombraMapa || 1024;
  dirLight.shadow.mapSize.width = mapa; dirLight.shadow.mapSize.height = mapa;
  dirLight.shadow.camera.near = 0.5; dirLight.shadow.camera.far = 70;
  const d = 18;
  dirLight.shadow.camera.left = -d; dirLight.shadow.camera.right = d;
  dirLight.shadow.camera.top = d; dirLight.shadow.camera.bottom = -d;
  dirLight.shadow.bias = -0.0005;
  scene.add(dirLight); scene.add(dirLight.target);
  return { scene: scene, camera: camera, renderer: renderer,
    ambient: ambientLight, hemi: hemi, sun: dirLight,
    render: function (g) { renderer.render(scene, camera); g.drawImage(renderer.domElement, 0, 0, W, H); } };
};

/* um único contexto WebGL reaproveitado (navegadores limitam ~16):
   reset() limpa a cena e reaplica céu/névoa/luzes no padrão novo */
RBX3D.shared = function (W, H, opts) {
  opts = opts || {};
  let s = RBX3D._st;
  if (!s || s.W !== W || s.H !== H) {
    if (s) RBX3D.dispose(s);
    s = RBX3D.stage(W, H, { fogColor: false }); s.W = W; s.H = H; RBX3D._st = s;
  }
  const keep = [s.ambient, s.hemi, s.sun, s.sun.target];
  s.scene.children.slice().forEach(function (c) {
    if (keep.indexOf(c) < 0 && !(c.userData && c.userData.rbxGfx)) s.scene.remove(c);
  });
  const q = cfg(), bg = opts.bgColor != null ? opts.bgColor : 0x87ceeb;
  if (q.cenas && gfx() && gfx().ceu && azulClaro(bg)) s.scene.background = gfx().ceu();
  else s.scene.background = new THREE.Color(bg);
  const nevoa = q.preset.nevoa || [38, 140];
  s.scene.fog = opts.fogDensity
    ? new THREE.FogExp2(opts.fogColor != null ? opts.fogColor : 0xbfe9ff, opts.fogDensity)
    : new THREE.Fog(opts.fogColor != null ? opts.fogColor : 0xd8f1ff, nevoa[0], nevoa[1]);
  s.camera.fov = opts.fov || 60; s.camera.aspect = W / H; s.camera.updateProjectionMatrix();
  s.ambient.intensity = opts.ambientIntensity || 0.45;
  s.sun.intensity = opts.dirIntensity || 0.85;
  const querSombra = opts.shadows !== false && q.sombras;
  if (s.renderer.shadowMap.enabled !== querSombra) {
    s.renderer.shadowMap.enabled = querSombra;
    s.scene.traverse(function (o) { if (o.material && !Array.isArray(o.material)) o.material.needsUpdate = true; });
  }
  s.sun.castShadow = querSombra;
  return s;
};

function mat(color, roughness, metalness) {
  if (roughness === undefined) roughness = 0.7;
  if (metalness === undefined) metalness = 0.1;
  const o = { color: color, roughness: roughness, metalness: metalness, flatShading: true };
  try {
    if (cfg().texturas && gfx() && gfx().texturaBevel && !(metalness > 0.6)) o.map = gfx().texturaBevel();
  } catch (e) {}
  return new THREE.MeshStandardMaterial(o);
}
RBX3D.mat = mat;

/* boneco detalhado nas cores do aluno; userData com os mesmos pivôs de antes
   (leftArm/rightArm/leftLeg/rightLeg) para as animações existentes */
RBX3D.kid = function (color) {
  if (gfx() && gfx().avatar) {
    try { return gfx().avatar(color); } catch (e) {}
  }
  const group = new THREE.Group();
  const bodyMat = mat(color != null ? color : 0x3498db), skinMat = mat(0xffdbac),
        darkMat = mat(0x2c3e50), hairMat = mat(0x3b2416);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.68, 0.68), skinMat);
  head.position.y = 2.08; head.castShadow = true; group.add(head);
  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.2, 0.74), hairMat);
  hair.position.y = 2.48; group.add(hair);
  [-0.17, 0.17].forEach(function (x) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.04),
      new THREE.MeshBasicMaterial({ color: 0x1a120b }));
    eye.position.set(x, 2.12, 0.35); group.add(eye);
  });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.82, 0.52), bodyMat);
  body.position.y = 1.32; body.castShadow = true; group.add(body);
  function limb(x, y, gw, gh, m, shoe) {
    const gr = new THREE.Group(); gr.position.set(x, y, 0);
    const l = new THREE.Mesh(new THREE.BoxGeometry(gw, gh, gw), m);
    l.position.y = -gh / 2; l.castShadow = true; gr.add(l);
    if (shoe) {
      const sh = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.58), mat(0xf8fafc));
      sh.position.set(0, -gh - 0.02, 0.09); sh.castShadow = true; gr.add(sh);
    }
    group.add(gr); return gr;
  }
  const la = limb(-0.62, 1.66, 0.3, 0.85, bodyMat), ra = limb(0.62, 1.66, 0.3, 0.85, bodyMat),
        ll = limb(-0.23, 0.92, 0.34, 0.8, darkMat, true), rl = limb(0.23, 0.92, 0.34, 0.8, darkMat, true);
  group.userData = { leftArm: la, rightArm: ra, leftLeg: ll, rightLeg: rl, head: head, body: body };
  return group;
};
RBX3D.avatar = RBX3D.kid;

RBX3D.cone = function () {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.2, 12), mat(0xe67e22));
  c.position.y = 0.6; c.castShadow = true; g.add(c);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.44, 0.24, 12), mat(0xffffff));
  s.position.y = 0.62; g.add(s);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 0.95), mat(0xd35400));
  base.position.y = 0.05; base.castShadow = true; g.add(base);
  return g;
};
RBX3D.coin = function () {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.15, 24), mat(0xf1c40f, 0.3, 0.8));
  m.rotation.x = Math.PI / 2; m.castShadow = true; g.add(m);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.17, 24), mat(0xffd94d, 0.35, 0.7));
  inner.rotation.x = Math.PI / 2; g.add(inner);
  const star = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.05), mat(0xd8920f, 0.4, 0.6));
  star.rotation.z = Math.PI / 4; star.position.z = 0.1; g.add(star);
  return g;
};
RBX3D.tree = function () {
  const g = new THREE.Group();
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, 1.3, 8), mat(0x795548));
  t.position.y = 0.65; t.castShadow = true; g.add(t);
  const l1 = new THREE.Mesh(new THREE.ConeGeometry(1.25, 2.0, 10), mat(0x27ae60));
  l1.position.y = 1.95; l1.castShadow = true; g.add(l1);
  const l2 = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.5, 10), mat(0x2ecc71));
  l2.position.y = 2.85; l2.castShadow = true; g.add(l2);
  if (cfg().nivel !== 'leve') {
    [[0.6, 1.7, 0.4], [-0.55, 2.1, 0.35], [0.15, 2.5, 0.55], [-0.3, 1.5, -0.5]].forEach(function (p) {
      const a = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), mat(0xe74c3c, 0.45, 0.05));
      a.position.set(p[0], p[1], p[2]); g.add(a);
    });
  }
  return g;
};
RBX3D.rock = function () {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.7, 0), mat(0x95a5a6));
  m.position.y = 0.5; m.castShadow = true; g.add(m);
  const m2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), mat(0xb0bec5));
  m2.position.set(0.55, 0.28, 0.25); m2.castShadow = true; g.add(m2);
  return g;
};
RBX3D.kart = function (color) {
  const group = new THREE.Group();
  const bm = mat(color != null ? color : 0xe74c3c), wm = mat(0x22262e, 0.9, 0);
  const ch = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.4, 1.6), bm);
  ch.position.y = 0.42; ch.castShadow = true; group.add(ch);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.26, 0.5), bm);
  nose.position.set(0, 0.36, 0.95); nose.castShadow = true; group.add(nose);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.55, 0.18), mat(0x2c3e50));
  seat.position.set(0, 0.82, -0.52); group.add(seat);
  const dr = RBX3D.kid(color != null ? color : 0xe74c3c);
  dr.scale.set(0.62, 0.62, 0.62); dr.position.set(0, 0.52, -0.18);
  dr.traverse(function (o) { if (o.name === 'rbx-sombra') o.visible = false; }); group.add(dr);
  const wg = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 14); wg.rotateZ(Math.PI / 2);
  const hub = new THREE.CylinderGeometry(0.14, 0.14, 0.24, 10); hub.rotateZ(Math.PI / 2);
  [[-0.62, 0.32, 0.62], [0.62, 0.32, 0.62], [-0.62, 0.32, -0.62], [0.62, 0.32, -0.62]].forEach(function (p) {
    const w = new THREE.Mesh(wg, wm); w.position.set(p[0], p[1], p[2]); w.castShadow = true; group.add(w);
    const h = new THREE.Mesh(hub, mat(0xdfe6ee, 0.4, 0.5)); h.position.set(p[0], p[1], p[2]); group.add(h);
  });
  return group;
};
RBX3D.ship = function () {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.0, 6), mat(0x9b59b6));
  hull.rotation.x = Math.PI / 2; hull.position.y = 0.7; hull.castShadow = true; g.add(hull);
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.1, 0.55), mat(0x7d3c98));
  wingL.position.set(-0.85, 0.62, -0.45); wingL.rotation.z = 0.25; g.add(wingL);
  const wingR = wingL.clone(); wingR.position.x = 0.85; wingR.rotation.z = -0.25; g.add(wingR);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), mat(0x7fd4ff, 0.2, 0.3));
  glass.position.set(0, 1.0, 0.25); g.add(glass);
  return g;
};
RBX3D.ghost = function () {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 12), mat(0xecf0f1, 0.55, 0));
  m.position.y = 1.05; m.castShadow = true; g.add(m);
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.78, 0.55, 16, 1, true), mat(0xdfe7ee, 0.55, 0));
  skirt.position.y = 0.55; g.add(skirt);
  [-0.24, 0.24].forEach(function (x) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0x22304a }));
    eye.position.set(x, 1.2, 0.62); g.add(eye);
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), mat(0xf9a8d4, 0.6, 0));
    cheek.position.set(x * 1.9, 1.02, 0.58); cheek.scale.z = 0.4; g.add(cheek);
  });
  return g;
};
RBX3D.fish = function () {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 10), mat(0x3498db, 0.45, 0.1));
  b.scale.set(0.62, 0.78, 1.25); b.position.y = 0.55; b.castShadow = true; g.add(b);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.7, 4), mat(0x2980b9));
  tail.rotation.x = -Math.PI / 2; tail.position.set(0, 0.55, -0.95); tail.scale.x = 0.35; g.add(tail);
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.55, 4), mat(0xf39c12));
  fin.position.set(0, 1.05, -0.1); fin.scale.x = 0.3; g.add(fin);
  [-0.3, 0.3].forEach(function (x) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0x10233a }));
    eye.position.set(x, 0.72, 0.55); g.add(eye);
  });
  return g;
};
RBX3D.crate = function () {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 1.0), mat(0xd35400));
  m.position.y = 0.5; m.castShadow = true; g.add(m);
  const plank = mat(0xa04000);
  [0.28, 0.72].forEach(function (y) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.14, 1.04), plank);
    p.position.y = y; g.add(p);
  });
  const cross = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.16, 0.06), plank);
  cross.position.set(0, 0.5, 0.52); cross.rotation.z = Math.PI / 4; g.add(cross);
  const cross2 = cross.clone(); cross2.rotation.z = -Math.PI / 4; g.add(cross2);
  return g;
};

RBX3D.dispose = function (stage) {
  if (!stage) return;
  if (stage.scene) stage.scene.traverse(function (n) {
    if (n.geometry) n.geometry.dispose();
    if (n.material) {
      (Array.isArray(n.material) ? n.material : [n.material]).forEach(function (m) { m.dispose(); });
    }
  });
  if (stage.renderer) stage.renderer.dispose();
  if (RBX3D._st === stage) RBX3D._st = null;
};
window.RBX3D = RBX3D;
})(window);
