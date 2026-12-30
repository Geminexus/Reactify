import { Chip, List } from "@geminexus/reactify";
import { PackageIcon } from "lucide-react";
import { useState } from "react";

interface Entrega {
  id: string;
  pedido: string;
  cliente: string;
  bairro: string;
  volumes: number;
  /** A rota já saiu: a parada não muda mais de lugar. */
  saiu?: boolean;
}

const rota: Entrega[] = [
  { id: "e1", pedido: "Pedido 1042", cliente: "Mercado Bom Preço", bairro: "Centro", volumes: 12 },
  {
    id: "e2",
    pedido: "Pedido 1043",
    cliente: "Padaria Trigo Fino",
    bairro: "Jardim América",
    volumes: 4,
  },
  {
    id: "e3",
    pedido: "Pedido 1039",
    cliente: "Restaurante Sabor da Serra",
    bairro: "Vila Nova",
    volumes: 31,
  },
  { id: "e4", pedido: "Pedido 1047", cliente: "Empório Vila Rica", bairro: "Centro", volumes: 7 },
  {
    id: "e5",
    pedido: "Pedido 1031",
    cliente: "Café Serra Azul",
    bairro: "Alto da Boa Vista",
    volumes: 2,
    saiu: true,
  },
];

export default function FilaReordenavel() {
  const [paradas, setParadas] = useState(rota);
  return (
    // #region lista
    <List
      className="w-full"
      label="Ordem das paradas da rota"
      layout="media"
      divider="line"
      ordered
      items={paradas}
      getItemId={(parada) => parada.id}
      // A alça de cada linha arrasta e, pelo teclado, pega, anda e solta.
      reorderable
      // O app grava a ordem nova; `items` já vem na ordem em que ficou.
      onReorder={({ items }) => setParadas(items)}
      render={(parada) => ({
        id: parada.id,
        title: parada.pedido,
        description: `${parada.cliente} · ${parada.bairro}`,
        media: <PackageIcon aria-hidden />,
        status: (
          <Chip variant="stamp" density="compact" color="neutral">
            {parada.volumes} volumes
          </Chip>
        ),
        // Desabilitado, com o motivo: a linha não tem alça e não sai do lugar.
        disabled: parada.saiu ? "Já saiu para entrega" : false,
      })}
    />
    // #endregion lista
  );
}
