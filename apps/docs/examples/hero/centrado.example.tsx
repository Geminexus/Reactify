import { Button, Chip, Hero } from "@geminexus/reactify";
import { ArrowRightIcon, SparklesIcon } from "lucide-react";

import { SalesPanel } from "./painel";

export default function CenteredHero() {
  return (
    // #region hero
    <Hero
      headingLevel={2}
      backdrop="glow"
      eyebrow={
        <Chip variant="tonal" color="primary" prependIcon={<SparklesIcon aria-hidden />}>
          Novo: conciliação de faturas
        </Chip>
      }
      title="Venda mais, com menos planilha"
      description="Pedidos, estoque e faturas da sua loja num só lugar, do primeiro clique à entrega."
      actions={
        <>
          <Button
            variant="flat"
            color="primary"
            size="lg"
            href="/cadastro"
            appendIcon={<ArrowRightIcon aria-hidden />}
          >
            Começar grátis
          </Button>
          <Button variant="outlined" size="lg" href="/demonstracao">
            Ver demonstração
          </Button>
        </>
      }
      note="14 dias grátis. Sem cartão de crédito."
      media={<SalesPanel />}
      classNames={{ media: "max-w-2xl" }}
    />
    // #endregion
  );
}
