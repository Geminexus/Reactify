import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Faq, faqParts, faqStates } from "./faq";

const items = [
  { id: "prazo", question: "Qual o prazo de entrega?", answer: "Até 5 dias úteis." },
  { id: "troca", question: "Como peço uma troca?", answer: "Pelo pedido, em até 30 dias." },
];

describePieceContract({
  name: "Faq",
  slot: "faq",
  parts: faqParts,
  states: faqStates,
  // As perguntas são o `Accordion` e a busca é o `TextField`, com as partes deles.
  subpieceSlots: ["accordion", "field", "highlight"],
  render: (probe) => (
    <Faq
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      eyebrow="Dúvidas"
      title="Perguntas frequentes"
      description="O que mais perguntam antes de começar."
      actions={<a href="/suporte">Falar com o suporte</a>}
      searchable
      defaultValue="prazo"
      items={items}
    />
  ),
});
