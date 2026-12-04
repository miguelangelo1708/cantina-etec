/**
 * index.js
 * Ponto de entrada do servidor.
 */

require('dotenv').config()

const express = require('express')
const helmet = require('helmet')
const cors = require('cors')
const rateLimit = require('express-rate-limit')
const erroGlobal = require('./middleware/erroGlobal')

const app = express()

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
app.use(cors())

app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { erro: 'Muitas requisições. Tente novamente em alguns minutos.' },
}))

app.use(express.json({ limit: '1mb' }))

// ── Rotas ─────────────────────────────────────────────────────
// O limitador de tentativas de login fica dentro de routes/auth.js,
// aplicado só na rota POST /login — antes estava aqui montado em
// '/', o que fazia com que ELE VALESSE PARA TODAS AS ROTAS DO SITE
// (Express trata app.use('/', ...) como prefixo de qualquer caminho),
// bloqueando cardápio, admin, avisos etc. com a mensagem de login.
app.use('/', require('./routes/auth'))
app.use('/cardapio', require('./routes/cardapio'))
app.use('/comentarios', require('./routes/comentarios'))
app.use('/perfil', require('./routes/perfil'))
app.use('/admin', require('./routes/admin'))   // ← NOVO
app.use('/avisos', require('./routes/avisos'))
app.use('/avaliacoes', require('./routes/avaliacoes'))

app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada' })
})

app.use(erroGlobal)

const PORTA = process.env.PORT || 3000
app.listen(PORTA, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORTA}`)
})