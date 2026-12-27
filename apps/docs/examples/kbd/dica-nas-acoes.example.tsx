import { Button, Card, Kbd } from "@geminexus/reactify";
import { PrinterIcon, SendIcon, Trash2Icon } from "lucide-react";

const actions = [
  { id: "enviar", label: "Enviar para a separação", keys: "mod+enter", icon: SendIcon },
  { id: "imprimir", label: "Imprimir a etiqueta", keys: "mod+shift+p", icon: PrinterIcon },
  { id: "excluir", label: "Excluir o rascunho", keys: "mod+backspace", icon: Trash2Icon },
];

export default function ActionsWithHints() {
  return (
    <Card title="Pedido #4827" subtitle="Rascunho, 3 itens" className="w-full max-w-sm">
      <ul className="-mx-2 flex flex-col">
        {actions.map(({ id, label, keys, icon: Icon }) => (
          <li key={id}>
            <Button variant="text" block className="justify-between">
              <span className="flex items-center gap-2">
                <Icon aria-hidden />
                {label}
              </span>
              {/* Pequeno e no fim da linha: a dica não disputa com o rótulo. */}
              <Kbd keys={keys} size="sm" />
            </Button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
