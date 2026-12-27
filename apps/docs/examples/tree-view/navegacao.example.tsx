import { TreeView, type TreeViewItem } from "@geminexus/reactify";

// Com `href`, o nó é um link de verdade (o `linkRenderer` do `KitProvider`):
// abre em nova aba, e o da página aberta sai da rota, com os pais abertos.
const sections: TreeViewItem[] = [
  {
    id: "comecar",
    label: "Começar",
    children: [
      { id: "instalacao", label: "Instalação", href: "#instalacao" },
      { id: "primeira-tela", label: "Primeira tela", href: "#primeira-tela" },
    ],
  },
  {
    id: "pedidos",
    label: "Pedidos",
    children: [
      { id: "criar", label: "Criar um pedido", href: "#criar-pedido" },
      { id: "faturar", label: "Faturar e emitir nota", href: "#faturar" },
      {
        id: "integracoes",
        label: "Integrações",
        children: [
          { id: "marketplace", label: "Marketplaces", href: "#marketplaces" },
          { id: "transportadora", label: "Transportadoras", href: "#transportadoras" },
        ],
      },
    ],
  },
  { id: "suporte", label: "Falar com o suporte", href: "#suporte" },
];

export default function HelpCenterNav() {
  return (
    <nav aria-label="Central de ajuda" className="w-full max-w-xs">
      <TreeView label="Central de ajuda" items={sections} defaultExpanded={["pedidos"]} />
    </nav>
  );
}
