import { ActionMenu, Button, Card, Chip, Stack, toast, useFormat } from "@geminexus/reactify";
import { CheckIcon, CopyIcon, PrinterIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";

import { pedido } from "./pedido";

export default function AcoesDoPedido() {
  const [aprovado, setAprovado] = useState(false);
  const { formatNumber } = useFormat();
  return (
    // O cartão é o contêiner dos breakpoints: o `md` de dentro segue a
    // largura dele; o `mobile` é o aparelho e segue sempre a tela.
    <Card breakpointsOf="container" className="w-full">
      <Stack
        direction={{ base: "vertical", md: "horizontal" }}
        align={{ base: "stretch", md: "center" }}
      >
        <div className="min-w-0 flex-1">
          <p className="m-0 flex flex-wrap items-center gap-2 font-semibold">
            Pedido <code className="font-mono">{pedido.codigo}</code>
            <Chip variant="tonal" color={aprovado ? "success" : "warning"} density="compact">
              {aprovado ? "Aprovado" : pedido.status}
            </Chip>
          </p>
          <p className="m-0 text-meta text-muted-foreground">
            {pedido.cliente} · {pedido.itens} itens ·{" "}
            <span className="tabular-nums">{formatNumber("currency", pedido.total)}</span>
          </p>
        </div>
        <Stack direction="horizontal" gap="sm" align="center">
          {/* No celular, só o ícone; o `aria-label` segue como nome. */}
          <Button
            size={{ mobile: "icon" }}
            aria-label="Imprimir pedido"
            prependIcon={<PrinterIcon aria-hidden />}
          >
            Imprimir
          </Button>
          <Button
            variant="flat"
            color="primary"
            prependIcon={<CheckIcon aria-hidden />}
            disabled={aprovado ? "O pedido já foi aprovado." : false}
            onClick={() => {
              setAprovado(true);
              toast.success(`Pedido ${pedido.codigo} aprovado`);
            }}
          >
            Aprovar
          </Button>
          <ActionMenu
            label={`Mais ações do pedido ${pedido.codigo}`}
            actions={[
              {
                id: "duplicar",
                label: "Duplicar pedido",
                icon: <CopyIcon aria-hidden />,
                onSelect: () => toast("Cópia criada como rascunho"),
              },
              {
                id: "excluir",
                label: "Excluir pedido",
                icon: <Trash2Icon aria-hidden />,
                destructive: true,
                confirm: {
                  title: `Excluir o pedido ${pedido.codigo}?`,
                  description: `Os ${pedido.itens} itens voltam ao estoque. Não dá para desfazer.`,
                },
                onSelect: () => toast.success(`Pedido ${pedido.codigo} excluído`),
              },
            ]}
          />
        </Stack>
      </Stack>
    </Card>
  );
}
