import { DateField, dateRangePreset, type DateRangePreset } from "@geminexus/reactify";

// Os atalhos do app: dois do kit, pelo `dateRangePreset`, e um próprio.
const atalhosDoFechamento: DateRangePreset[] = [
  { id: "mes", label: "Este mês", range: (hoje) => dateRangePreset("thisMonth", hoje) },
  { id: "mes-passado", label: "Mês passado", range: (hoje) => dateRangePreset("lastMonth", hoje) },
  {
    id: "trimestre",
    label: "Últimos 90 dias",
    range: (hoje) => ({
      from: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 89),
      to: hoje,
    }),
  },
];

export default function ReportPeriod() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <DateField
        label="Período das vendas"
        range
        // `true` traz os atalhos do kit, no idioma do `KitProvider`.
        presets
        // Sem data futura: o atalho que passa de hoje fica desabilitado.
        max={new Date()}
        clearable
        hint="Abra o calendário e escolha um atalho ou marque as duas pontas."
      />
      <DateField label="Fechamento" range presets={atalhosDoFechamento} clearable />
    </div>
  );
}
