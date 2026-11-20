import { INSTITUTIONAL_EMAIL_DOMAIN, MIN_PASSWORD_LENGTH } from "./constants";

const BASIC_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STUDENT_NUMBER_REGEX = /^\d{4,12}$/;

export function isInstitutionalEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  return BASIC_EMAIL_REGEX.test(normalized) && normalized.endsWith(INSTITUTIONAL_EMAIL_DOMAIN);
}

export function getNameError(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return "Indica o teu nome completo.";
  if (trimmed.length < 2) return "O nome deve ter pelo menos 2 caracteres.";
  return null;
}

export function getStudentNumberError(studentNumber: string): string | null {
  const trimmed = studentNumber.trim();
  if (!trimmed) return "Indica o teu número de aluno.";
  if (!STUDENT_NUMBER_REGEX.test(trimmed)) {
    return "Usa apenas dígitos (entre 4 e 12 números, ex.: 202312345).";
  }
  return null;
}

export function getInstitutionalEmailError(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return "Indica o teu email institucional.";
  if (!isInstitutionalEmail(trimmed)) {
    return `Email não permitido. Utiliza um endereço terminado em ${INSTITUTIONAL_EMAIL_DOMAIN}.`;
  }
  return null;
}

export function getPasswordError(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `A palavra-passe deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  }
  return null;
}

export function getConfirmPasswordError(password: string, confirmPassword: string): string | null {
  if (!confirmPassword) return "Confirma a tua palavra-passe.";
  if (confirmPassword !== password) return "As palavras-passe não coincidem.";
  return null;
}

export interface LoginFormValues {
  email: string;
  password: string;
}

export interface LoginFormErrors {
  email?: string;
  password?: string;
}

export function validateLoginForm(values: LoginFormValues): LoginFormErrors {
  const errors: LoginFormErrors = {};

  const emailError = getInstitutionalEmailError(values.email);
  if (emailError) errors.email = emailError;

  if (!values.password) {
    errors.password = "Indica a tua palavra-passe.";
  }

  return errors;
}

export interface RegisterFormValues {
  name: string;
  studentNumber: string;
  email: string;
  password: string;
  confirmPassword: string;
  courseId: string;
  curricularYear: string;
  acceptedTerms: boolean;
}

export interface RegisterFormErrors {
  name?: string;
  studentNumber?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  acceptedTerms?: string;
}

export const REGISTER_FIELD_LABELS: Record<keyof RegisterFormErrors, string> = {
  name: "Nome completo",
  studentNumber: "Número de aluno",
  email: "Email institucional",
  password: "Palavra-passe",
  confirmPassword: "Confirmar palavra-passe",
  acceptedTerms: "Termos de utilização",
};

export const REGISTER_FIELD_IDS: Record<keyof RegisterFormErrors, string> = {
  name: "register-name",
  studentNumber: "register-student-number",
  email: "register-email",
  password: "register-password",
  confirmPassword: "register-confirm-password",
  acceptedTerms: "accept-terms",
};

export function validateRegisterForm(values: RegisterFormValues): RegisterFormErrors {
  const errors: RegisterFormErrors = {};

  const nameError = getNameError(values.name);
  if (nameError) errors.name = nameError;

  const studentNumberError = getStudentNumberError(values.studentNumber);
  if (studentNumberError) errors.studentNumber = studentNumberError;

  const emailError = getInstitutionalEmailError(values.email);
  if (emailError) errors.email = emailError;

  const passwordError = getPasswordError(values.password);
  if (passwordError) errors.password = passwordError;

  const confirmError = getConfirmPasswordError(values.password, values.confirmPassword);
  if (confirmError) errors.confirmPassword = confirmError;

  if (!values.acceptedTerms) {
    errors.acceptedTerms = "Tens de aceitar os termos de utilização para criar conta.";
  }

  return errors;
}
