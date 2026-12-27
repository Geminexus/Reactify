import { Accordion, Button } from "@geminexus/reactify";
import { useState } from "react";

const sections = [
  { id: "resumo", title: "Resumo", content: "Pedido #4821, 14 itens, entrega em Curitiba." },
  { id: "historico", title: "Histórico", content: "Criado na segunda-feira, pago na terça-feira." },
  { id: "observacoes", title: "Observações", content: "Entregar na portaria, das 9h às 18h." },
];

export default function ControlledAccordion() {
  // `null`: tudo fechado.
  const [open, setOpen] = useState<string | null>("resumo");
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setOpen("observacoes")}>
          Abrir observações
        </Button>
        <Button size="sm" variant="text" onClick={() => setOpen(null)}>
          Fechar tudo
        </Button>
      </div>
      <Accordion items={sections} variant="outlined" value={open} onValueChange={setOpen} />
    </div>
  );
}
