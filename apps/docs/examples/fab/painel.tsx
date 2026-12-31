import { ScrollArea, Text } from "@geminexus/reactify";
import type { ReactNode } from "react";

export interface Pedido {
  id: number;
  resumo: string;
}

export const pedidosDoDia: Pedido[] = [
  { id: 1042, resumo: "Mercearia Aurora, 3 itens" },
  { id: 1041, resumo: "Padaria do Largo, 12 itens" },
  { id: 1040, resumo: "Empório Central, 1 item" },
  { id: 1039, resumo: "Mercado Bom Preço, 7 itens" },
  { id: 1038, resumo: "Armazém São Jorge, 4 itens" },
  { id: 1037, resumo: "Quitanda da Praça, 2 itens" },
];

/**
 * O painel dos exemplos: uma lista de pedidos que rola, com o botão flutuante
 * por cima. O painel é `relative`: é a ele que o `anchor="container"` se prende.
 * A folga no pé da lista deixa o último pedido aparecer acima do botão.
 */
export function PainelDePedidos({
  pedidos = pedidosDoDia,
  children,
}: {
  pedidos?: Pedido[];
  children: ReactNode;
}) {
  return (
    <div className="relative h-96 w-full max-w-sm overflow-hidden rounded-xl border border-border bg-background">
      <ScrollArea className="h-full" label="Pedidos do dia">
        <ul className="m-0 list-none divide-y divide-border p-0 pb-20">
          {pedidos.map((pedido) => (
            <li key={pedido.id} className="flex flex-col gap-0.5 px-4 py-3">
              <Text size="ui">Pedido {pedido.id}</Text>
              <Text size="meta" color="muted">
                {pedido.resumo}
              </Text>
            </li>
          ))}
        </ul>
      </ScrollArea>
      {children}
    </div>
  );
}
