import { redirect } from "@sveltejs/kit";
import { userHasRole } from "$lib/auth/roles";
import type { LayoutLoad } from "./$types";

export const load: LayoutLoad = async ({ parent }) => {
  const { user } = await parent();
  if (!userHasRole(user, "admin")) {
    redirect(307, "/");
  }
  return {};
};
