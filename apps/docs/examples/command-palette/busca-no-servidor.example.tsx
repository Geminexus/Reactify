import { Button, CommandPalette, toast } from "@geminexus/reactify";
import { UserIcon } from "lucide-react";
import { useRef, useState } from "react";

import { buscarClientes, clientes } from "./clientes";

export default function BuscaNoServidor() {
  const [achados, setAchados] = useState(clientes);
  const [buscando, setBuscando] = useState(false);
  // Só a última busca vale: a resposta de uma busca antiga é ignorada.
  const ultima = useRef("");
  // #region servidor
  const buscar = async (busca: string) => {
    ultima.current = busca;
    setBuscando(true);
    const resultado = await buscarClientes(busca);
    if (ultima.current !== busca) return;
    setAchados(resultado);
    setBuscando(false);
  };
  // #endregion
  return (
    <CommandPalette
      shortcut={false}
      placeholder="Buscar cliente…"
      trigger={<Button variant="outlined">Buscar cliente</Button>}
      // #region props
      filter={false}
      loading={buscando}
      onSearchChange={buscar}
      // #endregion
      groups={[
        {
          id: "clientes",
          label: "Clientes",
          items: achados.map((cliente) => ({
            id: cliente.id,
            label: cliente.nome,
            description: cliente.cidade,
            icon: <UserIcon aria-hidden />,
            onSelect: () => toast(`Ficha de ${cliente.nome}`),
          })),
        },
      ]}
    />
  );
}
