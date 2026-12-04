/**
 * middlewares/autenticar.js
 * Middleware de autenticação JWT.
 * Verifica o token enviado no cabeçalho Authorization.
 * Se válido, coloca os dados do usuário em req.usuario.
 * Se inválido, retorna 401 antes de chegar na rota.
 *
 * Uso em rotas:
 *   router.post('/rota', autenticar, controller)
 */

const jwt = require('jsonwebtoken')

function autenticar(req, res, next) {
  const authHeader = req.headers['authorization']

  if (!authHeader) {
    return res.status(401).json({ erro: 'Token não enviado' })
  }

  // O token vem no formato: "Bearer eyJhbGci..."
  const token = authHeader.replace('Bearer ', '')

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    req.usuario = payload // { id, nome, email, perfil }
    next()
  } catch (erro) {
    return res.status(401).json({ erro: 'Token inválido ou expirado' })
  }
}

module.exports = autenticar