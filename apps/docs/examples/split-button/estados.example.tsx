import { SplitButton, toast } from "@geminexus/reactify";
import { Trash2Icon } from "lucide-react";

export default function Estados() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      {/* Com motivo: a dica abre no botão, e a seta fica bloqueada junto. */}
      <SplitButton
        variant="flat"
        color="primary"
        disabled="Escolha o cliente antes de faturar."
        actions={[{ id: "agendar", label: "Faturar no dia 5", onSelect: () => {} }]}
      >
        Faturar pedido
      </SplitButton>
      {/* A ação que apaga pede confirmação e vai para o fim do menu. */}
      <SplitButton
        onClick={() => toast.info("Pedido 1042 arquivado.")}
        actions={[
          { id: "duplicar", label: "Duplicar pedido", onSelect: () => {} },
          {
            id: "excluir",
            label: "Excluir pedido",
            icon: <Trash2Icon aria-hidden />,
            destructive: true,
            confirm: {
              title: "Excluir o pedido 1042?",
              description: "Os itens voltam ao estoque e a fatura é cancelada.",
              confirmLabel: "Excluir pedido",
            },
            onSelect: () => toast.success("Pedido 1042 excluído."),
          },
        ]}
      >
        Arquivar pedido
      </SplitButton>
    </div>
  );
}
