// formato das respostas de sucesso da api: os dados vao sempre em data
export interface ApiResponse<T> {
  data: T;
  meta?: Record<string, unknown>;
}

// formato das respostas de erro: um codigo fixo e uma mensagem para mostrar ao utilizador
export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

// resposta do health check (estado da api e da base de dados)
export interface HealthStatus {
  status: "ok" | "degraded";
  timestamp: string;
  uptimeSeconds: number;
  services: {
    database: "connected" | "disconnected";
  };
}
