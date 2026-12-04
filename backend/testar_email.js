/**
 * testar_email.js
 * Testa o envio de email isoladamente, sem precisar passar
 * pelo fluxo completo de cadastro. Mostra o erro exato do
 * Nodemailer/Gmail caso algo esteja errado na configuração.
 *
 * COMO USAR:
 *   1. Coloque este arquivo na raiz do backend (onde está o .env)
 *   2. Rode: node testar_email.js seuemail@gmail.com
 *      (use um email que você possa checar a caixa de entrada)
 *   3. Veja a mensagem de erro detalhada, se houver
 */

require('dotenv').config()
const { enviarEmailConfirmacao } = require('./services/emailService')

const emailTeste = process.argv[2]

if (!emailTeste) {
    console.log('Uso: node testar_email.js seuemail@gmail.com')
    process.exit(1)
}

console.log('Configuração atual:')
console.log('EMAIL_USER:', process.env.EMAIL_USER)
console.log('EMAIL_PASS definido:', process.env.EMAIL_PASS ? 'sim (' + process.env.EMAIL_PASS.length + ' caracteres)' : 'NÃO — está vazio!')
console.log('')
console.log('Enviando email de teste para', emailTeste, '...\n')

enviarEmailConfirmacao(emailTeste, 'token-de-teste-123')
    .then(() => {
        console.log('✅ Email enviado com sucesso!')
        console.log('Verifique a caixa de entrada (e a pasta de spam) de', emailTeste)
    })
    .catch(err => {
        console.error('❌ Falha ao enviar email:')
        console.error(err.message)
        console.error('\nCódigo do erro:', err.code || '(não informado)')
    })