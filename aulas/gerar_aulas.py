#!/usr/bin/env python3
"""Gera a seção "Aulas 2026" do site /edu (Ludopédia).

Entrada: aulas/dados/aulas-2026.json (lista de aulas já sem dados de alunos)
         aulas/dados/jogos.json      (jogos do catalogo.js, para ligar às aulas)
Saída:   aulas/index.html, aulas/<disciplina>/index.html,
         aulas/<disciplina>/<serie>/<n>-trimestre.html e uma página por aula.

Uso: python3 aulas/gerar_aulas.py   (rodar na raiz do repositório)
"""
import json, os, re, html, shutil, unicodedata
from collections import OrderedDict, defaultdict

RAIZ = os.path.dirname(os.path.abspath(__file__))  # .../aulas
DADOS = os.path.join(RAIZ, 'dados')

DISC = OrderedDict([
    ('portugues', ('Língua Portuguesa', '📖', '#2563eb', None)),
    ('ingles', ('Língua Inglesa', '🇺🇸', '#c62828', None)),
    ('matematica', ('Matemática', '📐', '#1f4fd8', '../ico/mat.png')),
    ('educacao-financeira', ('Educação Financeira', '💰', '#0f9d58', '../ico/fin.png')),
    ('geografia', ('Geografia', '🌎', '#0e7490', '../ico/geo.png')),
    ('historia', ('História', '🏛️', '#b45309', '../ico/his.png')),
    ('filosofia', ('Filosofia', '🦉', '#7c3aed', '../ico/fil.png')),
])
MAT_JOGO = {'mat': 'matematica', 'fin': 'educacao-financeira', 'en': 'ingles',
            'geo': 'geografia', 'his': 'historia', 'fil': 'filosofia'}
ORDEM_SERIE = ['6º ano', '7º ano', '8º ano', '9º ano', '1ª série', '2ª série', '3ª série']
TRI = {1: '1º trimestre', 2: '2º trimestre', 3: '3º trimestre'}

e = lambda s: html.escape(str(s or ''), quote=True)


