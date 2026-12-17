import type { SessionUser } from "$lib/auth/roles";

declare global {
  namespace App {
    interface PageData {
      user: SessionUser | null;
    }
  }
}
