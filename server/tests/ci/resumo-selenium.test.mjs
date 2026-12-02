// RS-01 e RS-02: resumo do Selenium que aparece na página da execução do GitHub Actions.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { montarResumo } from '../../../scripts/ci/resumo-selenium.mjs';

const execucao = {
  ferramenta: 'Selenium WebDriver 4.51.0 (Node.js v22) + Google Chrome sem janela',
  total: 2, aprovados: 1, reprovados: 1,
  casos: [
    { id: 'SEL-01', titulo: 'Reporte feito com internet é gravado no MySQL', resultado: 'Aprovado', erro: null, duracaoMs: 11300 },
    { id: 'SEL-02', titulo: 'Reporte sem internet | fila', resultado: 'Reprovado', erro: 'não apareceu: #screen-success', duracaoMs: 7000 }
  ]
};

test('RS-01 [Caixa preta] O resumo mostra o placar e uma linha por caso, com o tempo', () => {
  const md = montarResumo(execucao);
  assert.match(md, /\*\*1 de 2 casos aprovados\*\* — 1 reprovado\(s\)/);
  assert.match(md, /\| SEL-01 \| Reporte feito com internet é gravado no MySQL \| ✅ Aprovado \| 11\.3 s \|/);
  assert.match(md, /\| SEL-02 \| .* \| ❌ Reprovado: não apareceu: #screen-success \| 7\.0 s \|/);
});

test('RS-02 [Caixa branca] Barra vertical no título não quebra a tabela', () => {
  const md = montarResumo(execucao);
  assert.match(md, /Reporte sem internet \\\| fila/);
});

test('RS-03 [Caixa preta] Caso de defeito conhecido aparece como ⚠️ e não conta como reprovado', () => {
  const md = montarResumo({
    ferramenta: 'Selenium', total: 3, aprovados: 2, reprovados: 0, defeitosConhecidos: 1,
    casos: [
      { id: 'SEL-01', titulo: 'A', resultado: 'Aprovado', duracaoMs: 1000 },
      { id: 'SEL-02', titulo: 'B', resultado: 'Aprovado', duracaoMs: 1000 },
      { id: 'SEL-25', titulo: 'C', resultado: 'Defeito conhecido', defeito: 'DEF-03', erro: 'o reporte sumiu', duracaoMs: 7000 }
    ]
  });
  assert.match(md, /\*\*2 de 2 casos aprovados\*\*\n/);
  assert.match(md, /⚠️ 1 caso\(s\) demonstram defeitos conhecidos/);
  assert.match(md, /\| SEL-25 \| C \| ⚠️ Defeito conhecido \(DEF-03\): o reporte sumiu \| 7\.0 s \|/);
  assert.doesNotMatch(md, /reprovado\(s\)/);
});
