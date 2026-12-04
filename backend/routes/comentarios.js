/**
 * routes/comentarios.js
 * Define as rotas de comentários.
 * A rota apenas conecta middlewares e delega ao controller —
 * nenhuma lógica de negócio fica aqui.
 *
 * CORRIGIDO: agora usa o comentarioController.js (moderação
 * automática com score) em vez da lógica antiga inline.
 */

const express    = require('express')
const router     = express.Router()

// CORRIGIDO: pasta é "middleware" (sem 's')
const autenticar = require('../middleware/autenticar')
const upload     = require('../middleware/upload')

const {
  validar,
  criarComentarioSchema,
  editarComentarioSchema,
  moderarComentarioSchema,
} = require('../validations/comentarioSchema')

const ctrl = require('../controllers/comentarioController')

// ── Aluno autenticado — meus próprios comentários (histórico) ─
// Precisa vir ANTES de '/:id_cardapio' abaixo, senão o Express
// entenderia "meus" como um id_cardapio.
router.get('/meus', autenticar, ctrl.meusComentarios)

// ── Público — qualquer um pode ver comentários ────────────────
router.get('/:id_cardapio', ctrl.listar)

// ── Aluno autenticado — criar, editar, apagar ─────────────────
router.post(
  '/',
  autenticar,                        // verifica token JWT
  upload,                            // processa imagem se enviada (multer)
  validar(criarComentarioSchema),    // valida campos do body (Zod)
  ctrl.criar                         // lógica + moderação automática
)

router.put(
  '/:id',
  autenticar,
  validar(editarComentarioSchema),
  ctrl.editar
)

router.delete('/:id', autenticar, ctrl.apagar)

// ── Admin — moderação e histórico ────────────────────────────
router.patch(
  '/:id/moderar',
  autenticar,
  validar(moderarComentarioSchema),
  ctrl.moderar
)

router.get('/:id/edicoes', autenticar, ctrl.historico)

router.get('/:id/moderacoes', autenticar, ctrl.historicoModeracao)

module.exports = router