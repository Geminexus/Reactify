import { Card, Timeline, type TimelineItem } from "@geminexus/reactify";

const log: TimelineItem[] = [
  { id: "l1", title: "Estoque de canecas reposto: 240 unidades", time: "17:42" },
  { id: "l2", title: "Pedido #4826 separado no Depósito Sul", time: "15:40" },
  { id: "l3", title: "Fatura F-2311 emitida para Café Aurora", time: "14:05" },
  { id: "l4", title: "Entrega do pedido #4819 com atraso", time: "11:30", color: "warning" },
  { id: "l5", title: "Pedido #4825 entregue", time: "10:18", color: "success" },
  { id: "l6", title: "Cliente Livraria do Bairro cadastrado", time: "08:15" },
];

export default function DenseLog() {
  return (
    <Card title="Registro de hoje" subtitle="6 eventos" className="w-full max-w-md">
      {/* Sem ícone, a peça já usa o ponto pequeno. `classNames.body` aperta o espaço entre os pontos, e a margem negativa tira o do último. */}
      <Timeline
        items={log}
        size="sm"
        color="neutral"
        className="-mb-3"
        classNames={{ body: "pb-3" }}
      />
    </Card>
  );
}
