import { AppBar, Button, ThemeToggle, type NavConfig } from "@geminexus/reactify";
import { StoreIcon } from "lucide-react";

// Os links do site: cada um leva a uma seção da página.
const secoes: NavConfig = [
  {
    id: "site",
    items: [
      { id: "recursos", label: "Recursos", href: "#recursos" },
      { id: "planos", label: "Planos", href: "#planos" },
      { id: "clientes", label: "Clientes", href: "#clientes" },
      { id: "ajuda", label: "Ajuda", href: "#ajuda" },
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

export default function BarraDoSite() {
  return (
    <div className="min-h-80 bg-background">
      {/* Sem `AppShell`: no celular, a fila some e o botão de menu abre a
          mesma navegação numa gaveta, com a chamada da página no rodapé. */}
      <AppBar
        brand={<Marca />}
        brandHref="#inicio"
        nav={secoes}
        actions={<ThemeToggle />}
        slotProps={{
          mobileMenu: {
            footer: (
              <Button block variant="flat" color="primary" href="#planos">
                Começar agora
              </Button>
            ),
          },
        }}
      />
      <p className="p-6 text-body text-muted-foreground">
        Gestão de pedidos, estoque e entregas para lojas de bairro.
      </p>
    </div>
  );
}
