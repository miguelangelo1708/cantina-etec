/**
 * routes/admin.js
 * Rotas administrativas: estatísticas, gestão de alunos,
 * funcionários, cardápios, pratos e avisos.
 * Todas exigem autenticação. Algumas exigem perfil específico.
 */

const express = require('express')
const router = express.Router()
const bcrypt = require('bcryptjs')
const db = require('../db')
const autenticar = require('../middleware/autenticar')

// Middleware que bloqueia quem não é admin
function somenteAdmin(req, res, next) {
    const perfisAdmin = ['superadmin', 'refeicao', 'direcao']
    if (!perfisAdmin.includes(req.usuario.perfil)) {
        return res.status(403).json({ erro: 'Acesso restrito a administradores' })
    }
    next()
}

function somenteSuperadmin(req, res, next) {
    if (req.usuario.perfil !== 'superadmin') {
        return res.status(403).json({ erro: 'Acesso restrito ao superadmin' })
    }
    next()
}

// Aplica autenticar + somenteAdmin em todas as rotas deste arquivo
router.use(autenticar, somenteAdmin)

// ── GET /admin/stats — estatísticas do dashboard ──────────────
router.get('/stats', async (req, res, next) => {
    try {
        const [[{ total_alunos }]] = await db.query('SELECT COUNT(*) AS total_alunos FROM alunos WHERE status = 1')
        const [[{ total_cardapios }]] = await db.query('SELECT COUNT(*) AS total_cardapios FROM cardapios WHERE id_escola = 1')
        const [[{ total_comentarios }]] = await db.query('SELECT COUNT(*) AS total_comentarios FROM comentarios')
        const [[{ total_funcionarios }]] = await db.query('SELECT COUNT(*) AS total_funcionarios FROM funcionarios WHERE status = 1')
        const [[{ comentarios_hoje }]] = await db.query(
            "SELECT COUNT(*) AS comentarios_hoje FROM comentarios WHERE DATE(criado_em) = CURDATE()"
        )
        const [[{ cardapios_hoje }]] = await db.query(
            "SELECT COUNT(*) AS cardapios_hoje FROM cardapios WHERE data_cardapio = CURDATE() AND id_escola = 1"
        )

        // Atividade recente: últimas 5 ações no sistema
        const [atividade] = await db.query(
            `(SELECT 'Comentário postado' AS acao, a.nome AS usuario, c.criado_em AS data_hora
        FROM comentarios c JOIN alunos a ON a.id_aluno = c.id_aluno
        ORDER BY c.criado_em DESC LIMIT 5)
       UNION ALL
       (SELECT 'Cardápio adicionado' AS acao, f.nome AS usuario, ca.criado_em AS data_hora
        FROM cardapios ca JOIN funcionarios f ON f.id_funcionario = ca.criado_por
        ORDER BY ca.criado_em DESC LIMIT 5)
       ORDER BY data_hora DESC LIMIT 5`
        )

        res.json({
            alunos: total_alunos,
            cardapios: total_cardapios,
            comentarios: total_comentarios,
            funcionarios: total_funcionarios,
            comentariosHoje: comentarios_hoje,
            cardapiosHoje: cardapios_hoje,
            atividade,
        })
    } catch (err) {
        next(err)
    }
})

// ── ALUNOS ────────────────────────────────────────────────────
router.get('/alunos', async (req, res, next) => {
    try {
        const [rows] = await db.query(
            `SELECT id_aluno, nome, email, curso, ano, periodo, status, email_verificado, criado_em
       FROM alunos WHERE id_escola = 1 ORDER BY nome`
        )
        res.json(rows)
    } catch (err) { next(err) }
})

router.patch('/alunos/:id/status', somenteSuperadmin, async (req, res, next) => {
    const { status } = req.body
    if (status !== 0 && status !== 1) {
        return res.status(400).json({ erro: 'Status deve ser 0 ou 1' })
    }
    try {
        await db.query('UPDATE alunos SET status = ? WHERE id_aluno = ?', [status, req.params.id])
        res.json({ mensagem: 'Status do aluno atualizado' })
    } catch (err) { next(err) }
})

// ── FUNCIONÁRIOS ─────────────────────────────────────────────
router.get('/funcionarios', async (req, res, next) => {
    try {
        const [rows] = await db.query(
            `SELECT id_funcionario, nome, email, perfil, status, criado_em
       FROM funcionarios ORDER BY nome`
        )
        res.json(rows)
    } catch (err) { next(err) }
})

