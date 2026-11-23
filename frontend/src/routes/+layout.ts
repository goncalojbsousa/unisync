import { redirect } from "@sveltejs/kit";
import { authClient } from "$lib/auth/client";
import type { LayoutLoad } from "./$types";

// A sessão vive num cookie da API; a verificação é feita no browser.
export const ssr = false;

const PUBLIC_ROUTES = ["/login", "/registo"];

export const load: LayoutLoad = async ({ url }) => {
  // Se a API não responder, trata como sem sessão (mostra o login em vez de um erro 500)
  const session = await authClient
    .getSession()
    .then((result) => result.data)
    .catch(() => null);
  const isPublicRoute = PUBLIC_ROUTES.includes(url.pathname);

  if (!session && !isPublicRoute) {
    redirect(307, "/login");
  }

  if (session && isPublicRoute) {
    redirect(307, "/");
  }

  return { user: session?.user ?? null };
};
