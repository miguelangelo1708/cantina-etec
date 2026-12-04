/**
 * controllers/comentarioController.js
 * Contém a lógica de negócio de cada rota de comentários.
 * Os controllers não se preocupam com HTTP — só com regras e banco.
 * A rota chama o controller, que chama services e retorna o resultado.
 */

const db = require('../db')
const { processarComentario, verificarAutoria } = require('../services/moderacaoService')
const { enviarImagem } = require('../services/uploadService')

const LIMITE_EDICAO_MS = 5 * 60 * 1000 // 5 minutos

// ── Listar comentários de um cardápio ─────────────────────────
async function listar(req, res, next) {
  const { id_cardapio } = req.params

  try {
    const [rows] = await db.query(
      `SELECT
         c.id_comentario,
         c.mensagem,
         c.tipo,
         c.status,
         c.score,
         c.criado_em,
         c.editado_em,
         c.id_pai,
         a.nome AS autor,
         GROUP_CONCAT(m.url ORDER BY m.criado_em SEPARATOR '||') AS midias_urls
       FROM comentarios c
       JOIN alunos a ON a.id_aluno = c.id_aluno
       LEFT JOIN comentario_midias m ON m.id_comentario = c.id_comentario
       WHERE c.id_cardapio = ?
         AND c.status IN ('visivel', 'oculto')
       GROUP BY c.id_comentario
       ORDER BY c.criado_em ASC`,
      [id_cardapio]
    )

    const resultado = rows.map(r => ({
      id_comentario: r.id_comentario,
      tipo:          r.tipo,
      status:        r.status,
      criado_em:     r.criado_em,
      editado_em:    r.editado_em,
      id_pai:        r.id_pai,
      autor:         r.autor,
      // Ocultos: retorna null no texto — o frontend exibe aviso
      mensagem:      r.status === 'oculto' ? null : r.mensagem,
      ocultado:      r.status === 'oculto',
      midias:        r.midias_urls
        ? r.midias_urls.split('||').map(url => ({ url, tipo: 'imagem' }))
        : [],
    }))

    res.json(resultado)
  } catch (err) {
    next(err)
  }
}

