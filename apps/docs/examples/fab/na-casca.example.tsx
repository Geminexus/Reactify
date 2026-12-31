import {
  AppBar,
  AppShell,
  BottomNav,
  Fab,
  KitProvider,
  Page,
  Text,
  type LinkRenderer,
  type NavConfig,
} from "@geminexus/reactify";
import { HouseIcon, PackageIcon, PlusIcon, StoreIcon, TruckIcon, UsersIcon } from "lucide-react";
import { useCallback, useState } from "react";

import { pedidosDoDia } from "./painel";

const navegacao: NavConfig = [
  {
    id: "loja",
    items: [
      {
        id: "inicio",
        label: "Início",
        icon: <HouseIcon aria-hidden />,
        href: "/inicio",
        mobile: true,
      },
      {
        id: "pedidos",
        label: "Pedidos",
        icon: <PackageIcon aria-hidden />,
        href: "/pedidos",
        mobile: true,
      },
      {
        id: "clientes",
        label: "Clientes",
        icon: <UsersIcon aria-hidden />,
        href: "/clientes",
        mobile: true,
      },
      {
        id: "entregas",
        label: "Entregas",
        icon: <TruckIcon aria-hidden />,
        href: "/entregas",
        mobile: true,
      },
    ],
  },
];

export default function NaCasca() {
  // No app de verdade, o caminho vem do router; aqui, um estado faz o papel dele.
  const [caminho, setCaminho] = useState("/pedidos");
  const linkRenderer = useCallback<LinkRenderer>(
    (href, conteudo, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          props.onClick?.(event);
          event.preventDefault();
          setCaminho(href);
        }}
      >
        {conteudo}
      </a>
    ),
    [],
  );
  return (
    <KitProvider currentPath={caminho} linkRenderer={linkRenderer}>
      <AppShell
        nav={navegacao}
        appBar={
          <AppBar
            brand={
              <span className="flex items-center gap-2 text-ui font-semibold">
                <StoreIcon aria-hidden className="size-5 text-primary" />
                Loja Aurora
              </span>
            }
          />
        }
        mobileNav={<BottomNav />}
      >
        <Page title="Pedidos" description="6 pedidos hoje">
          <ul className="m-0 list-none divide-y divide-border p-0">
            {pedidosDoDia.map((pedido) => (
              <li key={pedido.id} className="flex flex-col gap-0.5 py-3">
                <Text size="ui">Pedido {pedido.id}</Text>
                <Text size="meta" color="muted">
                  {pedido.resumo}
                </Text>
              </li>
            ))}
          </ul>
        </Page>
        {/* Preso à janela (o padrão): fica acima da BottomNav e da área segura. */}
        <Fab icon={<PlusIcon aria-hidden />} label="Novo pedido" href="/pedidos/novo" />
      </AppShell>
    </KitProvider>
  );
}
