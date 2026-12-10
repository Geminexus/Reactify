import { QueryClient } from "@tanstack/react-query";

/**
 * O cache dos dados do backend, único no app. Cada bloco da tela busca o seu
 * (`useQuery` com as `queryOptions` do módulo) e tem o próprio carregando,
 * vazio e erro; a rota não espera os dados para abrir.
 *
 * Por 1 minuto o dado conta como novo: voltar a uma tela mostra o cache na
 * hora, sem buscar de novo; depois disso, mostra o cache e atualiza por trás.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000 },
  },
});
