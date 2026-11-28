import { ObjectId } from "mongodb";
import type { ApiErrorResponse } from "../types/api";

// converte um id em texto para ObjectId do mongo
// devolve null se o id nao for valido, para a rota responder 404
export function parseObjectId(id: string): ObjectId | null {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

// cria a resposta de erro no formato da api
export function apiError(code: string, message: string, details?: unknown): ApiErrorResponse {
  return details !== undefined
    ? { error: { code, message, details } }
    : { error: { code, message } };
}
