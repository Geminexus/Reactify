import { Stepper } from "@geminexus/reactify";

export default function Estados() {
  return (
    <Stepper
      label="Etapas do checkout"
      defaultValue="confirmacao"
      steps={[
        { id: "carrinho", title: "Carrinho" },
        { id: "cupom", title: "Cupom", optional: true },
        { id: "entrega", title: "Entrega" },
        { id: "pagamento", title: "Pagamento", error: true, description: "Cartão recusado" },
        { id: "embrulho", title: "Embrulho para presente", disabled: true },
        { id: "confirmacao", title: "Confirmação" },
      ]}
    />
  );
}
