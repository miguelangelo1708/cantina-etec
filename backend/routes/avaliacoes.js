/**
 * routes/avaliacoes.js
 *
 * O aluno avalia com 1 a 5 estrelas a refeição do dia como um todo
 * (id_cardapio), não prato por prato — é assim que a tabela
 * `avaliacoes` foi modelada (UNIQUE em id_aluno + id_cardapio).
 */

const express = require('express')
const router = express.Router()
const db = require('../db')
const autenticar = require('../middleware/autenticar')

// GET /avaliacoes/:id_cardapio — pública: média e total de avaliações
router.get('/:id_cardapio', async (req, res, next) => {
  try {
    const [rows] = await db.query(
      'SELECT AVG(nota) AS media, COUNT(*) AS total FROM avaliacoes WHERE id_cardapio = ?',
      [req.params.id_cardapio]
    )
    const { media, total } = rows[0]
    res.json({
      media: media ? Number(Number(media).toFixed(1)) : null,
      total,
    })
  } catch (err) {
    next(err)
  }
})

// GET /avaliacoes/:id_cardapio/minha — a nota que o próprio aluno deu (ou null)
router.get('/:id_cardapio/minha', autenticar, async (req, res, next) => {
  if (req.usuario.perfil !== 'aluno') {
    return res.status(403).json({ erro: 'Apenas alunos avaliam o cardápio' })
  }
  try {
    const [rows] = await db.query(
      'SELECT nota FROM avaliacoes WHERE id_aluno = ? AND id_cardapio = ?',
      [req.usuario.id, req.params.id_cardapio]
    )
    res.json({ nota: rows.length > 0 ? rows[0].nota : null })
  } catch (err) {
    next(err)
  }
})

// POST /avaliacoes — cria ou atualiza a nota do aluno pra aquele cardápio
router.post('/', autenticar, async (req, res, next) => {
  if (req.usuario.perfil !== 'aluno') {
    return res.status(403).json({ erro: 'Apenas alunos avaliam o cardápio' })
  }

  const { id_cardapio, nota } = req.body
  if (!id_cardapio || !nota) {
    return res.status(400).json({ erro: 'id_cardapio e nota são obrigatórios' })
  }
  if (!Number.isInteger(nota) || nota < 1 || nota > 5) {
    return res.status(400).json({ erro: 'A nota deve ser um número inteiro entre 1 e 5' })
  }

  try {
    // ON DUPLICATE KEY UPDATE aproveita a UNIQUE KEY (id_aluno, id_cardapio):
    // se o aluno já avaliou esse cardápio, só atualiza a nota.
    await db.query(
      `INSERT INTO avaliacoes (id_aluno, id_cardapio, nota) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE nota = VALUES(nota), criado_em = CURRENT_TIMESTAMP`,
      [req.usuario.id, id_cardapio, nota]
    )
    res.json({ mensagem: 'Avaliação registrada' })
  } catch (err) {
    // FK inválida — id_cardapio inexistente
    if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_NO_REFERENCED_ROW') {
      return res.status(400).json({ erro: 'Cardápio inválido' })
    }
    next(err)
  }
})

module.exports = router
