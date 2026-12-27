import { Accordion, AccordionItem, Alert, Button, Chip } from "@geminexus/reactify";
import { useState } from "react";

const steps = [
  {
    id: "endereco",
    title: "Endereço de entrega",
    summary: "Rua das Acácias, 120, Curitiba",
    text: "Quem recebe precisa apresentar um documento com foto.",
    action: "Usar este endereço",
  },
  {
    id: "frete",
    title: "Frete",
    summary: "Entrega padrão, até 5 dias úteis",
    text: "A entrega expressa chega em 2 dias úteis, por um valor a mais.",
    action: "Manter entrega padrão",
  },
  {
    id: "pagamento",
    title: "Pagamento",
    summary: "Pix, com 5% de desconto",
    text: "O código Pix vale por 30 minutos depois de fechar o pedido.",
    action: "Pagar com Pix",
  },
];

export default function CheckoutSteps() {
  const [open, setOpen] = useState<string | null>("endereco");
  const [done, setDone] = useState<string[]>([]);
  const finished = done.length === steps.length;

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <Accordion variant="outlined" value={open} onValueChange={setOpen}>
        {steps.map((step, index) => (
          <AccordionItem
            key={step.id}
            id={step.id}
            title={`${index + 1}. ${step.title}`}
            description={step.summary}
            append={
              done.includes(step.id) ? (
                <Chip variant="tonal" color="success" density="compact">
                  Concluído
                </Chip>
              ) : undefined
            }
          >
            {({ close }) => (
              <div className="flex flex-col items-start gap-3">
                <p>{step.text}</p>
                <Button
                  variant="flat"
                  color="primary"
                  size="sm"
                  onClick={() => {
                    setDone((current) => [...new Set([...current, step.id])]);
                    // Concluir abre a próxima etapa; a última só fecha.
                    const next = steps[index + 1];
                    if (next) setOpen(next.id);
                    else close();
                  }}
                >
                  {step.action}
                </Button>
              </div>
            )}
          </AccordionItem>
        ))}
      </Accordion>
      {finished && (
        <Alert tone="success" title="Tudo certo">
          As três etapas estão concluídas. Abra uma delas para rever.
        </Alert>
      )}
    </div>
  );
}
