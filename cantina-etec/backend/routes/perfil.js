/**
 * routes/perfil.js
 * Rota para o usuário logado consultar os próprios dados.
 *
 * Por que essa rota é necessária:
 * O frontend precisa saber quais refeições o aluno consome para
 * decidir se mostra ou esconde o campo de comentário. Essa
 * informação está na tabela aluno_refeicoes, mas o login não a
 * devolve — só devolve token, nome e perfil. Esta rota busca os
 * dados completos sempre que o frontend precisar.
 */

const express = require('express')
const router = express.Router()
const bcrypt = require('bcryptjs')
const db = require('../db')
const autenticar = require('../middleware/autenticar')
const middlewareUpload = require('../middleware/upload')
const { enviarImagem } = require('../services/uploadService')

// ── GET /perfil — dados do usuário logado ─────────────────────
router.get('/', autenticar, async (req, res, next) => {
    const { id, perfil } = req.usuario

    try {
        if (perfil === 'aluno') {
            const [alunoRows] = await db.query(
                `SELECT nome, email, curso, ano, periodo, data_nascimento, foto_url
         FROM alunos WHERE id_aluno = ?`,
                [id]
            )

            if (alunoRows.length === 0) {
                return res.status(404).json({ erro: 'Aluno não encontrado' })
            }

            // Busca as refeições que esse aluno consome
            const [refeicoesRows] = await db.query(
                'SELECT tipo FROM aluno_refeicoes WHERE id_aluno = ?',
                [id]
            )

            return res.json({
                ...alunoRows[0],
                perfil: 'aluno',
                refeicoes: refeicoesRows.map(r => r.tipo), // ex: ['Almoço', 'Lanche']
            })
        }

        // Funcionário (refeicao, direcao ou superadmin)
        const [funcRows] = await db.query(
            'SELECT nome, email, perfil FROM funcionarios WHERE id_funcionario = ?',
            [id]
        )

        if (funcRows.length === 0) {
            return res.status(404).json({ erro: 'Funcionário não encontrado' })
        }

        // Funcionários não têm restrição de refeições — sempre array vazio
        res.json({ ...funcRows[0], refeicoes: [] })
    } catch (err) {
        next(err)
    }
})

// ── PUT /perfil/refeicoes — aluno atualiza quais refeições consome ──
router.put('/refeicoes', autenticar, async (req, res, next) => {
    if (req.usuario.perfil !== 'aluno') {
        return res.status(403).json({ erro: 'Apenas alunos têm refeições configuráveis' })
    }

    const { refeicoes } = req.body
    const opcoesValidas = ['Café da manhã', 'Almoço', 'Lanche']

    if (!Array.isArray(refeicoes) || refeicoes.length === 0) {
        return res.status(400).json({ erro: 'Informe pelo menos uma refeição que você consome' })
    }
    const refeicaoInvalida = refeicoes.find(r => !opcoesValidas.includes(r))
    if (refeicaoInvalida) {
        return res.status(400).json({ erro: `Refeição inválida: ${refeicaoInvalida}` })
    }

    // Pega uma conexão dedicada do pool: begin/query/commit/rollback
    // precisam acontecer todos na MESMA conexão, o que não é garantido
    // se usarmos db.query() do pool diretamente (cada chamada pode
    // pegar uma conexão livre diferente).
    let conexao
    try {
        conexao = await db.getConnection()
        await conexao.beginTransaction()
        await conexao.query('DELETE FROM aluno_refeicoes WHERE id_aluno = ?', [req.usuario.id])
        const valores = refeicoes.map(tipo => [req.usuario.id, tipo])
        await conexao.query('INSERT INTO aluno_refeicoes (id_aluno, tipo) VALUES ?', [valores])
        await conexao.commit()
        res.json({ mensagem: 'Refeições atualizadas', refeicoes })
    } catch (err) {
        if (conexao) await conexao.rollback()
        next(err)
    } finally {
        if (conexao) conexao.release() // devolve a conexão ao pool — essencial, senão o pool "vaza" conexões
    }
})

// ── PUT /perfil/senha — aluno troca a própria senha ──────────────
router.put('/senha', autenticar, async (req, res, next) => {
    if (req.usuario.perfil !== 'aluno') {
        return res.status(403).json({ erro: 'Rota disponível apenas para alunos' })
    }

    const { senhaAtual, novaSenha } = req.body
    if (!senhaAtual || !novaSenha) {
        return res.status(400).json({ erro: 'Senha atual e nova senha são obrigatórias' })
    }
    if (novaSenha.length < 6) {
        return res.status(400).json({ erro: 'A nova senha deve ter pelo menos 6 caracteres' })
    }

    try {
        const [rows] = await db.query('SELECT senha_hash FROM alunos WHERE id_aluno = ?', [req.usuario.id])
        if (rows.length === 0) {
            return res.status(404).json({ erro: 'Aluno não encontrado' })
        }

        const senhaCorreta = await bcrypt.compare(senhaAtual, rows[0].senha_hash)
        if (!senhaCorreta) {
            return res.status(401).json({ erro: 'Senha atual incorreta' })
        }

        const novoHash = await bcrypt.hash(novaSenha, 10)
        await db.query('UPDATE alunos SET senha_hash = ? WHERE id_aluno = ?', [novoHash, req.usuario.id])
        res.json({ mensagem: 'Senha atualizada com sucesso' })
    } catch (err) {
        next(err)
    }
})

// ── POST /perfil/foto — aluno envia/troca a foto de perfil ───────
router.post('/foto', autenticar, middlewareUpload, async (req, res, next) => {
    if (req.usuario.perfil !== 'aluno') {
        return res.status(403).json({ erro: 'Rota disponível apenas para alunos' })
    }
    if (!req.file) {
        return res.status(400).json({ erro: 'Nenhuma imagem enviada' })
    }

    try {
        const url = await enviarImagem(req.file.buffer, 'cantina/perfis')
        await db.query('UPDATE alunos SET foto_url = ? WHERE id_aluno = ?', [url, req.usuario.id])
        res.json({ mensagem: 'Foto atualizada', foto_url: url })
    } catch (err) {
        next(err)
    }
})

module.exports = router