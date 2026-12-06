import { Button, Card, Markdown } from "@geminexus/reactify";
import { DownloadIcon } from "lucide-react";

const orderNote = `## Pedido 2026-0457

Separação concluída na quinta. Os itens seguem no mesmo volume; o cliente pediu nota única.

| Produto | Qtd. | Valor |
| --- | ---: | ---: |
| Caneca 350 ml | 24 | R$ 957,60 |
| Luminária de mesa | 2 | R$ 378,00 |
| Etiqueta adesiva | 50 | R$ 10,00 |

> Conferir as notas fiscais no recebimento.`;

export default function OrderNote() {
  return (
    <Markdown
      className="w-full max-w-2xl"
      // A tabela entra num cartão com a ação de exportar; o `renderDefault()`
      // mantém a rolagem e as classes do kit.
      slots={{
        table: (_vars, renderDefault) => (
          <Card
            title="Itens do pedido"
            actions={
              <Button variant="outlined" color="neutral" prependIcon={<DownloadIcon aria-hidden />}>
                Exportar CSV
              </Button>
            }
          >
            {renderDefault()}
          </Card>
        ),
      }}
      classNames={{
        blockquote: "rounded-e-lg border-l-4 border-brand bg-muted py-2 pe-3 text-foreground",
      }}
    >
      {orderNote}
    </Markdown>
  );
}
