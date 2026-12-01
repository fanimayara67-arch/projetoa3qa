/**
 * Ambiente do "sistema completo" para os testes de integração com Selenium.
 *
 *   Navegador (Selenium + Chrome)
 *        │  mesma origem, como em produção (API_URL = '/')
 *        ▼
 *   Servidor deste arquivo ── arquivos de public/  (app do cidadão e painel do técnico)
 *        └── /api/*  ──────────► API Node REAL (server/src/app.js)
 *                                     └──► MySQL REAL (todas as tabelas)
 *
 * Nada é simulado entre a tela e o banco. O único controle extra é o
 * "modo sem internet": além de o Chrome ficar offline, o servidor deixa de
 * responder, porque o Chrome pode deixar o service worker ir à rede mesmo
 * com a página offline (lição do DEF-14 nos testes offline de 26/11).
 */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const RAIZ = path.resolve(__dirname, '../../..');
const PUBLIC = path.join(RAIZ, 'public');

const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml'
};

/* ───────────── Massa de dados (fictícia) ───────────── */

const PIN = { tecnico: '0123', gestor: '0456', almoxarife: '0789' };
const CORURIPE = { latitude: -10.1253, longitude: -36.1756, accuracy: 6 };
const POSTES = [
  { id: 'P-0101', bairro: 'Centro', rua: 'Rua da Praça', lat: -10.1251, lng: -36.1752 },
  { id: 'P-0102', bairro: 'Centro', rua: 'Av. Beira Mar', lat: -10.1262, lng: -36.1770 },
  { id: 'P-0103', bairro: 'Pontal', rua: 'Rua do Farol', lat: -10.1301, lng: -36.1702 }
];
const CHAMADOS = [
  { n: 1, protocolo: 'IC-261127-SEL01', tipo: 'apagado', poste: 'P-0101' },
  { n: 2, protocolo: 'IC-261127-SEL02', tipo: 'piscando', poste: 'P-0102' },
  { n: 3, protocolo: 'IC-261127-SEL03', tipo: 'queimada', poste: 'P-0103' },
  { n: 4, protocolo: 'IC-261127-SEL04', tipo: 'apagado', poste: 'P-0101' },
  { n: 5, protocolo: 'IC-261127-SEL05', tipo: 'apagado', poste: 'P-0102' },
  { n: 6, protocolo: 'IC-261127-SEL06', tipo: 'piscando', poste: 'P-0103' }
];
const ITEM_ESTOQUE = { nome: 'Lâmpada LED 100W (teste)', saldo: 50, minimo: 5 };
/** Material cadastrado pela tela no SEL-15 (o nome bate com o item "Reator" de "Materiais usados nesta OS"). */
const MATERIAL = { nome: 'Reator', unidade: 'un', saldo: 10, minimo: 2 };
const FOTO_DATA_URL = 'data:image/png;base64,' + fs.readFileSync(path.join(PUBLIC, 'icon-192.png')).toString('base64');

/* ───────────── Banco ───────────── */

/** Migrações oficiais, na ordem: o banco do teste é o mesmo que o deploy cria (DEF-23). */
const MIGRACOES = ['001_inicial_mysql.sql', '002_fotos_mysql.sql']
  .map((arquivo) => path.join(RAIZ, 'server/database/migrations', arquivo));

/**
 * Banco do zero: apaga o banco de teste, aplica as migrações oficiais (as mesmas
 * do deploy), roda o script de login do projeto e grava a massa de dados.
 */
async function prepararBanco() {
  const mysql = require('mysql2/promise');
  const cfg = {
    host: process.env.DB_HOST, port: Number(process.env.DB_PORT),
    user: process.env.DB_USER, password: process.env.DB_PASSWORD
  };
  const nome = process.env.DB_NAME;
  if (!/teste|selenium|iluminacao/i.test(nome)) throw new Error(`Banco "${nome}" não parece de teste; abortando para não apagar dados.`);

  const adm = await mysql.createConnection({ ...cfg, multipleStatements: true });
  await adm.query(`DROP DATABASE IF EXISTS \`${nome}\``);
  await adm.query(`CREATE DATABASE \`${nome}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await adm.query(`USE \`${nome}\``);
  for (const arquivo of MIGRACOES) await adm.query(fs.readFileSync(arquivo, 'utf8'));
  await adm.end();

  execFileSync(process.execPath, [path.join(RAIZ, 'server/scripts/setup-auth-mysql.js')], { env: process.env, stdio: 'pipe' });

  const pool = require('../../src/infrastructure/database/pool');

  const { gerarHashPin } = require('../../src/infrastructure/security/hashPin');
  await pool.query("INSERT INTO usuarios (nome, perfil, pin_hash, ativo) VALUES ('Gestor QA', 'gestor', ?, 1)", [await gerarHashPin(PIN.gestor)]);
  await pool.query("INSERT INTO usuarios (nome, perfil, pin_hash, ativo) VALUES ('Almoxarife QA', 'almoxarife', ?, 1)", [await gerarHashPin(PIN.almoxarife)]);

  for (const p of POSTES) {
    await pool.query('INSERT INTO postes (id, bairro, rua, latitude, longitude) VALUES (?, ?, ?, ?, ?)', [p.id, p.bairro, p.rua, p.lat, p.lng]);
  }
  await pool.query('INSERT INTO itens_estoque (nome, unidade, saldo, minimo) VALUES (?, ?, ?, ?)',
    [ITEM_ESTOQUE.nome, 'un', ITEM_ESTOQUE.saldo, ITEM_ESTOQUE.minimo]);
  return pool;
}

