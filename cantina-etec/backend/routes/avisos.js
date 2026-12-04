/**
 * routes/avisos.js
 * Rota pública de avisos — qualquer pessoa (mesmo sem login) pode
 * ver os avisos ativos e ainda válidos. A gestão (criar/desativar)
 * continua em routes/admin.js, restrita a direção/superadmin.
 */

const express = require('express')
const router = express.Router()
const db = require('../db')

// GET /avisos — lista os avisos ativos e ainda válidos (ou sem prazo)
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT av.id_aviso, av.titulo, av.mensagem, av.publicado_em, av.valido_ate,
              f.nome AS publicado_por_nome
       FROM avisos av
       JOIN funcionarios f ON f.id_funcionario = av.publicado_por
       WHERE av.id_escola = 1
         AND av.status = 'ativo'
         AND (av.valido_ate IS NULL OR av.valido_ate >= CURDATE())
       ORDER BY av.publicado_em DESC`
    )
    res.json(rows)
  } catch (err) {
    next(err)
  }
})

module.exports = router
