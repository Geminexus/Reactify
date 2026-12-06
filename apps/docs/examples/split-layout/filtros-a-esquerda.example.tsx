import { Card, CheckboxField, Chip, RadioField, SplitLayout, useFormat } from "@geminexus/reactify";
import { useState } from "react";

const cores = { "Em rota": "progress", Atrasada: "warning", Entregue: "success" } as const;

interface Entrega {
  codigo: string;
  cliente: string;
  cidade: string;
  situacao: keyof typeof cores;
  valor: number;
}

const entregas: Entrega[] = [
  {
    codigo: "E-2041",
    cliente: "Mercado Bom Preço",
    cidade: "Goiânia",
    situacao: "Em rota",
    valor: 1284.9,
  },
  {
    codigo: "E-2045",
    cliente: "Padaria Estrela",
    cidade: "Anápolis",
    situacao: "Atrasada",
    valor: 412.9,
  },
  {
    codigo: "E-2047",
    cliente: "Farmácia Vida",
    cidade: "Goiânia",
    situacao: "Entregue",
    valor: 780.5,
  },
  {
    codigo: "E-2052",
    cliente: "Oficina Rocha",
    cidade: "Anápolis",
    situacao: "Atrasada",
    valor: 1290,
  },
  {
    codigo: "E-2058",
    cliente: "Hortifrúti Central",
    cidade: "Goiânia",
    situacao: "Em rota",
    valor: 356.2,
  },
];

export default function FiltrosAEsquerda() {
  const { formatNumber } = useFormat();
  const [situacoes, setSituacoes] = useState<string[]>(["Em rota", "Atrasada"]);
  const [cidade, setCidade] = useState<string | undefined>("todas");
  const visiveis = entregas.filter(
    (entrega) =>
      situacoes.includes(entrega.situacao) && (cidade === "todas" || entrega.cidade === cidade),
  );
  return (
    <SplitLayout
      asideSide="start"
      asideWidth="64"
      stackBelow="md"
      asideLabel="Filtros"
      aside={
        <Card headingLevel={2} title="Filtros" density="compact">
          <div className="flex flex-col gap-4">
            <CheckboxField
              label="Situação"
              options={Object.keys(cores).map((valor) => ({ value: valor, label: valor }))}
              value={situacoes}
              onChange={(valor: string[]) => setSituacoes(valor)}
            />
            <RadioField
              label="Cidade"
              options={[
                { value: "todas", label: "Todas" },
                { value: "Goiânia", label: "Goiânia" },
                { value: "Anápolis", label: "Anápolis" },
              ]}
              value={cidade}
              onChange={(valor) => setCidade(valor ?? "todas")}
            />
          </div>
        </Card>
      }
    >
      <Card variant="plain" headingLevel={2} title={`${visiveis.length} entregas`}>
        <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
          {visiveis.map((entrega) => (
            <li key={entrega.codigo} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
              <span className="font-mono text-meta">{entrega.codigo}</span>
              <span className="min-w-0 flex-1 text-body">
                {entrega.cliente}
                <span className="block text-meta text-muted-foreground">{entrega.cidade}</span>
              </span>
              <Chip variant="tonal" color={cores[entrega.situacao]} density="compact">
                {entrega.situacao}
              </Chip>
              <span className="tabular-nums">{formatNumber("currency", entrega.valor)}</span>
            </li>
          ))}
        </ul>
        {visiveis.length === 0 && (
          <p className="m-0 py-6 text-center text-body text-muted-foreground">
            Nenhuma entrega com esses filtros.
          </p>
        )}
      </Card>
    </SplitLayout>
  );
}
