/**
 * validations/comentarioSchema.js
 * Schemas de validação com Zod v4.
 */

const { z } = require('zod')

const TIPOS_REFEICAO = ['Café da manhã', 'Almoço', 'Lanche']

// Criar comentário
const criarComentarioSchema = z.object({
  id_cardapio: z
    .number({
      error: (issue) =>
        issue.input === undefined
          ? 'id_cardapio é obrigatório'
          : 'id_cardapio deve ser um número',
    })
    .int()
    .positive({
      error: 'id_cardapio deve ser um número positivo',
    }),

  tipo: z.enum(TIPOS_REFEICAO, {
    error: 'Tipo de refeição inválido',
  }),

  mensagem: z
    .string({
      error: (issue) =>
        issue.input === undefined
          ? 'mensagem é obrigatória'
          : 'mensagem deve ser um texto',
    })
    .min(3, {
      error: 'Mensagem muito curta — mínimo 3 caracteres',
    })
    .max(1000, {
      error: 'Mensagem muito longa — máximo 1000 caracteres',
    })
    .trim(),

  id_pai: z.number().int().positive().nullable().optional(),
})

// Editar comentário
const editarComentarioSchema = z.object({
  mensagem: z
    .string({
      error: (issue) =>
        issue.input === undefined
          ? 'nova mensagem é obrigatória'
          : 'nova mensagem deve ser um texto',
    })
    .min(3, {
      error: 'Mensagem muito curta — mínimo 3 caracteres',
    })
    .max(1000, {
      error: 'Mensagem muito longa — máximo 1000 caracteres',
    })
    .trim(),
})

// Moderar comentário
const moderarComentarioSchema = z.object({
  acao: z.enum(['ocultar', 'revelar'], {
    error: 'ação deve ser ocultar ou revelar',
  }),

  motivo: z
    .string({
      error: (issue) =>
        issue.input === undefined
          ? 'motivo é obrigatório'
          : 'motivo deve ser um texto',
    })
    .min(5, {
      error: 'Motivo muito curto — mínimo 5 caracteres',
    })
    .max(255, {
      error: 'Motivo muito longo',
    })
    .trim(),
})

// Middleware de validação genérico
function validar(schema) {
  return (req, res, next) => {
    const resultado = schema.safeParse(req.body)

    if (!resultado.success) {
      const erros = resultado.error.issues.map(e => ({
        campo: e.path.join('.'),
        mensagem: e.message,
      }))

      return res.status(400).json({
        erro: 'Dados inválidos',
        detalhes: erros,
      })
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