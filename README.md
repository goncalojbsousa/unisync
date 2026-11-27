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

# 3. Subir o MongoDB e popular dados base (semestre, curso e UCs)
bun run db:up
bun run db:seed

# 4. Arrancar backend + frontend
bun run dev
```

Endereços locais:

- Frontend: `http://localhost:5173`
- API: `http://localhost:3000/api/v1/health`
- OpenAPI: `http://localhost:3000/docs`

Contas de teste criadas pelo `bun run db:seed` (fora de produção), todas com a palavra-passe `unisync123`:

| Papel    | Email              |
| -------- | ------------------ |
| Aluno    | `aluno@ipvc.pt`    |
| Delegado | `delegado@ipvc.pt` |
| Docente  | `docente@ipvc.pt`  |
| Admin    | `admin@ipvc.pt`    |
