import { ObjectId } from "mongodb";
import type { ApiErrorResponse } from "../types/api";

export function parseObjectId(id: string): ObjectId | null {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

export function apiError(code: string, message: string, details?: unknown): ApiErrorResponse {
  return details !== undefined
    ? { error: { code, message, details } }
    : { error: { code, message } };
}
