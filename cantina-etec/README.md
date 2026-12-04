# Cantina ETEC — Sistema Web de Divulgação e Gerenciamento do Cardápio Escolar

Projeto acadêmico desenvolvido em equipe como Trabalho de Conclusão de Curso na **ETEC Parque da Juventude**. O sistema foi idealizado para centralizar a consulta ao cardápio escolar e oferecer recursos de interação entre os usuários e a administração da cantina.

## Sobre o projeto

A proposta da Cantina ETEC é facilitar o acesso às informações sobre as refeições oferecidas pela escola, permitindo consultar cardápios, publicar avaliações e comentários e acompanhar avisos.

O projeto também contempla funcionalidades administrativas para o gerenciamento de alunos, funcionários, pratos, cardápios e outras informações relacionadas ao funcionamento da cantina.

## Funcionalidades

As funcionalidades abaixo correspondem aos módulos identificados no código disponibilizado neste repositório. A presença de uma funcionalidade no backend não significa, necessariamente, que ela esteja integrada a uma interface ou validada de ponta a ponta.

### Autenticação e gerenciamento de contas
- Cadastro de usuários.
- Confirmação de endereço de e-mail.
- Login e autenticação por JWT.
- Recuperação de conta.
- Gerenciamento de perfil e preferências de refeições.

### Cardápios e refeições
- Consulta ao cardápio do dia.
- Consulta de cardápios por data.
- Gerenciamento de pratos e cardápios na área administrativa.
- Upload de imagens associado aos pratos.

### Avaliações e comentários
- Publicação de comentários relacionados aos cardápios.
- Avaliações e interações dos usuários.
- Edição e exclusão de comentários.
- Moderação de comentários.
- Consulta ao histórico de edições e moderações.

### Avisos e administração
- Publicação e consulta de avisos.
- Gerenciamento administrativo de alunos e funcionários.
- Gerenciamento de pratos, cardápios e avisos.

## Tecnologias utilizadas

### Backend
- **Node.js** — ambiente de execução JavaScript.
- **Express.js 4** — estruturação da API e gerenciamento de rotas.
- **MySQL** — banco de dados relacional.
- **MySQL2** — comunicação com o banco de dados.
- **JSON Web Token (JWT)** — autenticação baseada em tokens.
- **bcryptjs** — criptografia de senhas.
- **Zod** — validação de dados.
- **Multer** — tratamento de uploads.
- **Cloudinary** — armazenamento e gerenciamento de imagens.
- **Nodemailer** — envio de e-mails.
- **Helmet** — aplicação de cabeçalhos HTTP relacionados à segurança.
- **CORS** — configuração de compartilhamento de recursos entre origens.
- **express-rate-limit** — controle de frequência de requisições.
- **leo-profanity** — identificação e filtragem de palavras inadequadas.

### Frontend
A estrutura inicial do frontend utiliza:
- **React 18** — construção de interfaces.
- **React DOM** — integração do React com o navegador.
- **TypeScript** — tipagem estática.
- **Vite** — ferramenta de desenvolvimento e build.
- **Tailwind CSS** — estilização.
- **Motion** — recursos de animação.
- **Lucide React** — biblioteca de ícones.

## Arquitetura do projeto

O projeto foi organizado em módulos com responsabilidades distintas:

| Componente | Responsabilidade |
|---|---|
| Frontend | Camada de apresentação e interação com o usuário |
| Backend | Regras de negócio, autenticação, validações e rotas da API |
| MySQL | Persistência e organização dos dados |
| Cloudinary | Serviço externo para armazenamento de imagens |
| Nodemailer | Serviço de envio de e-mails |

O backend foi estruturado para disponibilizar funcionalidades por meio de uma API, utilizando o MySQL para acesso aos dados e serviços externos para operações específicas.

### Estado atual da implementação

É importante distinguir a proposta apresentada no TCC do conteúdo efetivamente disponibilizado neste repositório.

Durante a apresentação do Trabalho de Conclusão de Curso, o frontend foi utilizado como recurso visual para demonstrar a proposta e os fluxos planejados para o sistema.

