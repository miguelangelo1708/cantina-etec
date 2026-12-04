/**
 * gerar_hash_senha.js
 * Utilitário para gerar um hash bcrypt de uma senha escolhida por você.
 * Usado para ativar a conta do superadmin (criada no script SQL inicial
 * com um hash placeholder que precisa ser substituído).
 *
 * COMO USAR:
 *   1. Coloque este arquivo na raiz do seu projeto backend
 *      (mesma pasta onde está o package.json, para usar o bcrypt
 *      que já está instalado em node_modules).
 *   2. No terminal, rode:
 *        node gerar_hash_senha.js SuaSenhaForte123
 *   3. Copie o hash que aparecer no terminal.
 *   4. Use esse hash no UPDATE explicado na conversa.
 *   5. Depois de usar, pode apagar este arquivo — ele não faz
 *      parte do funcionamento do sistema.
 */

const bcrypt = require('bcryptjs')

const senha = process.argv[2]

if (!senha) {
    console.log('Uso: node gerar_hash_senha.js SuaSenhaAqui')
    process.exit(1)
}

bcrypt.hash(senha, 10).then(hash => {
    console.log('\nSenha original:', senha)
    console.log('Hash gerado:   ', hash)
    console.log('\nCopie o hash acima para usar no UPDATE do banco.\n')
})