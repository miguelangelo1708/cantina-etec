# Cantina ETEC — Sistema Web para Divulgação do Cardápio Escolar

Projeto acadêmico desenvolvido em equipe como Trabalho de Conclusão de Curso na ETEC Parque da Juventude. A proposta é centralizar a consulta ao cardápio escolar e oferecer recursos de interação e administração.

## Funcionalidades identificadas no código recebido

- Cadastro, confirmação de e-mail, login e recuperação de conta.
- Consulta ao cardápio do dia e por data.
- Avaliações e comentários relacionados aos cardápios.
- Edição, exclusão e moderação de comentários, com consulta ao histórico de edições e moderações.
- Publicação e consulta de avisos.
- Gestão administrativa de alunos, funcionários, pratos, cardápios e avisos.
- Gestão de perfil e preferências de refeições.
- Upload de imagens por integração com Cloudinary.
- Envio de mensagens por e-mail usando Nodemailer.

## Tecnologias e bibliotecas

**Backend:** Node.js, Express 4, MySQL2, JSON Web Token, bcryptjs, Zod, Multer, Cloudinary, Nodemailer, Helmet, CORS, express-rate-limit e leo-profanity.

**Frontend (estrutura parcial presente no pacote):** React 18, React DOM, TypeScript, Vite, Tailwind CSS, Motion e Lucide React.

## Estrutura do repositório

```text
backend/
  config/
  controllers/
  middleware/
  routes/
  services/
  utils/
  validations/
  index.js
  db.js
  package.json
  .env.example
  migracao_*.sql
front/login/
  index.html
  package.json
  vite.config.ts
  tsconfig*.json
```

## Apresentação do frontend no TCC e estado do código publicado

Durante a apresentação do Trabalho de Conclusão de Curso, o frontend foi utilizado como recurso de exibição da proposta visual e dos fluxos planejados para o sistema. Seu papel nessa etapa foi apoiar a demonstração do conceito da aplicação, e não comprovar, por si só, que todos os fluxos estavam integrados e operacionais.

Neste snapshot publicado no GitHub, a pasta `front/login` contém os arquivos iniciais de configuração do projeto React/Vite, mas não inclui os componentes e arquivos de implementação em `src/` (por exemplo, o `src/main.tsx` referenciado pelo `index.html`). Assim, o repositório documenta a estrutura inicial do frontend e o uso do recurso visual na apresentação do TCC, mas não disponibiliza uma interface completa e integrada ao backend.

O backend, por sua vez, contém módulos, serviços e rotas implementados para as funcionalidades descritas neste README. A presença de código no backend não significa que todos os fluxos tenham sido integrados ao frontend ou validados de ponta a ponta.

O pacote também não contém o dump/schema SQL completo do banco; estão presentes três scripts de migração (`migracao_email_verificado.sql`, `migracao_foto_perfil.sql` e `migracao_imagem_pratos.sql`). As migrações dependem da estrutura-base correspondente.

## Configuração do backend

1. Instale uma versão compatível do Node.js e configure um servidor MySQL.
2. Entre na pasta `backend/` e instale as dependências:

   ```bash
   npm install
   ```

3. Copie `backend/.env.example` para `backend/.env` e preencha os valores localmente.
4. Prepare o banco com o schema-base correspondente ao projeto e aplique as migrações necessárias. O schema-base não está incluído neste pacote.
5. Inicie o servidor:

   ```bash
   npm run dev
   ```

A API usa a porta `3000` por padrão (ou a porta definida em `PORT`). Serviços de e-mail e upload dependem de credenciais externas válidas.

## Segurança

- Não versione `.env`, senhas, tokens, chaves ou dados reais de usuários.
- Use `.env.example` somente com valores fictícios.
- Mantenha `EMAIL_TLS_INSEGURO=false`; não desative a validação de certificados TLS em produção.
- Antes de qualquer implantação pública, revise CORS, URLs de confirmação/recuperação que atualmente apontam para `localhost` e as configurações dos serviços externos.

## Observação

Este é um projeto acadêmico. A presença dos módulos no código não equivale, por si só, à comprovação de que todos os fluxos foram integrados e validados em produção.
