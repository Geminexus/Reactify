import { Avatar, Card, Chip, type CardVariant } from "@geminexus/reactify";

const variants: { variant: CardVariant; use: string }[] = [
  { variant: "outlined", use: "Folha com fio: o padrão, sobre o fundo da página." },
  { variant: "flat", use: "Folha sem fio, sobre um fundo que já a destaca." },
  { variant: "tonal", use: "Papel batido, sem fio: um bloco de apoio." },
  { variant: "plain", use: "Sem superfície nem padding: a seção solta." },
];

export default function CardVariants() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-4">
      {variants.map(({ variant, use }) => (
        <Card key={variant} variant={variant} title={variant} subtitle={use}>
          <p className="text-ui tabular-nums">1.248 canecas em estoque</p>
          {/* No tonal, o chip e o avatar tonais sobem um degrau e não somem. */}
          <div className="mt-3 flex items-center gap-2">
            <Avatar name="Maria da Silva" size="sm" />
            <Chip variant="tonal">Reposição</Chip>
          </div>
        </Card>
      ))}
    </div>
  );
}
