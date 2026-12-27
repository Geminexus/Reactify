import { Accordion, Button } from "@geminexus/reactify";
import { MessageCircleIcon } from "lucide-react";

import { questions } from "./perguntas";

export default function StoreFaq() {
  return (
    <section className="flex w-full max-w-2xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h2 className="text-heading text-foreground">Perguntas frequentes</h2>
        <p className="text-ui text-muted-foreground">
          Entrega, trocas e pagamento. Não achou a resposta? Fale com a gente.
        </p>
      </header>
      {/* Os títulos da página são `h2`: as perguntas ficam um nível abaixo, em `h3` (o padrão). */}
      <Accordion
        defaultValue="prazo"
        items={questions.map((question) => ({
          id: question.id,
          title: question.title,
          content: question.answer,
        }))}
      />
      <div>
        <Button prependIcon={<MessageCircleIcon aria-hidden />}>Falar com o atendimento</Button>
      </div>
    </section>
  );
}
