import { CallToAction } from "@geminexus/reactify";

export default function CenteredCall() {
  return (
    // #region chamada
    <CallToAction
      eyebrow="Comece hoje"
      title="Pronto para fechar o mês mais cedo?"
      description="Crie a conta em dois minutos e importe o catálogo da sua loja hoje."
      actions={[
        { label: "Começar grátis", href: "/cadastro" },
        { label: "Falar com vendas", href: "/contato" },
      ]}
      note="14 dias grátis. Sem cartão de crédito."
    />
    // #endregion
  );
}
