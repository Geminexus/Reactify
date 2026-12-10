/** A sessão de quem usa o app. */
export interface Session {
  authenticated: boolean;
}

/**
 * A sessão atual. Ainda não há login: responde sempre sem conta, até a
 * autenticação entrar.
 */
export function useSession(): Session {
  return { authenticated: false };
}
