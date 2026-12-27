import { Section } from "@geminexus/reactify";

const tones = [
  { tone: "plain", text: "O fundo da página: a faixa de conteúdo comum." },
  { tone: "muted", text: "A faixa suave, que alterna com as vizinhas e separa sem fio." },
  { tone: "inverse", text: "A faixa invertida, para a chamada que fecha a página." },
] as const;

export default function SectionTones() {
  return (
    <div className="w-full">
      {tones.map(({ tone, text }) => (
        <Section
          key={tone}
          tone={tone}
          spacing="sm"
          eyebrow={tone}
          title="Entrega em todo o país"
          description={text}
        />
      ))}
    </div>
  );
}
