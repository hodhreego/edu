/* RobIox — Estilingue dos Bichos 🐘 (🧪 BETA): estilo "lançar passarinhos", mas cada ave é um ANIMAL diferente para treinar vocabulário
   (inglês ↔ português) e os porcos são letras F personificadas. Antes de cada tiro: pergunta de vocabulário; acertou = poder do bicho
   (toque no ar), errou = bicho cansado (sem poder, dano menor). 3 fases, 4 bichos por fase.
   Sala ao vivo: mesma fase e mesma ordem de bichos; os TIROS dos colegas aparecem como fantasmas; placar ao vivo e colocação final por pontos.
   Gráficos/sprites próprios (emoji + formas), física 2D leve em canvas. */
(function () {
  window.RBX_JOGOS = window.RBX_JOGOS || {};
  var A = [['🐶', 'dog', 'cachorro'], ['🐱', 'cat', 'gato'], ['🐭', 'mouse', 'rato'], ['🐰', 'rabbit', 'coelho'], ['🦊', 'fox', 'raposa'], ['🐻', 'bear', 'urso'], ['🐼', 'panda', 'panda'], ['🐨', 'koala', 'coala'], ['🐯', 'tiger', 'tigre'], ['🦁', 'lion', 'leão'], ['🐮', 'cow', 'vaca'], ['🐸', 'frog', 'sapo'], ['🐵', 'monkey', 'macaco'], ['🐔', 'chicken', 'galinha'], ['🐧', 'penguin', 'pinguim'], ['🐦', 'bird', 'pássaro'], ['🦆', 'duck', 'pato'], ['🦉', 'owl', 'coruja'], ['🐴', 'horse', 'cavalo'], ['🐝', 'bee', 'abelha'], ['🦋', 'butterfly', 'borboleta'], ['🐌', 'snail', 'caracol'], ['🐞', 'ladybug', 'joaninha'], ['🐢', 'turtle', 'tartaruga'], ['🐍', 'snake', 'cobra'], ['🐙', 'octopus', 'polvo'], ['🐠', 'fish', 'peixe'], ['🐬', 'dolphin', 'golfinho'], ['🐳', 'whale', 'baleia'], ['🦈', 'shark', 'tubarão'], ['🐘', 'elephant', 'elefante'], ['🦒', 'giraffe', 'girafa']];
  var PODER = [['heavy', '⬇️ Toque no ar: mergulha com força!'], ['dash', '💨 Toque no ar: acelera!'], ['split', '✂️ Toque no ar: vira 3!'], ['bomb', '💥 Toque no ar: explode!']];
  var SX = 2.2, SY = 1.7, G = 18, VW = 16, NB = 4, MAT = { w: { c: '#c08a4d', l: '#8a5a2b', hp: 3 }, s: { c: '#9ca3af', l: '#4b5563', hp: 6 }, g: { c: 'rgba(147,197,253,.75)', l: '#2563eb', hp: 1.4 } };
  function nivel(n) {
    var B = [];
    function blk(x, y, w, h, m) { B.push({ x: x, y: y, w: w, h: h, vx: 0, vy: 0, m: m, hp: MAT[m].hp * (w * h > 1.2 ? 1.2 : 1), pig: 0 }); }
    function pig(x, y) { B.push({ x: x, y: y, w: 1, h: 1, vx: 0, vy: 0, m: 'p', hp: 1.2, pig: 1 }); }
    if (n === 0) { blk(9.5, 0, .5, 2, 'w'); blk(11.5, 0, .5, 2, 'w'); blk(9.3, 2, 2.9, .4, 'w'); pig(10.2, 0); pig(10.2, 2.4); }
    else if (n === 1) { blk(9, 0, .5, 2, 'w'); blk(11, 0, .5, 2, 'g'); blk(13, 0, .5, 2, 'w'); blk(8.8, 2, 2.9, .4, 'w'); blk(10.8, 2, 2.9, .4, 'g'); pig(9.6, 0); pig(11.6, 0); pig(10, 2.4); }
    else { blk(8.6, 0, .6, 2.4, 's'); blk(12.4, 0, .6, 2.4, 's'); blk(8.4, 2.4, 4.8, .5, 's'); blk(10.4, 0, .5, 1.6, 'w'); pig(9.4, 0); pig(11.3, 0); pig(12.6 - 1, 2.9); pig(9.2, 2.9); blk(8.6, 3.4, 4.2, .4, 'g'); }
    return B;
  }
  window.RBX_JOGOS.passaros = {
    nome: 'Estilingue dos Bichos 🐘', icone: '🐘', servidor: true,
    desc: '🧪 BETA · Acerte o vocabulário, lance o bicho e derrube as letras F! Fantasmas e placar com a turma.',
    start: function (api) {
      api = api || {};
      var K = window.RBX_QZKIT, QZ = window.RBX_QZ;
      if (!K || !QZ) { try { api.say('Estilingue: carregando…', 1800); } catch (e) {} if (api.onClose) api.onClose(); return; }
      var wrap = K.wrap(), fechado = false, S = null, lobby = null, menuEl = null, fimEl = null, raf = 0, GM = null;
      var cv = document.createElement('canvas'); cv.className = 'qzc'; cv.style.touchAction = 'none'; wrap.insertBefore(cv, wrap.firstChild);
      var ctx = cv.getContext('2d'), W = 0, H = 0, SC = 1, GY = 0, OX = 0;
      var msg = K.msg(wrap), hud = K.hud(wrap), placar = K.placar(wrap), painel = K.painel(wrap);
      K.btnFechar(wrap, fechar);
      function resize() { W = wrap.clientWidth || innerWidth; H = wrap.clientHeight || innerHeight; cv.width = W; cv.height = H; SC = W / VW; GY = Math.min(H * .78, H - 70); OX = 0; }
      resize(); window.addEventListener('resize', resize);
      function onEsc(e) { if (e.key === 'Escape') fechar(); }
      window.addEventListener('keydown', onEsc);
      var TIER = api.tier ? api.tier() : 2;
      function X(x) { return OX + x * SC; } function Y(y) { return GY - y * SC; }

      function menu() {
        menuEl = document.createElement('div'); menuEl.className = 'qzl';
        menuEl.innerHTML = '<div class="box"><h2>🐘 Estilingue dos Bichos <small style="background:#f59e0b;color:#fff;border-radius:6px;padding:1px 6px;font-size:12px">🧪 BETA</small></h2><p>Os <b>porcos</b> são letras <b>F</b> 👾 e precisam cair! Antes de cada tiro, responda o <b>vocabulário</b> do bicho (inglês ↔ português). Acertou: ele ganha um <b>poder</b> (toque no ar). Errou: bicho cansado. 3 fases, ' + NB + ' bichos por fase.</p><div class="row"><button class="g" data-m="j">▶ Jogar</button><button data-m="l">👥 Largada com a turma</button></div><p style="font-size:12px;opacity:.75">Arraste para trás para mirar e solte para lançar. Toque no ar para usar o poder.</p></div>';
        wrap.appendChild(menuEl); menuEl.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        menuEl.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return; tira();
          if (b.dataset.m === 'j') jogar(null);
          else lobby = K.lobby(wrap, { jogo: 'pa', titulo: 'Estilingue dos Bichos', minimo: 2, onSolo: function () { lobby = null; jogar(null); }, onSair: function () { lobby = null; menu(); }, onLargada: function (info) { lobby = null; jogar(info); } });
        });
      }
      function tira() { if (menuEl && menuEl.parentNode) menuEl.parentNode.removeChild(menuEl); menuEl = null; }

      function jogar(info) {
        var seed = info ? info.seed : Math.floor(Math.random() * 99999);
        if (info) S = info.sala; else { S = K.sala({ jogo: 'pa' }); if (!S.ativo) S = null; }
        GM = { seed: seed, lv: 0, B: nivel(0), bi: 0, shot: 0, score: 0, pigs: 0, est: 'pergunta', P: null, extra: [], fx: [], ghosts: {}, vistos: {}, drag: null, tFim: 0, acertos: 0, venc: 0, tag: info ? info.tag : 'solo', n: 0, poder: null, parts: [] };
        if (S) S.set({ p: 0, v: 0, s: GM.tag });
        comecaFase(); cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop);
      }
      function ave(i) { return A[(QZ.hash('pa' + GM.seed + ':' + GM.lv + ':' + i) >>> 0) % A.length]; }
      function comecaFase() {
        GM.B = nivel(GM.lv); GM.bi = 0; GM.est = 'pergunta'; GM.P = null; GM.extra = [];
        GM.pigs = GM.B.filter(function (b) { return b.pig; }).length;
        msg('Fase ' + (GM.lv + 1) + '/3 · derrube os ' + GM.pigs + ' F!', 1600); setTimeout(pergunta, 900);
      }
      function pergunta() {
        if (!GM || fechado) return;
        if (GM.bi >= NB) { fimFase(); return; }
        var a = ave(GM.bi), R = QZ.rng((GM.seed ^ QZ.hash('q' + GM.lv + GM.bi)) >>> 0), t = Math.floor(R() * 3), q, alts;
        var outros = QZ.shuf(A.filter(function (x) { return x !== a; }), R).slice(0, 2);
        if (t === 0) { q = { q: 'Como se diz ' + a[0] + ' em inglês?', a: a[1] }; alts = QZ.shuf([a[1], outros[0][1], outros[1][1]], R); }
        else if (t === 1) { q = { q: 'O que significa “' + a[1] + '” ' + a[0] + '?', a: a[2] }; alts = QZ.shuf([a[2], outros[0][2], outros[1][2]], R); }
        else { q = { q: 'Qual é o animal “' + a[1] + '”?', a: a[0] }; alts = QZ.shuf([a[0], outros[0][0], outros[1][0]], R); }
        q.e = a[0] + ' = ' + a[1] + ' = ' + a[2]; GM.est = 'pergunta';
        painel.perguntar({ q: q, alts: alts, titulo: a[0] + ' Bicho ' + (GM.bi + 1) + '/' + NB, sub: 'Vocabulário · fase ' + (GM.lv + 1), cor: '#0d9488', aguardar: 'erro' }, function (r) {
          painel.esconder(); try { api.log({ q: q.q, a: q.a, topic: 'Vocabulário', tier: 1 }, r.ok, 1); } catch (e) {}
          if (r.ok) { GM.acertos++; try { api.gain(6, 1); } catch (e) {} }
          GM.poder = r.ok ? PODER[A.indexOf(a) % 4] : null; GM.est = 'mira'; GM.cur = a;
          msg(r.ok ? a[0] + ' ' + (GM.poder ? GM.poder[1] : '') : '😴 ' + a[0] + ' cansado — sem poder', 2200);
        });
      }
      function fimFase() {
        var vivos = GM.B.filter(function (b) { return b.pig; }).length, ok = vivos === 0;
        if (ok) GM.venc++;
        msg(ok ? '✅ Fase ' + (GM.lv + 1) + ' limpa!' : '❌ Sobraram ' + vivos + ' F…', 1600);
        GM.lv++; if (GM.lv >= 3) { setTimeout(fimJogo, 1300); GM.est = 'fim'; return; }
        GM.est = 'troca'; setTimeout(function () { if (GM && !fechado) comecaFase(); }, 1700);
      }
      function lanca(vx, vy) {
        var a = GM.cur; GM.bi++; GM.shot++; GM.n++;
        GM.P = { x: SX, y: SY, vx: vx, vy: vy, a: a, dano: GM.poder ? 1 : .55, poder: GM.poder ? GM.poder[0] : null, usou: false, t: 0, parado: 0, fim: false };
        GM.est = 'voo'; K.beep(420, .1, 'triangle', .04);
        var ang = Math.max(0, Math.min(89, Math.round(Math.atan2(vy, vx) * 180 / Math.PI))), pw = Math.max(0, Math.min(99, Math.round(Math.hypot(vx, vy) / .16)));
        if (S) { S.set({ p: GM.n * 10000 + ang * 100 + pw }); S.agoraJa(); }
      }
      function usaPoder() {
        var P = GM.P; if (!P || P.usou || !P.poder) return; P.usou = true;
        if (P.poder === 'heavy') { P.vy = -16; P.vx *= .3; P.dano *= 1.6; }
        else if (P.poder === 'dash') { P.vx *= 1.7; P.vy *= 1.1; }
        else if (P.poder === 'split') { GM.extra.push({ x: P.x, y: P.y, vx: P.vx, vy: P.vy + 4, a: P.a, dano: P.dano * .8, t: 0, parado: 0 }, { x: P.x, y: P.y, vx: P.vx, vy: P.vy - 4, a: P.a, dano: P.dano * .8, t: 0, parado: 0 }); }
        else if (P.poder === 'bomb') { explode(P.x, P.y, 2.6); P.fim = true; }
        K.beep(900, .12, 'square', .04);
      }
      function explode(x, y, r) {
        GM.parts.push({ x: x, y: y, r: 0, rm: r, t: 0 });
        GM.B.forEach(function (b) { var cx = b.x + b.w / 2, cy = b.y + b.h / 2, d = Math.hypot(cx - x, cy - y); if (d < r + .5) { dano(b, (r + .5 - d) * 2.2); b.vx += (cx - x) / (d + .3) * 5; b.vy += 3; } });
      }
      function dano(b, d) { b.hp -= d; }
      function pontos(b) { GM.score += b.pig ? 5000 : 300; if (S) S.set({ v: GM.score }); }

      /* ---------- física ---------- */
      function fisica(dt) {
        var B = GM.B, i, j, n = 3, h = dt / n;
        for (var s = 0; s < n; s++) {
          for (i = 0; i < B.length; i++) { var b = B[i]; b.vy -= G * h; b.x += b.vx * h; b.y += b.vy * h; b.vx *= (1 - 1.2 * h); if (b.y < 0) { if (b.vy < -4) dano(b, (-b.vy - 4) * .5); b.y = 0; b.vy = 0; b.vx *= .9; } }
          for (i = 0; i < B.length; i++) for (j = i + 1; j < B.length; j++) {
            var p = B[i], q = B[j], ox = Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x), oy = Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y);
            if (ox <= .001 || oy <= .001) continue;
            var rel;
            if (oy < ox) {   /* vertical: o de cima pousa */
              var up = p.y > q.y ? p : q, dn = up === p ? q : p; rel = up.vy - dn.vy; up.y += oy * .8; if (rel < -4) { dano(up, (-rel - 4) * .45); dano(dn, (-rel - 4) * .3); }
              up.vy = Math.max(up.vy, dn.vy); if (dn.y <= .001 || dn.vy === 0) up.vy = Math.max(0, up.vy); up.vx += (dn.vx - up.vx) * .1;
            } else { var dir = p.x < q.x ? -1 : 1; rel = Math.abs(p.vx - q.vx); p.x += dir * ox * .4; q.x -= dir * ox * .4; var t = (p.vx + q.vx) / 2; p.vx = p.vx * .3 + t * .7; q.vx = q.vx * .3 + t * .7; if (rel > 4) { dano(p, (rel - 4) * .3); dano(q, (rel - 4) * .3); } }
          }
        }
        for (i = B.length - 1; i >= 0; i--) if (B[i].hp <= 0) { pontos(B[i]); GM.parts.push({ x: B[i].x + B[i].w / 2, y: B[i].y + B[i].h / 2, r: 0, rm: B[i].pig ? 1.4 : .8, t: 0, pig: B[i].pig }); K.beep(B[i].pig ? 700 : 300, .1, 'triangle', .04); B.splice(i, 1); }
      }
      function voa(P, dt) {
        P.t += dt; P.vy -= G * dt; P.x += P.vx * dt; P.y += P.vy * dt; var sp = Math.hypot(P.vx, P.vy);
        if (P.y < .35) { P.y = .35; P.vy = Math.abs(P.vy) * .35; P.vx *= .7; }
        GM.B.forEach(function (b) {
          var cx = Math.max(b.x, Math.min(P.x, b.x + b.w)), cy = Math.max(b.y, Math.min(P.y, b.y + b.h)), dx = P.x - cx, dy = P.y - cy, d = Math.hypot(dx, dy), r = .42;
          if (d < r) {
            var nx = d > .001 ? dx / d : 0, ny = d > .001 ? dy / d : 1, vn = P.vx * nx + P.vy * ny;
            if (vn < 0) { dano(b, -vn * .5 * P.dano * (b.m === 's' ? .7 : 1)); b.vx += P.vx * .25 * P.dano; b.vy += Math.max(0, P.vy * .12); P.vx -= 1.45 * vn * nx; P.vy -= 1.45 * vn * ny; P.vx *= .72; P.vy *= .72; }
            P.x += nx * (r - d + .01); P.y += ny * (r - d + .01);
          }
        });
        if (sp < 1.2 && P.y < .5) P.parado += dt; else P.parado = 0;
        if (P.parado > .5 || P.t > 6 || P.x > VW + 3 || P.x < -2) P.fim = true;
      }
      function calmo() { return GM.B.every(function (b) { return Math.abs(b.vx) < .35 && Math.abs(b.vy) < .5; }); }
      function passo(dt) {
        var P = GM.P;
        if (GM.est === 'voo') {
          if (P && !P.fim) voa(P, dt);
          GM.extra.forEach(function (e) { if (!e.fim) voa(e, dt); });
          fisica(dt);
          if ((!P || P.fim) && GM.extra.every(function (e) { return e.fim; })) { GM.est = 'espera'; GM.tEsp = 0; }
          if (GM.B.filter(function (b) { return b.pig; }).length === 0 && GM.est !== 'espera') { GM.est = 'espera'; GM.tEsp = 0; }
        } else if (GM.est === 'espera') {
          fisica(dt); GM.tEsp += dt;
          if ((GM.tEsp > .8 && calmo()) || GM.tEsp > 4.5) {
            var vivos = GM.B.filter(function (b) { return b.pig; }).length;
            GM.est = 'pergunta2'; GM.P = null; GM.extra = [];
            if (vivos === 0) { GM.score += (NB - GM.bi) * 1500; if (S) S.set({ v: GM.score }); GM.bi = NB; }
            setTimeout(pergunta, 500);
          }
        } else fisica(dt);
        GM.parts.forEach(function (p) { p.t += dt; p.r = p.rm * Math.min(1, p.t * 4); }); GM.parts = GM.parts.filter(function (p) { return p.t < .5; });
      }
      /* ---------- entrada ---------- */
      function pt(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / SC, y: (GY - (e.clientY - r.top)) / SC }; }
      cv.addEventListener('pointerdown', function (e) {
        if (!GM) return; var p = pt(e);
        if (GM.est === 'mira') { GM.drag = p; try { cv.setPointerCapture(e.pointerId); } catch (x) {} } else if (GM.est === 'voo') usaPoder();
      });
      cv.addEventListener('pointermove', function (e) { if (GM && GM.drag) GM.drag = pt(e); });
      function solta() {
        if (!GM || !GM.drag) return; var d = GM.drag; GM.drag = null; var vx = SX - d.x, vy = SY - d.y, l = Math.hypot(vx, vy);
        if (l < .5) return; var k = Math.min(l, 3.2) / l; vx *= k; vy *= k; lanca(vx * 5, vy * 5);
      }
      cv.addEventListener('pointerup', solta); cv.addEventListener('pointercancel', solta);
      function puxa() { if (!GM || !GM.drag) return null; var vx = SX - GM.drag.x, vy = SY - GM.drag.y, l = Math.hypot(vx, vy) || 1, k = Math.min(l, 3.2) / l; return { vx: vx * k * 5, vy: vy * k * 5, px: SX - vx * k, py: SY - vy * k }; }

      /* ---------- desenho ---------- */
      function emoji(c, x, y, tam, al) { ctx.globalAlpha = al == null ? 1 : al; ctx.font = tam + 'px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c, x, y); ctx.globalAlpha = 1; }
      function desenhaB(b) {
        var x = X(b.x), y = Y(b.y + b.h), w = b.w * SC, h = b.h * SC;
        if (b.pig) {
          var g = b.hp < .7; ctx.fillStyle = '#86efac'; ctx.strokeStyle = '#166534'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, w * .25) : ctx.rect(x, y, w, h); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + w * .32, y + h * .3, w * .13, 0, 7); ctx.arc(x + w * .68, y + h * .3, w * .13, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x + w * .34, y + h * .32, w * .06, 0, 7); ctx.arc(x + w * .66, y + h * .32, w * .06, 0, 7); ctx.fill();
          ctx.fillStyle = '#14532d'; ctx.font = '900 ' + w * .55 + 'px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('F', x + w / 2, y + h * .72); if (g) { ctx.strokeStyle = '#14532d'; ctx.beginPath(); ctx.moveTo(x + w * .2, y + h * .1); ctx.lineTo(x + w * .5, y + h * .5); ctx.stroke(); }
        } else { var m = MAT[b.m]; ctx.fillStyle = m.c; ctx.fillRect(x, y, w, h); ctx.strokeStyle = m.l; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h); if (b.m !== 'g') { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + h); ctx.globalAlpha = .25; ctx.stroke(); ctx.globalAlpha = 1; } if (b.hp < MAT[b.m].hp * .5) { ctx.strokeStyle = '#0006'; ctx.beginPath(); ctx.moveTo(x + w * .2, y); ctx.lineTo(x + w * .5, y + h * .6); ctx.stroke(); } }
      }
      function draw() {
        var gr = ctx.createLinearGradient(0, 0, 0, GY); gr.addColorStop(0, '#7dd3fc'); gr.addColorStop(1, '#fef9c3'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, GY);
        ctx.fillStyle = '#86efac'; ctx.beginPath(); ctx.arc(W * .3, GY + SC * 4, SC * 7, 0, 7); ctx.arc(W * .85, GY + SC * 5, SC * 8, 0, 7); ctx.fill();
        ctx.fillStyle = '#65a30d'; ctx.fillRect(0, GY, W, H - GY); ctx.fillStyle = '#854d0e'; ctx.fillRect(0, GY + 10, W, H - GY);
        /* estilingue */
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = SC * .22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X(SX), Y(0)); ctx.lineTo(X(SX), Y(SY - .4)); ctx.moveTo(X(SX), Y(SY - .4)); ctx.lineTo(X(SX - .35), Y(SY + .2)); ctx.moveTo(X(SX), Y(SY - .4)); ctx.lineTo(X(SX + .35), Y(SY + .2)); ctx.stroke();
        var pu = puxa(), a = GM.cur;
        if (GM.est === 'mira' && a) {
          var bx = pu ? pu.px : SX, by = pu ? pu.py : SY;
          if (pu) { ctx.strokeStyle = '#451a03'; ctx.lineWidth = SC * .1; ctx.beginPath(); ctx.moveTo(X(SX - .35), Y(SY + .2)); ctx.lineTo(X(bx), Y(by)); ctx.lineTo(X(SX + .35), Y(SY + .2)); ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,.9)'; var tx = bx, ty = by, vx = pu.vx, vy = pu.vy; for (var k = 0; k < 22; k++) { tx = SX + vx * k * .07; ty = SY + vy * k * .07 - .5 * G * Math.pow(k * .07, 2); if (k > 1 && k % 2 === 0) { ctx.beginPath(); ctx.arc(X(tx), Y(ty), SC * .09, 0, 7); ctx.fill(); } } }
          emoji(a[0], X(bx), Y(by), SC * .95);
        }
        /* fantasmas dos colegas: tiros em voo */
        Object.keys(GM.ghosts).forEach(function (id) { var gh = GM.ghosts[id]; if (!gh.f) return; var t = gh.f.t, x = SX + gh.f.vx * t, y = SY + gh.f.vy * t - .5 * G * t * t; ctx.fillStyle = 'rgba(255,255,255,.5)'; for (var k = 1; k < 8; k++) { var tt = Math.max(0, t - k * .08), gx = SX + gh.f.vx * tt, gy = SY + gh.f.vy * tt - .5 * G * tt * tt; ctx.beginPath(); ctx.arc(X(gx), Y(Math.max(.2, gy)), SC * .07, 0, 7); ctx.fill(); }
          emoji(gh.f.c, X(x), Y(Math.max(.4, y)), SC * .85, .5); ctx.fillStyle = '#fff'; ctx.font = '700 ' + Math.max(10, SC * .5) + 'px system-ui'; ctx.textAlign = 'center'; ctx.fillText(gh.n, X(x), Y(Math.max(.4, y)) - SC * .7); });
        GM.B.forEach(desenhaB);
        if (GM.P && !GM.P.fim) emoji(GM.P.a[0], X(GM.P.x), Y(GM.P.y), SC * .95); GM.extra.forEach(function (e) { if (!e.fim) emoji(e.a[0], X(e.x), Y(e.y), SC * .8); });
        GM.parts.forEach(function (p) { ctx.globalAlpha = 1 - p.t * 2; ctx.fillStyle = p.pig ? '#bbf7d0' : '#fde68a'; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), p.r * SC, 0, 7); ctx.fill(); ctx.globalAlpha = 1; });
        /* bichos na fila */
        for (var i = GM.bi + (GM.est === 'mira' ? 1 : 0); i < NB; i++) if (GM.est !== 'fim') emoji(ave(i)[0], X(.6 + (i - GM.bi) * .9), Y(.5), SC * .75, .85);
      }
      var last = 0;
      function loop(t) {
        if (fechado || !GM) return; var dt = Math.min(.04, (t - last) / 1000); last = t;
        if (GM.est !== 'fim') passo(dt);
        /* fantasmas: detecta novo tiro de cada colega */
        if (S) {
          var lin = [{ n: S.nick, v: GM.score, me: true }];
          S.outros().forEach(function (x) {
            var n = Math.floor(x.p / 10000), gh = GM.ghosts[x.id] = GM.ghosts[x.id] || { n: x.n, vis: n, f: null };
            if (n > gh.vis) { gh.vis = n; var ang = Math.floor((x.p % 10000) / 100) * Math.PI / 180, v = (x.p % 100) * .16; gh.f = { t: 0, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, c: A[(QZ.hash('g' + x.id + n) >>> 0) % A.length][0] }; }
            if (gh.f) { gh.f.t += dt; if (gh.f.t > 3) gh.f = null; }
            lin.push({ n: x.n, v: x.s === 'fim' ? x.v + ' 🏁' : x.v });
          });
          lin.sort(function (a, b) { return parseInt(b.v) - parseInt(a.v); }); lin.forEach(function (l, i) { l.n = (i + 1) + 'º ' + l.n; l.v = String(l.v); });
          placar.mostrar(lin);
        } else placar.mostrar(null);
        hud(['🌄 Fase ' + Math.min(3, GM.lv + 1) + '/3', '👾 F: ' + GM.B.filter(function (b) { return b.pig; }).length, '🎯 ' + GM.score, '✅ ' + GM.acertos]);
        draw(); raf = requestAnimationFrame(loop);
      }
      function fimJogo() {
        if (!GM) return; GM.est = 'fim'; GM.score += GM.venc * 2000; try { api.gain(10 + GM.venc * 10, GM.venc); } catch (e) {}
        if (S) { S.set({ s: 'fim', v: GM.score }); S.agoraJa(); }
        fimEl = document.createElement('div'); fimEl.className = 'qzl';
        fimEl.innerHTML = '<div class="box"><h2>' + (GM.venc === 3 ? '🏆 Todas as fases limpas!' : '🐘 Fim da partida') + '</h2><p>🎯 ' + GM.score + ' pontos · fases limpas ' + GM.venc + '/3 · ✅ ' + GM.acertos + ' respostas certas</p><div class="rk"></div><div class="row"><button class="g" data-a="r">Jogar de novo</button><button class="k" data-a="m">Menu</button><button class="r" data-a="s">Sair</button></div><p style="font-size:12px;opacity:.75">🧪 Servidor BETA: conte ao professor o que achou!</p></div>';
        wrap.appendChild(fimEl); var meu = GM.score;
        function rank() {
          var rk = fimEl && fimEl.querySelector('.rk'); if (!rk || !S) return;
          var li = [{ n: '⭐ ' + S.nick + ' (você)', v: meu, f: 1, me: 1 }]; S.outros().forEach(function (x) { li.push({ n: x.n, v: +x.v || 0, f: x.s === 'fim' }); });
          li.sort(function (a, b) { return b.v - a.v; }); var md = ['🥇', '🥈', '🥉'];
          rk.innerHTML = '<p style="margin:6px 0 2px;font-weight:900">🏁 Colocação</p>' + li.map(function (f, i) { return '<div style="display:flex;justify-content:space-between;gap:10px;' + (f.me ? 'font-weight:900;color:#fde047' : '') + '"><span>' + (md[i] || (i + 1) + 'º') + ' ' + String(f.n).replace(/[<>&]/g, '') + '</span><span>' + f.v + (f.f ? '' : ' …jogando') + '</span></div>'; }).join('');
        }
        rank(); var tk = S ? setInterval(rank, 1500) : 0;
        fimEl.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        fimEl.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return; clearInterval(tk); fimEl.parentNode.removeChild(fimEl); fimEl = null; if (S) S.parar(); S = null; GM = null; cancelAnimationFrame(raf);
          if (b.dataset.a === 's') fechar(); else if (b.dataset.a === 'm') menu(); else jogar(null);
        });
      }
      function fechar() {
        if (fechado) return; fechado = true; cancelAnimationFrame(raf);
        if (lobby) try { lobby.fechar(); } catch (e) {} if (S) try { S.parar(); } catch (e) {}
        try { painel.destruir(); } catch (e) {} window.removeEventListener('keydown', onEsc); window.removeEventListener('resize', resize);
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap); if (api.onClose) api.onClose();
      }
      menu();
    }
  };
})();
