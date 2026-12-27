import { KitProvider, Page, type LinkRenderer, type NavConfig } from "@geminexus/reactify";
import { FileTextIcon, HouseIcon, PackageIcon, StoreIcon, UsersIcon } from "lucide-react";
import { useCallback, useState, type ReactNode } from "react";

// A navegação da loja de exemplo.
export const navegacao: NavConfig = [
  {
    id: "loja",
    items: [
      { id: "inicio", label: "Início", icon: <HouseIcon aria-hidden />, href: "/inicio" },
      { id: "pedidos", label: "Pedidos", icon: <PackageIcon aria-hidden />, href: "/pedidos" },
      { id: "clientes", label: "Clientes", icon: <UsersIcon aria-hidden />, href: "/clientes" },
      { id: "faturas", label: "Faturas", icon: <FileTextIcon aria-hidden />, href: "/faturas" },
    ],
  },
];

// As telas que o app conhece; qualquer outro endereço é o 404.
export const telas: Record<string, { titulo: string; resumo: string }> = {
  "/inicio": { titulo: "Início", resumo: "O resumo do dia da loja." },
  "/pedidos": { titulo: "Pedidos", resumo: "12 pedidos abertos, 3 para entregar hoje." },
  "/clientes": { titulo: "Clientes", resumo: "248 clientes ativos." },
  "/faturas": { titulo: "Faturas", resumo: "5 faturas vencem esta semana." },
};

export function Marca() {
  return (
    <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
      <StoreIcon aria-hidden className="size-5 shrink-0 text-primary" />
      Loja Aurora
    </span>
  );
}

export function Tela({ caminho }: { caminho: string }) {
  const tela = telas[caminho];
  return <Page title={tela.titulo} description={tela.resumo} />;
}

/** O roteador do exemplo: guarda o endereço e o entrega ao kit, sem sair da página. */
export function AppDeExemplo({
  inicial,
  children,
}: {
  inicial: string;
  children: (caminho: string) => ReactNode;
}) {
  const [caminho, setCaminho] = useState(inicial);
  // Estável: um `linkRenderer` novo a cada render redesenharia tudo que lê o kit.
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
      {children(caminho)}
    </KitProvider>
  );
}
