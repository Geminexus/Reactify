import {
  Breadcrumbs,
  Button,
  Card,
  KitProvider,
  Tabs,
  useFormat,
  type KitDefaults,
  type LinkRenderer,
} from "@geminexus/reactify";
import { FileTextIcon, PackageIcon } from "lucide-react";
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
          // O clique do kit (a aba) roda antes; se ele cancelar, não navega.
          props.onClick?.(event);
          if (event.defaultPrevented) return;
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

const doPedido = `/pedidos/${pedido.codigo}`;
const daFatura = `/faturas/${pedido.codigo}`;

// A tela de cada rota, como o router do app a escolheria.
function Tela({ caminho }: { caminho: string }) {
  const { formatDate, formatNumber } = useFormat();
  const total = (
    <span className="font-semibold tabular-nums">{formatNumber("currency", pedido.total)}</span>
  );
  if (caminho.startsWith("/faturas")) {
    return (
      <>
        <Breadcrumbs
          items={[{ label: "Faturas", href: "/faturas" }, { label: `Fatura ${pedido.codigo}` }]}
        />
        <Card
          title={`Fatura ${pedido.codigo}`}
          subtitle={pedido.cliente}
          actions={
            <Button href={doPedido} prependIcon={<PackageIcon aria-hidden />}>
              Ver o pedido
            </Button>
          }
        >
          <p className="m-0 text-body">Valor: {total}</p>
        </Card>
      </>
    );
  }
  if (caminho === doPedido) {
    return (
      <>
        <Breadcrumbs
          items={[{ label: "Pedidos", href: "/pedidos" }, { label: `Pedido ${pedido.codigo}` }]}
        />
        <Card
          title={`Pedido ${pedido.codigo}`}
          subtitle={`${pedido.cliente} · ${formatDate(pedido.criadoEm, "date")}`}
          actions={
            <Button href={daFatura} prependIcon={<FileTextIcon aria-hidden />}>
              Abrir a fatura
            </Button>
          }
        >
          <p className="m-0 text-body">
            {pedido.itens} itens · {total}
          </p>
        </Card>
      </>
    );
  }
  return (
    <>
      <Breadcrumbs items={[{ label: "Pedidos" }]} />
      <Card
        title="Pedidos da semana"
        actions={
          <Button href={doPedido} prependIcon={<PackageIcon aria-hidden />}>
            Abrir o pedido {pedido.codigo}
          </Button>
        }
      >
        <p className="m-0 text-body">
          {pedido.cliente} · {total}
        </p>
      </Card>
    </>
  );
}

function TelaDoApp({ caminho }: { caminho: string }) {
  return (
    <div className="flex w-full flex-col gap-3">
      {/* A navegação do app: a aba ativa sai do `currentPath`. */}
      <Tabs
        label="Áreas do app"
        tabs={[
          {
            value: "pedidos",
            label: "Pedidos",
            href: "/pedidos",
            icon: <PackageIcon aria-hidden />,
          },
          {
            value: "faturas",
            label: "Faturas",
            href: "/faturas",
            icon: <FileTextIcon aria-hidden />,
          },
        ]}
      />
      <Tela caminho={caminho} />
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
      <TelaDoApp caminho={caminho} />
    </KitProvider>
  );
}
