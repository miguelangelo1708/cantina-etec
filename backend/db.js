/**
 * db.js
 * Cria e exporta um POOL de conexões com o banco de dados MySQL.
 * Usar um pool (em vez de uma única conexão) é essencial para suportar
 * várias requisições simultâneas: cada requisição pega uma conexão livre
 * do pool, usa e devolve — se uma conexão cair, o pool cria outra
 * automaticamente, sem derrubar o servidor inteiro.
 * O .promise() permite usar async/await em todas as queries.
 * Importado por controllers e services que precisam do banco.
 */

require('dotenv').config()
const mysql = require('mysql2')

const conexao = mysql.createPool({
  host:               process.env.DB_HOST,
  user:               process.env.DB_USER,
  password:           process.env.DB_PASSWORD,
  database:           process.env.DB_TCC,
  charset:            'utf8mb4', // suporte a emojis e caracteres especiais
  waitForConnections: true,      // se todas as conexões estiverem ocupadas, aguarda em vez de falhar
  connectionLimit:    10,        // nº de conexões simultâneas no pool (suficiente para uso da ETEC)
  queueLimit:         0,         // fila de espera ilimitada por conexões livres
  enableKeepAlive:    true,      // mantém conexões vivas, evitando timeout do MySQL em conexões ociosas
}).promise()

// Teste de conexão ao iniciar o servidor
conexao.query('SELECT 1')
  .then(() => console.log('✅ Banco de dados conectado com sucesso!'))
  .catch(err => {
    console.error('❌ Erro ao conectar no banco:', err.message)
    process.exit(1) // encerra o servidor se o banco não conectar
  })

module.exports = conexao