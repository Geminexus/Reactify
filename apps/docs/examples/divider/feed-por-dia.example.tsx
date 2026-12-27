import { Card, Divider } from "@geminexus/reactify";

const days = [
  {
    label: "Hoje",
    events: [
      { id: "e1", time: "14:20", text: "Pedido #4827 saiu para entrega" },
      { id: "e2", time: "09:05", text: "Fatura F-2310 paga por Empório Vida Plena" },
    ],
  },
  {
    label: "Ontem",
    events: [
      { id: "e3", time: "17:42", text: "Estoque de canecas reposto: 240 unidades" },
      { id: "e4", time: "11:30", text: "Pedido #4821 separado no Depósito Sul" },
      { id: "e5", time: "08:15", text: "Cliente Livraria do Bairro cadastrado" },
    ],
  },
];

export default function FeedByDay() {
  return (
    <Card title="Atividade da loja" className="w-full max-w-md">
      <div className="flex flex-col gap-3">
        {days.map((day) => (
          <section key={day.label} className="flex flex-col gap-3">
            {/* A data abre o grupo, no começo do fio. */}
            <Divider label={day.label} labelPosition="start" />
            <ul className="flex flex-col gap-2.5">
              {day.events.map((event) => (
                <li key={event.id} className="flex items-baseline gap-3 text-ui">
                  <span className="w-10 shrink-0 text-meta text-muted-foreground tabular-nums">
                    {event.time}
                  </span>
                  <span className="min-w-0 font-normal break-words">{event.text}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Card>
  );
}
