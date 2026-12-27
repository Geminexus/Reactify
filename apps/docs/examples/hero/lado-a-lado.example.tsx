import { Button, Hero } from "@geminexus/reactify";

import { SalesPanel } from "./painel";

export default function SplitHero() {
  return (
    <Hero
      headingLevel={2}
      layout="split"
      backdrop="grid"
      eyebrow="Gestão para lojas"
      title="O dia da loja inteiro numa tela"
      description="Acompanhe a receita, os pedidos em separação e as entregas atrasadas sem trocar de aba."
      actions={
        <>
          <Button variant="flat" color="primary" size="lg" href="/cadastro">
            Criar minha conta
          </Button>
          <Button variant="text" size="lg" href="/precos">
            Ver preços
          </Button>
        </>
      }
      note="Mais de 2.400 lojas usam todos os dias."
      media={<SalesPanel />}
    />
  );
}
