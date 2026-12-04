# Cantina ETEC
### Sistema Web de Divulgação e Gerenciamento do Cardápio Escolar

<p align="center">
  <strong>Projeto acadêmico desenvolvido como Trabalho de Conclusão de Curso na ETEC Parque da Juventude.</strong>
</p>

## Demonstração online

**[Acessar Cantina ETEC — Demonstração](https://cantina-etec-demo.netlify.app/?demo=1)**

A versão demonstrativa permite explorar diferentes perfis de acesso utilizando dados fictícios, sem necessidade de configurar o backend ou o banco de dados MySQL.

### Como acessar

Na tela de login, selecione um dos botões de acesso demonstrativo. Os campos serão preenchidos automaticamente. Todos os perfis utilizam a mesma senha:

`demo123`

| Perfil | E-mail | Senha |
|---|---|---|
| Aluno | `aluno@demo.cantina.com` | `demo123` |
| Refeitório | `cantina@demo.cantina.com` | `demo123` |
| Direção | `direcao@demo.cantina.com` | `demo123` |
| Superadmin | `admin@demo.cantina.com` | `demo123` |

### Funcionamento da demonstração

- Utiliza uma API simulada diretamente no frontend.
- Os dados apresentados são fictícios.
- As operações são simuladas e não dependem do backend ou do MySQL.
- As alterações ficam armazenadas no `localStorage` do navegador utilizado.
- Os dados não são compartilhados entre diferentes navegadores ou dispositivos.

**Observação:** as contas são exclusivamente demonstrativas. Não utilize informações pessoais, senhas reais ou dados de alunos e funcionários.

---

## Sobre o projeto

A **Cantina ETEC** é um sistema web desenvolvido em equipe como Trabalho de Conclusão de Curso (TCC) na ETEC Parque da Juventude.

O projeto foi idealizado para facilitar o acesso dos alunos às informações sobre as refeições oferecidas pela escola, centralizando a consulta aos cardápios e promovendo a interação entre alunos, funcionários e administração da cantina.

A aplicação reúne uma interface interativa desenvolvida com React e TypeScript e uma API desenvolvida em Node.js e Express, com persistência de dados planejada por meio de um banco de dados MySQL.

O sistema contempla diferentes áreas de utilização, com funcionalidades específicas para alunos, responsáveis pelo gerenciamento da cantina e administradores.

### Objetivos

- Facilitar a consulta ao cardápio escolar.
- Melhorar a comunicação entre alunos e administração.
- Permitir avaliações e comentários sobre as refeições.
- Centralizar o gerenciamento de pratos e cardápios.
- Disponibilizar ferramentas de administração e moderação.
- Aplicar conhecimentos de desenvolvimento frontend, backend, banco de dados e segurança de aplicações web.

---

## Demonstração online

<p align="center">
  <a href="https://cantina-etec-demo.netlify.app/">
    <strong> ACESSAR CANTINA ETEC — DEMONSTRAÇÃO</strong>
  </a>
</p>

A demonstração pública permite explorar a interface e conhecer os principais fluxos visuais da aplicação sem precisar configurar um banco de dados.

**Características do ambiente demonstrativo:**

- Dados fictícios para apresentação.
- Perfis demonstrativos de aluno, refeitório, direção e superadmin.
- Navegação pelas diferentes áreas da aplicação.
- Simulação de operações e interações.
- Armazenamento das alterações demonstrativas no navegador.

> **Importante:** a demonstração é independente do backend e do banco de dados de produção. Ela utiliza uma camada simulada de dados e não deve ser utilizada para inserir informações pessoais ou reais de alunos e funcionários. As alterações ficam restritas ao navegador utilizado.

---

## Funcionalidades

O projeto reúne módulos voltados à experiência dos alunos, à operação da cantina e à administração do sistema.

### Área do aluno

- Cadastro e autenticação de usuários.
- Confirmação de endereço de e-mail.
- Recuperação de conta e senha.
- Consulta ao cardápio e às refeições.
- Visualização dos pratos disponíveis.
- Perfil do aluno.
- Preferências de refeição.
- Avaliação das refeições.
- Publicação de comentários.
- Edição e acompanhamento de interações.
- Histórico de atividades.

### Área da cantina

- Painel de gerenciamento da cantina.
- Gerenciamento de pratos.
- Cadastro e organização de cardápios.
- Organização das refeições por data.
- Calendário de refeições.
- Gerenciamento de imagens dos pratos.
- Visualização de comentários dos alunos.
- Acompanhamento das interações relacionadas às refeições.

### Área administrativa

- Painel administrativo.
- Gerenciamento de alunos.
- Gerenciamento de funcionários.
- Gerenciamento de pratos e cardápios.
- Publicação e gerenciamento de avisos.
- Administração dos conteúdos do sistema.
- Moderação de comentários.
- Ocultação e reexibição de comentários.
- Consulta ao histórico de moderação.

### Autenticação e segurança

- Autenticação baseada em JSON Web Tokens (JWT).
- Criptografia de senhas com bcryptjs.
- Validação de dados com Zod.
- Middleware de autenticação e autorização.
- Proteção de rotas.
- Limitação de requisições com express-rate-limit.
- Cabeçalhos de segurança HTTP com Helmet.
- Controle de acesso entre origens com CORS.
- Validação de arquivos enviados ao servidor.
- Integração com serviços externos de e-mail e armazenamento de imagens.

*As funcionalidades descritas correspondem aos módulos e componentes presentes no código. A disponibilidade de cada operação no ambiente real depende da configuração dos serviços externos, da estrutura do banco de dados e da integração dos fluxos.*

---

## Arquitetura da aplicação

O projeto utiliza uma arquitetura separada em frontend, backend e serviços externos.

```text
                 USUÁRIO
                    |
                    v
          +-------------------+
          |     FRONTEND      |
          |                   |
          | React + TypeScript|
          |       Vite        |
          +-------------------+
                    |
                    | Requisições HTTP
                    v
          +-------------------+
          |      BACKEND      |
          |                   |
          | Node.js + Express |
          |                   |
          | Rotas             |
          | Controllers       |
          | Middleware        |
          | Services          |
          | Validations       |
          +-------------------+
                    |
          +---------+----------+
          |                    |
          v                    v
  +---------------+    +----------------+
  |    MySQL      |    | Serviços       |
  |               |    | externos       |
  | Persistência  |    |                |
  | dos dados     |    | Cloudinary     |
  +---------------+    | Nodemailer     |
                       +----------------+
```

Na demonstração pública, o frontend utiliza uma camada independente de simulação de dados, sem depender dessa arquitetura de backend.

---

## Tecnologias utilizadas

### Frontend

| Tecnologia | Finalidade |
|---|---|
| React 18 | Construção de interfaces reutilizáveis |
| TypeScript | Tipagem estática e organização do código |
| Vite | Desenvolvimento e compilação da aplicação |
| Tailwind CSS 4 | Estilização da interface |
| Motion | Animações e transições |
| Lucide React | Biblioteca de ícones |

### Backend

| Tecnologia | Finalidade |
|---|---|
| Node.js | Ambiente de execução JavaScript |
| Express 4 | Construção da API e gerenciamento de rotas |
| MySQL | Banco de dados relacional |
| MySQL2 | Comunicação com o banco de dados |
| JSON Web Token | Autenticação por tokens |
| bcryptjs | Hash de senhas |
| Zod 4 | Validação e estruturação de dados |
| Multer 2 | Processamento de uploads |
| Cloudinary | Armazenamento de imagens |
| Nodemailer | Envio de e-mails |
| Helmet | Cabeçalhos HTTP de segurança |
| CORS | Controle de acesso entre origens |
| express-rate-limit | Limitação de requisições |
| dotenv | Gerenciamento de variáveis de ambiente |

---

## Estrutura do repositório

```text
cantina-etec/
│
├── backend/
│   │
│   ├── config/
│   │   └── cloudinary.js
│   │
│   ├── controllers/
│   │
│   ├── middleware/
│   │
│   ├── routes/
│   │
│   ├── services/
│   │
│   ├── utils/
│   │
│   ├── validations/
│   │   └── comentarioSchema.js
│   │
│   ├── db.js
│   ├── index.js
│   ├── gerar_hash_senha.js
│   ├── testar_email.js
│   ├── package.json
│   ├── package-lock.json
│   ├── .env.example
│   └── migracao_*.sql
│
├── front/
│   │
│   └── login/
│       ├── src/
│       │   ├── app/
│       │   │   ├── components/
│       │   │   │   ├── admin/
│       │   │   │   ├── cafeteria/
│       │   │   │   ├── figma/
│       │   │   │   └── shared/
│       │   │   │
│       │   │   ├── services/
│       │   │   └── App.tsx
│       │   │
│       │   ├── styles/
│       │   ├── main.tsx
│       │   └── vite-env.d.ts
│       │
│       ├── index.html
│       ├── package.json
│       ├── package-lock.json
│       ├── vite.config.ts
│       └── tsconfig*.json
│
├── .gitignore
└── README.md
```

### Organização do backend

O backend foi dividido por responsabilidades para facilitar a manutenção e a evolução do sistema:

- **config:** configurações dos serviços externos.
- **controllers:** tratamento e organização das operações solicitadas pelas rotas.
- **middleware:** autenticação, tratamento de erros e processamento de uploads.
- **routes:** definição dos endpoints da API.
- **services:** regras e integrações de serviços.
- **utils:** funções auxiliares.
- **validations:** schemas e validações de entrada.

### Organização do frontend

A interface foi estruturada em componentes reutilizáveis, páginas e módulos separados por área de utilização.

Essa organização facilita a manutenção, a reutilização de elementos visuais e a evolução das funcionalidades.

---

## Como executar localmente

### Pré-requisitos

- Node.js 20 ou superior.
- npm.
- MySQL configurado.
- Banco de dados com estrutura compatível com a aplicação.
- Credenciais dos serviços externos, caso sejam utilizados.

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

Crie o arquivo de ambiente a partir do modelo:

**Windows CMD:**

```cmd
copy .env.example .env
```

**Linux/macOS:**

```bash
cp .env.example .env
```

### 3. Configurar as variáveis de ambiente

Edite o arquivo `.env` e configure as variáveis:

```env
# Banco de dados
DB_HOST=seu_host
DB_USER=seu_usuario
DB_PASSWORD=sua_senha
DB_TCC=nome_do_banco

# Autenticação
JWT_SECRET=sua_chave_secreta

# E-mail
EMAIL_USER=seu_email
EMAIL_PASS=sua_senha_de_aplicativo
EMAIL_TLS_INSEGURO=false

# Cloudinary
CLOUDINARY_CLOUD_NAME=seu_cloud_name
CLOUDINARY_API_KEY=sua_api_key
CLOUDINARY_API_SECRET=sua_api_secret

# Servidor
PORT=3000
```

Utilize credenciais próprias e valores adequados ao seu ambiente.

**Nunca publique o arquivo `.env`.** O repositório inclui `.env.example` para documentar as variáveis necessárias sem compartilhar informações privadas.

### 4. Preparar o banco de dados

O projeto utiliza MySQL para persistência de dados.

O repositório disponibiliza scripts de migração:

- `migracao_email_verificado.sql`
- `migracao_foto_perfil.sql`
- `migracao_imagem_pratos.sql`

**Atenção:** o schema-base completo do banco de dados não está incluído nesta publicação. Os scripts disponíveis são migrações complementares e não criam, isoladamente, toda a estrutura necessária para executar o sistema desde o início.

É necessário disponibilizar um banco compatível e aplicar as migrações correspondentes antes de utilizar a aplicação completa.

### 5. Iniciar o backend

Na pasta `backend`, execute:

```bash
npm run dev
```

O servidor utiliza a porta `3000` por padrão, podendo ser configurada pela variável `PORT`.

### 6. Configurar e iniciar o frontend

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

O Vite exibirá o endereço local para acessar a aplicação.

Para gerar a versão de produção:

```bash
npm run build
```

O resultado será gerado na pasta `dist`.

> A URL configurada no serviço de API do frontend deve corresponder ao endereço do backend utilizado no ambiente local ou de hospedagem.

---

## Verificações e qualidade

Durante a preparação desta versão, foram realizadas verificações técnicas nos dois projetos.

| Verificação | Resultado |
|---|---|
| Build de produção do frontend |  Aprovado |
| Sintaxe JavaScript do backend |  Aprovada |
| Carregamento dos schemas Zod |  Aprovado |
| Auditoria npm do frontend |  0 vulnerabilidades |
| Auditoria npm do backend |  0 vulnerabilidades |
| Inicialização do servidor backend |  Servidor iniciado |

### Observações sobre os testes

- A compilação de produção do frontend foi concluída com sucesso.
- O backend passou pela verificação de sintaxe JavaScript.
- O schema de comentários foi adaptado para Zod 4 e carregado corretamente.
- As auditorias de dependências não apontaram vulnerabilidades conhecidas no momento da verificação.
- O servidor backend iniciou, mas a conexão com o MySQL não foi estabelecida no ambiente utilizado para os testes.

A integração completa entre frontend, backend, banco de dados e serviços externos ainda não foi validada de ponta a ponta nesta publicação.

---

## Segurança

A segurança foi considerada durante a organização e atualização do projeto.

Algumas práticas importantes:

- Arquivos `.env` devem permanecer fora do controle de versão.
- O `.env.example` utiliza valores fictícios.
- Senhas não devem ser armazenadas em texto puro.
- O JWT deve utilizar uma chave secreta forte.
- A validação TLS de e-mail deve permanecer habilitada.
- CORS deve ser configurado conforme os domínios autorizados.
- Credenciais do Cloudinary e SMTP devem ser mantidas em variáveis de ambiente.
- Arquivos enviados devem respeitar os limites e formatos permitidos.

---

## Limitações e evolução do projeto

A Cantina ETEC é um projeto acadêmico que reúne módulos de frontend e backend em evolução.

Alguns pontos importantes para uma reprodução completa:

- O schema-base do banco de dados ainda precisa ser disponibilizado.
- Os serviços externos dependem de credenciais próprias.
- As URLs locais de API precisam ser ajustadas para cada ambiente.
- Os fluxos completos entre frontend, backend e banco de dados ainda precisam de validação integrada.
- A demonstração pública utiliza uma implementação simulada independente do banco real.

Esses pontos são apresentados para deixar claro o estado atual da publicação e orientar futuras melhorias.

---

## Possíveis melhorias futuras

- Disponibilizar o schema-base completo do banco de dados.
- Criar testes automatizados para os principais fluxos.
- Implementar pipeline de integração e entrega contínua.
- Padronizar configurações por ambiente.
- Completar a validação de integração entre frontend e backend.
- Melhorar a documentação dos endpoints da API.
- Implementar monitoramento e tratamento centralizado de erros.
- Evoluir a experiência de acessibilidade e responsividade.

---

## Contexto acadêmico

Este projeto foi desenvolvido em equipe como Trabalho de Conclusão de Curso na **ETEC Parque da Juventude**.

Durante o desenvolvimento, foram aplicados conhecimentos relacionados a:

- Desenvolvimento de aplicações web.
- Construção de interfaces com React e TypeScript.
- Desenvolvimento de APIs REST.
- Programação com Node.js e Express.
- Modelagem e integração com bancos de dados relacionais.
- Autenticação e autorização.
- Validação e segurança de dados.
- Organização modular de aplicações.
- Integração com serviços externos.

O projeto representa a aplicação prática dos conhecimentos adquiridos durante a formação técnica, reunindo diferentes áreas do desenvolvimento de software em uma solução voltada a uma necessidade do ambiente escolar.

---

<p align="center">
  <strong> Cantina ETEC</strong><br>
  Sistema Web de Divulgação e Gerenciamento do Cardápio Escolar<br>
  <strong>ETEC Parque da Juventude — Projeto acadêmico</strong>
</p>

<p align="center">
  <a href="https://cantina-etec-demo.netlify.app/">Demonstração online</a> •
  <a href="https://github.com/miguelangelo1708/cantina-etec">Repositório GitHub</a>
</p>
