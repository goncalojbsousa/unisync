import { redirect } from "@sveltejs/kit";
import { userHasRole } from "$lib/auth/roles";
import type { PageLoad } from "./$types";

export const load: PageLoad = async ({ parent }) => {
  const { user } = await parent();
  if (!userHasRole(user, "teacher", "admin")) {
    redirect(307, "/");
  }
  return {};
};
