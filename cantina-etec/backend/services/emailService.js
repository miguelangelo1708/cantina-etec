/**
 * services/emailService.js
 * Envio de emails via Gmail usando Nodemailer.
 *
 * IMPORTANTE: EMAIL_USER e EMAIL_PASS devem estar preenchidos no
 * .env com uma conta Gmail real e uma senha de app (não a senha
 * normal da conta). Veja instruções em myaccount.google.com →
 * Segurança → Senhas de app.
 */

const nodemailer = require('nodemailer')
const dns = require('dns').promises

const SMTP_HOST = 'smtp.gmail.com'
const SMTP_PORT = 587

// Cache do IP resolvido — evita resolver DNS a cada email enviado.
let ipv4Cache = null

/**
 * Resolve o IPv4 real do smtp.gmail.com e cria o transporter apontando
 * para esse IP literal (em vez do hostname).
 *
 * Por quê: o Node.js (desde a v18/20) tenta IPv4 e IPv6 em paralelo
 * ("Happy Eyeballs") ao conectar por hostname. Em redes onde o IPv6
 * está mal configurado/bloqueado (comum em redes de escola/instituição),
 * isso causa ECONNREFUSED mesmo pedindo `family: 4` — porque a tentativa
 * de IPv6 ainda acontece internamente. Resolvendo o IP e conectando
 * direto nele, o Node não tem hostname para tentar em IPv6: só existe
 * o IPv4 literal que passamos.
 *
 * Usamos dns.lookup() (resolvedor do próprio sistema operacional,
 * igual ao que o navegador usa) em vez de dns.resolve4() (consulta
 * própria do Node direto a um servidor DNS, via a biblioteca c-ares) —
 * essa segunda costuma ser bloqueada em redes restritivas mesmo quando
 * a resolução normal do Windows funciona.
 */
async function criarTransporter() {
  if (!ipv4Cache) {
    const { address } = await dns.lookup(SMTP_HOST, { family: 4 })
    ipv4Cache = address
  }

  return nodemailer.createTransport({
    host: ipv4Cache,
    port: SMTP_PORT,
    secure: false,    // false = STARTTLS (correto para a porta 587)
    requireTLS: true, // exige upgrade para TLS antes de autenticar
    tls: {
      // Necessário porque estamos conectando pelo IP, não pelo hostname —
      // sem isso o certificado TLS do Gmail seria rejeitado (nome não bate
      // com o IP). O servername garante que a validação do certificado
      // continue acontecendo contra "smtp.gmail.com" normalmente.
      servername: SMTP_HOST,
      // ATENÇÃO — CONTORNO PARA DESENVOLVIMENTO LOCAL:
      // Se EMAIL_TLS_INSEGURO=true no .env, desativa a validação do
      // certificado TLS. Isso existe porque antivírus com "inspeção de
      // conexões HTTPS" (Kaspersky, Avast, ESET etc.) reescrevem o
      // certificado do Gmail pelo próprio certificado deles em QUALQUER
      // rede — o Node então vê um certificado "self-signed" e recusa.
      // Prefira sempre desativar a inspeção HTTPS do antivírus para
      // node.exe em vez de usar isto. NUNCA deixe EMAIL_TLS_INSEGURO=true
      // em um servidor de produção real (fora da sua máquina de
      // desenvolvimento/apresentação do TCC).
      rejectUnauthorized: process.env.EMAIL_TLS_INSEGURO === 'true' ? false : true,
    },
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  })
}

/**
 * Envia o email de confirmação de conta para o aluno recém-cadastrado.
 *
 * O link contém um token JWT de curta duração (1 dia) — não precisa
 * de tabela no banco para guardar o token, pois o próprio JWT já
 * carrega e valida a informação ao ser verificado depois.
 *
 * @param {string} email - Email do aluno que acabou de se cadastrar
 * @param {string} token - Token JWT gerado em routes/auth.js
 */
async function enviarEmailConfirmacao(email, token) {
  // ATENÇÃO: ajuste essa URL quando o backend for hospedado em produção
  const link = `http://localhost:3000/confirmar?token=${token}`

  const transporter = await criarTransporter()

  await transporter.sendMail({
    // O remetente precisa ser a mesma conta autenticada no EMAIL_USER,
    // senão o Gmail rejeita ou marca o email como suspeito.
    from: `"Cantina ETEC" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Confirme sua conta — Cantina ETEC',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color: #1D9E75;">Bem-vindo à Cantina ETEC!</h2>
        <p>Falta só um passo para ativar sua conta. Clique no botão abaixo para confirmar seu email:</p>
        <p style="text-align: center; margin: 24px 0;">
          <a href="${link}"
             style="background:#1D9E75;color:#fff;padding:12px 24px;
                    border-radius:8px;text-decoration:none;font-weight:bold;">
            Confirmar minha conta
          </a>
        </p>
        <p style="color:#666;font-size:13px;">
          Se você não criou essa conta, pode ignorar este email.
          Este link expira em 24 horas.
        </p>
      </div>
    `,
  })
}

/**
 * Envia o email de recuperação de senha.
 *
 * Diferente da confirmação de conta, aqui o token NÃO é um JWT —
 * é uma string aleatória gravada na tabela `recuperacao_conta`,
 * junto com uma validade e uma flag `usado`. Isso permite invalidar
 * o token depois de usado uma vez (um JWT sozinho não daria pra
 * "cancelar" antes da expiração).
 *
 * @param {string} email - Email do aluno que pediu a recuperação
 * @param {string} token - Token aleatório gerado em routes/auth.js
 */
async function enviarEmailRecuperacao(email, token) {
  // ATENÇÃO: ajuste essa URL quando o backend for hospedado em produção
  const link = `http://localhost:3000/redefinir-senha?token=${token}`

  const transporter = await criarTransporter()

  await transporter.sendMail({
    from: `"Cantina ETEC" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Recuperação de senha — Cantina ETEC',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color: #1D9E75;">Recuperação de senha</h2>
        <p>Recebemos um pedido para redefinir a senha da sua conta. Clique no botão abaixo para escolher uma nova senha:</p>
        <p style="text-align: center; margin: 24px 0;">
          <a href="${link}"
             style="background:#1D9E75;color:#fff;padding:12px 24px;
                    border-radius:8px;text-decoration:none;font-weight:bold;">
            Redefinir minha senha
          </a>
        </p>
        <p style="color:#666;font-size:13px;">
          Se você não pediu essa recuperação, pode ignorar este email — sua senha continua a mesma.
          Este link expira em 1 hora e só pode ser usado uma vez.
        </p>
      </div>
    `,
  })
}

module.exports = { enviarEmailConfirmacao, enviarEmailRecuperacao }