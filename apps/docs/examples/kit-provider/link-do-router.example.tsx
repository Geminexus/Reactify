import { Breadcrumbs, Button, Chip, KitProvider, createLinkRenderer } from "@geminexus/reactify";
import { FileTextIcon, UserIcon } from "lucide-react";
import { createContext, useCallback, useContext, useState, type ComponentProps } from "react";

import { pedido } from "./pedido";

// Faz o papel do router do app: o `<Link>` dele navega sem recarregar a página.
const NavigateContext = createContext<(to: string) => void>(() => {});

function RouterLink({ to, onClick, ...props }: ComponentProps<"a"> & { to: string }) {
  const navigate = useContext(NavigateContext);
  return (
    <a
      href={to}
      {...props}
      onClick={(event) => {
        // O clique do kit (menu, aba) roda antes; se ele cancelar, não navega.
        onClick?.(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        navigate(to);
      }}
    />
  );
}

// Uma vez, fora do componente: a função é estável. Com o React Router é
// `createLinkRenderer(Link)`; no Next e no TanStack Router, a opção `router`.
const linkRenderer = createLinkRenderer(RouterLink);

function useVisitas() {
  const [visitas, setVisitas] = useState<string[]>([]);
  const navegar = useCallback(
    (to: string) => setVisitas((atuais) => [to, ...atuais].slice(0, 3)),
    [],
  );
  return { visitas, navegar };
}

export default function LinkDoRouter() {
  const { visitas, navegar } = useVisitas();
  return (
    <NavigateContext value={navegar}>
      <KitProvider linkRenderer={linkRenderer}>
        <div className="flex w-full flex-col gap-4">
          <Breadcrumbs
            items={[{ label: "Pedidos", href: "/pedidos" }, { label: `Pedido ${pedido.codigo}` }]}
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button href={`/faturas/${pedido.codigo}`} prependIcon={<FileTextIcon aria-hidden />}>
              Abrir a fatura
            </Button>
            <Chip href="/clientes/88" variant="tonal" prependIcon={<UserIcon aria-hidden />}>
              {pedido.cliente}
            </Chip>
          </div>
          <div aria-live="polite" className="text-meta text-muted-foreground">
            {visitas.length === 0 ? (
              "Clique num link: o router navega, sem recarregar."
            ) : (
              <>
                Navegou para <code className="font-mono">{visitas[0]}</code>
                {visitas.length > 1 && ` (antes: ${visitas.slice(1).join(", ")})`}
              </>
            )}
          </div>
        </div>
      </KitProvider>
    </NavigateContext>
  );
}
