import {
  Badge,
  Button,
  Chip,
  Metric,
  Progress,
  SwitchField,
  Tabs,
  TextField,
} from "@geminexus/reactify";
import { BellIcon, WalletIcon } from "lucide-react";

/** O quadro da galeria: peças reais do kit, para ver o tema em ação, foco e forma. */
export function Vitrine({ titulo }: { titulo: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex items-center justify-between gap-3 pe-2 pt-1">
        <h3 className="m-0 text-heading text-foreground">{titulo}</h3>
        <Badge content={3} label={{ one: "# aviso novo", other: "# avisos novos" }}>
          <Button size="icon" variant="text" color="neutral" aria-label="Avisos">
            <BellIcon aria-hidden />
          </Button>
        </Badge>
      </div>
      <Metric
        label="Receita no mês"
        value={48_200}
        format="currency"
        prependIcon={<WalletIcon aria-hidden />}
        delta={{ value: 0.12, format: "percent", label: "vs. novembro", goodWhen: "up" }}
        className="rounded-lg border border-border bg-card p-4"
      />
      <Tabs
        label="Seções do pedido"
        tabs={[
          { value: "entrega", label: "Entrega", content: <Entrega /> },
          { value: "itens", label: "Itens", count: 12, content: <Itens /> },
        ]}
      />
    </div>
  );
}

function Entrega() {
  return (
    <div className="flex flex-col gap-3 pt-3">
      <TextField label="Observação da entrega" defaultValue="Portaria até as 18h" />
      <SwitchField label="Avisar o cliente a cada mudança" defaultValue />
      <Progress label="Meta de entregas" value={72} color="primary" />
      <div className="flex flex-wrap items-center gap-2">
        <Chip variant="tonal" color="primary">
          No prazo
        </Chip>
        <Chip variant="outlined">12 em rota</Chip>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="flat" color="primary">
          Confirmar
        </Button>
        <Button variant="tonal">Reagendar</Button>
        <Button variant="outlined">Imprimir</Button>
      </div>
    </div>
  );
}

function Itens() {
  return (
    <p className="m-0 pt-3 text-body text-muted-foreground">
      12 itens separados: 8 caixas de farinha, 3 de fermento e 1 de açúcar.
    </p>
  );
}
