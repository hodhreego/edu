#!/usr/bin/env python3
"""Gera banco-exercicios.json a partir do var Q= de exercicios-*-jogo.html.
Só lê os jogos; grava apenas o JSON. Uso: python3 gerar-banco.py"""
import os, re, json, glob

RAIZ = os.path.dirname(os.path.abspath(__file__))
os.chdir(RAIZ)

cat = open('catalogo.js', encoding='utf-8').read()
temas = dict(re.findall(r"\{id:'([^']+)',mat:'([^']+)'", cat))
href_tema = {}
for tema, href in re.findall(r"J\('([^']+)','(?:[^']*)','(?:[^']*)','(?:[^']*)','([^']+-jogo\.html)'", cat):
    href_tema[href] = tema

SERIES = {'en6': '6º ano', 'en8': '8º ano', 'fin3em': '3ª série EM',
          'rec6': '6º ano', 'rec9': '9º ano'}
DISCIPLINAS = {'en': 'English', 'fin': 'Educação Financeira', 'mat': 'Matemática'}

questoes = []
for f in sorted(glob.glob('exercicios-*-jogo.html')):
    s = open(f, encoding='utf-8').read()
    m = re.search(r'var Q=(\[.*?\]);\s*var L=', s, re.S)
    if not m:
        continue
    tema = href_tema.get(f, '')
    mat = temas.get(tema, '')
    tri = re.search(r'-t(\d)$', tema)
    serie = next((v for k, v in SERIES.items() if f.startswith('exercicios-' + k + '-')), '')
    for q in json.loads(m.group(1)):
        questoes.append({
            'disciplina': DISCIPLINAS.get(mat, mat),
            'serie': serie,
            'trimestre': int(tri.group(1)) if tri else None,
            'aula': q.get('au'),
            'arquivo': f,
            'questao': q,
        })

with open('banco-exercicios.json', 'w', encoding='utf-8') as fh:
    json.dump({'total': len(questoes), 'questoes': questoes}, fh, ensure_ascii=False, indent=1)
print(f'{len(questoes)} questões gravadas em banco-exercicios.json')