router.post('/funcionarios', somenteSuperadmin, async (req, res, next) => {
    const { nome, email, senha, perfil } = req.body
    if (!nome || !email || !senha || !perfil) {
        return res.status(400).json({ erro: 'Todos os campos são obrigatórios' })
    }
    const perfisValidos = ['refeicao', 'direcao']
    if (!perfisValidos.includes(perfil)) {
        return res.status(400).json({ erro: 'Perfil inválido. Use: refeicao ou direcao' })
    }
    try {
        const [existe] = await db.query(
            'SELECT id_funcionario FROM funcionarios WHERE email = ?', [email]
        )
        if (existe.length > 0) {
            return res.status(400).json({ erro: 'Email já cadastrado' })
        }
        const senha_hash = await bcrypt.hash(senha, 10)
        const [result] = await db.query(
            `INSERT INTO funcionarios (id_escola, nome, email, senha_hash, perfil)
       VALUES (1, ?, ?, ?, ?)`,
            [nome, email, senha_hash, perfil]
        )
        res.status(201).json({ mensagem: 'Funcionário criado com sucesso', id: result.insertId })
    } catch (err) { next(err) }
})

router.put('/funcionarios/:id', somenteSuperadmin, async (req, res, next) => {
    const { perfil, status } = req.body
    try {
        await db.query(
            'UPDATE funcionarios SET perfil = ?, status = ? WHERE id_funcionario = ?',
            [perfil, status, req.params.id]
        )
        res.json({ mensagem: 'Funcionário atualizado' })
    } catch (err) { next(err) }
})

// ── PRATOS ───────────────────────────────────────────────────
router.get('/pratos', async (req, res, next) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM pratos WHERE id_escola = 1 ORDER BY nome'
        )
        res.json(rows)
    } catch (err) { next(err) }
})

router.post('/pratos', async (req, res, next) => {
    const { nome, descricao, categoria, imagem_url } = req.body
    if (!nome) return res.status(400).json({ erro: 'Nome do prato é obrigatório' })
    try {
        const [result] = await db.query(
            'INSERT INTO pratos (id_escola, nome, descricao, categoria, imagem_url) VALUES (1, ?, ?, ?, ?)',
            [nome, descricao || '', categoria || '', imagem_url || null]
        )
        res.status(201).json({ mensagem: 'Prato criado', id: result.insertId })
    } catch (err) {
        // uq_prato_nome_escola: já existe um prato com esse nome nessa escola
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ erro: 'Já existe um prato com esse nome' })
        }
        next(err)
    }
})

router.put('/pratos/:id', async (req, res, next) => {
    const { nome, descricao, categoria, ativo, imagem_url } = req.body
    try {
        await db.query(
            'UPDATE pratos SET nome = ?, descricao = ?, categoria = ?, ativo = ?, imagem_url = ? WHERE id_prato = ? AND id_escola = 1',
            [nome, descricao, categoria, ativo ?? 1, imagem_url || null, req.params.id]
        )
        res.json({ mensagem: 'Prato atualizado' })
    } catch (err) { next(err) }
})

router.delete('/pratos/:id', async (req, res, next) => {
    try {
        await db.query('DELETE FROM pratos WHERE id_prato = ? AND id_escola = 1', [req.params.id])
        res.json({ mensagem: 'Prato removido' })
    } catch (err) {
        // Prato já usado em algum cardápio (FK em cardapio_pratos) — não dá pra excluir
        if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_ROW_IS_REFERENCED') {
            return res.status(400).json({ erro: 'Esse prato já foi usado em cardápios e não pode ser excluído. Desative-o em vez de excluir.' })
        }
        next(err)
    }
})

// ── CARDÁPIOS (gestão pelo refeitório) ───────────────────────
router.get('/cardapios', async (req, res, next) => {
    const { data, mes } = req.query
    try {
        let query = `
      SELECT c.id_cardapio, c.refeicao, c.data_cardapio, c.criado_em,
             f.nome AS criado_por_nome,
             GROUP_CONCAT(p.nome ORDER BY p.nome SEPARATOR ', ') AS pratos
      FROM cardapios c
      JOIN funcionarios f ON f.id_funcionario = c.criado_por
      LEFT JOIN cardapio_pratos cp ON cp.id_cardapio = c.id_cardapio
      LEFT JOIN pratos p ON p.id_prato = cp.id_prato
      WHERE c.id_escola = 1`

        const params = []
        if (data) {
            query += ' AND c.data_cardapio = ?'
            params.push(data)
        } else if (mes) {
            // mes no formato AAAA-MM — usado pelo calendário do front
            if (!/^\d{4}-\d{2}$/.test(mes)) {
                return res.status(400).json({ erro: 'Formato de mês inválido. Use AAAA-MM' })
            }
            query += " AND DATE_FORMAT(c.data_cardapio, '%Y-%m') = ?"
            params.push(mes)
        } else {
            query += ' AND c.data_cardapio >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)'
        }

        query += ' GROUP BY c.id_cardapio ORDER BY c.data_cardapio DESC, c.refeicao'

        const [rows] = await db.query(query, params)
        res.json(rows)
    } catch (err) { next(err) }
})

