import { Section, Stats } from "@geminexus/reactify";

import { numerosDaLoja } from "./numeros";

export default function ProvaSocial() {
  return (
    <Section
      eyebrow="Em números"
      title="Quem já entrega com a gente"
      description="Os números somam todas as lojas da plataforma no último ano."
      align="center"
      tone="muted"
      spacing="md"
      className="w-full"
    >
      {/* O título da seção nomeia a faixa; os números contam ao entrar na tela. */}
      <Stats label="Números da plataforma" items={numerosDaLoja} />
    </Section>
  );
}
