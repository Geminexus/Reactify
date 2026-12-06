import { Alert, Button, type AlertTone } from "@geminexus/reactify";
import { useState } from "react";

const notices: { id: string; tone: AlertTone; title: string; detail: string }[] = [
  {
    id: "estoque",
    tone: "warning",
    title: "Estoque baixo",
    detail: "Restam 3 unidades da cadeira ergonômica.",
  },
  {
    id: "separacao",
    tone: "info",
    title: "Pedido em separação",
    detail: "O pedido #4821 sai do estoque amanhã às 9h.",
  },
  {
    id: "fatura",
    tone: "success",
    title: "Fatura paga",
    detail: "O comprovante foi enviado ao cliente por e-mail.",
  },
];

export default function DismissibleAlerts() {
  const [visible, setVisible] = useState(notices.map((notice) => notice.id));
  return (
    // `gap` no contêiner: o vão recolhe junto com o aviso que sai.
    <div className="flex w-full max-w-xl flex-col gap-3">
      {notices
        .filter((notice) => visible.includes(notice.id))
        .map((notice) => (
          <Alert
            key={notice.id}
            tone={notice.tone}
            title={notice.title}
            closable
            // Só no fim da saída o aviso sai da lista.
            onExited={() => setVisible((ids) => ids.filter((id) => id !== notice.id))}
          >
            {notice.detail}
          </Alert>
        ))}
      {visible.length < notices.length && (
        <Button className="self-start" onClick={() => setVisible(notices.map((n) => n.id))}>
          Mostrar os avisos de novo
        </Button>
      )}
    </div>
  );
}