// GET /admin/cardapios/:id — detalhe com os ids dos pratos vinculados
// (usado para pré-preencher o formulário de edição no front)
router.get('/cardapios/:id', async (req, res, next) => {
    try {
        const [cardapioRows] = await db.query(
            `SELECT id_cardapio, refeicao, data_cardapio FROM cardapios
       WHERE id_cardapio = ? AND id_escola = 1`,
            [req.params.id]
        )
        if (cardapioRows.length === 0) {
            return res.status(404).json({ erro: 'Cardápio não encontrado' })
        }
        const [pratosRows] = await db.query(
            `SELECT p.id_prato, p.nome FROM cardapio_pratos cp
       JOIN pratos p ON p.id_prato = cp.id_prato
       WHERE cp.id_cardapio = ? ORDER BY p.nome`,
            [req.params.id]
        )
        res.json({ ...cardapioRows[0], pratos: pratosRows })
    } catch (err) { next(err) }
})

router.post('/cardapios', async (req, res, next) => {
    const perfisPermitidos = ['refeicao', 'superadmin']
    if (!perfisPermitidos.includes(req.usuario.perfil)) {
        return res.status(403).json({ erro: 'Só o refeitório ou superadmin podem criar cardápios' })
    }

    const { data_cardapio, refeicao, id_pratos } = req.body
    if (!data_cardapio || !refeicao || !Array.isArray(id_pratos) || id_pratos.length === 0) {
        return res.status(400).json({ erro: 'data_cardapio, refeicao e id_pratos são obrigatórios' })
    }

    const refeicoesValidas = ['Café da manhã', 'Almoço', 'Lanche']
    if (!refeicoesValidas.includes(refeicao)) {
        return res.status(400).json({ erro: 'Refeição inválida' })
    }

    try {
        // Verifica se já existe cardápio para esse dia/refeição
        const [existe] = await db.query(
            'SELECT id_cardapio FROM cardapios WHERE id_escola = 1 AND data_cardapio = ? AND refeicao = ?',
            [data_cardapio, refeicao]
        )
        if (existe.length > 0) {
            return res.status(400).json({ erro: `Já existe um cardápio de ${refeicao} para essa data` })
        }

        const [result] = await db.query(
            'INSERT INTO cardapios (id_escola, data_cardapio, refeicao, criado_por) VALUES (1, ?, ?, ?)',
            [data_cardapio, refeicao, req.usuario.id]
        )

        const id_cardapio = result.insertId
        const vinculos = id_pratos.map(id => [id_cardapio, id])
        await db.query('INSERT INTO cardapio_pratos (id_cardapio, id_prato) VALUES ?', [vinculos])

        res.status(201).json({ mensagem: 'Cardápio criado com sucesso', id_cardapio })
    } catch (err) { next(err) }
})

router.put('/cardapios/:id', async (req, res, next) => {
    const perfisPermitidos = ['refeicao', 'superadmin']
    if (!perfisPermitidos.includes(req.usuario.perfil)) {
        return res.status(403).json({ erro: 'Sem permissão' })
    }

    const { id_pratos } = req.body
    if (!Array.isArray(id_pratos) || id_pratos.length === 0) {
        return res.status(400).json({ erro: 'id_pratos é obrigatório' })
    }

    try {
        // Apaga os pratos antigos e insere os novos
        await db.query('DELETE FROM cardapio_pratos WHERE id_cardapio = ?', [req.params.id])
        const vinculos = id_pratos.map(id => [Number(req.params.id), id])
        await db.query('INSERT INTO cardapio_pratos (id_cardapio, id_prato) VALUES ?', [vinculos])

        res.json({ mensagem: 'Cardápio atualizado' })
    } catch (err) { next(err) }
})

