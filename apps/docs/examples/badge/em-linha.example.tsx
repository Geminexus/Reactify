import { Badge, Card, ListItem } from "@geminexus/reactify";
import { ClipboardListIcon, PackageIcon, UndoIcon } from "lucide-react";

const queues = [
  {
    id: "separar",
    title: "A separar",
    description: "Pagamento aprovado",
    icon: PackageIcon,
    count: 12,
  },
  {
    id: "conferir",
    title: "A conferir",
    description: "Separados hoje",
    icon: ClipboardListIcon,
    count: 3,
  },
  {
    id: "devolucoes",
    title: "Devoluções",
    description: "Aguardando a coleta",
    icon: UndoIcon,
    count: 0,
  },
];

export default function InlineBadges() {
  return (
    <Card
      // Sem `children`, o selo vai em linha: ao lado do título e na ponta da linha.
      title={
        <>
          Filas do estoque <Badge content="novo" color="success" variant="tonal" />
        </>
      }
      className="w-full max-w-md"
    >
      <ul aria-label="Filas do estoque" className="m-0 flex list-none flex-col p-0">
        {queues.map((queue) => (
          <li key={queue.id}>
            <ListItem
              title={queue.title}
              description={queue.description}
              media={<queue.icon aria-hidden />}
              meta={
                <Badge
                  content={queue.count}
                  color="neutral"
                  label={{ one: "# pedido", other: "# pedidos" }}
                />
              }
            />
          </li>
        ))}
      </ul>
    </Card>
  );
}