/* ───────────── Servidor (telas + API na mesma origem) ───────────── */

function configJs() {
  return `(function (global) {
  var origin = global.location ? global.location.origin : '';
  global.ILUMINA = {
    API_URL: '/',
    ENDPOINT_CIDADAO: '/api/chamados',
    ENDPOINT_TECNICO: '/api',
    APP_CIDADAO: origin + '/',
    APP_TECNICO: origin + '/tecnico/',
    HUB_URL: 'https://example.invalid'
  };
})(typeof window !== 'undefined' ? window : globalThis);
`;
}

async function subirServidor() {
  const { criarApp } = require('../../src/app');
  const app = criarApp();
  // recusarReportes: a API responde 503 ao POST /api/chamados (servidor fora do ar), usado no SEL-25.
  const estado = { semInternet: false, recusarReportes: false, pedidosApi: [] };

  const srv = http.createServer(async (req, res) => {
    // "Sem internet": a conexão cai sem resposta, inclusive para o service worker.
    if (estado.semInternet) return req.socket.destroy();

    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api')) {
      estado.pedidosApi.push({ metodo: req.method, caminho: url.pathname, tipo: req.headers['content-type'] || '' });
      if (estado.recusarReportes && req.method === 'POST' && url.pathname === '/api/chamados') {
        res.writeHead(503, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ success: false, ok: false, error: { codigo: 'FORA_DO_AR', mensagem: 'Servidor indisponível.' } }));
      }
      return app.handle(req, res);
    }
    // As fotos são entregues pela API, como no site publicado (repasse de /uploads/*).
    if (url.pathname.startsWith('/uploads/')) return app.handle(req, res);
    if (url.pathname === '/shared/config.js' || url.pathname === '/shared/infrastructure/config.js') {
      res.writeHead(200, { 'Content-Type': TIPOS['.js'], 'Cache-Control': 'no-store' });
      return res.end(configJs());
    }
    let arquivo = path.join(PUBLIC, decodeURIComponent(url.pathname));
    if (!arquivo.startsWith(PUBLIC)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(arquivo) && fs.statSync(arquivo).isDirectory()) arquivo = path.join(arquivo, 'index.html');
    if (!fs.existsSync(arquivo)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arquivo)] || 'application/octet-stream' });
    fs.createReadStream(arquivo).pipe(res);
  });

  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const url = `http://localhost:${srv.address().port}`;
  return {
    url,
    estado,
    fechar: () => new Promise((ok) => { srv.closeAllConnections?.(); srv.close(() => ok()); })
  };
}

/** Cria os chamados abertos pela própria API, como o app do cidadão faria. */
async function semearChamados(url) {
  const criados = [];
  for (const c of CHAMADOS) {
    const p = POSTES.find((x) => x.id === c.poste);
    const corpo = {
      id: `5e1e0000-0000-4000-8000-00000000000${c.n}`, protocolo: c.protocolo, timestamp: new Date().toISOString(),
      tipo: c.tipo, lat: p.lat, lng: p.lng, acc: 8, foto_base64: FOTO_DATA_URL,
      descricao: `Chamado de teste ${c.n}`, nome: 'Cidadão QA', tel: '', endereco: p.rua, poste_id: p.id
    };
    const r = await fetch(`${url}/api/chamados`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
    if (r.status >= 300) throw new Error(`Falha ao semear ${c.protocolo}: HTTP ${r.status} ${await r.text()}`);
    criados.push(c.protocolo);
  }
  return criados;
}

module.exports = { prepararBanco, subirServidor, semearChamados, PIN, CORURIPE, CHAMADOS, POSTES, ITEM_ESTOQUE, MATERIAL, RAIZ };
