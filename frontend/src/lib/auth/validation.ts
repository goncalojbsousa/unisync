import { INSTITUTIONAL_EMAIL_DOMAIN, MIN_PASSWORD_LENGTH } from "./constants";

const BASIC_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isInstitutionalEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  return BASIC_EMAIL_REGEX.test(normalized) && normalized.endsWith(INSTITUTIONAL_EMAIL_DOMAIN);
}

export function getInstitutionalEmailError(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) {
    return "Indica o teu email institucional.";
  }

  if (!isInstitutionalEmail(trimmed)) {
    return `Email não permitido. Utiliza um endereço terminado em ${INSTITUTIONAL_EMAIL_DOMAIN}.`;
  }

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
  if (emailError) {
    errors.email = emailError;
  }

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

export function validateRegisterForm(values: RegisterFormValues): RegisterFormErrors {
  const errors: RegisterFormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Indica o teu nome completo.";
  }

  if (!values.studentNumber.trim()) {
    errors.studentNumber = "Indica o teu número de aluno.";
  }

  const emailError = getInstitutionalEmailError(values.email);
  if (emailError) {
    errors.email = emailError;
  }

  if (values.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `A palavra-passe deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  }

  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "As palavras-passe não coincidem.";
  }

  if (!values.acceptedTerms) {
    errors.acceptedTerms = "Tens de aceitar os termos de utilização para criar conta.";
  }

  return errors;
}
