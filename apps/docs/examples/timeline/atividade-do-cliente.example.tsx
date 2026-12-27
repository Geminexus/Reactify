import {
  Avatar,
  Button,
  Card,
  RelativeTime,
  Timeline,
  type TimelineItem,
} from "@geminexus/reactify";
import { FileTextIcon, MessageSquareIcon, ShoppingCartIcon, UserPlusIcon } from "lucide-react";

// No app, o `now` não é passado: a peça usa o relógio e se atualiza sozinha.
// Aqui ele é fixo, para o exemplo desenhar sempre o mesmo texto.
const now = Date.parse("2026-03-21T15:00:00-03:00");
const ago = (iso: string) => <RelativeTime value={iso} now={now} length="short" />;

const activity: TimelineItem[] = [
  {
    id: "comentario",
    title: "Marina Duarte comentou no pedido #4827",
    time: ago("2026-03-21T14:35:00-03:00"),
    icon: <MessageSquareIcon aria-hidden />,
    // #region conteudo
    content: (
      <Card variant="tonal" density="compact">
        <p className="text-body text-pretty">
          A caixa chegou amassada, mas os produtos estão inteiros. Podem seguir com o próximo
          pedido.
        </p>
      </Card>
    ),
    // #endregion
  },
  {
    id: "fatura",
    title: "Fatura F-2310 paga",
    time: ago("2026-03-20T10:12:00-03:00"),
    description: "R$ 1.284,00, por boleto.",
    icon: <FileTextIcon aria-hidden />,
    color: "success",
    content: (
      <Button variant="outlined" size="sm">
        Baixar recibo
      </Button>
    ),
  },
  {
    id: "pedido",
    title: "Pedido #4827 criado",
    time: ago("2026-03-12T09:10:00-03:00"),
    description: "3 produtos, pela loja virtual.",
    icon: <ShoppingCartIcon aria-hidden />,
  },
  {
    id: "cadastro",
    title: "Cliente cadastrado",
    time: ago("2025-11-04T16:20:00-03:00"),
    description: "Por Ana Souza, do time de vendas.",
    icon: <UserPlusIcon aria-hidden />,
    color: "neutral",
  },
];

export default function CustomerActivity() {
  return (
    <Card title="Atividade" subtitle="Empório Vida Plena" className="w-full max-w-lg">
      <Timeline items={activity} />
    </Card>
  );
}
