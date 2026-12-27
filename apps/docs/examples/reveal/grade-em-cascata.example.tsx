import { Card, Reveal, Stack } from "@geminexus/reactify";

import { features } from "./recursos";

export default function StaggeredGrid() {
  return (
    <Stack gap="lg" className="w-full">
      <p className="text-body text-muted-foreground">
        Role a moldura: os cartões entram em sequência quando chegam à tela.
      </p>
      {/* O espaço empurra a grade para baixo da dobra. */}
      <div className="h-[520px] rounded-lg border border-dashed border-border" />
      {/* #region cascata */}
      <Reveal stagger className="grid grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-4">
        {features.map((feature) => (
          <Card key={feature.title} title={feature.title} variant="outlined">
            {feature.text}
          </Card>
        ))}
      </Reveal>
      {/* #endregion */}
    </Stack>
  );
}
