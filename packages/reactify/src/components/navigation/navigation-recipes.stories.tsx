import { useState } from "react";
import { expect } from "storybook/test";

import { Stepper, type StepConfig } from "./stepper/stepper";
import { Button } from "../actions/button/button";
import { Card } from "../content/card/card";
import preview from "../../../../../apps/docs/.storybook/preview";

// Receitas de navegação: peças de Navegação compostas numa página de verdade.
// As variantes de cada peça ficam nas stories dela (Pagination, Breadcrumbs e
// Stepper).

const meta = preview.meta({
  title: "Navegação/Receitas",
  parameters: {
    layout: "padded",
    docs: {
      subtitle: "Stepper, Card e Button juntos numa página de checkout.",
    },
  },
});

const steps = (paymentFailed: boolean): StepConfig[] => [
  { id: "cart", title: "Carrinho" },
  { id: "shipping", title: "Entrega" },
  { id: "payment", title: "Pagamento", error: paymentFailed },
  { id: "confirm", title: "Confirmação" },
];

function Checkout() {
  const [paymentFailed, setPaymentFailed] = useState(true);
  return (
    <Card
      title={paymentFailed ? "O pagamento foi recusado" : "Pagamento aprovado"}
      subtitle="Pedido PED-01204 · 3 itens"
      actions={
        paymentFailed ? (
          <Button variant="flat" color="primary" onClick={() => setPaymentFailed(false)}>
            Tentar outro cartão
          </Button>
        ) : (
          <Button variant="flat" color="primary">
            Confirmar pedido
          </Button>
        )
      }
    >
      <Stepper
        label="Etapas do checkout"
        steps={steps(paymentFailed)}
        current={paymentFailed ? "payment" : "confirm"}
      />
    </Card>
  );
}

export const CheckoutComEtapaEmErro = meta.story({
  name: "Checkout com etapa em erro",
  render: () => <Checkout />,
  play: async ({ canvas, userEvent }) => {
    const payment = canvas.getByText("Pagamento", { selector: "li *" }).closest("li");
    await expect(payment).toHaveTextContent("Pagamento (com erro)");

    await userEvent.click(canvas.getByRole("button", { name: "Tentar outro cartão" }));

    await expect(canvas.queryByText("(com erro)", { exact: false })).not.toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Confirmar pedido" })).toBeInTheDocument();
  },
  parameters: {
    docs: {
      description: {
        story:
          "O Stepper marca a etapa recusada, e o Card diz o que fazer no rodapé; tentar de novo limpa o erro e leva à confirmação. A composição não muda por largura de tela.",
      },
    },
  },
});
