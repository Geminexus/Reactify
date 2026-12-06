import { Button, Card, Markdown } from "@geminexus/reactify";

// A descrição vem do cadastro do produto, escrita em Markdown.
const description = `Garrafa de **parede dupla de inox**: mantém o café quente por 12 horas e a água gelada por 24.

- Tampa rosqueável com trava
- Boca larga, para pôr gelo e lavar com escova
- Alça dobrável

*Não vai à lava-louças nem ao micro-ondas.*`;

export default function ProductDescription() {
  return (
    <Card
      className="w-full max-w-md"
      title="Garrafa térmica de inox 750 ml"
      subtitle="Cozinha · GAR-750"
      actions={
        <>
          <span className="me-auto text-title tabular-nums">R$ 69,90</span>
          <Button variant="flat" color="primary">
            Adicionar
          </Button>
        </>
      }
    >
      <Markdown>{description}</Markdown>
    </Card>
  );
}
