import { Chip, Page, useFormat } from "@geminexus/reactify";
import { DownloadIcon, TruckIcon } from "lucide-react";

const clientes = [
  "Mercado Bom Preço",
  "Padaria Estrela",
  "Farmácia Vida",
  "Oficina Rocha",
  "Hortifrúti Central",
  "Açougue Boi Gordo",
];

// Trinta entregas do dia, para a lista passar da altura da tela.
const entregas = Array.from({ length: 30 }, (_, indice) => ({
  codigo: `E-${String(2041 + indice)}`,
  cliente: clientes[indice % clientes.length],
  volumes: (indice % 4) + 1,
  saida: `2026-03-09T${String(8 + Math.floor(indice / 4)).padStart(2, "0")}:${indice % 2 ? "30" : "00"}:00`,
  atrasada: indice % 9 === 4,
}));

export default function CabecalhoPreso() {
  const { formatDate } = useFormat();
  return (
    // Quem rola é este contêiner (no app, o `main` do `AppShell`).
    <div
      role="region"
      tabIndex={0}
      aria-label="Entregas do dia"
      className="h-full overflow-y-auto focus-visible:focus-outline-inset"
    >
      <Page
        stickyHeader
        title="Entregas de hoje"
        description="30 entregas na rota 3; role a lista e o cabeçalho fica no topo."
        primaryAction={{
          id: "roteirizar",
          label: "Roteirizar",
          icon: <TruckIcon aria-hidden />,
          onSelect: () => {},
        }}
        actions={[
          {
            id: "exportar",
            label: "Exportar",
            icon: <DownloadIcon aria-hidden />,
            onSelect: () => {},
          },
        ]}
      >
        <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
          {entregas.map((entrega) => (
            <li key={entrega.codigo} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
              <span className="font-mono text-meta">{entrega.codigo}</span>
              <span className="min-w-0 flex-1 text-body">{entrega.cliente}</span>
              <span className="text-meta text-muted-foreground tabular-nums">
                {entrega.volumes} vol. · sai {formatDate(entrega.saida, "time")}
              </span>
              {entrega.atrasada && (
                <Chip variant="tonal" color="warning" density="compact">
                  Atrasada
                </Chip>
              )}
            </li>
          ))}
        </ul>
      </Page>
    </div>
  );
}