Entretanto, neste snapshot publicado no GitHub, a pasta `front/login` contém apenas os arquivos iniciais de configuração do projeto React/Vite. Os componentes e arquivos de implementação em `src/` não estão presentes, incluindo o arquivo `src/main.tsx` referenciado pelo `index.html`.

O backend contém módulos, controladores, serviços, validações e rotas implementados. Porém, a publicação desses arquivos não comprova, por si só, a integração completa com uma interface nem a validação de todos os fluxos de ponta a ponta.

## Estrutura do repositório

```text
cantina-etec/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── db.js
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   ├── validations/
│   ├── utils/
│   ├── index.js
│   ├── package.json
│   ├── package-lock.json
│   ├── .env.example
│   └── migracao_*.sql
│
├── front/
│   └── login/
│       ├── index.html
│       ├── package.json
│       ├── vite.config.ts
│       └── tsconfig*.json
│
├── .gitignore
└── README.md
```

## Como executar o backend

### Pré-requisitos

Antes de iniciar, você precisará de:

- Node.js instalado.
- MySQL instalado e configurado.
- Um banco de dados compatível com a estrutura utilizada pelo projeto.
- Credenciais dos serviços externos, caso deseje utilizar os recursos de e-mail e armazenamento de imagens.

### 1. Clonar o repositório

```bash
git clone URL_DO_REPOSITORIO
```

Entre na pasta do projeto:

```bash
cd cantina-etec
```

### 2. Instalar as dependências

Acesse a pasta do backend:

```bash
cd backend
```

Instale as dependências:

```bash
npm install
```

### 3. Configurar as variáveis de ambiente

Na pasta `backend`, copie o arquivo de exemplo:

**Windows (PowerShell):**

```powershell
Copy-Item .env.example .env
```

**Windows (CMD):**

```cmd
copy .env.example .env
```

Edite o arquivo `.env` e configure os valores necessários para o ambiente local, incluindo as informações de conexão com o MySQL e as credenciais dos serviços externos.

**Importante:** nunca compartilhe ou publique o arquivo `.env`.

### 4. Preparar o banco de dados

O pacote publicado não contém o schema-base completo do banco de dados.

Estão disponíveis três scripts de migração:

- `migracao_email_verificado.sql`
- `migracao_foto_perfil.sql`
- `migracao_imagem_pratos.sql`

Esses scripts complementam uma estrutura-base correspondente. Portanto, não são suficientes para criar todo o banco de dados do zero.

Antes de iniciar a aplicação, é necessário disponibilizar o schema-base e aplicar as migrações necessárias.

### 5. Iniciar o servidor

Execute:

```bash
npm run dev
```

A API utiliza a porta `3000` por padrão, podendo ser alterada pela variável de ambiente `PORT`.

## Segurança

Algumas boas práticas importantes para executar ou evoluir o projeto:

- Não publicar arquivos `.env`, senhas, tokens ou chaves de serviços externos.
- Utilizar valores fictícios no `.env.example`.
- Manter `EMAIL_TLS_INSEGURO=false`.
- Não desativar a validação de certificados TLS em ambientes de produção.
- Revisar as configurações de CORS antes de uma implantação pública.
- Atualizar URLs de confirmação e recuperação de conta que ainda apontem para `localhost`.
- Configurar corretamente as credenciais e permissões dos serviços externos.

## Considerações finais

A Cantina ETEC foi desenvolvida como um projeto acadêmico, com o objetivo de aplicar conhecimentos de desenvolvimento web, organização de APIs, banco de dados, autenticação, validação de informações e integração com serviços externos.

O repositório disponibiliza parte significativa da implementação do backend e a estrutura inicial do frontend, mantendo documentadas as limitações do material publicado.

A evolução do projeto envolve completar a implementação do frontend, estabelecer e validar sua integração com a API e disponibilizar a estrutura-base do banco de dados para permitir a reprodução completa do ambiente.

---

**Projeto acadêmico — ETEC Parque da Juventude.**
