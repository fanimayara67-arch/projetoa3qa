/**
 * Migrações num MySQL vazio (MG-01 a MG-04)
 *
 * As migrações de server/database/migrations/ são o que cria o banco de produção. Os outros
 * testes com MySQL montam as próprias tabelas, por isso nenhum deles percebia quando a 001 não
 * rodava (DEF-23). Este teste cria um banco vazio, aplica a 001 e a 002 como o deploy faria e
 * confere o resultado.
 *
 * Precisa de um MySQL (o do .env ou o do CI). Sem MySQL ligado, os casos são pulados.
 */
const path = require('node:path');
const fs = require('node:fs');
require('dotenv').config({ path: path.resolve(__dirname, '../../../.env'), quiet: true });

const { describe, test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mysql = require('mysql2/promise');

const PASTA = path.resolve(__dirname, '../../database/migrations');
const MIGRACOES = ['001_inicial_mysql.sql', '002_fotos_mysql.sql'];
const BANCO = 'ilumina_migracoes_teste';
const TABELAS = [
  'chamados', 'fechamento_materiais', 'fechamentos', 'fotos', 'itens_estoque', 'missao_itens',
  'missoes', 'postes', 'sessoes', 'tentativas', 'tentativas_login', 'usuarios'
];

let conexao = null;
let motivoParaPular = false;

async function conectar() {
  return mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
    connectTimeout: 3000
  });
}

/** Aplica um arquivo de migração inteiro, como `mysql banco < arquivo.sql`. */
async function aplicar(arquivo) {
  await conexao.query(fs.readFileSync(path.join(PASTA, arquivo), 'utf8'));
}

async function colunas(tabela) {
  const [linhas] = await conexao.query(
    'SELECT column_name AS nome, data_type AS tipo, character_maximum_length AS tamanho FROM information_schema.columns WHERE table_schema = ? AND table_name = ?',
    [BANCO, tabela]
  );
  return Object.fromEntries(linhas.map((l) => [l.nome, l]));
}

describe('Migrações num MySQL vazio', () => {
  before(async () => {
    try {
      conexao = await conectar();
    } catch (err) {
      motivoParaPular = `sem MySQL disponível (${err.code || err.message})`;
      return;
    }
    await conexao.query(`DROP DATABASE IF EXISTS ${BANCO}`);
    await conexao.query(`CREATE DATABASE ${BANCO} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await conexao.query(`USE ${BANCO}`);
  });

  after(async () => {
    if (!conexao) return;
    await conexao.query(`DROP DATABASE IF EXISTS ${BANCO}`);
    await conexao.end();
  });

  test('MG-01 [Caixa preta | deploy] A 001 e a 002 rodam num banco vazio e criam as 12 tabelas', async (t) => {
    if (motivoParaPular) return t.skip(motivoParaPular);
    for (const arquivo of MIGRACOES) {
      await assert.doesNotReject(aplicar(arquivo), `a migração ${arquivo} falhou num MySQL vazio`);
    }
    const [linhas] = await conexao.query('SELECT table_name AS nome FROM information_schema.tables WHERE table_schema = ? ORDER BY table_name', [BANCO]);
    assert.deepEqual(linhas.map((l) => l.nome), TABELAS);
  });

  test('MG-02 [Caixa branca | risco] Rodar as migrações de novo não dá erro nem apaga dados', async (t) => {
    if (motivoParaPular) return t.skip(motivoParaPular);
    await conexao.query("INSERT INTO postes (id, bairro) VALUES ('P-MG02', 'Centro')");
    for (const arquivo of MIGRACOES) {
      await assert.doesNotReject(aplicar(arquivo), `a migração ${arquivo} não pode ser aplicada duas vezes`);
    }
    const [linhas] = await conexao.query("SELECT id FROM postes WHERE id = 'P-MG02'");
    assert.equal(linhas.length, 1);
  });

  test('MG-03 [Caixa branca] chamados.id guarda o UUID gerado no celular (36 caracteres)', async (t) => {
    if (motivoParaPular) return t.skip(motivoParaPular);
    const { id } = await colunas('chamados');
    assert.ok(id, 'a coluna chamados.id não existe');
    assert.equal(id.tipo, 'char');
    assert.equal(Number(id.tamanho), 36);
  });

  test('MG-04 [Caixa branca] Os índices de busca existem (status e poste do chamado, sessões, tentativas)', async (t) => {
    if (motivoParaPular) return t.skip(motivoParaPular);
    const [linhas] = await conexao.query(
      'SELECT DISTINCT index_name AS nome FROM information_schema.statistics WHERE table_schema = ? ORDER BY index_name',
      [BANCO]
    );
    const indices = linhas.map((l) => l.nome);
    for (const esperado of ['idx_chamados_poste', 'idx_chamados_status', 'idx_sessoes_expira', 'idx_tentativas_chamado', 'idx_tentativas_login_ip_tempo']) {
      assert.ok(indices.includes(esperado), `falta o índice ${esperado}`);
    }
  });
});
