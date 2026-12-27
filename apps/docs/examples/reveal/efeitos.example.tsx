import { Card, Reveal, Stack } from "@geminexus/reactify";

const effects = [
  { effect: "rise", text: "Sobe 12px enquanto aparece. O padrão." },
  { effect: "fade", text: "Só aparece, sem se mover." },
  { effect: "scale", text: "Cresce de 96% até o tamanho." },
  { effect: "blur", text: "Ganha foco enquanto aparece." },
] as const;

export default function Effects() {
  return (
    <Stack gap="lg" className="w-full max-w-md">
      <p className="text-body text-muted-foreground">Role a moldura para ver cada efeito.</p>
      <div className="h-[520px] rounded-lg border border-dashed border-border" />
      {effects.map(({ effect, text }) => (
        // `once={false}`: o cartão volta a esperar quando sai da tela.
        <Reveal key={effect} effect={effect} once={false}>
          <Card title={effect} variant="tonal">
            {text}
          </Card>
        </Reveal>
      ))}
      <div className="h-40" />
    </Stack>
  );
}
