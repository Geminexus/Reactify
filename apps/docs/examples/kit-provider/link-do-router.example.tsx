import { Breadcrumbs, Button, Chip, KitProvider, type LinkRenderer } from "@geminexus/reactify";
import { FileTextIcon, UserIcon } from "lucide-react";
import { useCallback, useState, type ComponentProps } from "react";

import { pedido } from "./pedido";

// Faz o papel do `<Link>` do router do app: navega sem recarregar a página.
function RouterLink({
  to,
  onNavigate,
  onClick,
  ...props
}: ComponentProps<"a"> & { to: string; onNavigate: (to: string) => void }) {
  return (
    <a
      href={to}
      {...props}
      onClick={(event) => {
        // O clique do kit (menu, aba) roda antes; se ele cancelar, não navega.
        onClick?.(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        onNavigate(to);
      }}
    />
  );
}

export default function LinkDoRouter() {
  const [visitas, setVisitas] = useState<string[]>([]);
  const navegar = useCallback(
    (to: string) => setVisitas((atuais) => [to, ...atuais].slice(0, 3)),
    [],
  );
  // Espalhe `props`: elas trazem a classe, o `aria-current` e o nome acessível.
  const linkRenderer = useCallback<LinkRenderer>(
    (href, children, props) => (
      <RouterLink to={href} onNavigate={navegar} {...props}>
        {children}
      </RouterLink>
    ),
    [navegar],
  );
  return (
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
  );
}
