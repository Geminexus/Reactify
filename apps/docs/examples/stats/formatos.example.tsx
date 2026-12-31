import { Stats } from "@geminexus/reactify";

export default function Formatos() {
  return (
    <Stats
      label="Resultado do mês"
      columns={2}
      variant="outlined"
      items={[
        {
          value: 184200,
          format: "currency",
          label: "em vendas",
          description: "12% acima do mês passado",
        },
        {
          value: 48213,
          format: "compact",
          label: "visitas à loja",
          description: "a contagem exata fica no painel",
        },
        {
          value: 0.062,
          format: "percent",
          fractionDigits: 1,
          label: "de conversão",
          description: "das visitas que viraram pedido",
        },
        {
          value: 36,
          prefix: "+",
          label: "clientes novos",
          description: "que fizeram o primeiro pedido",
        },
      ]}
    />
  );
}
