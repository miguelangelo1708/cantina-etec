# Cantina ETEC — Sistema Web de Divulgação e Gerenciamento do Cardápio Escolar

Sistema web desenvolvido como Trabalho de Conclusão de Curso (TCC), em equipe, na **ETEC Parque da Juventude**. O projeto tem como objetivo facilitar a consulta ao cardápio escolar e oferecer ferramentas de interação entre alunos, funcionários e administração da cantina.

A aplicação reúne uma interface desenvolvida em React e uma API em Node.js, organizada em módulos para autenticação, gerenciamento de cardápios, avaliações, comentários e administração.

## Sobre o projeto

A Cantina ETEC foi idealizada para centralizar informações sobre as refeições oferecidas pela escola, permitindo que os alunos consultem os cardápios e interajam com a comunidade escolar.

O sistema também contempla uma área administrativa para gerenciamento de usuários, pratos, cardápios, avisos e comentários.

## Funcionalidades

### Área do aluno
- Cadastro e autenticação de usuários.
- Confirmação de endereço de e-mail.
- Recuperação de conta e senha.
- Consulta aos cardápios e refeições.
- Perfil do aluno e preferências de refeição.
- Avaliações e comentários sobre as refeições.
- Histórico de interações.

### Área da cantina
- Painel de gerenciamento da cantina.
- Gerenciamento de pratos e cardápios.
- Organização das refeições por data.
- Calendário de cardápios.
- Visualização e gerenciamento de comentários.

### Administração
- Painel administrativo.
- Gerenciamento de alunos e funcionários.
- Gerenciamento de pratos e cardápios.
- Publicação e gerenciamento de avisos.
- Moderação de comentários.
- Histórico de ações de moderação.

### Segurança e serviços
- Autenticação baseada em JWT.
- Criptografia de senhas com bcryptjs.
- Validação de dados com Zod.
- Proteção e limitação de requisições.
- Upload de imagens com Multer e Cloudinary.
- Envio de e-mails com Nodemailer.

*As funcionalidades descritas correspondem aos módulos presentes no código. A disponibilidade de cada fluxo depende da configuração dos serviços externos e da integração com o banco de dados.*

## Tecnologias utilizadas

### Frontend
- **React 18** — construção das interfaces.
- **TypeScript** — tipagem estática.
- **Vite** — desenvolvimento e compilação.
- **Tailwind CSS 4** — estilização.
- **Motion** — animações e transições.
- **Lucide React** — biblioteca de ícones.

### Backend
- **Node.js** — ambiente de execução.
- **Express 4** — estruturação da API e gerenciamento de rotas.
- **MySQL** — banco de dados relacional.
- **MySQL2** — comunicação com o banco.
- **JWT** — autenticação por tokens.
- **bcryptjs** — criptografia de senhas.
- **Zod 4** — validação de dados.
- **Multer 2** — processamento de uploads.
- **Cloudinary** — armazenamento de imagens.
- **Nodemailer** — envio de e-mails.
- **Helmet** — cabeçalhos de segurança HTTP.
- **CORS** — configuração de acesso entre origens.
- **express-rate-limit** — limitação de requisições.

## Estrutura do projeto

```text
cantina-etec/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── validations/
│   ├── db.js
│   ├── index.js
│   ├── package.json
│   ├── package-lock.json
│   ├── .env.example
│   └── migracao_*.sql
│
├── front/
│   └── login/
│       ├── src/
│       │   ├── app/
│       │   │   ├── components/
│       │   │   └── services/
│       │   └── styles/
│       ├── index.html
│       ├── package.json
│       ├── vite.config.ts
│       └── tsconfig*.json
│
├── .gitignore
└── README.md
```

## Como executar o projeto

### Pré-requisitos

- Node.js e npm.
- MySQL configurado.
- Credenciais de acesso ao banco de dados.
- Conta e credenciais do Cloudinary, caso utilize o armazenamento de imagens.
- Conta de e-mail configurada para SMTP, caso utilize o envio de e-mails.

### 1. Clonar o repositório

