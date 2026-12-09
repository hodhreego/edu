// Envia R$ 10.000,00 a cada aluno das turmas de xus e cla (credito do professor, nao debita ninguem).
// Uso (Node 18+):
//   node enviar-10mil.mjs            -> so LISTA as turmas (nao envia nada)
//   node enviar-10mil.mjs --enviar   -> envia de verdade (pede confirmacao; --sim dispensa)
// A senha pode vir da variavel de ambiente EDU_PROF_SENHA (senao e digitada).
// A senha do professor e digitada na hora; so o hash SHA-256 de 'prof:'+senha vai ao servidor.
// NAO commitar este arquivo com senha. Ele nao contem nenhuma.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import readline from 'node:readline';

const CENT = 10000 * 100;           // R$ 10.000,00 em centavos
const ESCOLAS = ['xus', 'cla'];
const NOTA = 'Presente do professor';
const enviar = process.argv.includes('--enviar');

const cfg = readFileSync(new URL('./config.js', import.meta.url), 'utf8');
const URL_ = (cfg.match(/EDU_ENDPOINT\s*=\s*['"]([^'"]+)['"]/) || [])[1];
if (!URL_) { console.error('EDU_ENDPOINT nao encontrado em config.js'); process.exit(1); }

function ask(q, hidden) {
  return new Promise(res => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) rl._writeToOutput = s => { if (s.includes(q)) process.stdout.write(s); };
    rl.question(q, a => { rl.close(); if (hidden) console.log(); res(a); });
  });
}
async function post(body) {
  const r = await fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), redirect: 'follow' });
  const t = await r.text();
  try { return JSON.parse(t); } catch { return { ok: 0, erro: 'Resposta invalida: ' + t.slice(0, 120) }; }
}

const senha = process.env.EDU_PROF_SENHA || await ask('Senha do professor: ', true);
const hp = createHash('sha256').update('prof:' + senha).digest('hex');

const t = await post({ acao: 'profturmas', hp });
if (!t.ok) { console.error('Erro:', t.erro); process.exit(1); }

const turmas = [];
for (const e of t.escolas || []) if (ESCOLAS.includes(e.cod)) for (const x of e.turmas) turmas.push({ ...x, escola: e.cod });
let total = 0;
console.log('\nTurmas encontradas:');
for (const x of turmas) { console.log(`  ${x.escola}  ${x.turma.padEnd(8)} ${x.alunos} alunos`); total += x.alunos; }
console.log(`\nTotal: ${turmas.length} turmas, ${total} alunos x R$ 10.000,00 = R$ ${(total * 10000).toLocaleString('pt-BR')}`);

if (!enviar) { console.log('\n(Nada foi enviado. Rode com --enviar para enviar.)'); process.exit(0); }
if (!process.argv.includes('--sim') && (await ask('\nDigite ENVIAR para confirmar: ')).trim() !== 'ENVIAR') { console.log('Cancelado.'); process.exit(0); }

for (const x of turmas) {
  const id = ('p10k' + x.turma).slice(0, 20);   // fixo por turma: repetir nao credita de novo
  let r;
  for (let i = 0; i < 6; i++) {
    r = await post({ acao: 'profenviarturma', hp, turma: x.turma, centavos: CENT, nota: NOTA, id });
    if (r.ok || !/ocupado|tente/i.test(r.erro || '')) break;
    await new Promise(z => setTimeout(z, 5000 * (i + 1)));
  }
  await new Promise(z => setTimeout(z, 2500));
  console.log(`${x.turma}: ${r.ok ? (r.dup ? 'ja enviado antes (dup)' : 'ok, ' + (r.n ?? '?') + ' alunos') : 'ERRO ' + r.erro}`);
}
