## Selenium: tela → API Node → MySQL

**13 de 13 casos aprovados**

Selenium WebDriver 4.51.0 (Node.js v22.23.4) + Google Chrome sem janela

| Caso | O que testa | Resultado | Tempo |
|---|---|---|---|
| SEL-01 | Reporte feito com internet é gravado no MySQL | ✅ Aprovado | 11.3 s |
| SEL-02 | Reporte feito sem internet fica no aparelho e chega ao MySQL quando a internet volta | ✅ Aprovado | 7.0 s |
| SEL-03 | Link com parâmetros (ex.: compartilhado no WhatsApp) abre o app sem internet | ✅ Aprovado | 6.0 s |
| SEL-04 | Login do técnico pelo PIN abre o painel e grava a sessão no MySQL | ✅ Aprovado | 0.9 s |
| SEL-05 | A lista do painel mostra exatamente os chamados abertos do MySQL | ✅ Aprovado | 0.2 s |
| SEL-06 | Fechamento feito com internet é gravado no MySQL e fecha o chamado | ✅ Aprovado | 2.1 s |
| SEL-07 | Fechamento feito sem internet fica no aparelho e é gravado uma vez quando a internet volta | ✅ Aprovado | 2.7 s |
| SEL-08 | Técnico comum não consegue fazer fechamento administrativo | ✅ Aprovado | 0.5 s |
| SEL-09 | Logout limpa o PIN e o técnico consegue entrar de novo sem recarregar | ✅ Aprovado | 1.0 s |
| SEL-10 | PIN errado é recusado e a tentativa fica registrada no MySQL | ✅ Aprovado | 1.5 s |
| SEL-11 | Gestor fecha um chamado administrativamente e o MySQL registra o fechamento sem baixa de estoque | ✅ Aprovado | 1.9 s |
| SEL-12 | Relatório de postes mostra os postes cadastrados no MySQL | ✅ Aprovado | 0.4 s |
| SEL-13 | Almoxarife entra com o PIN e vê o estoque do MySQL | ✅ Aprovado | 0.7 s |

As capturas de tela de cada caso estão no artefato **evidencias-selenium**, no fim desta página.
