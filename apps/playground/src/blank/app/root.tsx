import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactElement } from "react";
import { Link, Outlet, useLocation } from "react-router";

import { createLinkRenderer, KitProvider } from "@geminexus/reactify";

import { queryClient } from "../core/query/query-client";
import { blankKit } from "../kit";
import { CodeSystemProvider } from "../modules/music";

// O link das peças do kit: endereço interno vai pelo `Link` do React Router,
// externo fica no `<a>`. Função estável, fora do componente.
const linkRenderer = createLinkRenderer(Link);

const toaster = { duration: 3000, actionDuration: 5000 };

// A raiz do app, dentro do router: o kit lê a rota atual daqui.
export function Root(): ReactElement {
  const { pathname } = useLocation();
  return (
    <KitProvider
      kit={blankKit}
      linkRenderer={linkRenderer}
      currentPath={pathname}
      // Avisos rápidos: 3 s, e 5 s com ação (o "Desfazer").
      toaster={toaster}
    >
      <QueryClientProvider client={queryClient}>
        <CodeSystemProvider>
          <Outlet />
        </CodeSystemProvider>
      </QueryClientProvider>
    </KitProvider>
  );
}
