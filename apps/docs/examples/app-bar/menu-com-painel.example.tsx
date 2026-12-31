import { AppBar, Button, type NavConfig } from "@geminexus/reactify";
import {
  BoxesIcon,
  FileTextIcon,
  LifeBuoyIcon,
  PackageIcon,
  ReceiptTextIcon,
  StoreIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";

// O menu do site. `layout: "panel"` abre o grupo num painel largo: cada link
// com ícone e uma linha de apoio, e o destaque (`featured`) no fim.
const menu: NavConfig = [
  {
    id: "site",
    items: [
      {
        id: "produto",
        label: "Produto",
        layout: "panel",
        children: [
          {
            id: "pedidos",
            label: "Pedidos",
            href: "#pedidos",
            icon: <PackageIcon aria-hidden />,
            description: "Do carrinho à entrega, com o estado de cada etapa.",
          },
          {
            id: "estoque",
            label: "Estoque",
            href: "#estoque",
            icon: <BoxesIcon aria-hidden />,
            description: "Saldo por depósito e aviso de reposição.",
          },
          {
            id: "entregas",
            label: "Entregas",
            href: "#entregas",
            icon: <TruckIcon aria-hidden />,
            description: "Rotas do dia e rastreio para o cliente.",
          },
          {
            id: "faturas",
            label: "Faturas",
            href: "#faturas",
            icon: <ReceiptTextIcon aria-hidden />,
            description: "Emissão, cobrança e conciliação.",
          },
        ],
        featured: {
          title: "Novidades de dezembro",
          description: "Etiquetas em lote e rastreio por remessa.",
          href: "#novidades",
        },
      },
      {
        id: "recursos",
        label: "Recursos",
        layout: "panel",
        // Cada grupo de dentro vira uma coluna com título.
        children: [
          {
            id: "aprender",
            label: "Aprender",
            children: [
              {
                id: "guias",
                label: "Guias",
                href: "#guias",
                icon: <FileTextIcon aria-hidden />,
                description: "Passo a passo para começar.",
              },
              {
                id: "casos",
                label: "Casos de clientes",
                href: "#casos",
                icon: <UsersIcon aria-hidden />,
                description: "Como outras lojas usam.",
              },
            ],
          },
          {
            id: "suporte",
            label: "Suporte",
            children: [
              {
                id: "ajuda",
                label: "Central de ajuda",
                href: "#ajuda",
                icon: <LifeBuoyIcon aria-hidden />,
                description: "Respostas e contato com a equipe.",
              },
            ],
          },
        ],
      },
      { id: "planos", label: "Planos", href: "#planos" },
    ],
  },
];

function Marca() {
  return (
    <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
      <StoreIcon aria-hidden className="size-5 text-primary" />
      Balcão
    </span>
  );
}

export default function MenuComPainel() {
  return (
    <div className="min-h-96 bg-background">
      {/* No celular a fila some e os mesmos grupos abrem na gaveta, como lista. */}
      <AppBar
        brand={<Marca />}
        brandHref="#inicio"
        nav={menu}
        actions={
          <Button variant="flat" color="primary" href="#planos">
            Começar agora
          </Button>
        }
      />
      <p className="p-6 text-body text-muted-foreground">
        Gestão de pedidos, estoque e entregas para lojas de bairro.
      </p>
    </div>
  );
}
