/**
 * services/moderacaoService.js
 * Orquestra a moderação automática de comentários.
 * Usa o textFilter para calcular o score e decide o status.
 * Também gerencia o controle de flood por aluno.
 */

const db = require('../db')
const { calcularScore, resolverStatus } = require('../utils/textFilter')

// Controle de flood em memória
// { id_aluno: [timestamp1, timestamp2, ...] }
const registroFlood      = new Map()
const LIMITE_COMENTARIOS = 3          // máximo por janela
const JANELA_FLOOD_MS    = 60 * 1000  // 1 minuto

/**
 * Verifica se o aluno está enviando comentários em excesso.
 * @returns {boolean} true = em flood (deve ser bloqueado)
 */
function verificarFlood(id_aluno) {
  const agora    = Date.now()
  const historico = registroFlood.get(id_aluno) || []

  const recentes = historico.filter(t => agora - t < JANELA_FLOOD_MS)

  if (recentes.length >= LIMITE_COMENTARIOS) return true

  recentes.push(agora)
  registroFlood.set(id_aluno, recentes)
  return false
}

/**
 * Processa um comentário antes de salvar:
 * 1. Verifica flood
 * 2. Calcula score de toxicidade
 * 3. Resolve o status automático
 *
 * @param {string} mensagem
 * @param {number} id_aluno
 * @returns {{ score, status, motivos, bloqueado, mensagemErro? }}
 */
async function processarComentario(mensagem, id_aluno) {
  const emFlood = verificarFlood(id_aluno)

  if (emFlood) {
    return {
      score:        5,
      status:       'recusado',
      motivos:      ['flood_detectado'],
      bloqueado:    true,
      mensagemErro: 'Muitos comentários em pouco tempo. Aguarde um momento.',
    }
  }

  const { score, motivos } = calcularScore(mensagem)
  const status = resolverStatus(score)

  return { score, status, motivos, bloqueado: false }
}

/**
 * Busca dados de autoria e timestamp de um comentário.
 * Usado para verificar se o aluno é o autor antes de editar/apagar.
 *
 * @param {number} id_comentario
 * @param {number} id_aluno
 * @returns {{ encontrado, eAutor, criadoEm }}
 */
async function verificarAutoria(id_comentario, id_aluno) {
  const [rows] = await db.query(
    'SELECT id_aluno, criado_em FROM comentarios WHERE id_comentario = ?',
    [id_comentario]
  )

  if (rows.length === 0) return { encontrado: false }

  return {
    encontrado: true,
    eAutor:     rows[0].id_aluno === id_aluno,
    criadoEm:   rows[0].criado_em,
  }
}

module.exports = { processarComentario, verificarAutoria }