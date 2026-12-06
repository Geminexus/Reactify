import { Tabs } from "@geminexus/reactify";

const secoes = [
  ["perfil", "Perfil"],
  ["enderecos", "Endereços"],
  ["pedidos", "Pedidos"],
  ["faturas", "Faturas"],
  ["devolucoes", "Devoluções"],
  ["contatos", "Contatos"],
  ["anotacoes", "Anotações"],
  ["historico", "Histórico"],
] as const;

export default function MuitasAbas() {
  return (
    <div className="w-full max-w-lg">
      <Tabs
        label="Seções do cliente"
        tabs={secoes.map(([value, label]) => ({
          value,
          label,
          content: <p className="pt-4 text-body text-muted-foreground">{label} de Ana Costa.</p>,
        }))}
      />
    </div>
  );
}
