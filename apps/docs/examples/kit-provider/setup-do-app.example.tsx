import {
  Breadcrumbs,
  Button,
  Card,
  KitProvider,
  useFormat,
  type KitDefaults,
  type LinkRenderer,
} from "@geminexus/reactify";
import { FileTextIcon } from "lucide-react";
import { useCallback, useState } from "react";

import { pedido } from "./pedido";

// Fora do componente: o mesmo objeto a cada render.
const padroes: KitDefaults = { Button: { variant: "tonal" } };

// No app, este é o `<Link>` e o caminho do router (React Router, Next, TanStack);
// aqui, um estado faz o papel dele.
function useRouterFalso() {
  const [caminho, setCaminho] = useState(`/pedidos/${pedido.codigo}`);
  const linkRenderer = useCallback<LinkRenderer>(
    (href, children, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          event.preventDefault();
          setCaminho(href);
        }}
      >
        {children}
      </a>
    ),
    [],
  );
  return { caminho, linkRenderer };
}

function TelaDoPedido({ caminho }: { caminho: string }) {
  const { formatDate, formatNumber } = useFormat();
  return (
    <div className="flex w-full flex-col gap-3">
      <Breadcrumbs
        items={[{ label: "Pedidos", href: "/pedidos" }, { label: `Pedido ${pedido.codigo}` }]}
      />
      <Card
        title={`Pedido ${pedido.codigo}`}
        subtitle={`${pedido.cliente} · ${formatDate(pedido.criadoEm, "date")}`}
        actions={
          <Button href={`/faturas/${pedido.codigo}`} prependIcon={<FileTextIcon aria-hidden />}>
            Abrir a fatura
          </Button>
        }
      >
        <p className="m-0 text-body">
          {pedido.itens} itens ·{" "}
          <span className="font-semibold tabular-nums">
            {formatNumber("currency", pedido.total)}
          </span>
        </p>
      </Card>
      <p className="m-0 text-meta text-muted-foreground">
        Rota: <code className="font-mono">{caminho}</code>
      </p>
    </div>
  );
}

// A raiz do app: um provider só, em volta de tudo.
export default function App() {
  const { caminho, linkRenderer } = useRouterFalso();
  return (
    <KitProvider
      locale="pt-BR"
      currency="BRL"
      linkRenderer={linkRenderer}
      currentPath={caminho}
      defaults={padroes}
    >
      <TelaDoPedido caminho={caminho} />
    </KitProvider>
  );
}
