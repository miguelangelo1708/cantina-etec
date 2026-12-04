/**
 * routes/auth.js
 * Rotas de autenticação: cadastro, login e confirmação de email.
 * Funcionários não se autocadastram — suas contas são criadas
 * pelo superadmin no painel administrativo.
 */

const express = require('express')
const router = express.Router()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const crypto = require('crypto')
const rateLimit = require('express-rate-limit')
const db = require('../db')
const { enviarEmailConfirmacao, enviarEmailRecuperacao } = require('../services/emailService')

// Limita tentativas de LOGIN por IP — protege contra força bruta de senha.
// Aplicado só nesta rota (não no router inteiro), para não afetar
// cadastro, confirmação de email ou recuperação de senha.
const limiteLogin = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { erro: 'Muitas tentativas de login. Aguarde 15 minutos.' },
})

// ── Registro de acesso (log_acesso) ───────────────────────────
// Chamado após login bem-sucedido. Nunca deve derrubar o login —
// por isso os erros aqui só vão pro console, nunca pro `next(err)`.
async function registrarAcesso(id_usuario, tipo_usuario, req) {
  try {
    const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress || null
    await db.query(
      'INSERT INTO log_acesso (id_usuario, tipo_usuario, ip) VALUES (?, ?, ?)',
      [id_usuario, tipo_usuario, ip]
    )
  } catch (err) {
    console.error('[LOG_ACESSO] Falha ao registrar acesso:', err.message)
  }
}

// ── POST /cadastro ────────────────────────────────────────────
router.post('/cadastro', async (req, res, next) => {
  const { nome, email, senha, data_nascimento, curso, ano, periodo, refeicoes } = req.body

  // Valida email institucional — único domínio aceito
  if (!email || !email.endsWith('@aluno.cps.sp.gov.br')) {
    return res.status(400).json({ erro: 'Use seu email institucional (@aluno.cps.sp.gov.br)' })
  }

  if (!nome || !senha || !data_nascimento || !curso || !ano || !periodo) {
    return res.status(400).json({ erro: 'Todos os campos são obrigatórios' })
  }

  // Refeições: array com pelo menos uma opção válida
  const opcoesValidas = ['Café da manhã', 'Almoço', 'Lanche']
  if (!Array.isArray(refeicoes) || refeicoes.length === 0) {
    return res.status(400).json({ erro: 'Informe pelo menos uma refeição que você consome' })
  }
  const refeicaoInvalida = refeicoes.find(r => !opcoesValidas.includes(r))
  if (refeicaoInvalida) {
    return res.status(400).json({ erro: `Refeição inválida: ${refeicaoInvalida}` })
  }

  try {
    // Verifica se email já está cadastrado
    const [existe] = await db.query(
      'SELECT id_aluno FROM alunos WHERE email = ?', [email]
    )
    if (existe.length > 0) {
      return res.status(400).json({ erro: 'Email já cadastrado' })
    }

    const senha_hash = await bcrypt.hash(senha, 10)

    // Insere o aluno (id_escola 1 = ETEC Parque da Juventude)
    const [result] = await db.query(
      `INSERT INTO alunos
         (id_escola, nome, email, data_nascimento, curso, ano, periodo, senha_hash)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?)`,
      [nome, email, data_nascimento, curso, ano, periodo, senha_hash]
    )

    const id_aluno = result.insertId

    // Registra as refeições consumidas
    const valoresRefeicoes = refeicoes.map(tipo => [id_aluno, tipo])
    await db.query(
      'INSERT INTO aluno_refeicoes (id_aluno, tipo) VALUES ?',
      [valoresRefeicoes]
    )

    // ── Envio do email de confirmação ──────────────────────────
    // O token é um JWT de curta duração (1 dia) que carrega o id
    // do aluno e um "tipo" — isso evita precisar de uma tabela só
    // para guardar tokens: o próprio token já se autovalida.
    const tokenConfirmacao = jwt.sign(
      { id: id_aluno, tipo: 'confirmacao_email' },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    )

    try {
      await enviarEmailConfirmacao(email, tokenConfirmacao)
    } catch (erroEmail) {
      // Não bloqueia o cadastro se o email falhar — só registra no log.
      // Causas comuns: EMAIL_USER/EMAIL_PASS não configurados no .env.
      console.error('Falha ao enviar email de confirmação:', erroEmail.message)
    }

    res.status(201).json({
      mensagem: 'Cadastro realizado com sucesso! Verifique seu email para confirmar a conta.',
    })
  } catch (err) {
    next(err)
  }
})

