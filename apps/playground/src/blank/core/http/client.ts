import axios from "axios";

import { HttpError } from "./http-error";

/**
 * A instância global do axios: toda chamada ao backend passa por ela, sempre
 * por um repository. O endereço vem de `VITE_API_URL`; com
 * `VITE_API_MOCK=true`, os mocks dos módulos respondem no lugar do backend
 * (ver `app/mocks.ts`).
 */
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "/api",
  timeout: 15_000,
  headers: { Accept: "application/json" },
});

/** Os mocks respondem no lugar do backend: só com a flag explícita. */
export const apiMockEnabled = import.meta.env.VITE_API_MOCK === "true";

// Toda falha sai no formato único (`HttpError`).
http.interceptors.response.use(undefined, (error: unknown) =>
  Promise.reject(HttpError.from(error)),
);
