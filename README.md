# UniSync

Calendário colaborativo de avaliações para a comunidade do IPVC.

## Stack

- **Frontend:** Svelte 5 + SvelteKit
- **Backend:** Bun + Elysia
- **Auth:** Better Auth
- **Base de dados:** MongoDB
- **Tempo real:** Socket.IO
- **Lint / Formatação:** Biome

## Estrutura

```text
├── backend/            # API REST, Better Auth, MongoDB e Socket.IO
├── frontend/           # App Svelte 5
├── shared/             # Catálogo de cursos e semestre, usados pelo backend e frontend
├── mockups/            # Mockups de referência
├── docker-compose.yml  # MongoDB local
└── biome.json          # Regras de formatação e lint
```

## Como correr localmente

```bash
# 1. Instalar dependências
bun install

# 2. Criar os .env a partir dos exemplos
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 3. Subir o MongoDB e popular dados base (semestre, cursos da ESTG, UCs e alunos)
bun run db:up
bun run db:seed

# 4. Arrancar backend + frontend
bun run dev
```

Para correr os testes (precisam do MongoDB ligado e usam a base de dados `unisync_test`, apagada no fim):

```bash
bun run test
```

Endereços locais:

- Frontend: `http://localhost:5173`
- API: `http://localhost:3000/api/v1/health`
- OpenAPI: `http://localhost:3000/docs`

Contas de teste criadas pelo `bun run db:seed`, todas com a palavra-passe `unisync123`:

| Papel    | Email              |
| -------- | ------------------ |
| Aluno    | `aluno@ipvc.pt`    |
| Delegado | `delegado@ipvc.pt` |
| Docente  | `docente@ipvc.pt`  |
| Admin    | `admin@ipvc.pt`    |

Os dados de exemplo são do 1.º semestre de 2026/27, com as datas do calendário escolar da ESTG. Para apagar os dados de desenvolvimento (UCs, inscrições, avaliações, votações, notificações e conversas) e voltar a criá-los, mantendo as contas:

```bash
bun run db:seed --reset
```

O seed cria também 15 alunos de exemplo em cada turma (13 cursos, 3 anos, turmas A a C), com a mesma palavra-passe. O email segue o formato `aluno.<curso><ano><turma><número>@ipvc.pt`, por exemplo `aluno.ei1a01@ipvc.pt` ou `aluno.tur3c15@ipvc.pt`.

## Produção (MongoDB Atlas)

Em desenvolvimento é usado o MongoDB local. Em produção é usado o endereço do Atlas definido em `MONGODB_URI`: se faltar, ou se não for possível ligar, o backend não arranca.

1. Em [cloud.mongodb.com](https://cloud.mongodb.com), criar um utilizador em **Database Access** e autorizar o IP do servidor em **Network Access**.
2. Copiar o endereço em **Connect > Drivers** e acrescentar o nome da base de dados: `...mongodb.net/unisync?...`.
3. Definir no serviço de deploy as variáveis de `backend/.env.production.example`. Para usar o Atlas a partir do próprio computador, copiar esse ficheiro para `backend/.env.production`.
4. Popular o Atlas com os mesmos dados do seed local, incluindo as contas de teste (usa o `backend/.env.production`):

```bash
bun run db:seed:prod
```

5. Arrancar o backend em modo de produção:

```bash
bun run start:backend
```

### Deploy no Render

O `render.yaml` cria um único serviço gratuito, em que o backend serve também o frontend. No Render: **New > Blueprint**, escolher o repositório e preencher o `MONGODB_URI`. O segredo e os endereços públicos são definidos automaticamente.

No Atlas, autorizar em **Network Access** os IPs do serviço (**Connect > Outbound** no Render).
