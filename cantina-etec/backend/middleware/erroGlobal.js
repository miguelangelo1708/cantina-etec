/**
 * middlewares/erroGlobal.js
 * Middleware global de tratamento de erros do Express.
 * Deve ser registrado como ÚLTIMO middleware no index.js.
 * Centraliza o tratamento de todos os erros não capturados
 * nas rotas, evitando repetição de try/catch em todo lugar.
 */

function erroGlobal(err, req, res, next) {
  // Loga o erro completo no servidor (não expõe ao cliente)
  console.error(`[ERRO] ${req.method} ${req.path}:`, err.message)

  // Erros de JWT
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ erro: 'Token inválido' })
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ erro: 'Token expirado — faça login novamente' })
  }

  // Erro genérico — retorna 500 sem expor detalhes internos em produção
  const status = err.status || 500
  const mensagem = status === 500
    ? 'Erro interno do servidor'
    : err.message

  res.status(status).json({ erro: mensagem })
}

module.exports = erroGlobal