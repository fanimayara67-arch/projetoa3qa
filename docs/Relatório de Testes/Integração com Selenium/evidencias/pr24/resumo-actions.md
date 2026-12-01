## Selenium: tela → API Node → MySQL

**24 de 24 casos aprovados**

⚠️ 3 caso(s) demonstram defeitos conhecidos, ainda abertos (rodam como *todo*: aparecem aqui, mas não barram o PR).

Selenium WebDriver 4.51.0 (Node.js v22.23.4) + Google Chrome sem janela

| Caso | O que testa | Resultado | Tempo |
|---|---|---|---|
| SEL-01 | Reporte feito com internet é gravado no MySQL | ✅ Aprovado | 7.1 s |
| SEL-02 | Reporte feito sem internet fica no aparelho e chega ao MySQL quando a internet volta | ✅ Aprovado | 7.2 s |
| SEL-03 | Link com parâmetros (ex.: compartilhado no WhatsApp) abre o app sem internet | ✅ Aprovado | 6.1 s |
| SEL-04 | Login do técnico pelo PIN abre o painel e grava a sessão no MySQL | ✅ Aprovado | 0.8 s |
| SEL-05 | A lista do painel mostra exatamente os chamados abertos do MySQL | ✅ Aprovado | 0.2 s |
| SEL-06 | Fechamento feito com internet é gravado no MySQL e fecha o chamado | ✅ Aprovado | 2.1 s |
| SEL-07 | Fechamento feito sem internet fica no aparelho e é gravado uma vez quando a internet volta | ✅ Aprovado | 2.7 s |
| SEL-08 | Técnico comum não consegue fazer fechamento administrativo | ✅ Aprovado | 0.5 s |
| SEL-09 | Logout limpa o PIN e o técnico consegue entrar de novo sem recarregar | ✅ Aprovado | 1.2 s |
| SEL-10 | PIN errado é recusado e a tentativa fica registrada no MySQL | ✅ Aprovado | 1.5 s |
| SEL-11 | Gestor fecha um chamado administrativamente e o MySQL registra o fechamento sem baixa de estoque | ✅ Aprovado | 1.9 s |
| SEL-12 | Relatório de postes mostra os postes cadastrados no MySQL | ✅ Aprovado | 0.5 s |
| SEL-13 | Almoxarife entra com o PIN e vê o estoque do MySQL | ✅ Aprovado | 0.8 s |
| SEL-15 | Almoxarife cadastra material pela tela e o item é gravado no MySQL | ✅ Aprovado | 0.7 s |
| SEL-16 | Saída de material para a missão debita o estoque e a missão fica ABERTA | ✅ Aprovado | 0.8 s |
| SEL-17 | Retorno da missão devolve o material ao estoque e mostra o consumo | ✅ Aprovado | 0.6 s |
| SEL-18 | Quando o saldo chega ao mínimo, o estoque mostra o alerta "BAIXO" | ✅ Aprovado | 0.6 s |
| SEL-14 | Foto enviada pelo cidadão aparece para o técnico (gravada no MySQL e entregue por /uploads) | ✅ Aprovado | 0.4 s |
| SEL-20 | Tentativa sem resolução é gravada no MySQL e o chamado continua aberto | ✅ Aprovado | 1.6 s |
| SEL-19 | Fechamento com material usado debita o estoque uma única vez | ✅ Aprovado | 2.2 s |
| SEL-21 | Histórico do poste mostra a ficha e os atendimentos gravados no MySQL | ✅ Aprovado | 0.5 s |
| SEL-22 | Busca por protocolo acha no servidor um chamado já fechado (fora da lista do painel) | ✅ Aprovado | 0.5 s |
| SEL-23 | Depois de 5 PINs errados o login fica bloqueado, mesmo com o PIN certo | ✅ Aprovado | 8.0 s |
| SEL-24 | O botão "Enviar reporte" só libera com localização, tipo de defeito e foto | ✅ Aprovado | 6.8 s |
| SEL-25 | Reporte que falha 5 vezes continua no aparelho (não é descartado sem aviso) | ⚠️ Defeito conhecido (DEF-03): depois da 6ª recusa o reporte sumiu do aparelho (fila: 1 → 1 → 1 → 1 → 1 → 0) sem chegar ao MySQL | 7.3 s |
| SEL-26 | Fechamento na fila é enviado depois que o técnico entra de novo (sessão expirada) | ⚠️ Defeito conhecido (DEF-09): depois do novo login o MySQL tem 0 fechamento(s) do chamado | 40.7 s |
| SEL-27 | Chamado fechado sem internet não pode ser fechado de novo | ⚠️ Defeito conhecido (DEF-10): o chamado já fechado continua na lista e pode ser fechado de novo | 4.3 s |

As capturas de tela de cada caso estão no artefato **evidencias-selenium**, no fim desta página.
