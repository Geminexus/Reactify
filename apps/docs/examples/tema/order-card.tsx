import { Button, Card, Chip, useTheme } from "@geminexus/reactify";

/** Um cartão de pedido com botões tonal e de contorno, que mudam com o tema. */
export function OrderCard({ label }: { label: string }) {
  // Dentro de um `ThemeScope`, `resolvedTheme` é o tema do escopo.
  const { resolvedTheme } = useTheme();
  return (
    <Card
      headingLevel={3}
      title="Pedido #4820"
      subtitle={`Padaria Trigo Fino · ${label}`}
      actions={
        <Chip variant="tonal" color="progress" density="compact">
          Em separação
        </Chip>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="tonal" color="primary">
          Ver fatura
        </Button>
        <Button variant="outlined">Reenviar</Button>
        <span className="text-meta text-muted-foreground">
          tema: <code className="font-mono">{resolvedTheme}</code>
        </span>
      </div>
    </Card>
  );
}
