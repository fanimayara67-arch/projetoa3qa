// Monta o resumo da execução do Selenium em Markdown a partir do resultados.json gravado pela
// suíte (server/tests/integracao-selenium). No GitHub Actions o texto vai para a página da
// execução (GITHUB_STEP_SUMMARY); fora dele, sai no terminal.
//
// Uso: node scripts/ci/resumo-selenium.mjs <pasta das evidências>
import { readFileSync, appendFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const pasta = process.argv[2] || 'docs/Relatório de Testes/Integração com Selenium/evidencias';
const arquivo = join(pasta, 'resultados.json');

const celula = (texto) => String(texto ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();

export function montarResumo(r) {
  const linhas = [
    '## Selenium: tela → API Node → MySQL',
    '',
    `**${r.aprovados} de ${r.total} casos aprovados**${r.reprovados ? ` — ${r.reprovados} reprovado(s)` : ''}`,
    '',
    `${celula(r.ferramenta)}`,
    '',
    '| Caso | O que testa | Resultado | Tempo |',
    '|---|---|---|---|'
  ];
  for (const c of r.casos) {
    const resultado = c.resultado === 'Aprovado' ? '✅ Aprovado' : `❌ Reprovado: ${celula(c.erro)}`;
    linhas.push(`| ${c.id} | ${celula(c.titulo)} | ${resultado} | ${(c.duracaoMs / 1000).toFixed(1)} s |`);
  }
  linhas.push('', 'As capturas de tela de cada caso estão no artefato **evidencias-selenium**, no fim desta página.');
  return linhas.join('\n') + '\n';
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (!existsSync(arquivo)) {
    const aviso = `## Selenium\n\nA suíte não chegou a gravar ${arquivo} (veja o log do passo anterior).\n`;
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, aviso);
    console.log(aviso);
    process.exit(0);
  }
  const resumo = montarResumo(JSON.parse(readFileSync(arquivo, 'utf8')));
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, resumo);
  console.log(resumo);
}
