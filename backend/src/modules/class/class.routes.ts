import { Elysia } from "elysia";
import { authPlugin } from "../../plugins/auth.plugin";
import { getClassOverview } from "./class.service";

export const classRoutes = new Elysia({
  prefix: "/class",
  tags: ["Turma"],
})
  .use(authPlugin)
  .get("/overview", async ({ actor }) => ({ data: await getClassOverview(actor) }), {
    requireAuth: true,
    detail: { summary: "Resumo da turma, delegado atual, colegas e UCs" },
  });
