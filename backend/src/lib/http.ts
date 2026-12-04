import { t } from "elysia";
import { ObjectId } from "mongodb";
import type { ApiErrorResponse } from "../types/api";

// Schema partilhado para rotas com parâmetro :id
export const idParamsSchema = t.Object({
  id: t.String({ minLength: 1 }),
});

// Converte um id em texto para ObjectId do MongoDB (devolve null se inválido)
export function parseObjectId(id: string): ObjectId | null {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

// Cria a resposta de erro no formato padrão da API
export function apiError(code: string, message: string, details?: unknown): ApiErrorResponse {
  return details !== undefined
    ? { error: { code, message, details } }
    : { error: { code, message } };
}