// ── Criar comentário ──────────────────────────────────────────
async function criar(req, res, next) {
  const { id_cardapio, tipo, mensagem, id_pai } = req.body
  const id_aluno = req.usuario.id

  try {
    // Verifica se o aluno consome essa refeição
    const [pref] = await db.query(
      'SELECT 1 FROM aluno_refeicoes WHERE id_aluno = ? AND tipo = ?',
      [id_aluno, tipo]
    )
    if (pref.length === 0) {
      return res.status(403).json({ erro: 'Você não consome essa refeição' })
    }

    // Moderação automática
    const moderacao = await processarComentario(mensagem, id_aluno)

    if (moderacao.bloqueado) {
      return res.status(429).json({ erro: moderacao.mensagemErro })
    }

    if (moderacao.status === 'recusado') {
      return res.status(422).json({
        erro:    'Comentário não permitido.',
        motivos: moderacao.motivos,
      })
    }

    // Insere o comentário
    const [result] = await db.query(
      `INSERT INTO comentarios
         (id_aluno, id_cardapio, tipo, id_pai, mensagem, status, score)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id_aluno, id_cardapio, tipo, id_pai || null,
       mensagem, moderacao.status, moderacao.score]
    )

    const id_comentario = result.insertId

    // Upload de imagem se enviada
    if (req.file) {
      const url = await enviarImagem(req.file.buffer)
      await db.query(
        'INSERT INTO comentario_midias (id_comentario, tipo, url) VALUES (?, ?, ?)',
        [id_comentario, 'imagem', url]
      )
    }

    const mensagemResposta = moderacao.status === 'pendente'
      ? 'Comentário enviado e aguardando revisão.'
      : 'Comentário publicado!'

    res.status(201).json({
      mensagem:       mensagemResposta,
      id_comentario,
      status:         moderacao.status,
    })
  } catch (err) {
    next(err)
  }
}

// ── Editar comentário (5 minutos) ─────────────────────────────
async function editar(req, res, next) {
  const { id }      = req.params
  const { mensagem } = req.body
  const id_aluno    = req.usuario.id

  try {
    const { encontrado, eAutor, criadoEm } = await verificarAutoria(id, id_aluno)

    if (!encontrado) return res.status(404).json({ erro: 'Comentário não encontrado' })
    if (!eAutor)     return res.status(403).json({ erro: 'Sem permissão para editar este comentário' })

    if (Date.now() - new Date(criadoEm).getTime() > LIMITE_EDICAO_MS) {
      return res.status(403).json({ erro: 'Prazo de 5 minutos para edição expirou' })
    }

    // Remodera o novo texto
    const moderacao = await processarComentario(mensagem, id_aluno)

    if (moderacao.status === 'recusado') {
      return res.status(422).json({
        erro:    'Novo texto não permitido.',
        motivos: moderacao.motivos,
      })
    }

    // Salva histórico da versão anterior
    const [atual] = await db.query(
      'SELECT mensagem FROM comentarios WHERE id_comentario = ?', [id]
    )
    await db.query(
      'INSERT INTO comentario_edicoes (id_comentario, mensagem_antes) VALUES (?, ?)',
      [id, atual[0].mensagem]
    )

    await db.query(
      `UPDATE comentarios
       SET mensagem = ?, editado_em = NOW(), status = ?, score = ?
       WHERE id_comentario = ?`,
      [mensagem, moderacao.status, moderacao.score, id]
    )

    res.json({ mensagem: 'Comentário editado!', status: moderacao.status })
  } catch (err) {
    next(err)
  }
}

// ── Apagar comentário (5 minutos) ─────────────────────────────
async function apagar(req, res, next) {
  const { id }   = req.params
  const id_aluno = req.usuario.id

  try {
    const { encontrado, eAutor, criadoEm } = await verificarAutoria(id, id_aluno)

    if (!encontrado) return res.status(404).json({ erro: 'Comentário não encontrado' })
    if (!eAutor)     return res.status(403).json({ erro: 'Sem permissão para apagar este comentário' })

    if (Date.now() - new Date(criadoEm).getTime() > LIMITE_EDICAO_MS) {
      return res.status(403).json({ erro: 'Prazo de 5 minutos para apagar expirou' })
    }

    await db.query('DELETE FROM comentarios WHERE id_comentario = ?', [id])
    res.json({ mensagem: 'Comentário apagado!' })
  } catch (err) {
    next(err)
  }
}

// ── Moderar comentário (admins) ───────────────────────────────
async function moderar(req, res, next) {
  const { id }     = req.params
  const { acao, motivo } = req.body
  const { perfil, id: id_funcionario } = req.usuario

  const perfisPermitidos = ['superadmin', 'direcao', 'refeicao']
  if (!perfisPermitidos.includes(perfil)) {
    return res.status(403).json({ erro: 'Sem permissão para moderar' })
  }

  if (acao === 'revelar' && perfil !== 'superadmin') {
    return res.status(403).json({ erro: 'Só o superadmin pode revelar comentários' })
  }

  try {
    const [rows] = await db.query(
      'SELECT id_comentario FROM comentarios WHERE id_comentario = ?', [id]
    )
    if (rows.length === 0) return res.status(404).json({ erro: 'Comentário não encontrado' })

    const novoStatus = acao === 'ocultar' ? 'oculto' : 'visivel'

    await db.query(
      'UPDATE comentarios SET status = ? WHERE id_comentario = ?',
      [novoStatus, id]
    )

    await db.query(
      `INSERT INTO comentario_moderacoes (id_comentario, id_funcionario, acao, motivo)
       VALUES (?, ?, ?, ?)`,
      [id, id_funcionario, acao, motivo.trim()]
    )

    res.json({ mensagem: `Comentário ${acao === 'ocultar' ? 'ocultado' : 'revelado'}!` })
  } catch (err) {
    next(err)
  }
}

// ── Histórico de edições (admins) ─────────────────────────────
async function historico(req, res, next) {
  const { id }    = req.params
  const { perfil } = req.usuario

  if (!['superadmin', 'direcao', 'refeicao'].includes(perfil)) {
    return res.status(403).json({ erro: 'Sem permissão' })
  }

  try {
    const [rows] = await db.query(
      'SELECT * FROM comentario_edicoes WHERE id_comentario = ? ORDER BY editado_em ASC',
      [id]
    )
    res.json(rows)
  } catch (err) {
    next(err)
  }
}

// ── Histórico de moderação (ocultar/revelar) de um comentário ──
// Diferente de `historico` acima: aquele guarda o TEXTO anterior
// quando o próprio aluno edita; este guarda as ações de ocultar/
// revelar feitas por direção/superadmin, usado na tela de moderação.
async function historicoModeracao(req, res, next) {
  const { id }    = req.params
  const { perfil } = req.usuario

  if (!['superadmin', 'direcao', 'refeicao'].includes(perfil)) {
    return res.status(403).json({ erro: 'Sem permissão' })
  }

  try {
    const [rows] = await db.query(
      `SELECT cm.id_moderacao, cm.acao, cm.motivo, cm.feito_em, f.nome AS feito_por
       FROM comentario_moderacoes cm
       JOIN funcionarios f ON f.id_funcionario = cm.id_funcionario
       WHERE cm.id_comentario = ?
       ORDER BY cm.feito_em ASC`,
      [id]
    )
    res.json(rows)
  } catch (err) {
    next(err)
  }
}

// ── Meus comentários (histórico pessoal do aluno) ─────────────
async function meusComentarios(req, res, next) {
  const id_aluno = req.usuario.id

  try {
    const [rows] = await db.query(
      `SELECT c.id_comentario, c.mensagem, c.tipo, c.status, c.criado_em, c.editado_em,
              cd.data_cardapio
       FROM comentarios c
       JOIN cardapios cd ON cd.id_cardapio = c.id_cardapio
       WHERE c.id_aluno = ?
       ORDER BY c.criado_em DESC`,
      [id_aluno]
    )
    res.json(rows)
  } catch (err) {
    next(err)
  }
}

module.exports = { listar, criar, editar, apagar, moderar, historico, historicoModeracao, meusComentarios }