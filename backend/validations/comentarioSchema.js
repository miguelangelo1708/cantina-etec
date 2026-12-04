/**
 * validations/comentarioSchema.js
 * Schemas de validação com Zod v3 para as rotas de comentários.
 *
 * ATENÇÃO: este arquivo é compatível com Zod v3 (^3.23.8).
 * NÃO usar Zod v4 — a API mudou (errors → issues).
 */

const { z } = require('zod')

const TIPOS_REFEICAO = ['Café da manhã', 'Almoço', 'Lanche']

// ── Criar comentário ──────────────────────────────────────────
const criarComentarioSchema = z.object({
  id_cardapio: z
    .number({ required_error: 'id_cardapio é obrigatório' })
    .int()
    .positive('id_cardapio deve ser um número positivo'),

  tipo: z.enum(TIPOS_REFEICAO, {
    errorMap: () => ({ message: 'Tipo de refeição inválido' }),
  }),

  mensagem: z
    .string({ required_error: 'mensagem é obrigatória' })
    .min(3, 'Mensagem muito curta — mínimo 3 caracteres')
    .max(1000, 'Mensagem muito longa — máximo 1000 caracteres')
    .trim(),

  id_pai: z.number().int().positive().nullable().optional(),
})

// ── Editar comentário ─────────────────────────────────────────
const editarComentarioSchema = z.object({
  mensagem: z
    .string({ required_error: 'nova mensagem é obrigatória' })
    .min(3, 'Mensagem muito curta — mínimo 3 caracteres')
    .max(1000, 'Mensagem muito longa — máximo 1000 caracteres')
    .trim(),
})

// ── Moderar comentário ────────────────────────────────────────
const moderarComentarioSchema = z.object({
  acao: z.enum(['ocultar', 'revelar'], {
    errorMap: () => ({ message: 'ação deve ser ocultar ou revelar' }),
  }),

  motivo: z
    .string({ required_error: 'motivo é obrigatório' })
    .min(5, 'Motivo muito curto — mínimo 5 caracteres')
    .max(255, 'Motivo muito longo')
    .trim(),
})

// ── Middleware de validação genérico ──────────────────────────
function validar(schema) {
  return (req, res, next) => {
    const resultado = schema.safeParse(req.body)

    if (!resultado.success) {
      // Zod v3: resultado.error.errors (v4 usa .issues — não instalar v4)
      const erros = resultado.error.errors.map(e => ({
        campo:    e.path.join('.'),
        mensagem: e.message,
      }))
      return res.status(400).json({ erro: 'Dados inválidos', detalhes: erros })
    }

    req.body = resultado.data
    next()
  }
}

module.exports = {
  criarComentarioSchema,
  editarComentarioSchema,
  moderarComentarioSchema,
  validar,
}