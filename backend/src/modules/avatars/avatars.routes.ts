import { Elysia, t } from "elysia";
import { idParamsSchema } from "../../lib/http";
import { authPlugin } from "../../plugins/auth.plugin";
import { getAvatar, removeAvatar, saveAvatar } from "./avatars.service";

// fotos de perfil: cada utilizador so altera a sua, mas ve as de todos
export const avatarsRoutes = new Elysia({ tags: ["Perfil"] })
  .use(authPlugin)
  .put(
    "/me/avatar",
    async ({ actor, body }) => ({ data: { image: await saveAvatar(actor.id, body.file) } }),
    {
      requireAuth: true,
      body: t.Object({ file: t.File() }),
      detail: { summary: "Guardar a fotografia de perfil (JPEG quadrado)" },
    }
  )
  .delete(
    "/me/avatar",
    async ({ actor }) => {
      await removeAvatar(actor.id);
      return { data: { image: null } };
    },
    {
      requireAuth: true,
      detail: { summary: "Remover a fotografia de perfil" },
    }
  )
  .get(
    "/avatars/:id",
    async ({ params }) =>
      new Response(await getAvatar(params.id), {
        headers: {
          "Content-Type": "image/jpeg",
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "private, max-age=31536000, immutable",
        },
      }),
    {
      requireAuth: true,
      params: idParamsSchema,
      detail: { summary: "Fotografia de perfil de um utilizador" },
    }
  );
