import { adminClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/svelte";
import { API_URL } from "$lib/config";

export const authClient = createAuthClient({
  baseURL: API_URL,
  plugins: [adminClient()],
});