def slug(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


def serie_slug(curso, serie):
    return (('recomposicao-' if curso else '') + slug(serie.replace('º', '').replace('ª', '')))


def nivel(serie):
    return 'Ensino Médio' if 'série' in serie else 'Ensino Fundamental'


CSS = """:root{--bg:#f4f7fc;--surface:#fff;--ink:#16213a;--muted:#5b6785;--line:#dbe3f1;--brand:#1f4fd8;color-scheme:light}
@media (prefers-color-scheme:dark){:root{--bg:#0e1424;--surface:#18203a;--ink:#eef2fc;--muted:#a3afcf;--line:#2a3558;--brand:#6c93ff;color-scheme:dark}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:"Segoe UI",Roboto,Arial,sans-serif;line-height:1.5}
a{color:var(--brand)}
.top{background:linear-gradient(135deg,var(--c,#1f4fd8),#6a3df0 70%,#ff7a1a);color:#fff;padding:22px 18px 56px}
.top .in,main{max-width:1100px;margin:0 auto}
.top a{color:#fff}.crumb{font-size:14px;opacity:.95;display:flex;flex-wrap:wrap;gap:6px}.crumb a{text-decoration:none;border-bottom:1px solid #fff8}
.top h1{margin:10px 0 4px;font-size:clamp(24px,4.5vw,40px);line-height:1.15}.top p{margin:0;opacity:.95;max-width:760px}
main{margin:-38px auto 40px;padding:0 14px;position:relative}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}
.card{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:16px;box-shadow:0 6px 18px #0001}
.disc{display:flex;flex-direction:column;align-items:center;gap:8px;text-decoration:none;color:#fff;background:var(--c);border:4px solid #fff;border-radius:24px;padding:22px 12px;font-weight:800;font-size:20px;text-align:center;box-shadow:0 10px 24px #0003;min-height:170px;justify-content:center}
.disc:hover{transform:translateY(-3px)}.disc img{width:64px;height:64px}.disc .ic{font-size:52px;line-height:1}.disc small{font-weight:600;font-size:13px;opacity:.95}
h2{margin:26px 0 10px;font-size:20px}.muted{color:var(--muted)}
.tris{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.tris a,.btn{display:inline-flex;align-items:center;gap:6px;background:var(--c,#1f4fd8);color:#fff;text-decoration:none;border-radius:12px;padding:8px 12px;font-weight:700;font-size:14px}
.btn.alt{background:transparent;color:var(--ink);border:1px solid var(--line)}
.lista{display:flex;flex-direction:column;gap:10px}
.aula{display:grid;grid-template-columns:70px 1fr;gap:12px;align-items:start;background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:12px 14px}
.num{background:var(--c,#1f4fd8);color:#fff;border-radius:12px;text-align:center;font-weight:800;padding:8px 4px;font-size:13px}
.num b{display:block;font-size:20px}
.aula h3{margin:0 0 4px;font-size:16px}.aula h3 a{color:var(--ink);text-decoration:none}.aula h3 a:hover{text-decoration:underline}
.tags{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}
.tag{font-size:12px;border:1px solid var(--line);border-radius:99px;padding:1px 8px;color:var(--muted)}
.tag.b{border-color:var(--c,#1f4fd8);color:var(--c,#1f4fd8);font-weight:700}
.links{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
.links a{font-size:13px;padding:6px 10px}
dl{margin:0}dt{font-weight:800;margin-top:14px}dd{margin:4px 0 0}
.nav{display:flex;justify-content:space-between;gap:8px;margin-top:18px;flex-wrap:wrap}
.jogo{display:flex;gap:10px;align-items:center;text-decoration:none;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:10px}
.jogo span{font-size:26px}.jogo small{display:block;color:var(--muted)}
.dadas{font-size:13px;color:var(--muted);margin-top:6px}
footer{text-align:center;color:var(--muted);font-size:13px;margin:30px 0}
@media print{.top{background:none;color:#000;padding:0}.top a{color:#000}main{margin:0}.links,.nav,.tris{display:none}}
"""


def pagina(titulo, cor, crumbs, h1, sub, corpo, prof):
    """prof = quantos níveis acima está a raiz do site."""
    up = '../' * prof
    cr = ' › '.join(f'<a href="{e(h)}">{e(t)}</a>' if h else e(t) for t, h in crumbs)
    return f"""<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(titulo)} · Ludopédia</title>
<link rel="stylesheet" href="{up}aulas/aulas.css">
</head><body style="--c:{cor}">
<div class="top"><div class="in"><div class="crumb"><a href="{up}index.html">🏛️ Ludopédia</a> › {cr}</div>
<h1>{e(h1)}</h1>{f'<p>{sub}</p>' if sub else ''}</div></div>
<main>
{corpo}
<footer>Aulas do planejamento 2026 da SEED-PR (RCO), organizadas pelo Prof. Rodrigo G. Pereira · Slides e exercícios são materiais da SEED-PR.</footer>
</main></body></html>
"""


def links(a):
    out = []
    if a['slides']: out.append(f'<a class="btn" href="{e(a["slides"])}" target="_blank" rel="noopener">🖥️ Slides</a>')
    if a['exercicios']: out.append(f'<a class="btn" href="{e(a["exercicios"])}" target="_blank" rel="noopener">📝 Exercícios</a>')
    if a['video']: out.append(f'<a class="btn" href="{e(a["video"])}" target="_blank" rel="noopener">🎬 Vídeo</a>')
    if a['desafio']: out.append(f'<a class="btn" href="{e(a["desafio"])}" target="_blank" rel="noopener">🏆 Desafio Paraná</a>')
    return '<div class="links">' + ''.join(out) + '</div>' if out else ''


def num_label(a):
    n = a['aula']
    if a['tipo'] == 'retomada' or (n.isdigit() and 1000 < int(n) < 2000):
        return ('Retomada' if a['tipo'] == 'retomada' else 'Nivelam.'), n
    if n.isdigit() and int(n) >= 2000:
        return 'Especial', ''
    return 'Aula', n


def titulo(a):
    return a['titulo'] or ('Retomada' if a['tipo'] == 'retomada' else 'Aula')


def main():
    aulas = json.load(open(os.path.join(DADOS, 'aulas-2026.json'), encoding='utf-8'))
    jogos = json.load(open(os.path.join(DADOS, 'jogos.json'), encoding='utf-8'))
    # limpa saídas antigas (só as pastas geradas)
    for d in DISC:
        p = os.path.join(RAIZ, d)
        if os.path.isdir(p): shutil.rmtree(p)
    open(os.path.join(RAIZ, 'aulas.css'), 'w', encoding='utf-8').write(CSS)

    # jogos por (disc, serie) e por (disc, curso, serie, aula)
    jg_serie, jg_aula = defaultdict(list), defaultdict(list)
    for j in jogos:
        disc = MAT_JOGO.get(j['mat'])
        if not disc: continue
        ser = j['serie'].replace(' EM', '').strip()
        if ser not in ORDEM_SERIE: continue
        jg_serie[(disc, ser)].append(j)
        if j['aula']:
            curso = 'Recomposição da Aprendizagem' if disc == 'matematica' else ''
            nums = [int(x) for x in re.findall(r'\d+', j['aula'])]
            rng = range(nums[0], nums[-1] + 1) if nums else []
            for n in rng: jg_aula[(disc, curso, ser, str(n))].append(j)

    grupos = OrderedDict()
    for a in aulas:
        grupos.setdefault((a['disciplina'], a['curso'], a['serie']), {}).setdefault(a['trimestre'], []).append(a)

    def jogo_html(j, prof):
        return (f'<a class="jogo" href="{"../" * prof}{e(j["href"])}"><span>{e(j["emoji"])}</span>'
                f'<div><b>{e(j["titulo"])}</b><small>{e(j["desc"])}</small></div></a>')

    total = 0
    cont_disc = defaultdict(int)
    for (disc, curso, serie), tris in grupos.items():
        nome, ic, cor, _ = DISC[disc]
        ss = serie_slug(curso, serie)
        pasta = os.path.join(RAIZ, disc, ss)
        os.makedirs(pasta, exist_ok=True)
        rotulo_serie = serie + (f' · {curso}' if curso else '')
        for tri, lst in sorted(tris.items()):
            # nomes de arquivo únicos
            usados = set()
            for a in lst:
                base = f't{tri}-aula-{a["aula"] or "x"}'
                nomef, k = base, 2
                while nomef in usados: nomef, k = f'{base}-{k}', k + 1
                usados.add(nomef); a['_f'] = nomef + '.html'
            itens = []
            for i, a in enumerate(lst):
                lab, n = num_label(a)
                tags = ''.join(f'<span class="tag b">{e(c)}</span>' for c in a['bncc'])
                if a['unidade']: tags += f'<span class="tag">{e(a["unidade"])}</span>'
                dad = ''
                if a['rco']:
                    dad = '<div class="dadas">No RCO: ' + ', '.join(e(f"{serie[:2]} {r['turma']} {r['data']}".strip()) for r in a['rco']) + '</div>'
                itens.append(f'<div class="aula"><div class="num">{lab}<b>{e(n)}</b></div><div>'
                             f'<h3><a href="{e(a["_f"])}">{e(titulo(a))}</a></h3><div class="tags">{tags}</div>'
                             f'{links(a)}{dad}</div></div>')
                # página da aula
                prev_a = lst[i - 1] if i > 0 else None
                next_a = lst[i + 1] if i + 1 < len(lst) else None
                cods = ', '.join(a['bncc'])
                corpo = '<div class="card"><dl>'
                if a['unidade']: corpo += f'<dt>Unidade / eixo</dt><dd>{e(a["unidade"])}</dd>'
                if a['habilidade'] or cods:
                    corpo += f'<dt>Habilidade{(" (" + e(cods) + ")") if cods else ""}</dt><dd>{e(a["habilidade"]) or "—"}</dd>'
                if a['objetivo']: corpo += f'<dt>Objetivo de aprendizagem</dt><dd>{e(a["objetivo"])}</dd>'
                corpo += '</dl>' + (links(a) or '<p class="muted">Esta aula não tem links no planejamento.</p>')
                if a['rco']:
                    corpo += '<p class="dadas">Registrada no RCO: ' + ', '.join(e(f"{serie[:2]} {r['turma']} — {r['data']}") for r in a['rco']) + '</p>'
                corpo += '</div>'
                js = jg_aula.get((disc, curso, serie, a['aula']), [])
                if js:
                    corpo += '<h2>🎮 Jogos da Ludopédia para esta aula</h2><div class="grid">' + ''.join(jogo_html(j, 3) for j in js) + '</div>'
                corpo += '<div class="nav">'
                corpo += (f'<a class="btn alt" href="{e(prev_a["_f"])}">◀ {e(titulo(prev_a))}</a>' if prev_a else '<span></span>')
                corpo += f'<a class="btn alt" href="{tri}-trimestre.html">☰ Todas as aulas do {TRI[tri]}</a>'
                corpo += (f'<a class="btn alt" href="{e(next_a["_f"])}">{e(titulo(next_a))} ▶</a>' if next_a else '<span></span>')
                corpo += '</div>'
                sub = f'{e(nome)} · {e(rotulo_serie)} · {TRI[tri]}' + (f' · {lab} {e(n)}' if n else '')
                html_a = pagina(titulo(a), cor, [('Aulas 2026', '../../index.html'), (nome, '../index.html'),
                                                  (rotulo_serie, 'index.html'), (TRI[tri], f'{tri}-trimestre.html')],
                                titulo(a), sub, corpo, 3)
                open(os.path.join(pasta, a['_f']), 'w', encoding='utf-8').write(html_a)
                total += 1
                cont_disc[disc] += 1
            corpo = '<div class="lista">' + ''.join(itens) + '</div>'
            outros = [t for t in sorted(tris) if t != tri]
            corpo += '<div class="nav">' + ''.join(f'<a class="btn alt" href="{t}-trimestre.html">{TRI[t]}</a>' for t in outros) + '</div>'
            html_t = pagina(f'{nome} {rotulo_serie} {TRI[tri]}', cor,
                            [('Aulas 2026', '../../index.html'), (nome, '../index.html'), (rotulo_serie, 'index.html')],
                            f'{rotulo_serie} — {TRI[tri]}', f'{e(nome)} · {len(lst)} aulas do planejamento 2026', corpo, 3)
            open(os.path.join(pasta, f'{tri}-trimestre.html'), 'w', encoding='utf-8').write(html_t)
        # índice da série
        corpo = '<div class="grid">' + ''.join(
            f'<div class="card"><h3>{TRI[t]}</h3><p class="muted">{len(l)} aulas</p><div class="tris"><a href="{t}-trimestre.html">Abrir ▶</a></div></div>'
            for t, l in sorted(tris.items())) + '</div>'
        js = jg_serie.get((disc, serie), [])
        if js:
            corpo += f'<h2>🎮 Jogos da Ludopédia para o {e(serie)}</h2><div class="grid">' + ''.join(jogo_html(j, 3) for j in js[:24]) + '</div>'
        open(os.path.join(pasta, 'index.html'), 'w', encoding='utf-8').write(
            pagina(f'{nome} {rotulo_serie}', cor, [('Aulas 2026', '../../index.html'), (nome, '../index.html')],
                   rotulo_serie, f'{e(nome)} · {nivel(serie)}', corpo, 3))

    # índice por disciplina
    for disc, (nome, ic, cor, img) in DISC.items():
        gs = [(c, s, t) for (d, c, s), t in grupos.items() if d == disc]
        if not gs: continue
        gs.sort(key=lambda x: (x[0] != '', ORDEM_SERIE.index(x[1])))
        corpo = ''
        for titulo_bloco, filtro in (('Ensino Fundamental — anos finais', lambda c, s: not c and 'ano' in s),
                                     ('Ensino Médio', lambda c, s: not c and 'série' in s),
                                     ('Recomposição da Aprendizagem', lambda c, s: bool(c))):
            bl = [x for x in gs if filtro(x[0], x[1])]
            if not bl: continue
            corpo += f'<h2>{titulo_bloco}</h2><div class="grid">'
            for c, s, t in bl:
                ss = serie_slug(c, s)
                corpo += (f'<div class="card"><h3><a href="{ss}/index.html">{e(s)}</a></h3>'
                          f'<p class="muted">{sum(len(v) for v in t.values())} aulas</p><div class="tris">'
                          + ''.join(f'<a href="{ss}/{k}-trimestre.html">{k}º tri</a>' for k in sorted(t)) + '</div></div>')
            corpo += '</div>'
        open(os.path.join(RAIZ, disc, 'index.html'), 'w', encoding='utf-8').write(
            pagina(nome, cor, [('Aulas 2026', '../index.html')], nome,
                   f'Aulas do planejamento 2026 da SEED-PR, por série e trimestre · {cont_disc[disc]} aulas', corpo, 2))

    # índice geral
    corpo = '<div class="grid">'
    for disc, (nome, ic, cor, img) in DISC.items():
        if not cont_disc[disc]: continue
        icone = f'<img src="{img}" alt="">' if img else f'<span class="ic">{ic}</span>'
        corpo += f'<a class="disc" style="--c:{cor}" href="{disc}/index.html">{icone}{e(nome)}<small>{cont_disc[disc]} aulas</small></a>'
    corpo += '</div>'
    corpo += ('<div class="card" style="margin-top:18px"><b>Como usar:</b> escolha a disciplina, a série e o trimestre. '
              'Cada aula tem o tema, o código da BNCC, o objetivo e os links de slides e exercícios do planejamento da SEED-PR. '
              'Onde existe jogo da Ludopédia para a aula, ele aparece na página da aula.</div>')
    open(os.path.join(RAIZ, 'index.html'), 'w', encoding='utf-8').write(
        pagina('Aulas 2026', '#1f4fd8', [], 'Aulas 2026',
               f'Todas as aulas do ano letivo de 2026, por disciplina · {total} aulas', corpo, 1))
    print('aulas geradas:', total, dict(cont_disc))


if __name__ == '__main__':
    main()