// ── GET /confirmar — confirmação de email via link ────────────
router.get('/confirmar', async (req, res) => {
  const { token } = req.query

  if (!token) {
    return res.status(400).send('Token não informado.')
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)

    if (payload.tipo !== 'confirmacao_email') {
      return res.status(400).send('Token inválido para esta operação.')
    }

    await db.query(
      'UPDATE alunos SET email_verificado = 1 WHERE id_aluno = ?',
      [payload.id]
    )

    // Resposta simples em HTML — quem clica no link vê isso no navegador
    res.send(`
      <div style="font-family: Arial, sans-serif; text-align:center; padding: 60px 20px;">
        <h2 style="color:#1D9E75;">Email confirmado com sucesso!</h2>
        <p>Sua conta já está ativa. Você já pode fazer login normalmente.</p>
      </div>
    `)
  } catch (erro) {
    // Log detalhado para diagnóstico — erro.name diz exatamente o motivo:
    // TokenExpiredError (token realmente expirou),
    // JsonWebTokenError: invalid signature (JWT_SECRET diferente do usado
    // para assinar o token — comum ao trocar de ambiente/máquina),
    // JsonWebTokenError: jwt malformed (link cortado/quebrado pelo cliente de email).
    console.error('[CONFIRMAR EMAIL] Erro:', erro.name, '-', erro.message)

    res.status(400).send(`
      <div style="font-family: Arial, sans-serif; text-align:center; padding: 60px 20px;">
        <h2 style="color:#A32D2D;">Link inválido ou expirado</h2>
        <p>Solicite um novo cadastro ou entre em contato com a administração.</p>
      </div>
    `)
  }
})

// ── POST /login ───────────────────────────────────────────────
router.post('/login', limiteLogin, async (req, res, next) => {
  const { email, senha } = req.body

  if (!email || !senha) {
    return res.status(400).json({ erro: 'Email e senha são obrigatórios' })
  }

  try {
    // Tenta localizar como aluno primeiro
    const [alunoRows] = await db.query(
      'SELECT * FROM alunos WHERE email = ? AND status = 1', [email]
    )

    if (alunoRows.length > 0) {
      const aluno = alunoRows[0]
      const senhaCorreta = await bcrypt.compare(senha, aluno.senha_hash)

      // Mensagem igual para email e senha inválidos — boa prática de segurança
      if (!senhaCorreta) {
        return res.status(401).json({ erro: 'Email ou senha inválidos' })
      }

      // Só depois de validar a senha checamos a confirmação de email —
      // assim não revelamos se o email existe/está confirmado para
      // quem não sabe a senha correta.
      if (!aluno.email_verificado) {
        return res.status(403).json({
          erro: 'Confirme seu email antes de entrar. Verifique sua caixa de entrada (e o spam).',
        })
      }

      const token = jwt.sign(
        { id: aluno.id_aluno, nome: aluno.nome, email: aluno.email, perfil: 'aluno' },
        process.env.JWT_SECRET,
        { expiresIn: '8h' }
      )

      await registrarAcesso(aluno.id_aluno, 'aluno', req)

      return res.json({ token, nome: aluno.nome, perfil: 'aluno' })
    }

    // Tenta localizar como funcionário
    const [funcRows] = await db.query(
      'SELECT * FROM funcionarios WHERE email = ? AND status = 1', [email]
    )

    if (funcRows.length > 0) {
      const func = funcRows[0]
      const senhaCorreta = await bcrypt.compare(senha, func.senha_hash)

      if (!senhaCorreta) {
        return res.status(401).json({ erro: 'Email ou senha inválidos' })
      }

      const token = jwt.sign(
        { id: func.id_funcionario, nome: func.nome, email: func.email, perfil: func.perfil },
        process.env.JWT_SECRET,
        { expiresIn: '8h' }
      )

      await registrarAcesso(func.id_funcionario, func.perfil, req)

      return res.json({ token, nome: func.nome, perfil: func.perfil })
    }

    // Nenhum usuário encontrado
    return res.status(401).json({ erro: 'Email ou senha inválidos' })
  } catch (err) {
    next(err)
  }
})

// ── POST /recuperar-senha — solicita o link de redefinição ────
router.post('/recuperar-senha', async (req, res, next) => {
  const { email } = req.body

  if (!email) {
    return res.status(400).json({ erro: 'Email é obrigatório' })
  }

  try {
    const [alunoRows] = await db.query(
      'SELECT id_aluno FROM alunos WHERE email = ? AND status = 1', [email]
    )

    // Só gera token e envia email se o aluno existir — mas a resposta
    // é sempre a mesma, para não revelar quais emails estão cadastrados.
    if (alunoRows.length > 0) {
      const id_aluno = alunoRows[0].id_aluno

      // Token aleatório (não é JWT): fica salvo no banco para poder
      // ser invalidado (`usado = 1`) depois de uma única utilização.
      const token = crypto.randomBytes(32).toString('hex')
      const validade = new Date(Date.now() + 60 * 60 * 1000) // expira em 1h

      await db.query(
        'INSERT INTO recuperacao_conta (id_aluno, token, validade) VALUES (?, ?, ?)',
        [id_aluno, token, validade]
      )

      try {
        await enviarEmailRecuperacao(email, token)
      } catch (erroEmail) {
        console.error('Falha ao enviar email de recuperação:', erroEmail.message)
      }
    }

    res.json({
      mensagem: 'Se esse email estiver cadastrado, você receberá as instruções de recuperação em instantes.',
    })
  } catch (err) {
    next(err)
  }
})

