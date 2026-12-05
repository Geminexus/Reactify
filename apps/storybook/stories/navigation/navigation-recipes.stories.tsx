import { useState } from "react";
import { expect } from "storybook/test";

import {
  Stepper,
  type StepConfig,
} from "@geminexus/reactify/components/navigation/stepper/stepper";
import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Card } from "@geminexus/reactify/components/content/card/card";
import preview from "../../.storybook/preview";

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

/** Fechar o pedido leva 1 s, como uma chamada ao servidor. */
const placeOrder = () => new Promise<void>((resolve) => setTimeout(resolve, 1000));

function Checkout() {
  const [paymentFailed, setPaymentFailed] = useState(true);
  const [placed, setPlaced] = useState(false);
  const steps: StepConfig[] = [
    {
      id: "cart",
      title: "Carrinho",
      panel: (
        <p className="text-ui">3 itens: canecas esmaltadas, panos de prato e pote de vidro.</p>
      ),
    },
    {
      id: "shipping",
      title: "Entrega",
      panel: (
        <p className="text-ui">Rua das Acácias, 128 · São Paulo, SP · chega em 3 dias úteis.</p>
      ),
    },
    {
      id: "payment",
      title: "Pagamento",
      error: paymentFailed,
      description: paymentFailed ? "Cartão recusado" : undefined,
      panel: paymentFailed ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-ui">
            O banco recusou o cartão final 4821. Pague com Pix para seguir com o pedido.
          </p>
          <Button variant="outlined" onClick={() => setPaymentFailed(false)}>
            Pagar com Pix
          </Button>
        </div>
      ) : (
        <p className="text-ui">Pix · o QR Code aparece depois de confirmar.</p>
      ),
    },
    {
      id: "confirm",
      title: "Confirmação",
      panel: <p className="text-ui">Revise o endereço e o pagamento e feche o pedido.</p>,
    },
  ];
  return (
    <Card
      title={placed ? "Pedido confirmado" : "Finalize o pedido"}
      subtitle="Pedido PED-01204 · 3 itens"
    >
      {placed ? (
        // Pedido fechado: o assistente dá lugar ao resultado.
        <p role="status" className="text-ui">
          O QR Code do Pix chegou no e-mail do cliente; o pedido sai assim que o pagamento cair.
        </p>
      ) : (
        <Stepper
          label="Etapas do checkout"
          steps={steps}
          defaultValue="payment"
          // O pagamento recusado segura a etapa até a pessoa trocar a forma.
          canAdvance={(id) => id !== "payment" || !paymentFailed}
          finishLabel="Confirmar pedido"
          onFinish={async () => {
            await placeOrder();
            setPlaced(true);
          }}
        />
      )}
    </Card>
  );
}

export const CheckoutComEtapaEmErro = meta.story({
  name: "Checkout com etapa em erro",
  render: () => <Checkout />,
  play: async ({ canvas, userEvent }) => {
    const payment = canvas.getByText("Pagamento", { selector: "li *" }).closest("li");
    await expect(payment).toHaveTextContent("PagamentoCartão recusado (com erro)");

    // Recusado, o Continuar não sai da etapa.
    await userEvent.click(canvas.getByRole("button", { name: "Continuar" }));
    await expect(canvas.getByRole("region", { name: "Pagamento" })).toBeInTheDocument();

    await userEvent.click(canvas.getByRole("button", { name: "Pagar com Pix" }));
    await expect(canvas.queryByText("(com erro)", { exact: false })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Continuar" }));
    await expect(canvas.getByRole("region", { name: "Confirmação" })).toHaveFocus();

    await userEvent.click(canvas.getByRole("button", { name: "Confirmar pedido" }));
    await expect(await canvas.findByText("Pedido confirmado")).toBeInTheDocument();
  },
  parameters: {
    docs: {
      description: {
        story:
          "O Stepper conduz o checkout como assistente: a etapa de pagamento recusada fica marcada e o `canAdvance` a segura até a pessoa trocar a forma de pagamento; na confirmação, o `onFinish` fecha o pedido com o botão carregando. Abaixo de 768px as etapas empilham sobre o painel.",
      },
    },
  },
});
