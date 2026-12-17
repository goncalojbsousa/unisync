import { chatUnread } from "$lib/chat/unread.svelte";
import { notificationsStore } from "$lib/notifications/store.svelte";
import { authClient } from "./client";

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface RegisterPayload {
  name: string;
  studentNumber: string;
  email: string;
  password: string;
  courseId: string;
  curricularYear: number;
  isWorkingStudent: boolean;
}

export interface AuthActionResult {
  ok: boolean;
  error?: string;
}

interface BetterAuthErrorLike {
  code?: string;
  message?: string;
  status?: number;
  statusText?: string;
}

function mapAuthError(error: BetterAuthErrorLike, context: "login" | "register"): string {
  const code = (error.code ?? "").toUpperCase();
  const message = (error.message ?? "").trim();
  const normalizedMessage = message.toLowerCase();
  const status = error.status ?? 0;

  if (
    status >= 500 ||
    normalizedMessage.includes("mongo") ||
    normalizedMessage.includes("topology") ||
    normalizedMessage.includes("econnrefused") ||
    normalizedMessage.includes("internal server error")
  ) {
    return "O servidor não conseguiu aceder à base de dados neste momento. Confirma se o serviço de base de dados (MongoDB) está ativo e tenta novamente.";
  }

  if (status === 429 || code.includes("TOO_MANY_REQUESTS")) {
    return "Demasiadas tentativas seguidas. Aguarda alguns instantes antes de voltar a tentar.";
  }

  if (
    code.includes("USER_ALREADY_EXISTS") ||
    normalizedMessage.includes("already exists") ||
    normalizedMessage.includes("duplicate")
  ) {
    return "Já existe uma conta registada com este email institucional. Podes iniciar sessão na página de entrada.";
  }

  if (code.includes("INVALID_EMAIL_OR_PASSWORD") || code.includes("INVALID_CREDENTIALS")) {
    return "Email ou palavra-passe incorretos. Verifica se não tens o Caps Lock ativo e tenta novamente.";
  }

  if (code.includes("INVALID_EMAIL")) {
    return "O email indicado não é válido. Utiliza o teu endereço institucional terminado em @ipvc.pt.";
  }

  if (code.includes("PASSWORD_TOO_SHORT")) {
    return "A palavra-passe é demasiado curta. Deve ter pelo menos 8 caracteres.";
  }

  if (code.includes("PASSWORD_TOO_LONG")) {
    return "A palavra-passe ultrapassa o comprimento máximo permitido.";
  }

  if (message && !/^[A-Z0-9_]+$/.test(message) && normalizedMessage !== "bad request") {
    return message;
  }

  return context === "login"
    ? "Não foi possível iniciar sessão. Verifica o email institucional e a palavra-passe."
    : "Não foi possível criar a conta. Revê os campos assinalados e tenta novamente.";
}

/** Corre um pedido de autenticação e traduz as falhas (da API ou de ligação). */
async function runAuthRequest(
  context: "login" | "register",
  request: () => Promise<{ error: BetterAuthErrorLike | null }>
): Promise<AuthActionResult> {
  try {
    const { error } = await request();
    return error ? { ok: false, error: mapAuthError(error, context) } : { ok: true };
  } catch {
    return {
      ok: false,
      error:
        "Não foi possível contactar o servidor de autenticação. Verifica a tua ligação ou se o backend está a correr.",
    };
  }
}

export function loginWithEmail(payload: LoginPayload): Promise<AuthActionResult> {
  return runAuthRequest("login", () =>
    authClient.signIn.email({ ...payload, email: payload.email.trim().toLowerCase() })
  );
}

export function registerWithEmail(payload: RegisterPayload): Promise<AuthActionResult> {
  const signUpInput = {
    ...payload,
    name: payload.name.trim(),
    email: payload.email.trim().toLowerCase(),
    studentNumber: payload.studentNumber.trim(),
    acceptedTermsAt: new Date(),
  };
  return runAuthRequest("register", () =>
    authClient.signUp.email(signUpInput as Parameters<typeof authClient.signUp.email>[0])
  );
}

export async function logoutSession(): Promise<void> {
  notificationsStore.reset();
  chatUnread.reset();
  try {
    await authClient.signOut();
  } catch {
    // Em modo offline/sem backend, permite redirecionar para /login na mesma.
  }
}
