# AGENTS.md — Diretrizes para Agentes de IA

Este documento define as regras obrigatórias para qualquer agente de IA que trabalhe neste repositório (**UniSync**).

## 1. Qualidade e Estilo de Código

- **Simples, claro e fácil de entender:** evita abstrações desnecessárias, código excessivamente complexo ou "truques" difíceis de ler.
- **Modular acima de tudo:** divide a lógica em componentes pequenos e reutilizáveis, serviços, validações e constantes bem separados por responsabilidade.
- **Projeto bem estruturado:** respeita e mantém a organização das pastas do monorepo:
  - `frontend/src/lib/styles/` — Design tokens (`tokens.css`) e estilos globais (`app.css`).
  - `frontend/src/lib/components/ui/` — Componentes base reutilizáveis em toda a aplicação (`BrandLogo`, `Button`, `TextInput`, `SelectInput`, `Checkbox`, etc.).
  - `frontend/src/lib/components/<modulo>/` — Componentes específicos de cada domínio (ex.: `auth/`, `calendar/`, `proposals/`).
  - `frontend/src/lib/<modulo>/` — Lógica de domínio, constantes, validações e serviços (ex.: `auth/validation.ts`, `auth/service.ts`).
  - `frontend/src/routes/` — Páginas e layouts do SvelteKit (mantê-los limpos, delegando lógica para `src/lib/`).
  - `backend/src/modules/` — Módulos da API REST organizados por domínio.

## 2. Design, Mockups e Variáveis CSS

- **Fidelidade aos mockups:** usa sempre os ficheiros em `mockups/` (versões Desktop e Telemóvel) como referência visual para layout, textos, estados de erro e responsividade.
- **Cores e tokens em variáveis CSS:** todas as cores principais, superfícies, estados semânticos (erro, sucesso, carga semanal), tipografia, raios e espaçamentos devem ser guardados em variáveis CSS em `frontend/src/lib/styles/tokens.css` e reutilizados via `var(--...)`.
- **Sem cores hardcoded:** não escrevas códigos hexadecimais diretamente nos componentes quando já existir (ou dever existir) uma variável em `tokens.css`.

## 3. Ferramentas e Verificação

- Usa **Bun** como runtime e gestor de pacotes (`bun install`, `bun run ...`).
- Antes de concluir qualquer alteração, executa e garante que passam sem erros:
  - `bun run check` (formatação e lint com Biome)
  - `bun run typecheck` (TypeScript + `svelte-check`)
  - `bun run build` (quando houver alterações de frontend relevantes)

## 4. Regras de Git e Commits

### Proibição de co-autoria / atribuição a agentes

- **Nenhum agente se deve colocar como colaborador ou co-autor no Git.**
- **Nunca** adiciones trailers como `Co-authored-by:`, `Signed-off-by:` de agentes/ferramentas de IA, nem alteres `user.name` ou `user.email` do Git.
- Os commits devem pertencer exclusivamente ao autor humano configurado no repositório local.

### Nomenclatura de Commits

Segue obrigatoriamente a convenção já utilizada no histórico do repositório (**Conventional Commits** em inglês, descrição no imperativo, em minúsculas e sem ponto final):

```text
<tipo>: <descrição curta no imperativo em inglês>
```

Tipos recomendados:

- `feat:` — nova funcionalidade (ex.: `feat: add login and registration pages with modular UI components`)
- `fix:` — correção de bug (ex.: `fix: validate @ipvc.pt domain on registration form`)
- `refactor:` — refatoração sem alteração de comportamento
- `style:` — ajustes visuais ou de formatação
- `docs:` — documentação (ex.: `docs: add project README and UI mockups`)
- `chore:` — manutenção, configuração ou dependências (ex.: `chore: add MongoDB docker-compose and Biome configuration`)
- `test:` — testes automatizados

Exemplos reais do repositório:

- `feat: scaffold Svelte 5 frontend with SvelteKit and base styles`
- `feat: integrate Better Auth with MongoDB adapter and session plugin`
- `docs: add project README and UI mockups`
- `chore: initialize repository structure and Bun workspaces`