router.delete('/cardapios/:id', async (req, res, next) => {
    const perfisPermitidos = ['refeicao', 'superadmin']
    if (!perfisPermitidos.includes(req.usuario.perfil)) {
        return res.status(403).json({ erro: 'Sem permissão' })
    }
    try {
        await db.query('DELETE FROM cardapios WHERE id_cardapio = ? AND id_escola = 1', [req.params.id])
        res.json({ mensagem: 'Cardápio removido' })
    } catch (err) { next(err) }
})

// ── COMENTÁRIOS ADMIN (leitura + moderação por data) ─────────
router.get('/comentarios', async (req, res, next) => {
    const { data, status } = req.query
    try {
        let query = `
      SELECT c.id_comentario, c.mensagem, c.tipo, c.status, c.score,
             c.criado_em, c.editado_em, a.nome AS autor,
             cd.data_cardapio
      FROM comentarios c
      JOIN alunos a ON a.id_aluno = c.id_aluno
      JOIN cardapios cd ON cd.id_cardapio = c.id_cardapio
      WHERE cd.id_escola = 1`

        const params = []
        if (data) { query += ' AND cd.data_cardapio = ?'; params.push(data) }
        if (status) { query += ' AND c.status = ?'; params.push(status) }

        query += ' ORDER BY c.criado_em DESC LIMIT 100'

        const [rows] = await db.query(query, params)
        res.json(rows)
    } catch (err) { next(err) }
})

// ── LOG DE MODERAÇÃO (somente superadmin) ────────────────────
router.get('/moderacao/log', somenteSuperadmin, async (req, res, next) => {
    try {
        const [rows] = await db.query(
            `SELECT cm.id_moderacao, cm.acao, cm.motivo, cm.feito_em,
              f.nome AS feito_por, c.mensagem AS comentario_texto,
              a.nome AS autor_comentario
       FROM comentario_moderacoes cm
       JOIN funcionarios f ON f.id_funcionario = cm.id_funcionario
       JOIN comentarios c ON c.id_comentario = cm.id_comentario
       JOIN alunos a ON a.id_aluno = c.id_aluno
       ORDER BY cm.feito_em DESC LIMIT 100`
        )
        res.json(rows)
    } catch (err) { next(err) }
})

// ── AVISOS ────────────────────────────────────────────────────
router.get('/avisos', async (req, res, next) => {
    try {
        const [rows] = await db.query(
            `SELECT av.*, f.nome AS publicado_por_nome
       FROM avisos av JOIN funcionarios f ON f.id_funcionario = av.publicado_por
       WHERE av.id_escola = 1 ORDER BY av.publicado_em DESC`
        )
        res.json(rows)
    } catch (err) { next(err) }
})

router.post('/avisos', async (req, res, next) => {
    const perfisPermitidos = ['direcao', 'superadmin']
    if (!perfisPermitidos.includes(req.usuario.perfil)) {
        return res.status(403).json({ erro: 'Só a direção ou superadmin podem publicar avisos' })
    }
    const { titulo, mensagem, valido_ate } = req.body
    if (!titulo || !mensagem) {
        return res.status(400).json({ erro: 'Título e mensagem são obrigatórios' })
    }
    try {
        const [result] = await db.query(
            `INSERT INTO avisos (id_escola, titulo, mensagem, publicado_por, valido_ate)
       VALUES (1, ?, ?, ?, ?)`,
            [titulo, mensagem, req.usuario.id, valido_ate || null]
        )
        res.status(201).json({ mensagem: 'Aviso publicado', id: result.insertId })
    } catch (err) { next(err) }
})

router.patch('/avisos/:id/status', async (req, res, next) => {
    const { status } = req.body
    if (!['ativo', 'inativo'].includes(status)) {
        return res.status(400).json({ erro: 'Status deve ser ativo ou inativo' })
    }
    try {
        await db.query(
            'UPDATE avisos SET status = ? WHERE id_aviso = ? AND id_escola = 1',
            [status, req.params.id]
        )
        res.json({ mensagem: 'Status do aviso atualizado' })
    } catch (err) { next(err) }
})

// ── PERFIL DO FUNCIONÁRIO logado ─────────────────────────────
router.get('/me', async (req, res, next) => {
    try {
        const [rows] = await db.query(
            'SELECT id_funcionario, nome, email, perfil FROM funcionarios WHERE id_funcionario = ?',
            [req.usuario.id]
        )
        if (rows.length === 0) return res.status(404).json({ erro: 'Funcionário não encontrado' })
        res.json(rows[0])
    } catch (err) { next(err) }
})

module.exports = router