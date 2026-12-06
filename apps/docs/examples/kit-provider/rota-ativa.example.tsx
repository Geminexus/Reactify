import { Breadcrumbs, KitProvider, Tabs, type LinkRenderer } from "@geminexus/reactify";
import { BoxIcon, FileTextIcon, TruckIcon } from "lucide-react";
import { useCallback, useState } from "react";

import { pedido } from "./pedido";

const base = `/pedidos/${pedido.codigo}`;

const paginas: Record<string, { titulo?: string; texto: string }> = {
  "/pedidos": { texto: "Todos os pedidos da semana." },
  [base]: { texto: `${pedido.cliente} · ${pedido.itens} itens` },
  [`${base}/itens`]: {
    titulo: "Itens",
    texto: "Arroz 5 kg, feijão 1 kg, óleo 900 ml e mais 3 itens.",
  },
  [`${base}/entregas`]: {
    titulo: "Entregas",
    texto: "Saiu para entrega às 9h; previsão até as 14h.",
  },
};

export default function RotaAtiva() {
  // No app, o caminho e a navegação vêm do router; aqui, um estado faz o papel dele.
  const [caminho, setCaminho] = useState(`${base}/itens`);
  // Estável: um `linkRenderer` novo a cada render redesenharia tudo que lê o kit.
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
  const pagina = paginas[caminho] ?? paginas["/pedidos"];
  return (
    <KitProvider currentPath={caminho} linkRenderer={linkRenderer}>
      <div className="flex w-full flex-col gap-3">
        <Breadcrumbs
          items={[
            { label: "Pedidos", href: "/pedidos" },
            ...(caminho.startsWith(base) ? [{ label: `Pedido ${pedido.codigo}`, href: base }] : []),
            ...(pagina.titulo ? [{ label: pagina.titulo }] : []),
          ]}
        />
        {/* Sem `value`: a aba ativa sai do `currentPath`, pelo `href` mais longo que casa. */}
        <Tabs
          label={`Seções do pedido ${pedido.codigo}`}
          tabs={[
            {
              value: "resumo",
              label: "Resumo",
              href: base,
              exact: true,
              icon: <FileTextIcon aria-hidden />,
            },
            {
              value: "itens",
              label: "Itens",
              href: `${base}/itens`,
              count: pedido.itens,
              icon: <BoxIcon aria-hidden />,
            },
            {
              value: "entregas",
              label: "Entregas",
              href: `${base}/entregas`,
              icon: <TruckIcon aria-hidden />,
            },
          ]}
        />
        <p className="m-0 text-body">{pagina.texto}</p>
        <p className="m-0 text-meta text-muted-foreground">
          currentPath: <code className="font-mono">{caminho}</code>
        </p>
      </div>
    </KitProvider>
  );
}
