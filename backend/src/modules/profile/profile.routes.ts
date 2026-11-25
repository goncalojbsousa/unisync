import { Elysia, t } from "elysia";
import { apiError } from "../../lib/http";
import { authPlugin } from "../../plugins/auth.plugin";
import { listMyEnrollments, replaceMyEnrollments } from "./profile.service";

// rotas do perfil do utilizador autenticado
// os dados pessoais (nome, numero de aluno, curso, ano) mudam-se com o updateUser do better auth
// aqui ficam so as inscricoes nas ucs
export const profileRoutes = new Elysia({ prefix: "/me" })
  .use(authPlugin)
  // dados do utilizador com sessao iniciada
  .get("/", ({ user }) => ({ data: user }), {
    requireAuth: true,
    detail: { tags: ["Perfil"], summary: "Utilizador autenticado atual" },
  })
  // ucs e turmas do utilizador
  .get("/enrollments", async ({ actor }) => ({ data: await listMyEnrollments(actor.id) }), {
    requireAuth: true,
    detail: { tags: ["Perfil"], summary: "UCs e turmas do utilizador no semestre ativo" },
  })
  // guarda a lista completa de ucs (substitui a anterior)
  // responde 400 se alguma uc ou turma nao existir
  .put(
    "/enrollments",
    async ({ actor, body, status }) => {
      const data = await replaceMyEnrollments(actor.id, body.units);
      if (!data) {
        return status(400, apiError("INVALID_ENROLLMENT", "UC ou turma inválida."));
      }
      return { data };
    },
    {
      requireAuth: true,
      body: t.Object({
        units: t.Array(
          t.Object({
            courseCode: t.String({ minLength: 1 }),
            acronym: t.String({ minLength: 1 }),
            className: t.String({ minLength: 1 }),
            isRetake: t.Boolean(),
          })
        ),
      }),
      detail: { tags: ["Perfil"], summary: "Substituir as UCs e turmas do utilizador" },
    }
  );
