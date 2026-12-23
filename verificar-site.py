#!/usr/bin/env python3
"""Verificador do site Ludopédia — só lê, não altera nada.
Uso: python3 verificar-site.py [pasta]"""
import os, re, sys, json, glob
from collections import Counter

RAIZ = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
os.chdir(RAIZ)
problemas = []

cat = open('catalogo.js', encoding='utf-8').read()
jogos = re.findall(r"J\('([^']+)','(?:[^']*)','(?:[^']*)','(?:[^']*)','([^']+-jogo\.html)'", cat)
hrefs = [h for _, h in jogos]
for href in hrefs:
    if not os.path.exists(href):
        problemas.append(f'catalogo.js: endereço não existe: {href}')
for dup, n in Counter(hrefs).items():
    if n > 1:
        problemas.append(f'catalogo.js: jogo repetido {n}x: {dup}')

arquivos = sorted(glob.glob('*-jogo.html'))
for f in arquivos:
    if f not in hrefs:
        problemas.append(f'{f}: arquivo *-jogo.html fora do catálogo')

m = re.search(r'const COD=(\{.*?\});', cat, re.S)
if m:
    cod = json.loads(m.group(1).replace("'", '"'))
    for codigo, n in Counter(cod.values()).items():
        if n > 1:
            donos = [k for k, v in cod.items() if v == codigo]
            problemas.append(f'catalogo.js: código repetido {codigo}: {donos}')
    for href in cod:
        if not os.path.exists(href):
            problemas.append(f'catalogo.js: código aponta para arquivo inexistente: {href}')

for f in arquivos + (['index.html'] if os.path.exists('index.html') else []):
    s = open(f, encoding='utf-8', errors='ignore').read()
    for src in re.findall(r'src="([^"]+)"', s):
        if src.startswith(('http://', 'https://', 'data:', '//')) or any(c in src for c in "'+${}"):
            continue
        caminho = src.split('?')[0].split('#')[0]
        if caminho and not os.path.exists(caminho):
            problemas.append(f'{f}: src local não existe: {src}')

total_q = 0
for f in sorted(glob.glob('exercicios-*-jogo.html')):
    s = open(f, encoding='utf-8').read()
    m = re.search(r'var Q=(\[.*?\]);\s*var L=', s, re.S)
    if not m:
        problemas.append(f'{f}: var Q não encontrado')
        continue
    try:
        Q = json.loads(m.group(1))
    except Exception as e:
        problemas.append(f'{f}: var Q inválido: {e}')
        continue
    total_q += len(Q)
    for i, q in enumerate(Q):
        if not (0 <= q.get('c', -1) < len(q.get('a', []))):
            problemas.append(f'{f}: questão {i+1} com índice c inválido: {q.get("c")}')

print(f'Jogos no catálogo: {len(jogos)} · arquivos *-jogo.html: {len(arquivos)} · questões de exercícios: {total_q}')
if problemas:
    print(f'\n{len(problemas)} problema(s):')
    for p in problemas:
        print(' -', p)
    sys.exit(1)
print('Nenhum problema encontrado.')
