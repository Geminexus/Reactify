import {
  Breadcrumbs,
  KitProvider,
  Page,
  type LinkRenderer,
  type TabConfig,
} from "@geminexus/reactify";
import { FileTextIcon, PackageIcon, TruckIcon } from "lucide-react";
import { useCallback, useState } from "react";

// Um painel por rota: o conteúdo de cada seção do pedido.
const paineis: Record<string, string> = {
  "/pedidos/4821": "Mercado Bom Preço · R$ 1.249,90 · pago no Pix em 03/12.",
  "/pedidos/4821/itens": "12 itens em 3 volumes, 18,4 kg no total.",
  "/pedidos/4821/entrega": "Transportadora Rota Sul · previsão para 09/12.",
};

// #region abas
const abas: TabConfig[] = [
  // `exact`: o Resumo só casa /pedidos/4821, não as páginas dentro dele.
  {
    value: "resumo",
    label: "Resumo",
    icon: <FileTextIcon aria-hidden />,
    href: "/pedidos/4821",
    exact: true,
  },
  {
    value: "itens",
    label: "Itens",
    icon: <PackageIcon aria-hidden />,
    count: 12,
    href: "/pedidos/4821/itens",
  },
  {
    value: "entrega",
    label: "Entrega",
    icon: <TruckIcon aria-hidden />,
    href: "/pedidos/4821/entrega",
  },
];
// #endregion

export default function DetalheDoPedido() {
  // A rota do app; no seu app, ela vem do router.
  const [caminho, setCaminho] = useState("/pedidos/4821/itens");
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
      <Page
        breadcrumbs={
          <Breadcrumbs items={[{ label: "Pedidos", href: "/pedidos" }, { label: "#4821" }]} />
        }
        title="Pedido #4821"
        description="Mercado Bom Preço · Campinas, SP"
        tabs={{ label: "Seções do pedido", tabs: abas }}
      >
        <p className="pt-4 text-body">{paineis[caminho] ?? "Volte ao pedido pelas abas."}</p>
        <p className="pt-2 text-meta text-muted-foreground">
          Rota: <code className="font-mono">{caminho}</code>
        </p>
      </Page>
    </KitProvider>
  );
}
