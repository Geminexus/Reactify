import { CallToAction, Footer, ThemeToggle } from "@geminexus/reactify";

import { columns, legal, social } from "./links";
import { Brand } from "./marca";

export default function PageEnd() {
  return (
    <div className="w-full bg-background">
      {/* A chamada repete o convite; o rodapé vem logo depois, no tema escuro. */}
      <CallToAction
        color="primary"
        title="Pronto para fechar o mês mais cedo?"
        description="Crie a conta em dois minutos e importe o catálogo hoje."
        actions={[
          { label: "Começar grátis", href: "/cadastro" },
          { label: "Falar com vendas", href: "/contato" },
        ]}
      />
      <Footer
        tone="inverse"
        brand={<Brand />}
        brandHref="/"
        description="Pedidos, estoque e faturas da sua loja num só lugar."
        columns={columns}
        social={social}
        copyright="© 2026 Balcão Sistemas. Todos os direitos reservados."
        legal={legal}
        actions={<ThemeToggle />}
      />
    </div>
  );
}
