# Relatório de Testes — Selenium automático no GitHub Actions e migrações testadas (DEF-23)

- **Responsável:** João Marcos Lima Chervinski
- **Data:** 01/12/2026
- **Branch:** `ci/selenium-actions`, sobre a `main` em `8fe2437` (depois do PR #22)
- **Ferramenta da 3ª entrega:** Selenium WebDriver (casos SEL-01 a SEL-13, de Davi Santiago de Jesus)
- **Processo:** TDD na correção da migração (vermelho → verde); o workflow foi validado com `actionlint` e simulado localmente.

## Por que este PR

A 3ª entrega do A3 pede pelo menos 5 casos automatizados com uma das ferramentas da lista. O grupo escolheu o **Selenium**, e a suíte `server/tests/integracao-selenium` já tem 13 casos que vão da tela ao MySQL. Faltavam duas coisas:

1. **O Selenium só rodava à mão**, na máquina de quem tivesse MySQL e um ChromeDriver da mesma versão do Chrome. Nenhum PR era barrado se quebrasse um desses casos.
2. **O banco de produção não podia ser criado.** Ao testar a `main` num MySQL 8 vazio, a migração `001_inicial_mysql.sql` parou na linha 60. Os testes com banco montam as próprias tabelas, por isso nenhum deles percebia.

| ID | Severidade | Defeito | Achado por |
|---|---|---|---|
| **DEF-23** (novo) | Alta | A `001_inicial_mysql.sql` não roda no MySQL: usa o tipo `UUID` (do PostgreSQL) em `chamados.id` e `CREATE INDEX IF NOT EXISTS`, que o MySQL 8 não aceita. Rodar de novo também falhava, com índice duplicado. Sem ela, não há como criar o banco do Render. | Teste da `main` com MySQL real; MG-01 a MG-04 |

## O que mudou

| Onde | Mudança |
|---|---|
| `.github/workflows/selenium.yml` (novo) | Workflow **Selenium**: MySQL 8 como serviço, Chrome e ChromeDriver da mesma versão (`browser-actions/setup-chrome`), `npm run test:selenium`. Roda em todo push no `main`, em todo PR para o `main` e à mão, pelo botão **Run workflow** da aba Actions. |
| `scripts/ci/resumo-selenium.mjs` (novo) | Lê o `resultados.json` da suíte e escreve a tabela de casos na página da execução (*job summary*). |
| Artefato `evidencias-selenium` | As capturas de tela de cada caso e o `resultados.json` ficam para baixar por 30 dias, mesmo quando algum caso falha. |
| `server/database/migrations/001_inicial_mysql.sql` | `chamados.id` vira `CHAR(36)`; os índices passam para dentro do `CREATE TABLE`. A migração roda num banco vazio e pode ser aplicada de novo. |
| `server/tests/migracoes/migracoes-mysql.test.js` (novo) | MG-01 a MG-04: cria um banco vazio, aplica a 001 e a 002 como o deploy faria e confere o resultado. Roda dentro do `npm test`, no CI e em quem tiver MySQL; sem MySQL, os casos são pulados. |
| `.github/workflows/testes.yml` | Só o comentário: a nota "a 001 não roda num MySQL vazio" deu lugar à referência ao MG-01 a MG-04. |

## Como ver o resultado no GitHub

1. Em qualquer PR para o `main`, aparece o check **Selenium / selenium** ao lado de **Testes** e **Verificar arquivos**.
2. Clicando em **Details** e depois em **Summary**, aparece a tabela com os 13 casos, o resultado e o tempo de cada um.
3. No fim da mesma página fica o artefato **evidencias-selenium** (.zip com as capturas de tela).
4. Para rodar sem abrir PR: aba **Actions** → **Selenium** → **Run workflow**.

## Ciclo TDD (commits)

| Fase | Commit | Resultado |
|---|---|---|
| Vermelho | `test(migracoes): migrações aplicadas num MySQL vazio (vermelho)` | MG-01 a MG-04 falham: `UUID PRIMARY KEY` e `Duplicate key name 'idx_sessoes_expira'` ([01-vermelho.txt](evidencias/01-vermelho.txt)) |
| Verde | `fix(migracoes): a 001 passa a rodar no MySQL e pode ser aplicada de novo (DEF-23)` | MG-01 a MG-04 verdes |
| Automação | `ci(selenium): os 13 casos do Selenium rodam no GitHub Actions a cada PR` | Workflow, resumo (RS-01 e RS-02) e artefato |
| Evidências | `docs(ci): relatório da automação no GitHub Actions` | Este relatório |

## Casos novos

| ID | Técnica | Caso |
|---|---|---|
| MG-01 | Caixa preta, implantação | A 001 e a 002 rodam num banco vazio e criam as 12 tabelas |
| MG-02 | Caixa branca, risco | Rodar as migrações de novo não dá erro nem apaga dados |
| MG-03 | Caixa branca | `chamados.id` guarda o UUID gerado no celular (36 caracteres) |
| MG-04 | Caixa branca | Os índices de busca existem (status e poste do chamado, sessões, tentativas) |
| RS-01 | Caixa preta | O resumo mostra o placar e uma linha por caso, com o tempo |
| RS-02 | Caixa branca | Uma barra vertical no título não quebra a tabela do resumo |

## Resultados (01/12/2026, MySQL 8.0 real)

| Execução | Resultado |
|---|---|
| MG-01 a MG-04 e RS-01, RS-02 | 6/6 aprovados ([02-verde.txt](evidencias/02-verde.txt)) |
| Selenium, simulando o workflow (mesmas variáveis, banco recriado do zero) | **13/13 aprovados** ([03-selenium-saida.txt](evidencias/03-selenium-saida.txt)); a tabela que vai para a página do Actions está em [03-selenium-resumo-actions.md](evidencias/03-selenium-resumo-actions.md) |
| Suíte completa (`npm test`) com MySQL, como no workflow **Testes** | 378 testes: **371 aprovados, 0 falhas**, 7 *todo* (DEF-03, DEF-04, DEF-11 e DEF-12, já catalogados) ([04-suite-completa.txt](evidencias/04-suite-completa.txt)) |
| `actionlint` nos três workflows | Sem erros |

Na simulação local, o Chrome era o 153 e o ChromeDriver disponível, o 147; usei a opção `--disable-build-check` do ChromeDriver. No GitHub Actions isso não é preciso: o `setup-chrome` instala os dois na mesma versão.

Também testei a `main` com o esquema das migrações (já corrigidas) no lugar das tabelas que a suíte do Selenium monta: 13/13, com as fotos gravadas na tabela `fotos`. E, com a API subida por `npm run start:server` sobre esse banco, um roteiro HTTP de 29 casos (reporte, login dos três perfis, fechamento com baixa de estoque, missões, relatórios, fechamento administrativo e segurança): 29/29.

## Fica para depois

- **Fotos órfãs:** a API grava a foto antes de saber se vai aceitar o pedido. No roteiro HTTP ficaram 3 fotos sem dono (reenvio do reporte, reenvio da baixa e baixa recusada com 409).
- **Rodar no computador:** o `npm run dev` serve o site na porta 3000, mas as telas chamam `/api` nesse mesmo endereço, e a API está na 3001.
- **Chaves estrangeiras da 001:** a 001 declara `REFERENCES` na própria coluna, um estilo que o MySQL 8.0 aceita mas ignora. No banco criado pela 001, a única chave estrangeira que existe é a de `sessoes` → `usuarios`, a única escrita como `FOREIGN KEY (...)`.
