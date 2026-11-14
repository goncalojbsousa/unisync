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

export async function loginWithEmail(payload: LoginPayload): Promise<AuthActionResult> {
  try {
    const result = await authClient.signIn.email({
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
      rememberMe: payload.rememberMe,
    });

    if (result.error) {
      return {
        ok: false,
        error: result.error.message ?? "Credenciais inválidas. Verifica o email e a palavra-passe.",
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Não foi possível contactar o servidor. Tenta novamente.",
    };
  }
}

export async function registerWithEmail(payload: RegisterPayload): Promise<AuthActionResult> {
  try {
    const signUpInput = {
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
      studentNumber: payload.studentNumber.trim(),
      courseId: payload.courseId,
      curricularYear: payload.curricularYear,
      isWorkingStudent: payload.isWorkingStudent,
      acceptedTermsAt: new Date(),
    };

    const result = await authClient.signUp.email(
      signUpInput as Parameters<typeof authClient.signUp.email>[0]
    );

    if (result.error) {
      return {
        ok: false,
        error: result.error.message ?? "Não foi possível criar a conta. Verifica os dados.",
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Não foi possível contactar o servidor. Tenta novamente.",
    };
  }
}

export async function logoutSession(): Promise<void> {
  try {
    await authClient.signOut();
  } catch {
    // Em modo offline/sem backend, permite redirecionar para /login na mesma.
  }
}
