const express = require('express')
const router  = express.Router()
const db      = require('../db')

// GET /cardapio/hoje — refeições do dia atual
router.get('/hoje', async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT c.id_cardapio, c.refeicao, c.data_cardapio,
                    p.nome, p.descricao, p.categoria
             FROM cardapios c
             JOIN cardapio_pratos cp ON cp.id_cardapio = c.id_cardapio
             JOIN pratos p           ON p.id_prato     = cp.id_prato
             WHERE c.data_cardapio = CURDATE()
               AND c.id_escola = 1
             ORDER BY c.refeicao, p.nome`
        )

        if (rows.length === 0) {
            return res.status(404).json({ mensagem: 'Nenhum cardápio cadastrado para hoje' })
        }

        res.json(rows)

    } catch (erro) {
        console.error(erro)
        res.status(500).json({ erro: 'Erro ao buscar cardápio de hoje' })
    }
})

// GET /cardapio/:data — refeições de um dia anterior (ex: /cardapio/2025-05-10)
router.get('/:data', async (req, res) => {
    const { data } = req.params

    // valida formato da data
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) {
        return res.status(400).json({ erro: 'Formato de data inválido. Use AAAA-MM-DD' })
    }

    try {
        const [rows] = await db.query(
            `SELECT c.id_cardapio, c.refeicao, c.data_cardapio,
                    p.nome, p.descricao, p.categoria
             FROM cardapios c
             JOIN cardapio_pratos cp ON cp.id_cardapio = c.id_cardapio
             JOIN pratos p           ON p.id_prato     = cp.id_prato
             WHERE c.data_cardapio = ?
               AND c.id_escola = 1
             ORDER BY c.refeicao, p.nome`,
            [data]
        )

        if (rows.length === 0) {
            return res.status(404).json({ mensagem: 'Nenhum cardápio encontrado para essa data' })
        }

        res.json(rows)

    } catch (erro) {
        console.error(erro)
        res.status(500).json({ erro: 'Erro ao buscar cardápio' })
    }
})

module.exports = router