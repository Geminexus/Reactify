import type { ReactElement } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Stepper, stepperParts, stepperStates, type StepConfig } from "./stepper";

const steps: StepConfig[] = [
  { id: "cart", title: "Carrinho", description: "Itens do pedido" },
  { id: "address", title: "Entrega", optional: true, error: true },
  { id: "payment", title: "Pagamento", disabled: "Disponível após o endereço" },
  { id: "gift", title: "Embrulho", disabled: true },
  { id: "review", title: "Revisão", content: "Tudo certo" },
];

const wizardSteps: StepConfig[] = steps.map((step) => ({
  ...step,
  panel: <p>{step.title}</p>,
}));

const common = {
  // O fio animado e o cabeçalho, a faixa e o botão da etapa são molduras internas.
  internalSlots: ["stepper-header", "stepper-scroll", "stepper-head", "stepper-connector-fill"],
  // Marcas do Base UI (dica do motivo), fora do nosso estado.
  internalAttrs: ["data-base-ui-focusable", "data-rootownerid", "data-base-ui-tooltip-trigger"],
  // O Button do assistente é uma subpeça com guarda própria.
  subpieceSlots: ["button"],
} as const;

describePieceContract({
  name: "Stepper",
  slot: "stepper",
  parts: stepperParts,
  states: stepperStates,
  ...common,
  render: (probe) => <Stepper {...(probe as object)} steps={steps} clickable defaultValue="cart" />,
  extra: (["compact", "vertical"] as const).map((layout) => (): ReactElement => (
    <Stepper steps={steps} layout={layout} defaultValue="cart" />
  )),
});

describePieceContract({
  name: "Stepper (assistente)",
  slot: "stepper",
  parts: stepperParts,
  states: stepperStates,
  ...common,
  render: (probe) => (
    <Stepper
      {...(probe as object)}
      steps={wizardSteps}
      defaultValue="address"
      onFinish={() => undefined}
    />
  ),
  extra: [
    () => (
      <Stepper
        steps={wizardSteps}
        layout="vertical"
        defaultValue="cart"
        onFinish={() => undefined}
      />
    ),
  ],
});
