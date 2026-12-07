import { Elysia, t } from "elysia";
import { authPlugin } from "../../plugins/auth.plugin";
import { getClassOverview } from "./class.service";

export const classRoutes = new Elysia({
  prefix: "/class",
  tags: ["Turma"],
})
  .use(authPlugin)
  .get(
    "/overview",
    async ({ actor, query }) => ({
      data: await getClassOverview(actor, {
        courseCode: query.courseCode,
        curricularYear: query.curricularYear ? Number(query.curricularYear) : undefined,
        className: query.className,
      }),
    }),
    {
      requireAuth: true,
      query: t.Object({
        courseCode: t.Optional(t.String()),
        curricularYear: t.Optional(t.String()),
        className: t.Optional(t.String()),
      }),
      detail: { summary: "Resumo da turma, delegado atual, colegas e UCs" },
    }
  );