```bash
git clone https://github.com/miguelangelo1708/cantina-etec.git
```

Entre na pasta:

```bash
cd cantina-etec
```

### 2. Configurar o backend

Acesse a pasta:

```bash
cd backend
```

Instale as dependências:

```bash
npm ci
```

Crie seu arquivo de ambiente a partir do modelo:

**Windows CMD:**
```cmd
copy .env.example .env
```

Configure as variáveis no arquivo `.env`:

```env
DB_HOST=seu_host
DB_USER=seu_usuario
DB_PASSWORD=sua_senha
DB_TCC=nome_do_banco

JWT_SECRET=sua_chave_secreta

EMAIL_USER=seu_email
EMAIL_PASS=sua_senha_de_aplicativo
EMAIL_TLS_INSEGURO=false

CLOUDINARY_CLOUD_NAME=seu_cloud_name
CLOUDINARY_API_KEY=sua_api_key
CLOUDINARY_API_SECRET=sua_api_secret

PORT=3000
```

Utilize suas próprias credenciais. Nunca publique o arquivo `.env`.

### 3. Preparar o banco de dados

O repositório contém scripts de migração para funcionalidades específicas:

- `migracao_email_verificado.sql`
- `migracao_foto_perfil.sql`
- `migracao_imagem_pratos.sql`

**Observação:** o schema-base completo do banco de dados não está incluído neste repositório. Para executar a aplicação integralmente, é necessário disponibilizar uma estrutura MySQL compatível e aplicar as migrações correspondentes.

### 4. Iniciar o backend

Na pasta `backend`, execute:

```bash
npm run dev
```

O servidor utiliza a porta `3000` por padrão, podendo ser configurada pela variável `PORT`.

### 5. Configurar e iniciar o frontend

Abra outro terminal e acesse:

```bash
cd front/login
```

Instale as dependências:

```bash
npm ci
```

Inicie o ambiente de desenvolvimento:

```bash
npm run dev
```

Para gerar a versão de produção:

```bash
npm run build
```

**Importante:** o endereço da API no frontend deve apontar para o endereço correto do backend no ambiente em que a aplicação for executada.

## Verificações realizadas

Durante a preparação desta versão do repositório, foram realizadas as seguintes verificações:

| Verificação | Resultado |
|---|---|
| Compilação de produção do frontend | Aprovada |
| Verificação de sintaxe JavaScript do backend | Aprovada |
| Carregamento dos schemas de validação | Aprovado |
| Auditoria de dependências do frontend | 0 vulnerabilidades |
| Auditoria de dependências do backend | 0 vulnerabilidades |

A conexão com o MySQL depende de um servidor e de um banco de dados acessíveis. A integração completa de todos os fluxos ainda não foi validada de ponta a ponta neste ambiente.

## Segurança

- Arquivos `.env` não devem ser publicados.
- O arquivo `.env.example` contém somente valores fictícios.
- Mantenha `EMAIL_TLS_INSEGURO=false`.
- Não compartilhe senhas, tokens ou chaves de serviços externos.
- Configure corretamente CORS e as URLs de produção antes de disponibilizar o sistema publicamente.

## Demonstração

Uma demonstração pública independente do banco de dados de produção poderá ser disponibilizada separadamente, utilizando dados fictícios para apresentar os principais fluxos da interface.

O código-fonte completo do projeto está disponível neste repositório.

## Contexto acadêmico

Projeto desenvolvido em equipe como Trabalho de Conclusão de Curso na ETEC Parque da Juventude, aplicando conhecimentos de desenvolvimento web, APIs, bancos de dados relacionais, autenticação, segurança, validação de dados e construção de interfaces.

Cantina ETEC — Projeto acadêmico | ETEC Parque da Juventude

Projeto desenvolvido em equipe como Trabalho de Conclusão de Curso na **ETEC Parque da Juventude**, aplicando conhecimentos de desenvolvimento web, APIs, bancos de dados relacionais, autenticação, segurança, validação de dados e construção de interfaces.

---

**Cantina ETEC — Projeto acadêmico | ETEC Parque da Juventude**