// ── GET /redefinir-senha — página com o formulário de nova senha ──
// Quem clica no link do email cai aqui. É uma página HTML simples
// (mesmo padrão da rota /confirmar), pois o front React ainda não
// tem uma tela própria para essa etapa.
router.get('/redefinir-senha', async (req, res) => {
  const { token } = req.query

  if (!token) {
    return res.status(400).send(paginaErro('Link inválido.'))
  }

  try {
    const [rows] = await db.query(
      'SELECT id_recuperacao FROM recuperacao_conta WHERE token = ? AND usado = 0 AND validade > NOW()',
      [token]
    )

    if (rows.length === 0) {
      return res.status(400).send(paginaErro('Link inválido ou expirado. Solicite uma nova recuperação de senha.'))
    }

    res.send(paginaFormulario(token))
  } catch (erro) {
    res.status(500).send(paginaErro('Erro ao processar o link.'))
  }
})

// ── POST /redefinir-senha — processa a nova senha ─────────────
// Chamada pelo JavaScript inline da página acima (fetch), não pelo front React.
router.post('/redefinir-senha', async (req, res) => {
  const { token, novaSenha } = req.body

  if (!token || !novaSenha) {
    return res.status(400).json({ erro: 'Token e nova senha são obrigatórios' })
  }
  if (novaSenha.length < 6) {
    return res.status(400).json({ erro: 'A senha deve ter pelo menos 6 caracteres' })
  }

  try {
    const [rows] = await db.query(
      'SELECT id_recuperacao, id_aluno FROM recuperacao_conta WHERE token = ? AND usado = 0 AND validade > NOW()',
      [token]
    )

    if (rows.length === 0) {
      return res.status(400).json({ erro: 'Link inválido ou expirado' })
    }

    const { id_recuperacao, id_aluno } = rows[0]
    const senha_hash = await bcrypt.hash(novaSenha, 10)

    await db.query('UPDATE alunos SET senha_hash = ? WHERE id_aluno = ?', [senha_hash, id_aluno])
    await db.query('UPDATE recuperacao_conta SET usado = 1 WHERE id_recuperacao = ?', [id_recuperacao])

    res.json({ mensagem: 'Senha redefinida com sucesso. Você já pode fazer login com a nova senha.' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ erro: 'Erro ao redefinir senha' })
  }
})

// ── Helpers de HTML para as páginas de redefinição ────────────
function paginaErro(mensagem) {
  return `
    <div style="font-family: Arial, sans-serif; text-align:center; padding: 60px 20px;">
      <h2 style="color:#A32D2D;">${mensagem}</h2>
    </div>
  `
}

function paginaFormulario(token) {
  return `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8" />
      <title>Redefinir senha — Cantina ETEC</title>
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    </head>
    <body style="font-family: Arial, sans-serif; background:#f9fafb; margin:0; padding:40px 20px;">
      <div style="max-width:420px;margin:0 auto;background:#fff;border-radius:16px;padding:32px;box-shadow:0 2px 12px rgba(0,0,0,0.08);">
        <h2 style="color:#c2410c;margin-top:0;">Redefinir senha</h2>
        <p style="color:#555;font-size:14px;">Digite sua nova senha abaixo.</p>

        <form id="form-redefinir">
          <input type="hidden" id="token" value="${token}" />

          <label style="display:block;font-size:13px;color:#374151;margin-bottom:4px;">Nova senha</label>
          <input type="password" id="novaSenha" minlength="6" required
            style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #d1d5db;border-radius:8px;margin-bottom:16px;" />

          <label style="display:block;font-size:13px;color:#374151;margin-bottom:4px;">Confirmar nova senha</label>
          <input type="password" id="confirmarSenha" minlength="6" required
            style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #d1d5db;border-radius:8px;margin-bottom:16px;" />

          <div id="mensagem" style="font-size:13px;margin-bottom:12px;"></div>

          <button type="submit"
            style="width:100%;padding:12px;background:#c2410c;color:#fff;border:none;border-radius:8px;font-weight:bold;cursor:pointer;">
            Salvar nova senha
          </button>
        </form>
      </div>

      <script>
        document.getElementById('form-redefinir').addEventListener('submit', async function (e) {
          e.preventDefault()
          const token = document.getElementById('token').value
          const novaSenha = document.getElementById('novaSenha').value
          const confirmarSenha = document.getElementById('confirmarSenha').value
          const msg = document.getElementById('mensagem')

          if (novaSenha !== confirmarSenha) {
            msg.style.color = '#dc2626'
            msg.textContent = 'As senhas não coincidem.'
            return
          }

          try {
            const resp = await fetch('/redefinir-senha', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ token, novaSenha }),
            })
            const data = await resp.json()

            if (!resp.ok) {
              msg.style.color = '#dc2626'
              msg.textContent = data.erro || 'Erro ao redefinir senha.'
              return
            }

            document.getElementById('form-redefinir').style.display = 'none'
            msg.style.color = '#16a34a'
            msg.textContent = data.mensagem
          } catch (erro) {
            msg.style.color = '#dc2626'
            msg.textContent = 'Não foi possível conectar ao servidor.'
          }
        })
      </script>
    </body>
    </html>
  `
}

module.exports = router