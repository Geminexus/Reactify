import {
  Badge,
  Button,
  Calendar,
  SplitLayout,
  formatPlural,
  useFormat,
  useKit,
} from "@geminexus/reactify";
import { RefreshCwIcon } from "lucide-react";
import { useRef, useState } from "react";

import { HOJE, entregasDe } from "./agenda";

export default function Agenda() {
  const { locale } = useKit();
  const { formatDate } = useFormat();
  const [dia, setDia] = useState<Date>(HOJE);
  const [carregando, setCarregando] = useState(false);
  const espera = useRef<number | undefined>(undefined);

  // Faz o papel da busca das entregas do mês: no app, a troca de mês a dispara.
  const buscar = () => {
    window.clearTimeout(espera.current);
    setCarregando(true);
    espera.current = window.setTimeout(() => setCarregando(false), 1200);
  };

  const doDia = entregasDe(dia);
  return (
    // A lista do dia fica ao lado a partir de `md` e abaixo no celular.
    <SplitLayout
      stackBelow="md"
      asideWidth="64"
      asideLabel="Entregas do dia"
      aside={
        // A lista do dia é do app: o calendário só diz qual dia foi escolhido.
        <section aria-live="polite" className="flex min-w-0 flex-col gap-2">
          <h3 className="m-0 text-title font-semibold">{formatDate(dia, "date")}</h3>
          {doDia.length === 0 ? (
            <p className="m-0 text-ui text-muted-foreground">Nenhuma entrega neste dia.</p>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {doDia.map((entrega) => (
                <li
                  key={entrega.id}
                  className="flex flex-col gap-1 rounded-md border border-border bg-card p-3 text-ui"
                >
                  <span className="flex flex-wrap items-center gap-2 font-medium">
                    {entrega.pedido}
                    {entrega.atrasada && (
                      <Badge color="danger" variant="tonal">
                        Atrasada
                      </Badge>
                    )}
                  </span>
                  <span className="text-muted-foreground">
                    {entrega.cliente} · {entrega.janela}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      }
    >
      <div className="flex min-w-0 flex-col gap-2">
        <Calendar
          label="Entregas do mês"
          size="lg"
          fullWidth
          today={HOJE}
          required
          value={dia}
          onValueChange={(proximo) => proximo && setDia(proximo)}
          onMonthChange={buscar}
          loading={carregando}
          // Enquanto a busca corre, as marcas antigas saem: o lugar delas pulsa.
          getDayMarker={(data) => {
            const entregas = carregando ? [] : entregasDe(data);
            if (entregas.length === 0) return undefined;
            const atrasadas = entregas.some((entrega) => entrega.atrasada);
            return {
              count: entregas.length,
              color: atrasadas ? "danger" : "primary",
              label:
                formatPlural(entregas.length, { one: "# entrega", other: "# entregas" }, locale) +
                (atrasadas ? ", com atraso" : ""),
            };
          }}
        />
        <Button
          variant="text"
          className="self-start"
          prependIcon={<RefreshCwIcon aria-hidden />}
          loading={carregando}
          onClick={buscar}
        >
          Buscar de novo
        </Button>
      </div>
    </SplitLayout>
  );
}
