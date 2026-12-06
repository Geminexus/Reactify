import { Tabs } from "@geminexus/reactify";

const sections = [
  ["perfil", "Perfil"],
  ["enderecos", "Endereços"],
  ["pedidos", "Pedidos"],
  ["faturas", "Faturas"],
  ["devolucoes", "Devoluções"],
  ["contatos", "Contatos"],
  ["anotacoes", "Anotações"],
  ["historico", "Histórico"],
] as const;

export default function ManyTabs() {
  return (
    <div className="w-full max-w-lg">
      <Tabs
        label="Seções do cliente"
        tabs={sections.map(([value, label]) => ({
          value,
          label,
          content: <p className="pt-4 text-body text-muted-foreground">{label} de Ana Costa.</p>,
        }))}
      />
    </div>
  );
}
