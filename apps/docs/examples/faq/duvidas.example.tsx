import { Button, Faq, Section } from "@geminexus/reactify";
import { MessageCircleIcon } from "lucide-react";

import { perguntas } from "./perguntas";

export default function Duvidas() {
  return (
    <Section spacing="md" className="w-full">
      {/* A partir de 768px de contêiner, o título fica ao lado das perguntas. */}
      <Faq
        eyebrow="Dúvidas"
        title="Perguntas frequentes"
        description="O que mais perguntam antes do primeiro pedido."
        actions={
          <Button
            variant="outlined"
            href="/suporte"
            prependIcon={<MessageCircleIcon aria-hidden />}
          >
            Falar com o suporte
          </Button>
        }
        defaultValue="prazo"
        items={perguntas.slice(0, 4)}
      />
    </Section>
  );
}
