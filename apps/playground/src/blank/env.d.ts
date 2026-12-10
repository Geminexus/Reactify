/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Endereço do backend (padrão: `/api`, no mesmo domínio). */
  readonly VITE_API_URL?: string;
  /** `"true"`: os mocks dos módulos respondem no lugar do backend. */
  readonly VITE_API_MOCK?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
